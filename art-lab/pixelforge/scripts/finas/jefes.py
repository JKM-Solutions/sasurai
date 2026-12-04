"""Los jefes con los títeres finos: reutiliza los cuerpos de finas/* agrandados (Lienzo esc) con su paleta propia,
y dibuja aparte los que no tienen pariente (kitsune, Madre de los onibi, yuki-onna, umibōzu, lo sellado, gran tengu).

Salida: src/sprites/j-<id>/<grupo>/frame_N.png — grupos: base, prepara, golpe, magia, grito y el del golpe firma
(con el nombre del movimiento, p. ej. «tambor»), que spriteJefe usa cuando ese movimiento está activo.
Uso: python3 finas/jefes.py [id...]
"""
from __future__ import annotations

import math
import shutil
import sys
from contextlib import contextmanager
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from bestias_puppet import RAIZ, TAU, Lienzo, mezcla  # noqa: E402
from esqueleto import brazo, pierna, punto, seg  # noqa: E402
import samurai as SAM  # noqa: E402
import arcabucero as ARC  # noqa: E402
import shinobi as SHI  # noqa: E402
import humanos as HUM  # noqa: E402
import fieras as FIE  # noqa: E402
import kappa as KAP  # noqa: E402
import bichos as BIC  # noqa: E402
from aves import ala  # noqa: E402


@contextmanager
def colores(mod, **cambios):
    viejo = dict(mod.C); mod.C.update(cambios)
    try:
        yield
    finally:
        mod.C.clear(); mod.C.update(viejo)


