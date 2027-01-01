#!/usr/bin/env python3
"""Build the standalone MJ Universe atlas and a reader-friendly ZIP, entirely offline."""

import argparse
import base64
import json
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

if __package__:
    from .offline_content import build_docs
else:
    from offline_content import build_docs


ROOT = Path(__file__).resolve().parents[1]
NAME = "MJ-Universe-Campus"
INSTRUCTIONS = """MJ 宇宙图鉴 · 复联一班同学录版 V2

请先解压整个压缩包，再用浏览器打开 index.html，无需安装软件。
人物、关系、宇宙、经典梗和出处文字支持离线阅读。打开原视频或站外参考链接时需要联网。

点击点名册、按键盘左右方向键或在触屏上横滑可切换人物。点大图可查看原图，点「人物关系」可查看关联人物和片例。
按 / 搜索，按 Esc 返回。
收藏保存在当前浏览器本地。更换设备、浏览器、文件路径或限制本地存储时，收藏可能无法保留。

资料整理与署名　MJ 宇宙设定资料库贡献者
项目地址　https://github.com/merlinyan05/mj-universe-wiki
本版将社区资料编排为离线图鉴，增补导读、关系摘录及示意图。
原创整理内容遵循 CC BY-SA 4.0。角色形象、商标和原片等第三方内容的权利归相应权利人。
本图鉴为非官方社区作品。AI 生成的人物配图和手写批注仅供展示，具体设定请核对条目出处。
详见 ATTRIBUTION.md 和 LICENSE。
"""


def _data_url(mime, content):
    return f"data:{mime};base64," + base64.b64encode(content).decode("ascii")


def _check_fields(row, label, docs, strings, lists=()):
    if not isinstance(row, dict):
        raise ValueError(f"{label} 需要 JSON 对象")
    unknown = row.keys() - {*strings, *lists, "refs"}
    if unknown:
        raise ValueError(f"{label} 含有多余字段：{sorted(unknown)}")
    for key in strings:
        if not isinstance(row.get(key), str) or not row[key].strip():
            raise ValueError(f"{label} 缺少有效的 {key}")
    for key in (*lists, "refs"):
        items = row.get(key)
        if not isinstance(items, list) or not items or not all(isinstance(i, str) and i.strip() for i in items):
            raise ValueError(f"{label} 的 {key} 需要非空字符串数组")
    for ref in row["refs"]:
        if ref == "README" or f"sources/{ref}.md" not in docs:
            raise ValueError(f"{label} 引用未知来源 {ref}")


def _campus_image(stem):
    if not isinstance(stem, str) or not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]*", stem):
        raise ValueError("无效的照片名称")
    path = ROOT / "assets/images/atlas/campus" / f"{stem}.webp"
    if path.is_symlink():
        raise ValueError(f"{stem}.webp 不能是符号链接")
    content = path.read_bytes()
    if content[:4] != b"RIFF" or content[8:12] != b"WEBP":
        raise ValueError(f"{stem}.webp 不是有效的 WebP 图片")
    return _data_url("image/webp", content)


def _check_photo(name, shot, pairs):
    # A second print shows either a shared scene or a related character.
    required = {"photo", "focus", "caption"}
    if not isinstance(shot, dict) or shot.keys() not in (
        required, required | {"pair"}, required | {"extra", "note"}
    ):
        raise ValueError(f"{name} 的校园配图字段不完整或有多余字段")
    if "pair" in shot:
        other = shot["pair"]
        if not isinstance(other, str) or frozenset((name, other)) not in pairs:
            raise ValueError(f"{name} 的 pair 需要指定有直接关系的人物")
    if "extra" in shot and not isinstance(shot["extra"], str):
        raise ValueError(f"{name} 的附图需要有效的照片名称")
    for key in ("caption", "note"):
        if key in shot and (not isinstance(shot[key], str) or not shot[key].strip()):
            raise ValueError(f"{name} 的照片缺少配文 {key}")
    focus = shot["focus"]
    if (not isinstance(focus, list) or len(focus) != 3
            or not all(type(v) in (int, float) and 0 <= v <= 1 for v in focus) or not focus[2]):
        raise ValueError(f"{name} 的 focus 需要相对横坐标、纵坐标和非零脸宽")


