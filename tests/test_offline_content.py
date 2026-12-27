"""Reader generation and cross-reference regression checks."""

import importlib.util
import re
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("offline_content", ROOT / "scripts/offline_content.py")
CONTENT = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(CONTENT)


class OfflineContentTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)

    def write(self, path, text):
        file = self.root / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(text, encoding="utf-8")

    def test_reader_layout_and_plain_search_text(self):
        self.write("characters/甲.md", """# 甲
## 别名（注）
- **姓名**：小甲
- 旧称：`A`
1. 第一步
2. 第二步

### 角色
| 人物 | 描述 |
| --- | ---: |
| 甲 | [朋友](乙.md) |

## 别名（注）
```
<example>
```
""")
        page = CONTENT.build_docs(self.root)["characters/甲.md"]
        body = page["html"]
        self.assertEqual(page["title"], "甲")
        self.assertNotIn("<h1", body)
        self.assertIn('<h2 id="别名注-1">', body)
        self.assertIn('<h3 id="角色">', body)
        self.assertIn("<strong>姓名</strong>", body)
        self.assertIn("<code>A</code>", body)
        self.assertIn("<pre><code>&lt;example&gt;</code></pre>", body)
        self.assertIn("<th>人物</th>", body)
        self.assertIn("<td>甲</td>", body)
        self.assertIn("<ul><li>", body)
        self.assertIn("<ol><li>", body)
        self.assertIn("姓名：小甲", page["text"])
        self.assertIn("甲 朋友", page["text"])
        self.assertNotIn("乙.md", page["text"])

    def test_local_and_outbound_links(self):
        self.write("sources/S1.md", "# 样例\n## ABC 举例\n[本节](#abc-举例)")
        self.write("characters/甲.md", """# 甲
**[来源](../sources/S1.md#abc-举例)**
[[专题] 甲](https://example.org/source?a=1&b=2)
[附件](../references/file.json)
""")
        self.write("private.md", "# Out of scope")
        docs = CONTENT.build_docs(self.root)
        self.assertEqual(set(docs), {"sources/S1.md", "characters/甲.md"})
        for page in docs.values():
            self.assertIn('data-doc="sources/S1.md" data-anchor="abc-举例"', page["html"])
        body = docs["characters/甲.md"]["html"]
        self.assertIn('href="https://example.org/source?a=1&amp;b=2"', body)
        self.assertIn(">[专题] 甲</a>", body)
        self.assertIn('href="' + CONTENT.BLOB + 'references/file.json"', body)
        self.assertEqual(body.count('target="_blank" rel="noopener noreferrer"'), 2)

    def test_untrusted_markup_cannot_load_or_execute(self):
        self.write("README.md", """# 文字
<script>alert(1)</script>
![外部资源](https://example.org/pixel)
[scheme](javascript:alert)
[bad](//example.org/image)
[parent](%2E%2E/file.md)
[injection](https://example.org/"onclick="alert)
""")
        body = CONTENT.build_docs(self.root)["README.md"]["html"]
        self.assertIn("&lt;script&gt;", body)
        self.assertNotIn("<script", body)
        self.assertNotIn("<img", body)
        self.assertNotIn("javascript:", body)
        self.assertNotIn('href="//', body)
        self.assertNotIn("file.md", body)
        self.assertNotIn('"onclick="', body)

    def test_all_offline_anchors_resolve(self):
        pages = CONTENT.build_docs(ROOT)
        for path, page in pages.items():
            for target, anchor in re.findall(r'data-doc="([^"]+)" data-anchor="([^"]+)"', page["html"]):
                self.assertIn(f'id="{anchor}"', pages[target]["html"], f"{path} → {target}#{anchor}")


if __name__ == "__main__":
    unittest.main()
