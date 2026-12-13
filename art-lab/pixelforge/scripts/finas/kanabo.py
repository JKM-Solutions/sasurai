"""Portador de kanabō (élite de la Muralla): ashigaru de hierro, ancho como una puerta, con una maza de púas.
Estados: base (camina lento con la maza al hombro, 6), prepara (la maza en alto, 2), ataque (mazazo: la maza abajo
al frente con cascotes, 2), clavado (la maza hundida en el piso, se apoya: la ventana, 2).
Uso: python3 finas/kanabo.py   → src/sprites/b-kanabo
"""
from _nuevos import *  # noqa: F401,F403

C = dict(coraza="#3a3640", coraza_hi="#6a6672", coraza_lo="#22202a", shu="#c8283a", kin="#d8a445", piel="#d8c0a8", kabuto="#26222c", kabuto_hi="#46404e",
         maza="#4a4650", maza_hi="#8a8896", mango="#4a3a2a", pua="#c8c8d4", tela="#1a1620", tela_lo="#0c0a10")
COLS = dict(pierna=C["tela"], pierna_lo=C["tela_lo"], polaina="#6a6672", polaina_lo="#3a3640", brazo=C["coraza"], manga=C["coraza_lo"], brazo_lo=C["coraza_lo"], manga_lo="#14121a", mano="#2a2630")


def maza(L, mano, ang, largo=17):
    r = math.radians(ang); d = (math.sin(r), math.cos(r)); n = (d[1], -d[0])
    seg(L, (mano[0] - d[0] * 2.5, mano[1] - d[1] * 2.5), (mano[0] + d[0] * largo * .55, mano[1] + d[1] * largo * .55), 1.5, 1.5, C["mango"])
    c0 = (mano[0] + d[0] * largo * .5, mano[1] + d[1] * largo * .5); c1 = (mano[0] + d[0] * largo, mano[1] + d[1] * largo)
    seg(L, c0, c1, 4.6, 5.6, C["maza"])
    seg(L, (c0[0] + n[0] * 1.4, c0[1] + n[1] * 1.4), (c1[0] + n[0] * 1.6, c1[1] + n[1] * 1.6), 1.0, 1.2, C["maza_hi"])
    for i in range(5):   # púas
        t = .15 + i * .2
        p = (c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t)
        for s in (-1, 1):
            L.poly([(p[0] + n[0] * s * 2.2 - d[0] * .8, p[1] + n[1] * s * 2.2 - d[1] * .8), (p[0] + n[0] * s * 4.2, p[1] + n[1] * s * 4.2), (p[0] + n[0] * s * 2.2 + d[0] * .8, p[1] + n[1] * s * 2.2 + d[1] * .8)], C["pua"])
    L.poly([(c1[0] + n[0] * 1.2, c1[1] + n[1] * 1.2), (c1[0] + d[0] * 3, c1[1] + d[1] * 3), (c1[0] - n[0] * 1.2, c1[1] - n[1] * 1.2)], C["pua"])


def kan(L, est, f):
    ph = f * TAU
    if est == "base":
        pi_, bob = caminar(f, 14, 6, 8); incl, br, ang = 6, ((-20, -70), (30, 60)), -128
    elif est == "prepara":
        pi_, bob, incl = ((24, 0), (-24, -6)), .3, -8; br, ang = ((165 + f * 8, 172), (150, 170)), -165 + f * 8
    elif est == "ataque":
        pi_, bob, incl = ((34, 8), (-30, -10)), 1.0, 26; br, ang = ((110, 105), (100, 100)), 150 - f * 112
    else:
        pi_, bob, incl = ((28, 4), (-24, -6)), 1.1 + math.sin(ph) * .2, 22; br, ang = ((70, 62), (70, 62)), 32
    E = 1.25

    def torso(L, x):
        ca, pe = x["cadera"], x["pecho"]
        L.poly([(ca[0] - 3.7, ca[1] + .4), (pe[0] - 3.8, pe[1] + .4), (pe[0] + 3.7, pe[1]), (ca[0] + 3.9, ca[1] + .3)], C["coraza"])
        for k in range(4):
            y = pe[1] + 1.2 + k * (ca[1] - pe[1] - .8) / 4
            L.rect(pe[0] - 3.5, y, 7.4, (ca[1] - pe[1]) / 4 - .2, C["coraza_hi"] if k % 2 else C["coraza"])
        L.rect(pe[0] - 3.8, pe[1] + 2.4, 7.8, .8, C["shu"])
        L.poly([(ca[0] - 3.7, ca[1] + .4), (pe[0] - 3.8, pe[1] + .4), (pe[0] - 1.6, pe[1] + .4), (ca[0] - 1.8, ca[1] + .4)], C["coraza_lo"])
        for k in range(5):
            xx = ca[0] - 3.8 + k * 1.6
            L.poly([(xx, ca[1]), (xx + 1.5, ca[1]), (xx + 1.7, ca[1] + 2.8), (xx + .1, ca[1] + 2.9)], C["coraza_hi"] if k % 2 else C["coraza"])
        for sx in (-1, 1):   # hombreras enormes
            L.elip((x["pecho"][0] + sx * 3.8, x["pecho"][1] + .9), 2.7, 2.0, C["coraza_lo"] if sx < 0 else C["coraza_hi"])

    def cabeza(L, x, cab):
        L.circ((cab[0] + .2, cab[1] + .3), 2.2, C["piel"])
        L.circ((cab[0] + 1.2, cab[1] + .1), .4, "#1a1010"); L.circ((cab[0] - .2, cab[1] + .1), .35, "#1a1010")
        L.poly([(cab[0] - 3.2, cab[1] - .2), (cab[0] - 2.4, cab[1] - 3.2), (cab[0] + 2.8, cab[1] - 3.2), (cab[0] + 3.4, cab[1] - .2), (cab[0] + 3.0, cab[1] + .6), (cab[0] - 2.6, cab[1] + .6)], C["kabuto"])
        L.poly([(cab[0] - 2.4, cab[1] - 3.2), (cab[0], cab[1] - 4.0), (cab[0] + 2.8, cab[1] - 3.2), (cab[0], cab[1] - 2.4)], C["kabuto_hi"])
        L.poly([(cab[0] - .6, cab[1] - 3.6), (cab[0], cab[1] - 6.4), (cab[0] + .6, cab[1] - 3.6)], C["kin"])
        L.circ((cab[0] + 1.4, cab[1] + .1), .15, "#ffb050")

    def arma(L, x, mano):
        maza(L, mano, ang)
        if est == "ataque" and f > .4:   # cascotes al golpear
            for i in range(4):
                L.rect(mano[0] + 8 + i * 2.6, -1.4 - (i % 2) * 1.6, 1.3, 1.1, "#8a7a66")

    humano(L, piernas=pi_, incl=incl, bob=bob, brazos=br, cols=COLS, torso=torso, cabeza=cabeza, arma=arma, cadera_y=-6.0, esc=E, ancho_pierna=1.5)


def _w(e):
    return lambda L, f: kan(L, e, f)


if __name__ == "__main__":
    S = {"base": (6, True), "prepara": (2, False), "ataque": (2, False), "clavado": (2, True)}
    guardar("kanabo", {e: (n, c, _w(e)) for e, (n, c) in S.items()}, 46, 48)