# ───────────────────────── kitsune de nueve colas ─────────────────────────
def kitsune(L, est, f):
    C = dict(pelo="#f0d8a8", pelo_lo="#c8a070", pelo_sh="#9a7448", blanco="#fff8ec", punta="#fff8ec", ojo="#ffc85a", rojo="#c8382a", fuego="#ffb060", fuego2="#fff0c0")
    ph = f * TAU
    if est == "base":
        d, t = FIE.galope(f, "base"); y = -7.2 + abs(math.sin(ph)) * .5; abre = .5; cab_dy = 0
    elif est in ("prepara", "zorros"):
        d, t = FIE.galope(f, "prepara"); y = -6.0; abre = 1.0; cab_dy = .6
    elif est == "golpe":
        d, t = FIE.galope(f, "golpe"); y = -7.8; abre = .2; cab_dy = 0
    elif est == "magia":   # sentada, erguida, las colas en abanico ardiendo
        d, t = (5, 0, 5), (-60, -100, 60); y = -7.0; abre = 1.2; cab_dy = -2.4
    else:   # grito: aúlla con la cabeza al cielo
        d, t = (0, 10, 0), (-40, -80, 40); y = -7.0; abre = 1.1; cab_dy = -3
    hombro, cadera = (4.0, y - (1.2 if est == "magia" else 0)), (-4.0, y + (1.4 if est == "magia" else 0))
    # nueve colas en abanico
    for i in range(9):
        a = math.radians(150 + (i - 4) * (9 + 9 * abre) + math.sin(ph + i * .7) * 6)
        base = (cadera[0] - .6, cadera[1] - .4)
        mid = (base[0] + math.cos(a) * 4.5, base[1] - math.sin(a) * 4.5)
        tip = (base[0] + math.cos(a + .25) * 9, base[1] - math.sin(a + .25) * 9)
        col = C["pelo"] if i % 2 else C["pelo_lo"]
        seg(L, base, mid, 1.2, 1.6, col); seg(L, mid, tip, 1.6, .5, col)
        L.circ((tip[0] * .8 + mid[0] * .2, tip[1] * .8 + mid[1] * .2), .9, C["punta"])
        if est in ("magia", "zorros", "grito"):
            L.circ(tip, .8, C["fuego"]); L.circ(tip, .4, C["fuego2"])
    FIE.pata4(L, (cadera[0] - .5, cadera[1]), (t[0] - 10, t[1], t[2]), (3, 3, 2), (1.8, 1.0, .8), C["pelo_sh"], C["pelo_sh"])
    FIE.pata4(L, (hombro[0] - .5, hombro[1]), (d[0] - 10, d[1], d[2]), (3, 2.8, 1.4), (1.4, .9, .8), C["pelo_sh"], C["pelo_sh"])
    L.poly([(cadera[0] - 1.6, cadera[1] + .8), (cadera[0] - 1.2, cadera[1] - 2), (hombro[0] + 1.2, hombro[1] - 2.2), (hombro[0] + 1.8, hombro[1] + .9), (hombro[0], hombro[1] + 1.8), (cadera[0], cadera[1] + 1.6)], C["pelo"])
    L.elip((hombro[0] + .4, hombro[1] + .9), 1.8, 1.4, C["blanco"])
    FIE.pata4(L, (cadera[0] + .5, cadera[1]), t, (3, 3, 2), (2.0, 1.1, .9), C["pelo_lo"], C["blanco"])
    FIE.pata4(L, (hombro[0] + .5, hombro[1]), d, (3, 2.8, 1.4), (1.5, 1.0, .9), C["pelo"], C["blanco"])
    # cuello y cabeza fina con hocico largo y orejas altas
    cab = (hombro[0] + 2.6, hombro[1] - 3.2 + cab_dy)
    seg(L, (hombro[0] + .6, hombro[1] - 1), cab, 1.8, 1.4, C["pelo"])
    L.circ(cab, 1.9, C["pelo"])
    hoc_a = math.radians(-50 if est == "grito" else 8)
    hoc = (cab[0] + math.cos(hoc_a) * 3.2, cab[1] + math.sin(hoc_a) * 3.2)
    L.poly([(cab[0] + .6, cab[1] - 1.1), hoc, (cab[0] + .8, cab[1] + 1.2)], C["pelo"])
    L.poly([(cab[0] + .6, cab[1] + .2), hoc, (cab[0] + .8, cab[1] + 1.2)], C["blanco"])
    L.circ(hoc, .4, "#2a1a14")
    for dx in (-1.0, .4):
        L.poly([(cab[0] + dx - .6, cab[1] - 1.2), (cab[0] + dx, cab[1] - 4.2), (cab[0] + dx + .8, cab[1] - 1.2)], C["pelo"])
        L.poly([(cab[0] + dx - .2, cab[1] - 1.4), (cab[0] + dx, cab[1] - 3.4), (cab[0] + dx + .4, cab[1] - 1.4)], C["rojo"])
    seg(L, (cab[0] + .4, cab[1] - .5), (cab[0] + 1.5, cab[1] - .7), .3, .2, C["ojo"])   # ojo rasgado
    seg(L, (cab[0] - .2, cab[1] + .6), (cab[0] + 1, cab[1] + .2), .2, .15, C["rojo"])     # marca roja
    if est in ("prepara", "zorros"):
        for k in range(3):
            a = ph + k * TAU / 3
            HUM_llama(L, (cab[0] - 2 + math.cos(a) * 4, cab[1] - 3 + math.sin(a) * 2), .9)


def HUM_llama(L, c, s):
    L.poly([(c[0] - s, c[1] + .6 * s), (c[0] - .6 * s, c[1] - .8 * s), (c[0], c[1] - 2.4 * s), (c[0] + .6 * s, c[1] - .8 * s), (c[0] + s, c[1] + .6 * s)], "#ff9a40")
    L.elip(c, .6 * s, .7 * s, "#fff0c0")


