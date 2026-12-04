"""Fieras y criaturas del monte con anatomía: patas de tres huesos, manos y pies, cuerpos con volumen.
mono saru, tanuki bromista, komainu de piedra, yeti de los picos, gólem de escoria, salamandra, kodama.
Uso: python3 finas/fieras.py [nombre...] → src/sprites/b-<nombre>
"""
from __future__ import annotations

import math
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from bestias_puppet import RAIZ, TAU, Lienzo, mezcla  # noqa: E402
from esqueleto import brazo, pierna, punto, seg  # noqa: E402


def hueso(p0, angs, largos):
    pts = [p0]
    for a, l in zip(angs, largos):
        r = math.radians(a)
        pts.append((pts[-1][0] + math.sin(r) * l, pts[-1][1] + math.cos(r) * l))
    return pts


def pata4(L, base, angs, largos, anchos, col, pie_col, garras=None):
    p = hueso(base, angs, largos)
    anchos = list(anchos) + [anchos[-1] * .9] * (len(p) - len(anchos))
    for i in range(len(p) - 1):
        seg(L, p[i], p[i + 1], anchos[i], anchos[i + 1], col)
    L.elip((p[-1][0] + .5, p[-1][1] - .15), anchos[-1] * 1.25, anchos[-1] * .6, pie_col)
    if garras:
        for k in range(3):
            L.circ((p[-1][0] + 1 + k * .1, p[-1][1] - .4 + k * .3), .18, garras)
    return p


def galope(f, est, salto=None):
    s = math.sin(f * TAU)
    if est in ("base", "rueda_no"):
        d = (8 + 30 * s, -4 + 26 * max(0, s), 20 + 40 * max(0, -s))
        t = (20 * s - 10, -50 + 26 * max(0, -s), 30 - 30 * max(0, s))
    elif est == "prepara":
        d, t = (-20, 20, -10), (-40, -75, 40)
    else:   # aire / ataque: estirado
        d, t = (70, 80, 60), (-70, -40, -80)
    return d, t


