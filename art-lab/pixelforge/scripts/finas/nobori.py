"""Nobori vivo (acecho de la Muralla): un estandarte de guerra azul con el mon blanco clavado en la almena; al pasar
cae la tela y sale un ashigaru con yari que da una estocada larga a la cadera.
Estados: oculto (estandarte quieto; 2º cuadro con los ojos rojos en el mon, 2), hundido (vuelve a plantarse, 2),
surge (cae la tela y sale, 3), prepara (yari atrás, 2), ataque (estocada, 2), recover (queda abierto: ventana, 2).
Uso: python3 finas/nobori.py   → src/sprites/b-nobori
"""
from _nuevos import *  # noqa: F401,F403

C = dict(asta="#4a3a2a", asta_hi="#6a5438", tela="#2a3a6a", tela_hi="#3e5290", tela_lo="#1a2448", mon="#e8e0cc", oro="#c8b070", ojo="#ff4638",
         arm="#24202c", arm_hi="#3a3a52", jingasa="#1c1824", piel="#d0b8a0", yari="#c8c8d8", cabo="#6a5438", tela2="#1c1824")


def estandarte(L, k, ondula, ojos):
    h = 24 * k
    L.rect(-.7, -h, 1.4, h, C["asta"]); L.rect(-.7, -h, .5, h, C["asta_hi"])
    L.rect(-1.2, -h, 5.0, 1.0, C["asta"])
    L.rect(-1.5, -h - 1.3, 3.0, 1.3, C["oro"])
    x0, y0, y1, w = .7, -h + 1.0, -h + 17.2 * k, 6.6
    L.poly([(x0, y0), (x0 + w, y0 + ondula * .4), (x0 + w, y1 + ondula), (x0, y1)], C["tela"])
    L.poly([(x0, y0), (x0 + 1.6, y0 + ondula * .1), (x0 + 1.6, y1), (x0, y1)], C["tela_hi"])
    L.poly([(x0 + w - 1.4, y0 + ondula * .4), (x0 + w, y0 + ondula * .4), (x0 + w, y1 + ondula), (x0 + w - 1.4, y1 + ondula * .8)], C["tela_lo"])
    my = (y0 + y1) / 2 + ondula * .4
    L.circ((x0 + 3.4, my), 2.0 * max(k, .2), C["mon"])
    if ojos and k > .5:
        L.circ((x0 + 2.4, my - .2), .45, C["ojo"]); L.circ((x0 + 4.4, my - .2), .45, C["ojo"])


def nob(L, est, f):
    if est in ("oculto", "hundido"):
        k = 1.0 if est == "oculto" else 1 - .55 * f
        estandarte(L, k, math.sin(f * 3) * .0, est == "oculto" and f > .5)
        return
    if est == "surge":
        # la tela cae al piso y el cuerpo emerge de abajo
        t = f
        estandarte(L, 1 - t, 0, False)
        L.poly([(-5 + t * 8, -11 + t * 9.6), (3 + t * 4, -9 + t * 7.6), (3 + t * 3, -1.6), (-5 + t * 6, -1.0)], C["tela"])
        k = .4 + .6 * t
    else:
        k = 1.0
    adel = {"prepara": -4.5, "ataque": 2.5, "recover": 0, "surge": -1}[est]
    # piernas (hakama), cuerpo, cabeza
    ang = {"prepara": 6, "ataque": 24, "recover": 8, "surge": 0}[est]
    seg(L, (-1.6, -7 * k), (-2.4 - ang * .05, -.3), 2.2, 1.6, "#0c0a10")
    seg(L, (1.6, -7 * k), (1.8 + ang * .12, -.3), 2.2, 1.6, C["arm"])
    L.rect(-1.4, -.6, 5.0 if est == "ataque" else 3.0, .8, "#0e0b0a")
    L.poly([(-4.6, -7 * k), (-3.8, -15 * k), (3.8, -15 * k), (4.6, -7 * k)], C["arm"])
    L.rect(-4.0, -12.4 * k, 8, 1.2, C["arm_hi"]); L.rect(-4.2, -9 * k, 8.4, .8, C["oro"])
    L.circ((0, -17.6 * k), 2.5, C["piel"])
    L.poly([(-5.4, -18.6 * k), (0, -23.6 * k), (5.4, -18.6 * k), (0, -17.8 * k)], C["jingasa"])
    L.circ((1.2, -17.6 * k), .45, C["ojo"])
    # yari: cabo largo y punta; al ataque se estira hacia adelante a la altura de la cadera
    base = (2 + adel, -9 * k)
    p0 = (base[0] - 14, base[1] + (1.5 if est == "ataque" else -.5)); p1 = (base[0] + 21, base[1] + (1.2 if est == "ataque" else -1.5 + (est == "prepara") * 1.2))
    seg(L, p0, p1, .9, .9, C["cabo"])
    L.poly([(p1[0] + 4.2, p1[1]), (p1[0], p1[1] - 1.7), (p1[0], p1[1] + 1.7)], C["yari"])
    # brazo sobre el cabo
    seg(L, (1.5, -12.6 * k), (base[0], base[1]), 1.5, 1.2, C["arm_hi"]); L.circ(base, .8, C["piel"])
    if est == "ataque":
        L.rect(p1[0] - 12, p1[1] - 1.1, 14, .4, "#fff0d0")   # estela
    if est == "recover":
        for i in range(3):
            a = f * TAU + i * 2.1
            L.circ((math.cos(a) * 4.6, -26 + math.sin(a) * 1.2), .5, "#f0d890")


def _w(e):
    return lambda L, f: nob(L, e, f)


if __name__ == "__main__":
    S = {"oculto": (2, False), "hundido": (2, False), "surge": (3, False), "prepara": (2, True), "ataque": (2, True), "recover": (2, True)}
    guardar("nobori", {e: (n, c, _w(e)) for e, (n, c) in S.items()}, 54, 34)
