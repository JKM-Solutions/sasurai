"""Ashigaru arquero, dibujado a mano sobre el esqueleto humanoide (finas/esqueleto.py).

Coraza de láminas con cordones rojos, faldar (kusazuri) que se mueve, mangas, jingasa laqueada con borde rojo,
aljaba en la espalda con plumas, y el yumi: el arco japonés asimétrico (la empuñadura a un tercio de abajo),
más alto que él, que se curva al tensar.
Estados: base (caminar, 6), prepara (encoca y tensa, 3), ataque (suelta y sigue el brazo, 2),
alto (tensa apuntando al cielo para la andanada, 2), retrocede (paso atrás, 4).

Uso: python3 finas/arquero.py [--sheet hoja.png]   → src/sprites/b-arquero
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from bestias_puppet import RAIZ, TAU, Lienzo, mezcla  # noqa: E402
from esqueleto import brazo, pierna, punto, seg  # noqa: E402
from PIL import Image  # noqa: E402

C = dict(coraza="#6a3426", lamina="#a65a3e", sombra="#3e1d15", cordon="#c8382a", tela="#2a1610", tela_lo="#170c08",
         casco="#1c1d2b", casco_hi="#34364d", borde="#a12a1e", cara="#120a08", ojo="#ff5a3c", madera="#5a3a1c",
         madera_hi="#8a5a2c", cuerda="#d8d0c0", pluma="#e8e0d0", flecha="#c8b088", punta="#d8d8e8", polaina="#4a2a1c")


def yumi(L, mano, ang, tension, cuerda_x):
    """El arco: empuñadura en `mano`, eje rotado `ang` (0 = vertical). La mitad de arriba es más larga."""
    r = math.radians(ang)
    eje = (math.sin(r), -math.cos(r))
    nor = (math.cos(r), math.sin(r))   # hacia adelante
    curva = 1.8 + tension * 1.6
    pts_arr, pts_ab = [], []
    for i in range(9):
        t = i / 8
        for lista, largo, signo in ((pts_arr, 11, 1), (pts_ab, 6.2, -1)):
            d = t * largo
            panza = math.sin(t * math.pi) * .5 - t * t * (1.0 + tension * 2.6) * (1 if signo > 0 else .85)   # las puntas se van hacia el arquero al tensar
            lista.append((mano[0] + eje[0] * d * signo + nor[0] * panza, mano[1] + eje[1] * d * signo + nor[1] * panza))
    for lista in (pts_arr, pts_ab):
        for a, b in zip(lista, lista[1:]):
            seg(L, a, b, .75, .6, C["madera"])
    seg(L, (mano[0] - eje[0] * .6, mano[1] - eje[1] * .6), (mano[0] + eje[0] * .8, mano[1] + eje[1] * .8), 1.0, 1.0, C["madera_hi"])   # empuñadura
    tope, fondo = pts_arr[-1], pts_ab[-1]
    tiro = (mano[0] + nor[0] * cuerda_x, mano[1] + nor[1] * cuerda_x)   # donde está la cuerda (atrás si tensa)
    seg(L, tope, tiro, .22, .22, C["cuerda"]); seg(L, tiro, fondo, .22, .22, C["cuerda"])
    return tiro, nor


def flecha(L, cola, nor, largo=9.5):
    punta = (cola[0] + nor[0] * largo, cola[1] + nor[1] * largo)
    seg(L, cola, punta, .35, .35, C["flecha"])
    L.poly([punta, (punta[0] - nor[0] * 1.4 - nor[1] * .7, punta[1] - nor[1] * 1.4 + nor[0] * .7),
            (punta[0] - nor[0] * 1.4 + nor[1] * .7, punta[1] - nor[1] * 1.4 - nor[0] * .7)], C["punta"])
    for s in (1, -1):
        L.poly([cola, (cola[0] + nor[0] * 1.6 + nor[1] * .8 * s, cola[1] + nor[1] * 1.6 - nor[0] * .8 * s), (cola[0] + nor[0] * 1.8, cola[1] + nor[1] * 1.8)], C["pluma"])


def arquero(L, est, f):
    ph = f * TAU
    # --- pose según el estado
    if est == "base":
        s = math.sin(ph)
        piernas = ((22 * s, 18 * s - 4 + 14 * max(0, s)), (-22 * s, -18 * s - 4 + 14 * max(0, -s)))
        bob, lean, arco_ang, tension, dib = abs(math.cos(ph)) * .35, 3, -18, 0, False
    elif est == "retrocede":
        s = math.sin(ph)
        piernas = ((-14 + 18 * s, 6 + 12 * s), (14 - 18 * s, -6 - 12 * s))
        bob, lean, arco_ang, tension, dib = abs(math.cos(ph)) * .3, -6, -8, 0, False
    elif est in ("prepara", "alto"):
        piernas = ((24, 4), (-20, -2))          # paso abierto, firme
        bob, lean = .6, -3
        tension, dib = min(1, .35 + f * 1.3), True
        arco_ang = -55 if est == "alto" else 0
    else:  # ataque: suelta
        piernas = ((24, 4), (-20, -2))
        bob, lean, arco_ang, tension, dib = .4, 2, 0, 0, True
    cadera = (0, -6.1 + bob)
    pecho = punto(cadera, 180 - lean, 4.6)
    hombro_f, hombro_d = (pecho[0] + .9, pecho[1] + .7), (pecho[0] - 1.1, pecho[1] + .6)
    # --- aljaba (detrás de todo)
    alj = (pecho[0] - 2.6, pecho[1] + .4)
    seg(L, alj, (alj[0] - 1.6, alj[1] + 5.6), 1.7, 1.5, C["madera"])
    for k in range(3):
        L.poly([(alj[0] - .3 + k * .5, alj[1] - .2), (alj[0] - .6 + k * .5, alj[1] - 2.2), (alj[0] + .3 + k * .5, alj[1] - .4)], C["pluma"])
    # --- pierna lejana, brazo lejano (el que tensa, atrás)
    pierna(L, (cadera[0] - .5, cadera[1]), *piernas[1], (C["tela_lo"], "#0c0604"), polaina=mezcla(C["polaina"], -.3))
    # --- torso: coraza de láminas
    L.poly([(cadera[0] - 2.2, cadera[1] + .2), (pecho[0] - 2.1, pecho[1] + .3), (pecho[0] + 1.9, pecho[1]), (cadera[0] + 2.4, cadera[1] + .1)], C["coraza"])
    L.poly([(cadera[0] - 2.2, cadera[1] + .2), (pecho[0] - 2.1, pecho[1] + .3), (pecho[0] - .4, pecho[1] + .2), (cadera[0] - .2, cadera[1] + .2)], C["sombra"])
    for k in range(4):
        y = pecho[1] + .9 + k * 1.05
        x0 = pecho[0] - 2 + (cadera[0] - pecho[0]) * (k + 1) / 5
        seg(L, (x0, y), (x0 + 4, y - .1), .45, .45, C["lamina"])
        L.circ((x0 + .7, y + .25), .18, C["cordon"]); L.circ((x0 + 2.6, y + .2), .18, C["cordon"])
    # faldar: tres placas que se mecen
    for k in range(3):
        mece = math.sin(ph + k) * .4 if est in ("base", "retrocede") else 0
        x = cadera[0] - 2 + k * 1.5
        L.poly([(x, cadera[1] - .1), (x + 1.4, cadera[1] - .1), (x + 1.6 + mece, cadera[1] + 2.2), (x + .1 + mece, cadera[1] + 2.3)], C["coraza"] if k % 2 else C["lamina"])
    # pierna cercana
    pierna(L, (cadera[0] + .5, cadera[1]), *piernas[0], (C["tela"], C["tela_lo"]), polaina=C["polaina"])
    # --- arco y brazos
    if dib:
        mano_arco_ang = 92 if arco_ang == 0 else 135
        codo_f, mano_f = brazo(L, hombro_f, mano_arco_ang - 8, mano_arco_ang, (C["tela"], C["coraza"]))   # brazo del arco, estirado
        tira = -(2.2 + tension * 3.2) if est != "ataque" else -.6
        cuerda, nor = yumi(L, mano_f, arco_ang, tension if est != "ataque" else 0, tira)
        if est != "ataque":
            flecha(L, cuerda, nor)
            # mano que tensa: en la cuerda; brazo doblado hacia atrás
            ang_ante = math.degrees(math.atan2(cuerda[0] - hombro_d[0], cuerda[1] - hombro_d[1]))
            codo = (hombro_d[0] - 1.6 - tension, hombro_d[1] + .8 - (1.2 if arco_ang else 0))
            seg(L, hombro_d, codo, 1.5, 1.2, C["tela_lo"]); seg(L, codo, cuerda, 1.1, .9, C["tela_lo"]); L.circ(cuerda, .65, "#2a1a12")
        else:   # suelta: la mano se va atrás, abierta
            brazo(L, hombro_d, -150, -110, (C["tela_lo"], C["tela_lo"]))
    else:
        codo_f, mano_f = brazo(L, hombro_f, 25, 10, (C["tela"], C["coraza"]))
        yumi(L, mano_f, arco_ang, 0, -.4)
        brazo(L, hombro_d, -15, -5, (C["tela_lo"], C["tela_lo"]))
    # hombreras chicas
    L.elip((pecho[0] - 1.6, pecho[1] + 1), 1.3, 1, C["coraza"]); L.elip((pecho[0] + 1.5, pecho[1] + 1), 1.2, .9, C["lamina"])
    # --- cabeza y jingasa
    cab = punto(pecho, 180 - lean * .5, 1.9)
    L.elip((cab[0] + .3, cab[1]), 1.9, 1.7, C["cara"])
    L.circ((cab[0] + 1.3, cab[1] - .1), .42, C["ojo"])
    giro = -4 if arco_ang else 0
    L.poly([(cab[0] - 5.4, cab[1] - .9 + giro * .1), (cab[0] + .3, cab[1] - 4.1), (cab[0] + 5.6, cab[1] - .9), (cab[0] + .3, cab[1] - 1.7)], C["casco"])
    L.poly([(cab[0] - 2, cab[1] - 2.6), (cab[0] + .3, cab[1] - 4.1), (cab[0] + 2.4, cab[1] - 2.7)], C["casco_hi"])
    seg(L, (cab[0] - 5.3, cab[1] - .95), (cab[0] + 5.5, cab[1] - .95), .4, .4, C["borde"])
    L.circ((cab[0] + .3, cab[1] - 3.9), .35, "#d8a445")


CUADROS = {"base": 6, "prepara": 3, "ataque": 2, "alto": 2, "retrocede": 4}


def main():
    todos = []
    for est, n in CUADROS.items():
        d = RAIZ / "src" / "sprites" / "b-arquero" / est
        d.mkdir(parents=True, exist_ok=True)
        for old in d.glob("frame_*.png"):
            old.unlink()
        for i in range(n):
            L = Lienzo(30, 22)
            arquero(L, est, i / n if est in ("base", "retrocede") else i / max(1, n - 1))
            im = L.bajar(); im.save(d / f"frame_{i}.png"); todos.append(im)
    print("arquero:", ", ".join(f"{e}×{n}" for e, n in CUADROS.items()))
    if "--sheet" in sys.argv:
        z = 7
        w, h = todos[0].width * z + 6, todos[0].height * z + 6
        hoja = Image.new("RGBA", (w * len(todos), h), (60, 62, 78, 255))
        for i, im in enumerate(todos):
            g = im.resize((im.width * z, im.height * z), Image.NEAREST); hoja.paste(g, (i * w, 0), g)
        hoja.save(sys.argv[sys.argv.index("--sheet") + 1])


if __name__ == "__main__":
    main()