# ───────────────────────── mono saru ─────────────────────────
def saru(L, est, f):
    C = dict(pelo="#8a5a3a", pelo_lo="#5a3a24", pelo_hi="#aa7a50", cara="#e88a7a", cara_lo="#c86a5a", ojo="#1a1010", piedra="#8a8a90")
    ph = f * TAU
    if est == "base":   # en cuatro patas, saltitos
        s = math.sin(ph); cad = (-1.2, -4.6 + abs(s) * .6); pecho = (1.6, -5.4 + abs(s) * .6)
        pd = (s * 30 + 10, -10), (-s * 30 + 10, -10); bd = (20 + s * 30, 10), (20 - s * 30, 10); inc = 0
    elif est == "prepara":   # parado, brazo atrás con la piedra
        cad = (0, -5.2); pecho = (.4, -9.0); pd = (20, -6), (-14, -6); bd = (170, 200), (40, 70); inc = -8
    elif est == "ataque":   # tira / cachetada
        cad = (0, -5.0); pecho = (1.2, -8.6); pd = (30, 0), (-20, -10); bd = (95 - f * 20, 90), (60, 80); inc = 12
    else:   # aire: hecho bolita, brazos y piernas abiertas
        cad = (-.4, -6.5); pecho = (1, -8.5); pd = (60, -40), (-30, -50); bd = (140, 120), (-40, -20); inc = 0
    # cola larga enroscada
    cola = [cad]
    for k in range(6):
        a = math.radians(200 + k * 30 + math.sin(ph + k * .5) * 15)
        cola.append((cola[-1][0] + math.cos(a) * 1.1, cola[-1][1] - math.sin(a) * 1.1 - .3))
    for i in range(6):
        seg(L, cola[i], cola[i + 1], .5, .4, C["pelo_lo"])
    pierna(L, (cad[0] - .3, cad[1]), *pd[1], (C["pelo_lo"], C["pelo_lo"]), esc=.65, ancho=1.2, pie_col=C["cara_lo"])
    brazo(L, (pecho[0] - .6, pecho[1] + .5), *bd[1], (C["pelo_lo"], C["pelo_lo"]), esc=.75, mano_col=C["cara_lo"], ancho=1.0)
    L.poly([(cad[0] - 1.8, cad[1] + .4), (pecho[0] - 1.8, pecho[1] - .2), (pecho[0] + 1.6, pecho[1] - .4), (cad[0] + 1.6, cad[1] + .6)], C["pelo"])
    L.elip(((cad[0] + pecho[0]) / 2 + .6, (cad[1] + pecho[1]) / 2 + .3), 1.0, 1.6, C["pelo_hi"])
    pierna(L, (cad[0] + .3, cad[1]), *pd[0], (C["pelo"], C["pelo"]), esc=.65, ancho=1.25, pie_col=C["cara"])
    cab = punto(pecho, 180 - inc, 1.6) if est != "base" else (pecho[0] + 1.6, pecho[1] - 1.2)
    L.circ(cab, 1.9, C["pelo"]); L.elip((cab[0] + .7, cab[1] + .2), 1.3, 1.3, C["cara"])   # cara roja de macaco
    L.circ((cab[0] + .5, cab[1] - .3), .25, C["ojo"]); L.circ((cab[0] + 1.4, cab[1] - .3), .25, C["ojo"])
    L.circ((cab[0] - 1.5, cab[1] - .2), .5, C["cara_lo"])   # oreja
    if est == "ataque":
        L.rect(cab[0] + .6, cab[1] + .7, 1, .4, "#3a1010")
    c, m = brazo(L, (pecho[0] + .6, pecho[1] + .5), *bd[0], (C["pelo"], C["pelo"]), esc=.75, mano_col=C["cara"], ancho=1.0)
    if est == "prepara":
        L.circ((m[0], m[1] - .4), .8, C["piedra"])


