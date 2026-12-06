"""Mampatkan ikon PNG dalam public/icons (256 warna). Dijalankan oleh tools/make-icons.cjs."""
import os
from PIL import Image

D = os.path.join(os.path.dirname(__file__), '..', 'public', 'icons')
for f in sorted(os.listdir(D)):
    if not f.endswith('.png'):
        continue
    p = os.path.join(D, f)
    before = os.path.getsize(p)
    im = Image.open(p).convert('RGBA').quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
    im.save(p, optimize=True)
    print(f, before, '->', os.path.getsize(p))
