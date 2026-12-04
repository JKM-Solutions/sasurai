"""Títeres de los minijefes y jefes de las zonas (src/js/49-jefes-zonas.js). Usa los arquetipos de
bestias_puppet.py a escala de jefe, con sus detalles propios.

Salida: src/sprites/j-<id>/<grupo>/frame_N.png  — grupos: base, prepara, golpe (cuerpo a cuerpo),
magia (disparos, lluvia, anillos, invocar) y grito (cambio de fase). Pies abajo al centro, 0.375 u/px.
Uso:    python3 jefes_puppet.py [ids…] [--sheet hoja.png]
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from bestias_puppet import (RAIZ, TAU, Lienzo, arana, arco, baston, calavera_casco, caparazon, capa, cuadrupedo,  # noqa: E402
                            flama, humanoide, jingasa, kabuto, kasa, katana, lanza, martillo, mascara_ninja, mas, mezcla,
                            arcabuz, ojo, ofuda_mano, rot, tambor_espalda, tanuki_disfraz, ave)

EST = {"base": 6, "prepara": 2, "golpe": 3, "magia": 3, "grito": 2}
EST_ARQ = {"base": "base", "prepara": "prepara", "golpe": "ataque", "magia": "prepara", "grito": "prepara"}


def vincha(col="#efe6d2", pelo="#15121a"):
    def t(L, cab, alto, est, f):
        L.elip(mas(cab, (-.3, -1.1)), 2.6 * alto, 1.7 * alto, pelo)
        L.rect(cab[0] - 2.5 * alto, cab[1] - 1.3, 5 * alto, .8, col)
        ola = math.sin(f * TAU) * .8
        L.poly([mas(cab, (-2.4, -1.3)), mas(cab, (-5.5, -1.7 + ola)), mas(cab, (-5.2, -.6 + ola)), mas(cab, (-2.4, -.5))], col)
    return t


def mono(pelo="#d8d3cc"):
    def t(L, cab, alto, est, f):
        L.elip(mas(cab, (-.6, -1.2)), 2.6, 1.6, pelo); L.circ(mas(cab, (-1.8, -2.9)), 1.3, pelo)
    return t


def mascara_maestro(L, cab, alto, est, f):
    mono()(L, cab, alto, est, f)
    L.elip(mas(cab, (.6, .1)), 2, 2.3, "#f2ead8"); L.rect(cab[0] - .4, cab[1] - 1, 2.2, .4, "#c8382a")
    L.elip(mas(cab, (1.4, .1)), .45, .75, "#16182b")


def tengu_cabeza(L, cab, alto, est, f):
    L.elip(mas(cab, (-.6, -1.4)), 2.6, 1.6, "#e8e0d8")
    L.poly([mas(cab, (1.6, -.4)), mas(cab, (6.5, .6)), mas(cab, (1.6, .9))], "#c84a3a")
    L.rect(cab[0] - .8, cab[1] - 3.6, 2.6, 1.4, "#1a1414")


def pelo_largo(L, hombro, cad, est, f):
    ola = math.sin(f * TAU) * 1.2
    L.poly([mas(hombro, (-.5, -4)), mas(hombro, (-3.5 + ola, 2)), mas(cad, (-3 + ola, -1)), mas(hombro, (1, 0))], "#101420")


def alas_tengu(L, hombro, cad, est, f):
    for s in (1, -1):
        a = math.sin(f * TAU) * 6 * s
        L.poly([mas(hombro, (-1, 0)), mas(hombro, rot((-14, -12 * (1 if s > 0 else .7)), a)), mas(hombro, rot((-9, -2), a)), mas(hombro, rot((-12, 6), a)), mas(cad, (-2, -1))],
               "#2a2430" if s > 0 else "#1e1a24")


def abanico(L, mano, ang, est, f):
    L.linea(mano, mas(mano, (2.5, 0)), .7, "#5a3a20")
    for i in range(6):
        a = -50 + i * 20
        L.linea(mas(mano, (2.5, 0)), mas(mano, rot((10, 0), a)), 1.6, "#c8a050" if i % 2 else "#b89040")


def halcon_brazo(L, mano, ang, est, f):
    katana(11)(L, mano, ang, est, f)
    if est != "ataque":
        L.elip(mas(mano, (-1, -5)), 2.2, 1.4, "#5a4030"); L.circ(mas(mano, (.6, -6.2)), 1, "#5a4030")
        L.poly([mas(mano, (1.4, -6.4)), mas(mano, (3, -6)), mas(mano, (1.4, -5.6))], "#d8a445")


def jinbaori(L, hombro, cad, est, f):
    capa("#c8382a")(L, hombro, cad, est, f)


def umibozu(L, s, est, f):
    sube = 2 if est in ("prepara", "ataque") else 0
    L.poly([(-22, 0), (-24, -18), (-18, -34 - sube), (-10, -42 - sube), (0, -46 - sube), (10, -42 - sube), (18, -34 - sube), (24, -18), (22, 0)], "#0a1418")
    L.poly([(-22, 0), (-24, -18), (-18, -34 - sube), (-10, -42 - sube), (-6, -42 - sube), (-12, -30), (-14, 0)], "#06100f")
    L.elip((-6, -34), 5, 8, "#102428")
    for x in (7, -5):
        L.circ((x, -32 - sube), 1.8, "#c8fff0")
    if est in ("prepara", "ataque"):
        L.elip((1, -22), 6, 3 + math.sin(f * TAU) * 1, "#000000")
    for i in range(5):
        L.elip((-18 + i * 9, -1 + math.sin(f * TAU + i)), 5, 1.2, "#3a7a88")


def sellado(L, s, est, f):
    ph = f * TAU
    c = (0, -15)
    pts = []
    for i in range(24):
        a = i / 24 * TAU
        r = 15 + math.sin(a * 4 + ph) * 2.5 + math.sin(a * 7 - ph) * 1.2
        pts.append((c[0] + math.cos(a) * r, c[1] + math.sin(a) * r))
    for i in range(6):
        a = ph * .5 + i
        L.linea(mas(c, (math.cos(a) * 12, math.sin(a) * 12)), mas(c, (math.cos(a + .2) * 26, math.sin(a + .2) * 26)), 2.4, "#000000")
    L.poly(pts, "#000000")
    L.elip(c, 5, 6.5, "#f2ead8"); L.rect(-.3, -21.5, .8, 13, "#000000")
    L.elip((-2, -16), .9, 1.4, "#000000"); L.elip((2.2, -16), .9, 1.4, "#000000")
    ojo(L, (2.6, -16), "#c8283a", .5)


def madre(L, s, est, f):
    flama(L, dict(color="#7fd6c2", tam=2.2, altura=14), est, f)
    for i in range(5):
        a = f * TAU + i * TAU / 5
        L.circ((math.cos(a) * 16, -14 + math.sin(a) * 10), 2.2, "#7fd6c2")


def kitsune(L, s, est, f):
    ph = f * TAU
    for i in range(9):   # nueve colas en abanico, saliendo de la grupa
        a = -150 + i * 9 + math.sin(ph + i) * 5
        b = mas((-13, -11), rot((13, 0), a))
        L.linea((-13, -11), b, 3.6, "#f0d8a8" if i % 2 else "#e8c890"); L.circ(b, 2.3, "#fff8ec")
    cuadrupedo(L, dict(color="#f0d8a8", panza="#fff8ec", largo=12, alto=5.2, patas=8, grosor_pata=2.2, cola=0, cabeza=5, hocico=6, ojo="#ffc85a", collar="#c8382a"), EST_ARQ.get(est, est), f)


FICHAS = {
    "sargento": (humanoide, dict(ropa="#6a3426", placas="#a65a3e", tocado=jingasa(), arma=lanza(), espalda=tambor_espalda), 1.45),
    "gran-tanuki": (tanuki_disfraz, dict(tam=1), 2.2),
    "tetsu2": (humanoide, dict(ropa="#2c3448", piel="#d6bf9c", piernas="#161a24", tocado=vincha(), arma=katana(13, "#c8d8f0"), ojo="#16121a", arma_prep=-140, arma_atq=8), 1.4),
    "tsuchigumo": (arana, dict(color="#2a1e24", marca="#c8a050"), 2.6),
    "madre-onibi": (madre, dict(), 1),
    "kappa-dique": (humanoide, dict(ropa="#4a8a5a", piel="#4a8a5a", espalda=caparazon, ojo="#ffe678", arma=None,
                                    tocado=lambda L, c, a, e, f: (L.elip(mas(c, (0, -2.3)), 2.4, .8, "#c8d8d0"), L.poly([mas(c, (2, 0)), mas(c, (4.6, .6)), mas(c, (2, 1.2))], "#d0a040"))), 1.9),
    "hermanos-ninja": (humanoide, dict(ropa="#2c2c42", piel="#2c2c42", tocado=mascara_ninja("#2c2c42", "#c8382a"), arma=katana(10), ojo="#281e1e", arma_prep=-60, arma_atq=-10), 1.3),
    "capitan-arcabuces": (humanoide, dict(ropa="#3a3a30", placas="#c8a040", tocado=jingasa("#2a2a3a", "#d8a445"), arma=arcabuz(), ojo="#ffc878"), 1.35),
    "maestro-armas": (humanoide, dict(ropa="#5a3a22", piel="#c8a888", piernas="#22180e", faja="#d8a445", tocado=vincha("#d8a445", "#1a1410"), arma=katana(14), ojo="#16121a", ancho=4.4, arma_prep=-150, arma_atq=10), 1.4),
    "halconero": (humanoide, dict(ropa="#4a5a3a", piel="#c8a888", piernas="#1e2418", faja="#a07a3a", tocado=kasa("#6a5030"), arma=halcon_brazo, ojo="#16121a"), 1.35),
    "daimyo": (humanoide, dict(ropa="#1a1420", placas="#d8a445", hombreras="#1a1420", espalda=jinbaori, tocado=kabuto("#1a1420", "#d8a445"), arma=katana(15), ojo="#ffc85a", ancho=5, alto=15, arma_ang=-50, arma_prep=-140, arma_atq=8), 1.75),
    "oni-fragua": (humanoide, dict(ropa="#a8301e", piel="#a8301e", faja="#3a2a1a", arma=martillo(tam=1.3), ojo="#ffe65a", alto=16, ancho=5.5, arma_prep=-150, arma_atq=55,
                                   tocado=lambda L, c, a, e, f: (L.poly([mas(c, (-1, -2)), mas(c, (-1.8, -5.5)), mas(c, (.4, -2.3))], "#e8dcc0"), L.poly([mas(c, (1.2, -2.2)), mas(c, (2.8, -5.5)), mas(c, (2.4, -1.8))], "#e8dcc0"))), 1.9),
    "yuki-onna": (humanoide, dict(ropa="#e8f0fa", ropa_lo="#c8d8ec", piel="#f0f4fa", piernas="#c8d8ec", piernas_lo="#b8c8dc", faja="#8ab0d8", tocado=mono("#101420"), espalda=pelo_largo, arma=None, ojo="#8ab0d8", camina=False), 1.45),
    "gran-tengu": (humanoide, dict(ropa="#6a2a2a", piel="#c84a3a", piernas="#2a1a1a", faja="#e8dcc0", tocado=tengu_cabeza, espalda=alas_tengu, arma=abanico, ojo="#ffdc5a"), 1.55),
    "tetsu3": (humanoide, dict(ropa="#2c3448", piel="#d6bf9c", piernas="#161a24", tocado=vincha("#c8382a"), arma=katana(13, "#a8c0f0"), ojo="#16121a", arma_prep=-140, arma_atq=8), 1.4),
    "maestro": (humanoide, dict(ropa="#e8e0d0", ropa_lo="#c8c0b0", piel="#d0b898", piernas="#2a2430", faja="#c8382a", tocado=mascara_maestro, arma=katana(14, "#f0e8d0"), ojo="#16182b", arma_prep=-150, arma_atq=8), 1.4),
    "umibozu": (umibozu, dict(), 1),
    "sellado": (sellado, dict(), 1),
    "kitsune": (kitsune, dict(), 1),
}
TAM = {"umibozu": (52, 52), "sellado": (60, 46), "madre-onibi": (40, 36), "kitsune": (60, 30), "tsuchigumo": (44, 22), "gran-tanuki": (30, 36)}


def frames(jid):
    fn, ficha, esc = FICHAS[jid]
    wm, hm = TAM.get(jid, (26 * esc, 22 * esc))
    out = {}
    for grupo, n in EST.items():
        lista = []
        for i in range(n):
            L = Lienzo(wm * 1.3 if jid in TAM else wm, hm * 1.15 if jid in TAM else hm, esc=esc)
            est = EST_ARQ[grupo]
            if grupo == "magia" and fn is humanoide and ficha.get("arma") is not None:
                est = "prepara"
            fn(L, ficha, est, i / n)
            im = L.bajar()
            if grupo == "grito":   # el grito: tiembla y se aclara un poco
                im = im.transform(im.size, Image.AFFINE, (1, 0, (1 if i % 2 else -1), 0, 1, 0))
            lista.append(im)
        out[grupo] = lista
    return out


def main():
    ids = [a for a in sys.argv[1:] if not a.startswith("--") and a in FICHAS] or list(FICHAS)
    filas = []
    for jid in ids:
        sets = frames(jid)
        base = RAIZ / "src" / "sprites" / f"j-{jid}"
        for g, lista in sets.items():
            d = base / g
            d.mkdir(parents=True, exist_ok=True)
            for old in d.glob("frame_*.png"):
                old.unlink()
            for i, im in enumerate(lista):
                im.save(d / f"frame_{i}.png")
        print(f"{jid}: " + ", ".join(f"{g}×{len(l)}" for g, l in sets.items()) + f"  ({lista[0].width}×{lista[0].height})")
        fr = [im for l in sets.values() for im in l][::2]
        z = 2
        fw, fh = max(im.width for im in fr) * z + 4, max(im.height for im in fr) * z + 4
        fila = Image.new("RGBA", (fw * len(fr), fh), (56, 58, 74, 255))
        for i, im in enumerate(fr):
            g = im.resize((im.width * z, im.height * z), Image.NEAREST); fila.paste(g, (i * fw, fh - g.height - 2), g)
        filas.append(fila)
    if "--sheet" in sys.argv:
        W = max(f.width for f in filas); Hh = sum(f.height for f in filas)
        hoja = Image.new("RGBA", (W, Hh), (40, 42, 56, 255)); y = 0
        for fl in filas:
            hoja.paste(fl, (0, y)); y += fl.height
        hoja.save(sys.argv[sys.argv.index("--sheet") + 1])


if __name__ == "__main__":
    main()
