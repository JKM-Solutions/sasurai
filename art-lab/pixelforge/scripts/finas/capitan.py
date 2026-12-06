"""REEMPLAZADO (2026-12-06) por capitan_puppet.py: el Capitán tiene títere propio a ×2 del ronin. Este ya no escribe
en src/sprites/j-capitan (iría a src/sprites/j-capitan-viejo) para no pisarlo.

El Capitán de lanceros (jefe del Puente del río), sobre el esqueleto humanoide (finas/esqueleto.py).

Dō de laca roja con cordón dorado, kabuto negro con maedate de media luna, sashimono (estandarte) a la
espalda y el yari (lanza recta) tomado con las dos manos.
Grupos (uno por estado del jefe en src/js/61-jefe-capitan.js):
  base (guardia, avanza con la lanza al frente, 6) · carga (retrae la lanza antes de la estocada, 2)
  estocada (se tira a fondo, 3) · alza (la lanza sobre la cabeza, 2) · barrido (arco de arriba abajo, 3)
  agacha (junta fuerza para saltar, 2) · salto (en el aire, la punta abajo, 2) · garrocha (colgado de la
  lanza clavada, 3) · grito (clava la lanza y ruge, 2) · pausa (la punta en el piso, jadea, 4)

Uso: python3 finas/capitan.py   → src/sprites/j-capitan
"""
from __future__ import annotations

import math
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from bestias_puppet import RAIZ, TAU, Lienzo  # noqa: E402
from esqueleto import pierna, punto, seg  # noqa: E402

C = dict(lam="#8a2a1e", lam_hi="#b0402c", lam_lo="#561810", cordon="#d8a445", tela="#1e2230", tela_lo="#10121c",
         kin="#e0b050", kabuto="#1a1418", kabuto_hi="#2e262c", menpo="#2a1410", ojo="#ffd070", piel="#2a1a12",
         asta="#6a4a2c", asta_hi="#8a6438", hoja="#e8eef5", hoja_lo="#9aa6b8", banda="#c8382a", tela_banda="#efe6d2")


def ik(L, hombro, mano, cols, a=2.5, b=2.3):
    """Brazo de dos huesos que llega a `mano` con el codo hacia abajo y atrás."""
    dx, dy = mano[0] - hombro[0], mano[1] - hombro[1]
    d = max(.3, min(a + b - .05, math.hypot(dx, dy)))
    ux, uy = dx / (math.hypot(dx, dy) or 1), dy / (math.hypot(dx, dy) or 1)
    mano = (hombro[0] + ux * d, hombro[1] + uy * d)
    x = (a * a - b * b + d * d) / (2 * d); h = math.sqrt(max(0, a * a - x * x))
    nx, ny = -uy, ux
    if ny < 0 or (abs(ny) < .2 and nx > 0):   # el codo hacia abajo y atrás
        nx, ny = -nx, -ny
    codo = (hombro[0] + ux * x + nx * h, hombro[1] + uy * x + ny * h)
    seg(L, hombro, codo, 1.6, 1.25, cols[0]); seg(L, codo, mano, 1.2, .95, cols[1])
    L.circ(mano, .72, C["piel"])
    return mano


def yari(L, mano, ang, atras=7.5, adelante=11.5):
    """La lanza pasa por `mano` (la de adelante) apuntando a `ang`; devuelve la punta y la otra empuñadura."""
    r = math.radians(ang); d = (math.sin(r), math.cos(r)); n = (d[1], -d[0])
    culo = (mano[0] - d[0] * atras, mano[1] - d[1] * atras)
    base = (mano[0] + d[0] * adelante, mano[1] + d[1] * adelante)
    seg(L, culo, base, .62, .55, C["asta"])
    seg(L, (culo[0] + n[0] * .15, culo[1] + n[1] * .15), (base[0] + n[0] * .15, base[1] + n[1] * .15), .2, .2, C["asta_hi"])
    L.circ(culo, .4, C["kin"])                                                   # regatón
    seg(L, (base[0] - d[0] * 1.2, base[1] - d[1] * 1.2), base, .75, .75, C["kabuto"])   # tsuba/atadura
    L.circ((base[0] - d[0] * .9, base[1] - d[1] * .9), .5, C["banda"])                  # borla roja
    punta = (base[0] + d[0] * 3.2, base[1] + d[1] * 3.2)
    mid = (base[0] + d[0] * 1.2, base[1] + d[1] * 1.2)
    L.poly([base, (mid[0] + n[0] * .55, mid[1] + n[1] * .55), punta, (mid[0] - n[0] * .55, mid[1] - n[1] * .55)], C["hoja"])
    seg(L, base, punta, .18, .1, C["hoja_lo"])
    otra = (mano[0] - d[0] * 3.6, mano[1] - d[1] * 3.6)
    return punta, otra


