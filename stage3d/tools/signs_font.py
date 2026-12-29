"""Draws fonts/signs.woff2: the few signs of the games that Fredoka and Nunito lack.

Run it from stage3d/ after a change here: python tools/signs_font.py (needs fonttools and brotli).
"""

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

UNIT = 1000
WIDTH = 760
# Outlines in clockwise order, y upwards, about as heavy as Fredoka in semibold.
SIGNS = {
    "✓": [[(60, 330), (150, 430), (290, 290), (600, 660), (700, 570), (300, 90)]],
    "✗": [
        [(90, 560), (190, 660), (380, 470), (570, 660), (670, 560), (480, 370), (670, 180), (570, 80), (380, 270), (190, 80), (90, 180), (280, 370)]
    ],
    "◀": [[(90, 370), (650, 690), (650, 50)]],
    "▶": [[(110, 690), (670, 370), (110, 50)]],
}


def glyph(outlines):
    pen = TTGlyphPen(None)
    for outline in outlines:
        pen.moveTo(outline[0])
        for point in outline[1:]:
            pen.lineTo(point)
        pen.closePath()
    return pen.glyph()


names = {f"uni{ord(sign):04X}": outlines for sign, outlines in SIGNS.items()}
order = [".notdef", *names]
font = FontBuilder(UNIT, isTTF=True)
font.setupGlyphOrder(order)
font.setupCharacterMap({ord(sign): f"uni{ord(sign):04X}" for sign in SIGNS})
font.setupGlyf({".notdef": glyph([]), **{name: glyph(outlines) for name, outlines in names.items()}})
font.setupHorizontalMetrics({name: (WIDTH, 0) for name in order})
font.setupHorizontalHeader(ascent=974, descent=-236)
font.setupNameTable({"familyName": "FriendsDuel Signs", "styleName": "Regular"})
font.setupOS2(sTypoAscender=974, sTypoDescender=-236, usWinAscent=974, usWinDescent=236)
font.setupPost()
font.font.flavor = "woff2"
font.save("fonts/signs.woff2")
