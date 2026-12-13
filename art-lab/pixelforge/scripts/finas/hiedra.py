"""Hiedra colgante (acecho del Bosque): una vaina de enredadera con dos ojos, espinas y hojas, colgada de su
liana. El juego dibuja la liana (largo variable) y pega este cuerpo abajo.
Estados: cuelga (hojas quietas, un parpadeo, 2), base (suelta y mece, 2), prepara (la vaina se abre, 2),
ataque (látigo: vaina abierta y estirada, 2), recover (queda colgando, ventana, 2).
Uso: python3 finas/hiedra.py   → src/sprites/b-hiedra
"""
from _nuevos import *  # noqa: F401,F403

C = dict(liana="#3a5a26", liana_hi="#5a8a3a", hoja="#3a6a28", hoja_hi="#4a7a30", hoja_lo="#26481a", vaina="#4a5a2a", vaina_hi="#6a7a3a",
         vaina_lo="#2e3a1a", espina="#c8d070", boca="#1a2410", ojo="#ffc846")


def hoja(L, x, y, r, ang, col, hi=None):
    L.elip((x, y), r, r * .48, col, rot=ang)
    if hi:
        L.elip((x + math.cos(ang) * r * .15, y + math.sin(ang) * r * .15 - .15), r * .65, r * .18, hi, rot=ang)


def hiedra(L, est, f):
    ph = f * TAU
    abre = {"cuelga": 0, "base": 0, "prepara": .5 + .5 * f, "ataque": 1, "recover": .2}[est]
    sw = math.sin(ph) * (1.4 if est == "base" else .5 if est == "recover" else 0)
    cy = -6.0   # centro de la vaina (el pie del lienzo está en el borde de la caja)
    # liana corta que sube desde la vaina (el juego prolonga el resto hasta el techo)
    cinta(L, bez((0, cy - 5.5), (-1.2, cy - 8), (1.4 + sw, cy - 10), (0, cy - 12.5), 8), 1.3, 1.0, C["liana"])
    cinta(L, bez((.6, cy - 5.5), (-.6, cy - 8), (2 + sw, cy - 10), (.6, cy - 12.5), 8), .5, .4, C["liana_hi"])
    if est == "cuelga":   # recogida: cerrada entre hojas, sólo asoman los ojos a veces
        for x, y, a, col, hi in [(-2.6, cy - 1.0, -.8, C["hoja"], C["hoja_hi"]), (2.6, cy - .2, .8, C["hoja_hi"], None), (0, cy + 2.6, .1, C["hoja"], C["hoja_hi"]),
                                 (-1.6, cy - 3.2, -.5, C["hoja_lo"], None), (1.8, cy - 3.6, .6, C["hoja"], None)]:
            hoja(L, x, y, 3.2, a, col, hi)
        L.elip((0, cy), 3.4, 4.2, C["vaina_lo"])
        for x, y, a, col, hi in [(-2.2, cy + .8, -.5, C["hoja"], C["hoja_hi"]), (2.2, cy + 1.2, .5, C["hoja_hi"], None), (0, cy + 3.4, .0, C["hoja_lo"], None)]:
            hoja(L, x, y, 2.9, a, col, hi)
        if f > .5:
            L.circ((-.9, cy + .6), .4, C["ojo"]); L.circ((.9, cy + .6), .4, C["ojo"])
        return
    # vaina abierta
    v = abre
    L.elip((0, cy), 4.4, 5.8, C["vaina"])
    L.elip((-.8, cy - 1.6), 2.4, 3.4, C["vaina_hi"])
    L.elip((1.4, cy + 2.2), 3.0, 2.8, C["vaina_lo"])
    # pétalos-espina a los lados (se abren al atacar)
    for s in (-1, 1):
        L.poly([(s * 3.8, cy - 1.0), (s * (6.4 + v * 2.8), cy - 3.4 - v * 1.4), (s * 4.0, cy - 3.0 + v * .4)], C["espina"])
        L.poly([(s * 3.8, cy + 1.6), (s * (6.0 + v * 2.2), cy + 1.0 + v * 1.4), (s * 4.0, cy + .2)], mezcla(C["espina"], -.2))
    # boca: se abre con v
    L.elip((0, cy + 1.8), 2.4, .9 + v * 2.2, C["boca"])
    if v > .3:
        for i in range(3):
            x = -1.4 + i * 1.4
            L.poly([(x - .45, cy + 1.8 - v * 1.4), (x + .45, cy + 1.8 - v * 1.4), (x, cy + 2.4 - v * .2)], "#e8f0b8")
    # ojos
    L.circ((-1.2, cy - 1.6), .65, C["ojo"]); L.circ((1.4, cy - 1.6), .65, C["ojo"])
    L.circ((-1.0, cy - 1.6), .28, "#1a1004"); L.circ((1.6, cy - 1.6), .28, "#1a1004")
    # hojas del cuello y zarcillos colgando
    for x, y, a, col, hi in [(-2.8, cy - 4.6, -.6, C["hoja"], C["hoja_hi"]), (2.8, cy - 4.8, .7, C["hoja_hi"], None), (0, cy - 6.4, 0, C["hoja_lo"], None)]:
        hoja(L, x, y, 2.9, a, col, hi)
    for i, x in enumerate((-2.0, 0.4, 2.2)):
        cinta(L, bez((x, cy + 4.4), (x - .6, cy + 5.4), (x + .8 + sw * .3, cy + 6.2), (x + .2 + sw * .5, cy + 6.8 + i % 2 * .6), 5), .6, .25, C["liana"])
    if est == "recover":   # mareo: la ventana
        for i in range(3):
            a = ph + i * 2.1
            L.circ((math.cos(a) * 4.6, cy - 8.4 + math.sin(a) * 1.2), .5, "#f0d890")


def _w(e):
    return lambda L, f: hiedra(L, e, f)


if __name__ == "__main__":
    guardar("hiedra", {"cuelga": (2, False, _w("cuelga")), "base": (2, True, _w("base")), "prepara": (2, False, _w("prepara")),
                       "ataque": (2, True, _w("ataque")), "recover": (2, True, _w("recover"))}, 16, 22)