def placas(L, x0, y0, x1, y1, filas):
    for k in range(filas):
        y = y0 + (y1 - y0) * k / filas; hh = (y1 - y0) / filas
        L.poly([(x0, y), (x1, y - .1), (x1, y + hh), (x0, y + hh + .1)], C["lam"] if k % 2 else C["lam_hi"])
        for j in range(3):
            L.circ((x0 + (x1 - x0) * (j + .5) / 3, y + .35), .16, C["cordon"])


def sashimono(L, hd, ph, viento=1.0):
    tope = (hd[0] - 2.2, hd[1] - 12.5)
    seg(L, (hd[0] - .6, hd[1] + 1.5), tope, .35, .3, C["asta"])
    o = math.sin(ph) * .8 * viento
    pts = [(tope[0] + .1, tope[1] + .3), (tope[0] - 5 + o, tope[1] + .8 + o * .3), (tope[0] - 4.6 + o * 1.4, tope[1] + 8.4),
           (tope[0] + .2, tope[1] + 7.8)]
    L.poly(pts, C["banda"])
    L.poly([(tope[0] + .1, tope[1] + .3), (tope[0] - 5 + o, tope[1] + .8 + o * .3), (tope[0] - 5 + o * 1.1, tope[1] + 1.8 + o * .3),
            (tope[0] + .1, tope[1] + 1.3)], C["kabuto"])                         # travesaño
    cm = (tope[0] - 2.3 + o * .6, tope[1] + 4.8)
    L.circ(cm, 1.55, C["tela_banda"]); L.circ(cm, .75, C["banda"])                # el mon del capitán


def paso(f, amp=16, base=6):
    s = math.sin(f * TAU)
    return ((amp * s + base, amp * s - base + 12 * max(0, s)), (-amp * s + base, -amp * s - base + 12 * max(0, -s))), abs(math.cos(f * TAU))