# ───────────────────────── tanuki ─────────────────────────
def tanuki(L, est, f):
    C = dict(pelo="#8a6a4a", pelo_lo="#5a4430", panza="#d8c8a8", antifaz="#2a2018", ojo="#ffe8a0", hoja="#5a9a3a", cola="#6a4a30", anillo="#3a2818",
             tetera="#5a5a62", tetera_hi="#7a7a84")
    ph = f * TAU
    if est == "oculto":   # disfrazado de tetera de hierro, con la cola que asoma
        L.elip((0, -3.2), 4.4, 3.2, C["tetera"]); L.elip((-1, -4.2), 2.2, 1.4, C["tetera_hi"])
        L.rect(-1.2, -7.2, 2.4, 1.0, C["tetera"]); L.circ((0, -7.6), .5, C["tetera_hi"])
        seg(L, (3.6, -4), (6, -5.4), .7, .5, C["tetera"])
        seg(L, (-4, -2), (-5.6, -2.6 + math.sin(ph) * .5), .9, .7, C["cola"]); L.circ((-5.8, -2.6 + math.sin(ph) * .5), .4, C["anillo"])
        return
    if est == "rueda":   # hecho bola rodando
        a = ph
        L.circ((0, -4), 4, C["pelo"]); L.circ((0, -4), 2.8, C["panza"])
        for k in range(4):
            b = a + k * TAU / 4
            seg(L, (math.cos(b) * 1.5, -4 + math.sin(b) * 1.5), (math.cos(b) * 3.8, -4 + math.sin(b) * 3.8), .5, .5, C["pelo_lo"])
        L.circ((math.cos(a) * 2.4, -4 + math.sin(a) * 2.4), .8, C["antifaz"])
        return
    mareo = est == "aturdido"
    if est in ("base", "aturdido"):
        s = math.sin(ph); cad = (-1.2, -4.0 + abs(s) * .3); pecho = (1.2, -6.6 + abs(s) * .3)
        pd = (s * 20 + 10, -10), (-s * 20 + 10, -10); bd = (40 + s * 20, 60), (30 - s * 20, 50)
    else:   # prepara: se golpea la panza, parado
        cad = (0, -4.0); pecho = (.2, -8.0); pd = (20, -10), (-15, -10)
        golpe = math.sin(ph * 2) > 0; bd = ((110, 170) if golpe else (60, 150)), ((80, 160) if golpe else (40, 140))
    # cola gorda con anillos
    cola0 = (cad[0] - 1.6, cad[1] + .2)
    for k in range(4):
        a = (cola0[0] - k * 1.1, cola0[1] - k * .5 + math.sin(ph + k) * .2)
        L.circ(a, 1.3 - k * .1, C["cola"] if k % 2 == 0 else C["anillo"])
    pierna(L, (cad[0] - .4, cad[1]), *pd[1], (C["pelo_lo"], C["antifaz"]), esc=.55, ancho=1.5, pie_col=C["antifaz"])
    brazo(L, (pecho[0] - .5, pecho[1] + .8), *bd[1], (C["antifaz"], C["antifaz"]), esc=.6, mano_col=C["antifaz"], ancho=1.2)
    L.elip(((cad[0] + pecho[0]) / 2, (cad[1] + pecho[1]) / 2), 2.8, 3.0, C["pelo"])   # barriga redonda
    L.elip(((cad[0] + pecho[0]) / 2 + .8, (cad[1] + pecho[1]) / 2 + .4), 1.8, 2.2, C["panza"])
    pierna(L, (cad[0] + .4, cad[1]), *pd[0], (C["pelo"], C["antifaz"]), esc=.55, ancho=1.5, pie_col=C["antifaz"])
    cab = (pecho[0] + .8, pecho[1] - 1.6)
    L.circ(cab, 2.0, C["pelo"])
    L.poly([(cab[0] - 1.4, cab[1] - 1.4), (cab[0] - 1.8, cab[1] - 2.8), (cab[0] - .6, cab[1] - 1.8)], C["pelo_lo"])   # orejas
    L.poly([(cab[0] + .4, cab[1] - 1.8), (cab[0] + .8, cab[1] - 3), (cab[0] + 1.3, cab[1] - 1.6)], C["pelo_lo"])
    L.elip((cab[0] + .8, cab[1] - .1), 1.5, .8, C["antifaz"])   # antifaz
    if mareo:
        for k in range(2):
            L.circ((cab[0] + .3 + k * 1.1, cab[1] - .1), .28, "#ffffff"); seg(L, (cab[0] + .1 + k * 1.1, cab[1] - .3), (cab[0] + .5 + k * 1.1, cab[1] + .1), .1, .1, C["antifaz"])
        for k in range(3):
            a = ph + k * TAU / 3
            L.circ((cab[0] + math.cos(a) * 2.2, cab[1] - 2.6 + math.sin(a) * .6), .35, "#ffe060")
    else:
        L.circ((cab[0] + .4, cab[1] - .1), .3, C["ojo"]); L.circ((cab[0] + 1.4, cab[1] - .1), .3, C["ojo"])
    L.circ((cab[0] + 2, cab[1] + .5), .45, C["antifaz"])   # hocico
    L.poly([(cab[0] - .8, cab[1] - 2), (cab[0] + .2, cab[1] - 3.6), (cab[0] + 1, cab[1] - 2.2)], C["hoja"])   # la hoja en la cabeza
    brazo(L, (pecho[0] + .5, pecho[1] + .8), *bd[0], (C["antifaz"], C["antifaz"]), esc=.6, mano_col=C["antifaz"], ancho=1.2)


