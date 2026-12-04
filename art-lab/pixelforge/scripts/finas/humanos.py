"""Los humanoides que faltaban, sobre el esqueleto (finas/esqueleto.py): farolero, aldeano de ceniza,
monje congelado, ahogado, monje sellador, karasu-tengu, oni herrero, discípulo sombra y eco.

Cada uno con su silueta y los estados de su propia forma de pelear (ver MOVS en 46-bestiario.js).
Uso: python3 finas/humanos.py [nombre...]   → src/sprites/b-<nombre>
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from bestias_puppet import RAIZ, TAU, Lienzo, mezcla  # noqa: E402
from esqueleto import brazo, pierna, punto, seg  # noqa: E402


def paso(f, amp=16, base=4):
    s = math.sin(f * TAU)
    return ((amp * s + base, amp * s - 8 + 12 * max(0, s)), (-amp * s + base, -amp * s - 8 + 12 * max(0, -s))), abs(math.cos(f * TAU))


def torso(L, cadera, pecho, col, lo, ancho=2.2, falda=0.0, mece=0.0):
    L.poly([(cadera[0] - ancho - falda * .3, cadera[1] + falda), (pecho[0] - ancho, pecho[1] + .3), (pecho[0] + ancho - .1, pecho[1]),
            (cadera[0] + ancho + falda * .4 + mece, cadera[1] + falda)], col)
    L.poly([(cadera[0] - ancho - falda * .3, cadera[1] + falda), (pecho[0] - ancho, pecho[1] + .3), (pecho[0] - .6, pecho[1] + .3),
            (cadera[0] - .5, cadera[1] + falda)], lo)


# ───────────────────────── farolero ─────────────────────────
def farolero(L, est, f):
    C = dict(happi="#3a4a6a", happi_lo="#24304a", piel="#c89a78", pelo="#2a2420", farol="#ffd08a", farol_hi="#fff4d0", papel="#e8d0a0",
             vara="#5a3a22", cinta="#c84a3a", cinta2="#e8e0d0")
    if est == "base":
        pi_, b = paso(f, 14, 6); bob, incl, vara_ang, braz = b * .3, 10, 150, (60, 120)
    elif est == "toca":   # levanta el farol y golpea las tablillas
        pi_ = ((18, 0), (-12, -4)); bob, incl = 0, -6 + math.sin(f * TAU * 2) * 3
        vara_ang, braz = 180, (170, 180)
    else:   # huye: corre agachado, el farol atrás
        pi_, b = paso(f, 30, 10); bob, incl, vara_ang, braz = b * .5, 26, -120, (-50, -30)
    cadera = (0, -5.6 + bob); pecho = punto(cadera, 180 - incl, 4.0)
    hf, hd = (pecho[0] + .7, pecho[1] + .7), (pecho[0] - .8, pecho[1] + .6)
    pierna(L, (cadera[0] - .4, cadera[1]), *pi_[1], ("#1c1a1c", "#100e10"), pie_col="#3a2a1a", ancho=.95)
    if est == "toca":   # tablillas (hyoshigi) en la otra mano, chocando
        c, m = brazo(L, hd, 120 + math.sin(f * TAU * 2) * 30, 150, (C["happi_lo"], C["happi_lo"]), mano_col=C["piel"])
        L.rect(m[0] - .3, m[1] - 1.8, .7, 2, "#c8a870"); L.rect(m[0] + .5, m[1] - 1.8 + math.sin(f * TAU * 2) * .4, .7, 2, "#c8a870")
    else:
        brazo(L, hd, 30 if est == "base" else -40, 60 if est == "base" else -10, (C["happi_lo"], C["happi_lo"]), mano_col=C["piel"])
    torso(L, cadera, pecho, C["happi"], C["happi_lo"], 2.0, falda=1.6)
    seg(L, (pecho[0] - .3, pecho[1] + .3), (cadera[0] + .4, cadera[1] + 1.4), .35, .35, "#e8e0d0")   # cuello blanco del happi
    seg(L, (cadera[0] - 2.1, cadera[1] - .2), (cadera[0] + 2.1, cadera[1] - .3), .5, .5, C["cinta"])
    pierna(L, (cadera[0] + .4, cadera[1]), *pi_[0], ("#24222a", "#18161c"), pie_col="#3a2a1a", ancho=.95)
    cab = punto(pecho, 180 - incl * .5, 1.9)
    L.circ(cab, 1.7, C["piel"]); L.elip((cab[0] - .6, cab[1] - .5), 1.4, 1.3, C["pelo"])
    seg(L, (cab[0] - 1.8, cab[1] - .6), (cab[0] + 1.7, cab[1] - .8), .45, .45, C["cinta2"])   # hachimaki
    seg(L, (cab[0] - 1.8, cab[1] - .6), (cab[0] - 3.2, cab[1] - (.2 if est != "huye" else 1.2)), .35, .2, C["cinta2"])
    L.circ((cab[0] + 1, cab[1] - .1), .25, "#1a1010")
    L.rect(cab[0] + .3, cab[1] + .8, 1, .25, "#6a4030")   # boca abierta si toca
    if est == "toca":
        L.circ((cab[0] + 1.1, cab[1] + .9), .4, "#3a1010")
    c, m = brazo(L, hf, *braz, (C["happi"], C["happi"]), mano_col=C["piel"])
    r = math.radians(vara_ang); d = (math.sin(r), math.cos(r))
    punta = (m[0] + d[0] * 7, m[1] + d[1] * 7)
    seg(L, (m[0] - d[0] * 1.5, m[1] - d[1] * 1.5), punta, .4, .35, C["vara"])
    oscila = math.sin(f * TAU) * (1.2 if est != "toca" else .5)
    farol = (punta[0] + oscila * .6, punta[1] + 2.4)
    seg(L, punta, (farol[0], farol[1] - 1.6), .15, .15, "#2a2020")
    L.elip(farol, 1.5, 2.0, C["papel"]); L.elip(farol, 1.0, 1.5, C["farol"]); L.elip((farol[0] - .2, farol[1] - .2), .45, .7, C["farol_hi"])
    for k in (-1, 0, 1):
        seg(L, (farol[0] - 1.5, farol[1] + k * .9), (farol[0] + 1.5, farol[1] + k * .9), .1, .1, "#b89060")
    L.rect(farol[0] - 1.2, farol[1] - 2.2, 2.4, .5, "#2a2020"); L.rect(farol[0] - 1.2, farol[1] + 1.8, 2.4, .5, "#2a2020")


# ───────────────────────── aldeano de ceniza ─────────────────────────
def aldeano(L, est, f):
    C = dict(ceniza="#6a6460", ceniza_hi="#8a847e", ceniza_lo="#3a3634", brasa="#ff7a30", brasa2="#ffc070", ropa="#4a4038", ropa_lo="#2e2822")
    if est == "oculto":   # montón de ceniza que respira
        h = 2.2 + math.sin(f * TAU) * .25
        L.elip((0, -h * .5), 5.5, h, C["ceniza_lo"]); L.elip((-.5, -h * .7), 4, h * .7, C["ceniza"])
        for k in range(3):
            L.circ((-2.5 + k * 2.4, -h * .6 + (k % 2) * .4), .35, C["brasa"] if (k + int(f * 4)) % 3 else C["brasa2"])
        return
    if est == "surge":   # se levanta del montón
        k = f; L.elip((0, -1), 5.5 - k * 2, 2 - k, C["ceniza_lo"])
        pi_ = ((-30 + k * 30, -60 + k * 50), (-40 + k * 30, -80 + k * 60)); bob, incl, braz = -3 + k * 3, 60 - k * 40, ((140, 160), (130, 150))
    elif est == "base":
        pi_, b = paso(f, 10, 8); bob, incl, braz = b * .4, 22, ((60 + math.sin(f * TAU) * 10, 80), (50, 70))
    elif est == "prepara":   # brazos arriba, se echa atrás
        pi_ = ((20, -4), (-16, -6)); bob, incl, braz = 0, -14 - f * 6, ((170, 160), (160, 150))
    elif est == "ataque":   # se tira encima
        pi_ = ((-20, 20), (-50, -10)); bob, incl, braz = .5 + f * 1.5, 50 + f * 25, ((100, 95), (95, 90))
    else:   # caído: en el piso, tratando de levantarse
        pi_ = ((-80, -10), (-90, -20)); bob, incl, braz = 4.2, 85 - math.sin(f * TAU) * 6, ((10, -10), (20, 0))
    cadera = (0, -5.4 + bob); pecho = punto(cadera, 180 - incl, 4.2)
    hf, hd = (pecho[0] + .6, pecho[1] + .7), (pecho[0] - .7, pecho[1] + .6)
    pierna(L, (cadera[0] - .4, cadera[1]), *pi_[1], (C["ceniza_lo"], C["ceniza_lo"]), pie_col=C["ceniza_lo"], ancho=.95)
    brazo(L, hd, *braz[1], (C["ceniza_lo"], C["ceniza_lo"]), mano_col=C["ceniza_lo"], ancho=.8)
    torso(L, cadera, pecho, C["ropa"], C["ropa_lo"], 2.0, falda=1.8)
    for k in range(4):   # jirones del kimono quemado
        x = cadera[0] - 2 + k * 1.3
        L.poly([(x, cadera[1] + 1.6), (x + 1, cadera[1] + 1.6), (x + .5, cadera[1] + 2.6 + (k % 2) * .7)], C["ropa_lo"])
    # grietas con brasa en el pecho
    seg(L, (pecho[0] - .4, pecho[1] + 1.2), (pecho[0] + .6, pecho[1] + 2.6), .22, .15, C["brasa"])
    seg(L, (pecho[0] + .6, pecho[1] + 2.6), (pecho[0] - .2, pecho[1] + 3.6), .18, .1, C["brasa"])
    pierna(L, (cadera[0] + .4, cadera[1]), *pi_[0], (C["ceniza"], C["ceniza_lo"]), pie_col=C["ceniza"], ancho=.95)
    cab = punto(pecho, 180 - incl * .8, 1.9)
    L.circ(cab, 1.8, C["ceniza"]); L.elip((cab[0] - .5, cab[1] + .2), .9, 1.4, C["ceniza_lo"])
    L.circ((cab[0] + .9, cab[1] - .2), .45, "#1a1010"); L.circ((cab[0] + .9, cab[1] - .2), .2, C["brasa2"])
    L.poly([(cab[0] + .5, cab[1] + .8), (cab[0] + 1.6, cab[1] + .7), (cab[0] + 1.2, cab[1] + 1.4)], "#1a1010")   # boca abierta
    for k in range(3):   # ceniza que se desprende
        L.circ((cab[0] - 1.5 - k * .9, cab[1] - 1 - ((f * 2 + k * .3) % 1) * 3), .22, C["ceniza_hi"])
    brazo(L, hf, *braz[0], (C["ceniza"], C["ceniza"]), mano_col=C["ceniza_hi"], ancho=.85)


# ───────────────────────── monje congelado ─────────────────────────
def monje_helado(L, est, f):
    C = dict(hielo="#b8dcf0", hielo_hi="#e8f6ff", hielo_lo="#6a9ab8", tunica="#5a6a8a", tunica_lo="#3a4660", kasa="#a89060",
             kasa_lo="#7a6440", piel="#9ab0c0", ojo="#a8f0ff", baston="#4a3a2a", anillo="#c8c8d0")
    estatua = est == "oculto"
    if est in ("oculto", "base"):
        pi_, b = paso(0 if estatua else f, 0 if estatua else 10, 4); bob, incl, braz = (0 if estatua else b * .3), 8, (40, 40)
    elif est == "prepara":   # levanta el shakujō
        pi_ = ((20, -4), (-16, -6)); bob, incl, braz = 0, -8, (165, 175)
    else:   # ataque: lo clava en el piso
        pi_ = ((32, 4), (-26, -10)); bob, incl, braz = .9, 24, (90 - f * 30, 60 - f * 40)
    cadera = (0, -6.0 + bob); pecho = punto(cadera, 180 - incl, 4.4)
    hf, hd = (pecho[0] + .7, pecho[1] + .7), (pecho[0] - .8, pecho[1] + .6)
    pierna(L, (cadera[0] - .4, cadera[1]), *pi_[1], (C["tunica_lo"], C["tunica_lo"]), pie_col=C["hielo_lo"])
    brazo(L, hd, 30, 60, (C["tunica_lo"], C["tunica_lo"]), mano_col=C["piel"])
    torso(L, cadera, pecho, C["tunica"], C["tunica_lo"], 2.2, falda=2.4)
    # costra de hielo sobre la túnica
    L.poly([(cadera[0] - 2.4, cadera[1] + 2.2), (cadera[0] - 1.2, cadera[1] - 1.2), (cadera[0] + .2, cadera[1] + 2.4)], C["hielo"])
    L.poly([(pecho[0] + .4, pecho[1] + .6), (pecho[0] + 2, pecho[1] + .4), (pecho[0] + 1.6, pecho[1] + 2.6)], C["hielo_hi"])
    pierna(L, (cadera[0] + .4, cadera[1]), *pi_[0], (C["tunica"], C["tunica_lo"]), pie_col=C["hielo_lo"])
    cab = punto(pecho, 180 - incl * .5, 1.9)
    L.circ(cab, 1.6, C["piel"]); L.circ((cab[0] + .8, cab[1] + .1), .35, C["ojo"])
    # kasa (sombrero de paja) con carámbanos colgando
    L.poly([(cab[0] - 4.2, cab[1] - .6), (cab[0] + .2, cab[1] - 3.2), (cab[0] + 4.4, cab[1] - .6)], C["kasa"])
    L.poly([(cab[0] - 4.2, cab[1] - .6), (cab[0] + .2, cab[1] - 3.2), (cab[0] - .2, cab[1] - .6)], C["kasa_lo"])
    L.poly([(cab[0] - 3.6, cab[1] - 1.3), (cab[0] + .2, cab[1] - 3.2), (cab[0] + 3.8, cab[1] - 1.3)], C["hielo_hi"] if estatua else C["kasa"])
    for k in range(5):
        x = cab[0] - 3.6 + k * 1.8
        L.poly([(x - .3, cab[1] - .6), (x + .3, cab[1] - .6), (x, cab[1] + .6 + (k % 2) * .8)], C["hielo"])
    c, m = brazo(L, hf, *braz, (C["tunica"], C["tunica"]), mano_col=C["piel"])
    # shakujō: báculo con anillos en la punta
    ang = 180 if est in ("oculto", "base", "prepara") else 150 - f * 30
    r = math.radians(ang); d = (math.sin(r), math.cos(r))
    a, b = (m[0] - d[0] * 5, m[1] - d[1] * 5), (m[0] + d[0] * 7, m[1] + d[1] * 7)
    if est == "ataque":
        a = (m[0] + d[0] * 0, m[1]); b = (m[0] + 1.5, -0.2)
    seg(L, a if est != "ataque" else m, b, .4, .35, C["baston"])
    tope = b if est != "ataque" else m
    if est == "ataque":
        tope = (m[0] - (b[0] - m[0]) * .6, m[1] - 4)
        seg(L, m, tope, .4, .35, C["baston"])
    L.elip(tope, 1.1, 1.3, C["anillo"]); L.elip(tope, .6, .8, "#00000000")
    for k in (-1, 1):
        L.circ((tope[0] + k * 1.1, tope[1] + .8), .35, C["anillo"])
    if estatua:   # bloque de hielo que lo envuelve
        pts = [(-5, 0), (-5.5, -9), (-3, -15.5), (3.5, -16), (5.6, -10), (5.2, 0)]
        for i in range(len(pts) - 1):
            seg(L, pts[i], pts[i + 1], .35, .35, "#c8eaff")
        seg(L, (-4.4, -2), (-4.7, -9), .25, .25, "#ffffff"); seg(L, (-2.4, -14.6), (2.4, -15.1), .25, .25, "#ffffff")
        seg(L, (3.6, -3), (4.6, -8), .25, .25, "#e8f8ff")
    if est == "ataque" and f > .4:   # escarcha que salta
        for k in range(4):
            L.circ((b[0] + 1 + k * 1.3, -0.5 - (k % 2) * 1.2), .45, C["hielo_hi"])


# ───────────────────────── ahogado ─────────────────────────
def ahogado(L, est, f):
    C = dict(piel="#8aa8a0", piel_lo="#5a7a74", pelo="#121a1a", ropa="#3a4a4a", ropa_lo="#24302e", alga="#3a6a3a", agua="#7ac0d0", ojo="#e8f0d0")
    hund = {"oculto": 1.0, "hunde": f, "surge": 1 - f}.get(est, 0.0)
    if est == "base":
        pi_, b = paso(f, 8, 6); bob, incl, braz = b * .4, 4, ((100 + math.sin(f * TAU) * 8, 100), (90, 95))   # brazos estirados hacia vos
    elif est == "ataque":   # sale del piso con los brazos arriba
        pi_ = ((10, 0), (-10, 0)); bob, incl, braz = -f * 2, -10, ((160, 150), (150, 140))
    else:
        pi_ = ((10, 0), (-10, 0)); bob, incl, braz = 0, 4, ((160, 170), (150, 160))
    alto = 14 * (1 - hund)
    cadera = (0, -5.8 + bob + 14 * hund); pecho = punto(cadera, 180 - incl, 4.3)
    hf, hd = (pecho[0] + .7, pecho[1] + .7), (pecho[0] - .8, pecho[1] + .6)
    if hund < 1:
        pierna(L, (cadera[0] - .4, cadera[1]), *pi_[1], (C["ropa_lo"], C["piel_lo"]), pie_col=C["piel_lo"])
        brazo(L, hd, *braz[1], (C["piel_lo"], C["piel_lo"]), mano_col=C["piel_lo"], ancho=.85)
        torso(L, cadera, pecho, C["ropa"], C["ropa_lo"], 2.4, falda=1.5)
        L.elip(((cadera[0] + pecho[0]) / 2 + .6, (cadera[1] + pecho[1]) / 2 + .4), 1.6, 1.8, C["piel"])   # panza hinchada
        for k in range(3):   # algas colgando
            x = cadera[0] - 1.8 + k * 1.6
            seg(L, (x, cadera[1] + .5), (x + .4 * math.sin(f * TAU + k), cadera[1] + 3 + k % 2), .3, .15, C["alga"])
        pierna(L, (cadera[0] + .4, cadera[1]), *pi_[0], (C["ropa"], C["piel"]), pie_col=C["piel"])
        cab = punto(pecho, 180 - incl * .5, 2.0)
        L.circ(cab, 1.8, C["piel"])
        # pelo largo mojado que le tapa la cara
        L.poly([(cab[0] - 2, cab[1] - 1.4), (cab[0] + 1.8, cab[1] - 1.8), (cab[0] + 2.1, cab[1] + 2.6), (cab[0] + .8, cab[1] + 3.6),
                (cab[0] - .4, cab[1] + 2.2), (cab[0] - 2.2, cab[1] + 3.4)], C["pelo"])
        L.circ((cab[0] + 1.1, cab[1] + .2), .3, C["ojo"])
        for k in range(2):   # gotas
            L.circ((cab[0] + .4 + k * 1.2, cab[1] + 3.6 + ((f * 2 + k * .5) % 1) * 3), .25, C["agua"])
        brazo(L, hf, *braz[0], (C["piel"], C["piel"]), mano_col=C["piel"], ancho=.9)
    # el charco por donde entra y sale
    if est in ("oculto", "hunde", "surge", "ataque"):
        an = 3.5 + (1 - abs(hund - .5)) * 1.5
        L.elip((0, -.3), an, .8, C["agua"]); L.elip((0, -.4), an * .6, .45, "#c8f0f8")
        if est == "oculto":   # sólo el pelo flotando
            for k in range(4):
                seg(L, (-1.5 + k, -.6), (-1.8 + k + math.sin(f * TAU + k) * .6, -1.6), .25, .1, C["pelo"])


# ───────────────────────── monje sellador ─────────────────────────
def sellador(L, est, f):
    C = dict(tunica="#2a2a48", tunica_lo="#1a1a30", kesa="#c8a040", kesa_lo="#8a6a28", piel="#c8a888", ofuda="#f0e8d0", tinta="#b82a2a", cuentas="#6a2a2a")
    if est == "base":
        pi_, b = paso(f, 10, 4); bob, incl, braz = b * .25, 4, (70, 120)
    elif est == "prepara":   # reza: manos juntas, las cuentas giran
        pi_ = ((10, 0), (-10, 0)); bob, incl, braz = 0, 0, (100, 150)
    else:   # ataque: lanza los sellos en abanico
        pi_ = ((24, 0), (-18, -4)); bob, incl, braz = .3, 10, (110 - f * 30, 100 - f * 40)
    cadera = (0, -6.0 + bob); pecho = punto(cadera, 180 - incl, 4.5)
    hf, hd = (pecho[0] + .7, pecho[1] + .7), (pecho[0] - .8, pecho[1] + .6)
    pierna(L, (cadera[0] - .4, cadera[1]), *pi_[1], (C["tunica_lo"], C["tunica_lo"]), pie_col="#1a1418")
    brazo(L, hd, braz[0] - 10, braz[1] - 10, (C["tunica_lo"], C["tunica_lo"]), mano_col=C["piel"])
    torso(L, cadera, pecho, C["tunica"], C["tunica_lo"], 2.3, falda=3.0, mece=math.sin(f * TAU) * .3)
    L.poly([(pecho[0] - 2, pecho[1] + .4), (pecho[0] - .4, pecho[1] + .3), (cadera[0] + 2.4, cadera[1] + .6), (cadera[0] + 1, cadera[1] + 1.2)], C["kesa"])
    seg(L, (pecho[0] - 1.6, pecho[1] + .7), (cadera[0] + 1.6, cadera[1] + .8), .2, .2, C["kesa_lo"])
    # ofuda pegados en la túnica
    for k in range(2):
        x = cadera[0] - 1.6 + k * 1.4
        L.rect(x, cadera[1] + .6 + k * .4, .8, 2.2, C["ofuda"]); L.rect(x + .25, cadera[1] + 1 + k * .4, .3, 1.2, C["tinta"])
    pierna(L, (cadera[0] + .4, cadera[1]), *pi_[0], (C["tunica"], C["tunica_lo"]), pie_col="#1a1418")
    cab = punto(pecho, 180 - incl * .5, 1.8)
    L.circ(cab, 1.7, C["piel"])   # cabeza rapada
    L.circ((cab[0] - .3, cab[1] - .6), 1.4, mezcla(C["piel"], .12))
    seg(L, (cab[0] + .5, cab[1] - .1), (cab[0] + 1.3, cab[1] - .1), .18, .18, "#2a1a10")   # ojos cerrados
    L.rect(cab[0] + .5, cab[1] + .8, .9, .2, "#6a3a2a")
    c, m = brazo(L, hf, *braz, (C["tunica"], C["tunica"]), mano_col=C["piel"])
    if est == "prepara":   # el rosario girando alrededor de las manos
        for k in range(8):
            a = f * TAU + k * TAU / 8
            L.circ((m[0] + math.cos(a) * 1.8, m[1] + math.sin(a) * 1.1), .3, C["cuentas"])
        L.circ((m[0], m[1] - 2.2), .7 + .3 * math.sin(f * TAU * 2), "#fff0b0")
    else:   # el abanico de sellos en la mano
        for k in range(3):
            a = math.radians(-20 + k * 20 + (f * 40 if est == "ataque" else 0))
            q = (m[0] + math.sin(a) * 1.8, m[1] - math.cos(a) * 1.8)
            L.poly([(m[0] - .3, m[1]), (q[0] - .4, q[1]), (q[0] + .4, q[1]), (m[0] + .3, m[1])], C["ofuda"])
            L.circ(((m[0] + q[0]) / 2, (m[1] + q[1]) / 2), .2, C["tinta"])
        if est == "ataque" and f > .3:
            for k in range(3):
                x = m[0] + 2 + k * 2.2 + f * 2
                L.poly([(x, m[1] - 1.5 + k), (x + .8, m[1] - 1.5 + k), (x + .8, m[1] + .5 + k), (x, m[1] + .5 + k)], C["ofuda"])
                L.rect(x + .25, m[1] - 1 + k, .3, 1.1, C["tinta"])


# ───────────────────────── karasu-tengu ─────────────────────────
def karasu(L, est, f):
    C = dict(pluma="#1c1c28", pluma_hi="#34344a", pluma_lo="#0e0e16", ropa="#e8e4d8", ropa_lo="#b8b2a4", pico="#3a3a48", pico_hi="#5a5a6a",
             ojo="#ffd030", pompon="#c8382a", abanico="#2a3a2a", abanico_hi="#4a6a4a", garra="#c8a040")
    aleteo = math.sin(f * TAU)
    vuelo_incl = {"base": 6, "prepara": -12, "ataque": 20, "picada": 55}[est]
    cadera = (0, -8.0); pecho = punto(cadera, 180 - vuelo_incl, 4.2)
    hf, hd = (pecho[0] + .6, pecho[1] + .7), (pecho[0] - .8, pecho[1] + .6)
    # alas desde la espalda
    hombro = (pecho[0] - 1.2, pecho[1] + .8)
    abre = {"base": aleteo, "prepara": .8, "ataque": -.4, "picada": -1}[est]
    for capa, col, k in ((0, C["pluma_lo"], 1.0), (1, C["pluma"], .85)):
        a0 = math.radians(-100 + abre * 55 - capa * 10)
        punta = (hombro[0] + math.sin(a0) * 9 * k, hombro[1] - math.cos(a0) * 9 * k)
        codo = (hombro[0] + math.sin(a0 + .5) * 4.5, hombro[1] - math.cos(a0 + .5) * 4.5)
        L.poly([hombro, codo, punta, (punta[0] + 1.5, punta[1] + 2.5), (codo[0] + 1, codo[1] + 3.2), (hombro[0] + .8, hombro[1] + 2.4)], col)
        for j in range(4):   # remeras
            t = .35 + j * .2
            q = (codo[0] + (punta[0] - codo[0]) * t, codo[1] + (punta[1] - codo[1]) * t)
            seg(L, q, (q[0] + 1.2, q[1] + 2.6), .55, .2, C["pluma_hi"] if capa else C["pluma"])
    # piernas: garras colgando
    pierna(L, (cadera[0] - .3, cadera[1]), 30, -30, (C["ropa_lo"], C["pluma_lo"]), esc=.8, pie_col=C["garra"], ancho=.85)
    torso(L, cadera, pecho, C["ropa"], C["ropa_lo"], 2.0, falda=2.0)
    L.circ((pecho[0] + .3, pecho[1] + 1.6), .55, C["pompon"]); L.circ((pecho[0] + .3, pecho[1] + 2.9), .55, C["pompon"])   # pompones del yamabushi
    seg(L, (cadera[0] - 2, cadera[1] - .2), (cadera[0] + 2, cadera[1] - .2), .4, .4, C["pluma"])
    pierna(L, (cadera[0] + .3, cadera[1]), 50, -10, (C["ropa"], C["pluma"]), esc=.8, pie_col=C["garra"], ancho=.85)
    cab = punto(pecho, 180 - vuelo_incl * .6, 2.0)
    L.circ(cab, 1.8, C["pluma"]); L.elip((cab[0] - .5, cab[1] - .4), 1.3, 1.2, C["pluma_hi"])
    L.poly([(cab[0] + 1, cab[1] - .6), (cab[0] + 4.4, cab[1] + .8), (cab[0] + 1.2, cab[1] + 1.2)], C["pico"])
    seg(L, (cab[0] + 1.2, cab[1] + .2), (cab[0] + 3.6, cab[1] + .7), .15, .15, C["pico_hi"])
    L.circ((cab[0] + .8, cab[1] - .4), .38, C["ojo"])
    L.rect(cab[0] - .6, cab[1] - 2.4, 1.4, 1.0, "#0a0a10")   # tokin (gorrito)
    # brazo con el abanico de plumas (hauchiwa)
    braz = {"base": (60, 100), "prepara": (170, 170), "ataque": (95 - f * 40, 80 - f * 40), "picada": (130, 160)}[est]
    c, m = brazo(L, hf, *braz, (C["ropa"], C["ropa"]), mano_col=C["pluma_lo"], ancho=.85)
    a = math.radians(braz[1] + 10); d = (math.sin(a), math.cos(a)); n = (d[1], -d[0])
    base_ab = (m[0] + d[0] * 1.2, m[1] + d[1] * 1.2)
    for j in range(5):
        t = (j - 2) * .45
        q = (base_ab[0] + d[0] * 3.6 + n[0] * t * 2.2, base_ab[1] + d[1] * 3.6 + n[1] * t * 2.2)
        seg(L, base_ab, q, .35, .9, C["abanico_hi"] if j % 2 else C["abanico"])
    if est == "ataque":   # la ráfaga
        for k in range(3):
            x = m[0] + 3 + k * 2 + f * 3
            seg(L, (x, m[1] - 2 + k * 1.6), (x + 2.4, m[1] - 2.4 + k * 1.6), .3, .1, "#d8e0e8")


# ───────────────────────── oni herrero ─────────────────────────
def oni_herrero(L, est, f):
    C = dict(piel="#b83a2a", piel_hi="#d85a40", piel_lo="#7a2018", cuerno="#e8dcc0", pelo="#1a1210", tigre="#d8a030", tigre_lo="#1a1410",
             delantal="#5a3a22", delantal_lo="#3a2414", mango="#4a3020", hierro="#4a4a54", hierro_hi="#6a6a78", brasa="#ff8a30", ojo="#ffe060")
    if est == "base":
        pi_, b = paso(f, 12, 10); bob, incl, braz = b * .5, 14, ((40, 70), (20, 40))
    elif est == "prepara":   # el martillo sobre la cabeza, se infla
        pi_ = ((26, -4), (-24, -8)); bob, incl, braz = .3, -10 - f * 6, ((175, 185), (160, 175))
    else:   # golpe al yunque del piso
        pi_ = ((40, 6), (-34, -14)); bob, incl, braz = 1.2, 34, ((120 - f * 40, 110 - f * 50), (110 - f * 40, 100 - f * 50))
    cadera = (0, -6.6 + bob); pecho = punto(cadera, 180 - incl, 5.2)
    hf, hd = (pecho[0] + 1.1, pecho[1] + .9), (pecho[0] - 1.2, pecho[1] + .8)
    pierna(L, (cadera[0] - .7, cadera[1]), *pi_[1], (C["piel_lo"], C["piel_lo"]), esc=1.05, ancho=1.5, pie_col=C["piel_lo"])
    brazo(L, hd, *braz[1], (C["piel_lo"], C["piel_lo"]), esc=1.05, mano_col=C["piel_lo"], ancho=1.35)
    # torso enorme
    L.poly([(cadera[0] - 2.8, cadera[1] + .4), (pecho[0] - 3.4, pecho[1] + .6), (pecho[0] - 1, pecho[1] - .6), (pecho[0] + 3, pecho[1] + .2),
            (cadera[0] + 2.8, cadera[1] + .3)], C["piel"])
    L.elip((pecho[0] + .8, pecho[1] + 1.6), 1.4, 1, C["piel_hi"]); L.elip((pecho[0] - .8, pecho[1] + 1.8), 1.2, .9, C["piel_hi"])   # pectorales
    # delantal de cuero y taparrabos de tigre
    L.poly([(pecho[0] - 1.6, pecho[1] + 2.4), (pecho[0] + 2.4, pecho[1] + 2.2), (cadera[0] + 2.8, cadera[1] + 3.4), (cadera[0] - 1.8, cadera[1] + 3.6)], C["delantal"])
    L.poly([(pecho[0] - 1.6, pecho[1] + 2.4), (pecho[0] - .2, pecho[1] + 2.3), (cadera[0] - .4, cadera[1] + 3.6), (cadera[0] - 1.8, cadera[1] + 3.6)], C["delantal_lo"])
    L.poly([(cadera[0] - 3, cadera[1] - .2), (cadera[0] + 3, cadera[1] - .3), (cadera[0] + 2.6, cadera[1] + 1.6), (cadera[0] - 2.8, cadera[1] + 1.6)], C["tigre"])
    for k in range(3):
        seg(L, (cadera[0] - 2.2 + k * 2, cadera[1] - .2), (cadera[0] - 1.8 + k * 2, cadera[1] + 1.4), .3, .2, C["tigre_lo"])
    pierna(L, (cadera[0] + .7, cadera[1]), *pi_[0], (C["piel"], C["piel_lo"]), esc=1.05, ancho=1.5, pie_col=C["piel"])
    cab = punto(pecho, 180 - incl * .4, 2.0)
    L.circ(cab, 2.2, C["piel"])
    L.poly([(cab[0] - 2.6, cab[1] - .4), (cab[0] - 1, cab[1] - 2.6), (cab[0] + 1.6, cab[1] - 2.4), (cab[0] - .6, cab[1] - 1)], C["pelo"])   # melena
    L.poly([(cab[0] - 2.8, cab[1] + .2), (cab[0] - 4, cab[1] + 3), (cab[0] - 2, cab[1] + 1.4)], C["pelo"])
    L.poly([(cab[0] - .4, cab[1] - 1.9), (cab[0] + .1, cab[1] - 4.6), (cab[0] + .7, cab[1] - 1.8)], C["cuerno"])   # cuernos
    L.poly([(cab[0] + 1, cab[1] - 1.6), (cab[0] + 2.4, cab[1] - 3.8), (cab[0] + 1.8, cab[1] - 1.2)], C["cuerno"])
    L.circ((cab[0] + 1.1, cab[1] - .3), .45, C["ojo"]); seg(L, (cab[0] + .3, cab[1] - .9), (cab[0] + 1.8, cab[1] - .6), .25, .25, C["piel_lo"])   # ceño
    L.rect(cab[0] + .4, cab[1] + 1.0, 1.7, .45, "#2a0a08")
    L.poly([(cab[0] + .6, cab[1] + 1.0), (cab[0] + .9, cab[1] + .3), (cab[0] + 1.1, cab[1] + 1.0)], C["cuerno"])   # colmillo
    c, m = brazo(L, hf, *braz[0], (C["piel"], C["piel"]), esc=1.05, mano_col=C["piel_hi"], ancho=1.4)
    # martillo de forja
    ang = {"base": 150, "prepara": -160 - f * 10}.get(est, 120 - f * 100)
    r = math.radians(ang); d = (math.sin(r), math.cos(r)); n = (d[1], -d[0])
    cabeza = (m[0] + d[0] * 6.5, m[1] + d[1] * 6.5)
    seg(L, (m[0] - d[0] * 1.5, m[1] - d[1] * 1.5), cabeza, .55, .5, C["mango"])
    L.poly([(cabeza[0] - n[0] * 2.6 - d[0] * 1.3, cabeza[1] - n[1] * 2.6 - d[1] * 1.3), (cabeza[0] + n[0] * 2.2 - d[0] * 1.3, cabeza[1] + n[1] * 2.2 - d[1] * 1.3),
            (cabeza[0] + n[0] * 2.2 + d[0] * 1.5, cabeza[1] + n[1] * 2.2 + d[1] * 1.5), (cabeza[0] - n[0] * 2.6 + d[0] * 1.5, cabeza[1] - n[1] * 2.6 + d[1] * 1.5)], C["hierro"])
    seg(L, (cabeza[0] - n[0] * 2.4 - d[0] * 1, cabeza[1] - n[1] * 2.4 - d[1] * 1), (cabeza[0] + n[0] * 2 - d[0] * 1, cabeza[1] + n[1] * 2 - d[1] * 1), .3, .3, C["hierro_hi"])
    L.circ((cabeza[0] + n[0] * 2.4, cabeza[1] + n[1] * 2.4), .6, C["brasa"])   # la cara del martillo, al rojo
    if est == "ataque" and f > .4:   # chispas del golpe
        for k in range(6):
            a = math.radians(-70 + k * 28)
            L.circ((cabeza[0] + math.sin(a) * (2 + f * 3), min(-.3, cabeza[1] - math.cos(a) * (1.5 + f * 3))), .35, C["brasa"] if k % 2 else "#ffe0a0")


# ───────────────────────── sombra y eco: el discípulo ─────────────────────────
def discipulo(L, est, f, C):
    if est == "base":
        pi_, b = paso(f, 18, 6); bob, incl, braz, kat = b * .3, 8, (40, 70), 150
    elif est == "prepara":
        pi_ = ((26, 0), (-22, -8)); bob, incl, braz, kat = .5, -4, (150, 170), -140
    else:
        pi_ = ((36, 6), (-30, -10)); bob, incl, braz, kat = .8, 18, (100 - f * 30, 90 - f * 30), 110 - f * 70
    cadera = (0, -6.0 + bob); pecho = punto(cadera, 180 - incl, 4.4)
    hf, hd = (pecho[0] + .7, pecho[1] + .7), (pecho[0] - .8, pecho[1] + .6)
    pierna(L, (cadera[0] - .4, cadera[1]), *pi_[1], (C["lo"], C["lo"]), pie_col=C["lo"], ancho=1.0)
    brazo(L, hd, braz[0] - 20, braz[1] - 20, (C["lo"], C["lo"]), mano_col=C["lo"])
    torso(L, cadera, pecho, C["cuerpo"], C["lo"], 2.0, falda=2.0)
    seg(L, (cadera[0] - 2, cadera[1] - .2), (cadera[0] + 2, cadera[1] - .2), .45, .45, C["obi"])
    pierna(L, (cadera[0] + .4, cadera[1]), *pi_[0], (C["cuerpo"], C["lo"]), pie_col=C["lo"], ancho=1.0)
    cab = punto(pecho, 180 - incl * .5, 1.9)
    L.circ(cab, 1.7, C["cuerpo"])
    L.poly([(cab[0] - 4, cab[1] - .3), (cab[0] + .2, cab[1] - 2.8), (cab[0] + 4.2, cab[1] - .3)], C["sombrero"])   # sugegasa
    L.circ((cab[0] + .9, cab[1] + .1), .35, C["ojo"]); L.circ((cab[0] - .2, cab[1] + .1), .28, C["ojo"])
    # bufanda que flamea
    for k in range(3):
        seg(L, (cab[0] - 1 - k * 1.4, cab[1] + 1.4 + math.sin(f * TAU + k) * .5), (cab[0] - 2.4 - k * 1.4, cab[1] + 1.5 + math.sin(f * TAU + k + 1) * .5), .5 - k * .1, .4 - k * .1, C["bufanda"])
    c, m = brazo(L, hf, *braz, (C["cuerpo"], C["cuerpo"]), mano_col=C["lo"])
    r = math.radians(kat); d = (math.sin(r), math.cos(r))
    seg(L, (m[0] - d[0] * 2, m[1] - d[1] * 2), m, .7, .7, C["lo"])
    seg(L, m, (m[0] + d[0] * 9, m[1] + d[1] * 9), .55, .25, C["hoja"])
    if C.get("estela") and est == "ataque":
        for k in range(4):
            a = math.radians(kat + 20 + k * 15)
            L.circ((m[0] + math.sin(a) * 8, m[1] + math.cos(a) * 8), .5 - k * .1, C["estela"])
    for k in range(4):   # jirones que se desprenden
        L.circ((cadera[0] - 2 - k * .8, cadera[1] - 2 - ((f + k * .25) % 1) * 6), .3, C["humo"])


SOMBRA = dict(cuerpo="#16121e", lo="#0a080e", obi="#3a2a4a", sombrero="#1e1a28", ojo="#f0f0ff", bufanda="#2a1e36", hoja="#8a7aa8", humo="#2a2238")
ECO = dict(cuerpo="#5a7aa0", lo="#3a5478", obi="#a8d0f0", sombrero="#7a9ac0", ojo="#ffffff", bufanda="#a8d8ff", hoja="#e8f8ff", humo="#a8d0f0", estela="#c8ecff")

CRIATURAS = {
    "farolero": (farolero, (30, 26), {"base": 6, "toca": 4, "huye": 6}),
    "aldeano": (aldeano, (26, 22), {"oculto": 4, "surge": 3, "base": 6, "prepara": 2, "ataque": 2, "caido": 4}),
    "monje-helado": (monje_helado, (30, 26), {"oculto": 1, "base": 6, "prepara": 2, "ataque": 3}),
    "ahogado": (ahogado, (24, 24), {"oculto": 4, "base": 6, "hunde": 3, "surge": 3, "ataque": 3}),
    "sellador": (sellador, (28, 24), {"base": 6, "prepara": 4, "ataque": 3}),
    "karasu": (karasu, (34, 30), {"base": 6, "prepara": 2, "ataque": 3, "picada": 2}),
    "oni-herrero": (oni_herrero, (34, 32), {"base": 6, "prepara": 2, "ataque": 3}),
    "sombra": (lambda L, e, f: discipulo(L, e, f, SOMBRA), (28, 24), {"base": 6, "prepara": 2, "ataque": 3}),
    "eco": (lambda L, e, f: discipulo(L, e, f, ECO), (28, 24), {"base": 6, "prepara": 2, "ataque": 3}),
}
CICLO = {"base", "toca", "huye", "oculto", "caido", "prepara"}


def main(nombres):
    for nombre in nombres or CRIATURAS:
        fn, (w, h), cuadros = CRIATURAS[nombre]
        import shutil
        shutil.rmtree(RAIZ / "src" / "sprites" / f"b-{nombre}", ignore_errors=True)   # fuera los estados viejos
        for est, n in cuadros.items():
            d = RAIZ / "src" / "sprites" / f"b-{nombre}" / est
            d.mkdir(parents=True, exist_ok=True)
            for old in d.glob("frame_*.png"):
                old.unlink()
            for i in range(n):
                L = Lienzo(w, h)
                fn(L, est, i / n if est in CICLO else i / max(1, n - 1))
                im = L.bajar()
                if nombre == "eco":   # el eco es translúcido
                    a = im.getchannel("A").point(lambda v: int(v * .72)); im.putalpha(a)
                im.save(d / f"frame_{i}.png")
        print(nombre, ", ".join(f"{e}×{n}" for e, n in cuadros.items()))


if __name__ == "__main__":
    main(sys.argv[1:])
