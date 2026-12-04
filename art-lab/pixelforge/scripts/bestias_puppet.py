"""Títeres de las bestias (los enemigos comunes de src/js/47-48): un arquetipo de cuerpo por familia y una
ficha corta por bestia (colores, casco, arma, accesorios). Mismo método que el ronin y el ashigaru: formas
limpias a SS× y bajada por mayoría de color (paleta fija, sin antialias, SIN contorno: el contraste va adentro,
lado cercano / lado lejano).

Escala: 0.375 unidades del mundo por píxel (igual que el PJ). Cada lienzo tiene el punto de apoyo (los pies)
abajo al centro: x = ancho/2, y = alto - 1.5. Las coordenadas de las fichas están en UNIDADES DEL MUNDO,
con origen en los pies, x hacia adelante, y hacia arriba negativa (como los dibujos de 47/48-bestias).

Salida: src/sprites/b-<id>/<estado>/frame_N.png   (estados: base, prepara, ataque, + oculto/colgado/aire)
Uso:    python3 bestias_puppet.py [ids…] [--sheet hoja.png]
"""
from __future__ import annotations

import math
import sys
from collections import Counter
from pathlib import Path

from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parents[3]
SS = 6
K = 1 / 0.375          # píxeles del sprite por unidad del mundo
TAU = math.tau


def hx(h):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), int(h[6:8], 16) if len(h) >= 8 else 255)


def mezcla(c, f):
    """Aclara (f>0) u oscurece (f<0) un color hex."""
    r, g, b, _ = hx(c)
    if f >= 0:
        r, g, b = r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f
    else:
        r, g, b = r * (1 + f), g * (1 + f), b * (1 + f)
    return "#%02x%02x%02x" % (int(r), int(g), int(b))


class Lienzo:
    """Dibuja en unidades del mundo (origen en los pies) sobre un lienzo de píxeles con supersample."""

    def __init__(self, w_mundo, h_mundo, flip=1, esc=1.0):
        self.esc = esc   # escala del cuerpo (los jefes son 1.3–3 veces más grandes)
        self.pw, self.ph = max(8, int(math.ceil(w_mundo * K)) + 4), max(8, int(math.ceil(h_mundo * K)) + 4)
        self.cx, self.foot = self.pw / 2, self.ph - 1.5
        self.im = Image.new("RGBA", (self.pw * SS, self.ph * SS), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def tf(self, x, y):
        return ((self.cx + x * K * self.esc) * SS, (self.foot + y * K * self.esc) * SS)

    def poly(self, pts, col):
        if len(pts) >= 3:
            self.d.polygon([self.tf(x, y) for x, y in pts], fill=hx(col))

    def circ(self, c, r, col):
        x, y = self.tf(*c); r = r * K * SS * self.esc
        self.d.ellipse([x - r, y - r, x + r, y + r], fill=hx(col))

    def elip(self, c, rx, ry, col, rot=0.0, n=20):
        self.poly([(c[0] + math.cos(a) * rx * math.cos(rot) - math.sin(a) * ry * math.sin(rot),
                    c[1] + math.cos(a) * rx * math.sin(rot) + math.sin(a) * ry * math.cos(rot)) for a in [i * TAU / n for i in range(n)]], col)

    def linea(self, a, b, w, col):
        dx, dy = b[0] - a[0], b[1] - a[1]
        L = math.hypot(dx, dy) or 1
        nx, ny = -dy / L * w / 2, dx / L * w / 2
        self.poly([(a[0] + nx, a[1] + ny), (b[0] + nx, b[1] + ny), (b[0] - nx, b[1] - ny), (a[0] - nx, a[1] - ny)], col)
        self.circ(a, w / 2, col); self.circ(b, w / 2, col)

    def rect(self, x, y, w, h, col):
        self.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], col)

    def bajar(self):
        src = self.im.load()
        out = Image.new("RGBA", (self.pw, self.ph), (0, 0, 0, 0))
        o = out.load()
        for y in range(self.ph):
            for x in range(self.pw):
                c = Counter(src[x * SS + i, y * SS + j] for i in range(SS) for j in range(SS))
                vacio = sum(n for col, n in c.items() if col[3] == 0)
                if vacio > SS * SS * 0.55:
                    continue
                best = max(((n, col) for col, n in c.items() if col[3] > 0), default=None)
                if best:
                    o[x, y] = best[1]
        return out


def rot(v, deg):
    a = math.radians(deg)
    return (v[0] * math.cos(a) - v[1] * math.sin(a), v[0] * math.sin(a) + v[1] * math.cos(a))


def mas(a, b):
    return (a[0] + b[0], a[1] + b[1])


# =====================================================================================================
# Arquetipos. Cada uno: dibujar(L, ficha, estado, f) con f en [0, 1) (fase del ciclo).
# =====================================================================================================
def ojo(L, p, col="#ff5a3c", r=0.45):
    L.circ(p, r, col)


