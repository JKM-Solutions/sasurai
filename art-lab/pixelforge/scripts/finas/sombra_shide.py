"""Sombra-shide (acecho del Santuario): una sombra encapuchada con una tira de papel por cara, colgada de la cuerda
sagrada entre tiras de shide. El juego dibuja la cuerda; esto es el cuerpo.
Estados: cuelga (cuatro tiras de papel quietas; 2º cuadro con dos ojos rojos, 2), prepara (se encoge, la hoja atrás, 2),
ataque (cae con la hoja hacia abajo, 2), tajo (corta al aterrizar, 2), recover (agachada: ventana, 2), retrae (sube, 2).
Uso: python3 finas/sombra_shide.py   → src/sprites/b-sombra-shide
"""
from _nuevos import *  # noqa: F401,F403

C = dict(sombra="#0a0910", sombra_hi="#1e1a2c", papel="#efe6d0", papel_lo="#c8bea6", shu="#c8283a", ojo="#ff3c3c", cuerda="#8a7a5a")


def shide(L, x, y, largo, col, sw=0):
    L.poly([(x, y), (x + 1.8, y), (x + 2.4 + sw, y + largo * .35), (x + .6 + sw, y + largo * .5), (x + 1.8 + sw, y + largo * .78), (x + .2, y + largo * .65)], col)


def hoja(L, base, ang, largo=13):
    r = math.radians(ang); d = (math.sin(r), math.cos(r)); n = (d[1], -d[0])
    p1 = (base[0] + d[0] * largo, base[1] + d[1] * largo)
    L.poly([(base[0] + n[0] * .8, base[1] + n[1] * .8), (p1[0] + n[0] * .3, p1[1] + n[1] * .3), (p1[0] - n[0] * 1.0, p1[1] - n[1] * 1.0), (base[0] - n[0] * .8, base[1] - n[1] * .8)], C["papel"])
    for i in range(3):   # dientes de zigzag del shide
        q = (base[0] + d[0] * (3 + i * 3.4) - n[0] * .8, base[1] + d[1] * (3 + i * 3.4) - n[1] * .8)
        L.poly([q, (q[0] - n[0] * 1.4 + d[0] * 1.2, q[1] - n[1] * 1.4 + d[1] * 1.2), (q[0] + d[0] * 2.4, q[1] + d[1] * 2.4)], C["papel"])
    seg(L, (base[0] + d[0] * 1, base[1] + d[1] * 1), (base[0] + d[0] * 9, base[1] + d[1] * 9), .5, .5, C["shu"])


def sombra(L, est, f):
    ph = f * TAU
    if est == "cuelga":
        for i in range(4):
            x = -4.2 + i * 2.5
            shide(L, x, -13.2 + (i % 2) * 1.4, 8 + (i % 2) * 2.2, C["papel"] if i % 2 else C["papel_lo"])
        L.elip((.2, -7.2), 2.4, 3.4, C["sombra"])
        if f > .5:
            L.circ((-.6, -7.4), .45, C["ojo"]); L.circ((1.4, -7.4), .45, C["ojo"])
        return
    # cuerpo: capa negra con capucha y la tira de papel de cara
    k = {"prepara": 0, "ataque": 0, "tajo": 0, "recover": 0, "retrae": 0}[est]
    enc = est in ("prepara", "recover"); caida = est == "ataque"
    alto = 10.5 if not enc else 8.2
    sx = math.sin(f * 60) * .5 if est == "prepara" else 0
    cx = sx
    L.poly([(cx - 3.8, -.4), (cx - 3.2, -alto), (cx + 3.2, -alto), (cx + 3.8, -.4)], C["sombra"])
    L.poly([(cx - 3.8, -.4), (cx - 3.2, -alto), (cx - 1.4, -alto), (cx - 1.8, -.4)], C["sombra_hi"])
    for i in range(4):   # faldón desflecado
        xx = cx - 3.8 + i * 1.9
        L.poly([(xx, -.8), (xx + 1.9, -.8), (xx + .9, 1.0 if i % 2 else .1)], C["sombra"])
    L.circ((cx + .2, -alto - 1.6), 2.5, C["sombra"])
    L.poly([(cx - 1.4, -alto - 2.2), (cx + 2.6, -alto - 2.2), (cx + 2.0, -alto + .4), (cx + .2, -alto + 1.2)], C["papel"])
    L.circ((cx + 1.5, -alto - 1.6), .45, C["ojo"]); L.circ((cx - .1, -alto - 1.6), .38, C["ojo"])
    # brazo + hoja
    hombro = (cx + 1.6, -alto + 1.8)
    if est == "prepara":
        ang = -140 + f * 10; mano = (hombro[0] - 1.2, hombro[1] - 1.0)
    elif est == "ataque":
        ang = 172; mano = (hombro[0] + .8, hombro[1] - 2.8)
        hombro = (cx + .5, -alto + 1.2)
    elif est == "tajo":
        ang = 120 - f * 80; mano = (hombro[0] + 2.2, hombro[1] + 1.0)
    elif est == "recover":
        ang = 40; mano = (hombro[0] + 2.0, hombro[1] + 2.6)
    else:
        ang = 160; mano = (hombro[0] + .6, hombro[1] - 1.8)
    seg(L, hombro, mano, 1.5, 1.2, C["sombra"])
    hoja(L, mano, ang, 13)
    if est == "tajo" and f > .15:
        arco_tajo(L, (hombro[0], hombro[1]), 13, math.radians(-100), math.radians(20), "#f4efe4", 1.3)
    if est == "ataque":   # líneas de caída
        for dx in (-3.5, 3.5):
            seg(L, (dx, -alto - 3), (dx * 1.05, -alto - 9), .3, .15, "#c8c0d8")
    if est == "recover":
        for i in range(3):
            a = ph + i * 2.1
            L.circ((math.cos(a) * 4.2, -alto - 5.8 + math.sin(a) * 1.2), .5, "#f0d890")


def _w(e):
    return lambda L, f: sombra(L, e, f)


if __name__ == "__main__":
    S = {"cuelga": (2, False), "prepara": (2, True), "ataque": (2, True), "tajo": (2, False), "recover": (2, True), "retrae": (2, True)}
    guardar("sombra-shide", {e: (n, c, _w(e if e != "retrae" else "retrae")) for e, (n, c) in S.items()}, 30, 26)
