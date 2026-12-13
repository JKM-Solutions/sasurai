"""Ofuda-samurái (élite del Santuario): haori blanco con ofudas rojas pegadas, máscara blanca con una rendija,
jingasa negra, katana. Ofudas sueltas flotan a su alrededor.
Estados: base (6), prepara (katana en alto, 2), ataque (tajo recto y largo, 2), amague (la hoja baja, 2),
ataque2 (tajo que sube, 2), recover (respira agotado, 2).
Uso: python3 finas/ofuda_samurai.py   → src/sprites/b-ofuda-samurai
"""
from _nuevos import *  # noqa: F401,F403

C = dict(hakama="#2a2236", hakama_lo="#16121c", haori="#e8dfc8", haori_lo="#b8ae98", shu="#c8283a", mascara="#d8d0c0", jingasa="#1c1824",
         jingasa_hi="#3a3248", ojo="#ff4638", tsuka="#1a1418")
COLS = dict(pierna=C["hakama"], pierna_lo=C["hakama_lo"], polaina=None, polaina_lo=None, brazo=C["haori"], manga=C["haori_lo"], brazo_lo=C["haori_lo"], manga_lo="#8a8070", mano="#d8d0c0")


def osam(L, est, f):
    ph = f * TAU
    if est == "base":
        pi_, bob = caminar(f, 22, 6, 12); incl, br, ang = 4, ((60, 95), (35, 70)), 125
    elif est == "prepara":
        pi_, bob, incl = ((26, 0), (-22, -6)), .5, -5; br, ang = ((165, 175), (50, 80)), -150 - f * 8
    elif est == "ataque":
        pi_, bob, incl = ((36, 6), (-30, -10)), .6, 14; br, ang = ((100, 92), (60, 80)), 96 + f * 6
    elif est == "amague":
        pi_, bob, incl = ((30, 4), (-26, -8)), .8, 12; br, ang = ((50, 30), (50, 70)), 40 - f * 12
    elif est == "ataque2":
        pi_, bob, incl = ((30, 4), (-26, -8)), .4, -2; br, ang = ((60 + f * 90, 40 + f * 110), (60, 80)), 40 + f * 120
    else:
        pi_, bob, incl = ((16, 4), (-14, -4)), .9 + math.sin(ph) * .25, 14; br, ang = ((40, 20), (40, 70)), 25

    def torso(L, x):
        ca, pe = x["cadera"], x["pecho"]
        L.poly([(ca[0] - 2.6, ca[1] + 2.6), (pe[0] - 2.5, pe[1] + .3), (pe[0] + 2.4, pe[1]), (ca[0] + 2.7, ca[1] + 2.6)], C["hakama"])
        L.poly([(ca[0] - 2.7, ca[1] + .6), (pe[0] - 2.6, pe[1] + .2), (pe[0] + 2.5, pe[1]), (ca[0] + 2.8, ca[1] + .5), (ca[0] + 3.2, ca[1] + 3.0), (ca[0] - 3.0, ca[1] + 3.2)], C["haori"])
        L.poly([(ca[0] - 2.7, ca[1] + .6), (pe[0] - 2.6, pe[1] + .2), (pe[0] - 1.0, pe[1] + .2), (ca[0] - 1.2, ca[1] + .6), (ca[0] - 1.4, ca[1] + 3.1), (ca[0] - 3.0, ca[1] + 3.2)], C["haori_lo"])
        for i, (dx, dy, r) in enumerate([(-1.2, 1.2, .2), (1.0, 2.4, -.15), (-.2, 3.9, .1)]):   # ofudas pegadas
            cx_, cy_ = pe[0] + dx, pe[1] + dy
            L.poly([(cx_ - .7, cy_ - 1.1 + r), (cx_ + .7, cy_ - 1.1 - r), (cx_ + .7, cy_ + 1.1 - r), (cx_ - .7, cy_ + 1.1 + r)], C["shu"])
        L.rect(ca[0] - 2.9, ca[1] - .2, 5.8, .6, C["shu"])
        # ofudas flotantes alrededor
        for k in range(3):
            a = ph + k * 2.1
            L.rect(pe[0] + math.cos(a) * 6.4 - .6, pe[1] + 2 + math.sin(a * 1.3) * 4.0 - 1, 1.2, 2.0, "#efe4c8")

    def cabeza(L, x, cab):
        L.elip((cab[0] + .3, cab[1]), 2.1, 2.2, C["mascara"])
        L.rect(cab[0] - .6, cab[1] - .5, 3.0, .45, "#16121c")
        L.circ((cab[0] + 1.5, cab[1] - .3), .4, C["ojo"])
        L.poly([(cab[0] - 4.6, cab[1] - 1.4), (cab[0] + .2, cab[1] - 5.2), (cab[0] + 5.0, cab[1] - 1.4), (cab[0] + .2, cab[1] - .6)], C["jingasa"])
        L.poly([(cab[0] - 4.6, cab[1] - 1.4), (cab[0] + .2, cab[1] - 5.2), (cab[0] + .5, cab[1] - 1.2)], C["jingasa_hi"])

    def arma(L, x, mano):
        espada(L, mano, ang, 12.5, tsuba="#b8a060", tsuka=C["tsuka"])
        pe = x["pecho"]
        if est == "ataque" and f > .2:
            arco_tajo(L, (pe[0] + 1, pe[1] + 1), 13, math.radians(-70), math.radians(14), "#f4efe4", 1.4)
        if est == "ataque2" and f > .2:
            arco_tajo(L, (pe[0] + 1, pe[1] + 3), 13, math.radians(60), math.radians(-70), "#f4efe4", 1.4)

    humano(L, piernas=pi_, incl=incl, bob=bob, brazos=br, cols=COLS, torso=torso, cabeza=cabeza, arma=arma, cadera_y=-5.8)


def _w(e):
    return lambda L, f: osam(L, e, f)


if __name__ == "__main__":
    S = {"base": (6, True), "prepara": (2, False), "ataque": (2, False), "amague": (2, False), "ataque2": (2, False), "recover": (2, True)}
    guardar("ofuda-samurai", {e: (n, c, _w(e)) for e, (n, c) in S.items()}, 34, 30)
