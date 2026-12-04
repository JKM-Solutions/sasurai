"""Títeres de los props del fondo (los decorados que el terreno dibuja apoyados en el piso: drawStatic en
src/js/22-terrain.js y STATIC_EXTRA en 21d-biomas.js). Tres variantes por prop (cambian tamaños y detalles)
para que no se repitan iguales. Mismo lienzo que las bestias (0.375 u/px, apoyo abajo al centro).

Salida: src/sprites/p-<prop>/v<N>/frame_0.png
Uso:    python3 props_puppet.py [props…] [--sheet hoja.png]
"""
from __future__ import annotations

import math
import random
import zlib
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from bestias_puppet import RAIZ, TAU, Lienzo, mas, mezcla, rot  # noqa: E402


def spears(L, r):
    for i in range(3):
        a = -90 + (r.random() - .5) * 50; largo = 9 + r.random() * 9; bx = (i - 1) * 3
        tip = mas((bx, 0), rot((largo, 0), a))
        L.linea((bx, 1), tip, .8, "#2e2116")
        if r.random() < .6:
            L.poly([tip, mas(tip, rot((3, -.8), a)), mas(tip, rot((3, .8), a))], "#b9c0cc")
        else:
            L.rect(tip[0] - .2, tip[1], 3, 4.5, "#6b1d15")
    L.elip((0, -.2), 5, .9, "#1a1410")


def armor(L, r):
    L.poly([(-6, 0), (-4.5, -3.5), (4, -3.5), (6, 0)], "#3a1d16")
    for k in range(3):
        L.rect(-5 + k * .5, -3 + k * 1, 9.5 - k, .6, "#6a3426")
    L.elip((1, -4.6), 3, 2, "#1c1d2b"); L.rect(-2, -4, 6, .6, "#2a2b3e")
    L.linea((-1, -6.6), (3, -6.6), .5, "#d8a445")
    if r.random() < .5:
        L.linea((4, 0), (9, -3), .7, "#5a4030"); L.linea((9, -3), (10.5, -3.6), .7, "#b9c0cc")


def barrel(L, r):
    h = 7 + r.random() * 2
    L.rect(-3.6, -h, 7.2, h, "#2a1a12"); L.rect(-3.6, -h, 2.2, h, "#22140e"); L.elip((0, -h), 3.6, 1, "#1a0f0a")
    for y in (-h + 1.5, -2.5):
        L.rect(-3.7, y, 7.4, .7, "#4a3020")
    if r.random() < .6:
        L.rect(-1, -h - .7, 2, .5, "#ff6e3c")


def jizo(L, r):
    L.rect(-3, -1.5, 6, 1.5, "#5d5c6e")
    L.poly([(-2.6, -1.5), (-3, -6), (-1.5, -7.6), (1.5, -7.6), (3, -6), (2.6, -1.5)], "#6d6c80")
    L.poly([(-2.6, -1.5), (-3, -6), (-1.5, -7.6), (-.6, -7.6), (-.6, -1.5)], "#5d5c6e")
    L.circ((0, -9.2), 2.3, "#7d7c90"); L.circ((-.6, -9.2), 1.6, "#6d6c80")
    L.poly([(-2.6, -7), (2.6, -7), (0, -4)], "#b8352a")
    if r.random() < .5:   # sombrerito de paja
        L.poly([(-4, -10.6), (0, -13), (4, -10.6)], "#a08050")


def stump(L, r):
    for i in range(3):
        bx, h = (i - 1) * 2.6, 3 + r.random() * 5
        L.poly([(bx - 1.1, 0), (bx - 1.1, -h), (bx + 1.1, -h - 1.2), (bx + 1.1, 0)], "#3f6a32")
        L.poly([(bx - 1.1, -h), (bx + 1.1, -h - 1.2), (bx + .6, -h - .4)], "#c9d8a0")
        L.rect(bx - 1.1, -h * .5, 2.2, .4, "#2a4a22")


def sign(L, r):
    L.rect(-.6, -12, 1.2, 12, "#2a1d14")
    L.rect(-5, -13, 10, 7, "#6a5038"); L.rect(-4.3, -12.3, 8.6, 5.6, "#7a6048")
    L.rect(-5.6, -13.8, 11.2, 1, "#2a1d14")
    for k in range(3):
        L.rect(-3 + k * 2.2, -11.4 + (k % 2) * .6, 1.2, 3.4, "#120c08")


def crystal(L, r):
    for i in range(3):
        bx, h, a = (i - 1) * 2.2, 4 + r.random() * 5, (i - 1) * 17
        pts = [rot(p, a) for p in ((-1.2, 0), (-.9, -h), (0, -h - 1.6), (.9, -h), (1.2, 0))]
        L.poly([mas((bx, 0), p) for p in pts], "#3f9e8a")
        L.poly([mas((bx, 0), rot(p, a)) for p in ((-.3, -.5), (-.2, -h), (0, -h - 1.4), (.2, -h + .5))], "#c4fff0")