# ───────────────────────── la Madre de los onibi ─────────────────────────
def madre_onibi(L, est, f):
    ph = f * TAU
    k = {"base": 1.0, "prepara": .85, "golpe": 1.0, "magia": 1.15, "grito": 1.3, "divide": 1.0}[est]
    cen = (0, -12)
    if est == "divide":   # se parte en tres
        for j, dx in enumerate((-6 * f, 0, 6 * f)):
            cuerpo_llama(L, (cen[0] + dx, cen[1] + abs(dx) * .3), (1 - .35 * f * (j != 1)) * .9, ph + j)
    else:
        cuerpo_llama(L, cen, k, ph, estirada=est == "golpe")
    orb = {"base": 9, "prepara": 6, "golpe": 7, "magia": 13, "grito": 11, "divide": 10}[est]
    for i in range(6):
        a = ph * (1.5 if est == "magia" else 1) + i * TAU / 6
        BIC.llama(L, (cen[0] + math.cos(a) * orb, cen[1] + math.sin(a) * orb * .6), .8, ph + i)


def cuerpo_llama(L, c, k, ph, estirada=False):
    alto = 11 * k * (1.3 if estirada else 1)
    pts = []
    for i in range(25):
        a = i / 24 * TAU
        r = (5.8 * k) * (1 + .15 * math.sin(a * 5 + ph * 2))
        x = c[0] + math.sin(a) * r
        y = c[1] + 2 * k - (math.cos(a) * r if math.cos(a) < 0 else math.cos(a) * alto * (.6 + .4 * abs(math.sin(a * 3 + ph))))
        pts.append((x, y))
    L.poly(pts, "#2a9a88")
    L.poly([(x * .78 + c[0] * .22, y * .78 + (c[1] + 1) * .22) for x, y in pts], "#6adcc0")
    L.elip((c[0], c[1] + 1.4 * k), 3.6 * k, 4 * k, "#d8fff4")
    # cara: ojos huecos y boca
    L.elip((c[0] - 1.4 * k, c[1] + .6 * k), .7 * k, 1.1 * k, "#0d2a26"); L.elip((c[0] + 1.6 * k, c[1] + .6 * k), .7 * k, 1.1 * k, "#0d2a26")
    L.elip((c[0] + .2 * k, c[1] + 3 * k), 1.2 * k, .6 * k, "#0d2a26")


