"""Pie del torii (acecho del Torii): un pilar lacado en rojo con kasagi negro que se disfraza de piedra de ofrenda.
Estados: oculto (el pilarcito asoma de la piedra; respira un rojo tenue, 2), hundido (vuelve a esconderse, 2),
surge (se levanta, 3), prepara (abre las raíces-garra, 2), ataque (columna alta, 2), recover (agachado: ventana, 2).
Uso: python3 finas/pie_torii.py   → src/sprites/b-pie-torii
"""
from _nuevos import *  # noqa: F401,F403

C = dict(piedra="#3a3238", piedra_hi="#4e4650", piedra_lo="#241e26", laca="#b8302a", laca_hi="#d8483c", laca_lo="#8a2420", kasagi="#14101a",
         kasagi_hi="#2a2230", raiz="#5a1a18", raiz_hi="#8a2a22", ojo="#ffcf5a", oro="#d8a445")


def piedra(L):
    L.rect(-7.2, -3.0, 14.4, 3.0, C["piedra"]); L.rect(-7.2, -3.0, 14.4, .9, C["piedra_hi"]); L.rect(-7.2, -.7, 14.4, .7, C["piedra_lo"])
    L.poly([(-7.2, -3.0), (-5.8, -3.9), (5.8, -3.9), (7.2, -3.0)], C["piedra_hi"])


def pilar(L, alto, ab, t_ph=0.0, ojos=False, raices=True):
    y0 = -3.0
    # raíces-garra a los lados
    for s in ((-1, 1) if raices else ()):
        pts = bez((s * 3.0, y0 + .4), (s * (6.4 + ab * 2.2), y0 - 1.0 - ab * 3), (s * (8.4 + ab * 3.4), y0 - 4 - ab * 7), (s * (9.2 + ab * 2.4), y0 - 8 - ab * 9), 8)
        cinta(L, pts, 1.7, .5, C["raiz"])
        cinta(L, [(a + s * -.3, b) for a, b in pts], .6, .2, C["raiz_hi"])
        gx, gy = pts[-1]
        L.poly([(gx, gy), (gx + s * 1.8, gy - 1.2 - ab * .5), (gx + s * .4, gy + .8)], C["raiz_hi"])
    # fuste lacado con luz en un lado
    L.rect(-3.5, y0 - alto, 7.0, alto, C["laca"])
    L.rect(1.3, y0 - alto, 2.2, alto, C["laca_lo"])
    L.rect(-3.5, y0 - alto, 1.4, alto, C["laca_hi"])
    # nuki: travesaño negro a media altura
    L.rect(-4.8, y0 - alto * .62, 9.6, 1.3, C["kasagi"])
    # kasagi (el dintel superior) con las puntas hacia arriba
    L.poly([(-5.6, y0 - alto + .4), (-4.4, y0 - alto - 1.7), (4.4, y0 - alto - 1.7), (5.6, y0 - alto + .4)], C["kasagi"])
    L.rect(-4.6, y0 - alto - 1.7, 9.2, .5, C["kasagi_hi"])
    # ojos dorados en el fuste (un par de rendijas)
    ey = y0 - alto * .8
    if ojos:
        L.rect(-2.2, ey, 1.5, .7, C["ojo"]); L.rect(.6, ey, 1.5, .7, C["ojo"])


def pie(L, est, f):
    piedra(L)
    if est in ("oculto", "hundido"):
        k = 1.0 if est == "oculto" else 1 - f * .7
        # un muñón de pilar rojo sobre la piedra; la base respira un rojo tenue
        pilar(L, 5.8 * k, 0, 0, False, raices=False)
        if est == "oculto" and f > .5:
            L.rect(-3.5, -4.4, 1.4, 1.4, C["laca_hi"]); L.rect(-3.5, -6.2, 1.4, .8, "#e0604e")   # un brillo tenue en el lacado
        return
    alto = {"surge": 6 + 11 * f, "prepara": 17, "ataque": 36, "recover": 8}[est]
    ab = {"surge": f * .4, "prepara": 1.0, "ataque": 1.4, "recover": -.2}[est]
    pilar(L, alto, ab, 0, True)
    if est == "ataque":
        # estela de la embestida: dos líneas claras a los lados del fuste
        for s in (-1, 1):
            seg(L, (s * 5.2, -6), (s * 5.2, -alto), .45, .15, "#f0c8b8")


def _w(e):
    return lambda L, f: pie(L, e, f)


if __name__ == "__main__":
    S = {"oculto": (2, False), "hundido": (2, False), "surge": (3, False), "prepara": (2, True), "ataque": (2, True), "recover": (2, True)}
    guardar("pie-torii", {e: (n, c, _w(e), 22, 42 if e == "ataque" else 22) for e, (n, c) in S.items()}, 22, 22)
