"""Títeres de los personajes (NPCS de src/js/41, 6x y 63): el humanoide de bestias_puppet.py con la ropa y lo que
lleva cada uno. Sólo hay quieto (respirando, 4 cuadros). Sus otras apariciones (Gonbei en las Cuevas y la Ciudad,
O-Tsuya y Tetsu en el Santuario) usan el mismo sprite (alias en 41-personajes.js).

Salida: src/sprites/n-<id>/base/frame_N.png  (pies abajo al centro, 0.375 u/px)
Uso:    python3 npcs_puppet.py [ids…] [--sheet hoja.png]
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from bestias_puppet import RAIZ, TAU, Lienzo, humanoide, jingasa, kasa, mas, mezcla, rot, tanuki_disfraz, baston  # noqa: E402

PIEL = "#d6bf9c"


def pelo(col, mono_=True):
    def t(L, cab, alto, est, f):
        L.elip(mas(cab, (-.6, -1.2)), 2.6, 1.6, col)
        if mono_:
            L.circ(mas(cab, (-1.8, -2.9)), 1.3, col)
    return t


def vincha_t(L, cab, alto, est, f):
    L.elip(mas(cab, (-.4, -1.1)), 2.6, 1.7, "#15121a"); L.rect(cab[0] - 2.5, cab[1] - 1.3, 5, .8, "#efe6d2")
    ola = math.sin(f * TAU) * .6
    L.poly([mas(cab, (-2.4, -1.3)), mas(cab, (-5.2, -1.6 + ola)), mas(cab, (-5, -.7 + ola)), mas(cab, (-2.4, -.5))], "#efe6d2")


def geisha_t(L, cab, alto, est, f):
    L.elip(mas(cab, (-.4, -1.6)), 2.9, 2.2, "#101014"); L.circ(mas(cab, (-1.6, -3.6)), 1.6, "#101014")
    L.rect(cab[0] - 2, cab[1] - 3.4, .4, 2.6, "#d8a445"); L.circ(mas(cab, (1.6, -3.4)), .6, "#c8382a")


def farol_otsuya(L, mano, ang, est, f):
    p = mas(mano, (2.5, -9))
    L.linea(mano, mas(mano, (1.5, 3)), .7, "#3a2a1a"); L.linea(mano, p, .7, "#3a2a1a"); L.linea(p, mas(p, (2.5, 1)), .4, "#3a2a1a")
    q = mas(p, (2.6, 3.4)); L.elip(q, 1.8, 2.3, "#f0c070"); L.rect(q[0] - 1.3, q[1] - 2.4, 2.6, .5, "#2a1a10"); L.rect(q[0] - 1.3, q[1] + 1.9, 2.6, .5, "#2a1a10")


def katana_cintura(L, mano, ang, est, f):
    L.linea(mas(mano, (-9, 2.5)), mas(mano, (-2, -1)), 1, "#16182b"); L.circ(mas(mano, (-2.6, -.6)), .7, "#d8a445"); L.linea(mas(mano, (-2, -1)), mas(mano, (0, -2)), .9, "#1a1418")


def calabaza(L, hombro, cad, est, f):
    c = mas(cad, (-4.2, -1)); L.circ(mas(c, (0, 2.6)), 1.7, "#b8873a"); L.circ(mas(c, (0, .6)), 1.1, "#b8873a"); L.rect(c[0] - .9, c[1] + 1.4, 1.8, .45, "#c8382a")


def baul(L, hombro, cad, est, f):
    x0, y0 = hombro[0] - 11, hombro[1] - 9
    L.rect(x0, y0, 8.6, 17, "#3a2414"); L.rect(x0 + .8, y0 + .8, 7, 15.4, "#5a3a20")
    for k in range(1, 5):
        L.rect(x0 + .8, y0 + k * 3.4, 7, .5, "#2a180c")
    for k in range(5):
        L.rect(x0 + 3.6 + (2 if k % 2 else -2), y0 + 1.4 + k * 3.4, 1.2, .6, "#c8a050")
    L.rect(x0 + 1.4, y0 + 1.4, 3, 4.6, "#e8dcc0"); L.rect(x0 - .8, y0 - 1.4, 10.2, 1.4, "#1c120a")
    L.linea((x0 + 1, y0 - 1), (x0 - 4, y0 - 4), .5, "#2a1a10"); L.elip((x0 - 4, y0 - 1.6 + math.sin(f * TAU) * .3), 1.8, 2.2, "#f0c070")


def lanza_parada(L, mano, ang, est, f):
    L.linea(mas(mano, (0, 6)), mas(mano, (1, -16)), .7, "#6a4a2a"); L.poly([mas(mano, (1, -16)), mas(mano, (1.8, -19)), mas(mano, (.4, -16.3))], "#c8ccd8")


def rollo(L, mano, ang, est, f):
    L.rect(mano[0], mano[1] - 1.6, 4.6, 2.4, "#e8dcc0"); L.rect(mano[0] - .3, mano[1] - 1.8, .6, 2.8, "#5a3a20"); L.rect(mano[0] + 4.4, mano[1] - 1.8, .6, 2.8, "#5a3a20")


def hacha(L, mano, ang, est, f):
    L.linea(mas(mano, (0, 2)), mas(mano, (-1, -9)), .8, "#3a2a1a"); L.poly([mas(mano, (-1, -9)), mas(mano, (-4.6, -10)), mas(mano, (-4, -6.4)), mas(mano, (-.8, -7))], "#9a9aa8")


def azada(L, mano, ang, est, f):
    L.linea(mas(mano, (0, 5)), mas(mano, (2, -9)), .7, "#6a4a2a"); L.poly([mas(mano, (2, -9)), mas(mano, (5.5, -8)), mas(mano, (5, -7)), mas(mano, (2.2, -8))], "#8a8a98")


def shakujo(L, mano, ang, est, f):
    L.linea(mas(mano, (0, 6)), mas(mano, (.6, -12)), .8, "#6a5a3a"); L.circ(mas(mano, (.6, -13.2)), 1.3, "#d8a445"); L.circ(mas(mano, (.6, -13.2)), .7, "#e8dcc0")


def abanico_geisha(L, mano, ang, est, f):
    for i in range(5):
        L.linea(mano, mas(mano, rot((4.5, 0), -70 + i * 14)), 1.2, "#e8c0c8" if i % 2 else "#d0a0a8")


def bokken(L, mano, ang, est, f):
    L.linea(mas(mano, (-1, 2)), mas(mano, (6, -9)), .9, "#a08050")


def martillo_chico(L, mano, ang, est, f):
    L.linea(mano, mas(mano, (0, -6)), .7, "#4a5068"); L.rect(mano[0] - 1.8, mano[1] - 7.4, 3.6, 2, "#6a7090")


H = humanoide
F = {
    "otsuya": (H, dict(ropa="#4b3f55", piel=PIEL, piernas="#2a2230", faja="#8a6a3a", tocado=pelo("#d9d4cc"), arma=farol_otsuya, ojo="#16121a", alto=13, camina=False)),
    "tetsu": (H, dict(ropa="#2c3448", piel=PIEL, piernas="#161a24", faja="#7f93b8", tocado=vincha_t, arma=katana_cintura, ojo="#16121a", alto=15, camina=False)),
    "gonbei": (H, dict(ropa="#5a3a24", piel="#d9b48e", piernas="#2a1e18", faja="#262020", tocado=jingasa("#26211f", "#c8382a"), espalda=calabaza, arma=None, ojo="#16121a", alto=13.5, ancho=5, camina=False)),
    "kosuke": (H, dict(ropa="#5a4a2a", piel="#dcb88e", piernas="#2a2418", faja="#2c5a5a", tocado=kasa("#a08050"), espalda=baul, arma=None, ojo="#16121a", alto=13.5, camina=False)),
    "heisuke": (H, dict(ropa="#4a3a2a", piel="#d0ac88", piernas="#22180e", faja="#262020", tocado=jingasa("#26211f", "#6a5a3a"), arma=lanza_parada, ojo="#16121a", alto=13.5, camina=False)),
    "cartografo": (H, dict(ropa="#4a5a4a", piel=PIEL, piernas="#2a3028", faja="#c8b070", tocado=pelo("#3a3a3a"), arma=rollo, ojo="#16121a", alto=14.5, camina=False)),
    "lenador": (H, dict(ropa="#5a4a32", piernas="#2a2218", faja="#6a5a3a", sin_cabeza=True, arma=hacha, alto=14, ancho=4.4, camina=False)),
    "campesina": (H, dict(ropa="#6a7a4a", piel="#c8a888", piernas="#3a3a28", faja="#c8b070", tocado=kasa("#c8a860"), arma=azada, ojo="#16121a", alto=12.5, camina=False)),
    "peregrino": (H, dict(ropa="#e0dccc", piel=PIEL, piernas="#b8b4a4", faja="#6a5a3a", tocado=kasa("#c8b080"), arma=shakujo, ojo="#16121a", alto=14.5, camina=False)),
    "geisha": (H, dict(ropa="#8a2a4a", ropa_lo="#5a1a30", piel="#f4ece4", piernas="#4a1a2a", faja="#d8a445", tocado=geisha_t, arma=abanico_geisha, ojo="#16121a", alto=14.5, camina=False)),
    "maestro-dojo": (H, dict(ropa="#e8e0d0", ropa_lo="#c8c0b0", piel="#d0b898", piernas="#2a2420", faja="#5a3a22", tocado=pelo("#c8c0b8"), arma=bokken, ojo="#16121a", alto=15, ancho=4.4, camina=False)),
    "kanemori": (H, dict(ropa="#5a6a8a", piel="#c8d8f0", piernas="#2a3248", faja="#8ab0d8", tocado=pelo("#c8d0e0", False), arma=martillo_chico, ojo="#8ab0d8", alto=15, ancho=4.6, camina=False)),
    "mame": (tanuki_disfraz, dict(tam=.55)),
}


def main():
    ids = [a for a in sys.argv[1:] if not a.startswith("--") and a in F] or list(F)
    fila = []
    for nid in ids:
        fn, ficha = F[nid]
        cuadros = []
        for i in range(4):
            L = Lienzo(30, 26)
            fn(L, ficha, "base", i / 4)
            cuadros.append(L.bajar())
        d = RAIZ / "src" / "sprites" / f"n-{nid}" / "base"
        d.mkdir(parents=True, exist_ok=True)
        for old in d.glob("frame_*.png"):
            old.unlink()
        for i, im in enumerate(cuadros):
            im.save(d / f"frame_{i}.png")
        fila.append(cuadros[0])
        print(f"{nid}: 4 cuadros ({cuadros[0].width}×{cuadros[0].height})")
    if "--sheet" in sys.argv:
        z = 4
        hoja = Image.new("RGBA", (sum(im.width * z + 6 for im in fila), max(im.height for im in fila) * z + 6), (60, 62, 78, 255))
        x = 0
        for im in fila:
            g = im.resize((im.width * z, im.height * z), Image.NEAREST); hoja.paste(g, (x, hoja.height - g.height - 3), g); x += g.width + 6
        hoja.save(sys.argv[sys.argv.index("--sheet") + 1])


if __name__ == "__main__":
    main()