def humanoide(L, s, est, f):
    """Soldado, monje, ninja, minero…: piernas, torso, cabeza con tocado y un arma."""
    alto = s.get("alto", 14) / 14
    camina = est == "base" and s.get("camina", True)
    ph = f * TAU
    agacha = 1.2 if est == "prepara" else 0
    lean = 8 if est == "ataque" else (-4 if est == "prepara" else 0)
    cad = (0, -5.6 * alto + agacha + (0 if camina or est != "base" else math.sin(ph) * .3))   # quieto: respira
    piel, ropa, ropa_lo = s.get("piel", "#120a08"), s["ropa"], s.get("ropa_lo", mezcla(s["ropa"], -.4))
    pier, pier_lo = s.get("piernas", mezcla(ropa, -.45)), s.get("piernas_lo", mezcla(ropa, -.65))
    # piernas (lejana primero)
    for k, near in ((1, False), (0, True)):
        sw = math.sin(ph + k * math.pi) * (5.5 if camina else 0) * (1 if near else -1) if camina else (6 if est == "ataque" and near else -6 if est == "ataque" else 0)
        rod = mas(cad, rot((0, 3.0 * alto), -sw))
        pie = mas(rod, rot((0, 2.8 * alto), -sw * .4))
        col = pier if near else pier_lo
        L.linea(cad, rod, 1.9 * alto, col); L.linea(rod, pie, 1.6 * alto, col)
        L.linea(pie, mas(pie, (1.3, 0)), 0.9, "#0e0b0a")
    hombro = mas(cad, rot((0, -5.8 * alto), lean))
    # capa / cosas en la espalda
    if s.get("espalda"):
        s["espalda"](L, hombro, cad, est, f)
    # torso
    tw = s.get("ancho", 3.8) * alto
    L.poly([mas(cad, (-tw * .55, 0.6)), mas(hombro, (-tw * .5, 0)), mas(hombro, (tw * .5, 0)), mas(cad, (tw * .6, 0.6))], ropa)
    L.poly([mas(cad, (-tw * .55, 0.6)), mas(hombro, (-tw * .5, 0)), mas(hombro, (-tw * .05, 0)), mas(cad, (-tw * .05, 0.6))], ropa_lo)
    if s.get("placas"):
        for k in range(3):
            y = hombro[1] + 1.1 + k * 1.7 * alto
            L.rect(hombro[0] - tw * .5, y, tw, .55, s["placas"])
    if s.get("faja"):
        L.rect(cad[0] - tw * .55, cad[1] - 1.6, tw * 1.1, .9, s["faja"])
    if s.get("hombreras"):
        L.elip(mas(hombro, (-tw * .45, .9)), 1.6, 1.3, s["hombreras"]); L.elip(mas(hombro, (tw * .45, .9)), 1.6, 1.3, s["hombreras"])
    # cabeza (el leñador no tiene)
    cab = mas(hombro, rot((0.6, -2.0 * alto), lean))
    if s.get("sin_cabeza"):
        L.elip(mas(hombro, (0, -.2)), 1.6 * alto, .7, mezcla(ropa, -.5))
        if s.get("arma"):
            s["arma"](L, mas(hombro, rot((2.6 * alto, 2.4 * alto), -10)), -35, est, f)
        return
    L.circ(cab, 2.1 * alto, piel)
    if s.get("cara"):
        L.elip(mas(cab, (1.0, .2)), 1.2, .8, s["cara"])
    ojo(L, mas(cab, (1.3, -.1)), s.get("ojo", "#ff5a3c"), .42 * alto)
    tocado = s.get("tocado")
    if tocado:
        tocado(L, cab, alto, est, f)
    # brazo y arma (adelante)
    ang = {"base": s.get("arma_ang", -35), "prepara": s.get("arma_prep", -120), "ataque": s.get("arma_atq", 5)}.get(est, -35)
    mano = mas(hombro, rot((2.6 * alto, 2.4 * alto), ang * .3))
    L.linea(mas(hombro, (tw * .3, .8)), mano, 1.3 * alto, ropa)
    if s.get("arma"):
        s["arma"](L, mano, ang, est, f)


def cuadrupedo(L, s, est, f):
    """Perro, lobo, komainu, salamandra…: cuerpo, cuatro patas, cabeza con hocico, cola."""
    ph = f * TAU * (1.6 if est == "ataque" else 1)
    largo, alto = s.get("largo", 7), s.get("alto", 3.2)
    y0 = -s.get("patas", 5) - (0 if est != "prepara" else -1)
    col, lo, hi = s["color"], mezcla(s["color"], -.45), s.get("panza", mezcla(s["color"], .25))
    estira = 1.25 if est == "ataque" else 1
    for k, (dx, near) in enumerate(((-largo * .55, False), (largo * .45, False), (-largo * .45, True), (largo * .55, True))):
        sw = math.sin(ph + k * 1.7) * (32 if est != "prepara" else 0)
        base = (dx * estira, y0 + alto * .4)
        pie = mas(base, rot((0, s.get("patas", 5)), sw))
        L.linea(base, pie, s.get("grosor_pata", 1.5), col if near else lo)
    L.elip((0, y0), largo * estira, alto, col)
    L.elip((0, y0 + alto * .45), largo * .7 * estira, alto * .45, hi)
    L.elip((-largo * .2, y0 - alto * .3), largo * .7, alto * .35, mezcla(col, -.2))
    # cola
    cola = s.get("cola", 4)
    if cola:
        a = mas((-largo * estira, y0 - alto * .2), (0, 0))
        b = mas(a, rot((-cola, -cola * .6), math.sin(ph) * 15))
        L.linea(a, b, s.get("grosor_cola", 1.2), col)
    # cabeza
    cab = (largo * estira + 1.2, y0 - alto * (1.1 if est == "prepara" else .9))
    L.elip(cab, s.get("cabeza", 2.6), s.get("cabeza", 2.6) * .8, col)
    hocico = s.get("hocico", 2.6)
    L.poly([mas(cab, (1, -.8)), mas(cab, (1 + hocico, .2)), mas(cab, (1, 1.2))], col)
    if s.get("orejas", True):
        L.poly([mas(cab, (-1.2, -1.4)), mas(cab, (-.4, -3.6)), mas(cab, (.5, -1.6))], lo)
    if est in ("prepara", "ataque"):
        L.rect(cab[0] + 1.4, cab[1] + .8, hocico * .8, .45, "#f0e8e0")
    ojo(L, mas(cab, (1.1, -.6)), s.get("ojo", "#ff5033"), .45)
    if s.get("collar"):
        L.rect(cab[0] - 2, cab[1] + .4, .9, 2.4, s["collar"])
    if s.get("extra"):
        s["extra"](L, cab, y0, est, f)


def ave(L, s, est, f):
    """Cuervo, halcón, garza, murciélago, avispa…: cuerpo, alas que baten, pico."""
    tam = s.get("tam", 1)
    ph = f * TAU
    y0 = -s.get("altura", 4) * tam
    col, lo = s["color"], mezcla(s["color"], -.35)
    picada = est == "ataque"
    inc = 25 if picada else 0
    bat = -.15 if picada else math.sin(ph) * .9
    cuerpo = (0, y0)
    for lado, colA in ((-1, lo), (1, s.get("ala", col))):   # ala lejana, cercana
        base = mas(cuerpo, (-1 * tam, -.6 * tam))
        punta = mas(base, rot((-7 * tam, -6 * tam * (1 if lado > 0 else .7)), bat * 40 * lado + inc))
        codo = mas(base, rot((-3.5 * tam, -4 * tam), bat * 20 * lado + inc))
        L.poly([base, codo, punta, mas(codo, (-1 * tam, 2 * tam)), mas(base, (-2.5 * tam, .8 * tam))], colA)
    L.elip(cuerpo, 4.6 * tam, 2.4 * tam, col, math.radians(inc))
    cab = mas(cuerpo, rot((4 * tam, -1.6 * tam), inc))
    L.circ(cab, 1.8 * tam, col)
    if s.get("cuello"):
        L.linea(mas(cuerpo, (2 * tam, -.6 * tam)), cab, 1.2 * tam, col)
    L.poly([mas(cab, (1, -.4 * tam)), mas(cab, (1 + s.get("pico", 3) * tam, .2)), mas(cab, (1, .7 * tam))], s.get("pico_col", "#c8a050"))
    L.poly([mas(cuerpo, (-3.5 * tam, -.4)), mas(cuerpo, (-7 * tam, -1.4)), mas(cuerpo, (-6.5 * tam, 1.4))], col)
    if s.get("patas_largas"):
        for k in (0, 1):
            L.linea(mas(cuerpo, (-1 + k * 1.4, 1.5 * tam)), mas(cuerpo, (-3 + k * 1.4, 6 * tam)), .5, "#2a2a30")
    ojo(L, mas(cab, (.8, -.5)), s.get("ojo", "#ff7a3c"), .45 * tam)


