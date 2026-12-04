"""Arcabucero (Ciudad del castillo y Muralla), sobre el esqueleto humanoide (finas/esqueleto.py).

Jingasa, coraza simple, mecha enrollada en el brazo, bolsa de pólvora y el tanegashima (arcabuz japonés).
Estados: base (camina con el arma al hombro, 6), prepara (se arrodilla y apunta; la chispa de la mecha avanza, 3),
ataque (fogonazo y retroceso, 2), recarga (ataca la pólvora con la baqueta, 4).

Uso: python3 finas/arcabucero.py   → src/sprites/b-arcabucero
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from bestias_puppet import RAIZ, TAU, Lienzo  # noqa: E402
from esqueleto import brazo, pierna, punto, seg  # noqa: E402

C = dict(coraza="#3a3a30", coraza_hi="#5a5a48", coraza_lo="#24241c", tela="#2a2620", tela_lo="#181610", casco="#2a2a3a",
         borde="#6a6a50", cara="#120e0a", ojo="#ffc878", culata="#5a3a22", culata_hi="#7a5230", cano="#2a2a30", cano_hi="#4a4a54",
         laton="#c8a040", mecha="#8a7a5a", chispa="#ffd080", fuego="#fff0a0", humo="#b8b4c0", baqueta="#8a6a40")


def tanegashima(L, culata, ang, largo=13):
    r = math.radians(ang); d = (math.sin(r), math.cos(r)); n = (d[1], -d[0])
    cul0 = (culata[0] - d[0] * 2.5, culata[1] - d[1] * 2.5)
    seg(L, cul0, (culata[0] + d[0] * 3, culata[1] + d[1] * 3), 1.6, 1.0, C["culata"])
    seg(L, (culata[0] + d[0] * 3, culata[1] + d[1] * 3), (culata[0] + d[0] * (largo - 1), culata[1] + d[1] * (largo - 1)), .9, .8, C["culata_hi"])   # caja de madera
    boca = (culata[0] + d[0] * largo + n[0] * .3, culata[1] + d[1] * largo + n[1] * .3)
    seg(L, (culata[0] + d[0] * 2 + n[0] * .45, culata[1] + d[1] * 2 + n[1] * .45), boca, .55, .55, C["cano"])
    seg(L, (culata[0] + d[0] * 5 + n[0] * .5, culata[1] + d[1] * 5 + n[1] * .5), (culata[0] + d[0] * 8 + n[0] * .5, culata[1] + d[1] * 8 + n[1] * .5), .3, .3, C["cano_hi"])
    for k in (4, 8):
        p = (culata[0] + d[0] * k, culata[1] + d[1] * k); L.elip(p, .7, .35, C["laton"], math.atan2(d[1], d[0]) + math.pi / 2)   # anillos de latón
    serp = (culata[0] + d[0] * 2.4 - n[0] * .5, culata[1] + d[1] * 2.4 - n[1] * .5)   # serpentín con la mecha
    return boca, serp, d


def arcabucero(L, est, f):
    ph = f * TAU
    rodilla = est in ("prepara", "ataque")
    if est == "base":
        s = math.sin(ph)
        pi_ = ((18 * s + 6, 18 * s - 6 + 12 * max(0, s)), (-18 * s + 6, -18 * s - 6 + 12 * max(0, -s)))
        cad_y, incl = -6.1 + abs(math.cos(ph)) * .3, 4
    elif rodilla:   # rodilla en tierra: pierna de atrás plegada
        pi_ = ((70, -10), (-80, -170))
        cad_y, incl = -4.0 + (.3 if est == "ataque" and f < .5 else 0), -6 if est == "ataque" else 4
    else:   # recarga: de pie, el arma vertical
        pi_ = ((10, 0), (-10, 0)); cad_y, incl = -6.1, 2
    cadera = (0, cad_y)
    pecho = punto(cadera, 180 - incl, 4.5)
    hf, hd = (pecho[0] + .8, pecho[1] + .7), (pecho[0] - .9, pecho[1] + .6)
    pierna(L, (cadera[0] - .4, cadera[1]), *pi_[1], (C["tela_lo"], "#0c0a06"), pie_col="#0e0b0a")
    # bolsa de pólvora y cuerno en la cadera de atrás
    L.elip((cadera[0] - 2.4, cadera[1] + .6), 1.1, 1.4, C["culata"]); L.circ((cadera[0] - 2.4, cadera[1] - .4), .4, C["laton"])
    # cuerpo
    L.poly([(cadera[0] - 2.2, cadera[1] + .3), (pecho[0] - 2.1, pecho[1] + .3), (pecho[0] + 2, pecho[1]), (cadera[0] + 2.3, cadera[1] + .2)], C["coraza"])
    L.poly([(cadera[0] - 2.2, cadera[1] + .3), (pecho[0] - 2.1, pecho[1] + .3), (pecho[0] - .6, pecho[1] + .2), (cadera[0] - .6, cadera[1] + .3)], C["coraza_lo"])
    for k in range(2):
        y = pecho[1] + 1.4 + k * 1.5
        seg(L, (pecho[0] - 1.9, y), (pecho[0] + 1.9, y - .1), .45, .45, C["coraza_hi"])
    seg(L, (cadera[0] - 2.1, cadera[1] - .3), (cadera[0] + 2.2, cadera[1] - .4), .6, .6, C["borde"])
    pierna(L, (cadera[0] + .4, cadera[1]), *pi_[0], (C["tela"], C["tela_lo"]), pie_col="#0e0b0a")
    # cabeza y jingasa
    cab = punto(pecho, 180 - incl * .5, 1.9)
    L.elip((cab[0] + .3, cab[1]), 1.8, 1.7, C["cara"]); L.circ((cab[0] + 1.2, cab[1] - .1), .38, C["ojo"])
    L.poly([(cab[0] - 5, cab[1] - 1), (cab[0] + .3, cab[1] - 3.6), (cab[0] + 5.2, cab[1] - 1), (cab[0] + .3, cab[1] - 1.6)], C["casco"])
    seg(L, (cab[0] - 4.9, cab[1] - 1.05), (cab[0] + 5.1, cab[1] - 1.05), .35, .35, C["borde"])
    # brazos y arma
    if est == "base":
        brazo(L, hd, 30, 10, (C["tela_lo"], C["tela_lo"]))
        codo, m = brazo(L, hf, 150, 190, (C["tela"], C["tela"]))
        tanegashima(L, (m[0] - 1, m[1] + 1.5), -150)             # al hombro, la boca atrás y arriba
    elif rodilla:
        retro = -1.2 if est == "ataque" and f < .5 else 0
        culata = (pecho[0] - .4 + retro, pecho[1] + 1.4)
        boca, serp, d = tanegashima(L, culata, 90 + (-6 if est == "ataque" and f < .5 else 0))
        brazo(L, hd, 80, 92, (C["tela_lo"], C["tela_lo"]))
        brazo(L, hf, 95, 95, (C["tela"], C["tela"]))
        # la mecha: la chispa avanza al apuntar
        seg(L, serp, (serp[0] - .2, serp[1] - 1.2), .3, .3, C["mecha"])
        if est == "prepara":
            L.circ((serp[0] - .2, serp[1] - 1.2 + f * 1), .55, C["chispa"])
        else:
            if f < .5:   # fogonazo
                L.poly([boca, (boca[0] + 4, boca[1] - 1.6), (boca[0] + 6.5, boca[1]), (boca[0] + 4, boca[1] + 1.6)], C["fuego"])
                L.circ((boca[0] + 1.6, boca[1]), 1.4, C["chispa"])
            for k in range(3):   # humo
                L.circ((boca[0] + 2 + k * 1.6, boca[1] - 1 - k * .8 - f * 2), 1.1 + k * .3, C["humo"])
    else:   # recarga: arma vertical, la baqueta sube y baja
        culata = (pecho[0] + 1.8, cadera[1] + 1.5)
        boca, serp, d = tanegashima(L, culata, 180)
        brazo(L, hd, 150, 170, (C["tela_lo"], C["tela_lo"]))
        codo, m = brazo(L, hf, 140 - math.sin(ph) * 20, 170, (C["tela"], C["tela"]))
        baja = (math.sin(ph) * .5 + .5) * 3
        seg(L, (boca[0], boca[1] + 1 + baja), (boca[0], boca[1] - 4 + baja), .35, .35, C["baqueta"])
    # la mecha enrollada en el brazo
    L.circ((hd[0] + .2, hd[1] + 1.4), .55, C["mecha"])


CUADROS = {"base": 6, "prepara": 3, "ataque": 2, "recarga": 4}


def main():
    for est, n in CUADROS.items():
        d = RAIZ / "src" / "sprites" / "b-arcabucero" / est
        d.mkdir(parents=True, exist_ok=True)
        for old in d.glob("frame_*.png"):
            old.unlink()
        for i in range(n):
            L = Lienzo(34, 26)
            arcabucero(L, est, i / n if est in ("base", "recarga") else i / max(1, n - 1))
            L.bajar().save(d / f"frame_{i}.png")
    print("arcabucero:", ", ".join(f"{e}×{n}" for e, n in CUADROS.items()))


if __name__ == "__main__":
    main()
