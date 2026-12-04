"""Kappa (Arrozales) y Kappa anciano (Aldea sumergida), sobre el esqueleto humanoide (finas/esqueleto.py).

Piel verde con panza clara, piernas cortas y arqueadas con pies palmeados, caparazón en la espalda, pico,
flequillo alrededor del plato con agua en la cabeza (el anciano: barba y piel más oscura).
Estados: base (camina balanceándose, 6), prepara (se agacha en postura de sumo, 2), ataque (empujón, 2),
escupe (2), aturdido (el plato vacío, se tambalea, 4).

Uso: python3 finas/kappa.py   → src/sprites/b-kappa, b-kappa-viejo
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from bestias_puppet import RAIZ, TAU, Lienzo, mezcla  # noqa: E402
from esqueleto import brazo, pierna, punto, seg  # noqa: E402


def kappa(L, est, f, C):
    ph = f * TAU
    if est == "base":
        s = math.sin(ph)
        pi_ = ((14 * s + 14, 14 * s - 20), (-14 * s + 14, -14 * s - 20)); bob, incl, balanceo = abs(math.cos(ph)) * .4, 8, s * 6
    elif est in ("prepara", "ataque"):
        pi_ = ((40, -30), (-30, -60)) if est == "prepara" else ((50, 10), (-40, -20)); bob, incl, balanceo = (1.4, 20, 0) if est == "prepara" else (.6, 30, 0)
    elif est == "escupe":
        pi_ = ((20, -10), (-14, -20)); bob, incl, balanceo = .4, -10 + f * 20, 0
    else:   # aturdido
        pi_ = ((10 + math.sin(ph) * 10, -10), (-10, -20)); bob, incl, balanceo = .8, math.sin(ph) * 14, 0
    cadera = (0, -4.6 + bob)
    pecho = punto(cadera, 180 - incl - balanceo, 3.8)
    hf, hd = (pecho[0] + .9, pecho[1] + .8), (pecho[0] - .8, pecho[1] + .7)
    pierna(L, (cadera[0] - .6, cadera[1]), *pi_[1], (C["piel_lo"], mezcla(C["piel_lo"], -.3)), esc=.75, ancho=1.4, pie_col=C["piel_lo"])
    brazo(L, hd, 40 if est != "ataque" else 100, 70 if est != "ataque" else 95, (C["piel_lo"], C["piel_lo"]), esc=.85, mano_col=C["piel_lo"])
    # caparazón (atrás) y cuerpo redondo con panza
    L.elip((pecho[0] - 2.4, (pecho[1] + cadera[1]) / 2), 2.6, 3.3, C["capa"])
    for k in range(3):
        seg(L, (pecho[0] - 4.4, pecho[1] + .6 + k * 1.6), (pecho[0] - .6, pecho[1] + .3 + k * 1.6), .25, .25, mezcla(C["capa"], -.35))
    L.elip(((pecho[0] + cadera[0]) / 2 + .4, (pecho[1] + cadera[1]) / 2), 2.4, 2.8, C["piel"])
    L.elip(((pecho[0] + cadera[0]) / 2 + 1, (pecho[1] + cadera[1]) / 2 + .4), 1.5, 2.0, C["panza"])
    pierna(L, (cadera[0] + .6, cadera[1]), *pi_[0], (C["piel"], C["piel_lo"]), esc=.75, ancho=1.4, pie_col=C["piel_lo"])
    # cabeza: pico, flequillo, plato
    cab = punto(pecho, 180 - incl * .6, 2.2)
    L.circ(cab, 2.2, C["piel"])
    L.poly([(cab[0] + 1.6, cab[1] - .3), (cab[0] + 4, cab[1] + .3), (cab[0] + 1.7, cab[1] + 1.1)], C["pico"])
    if est == "escupe" and f < .6:
        L.poly([(cab[0] + 1.6, cab[1] + .5), (cab[0] + 3.6, cab[1] + 1.4), (cab[0] + 1.6, cab[1] + 1.3)], "#5a1410")
    L.circ((cab[0] + 1, cab[1] - .6), .45, C["ojo"])
    for k in range(7):
        x = cab[0] - 2.2 + k * .75
        L.poly([(x, cab[1] - 1.6), (x + .5, cab[1] - 1.6), (x + .3, cab[1] - .3 - (k % 2) * .4)], C["pelo"])
    lleno = est != "aturdido"
    L.elip((cab[0], cab[1] - 2.1), 1.9, .6, C["plato"])
    if lleno:
        L.elip((cab[0], cab[1] - 2.3), 1.4, .3, "#9ae0f0")
    if C.get("barba"):
        L.poly([(cab[0] + .6, cab[1] + 1.2), (cab[0] - .4, cab[1] + 4), (cab[0] + 1.6, cab[1] + 1.4)], C["barba"])
    if est == "aturdido":   # estrellitas de agua cayendo
        for k in range(3):
            L.circ((cab[0] - 1.5 + k * 1.5, cab[1] - 2 + ((f * 3 + k) % 1) * 4), .35, "#9ae0f0")
    # brazo cercano: el empujón abierto, palma palmeada
    if est == "ataque":
        codo, m = brazo(L, hf, 95, 90, (C["piel"], C["piel"]), esc=.9, mano_col=C["piel"])
        L.poly([m, (m[0] + 1.4, m[1] - 1), (m[0] + 1.6, m[1] + 1)], C["piel_lo"])
    else:
        brazo(L, hf, 30 + (20 if est == "prepara" else 0), 60, (C["piel"], C["piel"]), esc=.85, mano_col=C["piel"])


VARIANTES = {
    "kappa": dict(piel="#4a8a5a", piel_lo="#2e6a3e", panza="#c8d8a0", capa="#6a5a3a", pico="#d0a040", ojo="#ffe678", pelo="#2a3a2a", plato="#c8d8d0"),
    "kappa-viejo": dict(piel="#3a6a5a", piel_lo="#24483c", panza="#a8b890", capa="#4a3e2a", pico="#b89040", ojo="#ffe678", pelo="#c8c8c0", plato="#a8b8b0", barba="#d8d8d0"),
}
CUADROS = {"base": 6, "prepara": 2, "ataque": 2, "escupe": 2, "aturdido": 4}


def main():
    for bid, C in VARIANTES.items():
        for est, n in CUADROS.items():
            d = RAIZ / "src" / "sprites" / f"b-{bid}" / est
            d.mkdir(parents=True, exist_ok=True)
            for old in d.glob("frame_*.png"):
                old.unlink()
            for i in range(n):
                L = Lienzo(26, 22)
                kappa(L, est, i / n if est in ("base", "aturdido") else i / max(1, n - 1), C)
                L.bajar().save(d / f"frame_{i}.png")
    print("kappa y kappa-viejo listos")


if __name__ == "__main__":
    main()