def segmentos(L, s, est, f):
    """Serpiente, gusano, anguila: cadena de círculos ondulantes con cabeza."""
    n, r = s.get("n", 9), s.get("r", 1.8)
    ph = f * TAU
    y0 = -s.get("altura", r + .6)
    sube = (2.5 if est == "prepara" else 0)
    for i in range(n, -1, -1):
        x = -s.get("largo", 8) + i * s.get("paso", 1.9)
        y = y0 + math.sin(ph - i * .8) * s.get("onda", 1.3) - (sube if i == n else 0)
        col = s["color"] if i % 2 else s.get("color2", mezcla(s["color"], .2))
        L.circ((x, y), r * (1.25 if i == n else 1 - (n - i) * .03), col)
        if i % 3 == 0 and s.get("anillos"):
            L.rect(x - .25, y - r * .8, .5, r * 1.6, s["anillos"])
        if i == n:
            ojo(L, (x + r * .6, y - r * .4), s.get("ojo", "#ffdc50"), .45)
            if est == "ataque":
                L.linea((x + r, y + .2), (x + r + 2.5, y + .6), .4, "#c8382a")


def arana(L, s, est, f):
    ph = f * TAU * 1.5
    col = s["color"]
    y0 = -s.get("altura", 4.5)
    for i in range(4):
        for lado, cl in ((-1, mezcla(col, -.4)), (1, mezcla(col, -.2))):
            x0 = lado * (1 + i * .6)
            sw = math.sin(ph + i * 1.3 + (0 if lado > 0 else 2)) * 1.2
            rod = (x0 + lado * (3 + i * .8), y0 - 2.5 + sw)
            pie = (x0 + lado * (4.5 + i * 1.2), 0)
            L.linea((x0, y0), rod, .8, cl); L.linea(rod, pie, .7, cl)
    L.elip((-1.6 * s.get("tam", 1), y0), 4.2 * s.get("tam", 1), 3 * s.get("tam", 1), col)
    L.elip((-2, y0 - .5), 1.8, 1.1, s.get("marca", "#7a3a2a"))
    L.circ((2.5, y0 + .4), 2.1, mezcla(col, -.25))
    for k in range(3):
        ojo(L, (3.4 + (k % 2) * .5, y0 - .2 + k * .4), "#ff3c3c", .3)


def flama(L, s, est, f):
    """Fuegos fatuos, chispas, colmena de onibi: llamas que titilan."""
    ph = f * TAU
    n = s.get("n", 1)
    for i in range(n):
        a = ph + i * TAU / n
        c = (math.cos(a) * s.get("orbita", 0), -s.get("altura", 6) + math.sin(a) * s.get("orbita", 0) * .7)
        tam = s.get("tam", 1)
        fl = math.sin(ph * 3 + i) * .6
        L.poly([mas(c, (0, -6 * tam - fl)), mas(c, (3.2 * tam, -1.5 * tam)), mas(c, (2.4 * tam, 2 * tam)), mas(c, (0, 3 * tam)),
                mas(c, (-2.4 * tam, 2 * tam)), mas(c, (-3.2 * tam, -1.5 * tam))], s["color"])
        L.elip(mas(c, (0, .6 * tam)), 1.8 * tam, 2.2 * tam, s.get("nucleo", "#e4fff7"))
        if s.get("ojos", True):
            L.elip(mas(c, (-.8 * tam, .4 * tam)), .35 * tam, .6 * tam, "#0d2a26"); L.elip(mas(c, (.8 * tam, .4 * tam)), .35 * tam, .6 * tam, "#0d2a26")


# ---------------- tocados y armas (para humanoides) ----------------
def jingasa(col="#1c1d2b", borde="#a12a1e"):
    def t(L, cab, alto, est, f):
        L.poly([mas(cab, (-6.2 * alto, -1)), mas(cab, (0, -4.6 * alto)), mas(cab, (6.2 * alto, -1)), mas(cab, (0, -1.6 * alto))], col)
        L.rect(cab[0] - 6 * alto, cab[1] - 1.2, 12 * alto, .4, borde)
    return t


def kasa(col="#a08050"):
    def t(L, cab, alto, est, f):
        L.poly([mas(cab, (-6 * alto, -.6)), mas(cab, (0, -5 * alto)), mas(cab, (6 * alto, -.6))], col)
        L.rect(cab[0] - 6 * alto, cab[1] - .9, 12 * alto, .5, mezcla(col, -.4))
    return t


def kabuto(col="#2a2438", cuernos="#d8a445"):
    def t(L, cab, alto, est, f):
        L.elip(mas(cab, (0, -1.4 * alto)), 3.2 * alto, 2.2 * alto, col)
        L.rect(cab[0] - 3.6 * alto, cab[1] - .6 * alto, 7.2 * alto, 1, mezcla(col, -.3))
        L.poly([mas(cab, (-.4, -3 * alto)), mas(cab, (-3, -6.4 * alto)), mas(cab, (.4, -3.4 * alto)), mas(cab, (3.4, -6.4 * alto)), mas(cab, (1.2, -3 * alto))], cuernos)
    return t


def capucha(col="#e8e4d8"):
    def t(L, cab, alto, est, f):
        L.elip(mas(cab, (-.6, -.6)), 2.9 * alto, 2.9 * alto, col)
        L.elip(mas(cab, (1.2, .1)), 1.4, 1.1, "#100c10")
    return t


def mascara_ninja(col="#2c2c42", banda="#7a4a8a"):
    def t(L, cab, alto, est, f):
        L.circ(cab, 2.2 * alto, col)
        L.rect(cab[0] + .4, cab[1] - .8, 2, 1, "#d8b89a")
        L.rect(cab[0] - 2.4, cab[1] - 2.2, 4.8, .8, banda)
        ola = math.sin(f * TAU) * 1.4
        L.linea(mas(cab, (-2.2, -1.8)), mas(cab, (-7, -1 + ola)), .7, banda)
    return t


def calavera_casco(col="#5a4a30"):
    def t(L, cab, alto, est, f):
        L.circ(cab, 2.2 * alto, "#d8d0c0")
        L.circ(mas(cab, (1, -.2)), .7, "#1a1414"); L.circ(mas(cab, (-.4, -.2)), .6, "#1a1414")
        L.elip(mas(cab, (-.2, -1.8 * alto)), 3 * alto, 1.2 * alto, col)
        L.circ(mas(cab, (2.4, -2 * alto)), .9, "#ffd890")
    return t


def lanza(largo=20, punta="#e8eef5"):
    def a(L, mano, ang, est, f):
        d = rot((1, 0), ang * .35 if est != "prepara" else -10)
        cola, tip = mas(mano, (-d[0] * 6, -d[1] * 6)), mas(mano, (d[0] * largo * .6, d[1] * largo * .6))
        L.linea(cola, tip, .8, "#7a5a36")
        L.poly([tip, mas(tip, rot((3.5, -1), ang * .35)), mas(tip, rot((3.5, 1), ang * .35))], punta)
    return a


