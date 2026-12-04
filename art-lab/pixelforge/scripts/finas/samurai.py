"""Samurái de guardia (Ciudad del castillo), sobre el esqueleto humanoide (finas/esqueleto.py).

Armadura de láminas atadas con cordón morado, sode (hombreras) grandes, kusazuri (faldar), kabuto con
kuwagata dorados y menpō (máscara), katana larga.
Estados: base (avanza con la guardia al medio, 6), prepara (jōdan: la katana sobre la cabeza, 2),
ataque (tajo grande hacia abajo, 3), contra (contragolpe horizontal rápido, 2), abierto (queda abierto, 2).

Uso: python3 finas/samurai.py   → src/sprites/b-samurai
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from bestias_puppet import RAIZ, TAU, Lienzo  # noqa: E402
from esqueleto import brazo, pierna, punto, seg  # noqa: E402
from PIL import Image  # noqa: E402

C = dict(lam="#2a2438", lam_hi="#3e3652", lam_lo="#1a1624", cordon="#8a5a9a", tela="#1e1a28", tela_lo="#110e18",
         kin="#d8a445", menpo="#3a1a18", ojo="#ffc85a", hoja="#e8eef5", hoja_lo="#9aa6b8", tsuka="#1a1418", tsuba="#d8a445")


def katana(L, mano, ang, largo=11.5):
    r = math.radians(ang); d = (math.sin(r), math.cos(r)); n = (d[1], -d[0])
    seg(L, (mano[0] - d[0] * 2.4, mano[1] - d[1] * 2.4), mano, 1.0, .95, C["tsuka"])
    L.elip(mano, 1.0, .45, C["tsuba"], math.atan2(d[1], d[0]) + math.pi / 2)
    punta = (mano[0] + d[0] * largo + n[0] * .8, mano[1] + d[1] * largo + n[1] * .8)   # leve curva (sori)
    medio = (mano[0] + d[0] * largo * .55 + n[0] * .35, mano[1] + d[1] * largo * .55 + n[1] * .35)
    seg(L, mano, medio, .7, .6, C["hoja"]); seg(L, medio, punta, .6, .3, C["hoja"])
    seg(L, (mano[0] + n[0] * .2, mano[1] + n[1] * .2), (medio[0] + n[0] * .2, medio[1] + n[1] * .2), .2, .2, C["hoja_lo"])


def placas(L, x0, y0, x1, y1, filas, col, hi):
    for k in range(filas):
        t = k / filas
        y = y0 + (y1 - y0) * t
        L.poly([(x0, y), (x1, y - .1), (x1, y + (y1 - y0) / filas), (x0, y + (y1 - y0) / filas + .1)], col if k % 2 else hi)
        for j in range(3):
            L.circ((x0 + (x1 - x0) * (j + .5) / 3, y + .35), .16, C["cordon"])


def samurai(L, est, f):
    ph = f * TAU
    if est == "base":
        s = math.sin(ph)
        pi_ = ((16 * s + 6, 16 * s - 6 + 12 * max(0, s)), (-16 * s + 6, -16 * s - 6 + 12 * max(0, -s)))
        bob, incl, mano_ang, katana_ang = abs(math.cos(ph)) * .3, 6, (60, 95), 140     # guardia al medio (chūdan)
    elif est == "prepara":
        pi_ = ((26, 0), (-24, -6)); bob, incl = .6, -4
        mano_ang, katana_ang = (160, 175), -150 - f * 10                                 # jōdan
    elif est == "ataque":
        k = f
        pi_ = ((34, 6), (-30, -10)); bob, incl = .9, 18
        mano_ang, katana_ang = (110 - k * 40, 100 - k * 60), 130 - k * 110                 # tajo de arriba abajo
    elif est == "contra":
        pi_ = ((28, 4), (-22, -4)); bob, incl = .5, 10
        mano_ang, katana_ang = (85, 70 + f * 60), 95 + f * 50                            # barrido horizontal
    else:   # abierto: la katana baja, respira
        pi_ = ((20, 4), (-18, -4)); bob, incl = .8 + math.sin(ph) * .2, 14
        mano_ang, katana_ang = (40, 20), 20
    cadera = (0, -6.3 + bob)
    pecho = punto(cadera, 180 - incl, 4.8)
    hf, hd = (pecho[0] + .9, pecho[1] + .7), (pecho[0] - 1, pecho[1] + .6)
    # pierna lejana
    pierna(L, (cadera[0] - .5, cadera[1]), *pi_[1], (C["tela_lo"], "#08060c"), ancho=1.15, polaina=C["lam_lo"])
    # sode lejana
    L.poly([(hd[0] - 1.6, hd[1] - .4), (hd[0] + .6, hd[1] - .6), (hd[0] + .4, hd[1] + 2.8), (hd[0] - 1.8, hd[1] + 2.9)], C["lam_lo"])
    # dō (coraza) con láminas
    L.poly([(cadera[0] - 2.5, cadera[1] + .3), (pecho[0] - 2.4, pecho[1] + .3), (pecho[0] + 2.3, pecho[1]), (cadera[0] + 2.6, cadera[1] + .2)], C["lam"])
    placas(L, pecho[0] - 2.2, pecho[1] + 1.1, pecho[0] + 2.1, cadera[1] - .4, 4, C["lam"], C["lam_hi"])
    L.poly([(cadera[0] - 2.5, cadera[1] + .3), (pecho[0] - 2.4, pecho[1] + .3), (pecho[0] - 1, pecho[1] + .3), (cadera[0] - 1.2, cadera[1] + .3)], C["lam_lo"])
    # kusazuri (faldar)
    for k in range(4):
        x = cadera[0] - 2.6 + k * 1.35; mece = math.sin(ph + k) * .3 if est == "base" else 0
        L.poly([(x, cadera[1]), (x + 1.3, cadera[1]), (x + 1.5 + mece, cadera[1] + 2.6), (x + .1 + mece, cadera[1] + 2.7)], C["lam_hi"] if k % 2 else C["lam"])
        L.circ((x + .7, cadera[1] + 1.2), .15, C["cordon"])
    # pierna cercana
    pierna(L, (cadera[0] + .5, cadera[1]), *pi_[0], (C["tela"], C["tela_lo"]), ancho=1.15, polaina=C["lam"])
    # cabeza: menpō y kabuto
    cab = punto(pecho, 180 - incl * .5, 2.1)
    L.elip((cab[0] + .3, cab[1] + .1), 1.9, 1.8, C["menpo"])
    L.circ((cab[0] + 1.1, cab[1] - .2), .38, C["ojo"]); L.circ((cab[0] - .1, cab[1] - .2), .3, C["ojo"])
    L.elip((cab[0], cab[1] - 1.5), 2.8, 1.8, C["lam"])
    L.poly([(cab[0] - 3.4, cab[1] - .4), (cab[0] - 2.4, cab[1] - 1.4), (cab[0] + 2.2, cab[1] - 1.5), (cab[0] + 3.2, cab[1] - .4)], C["lam_hi"])   # fukigaeshi
    L.poly([(cab[0] - .4, cab[1] - 3), (cab[0] - 3, cab[1] - 6.6), (cab[0] - 2.2, cab[1] - 6.8), (cab[0] + .2, cab[1] - 3.4)], C["kin"])           # kuwagata
    L.poly([(cab[0] + .6, cab[1] - 3.1), (cab[0] + 3.4, cab[1] - 6.6), (cab[0] + 2.6, cab[1] - 6.8), (cab[0] + 0, cab[1] - 3.5)], C["kin"])
    L.circ((cab[0] + .1, cab[1] - 3.1), .45, C["kin"])
    # brazos y katana (las dos manos en la empuñadura)
    codo, mano = brazo(L, hf, *mano_ang, (C["lam"], C["tela"]), mano_col="#1a1418")
    brazo(L, hd, mano_ang[0] - 8, mano_ang[1] - 6, (C["lam_lo"], C["tela_lo"]), mano_col="#1a1418")
    katana(L, mano, katana_ang)
    # sode cercana (por encima del brazo)
    L.poly([(hf[0] - 1, hf[1] - .6), (hf[0] + 1.6, hf[1] - .5), (hf[0] + 1.8, hf[1] + 2.8), (hf[0] - .9, hf[1] + 3)], C["lam_hi"])
    for k in range(3):
        L.rect(hf[0] - .9, hf[1] + .3 + k * .9, 2.6, .2, C["cordon"])


CUADROS = {"base": 6, "prepara": 2, "ataque": 3, "contra": 2, "abierto": 2}


def main():
    for est, n in CUADROS.items():
        d = RAIZ / "src" / "sprites" / "b-samurai" / est
        d.mkdir(parents=True, exist_ok=True)
        for old in d.glob("frame_*.png"):
            old.unlink()
        for i in range(n):
            L = Lienzo(30, 32)
            samurai(L, est, i / n if est in ("base", "abierto") else i / max(1, n - 1))
            L.bajar().save(d / f"frame_{i}.png")
    print("samurai:", ", ".join(f"{e}×{n}" for e, n in CUADROS.items()))


if __name__ == "__main__":
    main()
