"""Bichos y criaturas largas con anatomía: patas de varios segmentos con articulaciones, cuerpos que se afinan.
avispa, langosta, tsuchigumo chica (araña), onibi de colmena, serpiente de bambú, gusano de ceniza, anguila, pez linterna.
Uso: python3 finas/bichos.py [nombre...] → src/sprites/b-<nombre>
"""
from __future__ import annotations

import math
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from bestias_puppet import RAIZ, TAU, Lienzo, mezcla  # noqa: E402
from esqueleto import seg  # noqa: E402


def cadena(L, pts, w0, w1, col, col_lo=None, bandas=0):
    """Cuerpo en segmentos que se afina de w0 a w1 a lo largo de pts."""
    n = len(pts) - 1
    for i in range(n):
        a, b = w0 + (w1 - w0) * i / n, w0 + (w1 - w0) * (i + 1) / n
        c = col_lo if (bandas and col_lo and (i // bandas) % 2) else col
        seg(L, pts[i], pts[i + 1], a, b, c)
        L.circ(pts[i + 1], b, c)


def pata_ins(L, base, a1, a2, l1, l2, col, w=.3, garra=None):
    """Pata articulada de insecto/araña: fémur sube a la rodilla, tibia baja al piso."""
    r1, r2 = math.radians(a1), math.radians(a2)
    rod = (base[0] + math.sin(r1) * l1, base[1] - math.cos(r1) * l1)
    pie = (rod[0] + math.sin(r2) * l2, rod[1] + math.cos(r2) * l2)
    seg(L, base, rod, w, w * .8, col); seg(L, rod, pie, w * .8, w * .4, col)
    L.circ(rod, w * .75, mezcla(col, .2))
    if garra:
        L.circ(pie, w * .4, garra)
    return pie


# ───────────────────────── avispa ─────────────────────────
def avispa(L, est, f):
    C = dict(amarillo="#e8b830", negro="#1e1a14", ala="#d8eef8", ala_lo="#a8c8d8", ojo="#3a1a10", aguijon="#2a2a2a")
    ph = f * TAU
    y = -6 + math.sin(ph * 2) * .5
    curl = {"base": 0, "prepara": 1, "ataque": .4}[est]
    inc = {"base": 0, "prepara": -10, "ataque": 12}[est]
    tor = (0, y)
    # alas: dos pares, batido rapidísimo (alternan arriba/abajo cada cuadro)
    arriba = (int(f * 6) % 2 == 0)
    for k, (dx, l) in enumerate(((-.2, 4.2), (-1, 3.2))):
        a = math.radians(-120 + (40 if arriba else -10) + k * 15)
        q = (tor[0] + dx + math.cos(a) * l, tor[1] - .8 + math.sin(a) * l)
        L.poly([(tor[0] + dx, tor[1] - .8), q, (q[0] + 1.2, q[1] + .9), (tor[0] + dx + .6, tor[1] - .2)], C["ala"] if k == 0 else C["ala_lo"])
    # abdomen rayado que se curva hacia adelante para apuntar el aguijón
    pts = []
    for i in range(6):
        t = i / 5
        ang = math.radians(200 + inc - curl * 70 * t)
        prev = pts[-1] if pts else (tor[0] - 1, tor[1] + .3)
        pts.append((prev[0] + math.cos(ang) * 1.0, prev[1] - math.sin(ang) * 1.0) if pts else prev)
    for i in range(len(pts) - 1):
        w = 1.5 * math.sin((i + 1) / len(pts) * math.pi) + .3
        seg(L, pts[i], pts[i + 1], w, w, C["amarillo"] if i % 2 == 0 else C["negro"])
    tip = pts[-1]; a = math.atan2(tip[1] - pts[-2][1], tip[0] - pts[-2][0])
    seg(L, tip, (tip[0] + math.cos(a) * 1.4, tip[1] + math.sin(a) * 1.4), .35, .05, C["aguijon"])
    # tórax, cabeza, antenas
    L.elip(tor, 1.4, 1.2, C["negro"]); L.circ((tor[0] + .3, tor[1] - .4), .5, C["amarillo"])
    cab = (tor[0] + 1.8, tor[1] - .3)
    L.circ(cab, 1.0, C["amarillo"]); L.elip((cab[0] + .3, cab[1] - .1), .55, .75, C["ojo"])
    for k in (0, 1):
        seg(L, (cab[0] + .2, cab[1] - .8), (cab[0] + 1.2 + k * .4, cab[1] - 2.2 + k * .3), .15, .1, C["negro"])
    # patas colgando (3 visibles)
    for k in range(3):
        pata_ins(L, (tor[0] - .6 + k * .7, tor[1] + .8), 160 - k * 15, 10, .8, 1.5, C["negro"], w=.4)


# ───────────────────────── langosta ─────────────────────────
def langosta(L, est, f):
    C = dict(cuerpo="#6a8a3a", cuerpo_lo="#4a6a2a", cuerpo_hi="#8aaa4a", ala="#a8b870", ala_mem="#d8e0b0", ojo="#2a1a10", pata="#5a7a2e")
    ph = f * TAU
    if est == "base":
        ag, sal, abre = 0, 0, 0
    elif est == "prepara":
        ag, sal, abre = 1, 0, 0
    else:   # aire: patas estiradas, alas abiertas
        ag, sal, abre = 0, 1, .6 + math.sin(ph * 2) * .4
    y = -3.3 + ag * .9
    tor = (0, y)
    # pata trasera lejana
    for lado, col in ((0, mezcla(C["pata"], -.25)), (1, C["pata"])):
        cad = (tor[0] - .5 + lado * .3, tor[1] + .1)
        if sal:   # estiradas hacia atrás
            seg(L, cad, (cad[0] - 3, cad[1] + 1), .7, .4, col); seg(L, (cad[0] - 3, cad[1] + 1), (cad[0] - 5.4, cad[1] + 2.2), .3, .2, col)
        else:     # Z: fémur gordo arriba, tibia fina abajo
            rod = (cad[0] - 2.4 + ag * .4, cad[1] - 2.2 + ag * 1.2)
            seg(L, cad, rod, .85, .45, col); seg(L, rod, (rod[0] - .5 + ag * .6, -.2), .28, .2, col)
            seg(L, (rod[0] - .5 + ag * .6, -.2), (rod[0] + .7 + ag * .6, -.1), .18, .14, col)
        if lado == 0:
            pata_ins(L, (tor[0] + 1, tor[1] + .3), 30, 20, 1, 1.6 + (0 if not sal else -.8), col, w=.22)
    # alas
    if abre > 0:
        for k in range(2):
            a = math.radians(-150 + abre * 60 + k * 20)
            q = (tor[0] + math.cos(a) * 4.6, tor[1] - .6 + math.sin(a) * 4.6)
            L.poly([(tor[0] + .4, tor[1] - .6), q, (q[0] + 1.6, q[1] + 1.4)], C["ala_mem"] if k else C["ala"])
    else:
        L.poly([(tor[0] + .8, tor[1] - .8), (tor[0] - 4.2, tor[1] - .4), (tor[0] - 3.6, tor[1] + .3), (tor[0] + .5, tor[1] + .1)], C["ala"])
    cadena(L, [(tor[0] + 1.4, tor[1] - .2), (tor[0], tor[1]), (tor[0] - 1.4, tor[1] + .1), (tor[0] - 3, tor[1] + .2)], 1.0, .55, C["cuerpo"], C["cuerpo_lo"], bandas=1)
    cab = (tor[0] + 2.2, tor[1] - .4)
    L.elip(cab, 1.0, 1.15, C["cuerpo_hi"]); L.circ((cab[0] + .2, cab[1] - .3), .4, C["ojo"])
    seg(L, (cab[0] + .2, cab[1] - 1), (cab[0] + 2.4, cab[1] - 2.8), .12, .08, C["cuerpo_lo"])
    pata_ins(L, (tor[0] + 1.4, tor[1] + .3), 40, 10, .9, 1.5 - ag * .4, C["pata"], w=.22)
    pata_ins(L, (tor[0] + .6, tor[1] + .4), 20, -10, .9, 1.6 - ag * .4, C["pata"], w=.22)


# ───────────────────────── tsuchigumo chica ─────────────────────────
def arana(L, est, f):
    C = dict(cuerpo="#2a1e1a", cuerpo_hi="#4a3428", marca="#b83a2a", pata="#6a4c3a", pata_hi="#8a6a50", ojo="#ff5a3a", hilo="#d8d8e0")
    ph = f * TAU
    colgada = est in ("colgado", "baja", "sube")
    y = -9 if colgada else -3.6
    if colgada:
        seg(L, (0, -20), (0, y - 1.5), .3, .3, C["hilo"])
    cef = (1.4, y); abd = (-1.6, y - .2 + (0 if colgada else math.sin(ph) * .15))
    levanta = est == "prepara"
    # 8 patas: rodillas bien altas y pies abiertos hacia adelante y atrás (la de adelante se levanta para amenazar)
    PIES = (6.2, 3.6, -3.0, -6.0)
    for lado, col in ((0, mezcla(C["pata"], -.35)), (1, C["pata"])):
        for k in range(4):
            base = (cef[0] - .4 + (1.5 - k) * .35, cef[1] + .1)
            fase = ph + k * 1.6 + lado * 3.1
            if colgada:   # recogidas alrededor del cuerpo
                pie = (base[0] + (PIES[k] * .45), cef[1] + 2.4 - abs(k - 1.5) * .6)
                rod = ((base[0] + pie[0]) / 2 + (.6 if k < 2 else -.6), min(base[1], pie[1]) - 1.6)
            elif levanta and k == 0:
                pie = (base[0] + 4.6, cef[1] - 4.2 - lado * .6)
                rod = (base[0] + 2.4, cef[1] - 3.4)
            else:
                paso = math.sin(fase) * (1.0 if est == "base" else 0)
                pie = (base[0] + PIES[k] + paso - lado * .5, -.2 - max(0, math.cos(fase)) * (.8 if est == "base" else 0))
                rod = ((base[0] + pie[0]) / 2 + (1 if PIES[k] > 0 else -1) * .8, base[1] - 2.6 - (k in (1, 2)) * .4)
            seg(L, base, rod, .55, .45, col); seg(L, rod, pie, .45, .2, col)
            L.circ(rod, .4, mezcla(col, .25))
    L.elip(abd, 2.6, 2.1, C["cuerpo"]); L.elip((abd[0] + .3, abd[1] - .6), 1.4, 1.0, C["cuerpo_hi"])
    L.poly([(abd[0] - .8, abd[1] - .2), (abd[0] + .2, abd[1] - 1), (abd[0] + 1, abd[1] - .2), (abd[0] + .1, abd[1] + .6)], C["marca"])
    L.elip(cef, 1.6, 1.3, C["cuerpo"])
    for k in range(3):
        L.circ((cef[0] + .8 + k * .35, cef[1] - .4 + (k % 2) * .35), .22, C["ojo"])
    # quelíceros
    seg(L, (cef[0] + 1.3, cef[1] + .5), (cef[0] + 1.6, cef[1] + 1.3), .3, .15, C["pata_hi"])
    if est == "ataque":   # escupe tela
        for k in range(3):
            L.circ((cef[0] + 2.4 + k * 1.3, cef[1] + .6 - k * .3), .4 - k * .08, C["hilo"])


# ───────────────────────── onibi de colmena ─────────────────────────
def onibi(L, est, f):
    ph = f * TAU
    spread = {"base": 1.0, "prepara": 1.8, "ataque": 2.6}[est]
    cen = (0, -6)
    for k in range(5):   # cinco fueguitos girando alrededor de un núcleo
        a = ph + k * TAU / 5
        r = spread * (2.2 + math.sin(ph * 2 + k) * .4)
        c = (cen[0] + math.cos(a) * r, cen[1] + math.sin(a) * r * .7)
        llama(L, c, .75 + (.1 if k % 2 else 0), ph + k)
    L.circ(cen, 1.3 if est != "ataque" else .9, "#1a4a44")
    L.circ(cen, .8, "#6adcc0"); L.circ((cen[0] - .2, cen[1] - .2), .35, "#e8fff8")


def llama(L, c, s, fase):
    L.poly([(c[0] - 1 * s, c[1] + .6 * s), (c[0] - .7 * s, c[1] - .6 * s), (c[0] + math.sin(fase) * .5 * s, c[1] - 2.4 * s), (c[0] + .8 * s, c[1] - .4 * s), (c[0] + 1 * s, c[1] + .6 * s)], "#3ab8a0")
    L.elip((c[0], c[1] - .1 * s), .65 * s, .75 * s, "#8af0d8"); L.circ((c[0], c[1] + .1 * s), .3 * s, "#e8fff8")
    L.circ((c[0] - .25 * s, c[1] - .1 * s), .12 * s, "#0a2a24"); L.circ((c[0] + .25 * s, c[1] - .1 * s), .12 * s, "#0a2a24")


# ───────────────────────── serpiente de bambú ─────────────────────────
def serpiente(L, est, f):
    C = dict(verde="#4a9a3a", verde_lo="#2e6a24", panza="#c8d890", ojo="#ffd040", lengua="#d83a3a", nudo="#7aba5a")
    ph = f * TAU
    pts = []
    n = 12
    if est == "base":   # ondula de costado
        for i in range(n):
            x = 5 - i * 1.0
            pts.append((x, -1.1 - max(0, math.sin(ph - i * .7)) * .9))
    elif est == "prepara":   # enrollada, cabeza alta en S hacia atrás
        for i in range(n):
            t = i / (n - 1)
            if t < .45:
                a = t / .45
                pts.append((-.8 + math.sin(a * 3.4) * 1.6 - a * .5, -7.5 + a * 6.5))
            else:
                a = (t - .45) / .55
                pts.append((-1.2 + math.cos(a * TAU * .9) * 2.4, -1.2 + math.sin(a * TAU * .9) * .6))
    else:   # estocada: estirada hacia adelante
        k = f
        for i in range(n):
            x = 7 + k * 2 - i * 1.25
            pts.append((x, -2.6 + i * .15 if i < 5 else -1.1))
    cadena(L, pts, 1.2, .35, C["verde"], C["verde_lo"], bandas=2)
    for i in range(1, n - 1, 2):   # nudos como cañas de bambú
        L.circ((pts[i][0], pts[i][1] - .5), .3, C["nudo"])
    cab = pts[0]
    a = math.atan2(pts[0][1] - pts[1][1], pts[0][0] - pts[1][0])
    hc = (cab[0] + math.cos(a) * .9, cab[1] + math.sin(a) * .9)
    L.elip(hc, 1.5, 1.0, C["verde"], a); L.elip((hc[0] + .2, hc[1] + .4), 1.0, .4, C["panza"], a)
    L.circ((hc[0] + math.cos(a) * .3, hc[1] - .4), .3, C["ojo"])
    if est != "base" or int(f * 6) % 3 == 0:   # lengua bífida
        t0 = (hc[0] + math.cos(a) * 1.4, hc[1] + math.sin(a) * 1.4); t1 = (t0[0] + math.cos(a) * 1.5, t0[1] + math.sin(a) * 1.5)
        seg(L, t0, t1, .12, .12, C["lengua"])
        seg(L, t1, (t1[0] + math.cos(a + .5) * .6, t1[1] + math.sin(a + .5) * .6), .1, .08, C["lengua"])
        seg(L, t1, (t1[0] + math.cos(a - .5) * .6, t1[1] + math.sin(a - .5) * .6), .1, .08, C["lengua"])
    if est == "ataque":   # boca abierta con colmillos
        L.poly([(hc[0] + 1, hc[1] - .1), (hc[0] + 2, hc[1] - .8), (hc[0] + 2, hc[1] + .7)], "#3a0a10")
        seg(L, (hc[0] + 1.3, hc[1] - .5), (hc[0] + 1.5, hc[1] + .1), .12, .05, "#ffffff")


# ───────────────────────── gusano de ceniza ─────────────────────────
def gusano(L, est, f):
    C = dict(piel="#7a6a60", piel_lo="#4a3e38", anillo="#9a8a7e", boca="#3a1010", diente="#e8dcc8", brasa="#ff8a40", tierra="#3a3028")
    ph = f * TAU
    if est in ("oculto", "enterrado"):   # montículo que se mueve
        L.elip((0, -.6), 5.5, 1.6, C["tierra"]); L.elip((-.5, -1), 3.4, 1.1, mezcla(C["tierra"], .15))
        for k in range(3):
            L.circ((-2 + k * 2, -1.6 - (k == 1) * .5 + math.sin(ph + k) * .3), .35, C["tierra"])
        return
    pts = []
    if est == "salto":   # arco de delfín: el cuerpo curvado
        for i in range(12):
            a = math.radians(-160 + i * 17 + f * 10)
            pts.append((math.cos(a) * 6, -2 + math.sin(a) * 7 * -1 * -1 - 0))
        pts = [(x, -abs(y) - 1) for x, y in pts]
        pts = pts[::-1]
    elif est == "prepara":   # asoma la cabeza, abre la boca
        for i in range(10):
            pts.append((2 - i * .3 - max(0, i - 4) * .6, -8 + i * .9))
    else:   # base: se arrastra en ondas
        for i in range(12):
            pts.append((6 - i * 1.05, -1.6 - max(0, math.sin(ph - i * .6)) * 1.3))
    cadena(L, pts, 1.9, 1.1, C["piel"], C["piel_lo"], bandas=1)
    for i in range(1, len(pts) - 1, 2):
        L.circ((pts[i][0], pts[i][1] - .6), .45, C["anillo"])
        L.circ((pts[i][0] + .3, pts[i][1] + .4), .2, C["brasa"])
    cab = pts[0]; a = math.atan2(pts[0][1] - pts[1][1], pts[0][0] - pts[1][0])
    L.circ(cab, 2.0, C["piel"])
    m = (cab[0] + math.cos(a) * 1.4, cab[1] + math.sin(a) * 1.4)
    L.circ(m, 1.3 if est != "base" else .8, C["boca"])
    for k in range(6):   # dientes en anillo
        b = k * TAU / 6
        L.circ((m[0] + math.cos(b) * 1.1, m[1] + math.sin(b) * 1.1), .25, C["diente"])
    if est == "salto":
        for k in range(4):
            L.circ((-6 + k * .8, -.6 - k * .5), .4, C["tierra"])


# ───────────────────────── anguila ─────────────────────────
def anguila(L, est, f):
    C = dict(piel="#2a4a5a", piel_lo="#1a303c", panza="#8ab0a8", aleta="#3a6a7a", ojo="#e8ff8a", rayo="#d8f8ff", rayo2="#6ae0f0")
    ph = f * TAU
    carga = est == "prepara"; descarga = est == "ataque"
    pts = [(7 - i * 1.25, -4 + math.sin(ph * (2 if carga else 1) - i * .8) * (1.4 if not carga else .6)) for i in range(12)]
    # aleta dorsal continua
    for i in range(1, len(pts) - 1):
        seg(L, (pts[i][0], pts[i][1] - .8), (pts[i + 1][0], pts[i + 1][1] - 1.3), .3, .2, C["aleta"])
    cadena(L, pts, 1.2, .3, C["piel"], C["piel_lo"], bandas=0)
    for i in range(1, 9):
        L.circ((pts[i][0], pts[i][1] + .5), .4, C["panza"])
    cab = pts[0]
    L.elip((cab[0] + .5, cab[1]), 1.6, 1.1, C["piel"])
    L.circ((cab[0] + 1, cab[1] - .3), .32, C["ojo"])
    seg(L, (cab[0] + 1.1, cab[1] + .5), (cab[0] + 2, cab[1] + .3), .18, .15, "#0a1418")
    if carga or descarga:   # chispas sobre el cuerpo
        for i in range(0, 12, 2):
            if (i + int(f * 8)) % 3 == 0 or descarga:
                q = pts[i]
                seg(L, (q[0] - .5, q[1] - 1.6), (q[0] + .3, q[1] - 2.4), .2, .1, C["rayo"])
                seg(L, (q[0] + .3, q[1] - 2.4), (q[0] - .2, q[1] - 3), .15, .08, C["rayo2"])
    if descarga:
        for k in range(8):
            a = k * TAU / 8 + f
            c = (cab[0] - 5, cab[1])
            seg(L, (c[0] + math.cos(a) * 5, c[1] + math.sin(a) * 3), (c[0] + math.cos(a) * 7, c[1] + math.sin(a) * 4.2), .3, .1, C["rayo"])


# ───────────────────────── pez linterna ─────────────────────────
def pez(L, est, f):
    C = dict(piel="#2a2a3a", piel_hi="#3e3e54", piel_lo="#16161f", aleta="#3a3a4e", diente="#e8e4d8", boca="#0a0a10", luz="#e8fff0", luz2="#9af0c8", ojo="#c8f0e0")
    ph = f * TAU
    boca = {"base": .15 + math.sin(ph) * .08, "prepara": .55, "ataque": 1.0 - f * .9}[est]
    c = (0, -5)
    # cola y aletas
    cola = (c[0] - 4.4, c[1])
    L.poly([cola, (cola[0] - 2.8, cola[1] - 2.2 + math.sin(ph) * .6), (cola[0] - 2.2, cola[1]), (cola[0] - 2.8, cola[1] + 2.2 + math.sin(ph) * .6)], C["aleta"])
    L.poly([(c[0] - 1, c[1] - 3), (c[0] - 3.4, c[1] - 3.8 + math.sin(ph + 1) * .4), (c[0] - 3, c[1] - 2)], C["aleta"])
    # cuerpo panzón
    L.elip(c, 4.6, 3.6, C["piel"]); L.elip((c[0] - .6, c[1] - 1.2), 3, 1.8, C["piel_hi"])
    # boca enorme: mandíbula inferior que baja
    m0 = (c[0] + 3.4, c[1] + .2)
    L.poly([m0, (m0[0] + 2.2, m0[1] - .6 - boca * .6), (m0[0] + 2.2, m0[1] + .4 + boca * 2.4), (m0[0] - .6, m0[1] + 1.6 + boca * 1.4)], C["boca"])
    for k in range(4):   # dientes largos arriba y abajo
        x = m0[0] + .2 + k * .55
        seg(L, (x, m0[1] - .5 - boca * .5), (x + .1, m0[1] + .4 - boca * .3), .16, .05, C["diente"])
        seg(L, (x, m0[1] + .5 + boca * 2.2), (x + .1, m0[1] - .2 + boca * 1.8), .16, .05, C["diente"])
    seg(L, (m0[0] - .6, m0[1] + 1.6 + boca * 1.4), (m0[0] + 2.2, m0[1] + .4 + boca * 2.4), .5, .4, C["piel_lo"])   # mandíbula
    L.circ((c[0] + 2.2, c[1] - 1.5), .6, C["ojo"]); L.circ((c[0] + 2.3, c[1] - 1.5), .25, "#0a0a10")
    # el señuelo: caña que sale de la frente con la luz en la punta
    base = (c[0] + 1.6, c[1] - 3.3)
    osc = math.sin(ph) * .8 + (1.2 if est == "prepara" else 0)
    punta = (base[0] + 4 + osc * .5, base[1] - 2 + osc * .4)
    medio = (base[0] + 2, base[1] - 3)
    seg(L, base, medio, .25, .2, C["piel_hi"]); seg(L, medio, punta, .2, .15, C["piel_hi"])
    L.circ(punta, .9 + (.3 if est == "prepara" else 0), C["luz2"]); L.circ(punta, .5, C["luz"])


CRIATURAS = {
    "avispa": (avispa, (16, 14), {"base": 4, "prepara": 2, "ataque": 2}),
    "langosta": (langosta, (18, 12), {"base": 2, "prepara": 2, "aire": 4}),
    "arana": (arana, (22, 22), {"colgado": 2, "baja": 2, "sube": 2, "base": 6, "prepara": 2, "ataque": 2}),
    "colmena": (onibi, (20, 18), {"base": 6, "prepara": 3, "ataque": 3}),
    "serpiente": (serpiente, (24, 14), {"base": 6, "prepara": 2, "ataque": 2}),
    "gusano": (gusano, (24, 20), {"oculto": 4, "enterrado": 4, "base": 6, "prepara": 2, "salto": 3}),
    "anguila": (anguila, (26, 14), {"base": 6, "prepara": 4, "ataque": 3}),
    "pez": (pez, (22, 18), {"base": 6, "prepara": 2, "ataque": 3}),
}
CICLO = {"base", "colgado", "oculto", "aire", "prepara", "baja", "sube", "enterrado"}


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