# ───────────────────────── komainu ─────────────────────────
def komainu(L, est, f):
    C = dict(piedra="#8a8a84", piedra_lo="#5e5e58", piedra_hi="#aeaea6", melena="#6a6a62", rizo="#4e4e48", ojo="#ffd060", boca="#3a1a14", musgo="#5a7a3a")
    ph = f * TAU
    d, t = galope(f, "base" if est in ("base",) else est)
    if est == "aterriza":
        d, t = (-30, 40, -10), (-30, -90, 50)
    cuerpo_y = -6.4 + (1.2 if est in ("prepara", "aterriza") else 0) + (abs(math.sin(ph)) * .4 if est == "base" else 0)
    hombro, cadera = (2.8, cuerpo_y), (-3.0, cuerpo_y + .2)
    # cola de piedra en llamas (rizos)
    for k in range(3):
        a = math.radians(140 + k * 25 + math.sin(ph + k) * 8)
        q = (cadera[0] - 1 + math.cos(a) * 2.6, cadera[1] - 1.4 - math.sin(a) * 2.6)
        L.circ(q, 1.1 - k * .2, C["melena"]); L.circ((q[0] - .3, q[1] - .3), .45, C["rizo"])
    pata4(L, (cadera[0] - .4, cadera[1]), (t[0] - 10, t[1], t[2]), (2.4, 2.4, 1.6), (1.8, 1.1, .9), C["piedra_lo"], C["piedra_lo"])
    pata4(L, (hombro[0] - .4, hombro[1]), (d[0] - 10, d[1], d[2]), (2.4, 2.3, 1.1), (1.6, 1.1, .9), C["piedra_lo"], C["piedra_lo"])
    L.elip(((hombro[0] + cadera[0]) / 2, cuerpo_y - .3), 4.6, 2.6, C["piedra"])
    L.elip(((hombro[0] + cadera[0]) / 2 - .6, cuerpo_y - 1.4), 3, 1, C["piedra_hi"])
    L.circ((cadera[0] + .4, cuerpo_y + .6), .6, C["musgo"])
    pata4(L, (cadera[0] + .4, cadera[1]), t, (2.4, 2.4, 1.6), (1.9, 1.2, 1.0), C["piedra"], C["piedra_lo"], garras="#4a4a44")
    pata4(L, (hombro[0] + .4, hombro[1]), d, (2.4, 2.3, 1.1), (1.7, 1.2, 1.0), C["piedra"], C["piedra_lo"], garras="#4a4a44")
    # cabeza con melena rizada
    cab = (hombro[0] + 1.8, cuerpo_y - 3.2 + (.8 if est == "prepara" else 0))
    for k in range(6):
        a = k * TAU / 6 + .3
        L.circ((cab[0] - .6 + math.cos(a) * 2.2, cab[1] + math.sin(a) * 2.2), 1.0, C["melena"])
        L.circ((cab[0] - .6 + math.cos(a) * 2.4, cab[1] + math.sin(a) * 2.4), .4, C["rizo"])
    L.circ(cab, 2.0, C["piedra"])
    boca = 1.0 if est in ("ataque", "aterriza") else .3
    L.poly([(cab[0] + .6, cab[1] + .5), (cab[0] + 2.8, cab[1] + .2), (cab[0] + 2.8, cab[1] + .6 + boca * 1.4), (cab[0] + .6, cab[1] + 1 + boca)], C["boca"])
    L.rect(cab[0] + 1.4, cab[1] + .3, .3, .5, "#e8e4d8"); L.rect(cab[0] + 2.2, cab[1] + .3, .3, .5, "#e8e4d8")
    L.circ((cab[0] + .8, cab[1] - .7), .45, C["ojo"]); seg(L, (cab[0] + .2, cab[1] - 1.3), (cab[0] + 1.5, cab[1] - 1.1), .3, .25, C["piedra_lo"])
    if est == "aterriza":   # grietas y esquirlas
        for k in range(5):
            x = -6 + k * 3
            seg(L, (x, -.2), (x + 1, -.2 - (k % 2) * .4), .3, .2, C["piedra_lo"])
            L.circ((x + .5, -1.5 - (k % 3) * .8), .35, C["piedra_hi"])


