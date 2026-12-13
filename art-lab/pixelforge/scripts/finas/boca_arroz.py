"""Boca de arroz (acecho de los Arrozales): una boca de barro con espigas pegadas en el lomo.
Estados: oculto (espigas quietas en un charquito; 2º cuadro con dos ojitos, 2), hundido (se vuelve a disfrazar, 2),
surge (sale del barro, 3), base (expuesta, respira, 2), prepara (abre la mandíbula, 2), ataque (salta con la
boca abierta de par en par, 2), recover (escupe barro: la ventana, 3).
Uso: python3 finas/boca_arroz.py   → src/sprites/b-boca-arroz
"""
from _nuevos import *  # noqa: F401,F403

C = dict(barro="#6a4a2a", barro_hi="#8a6a3a", barro_lo="#3e2a16", charco="#2a1e10", boca="#2a1410", diente="#f0e4c0", tallo="#6a8a3a",
         tallo_lo="#4a6a28", grano="#d8b040", grano_hi="#f0d870", ojo="#ffe66e")


def espiga(L, x, y, h, inc, col=None):
    col = col or C["grano"]
    cinta(L, bez((x, y), (x + inc * .15, y - h * .4), (x + inc * .5, y - h * .75), (x + inc, y - h), 6), .7, .35, C["tallo"])
    for i in range(4):
        fr = .5 + i * .13
        L.elip((x + inc * fr + (.8 if i % 2 else -.8), y - h * fr + .6), .85, .55, col if i % 2 else C["grano_hi"], rot=math.radians(-60 + i * 12))


def boca(L, est, f):
    if est in ("oculto", "hundido"):
        k = 1.0 if est == "oculto" else 1 - f * .85
        L.elip((0, -.5), 6.8, 1.3, C["charco"])
        L.elip((-.3, -.7), 4.4, .6, "#4a3820")
        for x, hh, inc in [(-3.2, 8.5, -.6), (0.1, 10.5, .2), (3.2, 8.5, .7), (-1.6, 7, -.2), (1.8, 7.4, .4)]:
            espiga(L, x, -.4, hh * k, inc)
        if est == "oculto" and f > .5:   # destello de dos ojitos entre las espigas
            L.circ((-1.0, -2.6), .5, C["ojo"]); L.circ((1.0, -2.6), .5, C["ojo"])
        return
    surge = est == "surge"
    k = .35 + .65 * f if surge else 1.0
    abre = {"base": 0, "prepara": .6 + .4 * f, "ataque": 1.0 + .15 * f, "recover": .55, "surge": .1}[est]
    sal = 0
    if est == "ataque":
        sal = 1.2 + f * 1.4     # va por el aire: se levanta un poco del charco
    L.elip((0, -.4), 6.8 * k, 1.3, C["charco"])
    y0 = -4.6 * k - sal
    # cuerpo de barro: loma con luz arriba
    L.elip((0, y0), 5.6, 4.4 * k, C["barro"])
    L.elip((-1.2, y0 - 1.4 * k), 3.4, 2.0 * k, C["barro_hi"])
    L.elip((1.4, y0 + 1.6 * k), 4.0, 1.9 * k, C["barro_lo"])
    # grumos y goteo
    for gx, gy in [(-4.6, y0 + 1.6), (4.8, y0 + 2.0), (-2.6, y0 + 3.2)]:
        L.circ((gx, gy), .8, C["barro_lo"])
    # mandíbula: dos mitades con dientes de grano
    bo = abre * 2.6
    yb = y0 + 1.0
    L.elip((2.0, yb), 3.8, .9 + bo * .55, C["boca"])
    for i in range(4):
        x = -.2 + i * 1.5
        L.poly([(x - .5, yb - .9 - bo * .45), (x + .5, yb - .9 - bo * .45), (x, yb - .1 - bo * .05)], C["diente"])
        L.poly([(x - .5, yb + .9 + bo * .45), (x + .5, yb + .9 + bo * .45), (x, yb + .1 + bo * .05)], C["diente"])
    if bo > 1.6:   # lengua de barro rojo al abrir mucho
        L.elip((2.6, yb + .5), 2.0, .55, "#8a2a20")
    # espigas pegadas en el lomo
    espiga(L, -3.6, y0 - 2.6 * k, 6.5 * k, -1.2); espiga(L, -1.6, y0 - 3.8 * k, 7.5 * k, .3)
    L.circ((-.2, y0 - 2.4 * k), .65, C["ojo"]); L.circ((-2.0, y0 - 2.2 * k), .55, C["ojo"])
    if est == "recover":
        for i in range(3):
            L.circ((5.6 + math.sin(f * TAU + i) * 1.4, y0 + .6 + i * 1.3), .75, C["barro_hi"])


def _w(e):
    return lambda L, f: boca(L, e, f)


if __name__ == "__main__":
    S = {"oculto": (2, False, 2), "hundido": (2, False, 2), "surge": (3, False, 3), "base": (2, True, 2), "prepara": (2, False, 2), "ataque": (2, False, 2), "recover": (3, True, 3)}
    guardar("boca-arroz", {e: (S[e][0], S[e][1], _w(e)) for e in S}, 18, 17)
