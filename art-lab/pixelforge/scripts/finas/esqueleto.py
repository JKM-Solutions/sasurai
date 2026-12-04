"""Esqueleto humanoide para los títeres finos: huesos que se afinan, rodillas y codos que se doblan.
Coordenadas en unidades del mundo, origen en los pies (como bestias_puppet). Ángulos en grados:
0 = hacia abajo, + = hacia adelante (+x).
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from bestias_puppet import mezcla  # noqa: E402,F401


def seg(L, a, b, w0, w1, col):
    """Hueso de a a b que se afina de w0 a w1, con las juntas redondeadas a su medida."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    n = math.hypot(dx, dy) or 1
    nx, ny = -dy / n, dx / n
    L.poly([(a[0] + nx * w0 / 2, a[1] + ny * w0 / 2), (b[0] + nx * w1 / 2, b[1] + ny * w1 / 2),
            (b[0] - nx * w1 / 2, b[1] - ny * w1 / 2), (a[0] - nx * w0 / 2, a[1] - ny * w0 / 2)], col)
    L.circ(a, w0 / 2, col); L.circ(b, w1 / 2, col)


def punto(p, ang, largo):
    r = math.radians(ang)
    return (p[0] + math.sin(r) * largo, p[1] + math.cos(r) * largo)


def pierna(L, cadera, a_muslo, a_pierna, cols, esc=1.0, ancho=1.0, pie_col=None, polaina=None):
    """a_muslo: ángulo del muslo; a_pierna: ángulo de la pierna (la rodilla dobla hacia adelante)."""
    rod = punto(cadera, a_muslo, 3.1 * esc)
    tob = punto(rod, a_pierna, 3.0 * esc)
    col, sombra = cols
    seg(L, cadera, rod, 2.1 * ancho * esc, 1.6 * ancho * esc, col)
    seg(L, rod, tob, 1.5 * ancho * esc, 1.05 * ancho * esc, col)
    L.poly([(rod[0] - .5 * esc, rod[1] - .2), (rod[0] + .6 * esc, rod[1]), (rod[0] + .2 * esc, rod[1] + .7 * esc)], sombra)   # pliegue de la rodilla
    if polaina:
        seg(L, punto(rod, a_pierna, 1.0 * esc), punto(rod, a_pierna, 2.7 * esc), 1.35 * esc, 1.1 * esc, polaina)
    pie = (tob[0] + 1.5 * esc, tob[1] + .15)
    seg(L, (tob[0] - .25 * esc, tob[1]), pie, .95 * esc, .7 * esc, pie_col or "#0e0b0a")
    return rod, tob


def brazo(L, hombro, a_brazo, a_ante, cols, esc=1.0, mano_col=None, ancho=1.0):
    codo = punto(hombro, a_brazo, 2.5 * esc)
    mano = punto(codo, a_ante, 2.3 * esc)
    col, sombra = cols
    seg(L, hombro, codo, 1.6 * ancho * esc, 1.25 * ancho * esc, col)
    seg(L, codo, mano, 1.2 * ancho * esc, .95 * ancho * esc, sombra)
    L.circ(mano, .7 * esc, mano_col or "#2a1a12")
    return codo, mano
