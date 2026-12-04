"""Perro de guerra (y su familia: perro guardián, lobo de nieve), dibujado a mano con anatomía:
patas en tres segmentos que se afinan (muslo/brazo, pierna/antebrazo, garrón/metacarpo) con su pata,
pecho hondo y cintura recogida, cuello, cráneo y hocico con mandíbula que se abre, oreja que se pliega
y cola en curva. Galope en 8 cuadros (los pares de patas desfasados), gruñido agazapado y mordida estirada.

Uso: python3 finas/perro.py [--sheet hoja.png]   → src/sprites/b-perro, b-perro-guardia, b-lobo
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from bestias_puppet import RAIZ, TAU, Lienzo, mezcla  # noqa: E402
from PIL import Image  # noqa: E402


def seg(L, a, b, w0, w1, col):
    """Segmento que se afina de w0 (en a) a w1 (en b), con las juntas redondeadas a su medida."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    n = math.hypot(dx, dy) or 1
    nx, ny = -dy / n, dx / n
    L.poly([(a[0] + nx * w0 / 2, a[1] + ny * w0 / 2), (b[0] + nx * w1 / 2, b[1] + ny * w1 / 2),
            (b[0] - nx * w1 / 2, b[1] - ny * w1 / 2), (a[0] - nx * w0 / 2, a[1] - ny * w0 / 2)], col)
    L.circ(a, w0 / 2, col); L.circ(b, w1 / 2, col)


def cadena(p0, angs, largos):
    """Puntos de una cadena de huesos: ángulos absolutos en grados (0 = abajo, + = hacia adelante)."""
    pts = [p0]
    for a, l in zip(angs, largos):
        r = math.radians(a)
        pts.append((pts[-1][0] + math.sin(r) * l, pts[-1][1] + math.cos(r) * l))
    return pts


def pata_delantera(L, hombro, fase, est, col, pata_col):
    # ángulos de brazo, antebrazo y metacarpo según la fase del galope
    if est == "base":
        s = math.sin(fase)
        a = (10 + 38 * s, -2 + 30 * max(0, s) - 25 * max(0, -s), 20 + 50 * max(0, -s))
    elif est == "prepara":
        a = (-18, 18, -10)          # agazapado: codo afuera
    else:
        a = (70, 80, 60)            # mordida: las manos van adelante
    p = cadena(hombro, a, (2.9, 2.7, 1.3))
    seg(L, p[0], p[1], 2.6, 1.6, col); seg(L, p[1], p[2], 1.5, 1.0, col); seg(L, p[2], p[3], 1.0, .9, col)
    L.elip((p[3][0] + .7, p[3][1] - .2), 1.1, .55, pata_col)


def pata_trasera(L, cadera, fase, est, col, pata_col):
    if est == "base":
        s = math.sin(fase)
        a = (25 * s - 10, -55 + 30 * max(0, -s), 30 - 30 * max(0, s), 10)
    elif est == "prepara":
        a = (-40, -75, 40, 0)       # cargado sobre las patas de atrás
    else:
        a = (-70, -40, -80, -80)    # empuje: la pata atrás, estirada
    p = cadena(cadera, a[:3], (2.8, 2.6, 2.0))
    seg(L, p[0], p[1], 3.2, 1.8, col); seg(L, p[1], p[2], 1.6, 1.0, col); seg(L, p[2], p[3], 1.0, .9, col)
    L.elip((p[3][0] + .6, p[3][1] - .2), 1.1, .55, pata_col)


