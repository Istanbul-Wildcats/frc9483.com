"""
Adds the Turkish letters A4 SPEED lacks (Ç Ğ İ Ö Ş Ü ç ğ ı ö ş ü, plus Â Î Û â î û) to src/fonts/A4SPEED-Bold.ttf,
as real glyphs: the font's own base letter plus a mark drawn in its style (same 20° slant, sharp parallelogram dots
like its period, comma-shaped cedilla). Lower case in A4 SPEED is small caps, so lower-case marks sit on the x-height.
A `locl` feature gives Turkish/Azeri/Crimean Tatar text a dotted small-cap i (the Latin one has no dot).

Run once on the original font:  pip install fonttools && python3 scripts/a4speed-turkish.py
"""
from copy import deepcopy
from pathlib import Path

from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.pens.areaPen import AreaPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.reverseContourPen import ReverseContourPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

FONT = Path(__file__).resolve().parent.parent / 'src/fonts/A4SPEED-Bold.ttf'
SLANT = 225 / 618  # the font's italic angle, from the stem of I
CAP, XH = 619, 465

font = TTFont(FONT)
if 0xC7 in font.getBestCmap():
    raise SystemExit('A4SPEED-Bold.ttf already has the Turkish letters')
gs = font.getGlyphSet()
glyf, hmtx = font['glyf'], font['hmtx']


def shapes(mark: str, k: float):
    """Contours of a mark in upright units centred on x=0, bottom at y=0, as (x, y, corner radius) points."""
    w, h = 172 * k, 124 * k
    dot = lambda cx: [(cx - w / 2, h, 0), (cx + w / 2, h, 0), (cx + w / 2, 0, 0), (cx - w / 2, 0, 0)]
    if mark == 'dot':
        return [dot(0)]
    if mark == 'dia':
        g = 96 * k
        return [dot(-(w + g) / 2), dot((w + g) / 2)]
    if mark == 'brv':
        # a small U in the font's own build: straight arms, rounded outer corners, flat bowl
        o, a, b, r, ri = 196 * k, 86 * k, 66 * k, 58 * k, 16 * k
        return [[(-o, h, 0), (-o + a, h, 0), (-o + a, b, ri), (o - a, b, ri), (o - a, h, 0), (o, h, 0), (o, 0, r), (-o, 0, r)]]
    if mark == 'crc':
        o, a, t = 205 * k, 112 * k, 64 * k  # half width, stroke, apex width
        return [[(-o, 0, 0), (-t, h, 0), (t, h, 0), (o, 0, 0), (o - a, 0, 0), (0, h - 74 * k, 0), (-o + a, 0, 0)]]
    raise ValueError(mark)


def draw_rounded(pen, pts):
    """Closed polygon whose corners with a radius become quadratic curves (the font's own corner style)."""
    n = len(pts)
    def toward(a, b, d):
        (ax, ay), (bx, by) = a, b
        ln = ((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5
        return (ax + (bx - ax) * d / ln, ay + (by - ay) * d / ln)
    for i, (x, y, r) in enumerate(pts):
        prev, nxt = pts[i - 1][:2], pts[(i + 1) % n][:2]
        start = toward((x, y), prev, r) if r else (x, y)
        if i == 0:
            pen.moveTo(start)
        else:
            pen.lineTo(start)
        if r:
            pen.qCurveTo((x, y), toward((x, y), nxt, r))
    pen.closePath()


def area(drawable):
    p = AreaPen()
    drawable(p)
    return p.value


def compose(name: str, base: str, mark: str):
    g = glyf[base]
    top = XH if base[0].islower() else CAP
    k = 1 if top == CAP else 0.86
    cx0 = (g.xMin + g.xMax - SLANT * top) / 2  # centre of the slanted letter at the baseline
    marks = RecordingPen()
    if mark == 'ced':
        # the font's comma, its head tucked into the letter's bottom stroke
        c, y = 0.8 * k, 30 * k  # lighter than the comma, like a cedilla next to its letter
        dx = cx0 + SLANT * y - (135 + 349) / 2 * c
        gs['comma'].draw(TransformPen(marks, (c, 0, 0, c, dx, y - 153 * c)))
    else:
        bottom = top + (64 if k == 1 else 56)
        for c in shapes(mark, k):
            draw_rounded(marks, [(cx0 + u + SLANT * (v + bottom), v + bottom, r) for u, v, r in c])
    pen = TTGlyphPen(gs)
    gs[base].draw(pen)
    # the font's letters wind one way and its punctuation the other: marks must wind like their letter,
    # or overlaps cancel out and synthetic bold eats them
    if (area(marks.replay) > 0) != (area(gs[base].draw) > 0):
        marks.replay(ReverseContourPen(pen))
    else:
        marks.replay(pen)
    glyf[name] = pen.glyph()
    glyf[name].recalcBounds(glyf)
    hmtx[name] = (hmtx[base][0], glyf[name].xMin)
    return name


NEW = {  # glyph: (unicode, base, mark)
    'Ccedilla': (0xC7, 'C', 'ced'), 'Gbreve': (0x11E, 'G', 'brv'), 'Idotaccent': (0x130, 'I', 'dot'),
    'Odieresis': (0xD6, 'O', 'dia'), 'Scedilla': (0x15E, 'S', 'ced'), 'Udieresis': (0xDC, 'U', 'dia'),
    'Acircumflex': (0xC2, 'A', 'crc'), 'Icircumflex': (0xCE, 'I', 'crc'), 'Ucircumflex': (0xDB, 'U', 'crc'),
    'ccedilla': (0xE7, 'c', 'ced'), 'gbreve': (0x11F, 'g', 'brv'), 'odieresis': (0xF6, 'o', 'dia'),
    'scedilla': (0x15F, 's', 'ced'), 'udieresis': (0xFC, 'u', 'dia'), 'acircumflex': (0xE2, 'a', 'crc'),
    'icircumflex': (0xEE, 'i', 'crc'), 'ucircumflex': (0xFB, 'u', 'crc'), 'i.loclTRK': (None, 'i', 'dot'),
}
order = font.getGlyphOrder() + ['dotlessi'] + list(NEW)
font.setGlyphOrder(order)
glyf.glyphOrder = order
glyf['dotlessi'] = deepcopy(glyf['i'])  # the small-cap i already has no dot
hmtx['dotlessi'] = hmtx['i']
for name, (_, base, mark) in NEW.items():
    compose(name, base, mark)

for table in font['cmap'].tables:
    if table.isUnicode():
        table.cmap[0x131] = 'dotlessi'
        table.cmap.update({u: n for n, (u, _, _) in NEW.items() if u})
font['GDEF'].table.GlyphClassDef.classDefs.update({n: 1 for n in ['dotlessi', *NEW]})
font['post'].extraNames = []
font['post'].mapping = {}

addOpenTypeFeaturesFromString(font, """
languagesystem DFLT dflt;
languagesystem latn dflt;
languagesystem latn TRK;
languagesystem latn AZE;
languagesystem latn CRT;
feature locl {
  script latn;
  language TRK exclude_dflt; sub i by i.loclTRK;
  language AZE exclude_dflt; sub i by i.loclTRK;
  language CRT exclude_dflt; sub i by i.loclTRK;
} locl;
""")
font['OS/2'].ulCodePageRange1 |= 1 << 4  # Turkish (1254)
font.save(FONT)
print('added', len(NEW) + 1, 'glyphs to', FONT.name)
