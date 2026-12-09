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
    """Contours of a mark in upright units centred on x=0, bottom at y=0 (k scales it for small caps)."""
    w, h = 172 * k, 124 * k
    dot = lambda cx: [(cx - w / 2, h), (cx + w / 2, h), (cx + w / 2, 0), (cx - w / 2, 0)]
    if mark == 'dot':
        return [dot(0)]
    if mark == 'dia':
        g = 96 * k
        return [dot(-(w + g) / 2), dot((w + g) / 2)]
    if mark == 'brv':
        o, a, b, c = 190 * k, 92 * k, 64 * k, 34 * k  # half width, arm, bowl thickness, corner
        return [[(-o, h), (-o + a, h), (-o + a, b), (o - a, b), (o - a, h), (o, h), (o, c), (o - c, 0), (-o + c, 0), (-o, c)]]
    if mark == 'crc':
        o, a, t = 205 * k, 112 * k, 64 * k  # half width, stroke, apex width
        return [[(-o, 0), (-t, h), (t, h), (o, 0), (o - a, 0), (0, h - 74 * k), (-o + a, 0)]]
    raise ValueError(mark)


def compose(name: str, base: str, mark: str):
    g = glyf[base]
    top = XH if base[0].islower() else CAP
    k = 1 if top == CAP else 0.86
    cx0 = (g.xMin + g.xMax - SLANT * top) / 2  # centre of the slanted letter at the baseline
    pen = TTGlyphPen(gs)
    gs[base].draw(pen)
    if mark == 'ced':
        # the font's comma, its head tucked into the letter's bottom stroke
        y = 30 * k
        dx = cx0 + SLANT * y - (135 + 349) / 2 * k
        gs['comma'].draw(TransformPen(pen, (k, 0, 0, k, dx, y - 153 * k)))
    else:
        bottom = top + (64 if k == 1 else 56)
        for c in shapes(mark, k):
            pts = [(cx0 + u + SLANT * (v + bottom), v + bottom) for u, v in c]
            pen.moveTo(pts[0])
            for p in pts[1:]:
                pen.lineTo(p)
            pen.closePath()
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