def perro(L, c, est, f):
    """c: colores {pelo, lomo, panza, hocico, oreja, collar, ojo}"""
    fase = f * TAU
    sube = math.sin(fase * 2) * .4 if est == "base" else 0
    agacha = 1.3 if est == "prepara" else 0
    estira = 1.8 if est == "ataque" else 0
    ox, oy = estira * .6, -sube + agacha
    pelo, lomo, panza, lejos = c["pelo"], c["lomo"], c["panza"], mezcla(c["pelo"], -.35)
    hombro, cadera = (4 + ox + estira * .5, -6.9 + oy), (-4.6 + ox - estira * .4, -6.6 + oy)
    # patas lejanas (más oscuras, desfasadas)
    pata_delantera(L, (hombro[0] - .6, hombro[1]), fase + 1.1, est, lejos, mezcla(lejos, -.3))
    pata_trasera(L, (cadera[0] - .4, cadera[1]), fase + 1.1, est, lejos, mezcla(lejos, -.3))
    # cola en curva (de la grupa hacia arriba y atrás; erizada al gruñir, estirada al morder)
    base_cola = (cadera[0] - 1.6, cadera[1] - .8)
    cola = cadena(base_cola, (-120 + (20 if est == "ataque" else 0), -140 + math.sin(fase) * 15, -165 + math.sin(fase + 1) * 20),
                  (2.2, 2.0, 1.8) if est != "prepara" else (2.4, 2.4, 2.2))
    seg(L, cola[0], cola[1], 1.4, 1.1, pelo); seg(L, cola[1], cola[2], 1.1, .8, pelo); seg(L, cola[2], cola[3], .8, .4, lomo)
    # cuerpo: lomo, cruz, pecho hondo, cintura recogida, anca
    cruz = (hombro[0] - .4, hombro[1] - 1.8)
    cuerpo = [(cadera[0] - 2.2, cadera[1] - .4), (cadera[0] - 1.2, cadera[1] - 1.9), ((cadera[0] + cruz[0]) / 2, cruz[1] + .3 + agacha * .3),
              cruz, (hombro[0] + 1.9, hombro[1] - .7), (hombro[0] + 2.2, hombro[1] + 1.4), (hombro[0] + .8, hombro[1] + 2.9),
              (hombro[0] - 1.6, hombro[1] + 2.7), ((cadera[0] + hombro[0]) / 2, cadera[1] + 1.4), (cadera[0] + .4, cadera[1] + 1.9),
              (cadera[0] - 1.7, cadera[1] + 1.3)]
    L.poly(cuerpo, pelo)
    L.poly([cuerpo[0], cuerpo[1], cuerpo[2], cuerpo[3], (cruz[0] + .4, cruz[1] + 1.3), ((cadera[0] + cruz[0]) / 2, cruz[1] + 1.5), (cadera[0] - 1, cadera[1] + .2)], lomo)
    L.poly([(hombro[0] + 1.6, hombro[1] + 1), (hombro[0] + .8, hombro[1] + 2.9), (hombro[0] - 1.6, hombro[1] + 2.7), (hombro[0] - .6, hombro[1] + 1.2)], panza)
    L.elip((cadera[0] - .4, cadera[1] + .1), 1.9, 1.8, mezcla(pelo, .08))   # muslo
    # patas cercanas
    pata_trasera(L, cadera, fase, est, pelo, mezcla(pelo, -.4))
    pata_delantera(L, hombro, fase, est, pelo, mezcla(pelo, -.4))
    # cuello y cabeza
    baja = 1.2 if est == "prepara" else -.4 if est == "ataque" else 0
    craneo = (hombro[0] + 2.6 + estira * .5, hombro[1] - 2.6 + baja)
    L.poly([(cruz[0] - .2, cruz[1] + .2), (craneo[0] - 1, craneo[1] - 1.1), (craneo[0] + .4, craneo[1] + 1.6), (hombro[0] + 1.8, hombro[1] + .6)], pelo)
    L.elip(craneo, 2.1, 1.7, pelo)
    L.elip((craneo[0] - .3, craneo[1] - .5), 1.5, .9, lomo)
    abre = 0 if est == "base" else (.5 if est == "prepara" else 1.4)
    nariz = (craneo[0] + 3.6, craneo[1] + .5)
    L.poly([(craneo[0] + .8, craneo[1] - 1), (nariz[0], nariz[1] - .5), (nariz[0] + .2, nariz[1] + .2), (craneo[0] + 1.1, craneo[1] + .7)], c["hocico"])   # hocico
    L.poly([(craneo[0] + .9, craneo[1] + .8), (nariz[0] - .3, nariz[1] + .5 + abre), (nariz[0] - .8, nariz[1] + 1 + abre), (craneo[0] + .3, craneo[1] + 1.5)], mezcla(c["hocico"], -.25))   # mandíbula
    if abre:
        L.poly([(craneo[0] + 1.1, craneo[1] + .8), (nariz[0] - .4, nariz[1] + .3), (nariz[0] - .6, nariz[1] + .4 + abre), (craneo[0] + 1, craneo[1] + 1.1)], "#5a1410")
        for k in range(3):
            x = craneo[0] + 1.6 + k * .7
            L.poly([(x, nariz[1] - .1), (x + .3, nariz[1] + .45), (x + .6, nariz[1] - .1)], "#f0e8e0")
    L.circ(nariz, .45, "#0a0808")
    oreja = (craneo[0] - .7, craneo[1] - 1.2)
    if est == "prepara":   # orejas planchadas hacia atrás
        L.poly([oreja, (oreja[0] - 2.4, oreja[1] - .3), (oreja[0] - .2, oreja[1] + .6)], c["oreja"])
    else:
        L.poly([(oreja[0] - .7, oreja[1] + .4), (oreja[0] - .1, oreja[1] - 2.2), (oreja[0] + .9, oreja[1] + .2)], c["oreja"])
    L.circ((craneo[0] + .9, craneo[1] - .5), .42, c["ojo"])
    if est == "prepara":   # pelo erizado en la cruz
        for k in range(4):
            x = cruz[0] - 2.2 + k * .8
            L.poly([(x, cruz[1] + .4), (x + .3, cruz[1] - 1), (x + .6, cruz[1] + .4)], lomo)
    if c.get("collar"):
        L.poly([(hombro[0] + .9, hombro[1] - 2.1), (hombro[0] + 1.8, hombro[1] - 1.8), (hombro[0] + 2.2, hombro[1] + .2), (hombro[0] + 1.3, hombro[1] + .1)], c["collar"])
        L.circ((hombro[0] + 2, hombro[1] - .7), .35, "#d8a445")


