"""Jabalí cerril (élite del Bosque de bambú): lomo de cerdas erizadas, colmillos, pezuñas partidas.
Estados: base (trota, 6), prepara (escarba con la pata y baja la cabeza, 2), ataque (carga estirado, 4),
aturdido (cabeza clavada en la pared, mareado, 2).
Uso: python3 finas/jabali.py   → src/sprites/b-jabali
"""
from _nuevos import *  # noqa: F401,F403

C = dict(lomo="#4a382a", lomo_hi="#6a5238", lomo_lo="#2e2018", cabeza="#5a4634", hocico="#3a2a20", colmillo="#efe6cc",
         pata="#2a1c14", pata_lo="#170f0a", pezuna="#0e0907", cerda="#2e2018", cerda_hi="#7a6446", ojo="#ffb040")


def jabali(L, est, f):
    ph = f * TAU
    baja = 0.0; incl = 0.0; sube = 0.0
    if est == "base":
        s = math.sin(ph); sube = abs(math.cos(ph)) * .35
        ap = [(28 * s, 16 * max(0, s)), (-28 * s, 16 * max(0, -s)), (-28 * s, 16 * max(0, -s)), (28 * s, 16 * max(0, s))]   # trote en diagonales
    elif est == "prepara":   # escarba: la pata delantera barre hacia atrás, la cabeza baja
        baja = 1.7 + .2 * math.sin(ph * 2); incl = -4
        rasca = math.sin(f * math.pi * 2)
        ap = [(-24 - 30 * rasca, 30 + 20 * rasca), (8, 0), (-6, 0), (8, 0)]
    elif est == "ataque":    # galope estirado, cuerpo bajo y largo
        s = math.sin(ph); baja = 1.3; incl = 3; sube = .6 + abs(s) * .9
        ap = [(60 * s, -20 + 30 * max(0, s)), (-60 * s, -20 + 30 * max(0, -s)), (-55 * s, -20 + 25 * max(0, -s)), (55 * s, -20 + 25 * max(0, s))]
    else:                    # aturdido: clavado de cabeza, las patas flojas
        baja = 2.4; incl = -9; sube = 0
        ap = [(-6, 10), (4, 0), (-4, 0), (6, 0)]
    off = incl * .12
    cy = -6.2 - sube
    # patas lejanas (más oscuras): trasera y delantera
    pata(L, (-4.6, cy + 2.6), (ap[2][0], ap[2][0] + ap[2][1]), (2.6, 2.4), (1.5, 1.1), C["pata_lo"], C["pezuna"])
    pata(L, (4.6, cy + 2.4), (ap[1][0], ap[1][0] + ap[1][1]), (2.6, 2.4), (1.5, 1.1), C["pata_lo"], C["pezuna"])
    # cola
    cinta(L, bez((-7.8, cy - 1.6), (-10.5, cy - 3), (-10, cy - .6), (-11.2, cy + 1.2 + math.sin(ph * 2) * .6), 6), .9, .25, C["pata"])
    # cerdas del lomo (erizadas; se levantan al prepararse)
    erizo = 1.0 if est != "prepara" else 1.5
    n = 8
    for i in range(n):
        x = -7.2 + i * 1.95
        h = (2.4 + (1 - abs(i - 3.4) / 4.4) * 1.9) * erizo
        y0 = cy - 4.2 + abs(i - 3) * .35 - baja * .15
        L.poly([(x, y0 + .8), (x + 1.0 + (est == "ataque") * -.7, y0 - h), (x + 2.0, y0 + .8)], C["cerda"] if i % 2 else mezcla(C["cerda"], .15))
    # cuerpo: masa del lomo con luz arriba y panza oscura
    L.elip((0, cy), 8.5, 4.8, C["lomo"], rot=math.radians(-incl * .35))
    L.elip((.6, cy - 1.6), 6.6, 2.2, C["lomo_hi"], rot=math.radians(-incl * .35))
    L.elip((-.5, cy + 2.2), 7.4, 1.7, C["lomo_lo"])
    L.elip((-6.2, cy + .2), 3.0, 4.0, C["lomo"])    # anca
    # patas cercanas
    pata(L, (-4.4, cy + 3), (ap[0][0], ap[0][0] + ap[0][1]), (2.6, 2.5), (1.7, 1.2), C["pata"], C["pezuna"])
    pata(L, (4.2, cy + 2.8), (ap[3][0], ap[3][0] + ap[3][1]), (2.6, 2.5), (1.7, 1.2), C["pata"], C["pezuna"])
    # cabeza: cuña con hocico, colmillo y oreja
    hx_, hy_ = 7.6, cy + .9 + baja - off
    L.elip((hx_, hy_), 4.6, 3.6, C["cabeza"], rot=math.radians(18 + incl * -1.0))
    L.elip((hx_ + 4.0, hy_ + 1.0), 2.6, 1.9, C["hocico"], rot=math.radians(14))
    L.circ((hx_ + 6.0, hy_ + .6), .45, "#0e0907")
    L.poly([(hx_ + 2.2, hy_ + 2.0), (hx_ + 5.2, hy_ + 2.4), (hx_ + 6.6, hy_ - 1.8), (hx_ + 5.8, hy_ - 2.0), (hx_ + 4.4, hy_ + .6)], C["colmillo"])   # colmillo curvo
    L.poly([(hx_ - 2.0, hy_ - 2.2), (hx_ - 2.6, hy_ - 5.0), (hx_ - .4, hy_ - 2.9)], C["cerda"])
    L.poly([(hx_ - 1.2, hy_ - 2.6), (hx_ - 1.5, hy_ - 4.2), (hx_ - .5, hy_ - 2.9)], "#7a3a2a")
    seg(L, (hx_ - 3.6, hy_ - 1.8), (hx_ + 1.0, hy_ - 2.9), .9, .5, C["cerda"])        # cresta de la nuca
    L.circ((hx_ + 1.8, hy_ - .9), .5, C["ojo"])
    L.circ((hx_ + 1.8, hy_ - .9), .22, "#1a0a04")
    if est == "prepara":   # vaho
        for i in range(3):
            L.circ((hx_ + 7.4 + i * 1.5, hy_ - .3 - i * .9 + math.sin(ph + i) * .5), .75 - i * .15, "#e8dcc8")
    if est == "aturdido":  # pajaritos de mareo
        for i in range(3):
            a = ph + i * 2.1
            L.circ((hx_ - 2 + math.cos(a) * 3.8, hy_ - 5.8 + math.sin(a) * 1.2), .55, "#f0d890")


ESTADOS = {"base": (6, True, jabali), "prepara": (2, True, jabali), "ataque": (4, True, jabali), "aturdido": (2, True, jabali)}
EST_FN = jabali


def _wrap(est):
    return lambda L, f: jabali(L, est, f)


if __name__ == "__main__":
    guardar("jabali", {e: (n, c, _wrap(e)) for e, (n, c, _) in ESTADOS.items()}, 28, 17)