def capitan(L, est, f):
    ph = f * TAU
    viento = 1.0
    cab_rot = 0          # la cabeza se echa atrás al gritar
    # (piernas, alto de cadera, inclinación, mano de adelante relativa al pecho, ángulo de la lanza)
    if est == "base":
        pi_, b = paso(f); cy, incl = -6.3 + b * .3, 8
        mano, ang = (2.8, 2.6 + math.sin(ph) * .2), 96
    elif est == "carga":   # retrae: el peso atrás y la lanza recogida, la punta tiembla
        pi_ = ((34, 4), (-30, -6)); cy, incl = -5.6, -8
        mano, ang = (.6, 2.8), 93 + math.sin(f * TAU * 3) * 1.5
    elif est == "estocada":   # a fondo
        k = f
        pi_ = ((62, 4), (-52, -48)); cy, incl = -4.4, 22 + k * 6
        mano, ang = (3.4 + k * 1.6, 2.4), 90
        viento = 1.8
    elif est == "alza":   # la lanza sobre la cabeza, horizontal y apuntando atrás-arriba
        pi_ = ((30, 2), (-26, -6)); cy, incl = -5.8, -6
        mano, ang = (1.6, -2.6 - f * .3), 205 - f * 8
    elif est == "barrido":   # arco grande de arriba atrás hasta adelante abajo
        pi_ = ((40, 4), (-34, -12)); cy, incl = -5.0, 4 + f * 18
        a = 190 - f * 135
        mano, ang = (1.2 + math.sin(math.radians(a)) * 2.4, 1.0 + math.cos(math.radians(a)) * 2.6), a
        viento = 1.6
    elif est == "agacha":
        pi_ = ((70, -30), (-10, -100)); cy, incl = -4.1, 18
        mano, ang = (2.4, 2.4), 132
    elif est == "salto":   # recogido en el aire, la punta hacia el piso adelante
        pi_ = ((80, -40), (40, -60)); cy, incl = -6.6, 10
        mano, ang = (2.6, 1.6), 42 + f * 8
        viento = 2.0
    elif est == "garrocha":   # colgado de la lanza clavada: la lanza baja vertical desde las manos
        pi_ = ((70 + f * 40, -20 + f * 60), (50 + f * 40, -40 + f * 50)); cy, incl = -7.0, -12 + f * 50
        mano, ang = (1.2, 1.2), 4 - f * 18
        viento = 2.0
    elif est == "grito":   # clava la lanza vertical y ruge con el puño arriba
        pi_ = ((26, 2), (-26, -2)); cy, incl = -6.2, -10
        mano, ang = (3.0, .2 + math.sin(f * TAU) * .2), 180
        cab_rot = -18
    else:   # pausa: la punta en el piso adelante, jadea
        pi_ = ((24, 4), (-20, -6)); cy, incl = -6.0 + math.sin(ph) * .15, 18 + math.sin(ph) * 3
        mano, ang = (2.4, 3.6), 52
    cadera = (0, cy)
    pecho = punto(cadera, 180 - incl, 4.8)
    hf, hd = (pecho[0] + .9, pecho[1] + .7), (pecho[0] - 1, pecho[1] + .6)
    m1 = (pecho[0] + mano[0], pecho[1] + mano[1])
    # estandarte en la espalda (detrás de todo)
    sashimono(L, hd, ph, viento)
    # pierna lejana
    pierna(L, (cadera[0] - .5, cadera[1]), *pi_[1], (C["tela_lo"], "#08060c"), ancho=1.15, polaina=C["lam_lo"])
    # la lanza va detrás del cuerpo salvo al gritar (queda al frente, clavada)
    if est == "grito":
        m1 = (pecho[0] + 3.6, cadera[1] - 3.4)
    punta, m2 = (None, None)
    if est != "grito":
        punta, m2 = yari(L, m1, ang)
        ik(L, hd, m2, (C["lam_lo"], C["tela_lo"]))
    # dō con láminas
    L.poly([(cadera[0] - 2.6, cadera[1] + .3), (pecho[0] - 2.5, pecho[1] + .3), (pecho[0] + 2.4, pecho[1]), (cadera[0] + 2.7, cadera[1] + .2)], C["lam"])
    placas(L, pecho[0] - 2.3, pecho[1] + 1.1, pecho[0] + 2.2, cadera[1] - .4, 4)
    L.poly([(cadera[0] - 2.6, cadera[1] + .3), (pecho[0] - 2.5, pecho[1] + .3), (pecho[0] - 1.1, pecho[1] + .3), (cadera[0] - 1.3, cadera[1] + .3)], C["lam_lo"])
    seg(L, (cadera[0] - 2.5, cadera[1] - .3), (cadera[0] + 2.6, cadera[1] - .4), .55, .55, C["cordon"])
    # kusazuri
    for k in range(4):
        x = cadera[0] - 2.7 + k * 1.4; mece = math.sin(ph + k) * .3 if est in ("base", "pausa") else (-.6 if est in ("estocada", "salto", "garrocha") else 0)
        L.poly([(x, cadera[1]), (x + 1.35, cadera[1]), (x + 1.5 + mece, cadera[1] + 2.6), (x + .1 + mece, cadera[1] + 2.7)], C["lam_hi"] if k % 2 else C["lam"])
        L.circ((x + .7, cadera[1] + 1.2), .15, C["cordon"])
    if est == "grito":
        ik(L, hd, (pecho[0] - 1.2, pecho[1] - 4.2), (C["lam_lo"], C["tela_lo"]))     # puño arriba
    # pierna cercana
    pierna(L, (cadera[0] + .5, cadera[1]), *pi_[0], (C["tela"], C["tela_lo"]), ancho=1.15, polaina=C["lam"])
    # cabeza: menpō, kabuto con shikoro y maedate de media luna
    cab = punto(pecho, 180 - incl * .5 - cab_rot, 2.1)
    L.elip((cab[0] + .3, cab[1] + .1), 1.9, 1.8, C["menpo"])
    if est == "grito":
        L.elip((cab[0] + 1.2, cab[1] + .9), .7, .45, "#100806")                       # boca abierta
    L.circ((cab[0] + 1.1, cab[1] - .2), .38, C["ojo"]); L.circ((cab[0] - .1, cab[1] - .2), .3, C["ojo"])
    L.poly([(cab[0] - 2.6, cab[1] - 1), (cab[0] - 3.6, cab[1] + 1.6), (cab[0] - 1.2, cab[1] + 1.2), (cab[0] - .8, cab[1] - .6)], C["kabuto_hi"])   # shikoro
    L.elip((cab[0], cab[1] - 1.5), 2.8, 1.8, C["kabuto"])
    seg(L, (cab[0] - 2.8, cab[1] - .9), (cab[0] + 3.2, cab[1] - .9), .5, .5, C["kabuto_hi"])
    mc = (cab[0] + .3, cab[1] - 2.9)
    for k in range(7):   # media luna dorada
        a = math.radians(200 + k * 23.3)
        b2 = math.radians(200 + (k + 1) * 23.3)
        seg(L, (mc[0] + math.cos(a) * 3.1, mc[1] + math.sin(a) * 1.9 - .3), (mc[0] + math.cos(b2) * 3.1, mc[1] + math.sin(b2) * 1.9 - .3),
            .6 - abs(k - 3) * .1, .6 - abs(k - 2.5) * .1, C["kin"])
    L.circ(mc, .5, C["kin"])
    # brazo cercano a la lanza (por encima del cuerpo)
    ik(L, hf, m1, (C["lam"], C["tela"]))
    if est == "grito":
        yari(L, m1, 180, atras=m1[1] * -1 - .2, adelante=6)                         # clavada en las tablas
    # sode cercana
    L.poly([(hf[0] - 1, hf[1] - .6), (hf[0] + 1.6, hf[1] - .5), (hf[0] + 1.8, hf[1] + 2.8), (hf[0] - .9, hf[1] + 3)], C["lam_hi"])
    for k in range(3):
        L.rect(hf[0] - .9, hf[1] + .3 + k * .9, 2.6, .2, C["cordon"])
    # estela de la estocada y del barrido
    if est == "estocada" and punta:
        for k in range(3):
            seg(L, (punta[0] - 3 - k * 2.2, punta[1] + (k - 1) * .9), (punta[0] - 7 - k * 2.6, punta[1] + (k - 1) * .9), .25, .1, "#f4efe2")
    if est == "barrido" and f > .2:
        r = 12.5
        for k in range(6):
            a = math.radians(ang + 10 + k * 14)
            L.circ((m1[0] + math.sin(a) * r, m1[1] + math.cos(a) * r), .55 - k * .07, "#f4efe2")


GRUPOS = {"base": 6, "carga": 2, "estocada": 3, "alza": 2, "barrido": 3, "agacha": 2, "salto": 2, "garrocha": 3, "grito": 2, "pausa": 4}
CICLO = {"base", "pausa", "grito", "carga", "salto"}
ESC = 1.4


def main():
    raiz = RAIZ / "src" / "sprites" / "j-capitan-viejo"
    shutil.rmtree(raiz, ignore_errors=True)
    for est, n in GRUPOS.items():
        d = raiz / est; d.mkdir(parents=True, exist_ok=True)
        for i in range(n):
            L = Lienzo(64, 46, esc=ESC)
            capitan(L, est, i / n if est in CICLO else i / max(1, n - 1))
            L.bajar().save(d / f"frame_{i}.png")
    print("capitan:", ", ".join(f"{e}×{n}" for e, n in GRUPOS.items()))


if __name__ == "__main__":
    main()
