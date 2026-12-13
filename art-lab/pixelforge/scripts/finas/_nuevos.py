"""Utilidades comunes de los títeres de la tanda 2 (los 12 bichos de variedad: 47c/48c-elites.js).

Cada bicho es un script en finas/ que declara ESTADOS y llama a guardar():
    ESTADOS = {"base": (6, True, fn), "prepara": (2, False, fn)}      # (cuadros, cíclico, fn(L, f))
    guardar("jabali", ESTADOS, w_mundo, h_mundo)
f va de 0..1 (cíclico: i/n; no cíclico: i/(n-1)). Un estado puede traer su propio lienzo: (n, cic, fn, w, h).
Salida: src/sprites/b-<id>/<estado>/frame_N.png (el cargador del juego los toma solos).
Con SHEET=ruta.png en el entorno, además deja una hoja de contacto ampliada para revisar a ojo.
Unidades del mundo, origen en los pies, y negativa hacia arriba (igual que bestias_puppet).
"""
from __future__ import annotations

import math
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from bestias_puppet import K, RAIZ, TAU, Lienzo, mezcla  # noqa: E402,F401
from esqueleto import brazo, pierna, punto, seg  # noqa: E402,F401
from PIL import Image  # noqa: E402


def bez(p0, p1, p2, p3, n=10):
    out = []
    for i in range(n + 1):
        t = i / n; u = 1 - t
        out.append((u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0],
                    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1]))
    return out


def cinta(L, pts, w0, w1, col):
    """Cinta que se afina a lo largo de una poligonal."""
    n = len(pts) - 1
    for i in range(n):
        a, b = i / n, (i + 1) / n
        seg(L, pts[i], pts[i + 1], w0 + (w1 - w0) * a, w0 + (w1 - w0) * b, col)


def pata(L, base, angs, largos, anchos, col, pie=None):
    """Pata de varios huesos (ángulos como en esqueleto: 0 = abajo, + = adelante)."""
    pts = [base]
    for a, l in zip(angs, largos):
        pts.append(punto(pts[-1], a, l))
    for i in range(len(pts) - 1):
        seg(L, pts[i], pts[i + 1], anchos[min(i, len(anchos) - 1)], anchos[min(i + 1, len(anchos) - 1)], col)
    if pie:
        L.elip((pts[-1][0] + .5, pts[-1][1] - .1), anchos[-1] * 1.2, anchos[-1] * .55, pie)
    return pts


def guardar(bid, estados, w, h, post=None):
    raiz = RAIZ / "src" / "sprites" / ("b-" + bid)
    if raiz.exists():
        for d in raiz.iterdir():
            if d.is_dir():
                for old in d.glob("frame_*.png"):
                    old.unlink()
    filas = []
    for est, spec in estados.items():
        n, cic, fn = spec[:3]
        ew, eh = (spec[3], spec[4]) if len(spec) > 3 else (w, h)
        d = raiz / est
        d.mkdir(parents=True, exist_ok=True)
        fila = []
        for i in range(n):
            L = Lienzo(ew, eh)
            fn(L, (i / n) if cic else (i / max(1, n - 1)))
            im = L.bajar()
            if post:
                im = post(im, est, i, n)
            im.save(d / f"frame_{i}.png")
            fila.append(im)
        filas.append((est, fila))
    print(bid + ":", ", ".join(f"{e}×{len(f)}" for e, f in filas))
    ruta = os.environ.get("SHEET")
    if ruta:
        hoja(filas, ruta)


def hoja(filas, ruta, z=4):
    ancho = max(sum(im.width + 2 for im in f) for _, f in filas) * z
    alto = sum(max(im.height for im in f) + 3 for _, f in filas) * z
    S = Image.new("RGBA", (ancho + 8, alto + 8), (74, 82, 96, 255))
    y = 4
    for _, f in filas:
        x = 4
        for im in f:
            S.alpha_composite(im.resize((im.width * z, im.height * z), Image.NEAREST), (x, y))
            x += (im.width + 2) * z
        y += (max(im.height for im in f) + 3) * z
    S.save(ruta)


