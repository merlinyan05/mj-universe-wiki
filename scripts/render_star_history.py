"""Render the README's dark Star History chart with gentler hand-drawn lines."""

import copy
import math
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

from resvg_py import svg_to_bytes


SVG_NS = "http://www.w3.org/2000/svg"
ET.register_namespace("", SVG_NS)


def render(source, output):
    root = ET.parse(source).getroot()
    if root.tag != f"{{{SVG_NS}}}svg" or "background:#0d1117" not in root.get("style", ""):
        raise ValueError("Expected the dark Star History SVG")

    original = root.find(".//svg:filter[@id='xkcdify']", {"svg": SVG_NS})
    axes = root.findall(".//svg:path[@class='domain']", {"svg": SVG_NS})
    curves = root.findall(".//svg:path[@class='xkcd-chart-xyline']", {"svg": SVG_NS})
    if original is None or len(axes) != 2 or len(curves) != 1 or not curves[0].get("d", "").strip():
        raise ValueError("Star History returned an empty chart or changed its SVG layout")

    width, height = (float(root.get(key, "")) for key in ("width", "height"))
    if not all(math.isfinite(n) and 0 < n <= 2000 for n in (width, height)):
        raise ValueError("Unexpected Star History chart dimensions")

    for name, scale, paths in (("axis", "1.35", axes), ("curve", "1.0", curves)):
        gentle = copy.deepcopy(original)
        filter_id = f"xkcdify-{name}"
        gentle.set("id", filter_id)
        displacement = gentle.find(f"{{{SVG_NS}}}feDisplacementMap")
        if displacement is None or any(path.get("filter") != "url(#xkcdify)" for path in paths):
            raise ValueError("Star History changed its hand-drawn filter")
        displacement.set("scale", scale)
        root.insert(list(root).index(original) + 1, gentle)
        for path in paths:
            path.set("filter", f"url(#{filter_id})")

    svg = ET.tostring(root, encoding="unicode")
    output.write_bytes(svg_to_bytes(svg_string=svg, width=960, background="#0d1117"))


if __name__ == "__main__":
    render(Path(sys.argv[1]), Path(sys.argv[2]))
