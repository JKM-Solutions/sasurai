"""Garza-cuervo (élite de los Arrozales): garza de plumaje negro, moño blanco, cuello largo y pico dorado.
Estados: base (planea con aleteo lento, 4), prepara (alas en alto, cuello encogido: la marca de la picada, 2),
ataque (cae en vertical, pico por delante, 2), clavado (pico en el barro, alas abiertas: la ventana, 2),
remonta (aleteo pesado y rápido de regreso, 4).
Uso: python3 finas/garza_cuervo.py   → src/sprites/b-garza-cuervo
"""
from _nuevos import *  # noqa: F401,F403

C = dict(negro="#15151c", negro_hi="#2a2a34", ala="#2a2a34", ala_lo="#1a1a22", ala_hi="#4a4a5a", moño="#ece6d8", pico="#c8a030",
         pico_lo="#8a6a1a", pata="#3a3a42", ojo="#ff5a3c")


def ala(L, raiz, ang, largo, col, col_hi, plumas=4):
    """Ala larga hecha de plumas remeras: abanico que parte de la raíz."""
    for i in range(plumas):
        a = ang + (i - (plumas - 1) / 2) * 11
        r = math.radians(a)
        p1 = (raiz[0] + math.sin(r) * largo * (.8 + .2 * (i % 2)), raiz[1] - math.cos(r) * largo * (.8 + .2 * (i % 2)))
        seg(L, raiz, p1, 2.2, .5, col if i % 2 else col_hi)


def garza(L, est, f):
    ph = f * TAU
    if est in ("base", "remonta"):
        k = 1 if est == "base" else 1.6
        al = math.sin(ph) * (.9 if est == "base" else 1.0)
        cy = -7.0 + math.sin(ph) * .5 * k
        horiz(L, cy, al, cuello=0, pico_dir=0)
    elif est == "prepara":
        horiz(L, -7.5 + math.sin(f * 8) * .2, 1.1, cuello=-.5, pico_dir=0, encoge=True)
    else:
        vertical(L, est, f)


def horiz(L, cy, al, cuello, pico_dir, encoge=False):
    # patas colgando atrás
    seg(L, (-3.0, cy + 1.6), (-8.4, cy + 4.6), .6, .4, C["pata"]); seg(L, (-1.4, cy + 1.8), (-7.6, cy + 5.8), .6, .4, C["pata"])
    # ala lejana (detrás)
    ala(L, (.5, cy - .8), 12 - al * 38, 9.5, C["ala_lo"], C["ala_lo"], 4)
    # cuerpo
    L.elip((0, cy), 6.2, 2.7, C["negro"], rot=math.radians(-6))
    L.elip((.5, cy - 1.0), 4.4, 1.2, C["negro_hi"], rot=math.radians(-6))
    L.poly([(-5.4, cy - .6), (-10.6, cy + 1.4 + al * 1.2), (-5.2, cy + 1.2)], C["ala_lo"])     # cola
    # cuello en S y cabeza
    ex = .55 if encoge else 1.0
    pts = bez((4.0, cy - .8), (7.4 * ex, cy - 3.0), (4.4 * ex, cy - 6.4), (7.0 * ex, cy - 7.6 + (1.6 if encoge else 0)), 9)
    cinta(L, pts, 1.7, 1.1, C["negro"])
    hx_, hy_ = pts[-1]
    L.elip((hx_, hy_), 1.7, 1.5, C["negro"])
    L.poly([(hx_ - .6, hy_ - 1.3), (hx_ - 4.0, hy_ - 3.0), (hx_ - 1.6, hy_ - .2)], C["moño"])
    L.poly([(hx_ + 1.1, hy_ - .6), (hx_ + 8.2 * (.7 if encoge else 1), hy_ + .8), (hx_ + 1.1, hy_ + .5)], C["pico"])
    L.poly([(hx_ + 1.1, hy_ + .1), (hx_ + 7 * (.7 if encoge else 1), hy_ + .8), (hx_ + 1.1, hy_ + .5)], C["pico_lo"])
    L.circ((hx_ + .5, hy_ - .3), .5, C["ojo"])
    # ala cercana (delante)
    ala(L, (-.4, cy - 1.0), 8 - al * 52, 11.0, C["ala"], C["ala_hi"], 5)


def vertical(L, est, f):
    clav = est == "clavado"
    ext = 0 if clav else f * .5
    # eje vertical: el pico abajo; en 'clavado' el cuerpo queda más bajo y las alas abiertas
    top = -24.0 if not clav else -19.0
    py = -1.2                  # punta del pico
    cx = 0.0
    # alas: en picada van hacia atrás (arriba); clavada, abiertas
    if not clav:
        for s in (-1, 1):
            seg(L, (cx + s * .8, top + 10.5), (cx + s * 3.2, top + 2.0 - ext), 2.0, .6, C["ala"] if s > 0 else C["ala_lo"])
            seg(L, (cx + s * .8, top + 10.5), (cx + s * 5.0, top + 4.0), 1.6, .5, C["ala_hi"] if s > 0 else C["ala_lo"])
    else:
        ala(L, (cx - .6, top + 9.0), -78 - 8 * f, 10.0, C["ala_lo"], C["ala_lo"], 4)
        ala(L, (cx + .6, top + 9.0), 78 + 8 * f, 10.0, C["ala"], C["ala_hi"], 4)
    # patas pegadas atrás (arriba)
    seg(L, (cx - .6, top + 4.0), (cx - 1.0, top - .6), .5, .4, C["pata"]); seg(L, (cx + .4, top + 4.0), (cx + .6, top - .4), .5, .4, C["pata"])
    # cuerpo y cuello rectos
    L.elip((cx, top + 8.4), 2.7, 6.0, C["negro"])
    L.elip((cx - .7, top + 7.6), 1.0, 4.0, C["negro_hi"])
    cinta(L, [(cx, top + 12.0), (cx + .3, top + 15.0), (cx - .2, top + 17.5), (cx, top + 19.5)], 2.1, 1.2, C["negro"])
    hy_ = top + 19.8
    L.elip((cx, hy_), 1.6, 1.5, C["negro"])
    L.poly([(cx - .9, hy_ - 1.0), (cx - 3.0, hy_ - 3.2), (cx - .2, hy_ - 1.8)], C["moño"])
    L.poly([(cx - .7, hy_ + .8), (cx + .7, hy_ + .8), (cx, py - 0.2)], C["pico"])
    L.poly([(cx, hy_ + .8), (cx + .7, hy_ + .8), (cx, py - .2)], C["pico_lo"])
    L.circ((cx + .7, hy_ - .1), .45, C["ojo"])
    if est == "ataque":   # estela de la picada
        for i, dx in enumerate((-2.6, 2.4)):
            seg(L, (cx + dx, top + 12 - i), (cx + dx * 1.2, top + 2 - i * 2), .3, .15, "#c8d0e0")


def _w(e):
    return lambda L, f: garza(L, e, f)


if __name__ == "__main__":
    big = (22, 14)
    guardar("garza-cuervo", {"base": (4, True, _w("base"), 26, 22), "remonta": (4, True, _w("remonta"), 26, 22), "prepara": (2, True, _w("prepara"), 26, 22),
                             "ataque": (2, False, _w("ataque"), 14, 26), "clavado": (2, True, _w("clavado"), 24, 22)}, 26, 16)