# ───────────────────────── yeti ─────────────────────────
def yeti(L, est, f):
    C = dict(pelo="#e8eef4", pelo_lo="#b8c4d0", pelo_sh="#8a98a8", piel="#5a6a7a", ojo="#3ad8ff", boca="#2a1a28", nieve="#ffffff")
    ph = f * TAU
    if est == "base":
        s = math.sin(ph); pi_ = ((14 * s + 8, 14 * s - 6), (-14 * s + 8, -14 * s - 6)); bob, incl = abs(math.cos(ph)) * .5, 16
        braz = ((30 + s * 20, 50), (30 - s * 20, 50))
    elif est == "prepara":   # brazos abiertos arriba (para aplaudir) o la bola sobre la cabeza
        pi_ = ((24, -4), (-22, -8)); bob, incl = .3, -8; braz = ((170, 160), (160, 150))
    elif est == "ataque":   # aplauso: los dos brazos se juntan adelante
        pi_ = ((30, 4), (-26, -10)); bob, incl = 1, 24 + f * 6; braz = ((100 - f * 10, 90), (95 - f * 10, 85))
    else:   # tira: la bola sale
        pi_ = ((30, 4), (-26, -10)); bob, incl = .8, 20; braz = ((80 - f * 30, 60), (60, 40))
    cadera = (0, -8.0 + bob); pecho = punto(cadera, 180 - incl, 5.6)
    hf, hd = (pecho[0] + 1.6, pecho[1] + 1.0), (pecho[0] - 1.6, pecho[1] + .9)
    pierna(L, (cadera[0] - .8, cadera[1]), *pi_[1], (C["pelo_lo"], C["pelo_sh"]), esc=1.0, ancho=2.0, pie_col=C["piel"])
    brazo(L, hd, *braz[1], (C["pelo_lo"], C["pelo_sh"]), esc=1.2, mano_col=C["piel"], ancho=1.9)
    # torso: pelaje en mechones
    L.poly([(cadera[0] - 3.2, cadera[1] + .8), (pecho[0] - 3.6, pecho[1] + .4), (pecho[0] - 1, pecho[1] - 1.2), (pecho[0] + 3.2, pecho[1] + .2), (cadera[0] + 3, cadera[1] + .8)], C["pelo"])
    for k in range(6):
        x = cadera[0] - 3 + k * 1.2
        L.poly([(x, cadera[1] + .4), (x + 1.1, cadera[1] + .4), (x + .5, cadera[1] + 1.8 + (k % 2) * .6)], C["pelo_lo"])
    L.elip((pecho[0] + .6, pecho[1] + 2.4), 1.6, 2.0, C["pelo_lo"])
    pierna(L, (cadera[0] + .8, cadera[1]), *pi_[0], (C["pelo"], C["pelo_lo"]), esc=1.0, ancho=2.1, pie_col=C["piel"])
    cab = punto(pecho, 180 - incl * .3, 1.2)
    cab = (cab[0] + 1.0, cab[1] + .4)
    L.circ(cab, 2.2, C["pelo"]); L.elip((cab[0] + 1, cab[1] + .4), 1.4, 1.3, C["piel"])
    L.circ((cab[0] + 1.2, cab[1] - .2), .35, C["ojo"]); L.circ((cab[0] + .3, cab[1] - .2), .3, C["ojo"])
    boca = 1.0 if est in ("prepara", "ataque") else .3
    L.rect(cab[0] + .5, cab[1] + .8, 1.4, .4 + boca * .5, C["boca"])
    L.rect(cab[0] + .6, cab[1] + .8, .3, .35, C["nieve"]); L.rect(cab[0] + 1.5, cab[1] + .8, .3, .35, C["nieve"])
    c, m = brazo(L, hf, *braz[0], (C["pelo"], C["pelo_lo"]), esc=1.2, mano_col=C["piel"], ancho=2.0)
    if est == "tira" and f < .5:
        L.circ((m[0] + 1, m[1] - 1), 2.2, C["nieve"])
    if est == "ataque" and f > .4:   # el golpe de las palmas: nieve que salta
        for k in range(5):
            L.circ((m[0] + 1.5 + k * .8, m[1] - 2 + (k % 3) * 1.3), .5, C["nieve"])