# ───────────────────────── yuki-onna ─────────────────────────
def yuki_onna(L, est, f):
    C = dict(kimono="#e8f0fa", kimono_lo="#b8c8e0", obi="#8ab0d8", piel="#f4f8ff", pelo="#0e121c", labio="#6a8ab8", nieve="#ffffff")
    ph = f * TAU
    flota = math.sin(ph) * .6
    cadera = (0, -8.5 + flota)
    incl = {"base": 4, "prepara": -8, "golpe": 22, "magia": 0, "grito": -18, "ventisca": 10}[est]
    pecho = punto(cadera, 180 - incl, 4.6)
    # pelo largo que flota detrás
    viento = 1.6 if est in ("ventisca", "grito") else 1
    cab = punto(pecho, 180 - incl * .6, 2.0)
    pelo = [(cab[0] - .8, cab[1] - 1)]
    for i in range(7):
        pelo.append((pelo[-1][0] - 1.1 * viento, pelo[-1][1] + 1.3 + math.sin(ph * 2 - i * .8) * .5 * viento))
    for i in range(len(pelo) - 1):
        seg(L, pelo[i], pelo[i + 1], 1.4 - i * .12, 1.3 - i * .12, C["pelo"])
    # manga y brazo lejanos
    braz = {"base": ((40, 70), (30, 60)), "prepara": ((160, 170), (150, 165)), "golpe": ((95, 95), (70, 80)), "magia": ((120, 150), (-120, -150)),
            "grito": ((150, 180), (-150, -170)), "ventisca": ((90, 160), (60, 80))}[est]
    hd = (pecho[0] - .8, pecho[1] + .6)
    c2, m2 = brazo(L, hd, *braz[1], (C["kimono_lo"], C["kimono_lo"]), mano_col=C["piel"], ancho=.8)
    L.poly([c2, (c2[0] - 1.4, c2[1] + 2.6), (c2[0] + .6, c2[1] + 2.2)], C["kimono_lo"])   # manga colgante
    # kimono: se ensancha y termina en jirones de niebla, sin pies
    hem = []
    for i in range(9):
        t = i / 8
        hem.append((-4.2 + t * 8.4 + math.sin(ph * 2 + i) * .4, -.6 - (i % 2) * 1.2 + math.sin(ph + i) * .4))
    L.poly([(pecho[0] - 2, pecho[1] + .3), (pecho[0] + 2, pecho[1])] + list(reversed(hem)), C["kimono"])
    L.poly([(pecho[0] - 2, pecho[1] + .3), (pecho[0] - .6, pecho[1] + .3), (hem[3][0], hem[3][1]), hem[0]], C["kimono_lo"])
    seg(L, (cadera[0] - 2.4, cadera[1] - .6), (cadera[0] + 2.4, cadera[1] - .8), .9, .9, C["obi"])
    seg(L, (pecho[0] - .2, pecho[1] + .2), (cadera[0] + 1, cadera[1] - .6), .3, .3, C["kimono_lo"])   # cruce del cuello
    # cara
    L.elip(cab, 1.6, 1.8, C["piel"])
    L.poly([(cab[0] - 1.8, cab[1] - .4), (cab[0] - .4, cab[1] - 2.1), (cab[0] + 1.4, cab[1] - 1.6), (cab[0] + 1.6, cab[1] - .9), (cab[0] - .2, cab[1] - 1.2)], C["pelo"])   # flequillo
    seg(L, (cab[0] + .5, cab[1] - .2), (cab[0] + 1.3, cab[1] - .3), .2, .15, "#2a3a5a")
    L.circ((cab[0] + 1.0, cab[1] + .9), .25 if est != "ventisca" else .45, C["labio"])
    hf = (pecho[0] + .7, pecho[1] + .7)
    c1, m1 = brazo(L, hf, *braz[0], (C["kimono"], C["kimono"]), mano_col=C["piel"], ancho=.8)
    L.poly([c1, (c1[0] - 1.2, c1[1] + 2.8), (c1[0] + 1, c1[1] + 2.4)], C["kimono"])
    if est in ("magia", "ventisca", "grito"):
        for k in range(8):
            a = ph + k * .8
            L.circ((m1[0] + 2 + (k * 1.3) % 6, m1[1] - 3 + ((ph * 2 + k * 1.7) % 6)), .3, C["nieve"])
    if est == "ventisca":
        for k in range(4):
            y = cab[1] + .8 + (k - 1.5) * 1.2
            seg(L, (cab[0] + 2, y), (cab[0] + 6 + k, y - .3), .25, .1, "#d8ecff")


# ───────────────────────── umibōzu ─────────────────────────
def umibozu(L, est, f):
    ph = f * TAU
    sube = {"base": 0, "prepara": 1.5, "golpe": .5, "magia": 1, "grito": 2.5, "tragar": 1}[est]
    bob = math.sin(ph) * .6
    top = -30 - sube + bob
    # cuerpo: una cabeza de monje gigante que sale del agua
    pts = []
    for i in range(21):
        a = math.pi + i / 20 * math.pi
        pts.append((math.cos(a) * 14, -1 + math.sin(a) * (abs(top) - 1)))
    L.poly(pts, "#0e1a20")
    L.poly([(x * .82 - 2, y * .9) for x, y in pts[:11]] + [(-2, -1)], "#16262e")
    L.elip((-5, top * .72), 3, 4, "#24404a")   # brillo húmedo
    # manos enormes a los costados
    manos = {"base": (-4, -4), "prepara": (-10, -10), "golpe": (-2, -2), "magia": (-16, -16), "grito": (-14, -12), "tragar": (-8, -8)}[est]
    for lado, dy in ((-1, manos[0]), (1, manos[1])):
        cx = lado * 15
        L.elip((cx, dy - 2), 3.4, 4.4, "#0e1a20")
        for k in range(4):
            seg(L, (cx - 1.8 + k * 1.2, dy - 5.5), (cx - 2 + k * 1.3, dy - 8.4), .8, .6, "#0e1a20")
    # ojos
    for dx in (-4, 4):
        L.circ((dx + 2, top * .62), 1.9, "#b8fff0"); L.circ((dx + 2.3, top * .62), .9, "#ffffff")
    boca = {"base": .4, "prepara": 2, "golpe": 1, "magia": 1.4, "grito": 3.4, "tragar": 4.6}[est]
    L.elip((2, top * .38), 2.6 + boca * .6, boca, "#000000")
    if est == "tragar":
        for k in range(6):
            a = k * TAU / 6 + ph
            seg(L, (2 + math.cos(a) * 12, top * .38 + math.sin(a) * 8), (2 + math.cos(a) * 7, top * .38 + math.sin(a) * 5), .3, .1, "#9ad8e8")
    # agua al pie
    for k in range(7):
        L.elip((-15 + k * 5, -.6 + math.sin(ph + k) * .3), 3, .9, "#4a90a8" if k % 2 else "#78c0d0")