def mush(L, r):
    for i in range(3):
        bx, h = (i - 1) * 2.4, 1.5 + r.random() * 2.5
        L.rect(bx - .35, -h, .7, h, "#d6e4ef")
        L.poly([(bx - 1.6, -h), (bx - 1.2, -h - 1.2), (bx, -h - 1.6), (bx + 1.2, -h - 1.2), (bx + 1.6, -h)], "#6fb8ff")
        L.rect(bx - .5, -h - 1.1, .4, .4, "#c8e8ff")


def candles(L, r):
    L.rect(-4, -.6, 8, .6, "#3a2a1a")
    for i in range(3):
        bx, h = (i - 1) * 2.2, 2.5 + r.random() * 2.5
        L.rect(bx - .6, -h, 1.2, h, "#efe6d2"); L.elip((bx, -h - 1), .5, 1.1, "#ffcf70"); L.rect(bx - .1, -h - .3, .2, .4, "#2a1a10")


def offering(L, r):
    L.rect(-5, -5, 10, 5, "#4a2a1a")
    for k in range(5):
        L.rect(-4.4 + k * 2, -5, .6, 1.8, "#1a0e08")
    L.rect(-5.5, -5.6, 11, .7, "#c8a050")
    if r.random() < .6:   # un cuenco de arroz arriba
        L.elip((1.5, -6.2), 1.8, .9, "#efe6d2"); L.rect(-.3, -6.2, 3.6, .8, "#8a3a2a")


def gavilla(L, r):
    for i in range(3):
        bx = (i - 1) * 3
        L.poly([(bx - 2, 0), (bx, -9 - r.random() * 3), (bx + 2, 0)], "#b8a050")
        L.poly([(bx - 2, 0), (bx, -9), (bx - .4, 0)], "#a08a40")
        L.rect(bx - 1.6, -4, 3.2, .8, "#6a5a2a")


def tinaja(L, r):
    L.elip((0, -4), 4.5, 4, "#4a3a2a"); L.elip((-1.4, -4), 2.6, 3.4, "#3a2c20")
    L.elip((0, -7.6), 3.4, .8, "#96c8d2"); L.rect(-4.7, -5, 9.4, .6, "#c8b070")


def andon(L, r):
    L.rect(-.7, -6, 1.4, 6, "#2a1a12"); L.rect(-3.5, -1, 7, 1, "#2a1a12")
    L.rect(-3, -13, 6, 7, "#e8d8b0"); L.rect(-2.4, -12.4, 4.8, 5.6, "#f8c878")
    L.rect(-3.6, -13.6, 7.2, 1, "#2a1a12"); L.rect(-3.6, -6.4, 7.2, .8, "#2a1a12"); L.rect(-.2, -13, .4, 7, "#2a1a12")


def maceta(L, r):
    L.poly([(-3, -4), (3, -4), (2.4, 0), (-2.4, 0)], "#5a3a2a")
    for i in range(4):
        L.elip((-2 + i * 1.4, -6 - r.random() * 3), 1.6, 2.6, "#3a5a30" if i % 2 else "#4a6a38", (i - 1.5) * .4)
    if r.random() < .5:
        L.circ((1, -9), .8, "#e8a0b0")


def yunque(L, r):
    L.rect(-2, -4, 4, 4, "#2a2a30")
    L.poly([(-6, -4), (5, -4), (7, -6.5), (-5, -6.5)], "#2a2a30"); L.rect(-5, -6.8, 10, .6, "#4a4a54")
    if r.random() < .5:
        L.linea((-6, 0), (-2, -6), .6, "#5a3a20"); L.rect(-7.5, -1, 3, 2, "#3a3a44")


def carbon(L, r):
    for i in range(7):
        L.circ((-4 + r.random() * 8, -1 - r.random() * 2.5), 1.2 + r.random(), "#2a1a14" if r.random() < .5 else "#3a2018")
    for i in range(3):
        L.circ((-3 + r.random() * 6, -1.5 - r.random() * 1.5), .6, "#ff7832")


def pico(L, r):
    L.linea((-3, 0), (3, -10), .8, "#5a3a20")
    L.linea((0, -11), (3, -9), 1, "#8a8a98"); L.linea((3, -9), (6, -9.5), 1, "#8a8a98")
    if r.random() < .5:
        L.rect(-6, -1.5, 4, 1.5, "#3a3030")


