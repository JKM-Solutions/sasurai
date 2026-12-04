"""Monje guerrero (sōhei), Ciudad del castillo, sobre el esqueleto humanoide (finas/esqueleto.py).

Túnica blanca con la kesa oscura cruzada, capucha (katō) que sólo deja ver los ojos, sandalias y naginata.
Estados: base (camina con la naginata al hombro, 6), prepara (la echa atrás para la estocada, 2),
ataque (estocada larga, 3), molinete (la gira sobre la cabeza, 6), abierto (2).

Uso: python3 finas/sohei.py   → src/sprites/b-sohei
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from bestias_puppet import RAIZ, TAU, Lienzo  # noqa: E402
from esqueleto import brazo, pierna, punto, seg  # noqa: E402

C = dict(tunica="#e8e4d8", tunica_lo="#bcb6a8", kesa="#3a3040", kesa_hi="#544660", cara="#100c10", ojo="#ff7850",
         asta="#5a3a20", asta_hi="#7a5230", hoja="#e8eef5", hoja_lo="#9aa6b8", sandalia="#3a2a1a")


def naginata(L, centro, ang, largo=17, hoja=5.5):
    """La naginata, sostenida por `centro`; ang = dirección hacia la hoja (0 = abajo, + = adelante)."""
    r = math.radians(ang); d = (math.sin(r), math.cos(r)); n = (d[1], -d[0])
    a = (centro[0] - d[0] * largo * .45, centro[1] - d[1] * largo * .45)
    b = (centro[0] + d[0] * largo * .55, centro[1] + d[1] * largo * .55)
    seg(L, a, b, .75, .7, C["asta"]); seg(L, centro, b, .5, .5, C["asta_hi"])
    L.circ(a, .6, "#2a2a30")                                                   # ishizuki (regatón)
    c = (b[0] + d[0] * hoja + n[0] * 1.6, b[1] + d[1] * hoja + n[1] * 1.6)    # hoja curva
    L.poly([(b[0] + n[0] * .5, b[1] + n[1] * .5), (b[0] + d[0] * hoja * .55 + n[0] * 1.5, b[1] + d[1] * hoja * .55 + n[1] * 1.5), c,
            (b[0] + d[0] * hoja * .5 - n[0] * .2, b[1] + d[1] * hoja * .5 - n[1] * .2), (b[0] - n[0] * .5, b[1] - n[1] * .5)], C["hoja"])
    seg(L, (b[0] + n[0] * .2, b[1] + n[1] * .2), (b[0] + d[0] * hoja * .45 + n[0] * .5, b[1] + d[1] * hoja * .45 + n[1] * .5), .25, .25, C["hoja_lo"])
    L.elip(b, .9, .45, "#d8a445", math.atan2(d[1], d[0]) + math.pi / 2)


def sohei(L, est, f):
    ph = f * TAU
    if est == "base":
        s = math.sin(ph)
        pi_ = ((16 * s + 4, 16 * s - 8 + 12 * max(0, s)), (-16 * s + 4, -16 * s - 8 + 12 * max(0, -s)))
        bob, incl, nag = abs(math.cos(ph)) * .3, 4, ("hombro", -140)
    elif est == "prepara":
        pi_ = ((30, 0), (-28, -10)); bob, incl, nag = .7, -8, ("atras", 100)
    elif est == "ataque":
        pi_ = ((42, 10), (-40, -14)); bob, incl, nag = 1.0, 22, ("frente", 92)
    elif est == "molinete":
        pi_ = ((22, 2), (-20, -6)); bob, incl, nag = .4, 2, ("gira", -180 + f * 360)
    else:
        pi_ = ((18, 4), (-16, -4)); bob, incl, nag = .8 + math.sin(ph) * .2, 16, ("baja", 50)
    cadera = (0, -6.2 + bob)
    pecho = punto(cadera, 180 - incl, 4.7)
    hf, hd = (pecho[0] + .9, pecho[1] + .7), (pecho[0] - 1, pecho[1] + .6)
    pierna(L, (cadera[0] - .5, cadera[1]), *pi_[1], (C["tunica_lo"], "#8a8478"), pie_col=C["sandalia"], ancho=1.2)
    # brazo lejano
    brazo(L, hd, 40 if nag[0] != "gira" else 150, 70 if nag[0] != "gira" else 170, (C["tunica_lo"], C["tunica_lo"]), mano_col="#c8a888")
    # túnica: cuerpo y faldón que se abre al caminar
    L.poly([(cadera[0] - 2.6, cadera[1] + 2.6), (cadera[0] - 2.3, cadera[1]), (pecho[0] - 2.2, pecho[1] + .3), (pecho[0] + 2.1, pecho[1]),
            (cadera[0] + 2.4, cadera[1]), (cadera[0] + 2.8 + math.sin(ph) * .4, cadera[1] + 2.8)], C["tunica"])
    L.poly([(cadera[0] - 2.6, cadera[1] + 2.6), (cadera[0] - 2.3, cadera[1]), (pecho[0] - 2.2, pecho[1] + .3), (pecho[0] - .8, pecho[1] + .3), (cadera[0] - 1, cadera[1] + 2.7)], C["tunica_lo"])
    # kesa: la banda oscura cruzada del hombro a la cadera
    L.poly([(pecho[0] - 1.8, pecho[1] + .3), (pecho[0] - .2, pecho[1] + .2), (cadera[0] + 2.4, cadera[1] - .2), (cadera[0] + 1.2, cadera[1] + .4)], C["kesa"])
    seg(L, (pecho[0] - 1.4, pecho[1] + .5), (cadera[0] + 1.6, cadera[1]), .25, .25, C["kesa_hi"])
    pierna(L, (cadera[0] + .5, cadera[1]), *pi_[0], (C["tunica"], C["tunica_lo"]), pie_col=C["sandalia"], ancho=1.2)
    # capucha (katō): blanca, envuelve la cabeza; sólo la franja de los ojos
    cab = punto(pecho, 180 - incl * .5, 2.0)
    L.elip((cab[0] - .3, cab[1] - .2), 2.5, 2.4, C["tunica"])
    L.poly([(cab[0] - 2.5, cab[1] + .2), (cab[0] - 1, cab[1] + 2.6), (cab[0] + 1.5, cab[1] + 1.6), (cab[0] + .2, cab[1] + .2)], C["tunica_lo"])   # cola de la capucha
    L.poly([(cab[0] + .3, cab[1] - .7), (cab[0] + 2.2, cab[1] - .8), (cab[0] + 2.2, cab[1] + .2), (cab[0] + .3, cab[1] + .3)], C["cara"])
    L.circ((cab[0] + 1.6, cab[1] - .3), .32, C["ojo"])
    # brazo cercano y naginata
    tipo, ang = nag
    if tipo == "hombro":
        codo, mano = brazo(L, hf, 60, -20, (C["tunica"], C["tunica"]), mano_col="#c8a888"); naginata(L, mano, ang)
    elif tipo == "atras":
        codo, mano = brazo(L, hf, 120, 160, (C["tunica"], C["tunica"]), mano_col="#c8a888"); naginata(L, (mano[0] - 1.5, mano[1] + .5), ang)
    elif tipo == "frente":
        codo, mano = brazo(L, hf, 95, 92, (C["tunica"], C["tunica"]), mano_col="#c8a888"); naginata(L, (mano[0] + 1, mano[1]), ang, largo=18)
    elif tipo == "gira":
        codo, mano = brazo(L, hf, 160, 180, (C["tunica"], C["tunica"]), mano_col="#c8a888")
        naginata(L, (mano[0], mano[1] - 1), 90 + f * 360)
        for k in range(3):   # estela del giro
            a = math.radians(90 + f * 360 - 30 - k * 25)
            L.circ((mano[0] + math.sin(a) * 9, mano[1] - 1 + math.cos(a) * 9), .5 - k * .12, "#f4f0e8")
    else:
        codo, mano = brazo(L, hf, 35, 20, (C["tunica"], C["tunica"]), mano_col="#c8a888"); naginata(L, mano, ang)


CUADROS = {"base": 6, "prepara": 2, "ataque": 3, "molinete": 6, "abierto": 2}


def main():
    for est, n in CUADROS.items():
        d = RAIZ / "src" / "sprites" / "b-sohei" / est
        d.mkdir(parents=True, exist_ok=True)
        for old in d.glob("frame_*.png"):
            old.unlink()
        for i in range(n):
            L = Lienzo(40, 34)
            sohei(L, est, i / n if est in ("base", "molinete", "abierto") else i / max(1, n - 1))
            L.bajar().save(d / f"frame_{i}.png")
    print("sohei:", ", ".join(f"{e}×{n}" for e, n in CUADROS.items()))


if __name__ == "__main__":
    main()