# ───────────────────────── lo que sellaba el maestro ─────────────────────────
def sellado(L, est, f):
    ph = f * TAU
    c = (0, -15)
    abre = {"base": 1, "prepara": .7, "golpe": 1.3, "magia": 1.6, "grito": 1.8, "tinta": 1.1}[est]
    # tentáculos de tinta
    for i in range(8):
        a = i * TAU / 8 + ph * .3
        if est == "tinta" and i % 2 == 0:
            a = math.radians(90 + (i - 3) * 12)
        largo = (14 + 3 * math.sin(ph + i)) * abre
        pts = [c]
        for j in range(5):
            t = (j + 1) / 5
            b = a + math.sin(ph * 2 + i + j) * .35 * t
            pts.append((c[0] + math.cos(b) * largo * t, c[1] + math.sin(b) * largo * t))
        for j in range(5):
            seg(L, pts[j], pts[j + 1], 2.2 - j * .4, 1.8 - j * .35, "#000000")
    pts = []
    for i in range(25):
        a = i / 24 * TAU
        r = 9 + math.sin(a * 4 + ph * 2) * 1.5 + math.sin(a * 7 - ph * 3) * .8
        pts.append((c[0] + math.cos(a) * r, c[1] + math.sin(a) * r))
    L.poly(pts, "#000000")
    for i in range(0, 24, 3):   # borde de papel quemado
        L.circ(pts[i], .35, "#e8e0d0")
    # la máscara partida del maestro
    L.elip(c, 3.2, 4.2, "#f2ead8")
    seg(L, (c[0] + .2, c[1] - 4.2), (c[0] - .4, c[1] + 4.2), .5, .5, "#000000")
    L.elip((c[0] - 1.3, c[1] - .6), .6, .9, "#000000"); L.elip((c[0] + 1.4, c[1] - .6), .6, .9, "#000000")
    L.circ((c[0] + 1.4, c[1] - .6), .3, "#e8283a")
    seg(L, (c[0] - .9, c[1] + 2.2), (c[0] + 1.1, c[1] + 2.3), .25, .25, "#c8382a")


