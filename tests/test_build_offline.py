"""Small isolated builds exercise the complete packaging workflow."""

import base64
import contextlib
import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from zipfile import ZipFile

from scripts import build_offline as builder


class BuildOfflineTests(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        root_patch = patch.object(builder, "ROOT", self.root)
        root_patch.start()
        self.addCleanup(root_patch.stop)
        self.site = self.root / "offline"
        self.images = self.root / "assets/images/atlas/campus"
        self.images.mkdir(parents=True)
        for folder in ("offline", "characters", "sources"):
            (self.root / folder).mkdir(parents=True)
        (self.root / "sources/R01.md").write_text("# 来源", encoding="utf-8")
        for file in ("ATTRIBUTION.md", "LICENSE"):
            (self.root / file).write_text("# 署名", encoding="utf-8")
        self.profiles = {}
        self.campus = {}
        for name, slug in (("甲", "first"), ("乙", "second"), ("丙", "third")):
            (self.root / f"characters/{name}.md").write_text(f"# {name}", encoding="utf-8")
            self.profiles[name] = dict(en="NAME", intro="</script><script>坏</script>", tags=["同学"],
                                       worlds=["校园"], refs=["R01"])
            self.campus[name] = dict(photo=slug, focus=[0.4, 0.6, 0.2], caption="上课")
        for key in ("board", "first", "second", "third", "classroom"):
            (self.images / f"{key}.webp").write_bytes(b"RIFF\x04\x00\x00\x00WEBP" + key.encode())
        self.edges = [dict(a="甲", b=other, ab="同学", ba="同学", detail="同校", refs=["R01"])
                      for other in ("乙", "丙")]
        self.write_selection()
        (self.site / "index.html").write_text(
            "<style>/*STYLE*/</style><script>%%DATA%%</script><script>/*APP*/</script>", encoding="utf-8")
        (self.site / "style.css").write_text("body{background:url(%%BOARD%%)}", encoding="utf-8")
        for name in ("campus.css", "hand.css", "graph.css", "graph.js", "library.css", "library.js"):
            (self.site / name).write_text("/* module */", encoding="utf-8")
        (self.site / "app.js").write_text("init()", encoding="utf-8")

    def write_selection(self):
        for key, value in (("profiles", self.profiles), ("edges", self.edges), ("campus", self.campus)):
            (self.site / f"{key}.json").write_text(json.dumps(value), encoding="utf-8")

    def test_reader_and_zip_are_self_contained(self):
        out = self.root / "out"
        with contextlib.redirect_stdout(io.StringIO()):
            builder.build(out)
        html = (out / f"{builder.NAME}.html").read_bytes()
        self.assertIn(b"data:image/webp;base64,", html)
        self.assertIn(b"init()", html)
        self.assertEqual(html.count(b"</script>"), 2)
        data = json.loads(html.split(b"<script>", 1)[1].split(b"</script>", 1)[0])
        for name, shot in self.campus.items():
            portrait = data["profiles"][name]["image"]
            self.assertTrue(portrait.startswith("data:image/webp;base64,"))
            image = self.images / (shot["photo"] + ".webp")
            self.assertEqual(base64.b64decode(portrait.split(",")[1]), image.read_bytes())
        self.assertEqual(data["extras"], {})
        self.assertNotIn("privatePreview", data)
        self.assertEqual(data["profiles"]["甲"]["intro"], self.profiles["甲"]["intro"])
        with ZipFile(out / f"{builder.NAME}.zip") as archive:
            self.assertEqual(set(archive.namelist()), {"index.html", "打开说明.txt", "ATTRIBUTION.md", "LICENSE"})
            self.assertEqual(archive.read("index.html"), html)
            instructions = archive.read("打开说明.txt").decode("utf-8-sig")
            self.assertIn("解压", instructions)
            self.assertIn("同学录版", instructions)
            self.assertNotIn("预览", instructions)
            self.assertEqual(archive.read("LICENSE"), (self.root / "LICENSE").read_bytes())

    def test_campus_photos_share_one_group_shot(self):
        for name in ("甲", "乙"):
            self.campus[name].update(extra="classroom", note="下课")
        self.write_selection()
        data = builder.read_data()
        self.assertEqual(list(data["extras"]), ["classroom"])
        self.assertEqual(data["profiles"]["甲"]["focus"], self.campus["甲"]["focus"])
        self.assertEqual(data["profiles"]["乙"]["note"], "下课")

    def test_campus_pair_is_an_existing_edge_in_either_direction(self):
        self.campus["甲"]["pair"] = "丙"
        self.campus["丙"]["pair"] = "甲"
        self.write_selection()
        profiles = builder.read_data()["profiles"]
        self.assertEqual(profiles["甲"]["pair"], "丙")
        self.assertEqual(profiles["丙"]["pair"], "甲")
        for other in ("乙", "丙", "丁", "", None, ["甲"]):
            with self.subTest(other=other):
                self.campus["乙"]["pair"] = other
                self.write_selection()
                with self.assertRaisesRegex(ValueError, "pair"):
                    builder.read_data()

    def test_campus_requires_exact_roster_and_complete_shots(self):
        cases = [self.campus | {"丁": self.campus["甲"]}, {"甲": self.campus["甲"]}, []]
        for campus in cases:
            with self.subTest(campus=campus):
                (self.site / "campus.json").write_text(json.dumps(campus), encoding="utf-8")
                with self.assertRaisesRegex(ValueError, "campus.json"):
                    builder.read_data()
        for key in ("caption", "photo", "focus"):
            with self.subTest(key=key):
                shot = self.campus["甲"].copy()
                del shot[key]
                self.write_shot(shot)
                with self.assertRaisesRegex(ValueError, "字段"):
                    builder.read_data()

    def write_shot(self, shot):
        selection = self.campus | {"甲": shot}
        (self.site / "campus.json").write_text(json.dumps(selection), encoding="utf-8")

    def test_campus_rejects_bad_metadata(self):
        for change, error in (
            ({"focus": [0.4, 0.5, 0]}, "focus"),
            ({"focus": [0, -1, 1]}, "focus"),
            ({"focus": [True, 0.5, 0.2]}, "focus"),
            ({"caption": " "}, "配文"),
            ({"note": "", "extra": "classroom"}, "配文"),
            ({"note": "下课"}, "字段"),
            ({"extra": "classroom"}, "字段"),
            ({"extra": "classroom", "note": "下课", "pair": "乙"}, "字段"),
            ({"extra": [], "note": "下课"}, "照片名称"),
            ({"ref": "R01"}, "字段"),
            ({"image": "data:private"}, "字段"),
            ({"photo": "../test"}, "照片名称"),
            ({"extra": "../test", "note": "下课"}, "照片名称"),
        ):
            with self.subTest(change=change):
                self.write_shot(self.campus["甲"] | change)
                with self.assertRaisesRegex(ValueError, error):
                    builder.read_data()

    def test_no_private_preview_fields_in_profiles_or_edges(self):
        for obj in (self.profiles["甲"], self.edges[0]):
            obj["author"] = "片例作者"
            self.write_selection()
            with self.assertRaisesRegex(ValueError, "author"):
                builder.read_data()
            del obj["author"]

    def test_invalid_profile_sources_or_names(self):
        self.profiles["甲"]["refs"] = ["R02"]
        self.write_selection()
        with self.assertRaisesRegex(ValueError, "R02"):
            builder.read_data()
        self.profiles.pop("甲")
        self.write_selection()
        with self.assertRaisesRegex(ValueError, "不匹配"):
            builder.read_data()

    def test_bad_edges(self):
        for changes, error in (({"a": "未知"}, "人物"), ({"b": "甲"}, "人物"), ({"refs": ["R99"]}, "R99")):
            with self.subTest(changes=changes):
                self.edges = [dict(self.edges[0], a="甲", b="乙", refs=["R01"]) | changes]
                self.write_selection()
                with self.assertRaisesRegex(ValueError, error):
                    builder.read_data()

    def test_duplicate_relationship(self):
        self.edges.append(dict(self.edges[0], a="乙", b="甲"))
        self.write_selection()
        with self.assertRaisesRegex(ValueError, "重复"):
            builder.read_data()

    def test_missing_or_invalid_portrait(self):
        image = self.images / "first.webp"
        image.write_bytes(b"RIFF\x04\x00\x00\x00WAVE")
        with self.assertRaisesRegex(ValueError, "first.webp"):
            builder.read_data()
        image.unlink()
        with self.assertRaises(FileNotFoundError):
            builder.read_data()

    def test_missing_template_marker(self):
        (self.site / "style.css").write_text("body{}", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "%%BOARD%%"):
            builder.render(builder.read_data())


if __name__ == "__main__":
    unittest.main()