# ───────────────────────── gólem de escoria ─────────────────────────
def golem(L, est, f):
    C = dict(roca="#3a3430", roca_lo="#24201e", roca_hi="#5a524c", magma="#ff7a30", magma2="#ffc060", ojo="#ffdd70")
    ph = f * TAU
    if est == "base":
        s = math.sin(ph); pi_ = ((12 * s + 4, 12 * s - 4), (-12 * s + 4, -12 * s - 4)); bob, incl = abs(math.cos(ph)) * .5, 6
        braz = ((20 + s * 15, 10), (20 - s * 15, 10))
    elif est == "prepara":   # levanta los dos puños
        pi_ = ((20, -4), (-18, -6)); bob, incl = .3, -10; braz = ((170, 175), (165, 170))
    else:   # golpe al piso
        pi_ = ((34, 6), (-30, -10)); bob, incl = 1.6, 34; braz = ((120 - f * 30, 110 - f * 40), (115 - f * 30, 105 - f * 40))
    cadera = (0, -8.4 + bob); pecho = punto(cadera, 180 - incl, 5.4)
    hf, hd = (pecho[0] + 2.2, pecho[1] + 1.2), (pecho[0] - 2, pecho[1] + 1.0)

    def bloque_pierna(cad, a, col):
        p = hueso(cad, (a[0], a[0] + a[1] * .3), (4.0, 4.4))
        seg(L, p[0], p[1], 2.2, 1.8, col); L.circ(p[1], 1.3, mezcla(col, .15)); seg(L, p[1], p[2], 1.8, 2.0, col)
        L.rect(p[2][0] - 1.8, -1.4, 3.8, 1.4, col)
        L.circ((p[1][0] + .4, p[1][1]), .35, C["magma"])

    def bloque_brazo(h, a, col):
        p = hueso(h, (a[0], a[1]), (3.6, 3.6))
        seg(L, p[0], p[1], 1.9, 1.6, col); L.circ(p[1], 1.2, mezcla(col, .15)); seg(L, p[1], p[2], 1.6, 2.0, col)
        L.elip(p[2], 1.9, 1.7, col)   # puño de roca
        L.circ((p[2][0] + .5, p[2][1] - .3), .4, C["magma"])
        return p[2]

    bloque_pierna((cadera[0] - 1, cadera[1]), pi_[1], C["roca_lo"])
    bloque_brazo(hd, braz[1], C["roca_lo"])
    # torso de bloques con grietas de magma
    L.poly([(cadera[0] - 3.4, cadera[1] + .6), (pecho[0] - 4.2, pecho[1] + .4), (pecho[0] - 1.4, pecho[1] - 1.4), (pecho[0] + 3.8, pecho[1] - .2), (cadera[0] + 3.2, cadera[1] + .4)], C["roca"])
    L.poly([(pecho[0] - 3.4, pecho[1] + .3), (pecho[0] - 1.2, pecho[1] - 1), (pecho[0] + .4, pecho[1] + 1.6), (pecho[0] - 2.6, pecho[1] + 2)], C["roca_hi"])
    for (a, b) in (((pecho[0] + .4, pecho[1] + 1.6), (pecho[0] + 1.6, pecho[1] + 3.6)), ((pecho[0] + 1.6, pecho[1] + 3.6), (cadera[0] + .6, cadera[1] - .4)),
                   ((pecho[0] + 1.6, pecho[1] + 3.6), (pecho[0] + 3, pecho[1] + 4.2))):
        seg(L, a, b, .45, .3, C["magma"]); seg(L, a, b, .18, .12, C["magma2"])
    bloque_pierna((cadera[0] + 1, cadera[1]), pi_[0], C["roca"])
    cab = (pecho[0] + 1.2, pecho[1] - 1.4)
    L.poly([(cab[0] - 1.6, cab[1] + 1), (cab[0] - 1.4, cab[1] - 1.4), (cab[0] + 1.8, cab[1] - 1.6), (cab[0] + 2, cab[1] + 1)], C["roca"])
    L.rect(cab[0] - .2, cab[1] - .6, 1.8, .6, C["ojo"])
    bloque_brazo(hf, braz[0], C["roca"])
    if est == "ataque" and f > .4:
        for k in range(5):
            L.circ((6 + k * 1.2, -.6 - (k % 2) * 1.2), .45, C["magma"] if k % 2 else C["roca_hi"])