def read_data() -> dict:
    """Connect the editorial selections to real pages before embedding any art."""
    site = ROOT / "offline"
    docs = build_docs(ROOT)
    profiles = json.loads((site / "profiles.json").read_text(encoding="utf-8"))
    edges = json.loads((site / "edges.json").read_text(encoding="utf-8"))
    names = {Path(path).stem for path in docs if path.startswith("characters/") and path != "characters/README.md"}
    if not names or not isinstance(profiles, dict):
        raise ValueError("人物档案或 profiles.json 缺失")
    if names != profiles.keys():
        raise ValueError(f"人物档案与 profiles.json 不匹配：{sorted(names ^ profiles.keys())}")
    for name, row in profiles.items():
        _check_fields(row, name, docs, ("en", "intro"), ("tags", "worlds"))

    if not isinstance(edges, list):
        raise ValueError("edges.json 应当是关系数组")
    connected = set()
    pairs = set()
    for index, edge in enumerate(edges, 1):
        _check_fields(edge, f"关系 {index}", docs, ("a", "b", "ab", "ba", "detail"))
        a, b = edge["a"], edge["b"]
        if a not in names or b not in names or a == b:
            raise ValueError(f"关系 {index} 的人物无效：{a}、{b}")
        pair = frozenset((a, b))
        if pair in pairs:
            raise ValueError(f"关系 {index} 重复：{a}、{b}")
        pairs.add(pair)
        connected.update(pair)
    if connected != names:
        raise ValueError(f"缺少关系：{sorted(names - connected)}")

    campus = json.loads((site / "campus.json").read_text(encoding="utf-8"))
    if not isinstance(campus, dict):
        raise ValueError("campus.json 应以人物名为键")
    if campus.keys() != names:
        raise ValueError(f"人物档案与 campus.json 不匹配：{sorted(names ^ campus.keys())}")
    extras = {}
    for name, row in profiles.items():
        shot = campus[name]
        _check_photo(name, shot, pairs)
        row.update(shot)
        row["image"] = _campus_image(shot["photo"])
        if "extra" in shot and shot["extra"] not in extras:
            extras[shot["extra"]] = _campus_image(shot["extra"])
    return {"docs": docs, "profiles": profiles, "edges": edges, "extras": extras}


def render(data) -> bytes:
    """Inline assets and escape raw-text script terminators in the JSON payload."""
    site = ROOT / "offline"
    html = (site / "index.html").read_text(encoding="utf-8")
    board = _campus_image("board")
    payload = json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
    payload = payload.replace("<", r"\u003c").replace("\u2028", r"\u2028").replace("\u2029", r"\u2029")

    def bundle(files):
        return "\n".join((site / name).read_text(encoding="utf-8") for name in files)

    for marker, value in (
        ("/*STYLE*/", bundle(["style.css", "graph.css", "library.css", "campus.css", "hand.css"])),
        ("%%BOARD%%", board),
        ("/*APP*/", bundle(["app.js", "graph.js", "library.js"])),
        ("%%DATA%%", payload),
    ):
        if marker not in html or not value.strip():
            raise ValueError(f"检查模板占位符 {marker} 与对应资源")
        html = html.replace(marker, value)
    return html.encode("utf-8")


def build(out: Path):
    data = read_data()
    html = render(data)
    members = {
        "index.html": html,
        "打开说明.txt": INSTRUCTIONS.encode("utf-8-sig"),
        "ATTRIBUTION.md": (ROOT / "ATTRIBUTION.md").read_bytes(),
        "LICENSE": (ROOT / "LICENSE").read_bytes(),
    }
    out.mkdir(parents=True, exist_ok=True)
    (out / f"{NAME}.html").write_bytes(html)
    with ZipFile(out / f"{NAME}.zip", "w") as archive:
        for filename, content in members.items():
            # Fixed timestamps make repeated builds from the same sources identical.
            archive.writestr(ZipInfo(filename), content, compress_type=ZIP_DEFLATED)
    print(f"已生成 {out / NAME}.html 和 .zip")
    print(f"{len(data['profiles'])} 份人物档案，{len(data['edges'])} 条关系，{len(data['docs'])} 篇文档")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="构建 MJ 宇宙图鉴离线阅读版")
    parser.add_argument("--out", type=Path, default=ROOT.parent / "mj-wiki-dist", help="输出目录")
    build(parser.parse_args().out.expanduser().resolve())
