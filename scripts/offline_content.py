"""Render the wiki's Markdown subset for the self-contained reader, without network I/O."""

import posixpath
import re
from html import escape, unescape
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit


TOPICS = ("characters", "relationships", "universes", "memes", "sources", "docs", "templates")
EXTRA = ("README.md", "assets/README.md", "offline/README.md", "CONTRIBUTING.md", "ATTRIBUTION.md")
BLOB = "https://github.com/merlinyan05/mj-universe-wiki/blob/main/"
INLINE = re.compile(
    r"`([^`]+)`|\*\*(.+?)\*\*|!?\[((?:[^\[\]]|\[[^\[\]]*\])*)\]\(([^)\n]+)\)"
)
HEADING = re.compile(r"^(#{1,6})\s+(.+)")
ITEM = re.compile(r"^([-+*]|\d+\.)\s+(.+)")
SEPARATOR = re.compile(r"^\|(?:\s*:?-{3,}:?\s*\|)+$")


def _link(label, raw, current, paths):
    """Only known documents can become in-app links. Never render an embedded resource."""
    raw = raw.split(' "', 1)[0].strip().strip("<>")
    try:
        url = urlsplit(raw)
    except ValueError:
        return label
    if url.scheme in ("http", "https") and url.netloc:
        href = raw
    elif url.scheme or url.netloc or not raw:
        return label
    else:
        target = current
        if url.path:
            target = posixpath.normpath(posixpath.join(posixpath.dirname(current), unquote(url.path)))
            if target.startswith(("/", "../")) or target == ".." or "\\" in target:
                return label
            if posixpath.join(target, "README.md") in paths:
                target = posixpath.join(target, "README.md")
        anchor = unquote(url.fragment)
        suffix = "#" + quote(anchor) if anchor else ""
        if target in paths:
            attrs = f'data-doc="{escape(target)}"'
            if anchor:
                attrs += f' data-anchor="{escape(anchor)}"'
            return f'<a {attrs} href="#{quote(target)}{suffix}">{label}</a>'
        href = BLOB + quote(target) + suffix
    return f'<a href="{escape(href)}" target="_blank" rel="noopener noreferrer">{label}</a>'


def _plain(markup):
    # Tags are produced here, never copied verbatim from a contributor's document.
    return unescape(re.sub(r"<[^>]+>", "", markup))


def _render(source, path, paths):
    def inline(line):
        def replace(match):
            code, bold, label, url = match.groups()
            if code is not None:
                return f"<code>{escape(code)}</code>"
            if bold is not None:
                return f"<strong>{inline(bold)}</strong>"
            return _link(inline(label), url, path, paths)

        # README wraps a linked image in another link. Keep only its caption and destination.
        line = re.sub(r"\[!\[([^\]]*)\]\([^)]+\)\]\(", r"[\1](", line)
        chunks = []
        start = 0
        for match in INLINE.finditer(line):
            chunks.extend((escape(line[start:match.start()]), replace(match)))
            start = match.end()
        return "".join(chunks) + escape(line[start:])

    def row(line, tag):
        cells = re.split(r"(?<!\\)\|", line.strip()[1:-1])
        body = "".join(f"<{tag}>{inline(cell.strip())}</{tag}>" for cell in cells)
        return "<tr>" + body.replace(r"\|", "|") + "</tr>"

    lines = re.sub(r"<!--.*?-->", "", source, flags=re.S).splitlines()
    title = Path(path).stem
    if lines and lines[0].startswith("# "):
        title = _plain(inline(lines.pop(0)[2:].strip()))
    blocks = []
    ids = set()
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        i += 1
        if not line:
            continue
        if line.startswith("```"):
            start = i
            while i < len(lines) and not lines[i].startswith("```"):
                i += 1
            blocks.append("<pre><code>" + escape("\n".join(lines[start:i])) + "</code></pre>")
            i += 1
        elif heading := HEADING.match(line):
            level = len(heading[1])
            body = inline(heading[2])
            slug = re.sub(r"[^\w\- ]", "", _plain(body).lower()).replace(" ", "-") or "section"
            key, n = slug, 1
            while key in ids:
                key, n = f"{slug}-{n}", n + 1
            ids.add(key)
            blocks.append(f'<h{level} id="{key}">{body}</h{level}>')
        elif line.startswith("|") and i < len(lines) and SEPARATOR.fullmatch(lines[i].strip()):
            blocks.append('<div class="table-scroll"><table><thead>' + row(line, "th") + "</thead><tbody>")
            i += 1
            while i < len(lines) and lines[i].startswith("|"):
                blocks.append(row(lines[i], "td"))
                i += 1
            blocks.append("</tbody></table></div>")
        elif item := ITEM.match(line):
            ordered = item[1].endswith(".")
            tag = "ol" if ordered else "ul"
            blocks.append(f"<{tag}><li>{inline(item[2])}</li>")
            while i < len(lines):
                item = ITEM.match(lines[i])
                if not item or item[1].endswith(".") != ordered:
                    break
                blocks.append(f"<li>{inline(item[2])}</li>")
                i += 1
            blocks.append(f"</{tag}>")
        elif line.startswith("> "):
            blocks.append(f"<blockquote>{inline(line[2:])}</blockquote>")
        elif line == "---":
            blocks.append("<hr>")
        else:
            blocks.append(f"<p>{inline(line)}</p>")

    markup = "\n".join(blocks)
    text = _plain(re.sub(r"</t[hd]>", " ", markup))
    return {"title": title, "html": markup, "text": title + "\n" + re.sub(r"\n+", "\n", text).strip()}


def build_docs(root: Path) -> dict:
    """Return title, safe reader HTML, and plain search text keyed by repository-relative path."""
    root = root.resolve()
    files = [root / name for name in EXTRA]
    for topic in TOPICS:
        files.extend((root / topic).rglob("*.md"))
    pages = {
        file.relative_to(root).as_posix(): file
        for file in sorted(files)
        if file.is_file() and not file.is_symlink() and file.resolve().is_relative_to(root)
    }
    return {path: _render(file.read_text(encoding="utf-8"), path, pages) for path, file in pages.items()}