# ───────────────────────── gran tengu ─────────────────────────
def gran_tengu(L, est, f):
    C = dict(ropa="#7a2a2a", ropa_lo="#4a1818", hakama="#2a1a1a", piel="#c84a3a", piel_lo="#9a3428", pelo="#e8e0d8", pompon="#e8dcc0",
             ala="#2a2430", ala_lo="#16141c", ala_hi="#3e3848", primaria="#1e1a26", abanico="#c8a050", abanico_lo="#8a6a30")
    ph = f * TAU
    abre = {"base": math.sin(ph), "prepara": .9, "golpe": -.6, "magia": .8 + math.sin(ph) * .2, "grito": 1.0, "tornado": math.sin(ph * 2)}[est]
    cadera = (0, -9.0 + math.cos(ph) * .4); incl = {"base": 6, "prepara": -10, "golpe": 26, "magia": -4, "grito": -16, "tornado": 0}[est]
    pecho = punto(cadera, 180 - incl, 5.0)
    hombro = (pecho[0] - 1.4, pecho[1] + 1)
    ala(L, (hombro[0] - .4, hombro[1] - .2), abre * .9, 14, dict(C, ala=C["ala_lo"], ala_hi=C["ala_lo"]), plumas=7)
    pierna(L, (cadera[0] - .4, cadera[1]), 20, -20, (C["hakama"], C["hakama"]), ancho=1.4, pie_col="#3a2a1a")
    HUM.torso(L, cadera, pecho, C["ropa"], C["ropa_lo"], 2.5, falda=2.6)
    for k in range(3):
        L.circ((pecho[0] + .5, pecho[1] + 1.2 + k * 1.3), .55, C["pompon"])
    pierna(L, (cadera[0] + .4, cadera[1]), 40, 0, (C["hakama"], C["hakama"]), ancho=1.4, pie_col="#3a2a1a")
    L.rect(cadera[0] + 1, -1, 1.6, 1, "#3a2a1a")   # geta de un diente
    cab = punto(pecho, 180 - incl * .5, 2.2)
    for k in range(5):   # melena blanca
        L.circ((cab[0] - 1.2 - k * .5, cab[1] - .6 + k * .7), 1.3 - k * .1, C["pelo"])
    L.circ(cab, 2.0, C["piel"])
    L.poly([(cab[0] + 1.2, cab[1] - .6), (cab[0] + 6.5, cab[1] - .2 + (-1 if est == "grito" else 0)), (cab[0] + 1.2, cab[1] + .5)], C["piel"])   # la nariz larga
    seg(L, (cab[0] + 1.2, cab[1] + .3), (cab[0] + 6, cab[1] + .1), .2, .1, C["piel_lo"])
    seg(L, (cab[0] + .2, cab[1] - 1.1), (cab[0] + 1.5, cab[1] - .8), .35, .3, C["pelo"])   # cejas blancas
    L.circ((cab[0] + .9, cab[1] - .4), .3, "#1a0a08")
    L.rect(cab[0] - .8, cab[1] - 2.8, 1.8, 1.0, "#141014")   # tokin
    braz = {"base": (60, 100), "prepara": (175, 185), "golpe": (95 - f * 40, 80 - f * 40), "magia": (130, 150), "grito": (160, 190), "tornado": (90 + math.sin(ph * 2) * 60, 100)}[est]
    c, m = brazo(L, (pecho[0] + .8, pecho[1] + .8), *braz, (C["ropa"], C["ropa"]), mano_col=C["piel"], ancho=1.1)
    a = math.radians(braz[1] + 10); d = (math.sin(a), math.cos(a)); n = (d[1], -d[0])
    base = (m[0] + d[0] * 1.6, m[1] + d[1] * 1.6)
    for j in range(7):   # hauchiwa: abanico de plumas
        t = (j - 3) * .45
        q = (base[0] + d[0] * 5 + n[0] * t * 2.4, base[1] + d[1] * 5 + n[1] * t * 2.4)
        seg(L, base, q, .4, 1.1, C["abanico"] if j % 2 else C["abanico_lo"])
    ala(L, hombro, abre, 16, C, plumas=7)
    if est in ("magia", "tornado"):
        for k in range(4):
            y = -4 - k * 3
            seg(L, (8 + k, y), (13 + k, y - .5), .3, .1, "#e8f4ff")


def con(mod, fn, **cols):
    def dibu(L, est, f):
        with colores(mod, **cols):
            fn(L, est, f)
    return dibu