def katana(largo=12, hoja="#e8eef5"):
    def a(L, mano, ang, est, f):
        d = rot((1, 0), ang)
        L.linea(mas(mano, (-d[0] * 2, -d[1] * 2)), mano, 1.1, "#1a1418")
        L.circ(mano, .6, "#d8a445")
        L.linea(mano, mas(mano, (d[0] * largo, d[1] * largo)), .7, hoja)
    return a


def arco():
    def a(L, mano, ang, est, f):
        tensa = 1 if est == "prepara" else 0
        for k in range(9):
            t0, t1 = -1.1 + k * .275, -1.1 + (k + 1) * .275
            L.linea(mas(mano, (math.cos(t0) * 6.5 + 1, math.sin(t0) * 6.5)), mas(mano, (math.cos(t1) * 6.5 + 1, math.sin(t1) * 6.5)), .9, "#5a3a1c")
        L.linea(mas(mano, (3.6, -5.8)), mas(mano, (-1 - tensa * 2.5, 0)), .3, "#d8d0c0"); L.linea(mas(mano, (-1 - tensa * 2.5, 0)), mas(mano, (3.6, 5.8)), .3, "#d8d0c0")
        if tensa:
            L.linea(mas(mano, (-3.5, 0)), mas(mano, (7, 0)), .5, "#c8b088")
    return a


def arcabuz():
    def a(L, mano, ang, est, f):
        ap = est == "prepara"
        d = rot((1, 0), 0 if ap else 28)
        L.linea(mas(mano, (-d[0] * 4, -d[1] * 4)), mano, 1.6, "#4a3020")
        L.linea(mano, mas(mano, (d[0] * 12, d[1] * 12)), .9, "#2a2a30")
        if ap:
            L.circ(mas(mano, (-1, -1.4)), .7, "#ffd080")
    return a


def naginata(largo=22):
    def a(L, mano, ang, est, f):
        d = rot((1, 0), ang * .6)
        cola, tip = mas(mano, (-d[0] * 6, -d[1] * 6)), mas(mano, (d[0] * largo * .6, d[1] * largo * .6))
        L.linea(cola, tip, .8, "#5a3a20")
        L.poly([tip, mas(tip, rot((5, -2.2), ang * .6)), mas(tip, rot((6.5, .2), ang * .6)), mas(tip, rot((0, 1), ang * .6))], "#e8eef5")
    return a


def martillo(cabeza="#3a3a44", mango="#5a3a20", tam=1):
    def a(L, mano, ang, est, f):
        d = rot((1, 0), ang)
        p = mas(mano, (d[0] * 8 * tam, d[1] * 8 * tam))
        L.linea(mano, p, .9, mango)
        n = rot((0, 1), ang)
        L.poly([mas(p, (n[0] * -3 * tam, n[1] * -3 * tam)), mas(p, (n[0] * -3 * tam + d[0] * 3.5 * tam, n[1] * -3 * tam + d[1] * 3.5 * tam)),
                mas(p, (n[0] * 3 * tam + d[0] * 3.5 * tam, n[1] * 3 * tam + d[1] * 3.5 * tam)), mas(p, (n[0] * 3 * tam, n[1] * 3 * tam))], cabeza)
    return a


def pico_minero():
    def a(L, mano, ang, est, f):
        d = rot((1, 0), ang)
        p = mas(mano, (d[0] * 8, d[1] * 8))
        L.linea(mano, p, .9, "#6a4a2c")
        n = rot((0, 1), ang)
        L.linea(mas(p, (n[0] * -3.5, n[1] * -3.5)), mas(p, (n[0] * 3.5 + d[0], n[1] * 3.5 + d[1])), .9, "#9a9aa8")
    return a


def baston(col="#6a5a40", remate="#d8a445"):
    def a(L, mano, ang, est, f):
        d = rot((1, 0), -80 + ang * .2)
        L.linea(mas(mano, (-d[0] * 6, -d[1] * 6)), mas(mano, (d[0] * 8, d[1] * 8)), .8, col)
        L.circ(mas(mano, (d[0] * 8, d[1] * 8)), 1, remate)
    return a


def ofuda_mano():
    def a(L, mano, ang, est, f):
        L.rect(mano[0] + .5, mano[1] - 2.5, 3, 5, "#efe4c8"); L.rect(mano[0] + 1.6, mano[1] - 2, .8, 4, "#c8382a")
    return a


def farol_vara():
    def a(L, mano, ang, est, f):
        arriba = est == "prepara"
        p = mas(mano, (3, -6 if arriba else -2))
        L.linea(mano, p, .6, "#3a2a1a"); L.linea(p, mas(p, (0, 2.5)), .3, "#3a2a1a")
        L.elip(mas(p, (0, 4.8)), 2.2, 2.6, "#f0c070"); L.rect(p[0] - 1.6, p[1] + 2.3, 3.2, .5, "#2a1a10")
    return a


def kunai():
    def a(L, mano, ang, est, f):
        d = rot((1, 0), ang)
        L.linea(mano, mas(mano, (d[0] * 4, d[1] * 4)), .8, "#c8ccd8")
        if est == "ataque":
            L.linea(mano, mas(mano, (d[0] * 9, d[1] * 9)), .7, "#e8eef5")
    return a


def aljaba(L, hombro, cad, est, f):
    L.rect(hombro[0] - 4, hombro[1], 1.8, 5.5, "#5a3a1c"); L.rect(hombro[0] - 3.8, hombro[1] - 1.6, .4, 2, "#d8d0c0"); L.rect(hombro[0] - 3, hombro[1] - 1.8, .4, 2, "#d8d0c0")


def capa(col):
    def e(L, hombro, cad, est, f):
        ola = math.sin(f * TAU) * 1.5
        L.poly([mas(hombro, (-1, 0)), mas(hombro, (-6 + ola, 2)), mas(cad, (-5 + ola, 1)), mas(cad, (-1, 0))], col)
    return e


def caparazon(L, hombro, cad, est, f):
    L.elip(mas(hombro, (-2.6, 2.4)), 3.6, 4.4, "#6a5a3a")
    L.linea(mas(hombro, (-5, .4)), mas(hombro, (-1, 4.4)), .35, "#3a3020"); L.linea(mas(hombro, (-5, 4.4)), mas(hombro, (-1, .4)), .35, "#3a3020")


def tambor_espalda(L, hombro, cad, est, f):
    L.elip(mas(hombro, (-4, 1)), 3.6, 4.2, "#6a2a1a"); L.elip(mas(hombro, (-4, 1)), 2.4, 3.2, "#e8dcc0")