VARIANTES = {
    "perro": dict(pelo="#3a2620", lomo="#24160f", panza="#5a3a2c", hocico="#2e1e18", oreja="#1e120c", collar="#c8382a", ojo="#ff5033"),
    "perro-guardia": dict(pelo="#6a5038", lomo="#3a2a1e", panza="#c8b090", hocico="#4a3828", oreja="#2a1e14", collar="#2a2a3a", ojo="#ff7a3c"),
    "lobo": dict(pelo="#b8c2d0", lomo="#8a96a8", panza="#e8eef5", hocico="#c8d0dc", oreja="#6a7688", collar=None, ojo="#50b4ff"),
}
CUADROS = {"base": 8, "prepara": 2, "ataque": 3}


def main():
    filas = []
    for bid, colores in VARIANTES.items():
        todos = []
        for est, n in CUADROS.items():
            d = RAIZ / "src" / "sprites" / f"b-{bid}" / est
            d.mkdir(parents=True, exist_ok=True)
            for old in d.glob("frame_*.png"):
                old.unlink()
            for i in range(n):
                L = Lienzo(30, 15)
                perro(L, colores, est, i / n if est == "base" else (i / max(1, n - 1)) * .5)
                im = L.bajar(); im.save(d / f"frame_{i}.png"); todos.append(im)
        print(bid, len(todos), "cuadros")
        filas.append(todos)
    if "--sheet" in sys.argv:
        z = 6
        w, h = filas[0][0].width * z + 6, filas[0][0].height * z + 6
        hoja = Image.new("RGBA", (w * max(len(f) for f in filas), h * len(filas)), (60, 62, 78, 255))
        for j, fila in enumerate(filas):
            for i, im in enumerate(fila):
                g = im.resize((im.width * z, im.height * z), Image.NEAREST); hoja.paste(g, (i * w, j * h), g)
        hoja.save(sys.argv[sys.argv.index("--sheet") + 1])


if __name__ == "__main__":
    main()
