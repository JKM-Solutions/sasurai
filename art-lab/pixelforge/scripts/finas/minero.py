"""Minero hueco (Cuevas del pozo), sobre el esqueleto humanoide (finas/esqueleto.py).

Encorvado, ropa raída de trabajo, cara de calavera bajo el casco de minero con el farol encendido, pico.
Estados: base (camina arrastrando el pico, 6), prepara (levanta el pico, 2), ataque (golpe al piso, 3).

Uso: python3 finas/minero.py   → src/sprites/b-minero
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from bestias_puppet import RAIZ, TAU, Lienzo  # noqa: E402
from esqueleto import brazo, pierna, punto, seg  # noqa: E402

C = dict(ropa="#4a4038", ropa_lo="#2e2822", parche="#5a4a38", hueso="#d8d0c0", hueso_lo="#a8a090", cuenca="#1a1414",
         casco="#5a4a30", casco_hi="#7a6440", luz="#ffd890", luz2="#fff4d0", mango="#6a4a2c", hierro="#8a8a98", hierro_lo="#5a5a68")


def pico(L, mano, ang):
    r = math.radians(ang); d = (math.sin(r), math.cos(r)); n = (d[1], -d[0])
    cabeza = (mano[0] + d[0] * 8, mano[1] + d[1] * 8)
    seg(L, (mano[0] - d[0] * 1.5, mano[1] - d[1] * 1.5), cabeza, .8, .7, C["mango"])
    a, b = (cabeza[0] - n[0] * 4, cabeza[1] - n[1] * 4), (cabeza[0] + n[0] * 3.4, cabeza[1] + n[1] * 3.4)
    medio_a = (cabeza[0] - n[0] * 2 + d[0] * .8, cabeza[1] - n[1] * 2 + d[1] * .8)
    medio_b = (cabeza[0] + n[0] * 1.8 + d[0] * .8, cabeza[1] + n[1] * 1.8 + d[1] * .8)
    seg(L, cabeza, medio_a, 1.0, .7, C["hierro"]); seg(L, medio_a, (a[0] + d[0] * 1.6, a[1] + d[1] * 1.6), .7, .2, C["hierro"])   # punta curva
    seg(L, cabeza, medio_b, 1.0, .8, C["hierro_lo"]); seg(L, medio_b, b, .8, .5, C["hierro_lo"])


def minero(L, est, f):
    ph = f * TAU
    if est == "base":   # renguea: una pierna arrastra
        s = math.sin(ph)
        pi_ = ((18 * s + 8, 18 * s - 10 + 10 * max(0, s)), (-8 * s + 4, -14))
        bob, incl, mano, pico_ang = abs(math.cos(ph)) * .5, 22, (40, 50), 140 + s * 6
    elif est == "prepara":
        pi_ = ((24, 0), (-22, -8)); bob, incl = .4, -6
        mano, pico_ang = (170, -170), -120 - f * 30
    else:   # ataque: el golpe al piso
        k = f
        pi_ = ((30, 4), (-26, -10)); bob, incl = 1.0 + k * .4, 30
        mano, pico_ang = (120 - k * 50, 100 - k * 40), 20 - k * 30
    cadera = (0, -5.9 + bob)
    pecho = punto(cadera, 180 - incl, 4.4)
    hf, hd = (pecho[0] + .8, pecho[1] + .7), (pecho[0] - .9, pecho[1] + .6)
    pierna(L, (cadera[0] - .4, cadera[1]), *pi_[1], (C["ropa_lo"], "#1a1612"), pie_col="#2a2018")
    brazo(L, hd, mano[0] - 10, mano[1] - 12, (C["ropa_lo"], C["hueso_lo"]), mano_col=C["hueso_lo"])
    # cuerpo: chaqueta raída con remiendos y flecos
    L.poly([(cadera[0] - 2.3, cadera[1] + .6), (pecho[0] - 2.2, pecho[1] + .4), (pecho[0] + 2.1, pecho[1]), (cadera[0] + 2.4, cadera[1] + .5)], C["ropa"])
    L.poly([(cadera[0] - 2.3, cadera[1] + .6), (pecho[0] - 2.2, pecho[1] + .4), (pecho[0] - .6, pecho[1] + .3), (cadera[0] - .4, cadera[1] + .6)], C["ropa_lo"])
    L.rect(pecho[0] - .3, pecho[1] + 1.6, 1.4, 1.2, C["parche"])
    for k in range(4):
        x = cadera[0] - 2 + k * 1.2
        L.poly([(x, cadera[1] + .5), (x + .9, cadera[1] + .5), (x + .45, cadera[1] + 1.6 + (k % 2) * .5)], C["ropa"])   # flecos
    seg(L, (cadera[0] - 2.2, cadera[1] - .2), (cadera[0] + 2.3, cadera[1] - .3), .6, .6, "#2a2018")   # soga de cinturón
    pierna(L, (cadera[0] + .4, cadera[1]), *pi_[0], (C["ropa"], C["ropa_lo"]), pie_col="#2a2018")
    # cabeza: calavera, casco y farol
    cab = punto(pecho, 180 - incl * .7, 2.0)
    L.elip((cab[0] + .3, cab[1] + .2), 1.9, 2.0, C["hueso"])
    L.elip((cab[0] - .6, cab[1] + .3), 1.0, 1.6, C["hueso_lo"])
    L.circ((cab[0] + 1.0, cab[1]), .55, C["cuenca"]); L.circ((cab[0] - .2, cab[1]), .45, C["cuenca"])
    L.circ((cab[0] + 1.0, cab[1]), .2, "#ffb060")
    for k in range(3):
        L.rect(cab[0] + .1 + k * .55, cab[1] + 1.3, .35, .5, C["hueso"]); L.rect(cab[0] + .1 + k * .55, cab[1] + 1.8, .35, .15, C["cuenca"])
    L.poly([(cab[0] - 2.4, cab[1] - .6), (cab[0] - 1.6, cab[1] - 2.4), (cab[0] + 1.6, cab[1] - 2.5), (cab[0] + 2.6, cab[1] - .7)], C["casco"])
    L.rect(cab[0] - 2.7, cab[1] - .8, 5.6, .5, C["casco_hi"])
    L.circ((cab[0] + 2.2, cab[1] - 1.7), .85, C["luz"]); L.circ((cab[0] + 2.3, cab[1] - 1.8), .4, C["luz2"])
    # brazo cercano y el pico
    codo, m = brazo(L, hf, *mano, (C["ropa"], C["hueso"]), mano_col=C["hueso"])
    pico(L, m, pico_ang)


CUADROS = {"base": 6, "prepara": 2, "ataque": 3}


def main():
    for est, n in CUADROS.items():
        d = RAIZ / "src" / "sprites" / "b-minero" / est
        d.mkdir(parents=True, exist_ok=True)
        for old in d.glob("frame_*.png"):
            old.unlink()
        for i in range(n):
            L = Lienzo(30, 30)
            minero(L, est, i / n if est == "base" else i / max(1, n - 1))
            L.bajar().save(d / f"frame_{i}.png")
    print("minero:", ", ".join(f"{e}×{n}" for e, n in CUADROS.items()))


if __name__ == "__main__":
    main()
