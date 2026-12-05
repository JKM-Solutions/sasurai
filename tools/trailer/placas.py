"""Placas de texto del tráiler: negras (entre tomas), sobreimpresas (transparentes) y el título final."""
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from pathlib import Path
import random

OUT = Path(__file__).parent / 'placas'; OUT.mkdir(exist_ok=True)
W, H = 1920, 1080
FS = Path.home() / '.local/share/fonts/piel-texto/source-serif-4'
SERIF = str(FS / 'f8-latin-Regular.ttf')
SERIF_B = str(FS / 'f10-latin-Bold.ttf')
CJK = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'
WASHI = (236, 226, 204)
SHU = (200, 56, 42)


def fuente(path, size, idx=0):
    return ImageFont.truetype(path, size, index=idx)


def centrado(d, y, txt, f, fill, track=0):
    if track:
        ancho = sum(d.textlength(c, font=f) for c in txt) + track * (len(txt) - 1)
        x = (W - ancho) / 2
        for c in txt:
            d.text((x, y), c, font=f, fill=fill, anchor='ls'); x += d.textlength(c, font=f) + track
        return
    d.text((W / 2, y), txt, font=f, fill=fill, anchor='ms')


def pincel(d, cx, cy, largo, grosor, color, semilla):
    """Trazo de tinta horizontal con borde irregular (debajo de los textos)."""
    r = random.Random(semilla)
    pts_a, pts_b = [], []
    for i in range(41):
        u = i / 40; x = cx - largo / 2 + u * largo
        w = grosor * (0.35 + 0.65 * (1 - abs(u - 0.45) * 1.6) ** 0.6 if abs(u - .45) < .62 else .2) * (0.85 + r.random() * .3)
        pts_a.append((x, cy - w / 2 + r.uniform(-1, 1))); pts_b.append((x, cy + w / 2 + r.uniform(-1, 1)))
    d.polygon(pts_a + pts_b[::-1], fill=color)


def negra(nombre, lineas, kanji=None):
    im = Image.new('RGB', (W, H), (6, 5, 9)); d = ImageDraw.Draw(im)
    f = fuente(SERIF, 54)
    y0 = H / 2 - (len(lineas) - 1) * 40 + 18
    if kanji:
        d.text((W / 2, y0 - 120), kanji, font=fuente(CJK, 64, 2), fill=SHU, anchor='ms')
    for i, l in enumerate(lineas):
        centrado(d, y0 + i * 80, l, f, WASHI)
    im.save(OUT / f'{nombre}.png')


def sobre(nombre, linea):
    """Texto sobre el juego: banda de sombra suave abajo y la frase en washi."""
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    banda = Image.new('L', (W, H), 0); db = ImageDraw.Draw(banda)
    db.ellipse((W * .18, H * .74, W * .82, H * .96), fill=170)
    banda = banda.filter(ImageFilter.GaussianBlur(60))
    im.putalpha(banda)
    d = ImageDraw.Draw(im)
    f = fuente(SERIF, 50)
    for dx, dy in ((2, 3), (0, 2)):
        d.text((W / 2 + dx, H * .865 + dy), linea, font=f, fill=(0, 0, 0, 200), anchor='ms')
    d.text((W / 2, H * .865), linea, font=f, fill=WASHI + (255,), anchor='ms')
    im.save(OUT / f'{nombre}.png')


def titulo():
    im = Image.new('RGB', (W, H), (6, 5, 9)); d = ImageDraw.Draw(im)
    # sello rojo con el kanji
    s = 230; x0, y0 = W / 2 - s / 2, H * .30 - s / 2
    sello = Image.new('RGBA', (s, s), (0, 0, 0, 0)); ds = ImageDraw.Draw(sello)
    ds.rounded_rectangle((0, 0, s - 1, s - 1), radius=18, fill=SHU + (255,))
    ds.text((s / 2, s / 2 + 8), '浪', font=fuente(CJK, 170, 2), fill=WASHI + (255,), anchor='mm')
    r = random.Random(4)
    for _ in range(260):   # textura de sello gastado
        x, y = r.randrange(s), r.randrange(s); ds.ellipse((x, y, x + r.uniform(1, 4), y + r.uniform(1, 4)), fill=(0, 0, 0, 0))
    im.paste(sello, (int(x0), int(y0)), sello)
    pincel(d, W / 2, H * .62, 760, 18, (40, 30, 34), 3)
    centrado(d, H * .60, 'SASURAI', fuente(SERIF_B, 120), WASHI, track=34)
    centrado(d, H * .70, 'Un metroidvania en tinta', fuente(SERIF, 44), (200, 190, 170))
    im.save(OUT / 'titulo.png')


negra('n1', ['Hace años te echaron de la aldea.'], kanji='浪人')
negra('n2', ['Volviste.', 'Ya no queda nada en pie.'])
negra('n3', ['La espada de tu maestro', 'descansa bajo la montaña.'])
negra('n4', ['Y el fuego…', 'no lo prendieron ellos.'])
sobre('s1', 'Las almas de los aldeanos no se fueron.')
sobre('s2', 'La guardia del castillo custodia las ruinas.')
sobre('s3', 'Leé el aviso. Castigá el error.')
sobre('s4', 'Un mundo entero, conectado.')
sobre('s5', 'Cada guardián, su propia danza.')
titulo()
print('listo', sorted(p.name for p in OUT.iterdir()))