# ---------------- especiales ----------------
def kodama(L, s, est, f):
    tilt = math.sin(f * TAU) * (.3 if est == "prepara" else .12)
    L.poly([(-3, 0), (-3.5, -6), (-2, -6.5), (2, -6.5), (3.5, -6), (3, 0)], "#e8f0e0")
    L.poly([(-3, 0), (-3.5, -6), (-2, -6.5), (-.5, -6.5), (-.5, 0)], "#c8d4c0")
    c = mas((0, -9), rot((0, 0), 0))
    L.elip(c, 4.2, 4.6, "#f4faf0", tilt)
    for (x, y, rx, ry) in ((-1.4, -1.6, .7, 1.1), (1.6, -1.6, .7, 1.1), (.2, 1, .6, .9)):
        L.elip(mas(c, rot((x, y), math.degrees(tilt))), rx, ry, "#1a2a20")
    L.linea((2.5, -4), (5, -3 - (2 if est == "prepara" else 0)), .9, "#e8f0e0")


def rana(L, s, est, f):
    aire = est == "aire"
    col = s["color"]
    if aire:
        L.linea((-5, -3), (-9, -1), 1.6, mezcla(col, -.3))
    else:
        L.elip((-4, -2), 3.4, 2.2, mezcla(col, -.3))
    L.elip((0, -5 - (1 if aire else 0)), 6.5, 4.6, col)
    inf = 1 + (math.sin(f * TAU) * .25 if est == "base" else 0)
    L.elip((2, -3.6), 4, 2.4 * inf, "#c8d090")
    for x in (3.5, .2):
        L.circ((x, -9.2), 2.1, col); L.circ((x + .3, -9.4), 1.3, "#e0d060"); L.rect(x - .3, -9.7, 1.2, .5, "#1a1a10")
    L.rect(3, -5, 3.5, .5, mezcla(col, -.5))


def mono(L, s, est, f):
    aire = est == "aire"
    col, cara = s["color"], "#d86a5a"
    L.linea((-3, -5), (-6, -11 + math.sin(f * TAU) * 1.5), 1, mezcla(col, -.3))   # cola
    for k in (0, 1):
        L.linea((-1 + k * 2, -4), (-2 + k * 3, 0 if not aire else -2), 1.6, mezcla(col, -.35))
    L.elip((0, -6.5), 4, 3.6, col); L.elip((.5, -6), 2.4, 2.4, mezcla(col, .3))
    L.circ((2.5, -10.5), 3, col); L.elip((3.6, -10.2), 1.9, 1.8, cara); L.circ((.5, -12.6), 1, col)
    ojo(L, (4.2, -10.8), "#2a140a", .35)
    L.linea((1, -8), (6 if aire else 4.5, -12 if aire else -5), 1.3, col)


def tanuki_disfraz(L, s, est, f):
    if est == "oculto":   # el jizō de piedra… con cola
        L.rect(-3.5, -9, 7, 9, "#6a6a72"); L.rect(-3.5, -9, 2, 9, "#5a5a62"); L.circ((0, -10.5), 3.2, "#6a6a72")
        L.rect(-3.7, -8, 7.4, 2, "#c8382a"); L.elip((-5, -1.5), 2.5, 1.4, "#5a4030", -.4)
        return
    tam = s.get("tam", 1)
    col = "#6a4a30"
    for k in (-1, 1):
        L.linea((k * 2.5 * tam, -3 * tam), (k * 2.5 * tam, 0), 2 * tam, "#2a1c14")
    L.elip((-6 * tam, -4 * tam), 3 * tam, 2 * tam, "#4a3020", .5)
    L.elip((0, -6 * tam), 5.5 * tam, 5 * tam, col); L.elip((.8 * tam, -5 * tam), 3.2 * tam, 3.6 * tam, "#c8b08a")
    L.circ((3 * tam, -11 * tam), 3.4 * tam, col); L.elip((3.8 * tam, -11 * tam), 2.4 * tam, 1.3 * tam, "#1a120c")
    ojo(L, (4.6 * tam, -11.2 * tam), "#ffe696", .4 * tam)
    L.circ((1 * tam, -14 * tam), 1.1 * tam, col); L.circ((4.8 * tam, -14 * tam), 1.1 * tam, col)
    L.elip((-3 * tam, -12.5 * tam), 2.5 * tam, .6 * tam, "#6f9a4c", -.4)


def kakashi(L, s, est, f):
    gira = math.cos(f * TAU * 2) if est == "ataque" else 1
    L.rect(-.7, -12, 1.4, 12, "#5a4028")
    L.rect(-8 * gira, -11.6, 16 * gira, 1.2, "#5a4028")
    for sgn in (-1, 1):
        L.poly([(sgn * 7 * gira, -12), (sgn * 9.5 * gira, -13.5), (sgn * 9.5 * gira, -8.5)], "#c8b070")
    L.poly([(-4 * gira, -12.5), (4 * gira, -12.5), (3 * gira, -5), (-3 * gira, -5)], "#4a5a8a")
    L.rect(-3.5 * abs(gira), -10, 7 * abs(gira), 1, "#8a3a2a")
    L.circ((0, -14), 2.6, "#e8dcc0")
    for x in (-1.2, .9):
        L.rect(x - .4, -14.5, .9, .9, "#1a1414")
    L.poly([(-6, -15.4), (0, -20), (6, -15.4)], "#c8a860")
    if est == "prepara":
        ojo(L, (.9, -14), "#ff5a3c", .45)


def bola(L, s, est, f):
    a = f * TAU
    L.circ((0, -7), 7, "#e8eef8"); L.circ((2, -5), 4.4, "#c8d4e8")
    for (x, y, col, r) in ((-1, -12, "#5a4a3a", 1), (4, -6, "#5a4a3a", .9), (-4, -5, "#7a7a80", 1.2)):
        p = rot((x, y + 7), math.degrees(a)); L.circ((p[0], p[1] - 7), r, col)


def sierra(L, s, est, f):
    a = f * TAU
    for i in range(8):
        b = a + i * TAU / 8
        L.poly([(math.cos(b) * 4, -5 + math.sin(b) * 4), (math.cos(b + .25) * 8, -5 + math.sin(b + .25) * 8), (math.cos(b + .4) * 5, -5 + math.sin(b + .4) * 5)], "#c8b070")
    L.circ((0, -5), 4.5, "#8a6a3a"); L.circ((0, -5), 3, "#7a5a30"); L.circ((0, -5), 1.4, "#3a2a1a")


def golem(L, s, est, f):
    col = s["color"]
    L.rect(-5, -5, 3.5, 5, mezcla(col, -.3)); L.rect(1.5, -5, 3.5, 5, mezcla(col, -.3))
    L.poly([(-7, -5), (-6, -15), (5, -16), (7, -5)], col)
    L.poly([(-7, -5), (-6, -15), (-1, -15.5), (-1, -5)], mezcla(col, -.2))
    L.elip((0, -17), 3.6, 2.6, mezcla(col, .15))
    for (a, b) in (((-4, -13), (-1, -10)), ((-1, -10), (-3, -7)), ((2, -14), (4, -9))):
        L.linea(a, b, .55, s.get("veta", "#ff7a30"))
    L.circ((1.5, -17.2), .8, "#ffb060")
    ang = {"prepara": -110, "ataque": 30}.get(est, -10)
    m = mas((5, -12), rot((9, 0), ang)); L.linea((5, -12), m, 4, col); L.elip(m, 3.4, 3, mezcla(col, .15))


