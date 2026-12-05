import sys, glob, os
from PIL import Image, ImageDraw
tomas = sys.argv[2:]; out = sys.argv[1].split(":")[0]
cols, tw, th = int(sys.argv[1].split(":")[1]) if ":" in sys.argv[1] else 8, 236, 133
filas = []
for t in tomas:
    fs = sorted(glob.glob(f'frames/{t}/*.jpg')); n = len(fs)
    idx = [int(i * (n - 1) / (cols - 1)) for i in range(cols)]
    filas.append((t, [(i, fs[i]) for i in idx]))
im = Image.new('RGB', (cols * tw, len(filas) * (th + 14)), (30, 30, 30)); d = ImageDraw.Draw(im)
for r, (t, fr) in enumerate(filas):
    for c, (i, f) in enumerate(fr):
        im.paste(Image.open(f).resize((tw - 2, th)), (c * tw, r * (th + 14) + 14))
        d.text((c * tw + 2, r * (th + 14)), f'{t} {i}', fill=(255, 255, 0))
im.save(out)