# ───────────────────────── salamandra ─────────────────────────
def salamandra(L, est, f):
    C = dict(piel="#d8582a", piel_lo="#9a3a1a", panza="#ffb050", mancha="#3a1a10", ojo="#ffe878", fuego="#ffd060", fuego2="#ff8030")
    ph = f * TAU
    y = -2.6
    # columna ondulante: la marcha de las lagartijas dobla el cuerpo en S
    onda = 1.0 if est == "base" else .3
    pts = [(5 - i * 1.3, y - math.sin(ph - i * .6) * .5 * onda) for i in range(10)]
    hombro, cadera = pts[1], pts[4]
    # patas en diagonal (de costado: codo afuera, mano adelante)
    for (base, fase, col, delante) in ((hombro, ph, C["piel_lo"], True), (cadera, ph + math.pi, C["piel_lo"], False),
                                      (hombro, ph + math.pi, C["piel"], True), (cadera, ph, C["piel"], False)):
        s = math.sin(fase) * onda
        codo = (base[0] + (.6 if delante else -.6) + s * .8, base[1] - 1.2)
        pie = (base[0] + (1.4 if delante else -1.2) + s * 1.6, -.2 - max(0, math.cos(fase)) * .5 * onda)
        seg(L, base, codo, .55, .45, col); seg(L, codo, pie, .45, .3, col)
        for k in range(3):
            seg(L, pie, (pie[0] + .5 + k * .2, pie[1] + (k - 1) * .25), .15, .1, col)
    # cuerpo y cola que se afina
    for i in range(len(pts) - 1):
        w = 1.3 if i < 5 else 1.3 - (i - 4) * .22
        seg(L, pts[i], pts[i + 1], w, max(.2, w - .2), C["piel"])
    for i in range(1, 7, 2):
        L.circ((pts[i][0], pts[i][1] - .5), .45, C["mancha"])
    for i in range(0, 6):
        L.circ((pts[i][0], pts[i][1] + .6), .4, C["panza"])
    cab = (pts[0][0] + 1.4, pts[0][1] - .2 - (.6 if est == "prepara" else 0))
    L.elip(cab, 1.8, 1.1, C["piel"]); L.circ((cab[0] + .3, cab[1] - .6), .35, C["ojo"])
    if est in ("prepara", "ataque"):
        L.poly([(cab[0] + 1.2, cab[1] + .1), (cab[0] + 2.2, cab[1] - .2), (cab[0] + 2.2, cab[1] + .8)], "#3a0a08")
    if est == "ataque":   # bola de fuego que sale
        L.circ((cab[0] + 3.2 + f * 2, cab[1]), 1.1, C["fuego2"]); L.circ((cab[0] + 3.2 + f * 2, cab[1]), .6, C["fuego"])
    # llamitas sobre el lomo
    for i in range(1, 7, 2):
        q = pts[i]
        L.poly([(q[0] - .4, q[1] - 1), (q[0] + math.sin(ph * 2 + i) * .3, q[1] - 2.2), (q[0] + .4, q[1] - 1)], C["fuego2"])


