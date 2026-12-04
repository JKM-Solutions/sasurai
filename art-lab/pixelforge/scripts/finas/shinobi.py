"""Shinobi del humo (Bosque de bambú), sobre el esqueleto humanoide (finas/esqueleto.py).

Traje verde oscuro con capucha y máscara, ojos a la vista, vincha con cintas largas al viento, ninjatō (espada
recta corta) en agarre invertido, bolsita de bombas de humo en la cintura.
Estados: base (corre agachado, 6), prepara (tira la bomba de humo, 2), ataque (cae con el tajo hacia abajo, 2),
retrocede (voltereta hacia atrás, 4).

Uso: python3 finas/shinobi.py [--sheet hoja.png]   → src/sprites/b-shinobi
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

C = dict(traje="#2e3e34", traje_hi="#40564a", traje_lo="#1a2620", piel="#c8a888", cinta="#7aa06a", hoja="#d8dce8",
         tsuka="#1a1418", bomba="#3a3a44", mecha="#ffb050", vendas="#c8c4b0")


def ninjato(L, mano, ang, largo=7.5):
    r = math.radians(ang)
    d = (math.sin(r), math.cos(r))
    seg(L, (mano[0] - d[0] * 1.6, mano[1] - d[1] * 1.6), mano, .9, .9, C["tsuka"])
    L.poly([(mano[0] - .9, mano[1] - .25), (mano[0] + .9, mano[1] - .25), (mano[0] + .9, mano[1] + .25), (mano[0] - .9, mano[1] + .25)], "#d8a445")   # tsuba cuadrada
    seg(L, mano, (mano[0] + d[0] * largo, mano[1] + d[1] * largo), .55, .45, C["hoja"])


def shinobi(L, est, f):
    ph = f * TAU
    giro = 0
    if est == "base":       # corre agachado: zancada larga, torso inclinado
        s = math.sin(ph)
        piernas = ((35 * s + 10, 35 * s - 30 + 30 * max(0, s)), (-35 * s + 10, -35 * s - 30 + 30 * max(0, -s)))
        cad_y, incl, brazos = -5.3 + abs(math.cos(ph)) * .5, 32, ((-60, -100), (40 + 25 * s, 80))
        espada_ang = -160
    elif est == "prepara":  # tira la bomba: brazo atrás y adelante
        k = f
        piernas = ((30, -10), (-25, -45))
        cad_y, incl = -5.4, 15
        brazos = ((-40, -80), (-120 + 200 * k, -60 + 150 * k))
        espada_ang = -160
    elif est == "ataque":   # cae: piernas recogidas, la espada abajo
        piernas = ((60, -40), (20, -80))
        cad_y, incl = -7, 20
        brazos = ((150, 175), (-30, -60))
        espada_ang = 175
    else:                   # retrocede: voltereta hacia atrás
        giro = -f * 360
        piernas = ((70, -30), (50, -60))
        cad_y, incl = -7, 0
        brazos = ((80, 120), (60, 100))
        espada_ang = -160
    cadera = (0, cad_y)
    pecho = punto(cadera, 180 - incl, 4.4)
    hombro_f, hombro_d = (pecho[0] + .7, pecho[1] + .6), (pecho[0] - .8, pecho[1] + .5)
    centro = (0, -6)

    def R(p):   # la voltereta gira todo alrededor del centro del cuerpo
        if not giro:
            return p
        a = math.radians(giro)
        x, y = p[0] - centro[0], p[1] - centro[1]
        alza = 3.5 * math.sin(f * math.pi)   # la voltereta va en el aire
        return (centro[0] + x * math.cos(a) - y * math.sin(a), centro[1] - 2.5 - alza + x * math.sin(a) + y * math.cos(a))

    class Rot:   # lienzo que aplica el giro
        def __init__(s, L): s.L = L
        def poly(s, pts, col): s.L.poly([R(p) for p in pts], col)
        def circ(s, c, r, col): s.L.circ(R(c), r, col)
        def elip(s, c, rx, ry, col, rot=0.0, n=20): s.L.elip(R(c), rx, ry, col, rot + math.radians(giro), n)
        def rect(s, x, y, w, h, col): s.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], col)
    G = Rot(L)
    # cintas de la vincha (atrás, al viento)
    cab = punto(pecho, 180 - incl * .6, 1.9)
    for k, largo in ((0, 6), (1, 5)):
        ola = math.sin(ph * 2 + k) * 1.2
        p0 = (cab[0] - 1.8, cab[1] - .8 + k * .5)
        seg(G, p0, (p0[0] - largo * .5, p0[1] + ola * .5), .7, .6, C["cinta"]); seg(G, (p0[0] - largo * .5, p0[1] + ola * .5), (p0[0] - largo, p0[1] + ola), .6, .4, C["cinta"])
    # brazo lejano y pierna lejana
    brazo(G, hombro_d, *brazos[0], (C["traje_lo"], C["traje_lo"]))
    pierna(G, (cadera[0] - .4, cadera[1]), *piernas[1], (C["traje_lo"], "#0e1612"), polaina=C["vendas"] if False else None)
    # torso con cruce del gi y cinturón
    G.poly([(cadera[0] - 1.9, cadera[1] + .2), (pecho[0] - 1.8, pecho[1] + .2), (pecho[0] + 1.7, pecho[1]), (cadera[0] + 2, cadera[1])], C["traje"])
    G.poly([(cadera[0] - 1.9, cadera[1] + .2), (pecho[0] - 1.8, pecho[1] + .2), (pecho[0] - .3, pecho[1] + .1), (cadera[0] - .2, cadera[1] + .1)], C["traje_lo"])
    seg(G, (pecho[0] + 1.2, pecho[1] + .4), ((pecho[0] + cadera[0]) / 2, (pecho[1] + cadera[1]) / 2), .35, .35, C["traje_hi"])   # cruce del gi
    seg(G, (cadera[0] - 1.9, cadera[1] - .4), (cadera[0] + 2, cadera[1] - .5), .7, .7, C["cinta"])                               # cinturón
    G.circ((cadera[0] + 1.4, cadera[1] + .3), .55, C["bomba"])                                                                   # bolsita
    # pierna cercana
    pierna(G, (cadera[0] + .4, cadera[1]), *piernas[0], (C["traje"], C["traje_lo"]), polaina=C["vendas"])
    # cabeza: capucha y máscara, sólo los ojos
    G.elip(cab, 1.9, 1.8, C["traje"])
    G.poly([(cab[0] - .4, cab[1] - .5), (cab[0] + 1.9, cab[1] - .6), (cab[0] + 1.8, cab[1] + .1), (cab[0] - .2, cab[1] + .1)], C["piel"])
    G.circ((cab[0] + 1.3, cab[1] - .25), .3, "#1a1414")
    seg(G, (cab[0] - 1.8, cab[1] - .8), (cab[0] + 1.8, cab[1] - 1.2), .55, .55, C["cinta"])
    # brazo cercano con la espada (agarre invertido)
    codo, mano = brazo(G, hombro_f, *brazos[1], (C["traje"], C["traje_hi"]), mano_col="#1a1418")
    if est == "prepara":   # la bomba en la mano
        G.circ((mano[0] + .4, mano[1] - .2), .9, C["bomba"]); G.circ((mano[0] + .9, mano[1] - 1), .35, C["mecha"])
        ninjato(G, (hombro_d[0] - .4, hombro_d[1] + 1.4), -160, 6)   # la espada envainada en la espalda
    else:
        ninjato(G, mano, espada_ang)


CUADROS = {"base": 6, "prepara": 2, "ataque": 2, "retrocede": 4}


def main():
    todos = []
    for est, n in CUADROS.items():
        d = RAIZ / "src" / "sprites" / "b-shinobi" / est
        d.mkdir(parents=True, exist_ok=True)
        for old in d.glob("frame_*.png"):
            old.unlink()
        for i in range(n):
            L = Lienzo(26, 22)
            shinobi(L, est, i / n if est in ("base", "retrocede") else i / max(1, n - 1))
            im = L.bajar(); im.save(d / f"frame_{i}.png"); todos.append(im)
    print("shinobi:", ", ".join(f"{e}×{n}" for e, n in CUADROS.items()))
    if "--sheet" in sys.argv:
        z = 7
        w, h = todos[0].width * z + 6, todos[0].height * z + 6
        hoja = Image.new("RGBA", (w * len(todos), h), (60, 62, 78, 255))
        for i, im in enumerate(todos):
            g = im.resize((im.width * z, im.height * z), Image.NEAREST); hoja.paste(g, (i * w, 0), g)
        hoja.thumbnail((1900, 1900)); hoja.save(sys.argv[sys.argv.index("--sheet") + 1])


if __name__ == "__main__":
    main()