def yukimi(L, r):
    for s in (-1, 1):
        L.rect(s * 3 - .5, -5, 1, 5, "#5a5a68")
    L.rect(-2.5, -8, 5, 3, "#5a5a68"); L.rect(-1.6, -7.4, 3.2, 1.8, "#f8d296")
    L.poly([(-7, -8), (0, -12), (7, -8)], "#5a5a68")
    L.poly([(-6.6, -8.6), (0, -13.4), (6.6, -8.6), (0, -10.8)], "#e8eef8")


def pinito(L, r):
    for k in range(3):
        L.poly([(-5 + k, -k * 3.5), (0, -6 - k * 3.5), (5 - k, -k * 3.5)], "#2a3a3a" if k % 2 else "#344646")
        L.elip((0, -5 - k * 3.5), 2.4 - k * .5, .7, "#e8eef8")
    L.rect(-.5, -1, 1, 1.5, "#3a2a1a")


def coral(L, r):
    for i in range(4):
        a = -90 + (i - 1.5) * 26; l = 5 + r.random() * 4
        m = mas((0, 0), rot((l, 0), a)); L.linea((0, 0), m, 1, "#a05a5a")
        L.linea(m, mas(m, rot((3, 0), a - 23)), .8, "#b86a6a")


def alga(L, r):
    for k in range(2):
        x0 = (k - .5) * 3; h = 12 + r.random() * 8
        pts = [(x0 + math.sin(i * 1.1 + k) * 1.6, -h * i / 7) for i in range(8)]
        for a, b in zip(pts, pts[1:]):
            L.linea(a, b, 1.2, "#3a8a7a" if k else "#2a7a6a")


def charco(L, r):
    L.elip((0, -.4), 7 + r.random() * 4, 1.3, "#050407"); L.elip((2, -.6), 2, .4, "#5a1a20")


def pincel(L, r):
    L.linea((0, 0), (5, -10), 1.2, "#6a4a2a"); L.poly([(-1, 1), (1.2, .2), (0, 3)], "#0a090c")


def kitsune(L, r):
    L.rect(-3, -1.5, 6, 1.5, "#a8a090")
    L.elip((0, -5), 2.4, 3.6, "#d8d0c0"); L.elip((-.8, -5), 1.4, 3, "#c8c0b0")
    L.circ((.8, -9.4), 2, "#d8d0c0")
    L.poly([(-.4, -10.6), (-.1, -13), (.9, -11)], "#d8d0c0"); L.poly([(1.4, -11), (2.6, -13), (2.6, -10.4)], "#d8d0c0")
    L.rect(-2.2, -7.6, 4.4, 1.2, "#c8382a"); L.elip((-3, -3), 1.4, 2.6, "#d8d0c0", .6)


def toriichico(L, r):
    for s in (-1, 1):
        L.rect(s * 3 - .5, -8, 1, 8, "#a0281e")
    L.rect(-5, -8.6, 10, 1, "#a0281e"); L.rect(-4, -7, 8, .6, "#a0281e"); L.rect(-5.4, -9.2, 10.8, .6, "#1a0a08")


def kitsunebi(L, r):
    L.rect(-1, -6, 2, 6, "#4a4656"); L.rect(-1.6, -6.4, 3.2, .6, "#5a5666")
    L.circ((0, -8.4), 1.6, "#ffb45a"); L.circ((0, -8.4), .8, "#fff0c8")


PROPS = {n: f for n, f in globals().items() if callable(f) and n in (
    "spears armor barrel jizo stump sign crystal mush candles offering gavilla tinaja andon maceta yunque carbon pico "
    "yukimi pinito coral alga charco pincel kitsune toriichico kitsunebi").split()}
VARIANTES = 3


def main():
    nombres = [a for a in sys.argv[1:] if not a.startswith("--") and a in PROPS] or list(PROPS)
    fila = []
    for n in nombres:
        for v in range(VARIANTES):
            L = Lienzo(26, 24)
            PROPS[n](L, random.Random(zlib.crc32(f"{n}:{v}".encode())))
            im = L.bajar()
            d = RAIZ / "src" / "sprites" / f"p-{n}" / f"v{v}"
            d.mkdir(parents=True, exist_ok=True)
            im.save(d / "frame_0.png")
            fila.append(im)
        print(n)
    if "--sheet" in sys.argv:
        z, cols = 4, VARIANTES * 6
        w, h = fila[0].width * z + 4, fila[0].height * z + 4
        hoja = Image.new("RGBA", (cols * w, ((len(fila) + cols - 1) // cols) * h), (60, 62, 78, 255))
        for i, im in enumerate(fila):
            g = im.resize((im.width * z, im.height * z), Image.NEAREST); hoja.paste(g, ((i % cols) * w, (i // cols) * h), g)
        hoja.save(sys.argv[sys.argv.index("--sheet") + 1])


if __name__ == "__main__":
    main()