# ───────────────────────── kodama ─────────────────────────
def kodama(L, est, f):
    C = dict(cuerpo="#e8f0e0", cuerpo_lo="#b8c8b0", hueco="#1a2018", brillo="#d0ffd8")
    ph = f * TAU
    sacude = est == "prepara"
    gira = math.sin(ph * 4) * 12 if sacude else math.sin(ph) * 4
    # cuerpito con bracitos y piernitas
    for lado in (-1, 1):
        seg(L, (lado * .6, -2.6), (lado * .8 + math.sin(ph + lado) * .2, -.2), .55, .5, C["cuerpo_lo"] if lado < 0 else C["cuerpo"])
    L.elip((0, -3.6), 1.6, 1.8, C["cuerpo"])
    for lado in (-1, 1):
        a = math.radians(lado * (40 + (60 if est == "ataque" else 0)) + 180)
        seg(L, (lado * 1.2, -4.4), (lado * 1.2 + math.sin(a) * -1.8 * lado, -4.4 + math.cos(a) * 1.8), .4, .35, C["cuerpo"])
    # cabeza grande que se sacude (la cabeza «cascabelea»)
    r = math.radians(gira)
    cab = (math.sin(r) * .6, -8.0 - (math.cos(ph * 4) * .3 if sacude else 0))
    L.elip(cab, 3.0, 3.3, C["cuerpo"], r)
    L.elip((cab[0] - .8, cab[1] - .6), 1.2, 1.6, "#f4fff0", r)
    for (dx, dy, rx, ry) in ((-1.0, -.3, .55, .7), (1.0, -.3, .55, .7), (0, 1.4, .5, .9 if est == "ataque" else .45)):
        x = cab[0] + dx * math.cos(r) - dy * math.sin(r); y = cab[1] + dx * math.sin(r) + dy * math.cos(r)
        L.elip((x, y), rx, ry, C["hueco"], r)
    if est == "ataque":
        for k in range(6):
            a = k * TAU / 6 + f
            L.circ((cab[0] + math.cos(a) * (3.6 + f * 2), cab[1] + math.sin(a) * (3.6 + f * 2)), .4, C["brillo"])


CRIATURAS = {
    "saru": (saru, (24, 22), {"base": 6, "prepara": 2, "ataque": 2, "aire": 2}),
    "tanuki": (tanuki, (24, 22), {"oculto": 2, "base": 6, "prepara": 4, "rueda": 6, "aturdido": 4}),
    "komainu": (komainu, (30, 24), {"base": 6, "prepara": 2, "aire": 2, "aterriza": 2}),
    "yeti": (yeti, (34, 36), {"base": 6, "prepara": 2, "ataque": 3, "tira": 3}),
    "golem": (golem, (34, 36), {"base": 6, "prepara": 2, "ataque": 3}),
    "salamandra": (salamandra, (26, 14), {"base": 6, "prepara": 2, "ataque": 3}),
    "kodama": (kodama, (18, 20), {"base": 6, "prepara": 4, "ataque": 3}),
}
CICLO = {"base", "oculto", "rueda", "aturdido", "prepara", "aire"}


def main(nombres):
    for nombre in nombres or CRIATURAS:
        fn, (w, h), cuadros = CRIATURAS[nombre]
        shutil.rmtree(RAIZ / "src" / "sprites" / f"b-{nombre}", ignore_errors=True)
        for est, n in cuadros.items():
            d = RAIZ / "src" / "sprites" / f"b-{nombre}" / est
            d.mkdir(parents=True, exist_ok=True)
            for i in range(n):
                L = Lienzo(w, h)
                fn(L, est, i / n if est in CICLO else i / max(1, n - 1))
                L.bajar().save(d / f"frame_{i}.png")
        print(nombre, ", ".join(f"{e}×{n}" for e, n in cuadros.items()))


if __name__ == "__main__":
    main(sys.argv[1:])
