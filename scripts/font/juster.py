"""Bygg overskriftsskriften fra installert Fontsource med fonttools og brotli."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen

root = Path(__file__).resolve().parents[2]
src = root / 'node_modules/@fontsource/barlow-condensed'
font = TTFont(src / 'files/barlow-condensed-latin-700-italic.woff2', recalcTimestamp=False)
# Behold de ytre endene av streken, og fullfør den gjennom det åpne feltet.
for char, shift, advance, cx, cy, dx, dy in [
    ('Ø', 20, 497, 252, 350, 120, 205),
    ('ø', 10, 450, 226, 257, 91, 147),
]:
    name = font.getBestCmap()[ord(char)]
    pen = TTGlyphPen(None)
    glyph = font['glyf'][name]
    glyph.draw(TransformPen(pen, (1, 0, 0, 1, shift, 0)), font['glyf'])
    cx += shift
    pen.moveTo((cx-dx-25, cy-dy))
    pen.lineTo((cx+dx-25, cy+dy))
    pen.lineTo((cx+dx+25, cy+dy))
    pen.lineTo((cx-dx+25, cy-dy))
    pen.closePath()
    font['glyf'][name] = pen.glyph()
    font['glyf'][name].flags[0] |= 0x40  # OVERLAP_SIMPLE
    font['hmtx'][name] = (advance, glyph.xMin + shift)

for item in font['name'].names:
    value = {1:'Morothon Display', 2:'Bold Italic', 3:'Morothon Display Bold Italic 1.0',
             4:'Morothon Display Bold Italic', 6:'MorothonDisplay-BoldItalic',
             16:'Morothon Display',17:'Bold Italic'}.get(item.nameID)
    if value:
        item.string = value.encode(item.getEncoding())
font.save(root / 'src/morothon-display.woff2')
(root / 'public/skrift-OFL.txt').write_bytes((src / 'LICENSE').read_bytes())
