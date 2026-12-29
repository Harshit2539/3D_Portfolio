"""Bakes the letters of HARSH / TYAGI from Archivo into wall plans for the 3D scene.

Usage: python scripts/build-glyphs.py <archivo wdth woff2> <output json>
Needs: fonttools brotli shapely
"""
import json
import sys

from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from shapely.geometry import Polygon

CAP = 10.0      # letter height in world units
PARAPET = 0.22  # wall thickness left standing around each roof
STEPS = 7


def flatten(font, char):
    glyphs = font.getGlyphSet()
    name = font.getBestCmap()[ord(char)]
    pen = DecomposingRecordingPen(glyphs)
    glyphs[name].draw(pen)
    rings, ring = [], []
    for op, args in pen.value:
        if op == "moveTo":
            ring = [args[0]]
        elif op == "lineTo":
            ring.append(args[0])
        elif op == "qCurveTo":
            pts = list(args)
            p0 = ring[-1]
            for i in range(len(pts) - 1):
                c = pts[i]
                e = pts[-1] if i == len(pts) - 2 else ((c[0] + pts[i + 1][0]) / 2, (c[1] + pts[i + 1][1]) / 2)
                for s in range(1, STEPS + 1):
                    t = s / STEPS
                    ring.append(tuple((1 - t) ** 2 * p0[k] + 2 * (1 - t) * t * c[k] + t * t * e[k] for k in (0, 1)))
                p0 = e
        elif op in ("closePath", "endPath"):
            rings.append(ring)
    return rings, glyphs[name].width


def to_polygon(rings):
    shape = Polygon()
    for r in sorted(rings, key=lambda r: -abs(Polygon(r).area)):
        shape = shape.symmetric_difference(Polygon(r).buffer(0))
    return shape


def pack(shape, scale):
    polys = shape.geoms if hasattr(shape, "geoms") else [shape]
    rnd = lambda ring: [[round(x * scale, 3), round(y * scale, 3)] for x, y in list(ring.coords)[:-1]]
    return [[rnd(p.exterior)] + [rnd(i) for i in p.interiors] for p in polys if p.area > 1]


out = {}
for key, axes in {"wide": {"wdth": 98, "wght": 800}, "tall": {"wdth": 66, "wght": 800}}.items():
    font = instantiateVariableFont(TTFont(sys.argv[1]), axes)
    scale = CAP / font["OS/2"].sCapHeight
    out[key] = {}
    for ch in "HARSTYGI":
        rings, width = flatten(font, ch)
        shape = to_polygon(rings).simplify(1.2)
        out[key][ch] = {
            "w": round(width * scale, 3),
            "outer": pack(shape, scale),
            "inner": pack(shape.buffer(-PARAPET / scale, join_style=2), scale),
        }
json.dump(out, open(sys.argv[2], "w"), separators=(",", ":"))