def yeti(L, s, est, f):
    ph = f * TAU
    for k in (-1, 1):
        L.linea((k * 3, -6), (k * 3 + math.sin(ph + k) * 2, 0), 4, "#b8c0cc")
    L.elip((0, -12), 8, 7.5, "#d8dee8"); L.elip((-2, -12), 5, 6, "#c8d0dc")
    for i in range(6):
        L.circ((-6 + i * 2.4, -18 + math.sin(i) * 1.5), 2, "#e8eef5")
    L.elip((4, -14), 2.8, 2.4, "#6a7a8a"); ojo(L, (5, -14.6), "#50b4ff", .45); L.rect(3.4, -12.6, 2.6, .7, "#e8eef5")
    ang = {"prepara": -150, "ataque": 40}.get(est, 10)
    m = mas((5, -12), rot((10, 0), ang)); L.linea((5, -12), m, 4.4, "#d8dee8"); L.circ(m, 2.2, "#6a7a8a")


def murcielago(L, s, est, f):
    if est == "colgado":
        L.elip((0, -3.5), 2.4, 3.4, "#1e1824")
        L.poly([(-2.4, -6), (-3.5, -3), (-1.5, 0), (1.5, 0), (3.5, -3), (2.4, -6)], "#2a2232")
        ojo(L, (.8, -1.2), "#ff5050", .35)
        return
    a = math.sin(f * TAU * 2)
    y = -4
    L.elip((0, y), 2.4, 2.8, "#1e1824")
    for sgn, col in ((-1, "#16121c"), (1, "#2a2232")):
        L.poly([(sgn * 1.5, y - 1), (sgn * 5, y - 2 - 4 * a), (sgn * 8, y - 1 - 3 * a), (sgn * 6.5, y + 1), (sgn * 4.5, y + .2), (sgn * 3, y + 1.5)], col)
    L.poly([(-1.4, y - 2), (-1.6, y - 4), (-.4, y - 2.6)], "#1e1824"); L.poly([(1.4, y - 2), (1.6, y - 4), (.4, y - 2.6)], "#1e1824")
    ojo(L, (1, y - .6), "#ff5050", .35)


def bicho(L, s, est, f):
    """Avispa, langosta: cuerpito con alas que zumban."""
    a = math.sin(f * TAU * 4)
    y = -s.get("altura", 3)
    L.elip((-.5, y - 2.2), 2.2, .9 + a * .3, "#e6f0ff", .3); L.elip((.8, y - 2.2), 2, .8 - a * .3, "#d0dcf0", -.3)
    L.elip((-1, y), 2.8, 1.8, s["color"])
    for x in s.get("rayas", []):
        L.rect(x, y - 1.6, .8, 3.2, "#1a140a")
    L.circ((2.3, y - .2), 1.4, s.get("cabeza", "#1a140a"))
    if s.get("aguijon"):
        L.poly([(-3.6, y - .4), (-5.5, y + .2), (-3.6, y + .7)], "#1a140a")
    if s.get("patas"):
        L.linea((-1, y + .8), (-3, y + 2.5), .5, s["color"]); L.linea((-3, y + 2.5), (-4, y + 1), .5, s["color"])


def ofuda(L, s, est, f):
    r = math.sin(f * TAU) * 12
    pts = [rot(p, r) for p in ((-3, -10), (3, -10), (3, 0), (-3, 0))]
    L.poly([(x, y - 1) for x, y in pts], "#efe4c8")
    L.poly([(x * .2, y - 1) for x, y in pts], "#e0d4b4")
    a, b = rot((-2, -9), r), rot((2, -9), r); L.linea((a[0], a[1] - 1), (b[0], b[1] - 1), .9, "#c8382a")
    m0, m1 = rot((0, -8), r), rot((0, -2), r); L.linea((m0[0], m0[1] - 1), (m1[0], m1[1] - 1), .7, "#c8382a")
    ojo(L, rot((1, -6.5), r), "#ff3c3c", .35)


def pez(L, s, est, f):
    y = -4.5
    L.elip((0, y), 6, 4.2, "#1a1e2a"); L.elip((-1, y + 1.2), 4, 2, "#2a3040")
    L.poly([(-5, y), (-9, y - 3 + math.sin(f * TAU)), (-9, y + 3 + math.sin(f * TAU))], "#1a1e2a")
    for i in range(4):
        L.poly([(3 + i, y + .8), (3.5 + i, y + 2.4), (4 + i, y + .8)], "#e8e8f0")
    L.linea((1, y - 3.8), (5, y - 8), .5, "#2a3040"); L.linea((5, y - 8), (8, y - 6), .5, "#2a3040")
    L.circ((8, y - 5.6), 1.6, "#f0fff8"); ojo(L, (3, y - 1.4), "#fff0c8", .5)


def nada(L, s, est, f):
    ph = f * TAU
    L.poly([(math.cos(i / 16 * TAU) * (6.5 + math.sin(i / 16 * TAU * 3 + ph) * 1.2), -7 + math.sin(i / 16 * TAU) * (6.5 + math.sin(i / 16 * TAU * 3 + ph) * 1.2)) for i in range(16)], "#000000")
    for i in range(12):
        a, b = i / 12 * TAU, (i + 1) / 12 * TAU
        L.linea((math.cos(a) * 3.2, -7 + math.sin(a) * 3.2), (math.cos(b) * 3.2, -7 + math.sin(b) * 3.2), .45, "#c8283a")


def tronera(L, s, est, f):
    L.rect(-6, -14, 12, 14, "#3a3c54"); L.rect(-6, -14, 12, 14 * .2, "#44465e")
    for k in range(3):
        L.rect(-6, -14 + k * 4.7, 12, .5, "#2a2c40")
    L.rect(-1.6, -12, 3.2, 8, "#08080e")
    asoma = 1 if est == "prepara" else .3
    ojo(L, (.9, -9.5 + (1 - asoma)), "#ff5a3c", .45); ojo(L, (-.6, -9.5 + (1 - asoma)), "#ff5a3c", .38)
    if est == "prepara":
        L.linea((0, -8), (6, -8), .7, "#c8b088")


def humano_oculto(base_fn, oculto_fn):
    def d(L, s, est, f):
        if est == "oculto":
            oculto_fn(L, s, f); return
        base_fn(L, s, est, f)
    return d


def ceniza_monticulo(L, s, f):
    L.elip((0, -.5), 7, 2.6, "#3a3438")
    for i in range(3):
        L.circ((-3 + i * 3, -1.2 + math.sin(f * TAU + i) * .3), .5, "#ff7a3c")