# ---------- humanoide parametrizable (para los guerreros: sobre el esqueleto de esqueleto.py) ----------
def caminar(f, amp=16, base=6, alza=12):
    s = math.sin(f * TAU)
    return ((amp * s + base, amp * s - base + alza * max(0, s)), (-amp * s + base, -amp * s - base + alza * max(0, -s))), abs(math.cos(f * TAU)) * .3


def humano(L, *, piernas, incl, bob, brazos, cols, torso, cabeza, arma=None, tras=None, cadera_y=-6.3, esc=1.0, ancho_pierna=1.15):
    """Dibuja el cuerpo y llama a los ganchos: tras(L, ctx) antes del cuerpo, torso(L, ctx), cabeza(L, ctx, cab), arma(L, ctx, mano).
    cols: dict con 'pierna', 'pierna_lo', 'polaina', 'brazo', 'manga', 'brazo_lo', 'manga_lo', 'mano'."""
    cadera = (0, cadera_y + bob)
    pecho = punto(cadera, 180 - incl, 4.8 * esc)
    hf, hd = (pecho[0] + .9, pecho[1] + .7), (pecho[0] - 1, pecho[1] + .6)
    ctx = dict(cadera=cadera, pecho=pecho, hf=hf, hd=hd, incl=incl)
    if tras:
        tras(L, ctx)
    pierna(L, (cadera[0] - .5, cadera[1]), *piernas[1], (cols["pierna_lo"], "#08060c"), ancho=ancho_pierna, polaina=cols.get("polaina_lo"), esc=esc)
    brazo(L, hd, brazos[1][0], brazos[1][1], (cols["brazo_lo"], cols["manga_lo"]), mano_col=cols["mano"], esc=esc)
    torso(L, ctx)
    pierna(L, (cadera[0] + .5, cadera[1]), *piernas[0], (cols["pierna"], cols["pierna_lo"]), ancho=ancho_pierna, polaina=cols.get("polaina"), esc=esc)
    cab = punto(pecho, 180 - incl * .5, 2.1 * esc)
    cabeza(L, ctx, cab)
    codo, mano = brazo(L, hf, brazos[0][0], brazos[0][1], (cols["brazo"], cols["manga"]), mano_col=cols["mano"], esc=esc)
    if arma:
        arma(L, ctx, mano)
    return ctx, cab, mano


def espada(L, mano, ang, largo, hoja="#e8eef5", filo="#9aa6b8", tsuka="#1a1418", tsuba="#d8a445", curva=.7):
    r = math.radians(ang); d = (math.sin(r), math.cos(r)); n = (d[1], -d[0])
    seg(L, (mano[0] - d[0] * 2.2, mano[1] - d[1] * 2.2), mano, 1.0, .95, tsuka)
    L.elip(mano, 1.0, .45, tsuba, math.atan2(d[1], d[0]) + math.pi / 2)
    punta = (mano[0] + d[0] * largo + n[0] * curva, mano[1] + d[1] * largo + n[1] * curva)
    medio = (mano[0] + d[0] * largo * .55 + n[0] * curva * .45, mano[1] + d[1] * largo * .55 + n[1] * curva * .45)
    seg(L, mano, medio, .75, .65, hoja); seg(L, medio, punta, .65, .3, hoja)
    seg(L, (mano[0] + n[0] * .22, mano[1] + n[1] * .22), (medio[0] + n[0] * .22, medio[1] + n[1] * .22), .22, .2, filo)
    return punta


def arco_tajo(L, c, r, a0, a1, col="#f4efe4", w=1.3, n=14):
    """Media luna del tajo, horneada en el cuadro (ángulos en radianes, 0 = +x, sentido horario porque y baja)."""
    pts = [(c[0] + math.cos(a0 + (a1 - a0) * i / n) * r, c[1] + math.sin(a0 + (a1 - a0) * i / n) * r) for i in range(n + 1)]
    cinta(L, pts, .2, w, col)