def sargento(L, est, f):   # samurái de infantería con el tambor a la espalda
    L.circ((-4.2, -12.5), 3.4, "#6a2a1a"); L.circ((-4.2, -12.5), 2.5, "#e8dcc0"); L.circ((-4.2, -12.5), .9, "#c8382a")
    with colores(SAM, lam="#3a2a20", lam_hi="#5a4030", lam_lo="#24180f", cordon="#c8a040", tela="#2a2018", tela_lo="#160f0a", menpo="#c89a78"):
        SAM.samurai(L, est, f)
    if est == "prepara":   # el palillo arriba
        seg(L, (-1, -16), (-4, -20 - math.sin(f * TAU * 2) * 1.5), .35, .3, "#8a5a30")


def tetsu(color_ropa, color_hoja):
    C = dict(cuerpo=color_ropa, lo=mezcla(color_ropa, -.35), obi="#7f93b8", sombrero=mezcla(color_ropa, -.2), ojo="#f0f0ff", bufanda="#7f93b8", hoja=color_hoja, humo=mezcla(color_ropa, .2))
    return lambda L, e, f: HUM.discipulo(L, e, f, C)


MAESTRO = dict(cuerpo="#e8e0d0", lo="#b8ae9c", obi="#c8382a", sombrero="#d8d3cc", ojo="#16182b", bufanda="#c8382a", hoja="#f0e8d0", humo="#c8c0b0")
ARMAS = dict(cuerpo="#5a3a22", lo="#3a2414", obi="#d8a445", sombrero="#3a2a1a", ojo="#ffe8a0", bufanda="#d8a445", hoja="#e8eef5", humo="#7a5a3a")
HALCONERO = dict(cuerpo="#4a5a3a", lo="#2e3a24", obi="#a07a3a", sombrero="#6a5030", ojo="#ffe8a0", bufanda="#a07a3a", hoja="#e8eef5", humo="#6a7a5a")


def halconero(L, est, f):
    HUM.discipulo(L, est if est != "cetreria" else "prepara", f, HALCONERO)
    if est in ("base", "prepara", "grito"):   # el halcón en el guante
        h = (4.0, -10.5)
        L.elip(h, 1.6, 1.1, "#6a4a2e"); L.circ((h[0] + 1.3, h[1] - 1), .8, "#4a3626")
        L.poly([(h[0] + 1.9, h[1] - 1.1), (h[0] + 2.7, h[1] - .7), (h[0] + 1.9, h[1] - .5)], "#e8b830")
        L.circ((h[0] + 1.5, h[1] - 1.2), .22, "#ffd040")
        seg(L, (h[0] - 1.4, h[1] - .2), (h[0] - 3, h[1] + 1.2), .6, .3, "#4a3424")
    if est == "cetreria":   # lo lanza: alas abiertas saliendo de la mano
        ala(L, (5, -12), .8, 6, dict(ala="#7a5a3a", ala_lo="#4a3424", ala_hi="#9a7a52", primaria="#3a2a1c"), plumas=5)
        L.elip((5.5, -11.5), 1.4, 1, "#6a4a2e"); L.circ((7, -12.4), .7, "#4a3626")