def tierra_monticulo(L, s, f):
    for i in range(4):
        L.circ((-5 + i * 3.4, -.6 - abs(math.sin(f * TAU + i)) * .8), 1.4, "#4a4040")


def hielo_estatua(L, s, f):
    humanoide(L, dict(s, ropa="#9ab8d8", piel="#b8d0e8", ojo="#b8d0e8", piernas="#8aa8c8", piernas_lo="#7a98b8", arma=None, tocado=kasa("#c8dcf0")), "base", 0)
    L.poly([(-4.6, 0), (-4.6, -16), (5, -16), (5, 0)], "#dcecff")
    L.poly([(-4, -16), (-3, -12), (-2, -16)], "#f0f8ff")


def agua_superficie(L, s, f):
    L.elip((0, -1), 6, 1.5, "#4a8890"); L.elip((0, -1.3), 4, .8, "#7ac8d0")


# ---------------- las fichas ----------------
H = humanoide
F = {
    # Aldea
    "arquero": (H, dict(ropa="#6a3426", placas="#a65a3e", tocado=jingasa(), arma=arco(), espalda=aljaba, arma_ang=0, arma_prep=0, arma_atq=0), 12, 16),
    "perro": (cuadrupedo, dict(color="#2a1c18", panza="#4a2e26", collar="#c8382a"), 18, 11),
    "cuervo": (ave, dict(color="#1a1820", ala="#2c2a36", altura=4, ojo="#ff7838"), 16, 12),
    "aldeano": (humano_oculto(H, ceniza_monticulo), dict(ropa="#4a4448", piel="#5a5458", ojo="#ff8c3c", faja=None, arma=None, camina=True, arma_ang=-20, arma_prep=-60, arma_atq=10), 10, 15),
    # Bosque
    "kodama": (kodama, dict(), 10, 14),
    "saru": (mono, dict(color="#5a3a24"), 11, 14),
    "serpiente": (segmentos, dict(color="#4a7a34", color2="#6f9a4c", anillos="#2a4a1c", n=8, r=1.8), 18, 7),
    "shinobi": (H, dict(ropa="#34463c", piel="#34463c", tocado=mascara_ninja("#34463c", "#7aa06a"), arma=katana(10), ojo="#281e1e", arma_prep=-60, arma_atq=-10), 12, 16),
    "tanuki": (tanuki_disfraz, dict(), 13, 16),
    "avispa": (bicho, dict(color="#e8b030", rayas=[-2.6, -1], aguijon=True), 7, 7),
    # Cuevas
    "murcielago": (murcielago, dict(), 18, 8),
    "arana": (arana, dict(color="#2a1e24"), 16, 9),
    "colmena": (flama, dict(color="#7fd6c2", n=3, orbita=4, tam=.65, altura=6), 14, 14),
    "gusano": (humano_oculto(segmentos, tierra_monticulo), dict(color="#5a504c", color2="#6e6460", n=7, r=2.5, largo=7, paso=2.2, ojo="#ff7838"), 17, 9),
    "minero": (H, dict(ropa="#4a4038", piel="#d8d0c0", tocado=calavera_casco(), arma=pico_minero(), arma_prep=-140, arma_atq=40, ojo="#1a1414"), 13, 18),
    # Arrozales
    "kakashi": (kakashi, dict(), 20, 22),
    "langosta": (bicho, dict(color="#7a8a3a", cabeza="#5a6a2a", patas=True), 7, 6),
    "garza": (ave, dict(color="#e8ecf0", ala="#d0d8e0", cuello=True, pico=5, pico_col="#e0b040", patas_largas=True, altura=6, ojo="#ffdc50"), 18, 16),
    "rana": (rana, dict(color="#4a7a40"), 15, 13),
    "kappa": (H, dict(ropa="#4a8a5a", piel="#4a8a5a", espalda=caparazon, tocado=lambda L, c, a, e, f: (L.elip(mas(c, (0, -2.3)), 2.4, .8, "#c8d8d0"), L.poly([mas(c, (2, 0)), mas(c, (4.6, .6)), mas(c, (2, 1.2))], "#d0a040")), ojo="#ffe678", arma=None, arma_prep=-60), 13, 17),
    # Ciudad
    "samurai": (H, dict(ropa="#2a2438", placas="#8a5a9a", hombreras="#2a2438", tocado=kabuto(), arma=katana(13), ojo="#ffc85a", arma_ang=-50, arma_prep=-130, arma_atq=6, ancho=4.4), 14, 20),
    "arcabucero": (H, dict(ropa="#3a3a30", placas="#6a6a50", tocado=jingasa("#2a2a3a", "#6a6a50"), arma=arcabuz(), ojo="#ffc878"), 14, 17),
    "ninja": (H, dict(ropa="#2c2c42", piel="#2c2c42", tocado=mascara_ninja(), arma=kunai(), ojo="#281e1e", arma_prep=-30, arma_atq=0), 12, 16),
    "sohei": (H, dict(ropa="#e8e4d8", ropa_lo="#3a3040", piel="#100c10", tocado=capucha(), arma=naginata(), ojo="#ff7850", arma_ang=-50, arma_prep=-140, arma_atq=2), 14, 20),
    "farolero": (H, dict(ropa="#5a3a2a", piel="#d8b89a", tocado=lambda L, c, a, e, f: L.rect(c[0] - 2.2, c[1] - 2.8, 4.6, 1.2, "#2a2420"), arma=farol_vara(), ojo="#1a1414"), 12, 18),
    "perro-guardia": (cuadrupedo, dict(color="#3a3024", panza="#c8b090", collar="#c8382a"), 18, 11),
    # Muralla
    "tronera": (tronera, dict(), 13, 15),
    "acorazado": (H, dict(ropa="#1e2236", placas="#c8382a", hombreras="#1e2236", tocado=kabuto("#1e2236"), arma=katana(14), ojo="#ffc85a", alto=16, ancho=5, arma_ang=-50, arma_prep=-130, arma_atq=6), 18, 24),
    "halcon": (ave, dict(color="#5a4030", ala="#7a5a40", ojo="#ffdc50", pico=2), 16, 11),
    # Forja
    "salamandra": (cuadrupedo, dict(color="#c84a1a", panza="#ff9a3a", largo=6, alto=2, patas=2.5, grosor_pata=1.2, cola=6, grosor_cola=1.4, orejas=False, hocico=2, cabeza=2.2, ojo="#fff096"), 17, 7),
    "golem": (golem, dict(color="#3a3430"), 22, 22),
    "oni-herrero": (H, dict(ropa="#a8301e", piel="#a8301e", faja="#3a2a1a", tocado=lambda L, c, a, e, f: (L.poly([mas(c, (-1, -2)), mas(c, (-1.8, -5)), mas(c, (.4, -2.3))], "#e8dcc0"), L.poly([mas(c, (1.2, -2.2)), mas(c, (2.6, -5)), mas(c, (2.4, -1.8))], "#e8dcc0")),
                     arma=martillo(), ojo="#ffe65a", alto=16, ancho=5, arma_prep=-140, arma_atq=50), 17, 22),
    "chispa": (flama, dict(color="#ffb050", nucleo="#fff8e0", tam=.45, altura=3, ojos=False), 7, 7),
    # Paso
    "lobo": (cuadrupedo, dict(color="#c8d0dc", panza="#e8eef5", ojo="#50b4ff"), 18, 11),
    "karasu": (H, dict(ropa="#2a2a3c", piel="#1a1822", espalda=lambda L, h, c, e, f: [L.poly([mas(h, (-1, 0)), mas(h, (-9, -7 + math.sin(f * TAU) * 3 * s)), mas(h, (-4, 4))], "#1a1822") for s in (1, -1)],
                    tocado=lambda L, c, a, e, f: (L.poly([mas(c, (1.6, -.6)), mas(c, (5.5, .4)), mas(c, (1.6, 1))], "#3a3a44"), L.rect(c[0] - 1, c[1] - 3.4, 2.6, 1.3, "#1a1414")),
                    arma=lambda L, m, a, e, f: L.poly([m, mas(m, (6, -3)), mas(m, (6, 3))], "#c8a050"), ojo="#ffdc5a"), 18, 18),
    "monje-helado": (humano_oculto(H, hielo_estatua), dict(ropa="#4a4a5c", piel="#d8c8b0", tocado=kasa("#2a2430"), arma=baston(), ojo="#8cdcff"), 13, 19),
    "bola": (bola, dict(), 16, 16),
    "yeti": (yeti, dict(), 24, 24),
    # Santuario
    "komainu": (cuadrupedo, dict(color="#8a8a92", panza="#9a9aa2", largo=6, alto=3.6, patas=4, grosor_pata=2.2, cola=4, grosor_cola=2, hocico=1.6, cabeza=3.4, ojo="#78ffc8", collar="#c8382a"), 16, 14),
    "ofuda": (ofuda, dict(), 10, 13),
    "sombra": (H, dict(ropa="#0a0910", piel="#0a0910", piernas="#0a0910", piernas_lo="#050408", tocado=kasa("#0a0910"), arma=katana(11, "#2a2830"), ojo="#ffffff", arma_prep=-80, arma_atq=0), 13, 17),
    "sellador": (H, dict(ropa="#3a2a40", piel="#d8c0a8", faja="#d8a445", arma=ofuda_mano(), ojo="#1a1414", camina=False), 13, 18),
    # Sumergida
    "kappa-viejo": (H, dict(ropa="#3a6a5a", piel="#3a6a5a", espalda=caparazon, tocado=lambda L, c, a, e, f: (L.elip(mas(c, (0, -2.3)), 2.4, .8, "#c8d8d0"), L.poly([mas(c, (1.4, 1)), mas(c, (.6, 4)), mas(c, (2.4, 1.2))], "#d8d8d0")), ojo="#ffe678", arma=baston("#4a3a2a", "#3a6a5a")), 13, 17),
    "anguila": (segmentos, dict(color="#2a3a3a", color2="#344848", n=10, r=1.9, largo=9, paso=2, onda=1.6, altura=3, ojo="#a0fff0"), 22, 7),
    "ahogado": (humano_oculto(H, agua_superficie), dict(ropa="#3a5050", piel="#6a8a88", ojo="#b4fff0", arma=None, arma_prep=-60), 12, 17),
    "pez": (pez, dict(), 17, 13),
    # Del otro lado
    "eco": (H, dict(ropa="#e8e0d0", piel="#e8e0d0", piernas="#d8d0c0", piernas_lo="#c8c0b0", tocado=kasa("#e8e0d0"), arma=katana(11, "#c8283a"), ojo="#c8283a", arma_prep=-80, arma_atq=0), 13, 17),
    "nada": (nada, dict(), 16, 16),
    # Mil torii
    "sierra": (sierra, dict(), 18, 14),
}

