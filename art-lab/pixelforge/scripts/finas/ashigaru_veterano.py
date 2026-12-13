"""Ashigaru veterano (Arena): coraza laqueada rojo oscuro con láminas, jingasa de hierro abollada, barba entrecana,
escudo de mano con un mon rojo y espada corta. Más ancho y más viejo que el ashigaru de la muralla.
Estados: base (avanza con la guardia al frente, 6), prepara (espada en alto, 2), ataque (tajo, 3),
contra (contragolpe horizontal, 2), abierto (queda abierto, respira, 2).
Uso: python3 finas/ashigaru_veterano.py   → src/sprites/b-ashigaru-veterano
"""
from _nuevos import *  # noqa: F401,F403

C = dict(do="#5a1e1a", do_hi="#7a2a22", do_lo="#3a1210", cordon="#d8a445", tela="#2a2418", tela_lo="#171209", hierro="#3a2e22", hierro_hi="#5a4a38",
         piel="#d0b098", barba="#8a7a6a", escudo="#4a4a56", escudo_hi="#6a6a78", mon="#c8283a", vaina="#2a1c12")
COLS = dict(pierna=C["tela"], pierna_lo=C["tela_lo"], polaina="#6a5a3a", polaina_lo="#3a2e1c", brazo=C["do"], manga=C["tela"], brazo_lo=C["do_lo"], manga_lo=C["tela_lo"], mano="#3a2a20")


def vet(L, est, f):
    ph = f * TAU
    if est == "base":
        pi_, bob = caminar(f, 24, 6, 14)
        incl, br, ang = 4, ((70, 100), (40, 80)), 118
    elif est == "prepara":
        pi_, bob, incl = ((26, 0), (-22, -6)), .5, -4
        br, ang = ((165, 178), (60, 90)), -152 - f * 8
    elif est == "ataque":
        pi_, bob, incl = ((32, 6), (-28, -10)), .8, 16
        br, ang = ((120 - f * 55, 100 - f * 40), (60, 80)), 140 - f * 120
    elif est == "contra":
        pi_, bob, incl = ((28, 4), (-22, -4)), .4, 10
        br, ang = ((85, 70 + f * 40), (60, 80)), 100 + f * 50
    else:   # abierto: la guardia baja, hombros caídos
        pi_, bob, incl = ((18, 4), (-16, -4)), .8 + math.sin(ph) * .25, 14
        br, ang = ((40, 20), (40, 70)), 20
    a_tajo = est in ("ataque", "contra")

    def torso(L, x):
        ca, pe = x["cadera"], x["pecho"]
        L.poly([(ca[0] - 2.9, ca[1] + .3), (pe[0] - 2.9, pe[1] + .3), (pe[0] + 2.8, pe[1]), (ca[0] + 3.0, ca[1] + .2)], C["do"])
        for k in range(4):
            y = pe[1] + 1.0 + k * (ca[1] - pe[1] - .6) / 4
            L.rect(pe[0] - 2.8, y, 5.7, (ca[1] - pe[1]) / 4 - .1, C["do_hi"] if k % 2 else C["do"])
            L.rect(pe[0] - 2.8, y + .15, 5.7, .2, C["cordon"])
        L.poly([(ca[0] - 2.9, ca[1] + .3), (pe[0] - 2.9, pe[1] + .3), (pe[0] - 1.2, pe[1] + .3), (ca[0] - 1.4, ca[1] + .3)], C["do_lo"])
        for k in range(4):   # faldar de tiras
            xx = ca[0] - 3.0 + k * 1.5
            L.poly([(xx, ca[1]), (xx + 1.4, ca[1]), (xx + 1.6, ca[1] + 2.6), (xx + .1, ca[1] + 2.7)], C["do_hi"] if k % 2 else C["do"])
        hf = x["hf"]
        L.poly([(hf[0] - 1, hf[1] - .5), (hf[0] + 1.8, hf[1] - .4), (hf[0] + 2.0, hf[1] + 2.6), (hf[0] - .9, hf[1] + 2.8)], C["do_hi"])   # hombrera

    def cabeza(L, x, cab):
        L.circ((cab[0] + .3, cab[1] + .2), 1.9, C["piel"])
        L.rect(cab[0] - .9, cab[1] + .7, 2.8, 1.1, C["barba"])     # barba entrecana
        L.circ((cab[0] + 1.2, cab[1] - .1), .32, "#1a1010"); L.circ((cab[0] - .1, cab[1] - .1), .28, "#1a1010")
        L.rect(cab[0] - .4, cab[1] - .9, 2.4, .35, "#6a5a4a")       # ceja canosa
        # jingasa: cono achatado de hierro, con una abolladura
        L.poly([(cab[0] - 4.2, cab[1] - .9), (cab[0], cab[1] - 5.2), (cab[0] + 4.4, cab[1] - .9), (cab[0], cab[1] - .2)], C["hierro"])
        L.poly([(cab[0] - 4.2, cab[1] - .9), (cab[0], cab[1] - 5.2), (cab[0] + .4, cab[1] - 1.0)], C["hierro_hi"])
        L.circ((cab[0] + 1.2, cab[1] - 2.6), .55, C["hierro_hi"])
        L.circ((cab[0], cab[1] - 4.8), .45, C["cordon"])

    def arma(L, x, mano):
        escudo_x = x["pecho"][0] + 3.6 + (1.2 if est in ("base", "abierto") else -.8)
        ey = x["pecho"][1] + 1.2
        L.poly([(escudo_x - 2.0, ey), (escudo_x + 1.6, ey + .6), (escudo_x + 1.6, ey + 7.6), (escudo_x - 2.0, ey + 8.2)], C["escudo"])
        L.poly([(escudo_x - 2.0, ey), (escudo_x - .6, ey + .2), (escudo_x - .6, ey + 8.0), (escudo_x - 2.0, ey + 8.2)], C["escudo_hi"])
        L.circ((escudo_x, ey + 4.2), 1.1, C["mon"])
        espada(L, mano, ang, 9.5, tsuba=C["cordon"], tsuka=C["vaina"])
        if a_tajo and f > .25:
            pe = x["pecho"]
            arco_tajo(L, (pe[0] + 1, pe[1] + 1.5), 11.5, math.radians(-95 + (20 if est == "contra" else 0)), math.radians(15 if est == "ataque" else 55), "#f4efe4", 1.2)

    humano(L, piernas=pi_, incl=incl, bob=bob, brazos=br, cols=COLS, torso=torso, cabeza=cabeza, arma=arma, cadera_y=-5.5)


def _w(e):
    return lambda L, f: vet(L, e, f)


if __name__ == "__main__":
    S = {"base": (6, True), "prepara": (2, False), "ataque": (3, False), "contra": (2, False), "abierto": (2, True)}
    guardar("ashigaru-veterano", {e: (n, c, _w(e)) for e, (n, c) in S.items()}, 30, 28)