# (función, tamaño del lienzo en mundo, esc, {grupo: (estado del títere, cuadros)})
G = lambda b, p, g, m, gr, **x: dict(base=(b, 6), prepara=(p, 2), golpe=(g, 3), magia=(m, 3), grito=(gr, 2), **x)
JEFES = {
    "sargento": (sargento, (40, 40), 1.3, G("base", "prepara", "ataque", "prepara", "contra", tambor=("prepara", 4))),
    "gran-tanuki": (FIE.tanuki, (52, 50), 2.1, G("base", "prepara", "rueda", "prepara", "aturdido", estatua=("oculto", 2))),
    "tetsu2": (tetsu("#2c3448", "#c8d8f0"), (36, 32), 1.35, G("base", "prepara", "ataque", "prepara", "prepara", guardia=("prepara", 2))),
    "tetsu3": (tetsu("#24304a", "#a8c0f0"), (36, 32), 1.4, G("base", "prepara", "ataque", "prepara", "prepara", guardia=("prepara", 2))),
    "tsuchigumo": (BIC.arana, (52, 48), 2.3, G("base", "prepara", "ataque", "ataque", "prepara", pendulo=("colgado", 2))),
    "madre-onibi": (madre_onibi, (44, 44), 1.0, G("base", "prepara", "golpe", "magia", "grito", divide=("divide", 4))),
    "kappa-dique": (lambda L, e, f: KAP.kappa(L, e, f, KAP.VARIANTES["kappa"]), (44, 44), 1.9, G("base", "prepara", "ataque", "escupe", "aturdido", ola=("ataque", 2))),
    "hermanos-ninja": (con(SHI, SHI.shinobi, traje="#24243a", traje_hi="#38385a", traje_lo="#141424", cinta="#c8382a"), (34, 30), 1.3, G("base", "ataque", "base", "prepara", "prepara", cruce=("retrocede", 4))),
    "capitan-arcabuces": (con(ARC, ARC.arcabucero, coraza="#3a3a30", casco="#2a2a1a", borde="#c8a040", laton="#e8c050"), (44, 34), 1.3, G("base", "prepara", "ataque", "recarga", "ataque", muro=("ataque", 2))),
    "maestro-armas": (lambda L, e, f: HUM.discipulo(L, e, f, ARMAS), (38, 32), 1.4, G("base", "prepara", "ataque", "prepara", "prepara", combo=("ataque", 3))),
    "halconero": (halconero, (38, 32), 1.3, G("base", "prepara", "ataque", "prepara", "prepara", cetreria=("cetreria", 2))),
    "daimyo": (con(SAM, SAM.samurai, lam="#1a1420", lam_hi="#2c2234", lam_lo="#0e0a12", cordon="#d8a445", tela="#120e16", tela_lo="#08060a", menpo="#2a0e0c"), (46, 52), 1.75,
               G("base", "prepara", "ataque", "abierto", "prepara", iai=("contra", 2))),
    "oni-fragua": (HUM.oni_herrero, (60, 60), 1.8, G("base", "prepara", "ataque", "prepara", "prepara", yunque=("ataque", 3))),
    "yuki-onna": (yuki_onna, (34, 34), 1.35, G("base", "prepara", "golpe", "magia", "grito", ventisca=("ventisca", 4))),
    "gran-tengu": (gran_tengu, (60, 46), 1.45, G("base", "prepara", "golpe", "magia", "grito", tornado=("tornado", 4))),
    "maestro": (lambda L, e, f: HUM.discipulo(L, e, f, MAESTRO), (36, 32), 1.35, G("base", "prepara", "ataque", "prepara", "prepara", vacio=("ataque", 3))),
    "umibozu": (umibozu, (44, 44), 1.0, G("base", "prepara", "golpe", "magia", "grito", tragar=("tragar", 4))),
    "sellado": (sellado, (48, 44), 1.0, G("base", "prepara", "golpe", "magia", "grito", tinta=("tinta", 4))),
    "kitsune": (kitsune, (52, 40), 1.25, G("base", "prepara", "golpe", "magia", "grito", zorros=("zorros", 4))),
}
CICLO = {"base", "oculto", "rueda", "aturdido", "colgado", "divide", "ventisca", "tornado", "tragar", "tinta", "zorros", "retrocede", "recarga"}


def main(ids):
    for jid in ids or JEFES:
        fn, (w, h), esc, grupos = JEFES[jid]
        raiz = RAIZ / "src" / "sprites" / f"j-{jid}"
        shutil.rmtree(raiz, ignore_errors=True)
        for grupo, (est, n) in grupos.items():
            d = raiz / grupo; d.mkdir(parents=True, exist_ok=True)
            for i in range(n):
                L = Lienzo(w, h, esc=esc)
                fn(L, est, i / n if (est in CICLO or grupo in ("base", "grito")) else i / max(1, n - 1))
                L.bajar().save(d / f"frame_{i}.png")
        print(jid, ", ".join(f"{g}×{n}" for g, (e, n) in grupos.items()))


if __name__ == "__main__":
    main(sys.argv[1:])