# estados que se dibujan para cada bestia (los que el juego puede pedir)
def estados_de(bid, fn):
    est = {"base": 6, "prepara": 2, "ataque": 3}
    if fn is tanuki_disfraz or bid in ("aldeano", "gusano", "monje-helado", "ahogado"):
        est["oculto"] = 4
    if bid in ("murcielago", "arana"):
        est["colgado"] = 2
    if bid in ("saru", "rana", "tanuki", "komainu", "kappa-viejo"):
        est["aire"] = 2
    if bid in ("bola", "sierra", "nada", "chispa", "colmena", "kodama", "ofuda", "pez"):
        est["base"] = 8
    return est


def frames(bid):
    fn, ficha, wm, hm = F[bid]
    out = {}
    for est, n in estados_de(bid, fn).items():
        lista = []
        for i in range(n):
            L = Lienzo(wm * 2, hm * 1.25)
            if fn is arana and est == "colgado":   # la araña colgada: boca abajo
                L2 = Lienzo(wm * 2, hm * 1.25); arana(L2, ficha, "base", i / n); im = L2.bajar().transpose(Image.FLIP_TOP_BOTTOM)
                lista.append(im); continue
            fn(L, ficha, est, i / n)
            lista.append(L.bajar())
        out[est] = lista
    return out


def main():
    ids = [a for a in sys.argv[1:] if not a.startswith("--") and a in F] or list(F)
    hojas = []
    for bid in ids:
        sets = frames(bid)
        base = RAIZ / "src" / "sprites" / f"b-{bid}"
        for est, lista in sets.items():
            d = base / est
            d.mkdir(parents=True, exist_ok=True)
            for old in d.glob("frame_*.png"):
                old.unlink()
            for i, im in enumerate(lista):
                im.save(d / f"frame_{i}.png")
        hojas.append((bid, sets))
        print(f"{bid}: " + ", ".join(f"{e}×{len(l)}" for e, l in sets.items()))
    if "--sheet" in sys.argv:
        z = 3
        filas = []
        for bid, sets in hojas:
            fr = [im for l in sets.values() for im in l]
            fw = max(im.width for im in fr) * z + 4
            fh = max(im.height for im in fr) * z + 4
            fila = Image.new("RGBA", (fw * len(fr), fh), (56, 58, 74, 255))
            for i, im in enumerate(fr):
                fila.paste(im.resize((im.width * z, im.height * z), Image.NEAREST), (i * fw, fh - im.height * z - 2), im.resize((im.width * z, im.height * z), Image.NEAREST))
            filas.append(fila)
        W = max(f.width for f in filas); Hh = sum(f.height for f in filas)
        hoja = Image.new("RGBA", (W, Hh), (40, 42, 56, 255))
        y = 0
        for fl in filas:
            hoja.paste(fl, (0, y)); y += fl.height
        hoja.save(sys.argv[sys.argv.index("--sheet") + 1])


if __name__ == "__main__":
    main()
