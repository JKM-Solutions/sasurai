"""Aves y murciélago con anatomía: alas articuladas (hombro → muñeca → primarias), cola, patas con tarso y dedos.
cuervo de ceniza (picada en U), halcón de cetrería (se clava en vertical), garza (camina y lanza el cuello),
murciélago (cuelga, zigzaguea). Uso: python3 finas/aves.py [nombre...] → src/sprites/b-<nombre>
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


def ala(L, hombro, abre, largo, C, plumas=6, membrana=False, lado=1.0):
    """abre: 1 = arriba del todo, 0 = horizontal, -1 = abajo; devuelve la punta."""
    a = math.radians(-90 + abre * 70)                  # brazo (hombro → muñeca), hacia atrás
    muneca = (hombro[0] - math.cos(a) * largo * .45, hombro[1] + math.sin(a) * largo * .45 * lado)
    b = math.radians(-90 + abre * 95)
    punta = (muneca[0] - math.cos(b) * largo * .6, muneca[1] + math.sin(b) * largo * .6 * lado)
    if membrana:   # murciélago: dedos y membrana entre ellos
        dedos = []
        for k in range(4):
            c = b + math.radians(-25 + k * 28)
            q = (muneca[0] - math.cos(c) * largo * (.6 - k * .08), muneca[1] + math.sin(c) * largo * (.6 - k * .08) * lado + k * .6)
            dedos.append(q)
        L.poly([hombro, muneca] + dedos + [(hombro[0] - .6, hombro[1] + 1.6)], C["membrana"])
        for q in dedos:
            seg(L, muneca, q, .3, .15, C["hueso"])
        seg(L, hombro, muneca, .55, .4, C["hueso"])
        return punta
    # de costado el ala sube y baja: θ = ángulo del brazo desde «atrás» (90 = arriba)
    th = math.radians(30 + abre * 65)
    u = (-math.cos(th), -math.sin(th))
    muneca = (hombro[0] + u[0] * largo * .42, hombro[1] + u[1] * largo * .42)
    ph = th - math.radians(18)
    v = (-math.cos(ph), -math.sin(ph))
    punta = (muneca[0] + v[0] * largo * .62, muneca[1] + v[1] * largo * .62)
    atras = (-1.0, .25)
    def mix(a, b, k):
        x, y = a[0] * (1 - k) + b[0] * k, a[1] * (1 - k) + b[1] * k; n = math.hypot(x, y) or 1; return (x / n, y / n)
    w = mix(v, atras, .55)
    borde = [(punta[0] + w[0] * .6, punta[1] + w[1] * .6), (muneca[0] + w[0] * largo * .38, muneca[1] + w[1] * largo * .38),
             (hombro[0] + atras[0] * largo * .22, hombro[1] + atras[1] * largo * .22 + .6)]
    L.poly([hombro, muneca, punta] + borde, C["ala_lo"])
    L.poly([hombro, muneca, (muneca[0] + w[0] * largo * .18, muneca[1] + w[1] * largo * .18), (hombro[0] + atras[0] * largo * .12, hombro[1] + .8)], C["ala"])
    for k in range(plumas):   # primarias y secundarias, más largas hacia la mano
        t = k / (plumas - 1)
        a0 = (punta[0] + (muneca[0] - punta[0]) * t * 1.0, punta[1] + (muneca[1] - punta[1]) * t * 1.0) if t <= 1 else muneca
        lp = largo * (.12 + .3 * math.sin(t * math.pi * .9))
        q = (a0[0] + w[0] * lp, a0[1] + w[1] * lp)
        seg(L, a0, q, .45, .2, C["primaria"] if k % 2 else C["ala_lo"])
    for k in range(3):
        t = (k + 1) / 4
        a0 = (muneca[0] + (hombro[0] - muneca[0]) * t, muneca[1] + (hombro[1] - muneca[1]) * t)
        q = (a0[0] + w[0] * largo * (.34 - t * .12), a0[1] + w[1] * largo * (.34 - t * .12))
        seg(L, a0, q, .5, .25, C["primaria"])
    seg(L, hombro, muneca, .7, .5, C["ala_hi"]); seg(L, muneca, punta, .45, .2, C["ala_hi"])
    return punta


def pata(L, cadera, ang, largo, C, dedos=3, garra=True, abierta=0.0):
    a = math.radians(ang)
    rod = (cadera[0] + math.sin(a) * largo * .45, cadera[1] + math.cos(a) * largo * .45)
    pie = (rod[0] - math.sin(a) * largo * .1, rod[1] + largo * .55)
    seg(L, cadera, rod, .55, .35, C["muslo"]); seg(L, rod, pie, .3, .28, C["pata"])
    for k in range(dedos):
        d = math.radians(70 - k * 45 - abierta * 20)
        seg(L, pie, (pie[0] + math.sin(d) * 1.4, pie[1] + math.cos(d) * .6 - abierta), .22, .12, C["pata"])
        if garra:
            L.circ((pie[0] + math.sin(d) * 1.5, pie[1] + math.cos(d) * .7 - abierta), .14, C["garra"])
    return pie


def ave(L, est, f, C, cuello=1.0, pico=2.4, cola=3.0, patas_largas=0.0):
    ph = f * TAU
    if est in ("base", "sube"):
        abre, incl, bob = math.sin(ph), 0, math.cos(ph) * .6
    elif est == "prepara":
        abre, incl, bob = .95, -15, -.5
    elif est in ("ataque", "picada"):
        abre, incl, bob = -.75, 35 + (45 if C.get("clava") else 0), 0
    else:   # clavado: en el piso, alas abiertas, aturdido
        abre, incl, bob = .2 + math.sin(ph) * .2, -5, 0
    cuerpo = (0, -6 + bob)
    r = math.radians(incl)
    ade = (math.cos(r), math.sin(r))
    # ala lejana
    ala(L, (cuerpo[0] - .3, cuerpo[1] - .8), abre * .9, C["envergadura"] * .85, dict(C, ala=C["ala_lo"], ala_hi=C["ala_lo"], primaria=mezcla(C["primaria"], -.25)), lado=1)
    # cola en abanico
    co = (cuerpo[0] - ade[0] * 2.6, cuerpo[1] - ade[1] * 2.6)
    for k in range(3):
        a = math.radians(180 + incl + (k - 1) * 14)
        seg(L, co, (co[0] + math.cos(a) * cola, co[1] + math.sin(a) * cola - .2), .7, .4, C["cola"] if k != 1 else C["ala_lo"])
    if est == "clavado" or C.get("suelo"):
        pata(L, (cuerpo[0] - .3, cuerpo[1] + 1.2), 10, 4 + patas_largas, C)
    # cuerpo: pecho ancho que se afina a la cola
    L.elip(cuerpo, 3.0, 2.0, C["cuerpo"], r)
    L.elip((cuerpo[0] + ade[0] * .8, cuerpo[1] + ade[1] * .8 + .7), 1.8, 1.1, C["pecho"], r)
    # cuello y cabeza
    cab = (cuerpo[0] + ade[0] * (2.6 + cuello), cuerpo[1] + ade[1] * (2.6 + cuello) - 1.4 * cuello)
    seg(L, (cuerpo[0] + ade[0] * 1.8, cuerpo[1] - .4), cab, 1.2, .95, C["cuello"])
    L.circ(cab, 1.25, C["cabeza"])
    pa = math.radians(incl * .6 + (8 if est in ("ataque", "picada") else 0))
    L.poly([(cab[0] + .8, cab[1] - .5), (cab[0] + .8 + math.cos(pa) * pico, cab[1] + math.sin(pa) * pico + .2), (cab[0] + .8, cab[1] + .55)], C["pico"])
    L.circ((cab[0] + .35, cab[1] - .3), .32, C["ojo"])
    if C.get("ceja"):
        seg(L, (cab[0] - .3, cab[1] - .8), (cab[0] + .8, cab[1] - .6), .22, .18, C["ceja"])
    if C.get("suelo") and est != "clavado":
        pass
    else:
        if est not in ("clavado",):
            # patas recogidas en vuelo (garras adelante en la picada)
            pata(L, (cuerpo[0] + .3, cuerpo[1] + 1.2), 50 if est in ("ataque", "picada") else -100, 2.4 if est not in ("ataque", "picada") else 3.2, C, abierta=1 if est in ("ataque", "picada") else 0)
    # ala cercana
    ala(L, (cuerpo[0] + .3, cuerpo[1] - 1), abre, C["envergadura"], C)


def garza(L, est, f):
    C = dict(cuerpo="#e8ecf0", pecho="#ffffff", cuello="#f0f2f4", cabeza="#f4f6f8", pico="#e8b830", ojo="#ffd040", ala="#d8dce4", ala_lo="#b8bec8",
             ala_hi="#f4f6f8", primaria="#9aa2b0", cola="#c8ccd4", muslo="#c8ccd4", pata="#3a3a40", garra="#2a2a2a", ceja="#2a2a34")
    ph = f * TAU
    if est == "base":   # camina levantando mucho las patas, la cabeza va y viene
        s = math.sin(ph); pat = ((s * 25 + 5, max(0, s) * 2), (-s * 25 + 5, max(0, -s) * 2)); cuello, cab_dx, incl = 1, s * .6, 12
    elif est == "prepara":   # el cuello se recoge en S
        pat = ((15, 0), (-10, 0)); cuello, cab_dx, incl = 0, -2.2 - f * .6, -10
    else:   # el cuello sale disparado
        pat = ((25, 0), (-20, 0)); cuello, cab_dx, incl = 2, 4.5 + f * 1.5, 18
    cuerpo = (0, -9.5)
    for k, (a, lev) in enumerate(pat):   # patas largas con la rodilla al revés
        cad = (cuerpo[0] - .4 + k * .6, cuerpo[1] + 1.4)
        rod = (cad[0] + math.sin(math.radians(a)) * 3.6, cad[1] + 3.6 - lev)
        pie = (rod[0] - math.sin(math.radians(a)) * 1.2, -.3 - lev)
        col = C["pata"] if k else mezcla(C["pata"], -.3)
        seg(L, cad, rod, .5, .3, C["muslo"] if k else C["ala_lo"]); seg(L, rod, pie, .3, .28, col)
        for d in (-1, 0, 1):
            seg(L, pie, (pie[0] + 1.6 + d * .2, pie[1] + d * .25 + .2 * (1 - lev)), .18, .12, col)
        seg(L, pie, (pie[0] - 1, pie[1] + .1), .16, .1, col)
    r = math.radians(incl)
    L.elip((cuerpo[0] - .3, cuerpo[1]), 3.8, 2.2, C["cuerpo"], r * .5)
    L.poly([(cuerpo[0] - 2, cuerpo[1] - 1.4), (cuerpo[0] - 6, cuerpo[1] + .6), (cuerpo[0] - 1, cuerpo[1] + 1.2)], C["ala_lo"])   # ala plegada
    for k in range(3):
        seg(L, (cuerpo[0] - 2.5 - k * .8, cuerpo[1] - .3 + k * .3), (cuerpo[0] - 6.5 - k * .5, cuerpo[1] + 1.2 + k * .4), .35, .15, C["primaria"])
    # cuello en S: tres segmentos
    base = (cuerpo[0] + 2.6, cuerpo[1] - 1)
    if cuello == 0:
        pts = [base, (base[0] + 1.5, base[1] - 2.5), (base[0] - .6, base[1] - 4.6), (base[0] + 1 + cab_dx * .3, base[1] - 6)]
    elif cuello == 1:
        pts = [base, (base[0] + 1.2, base[1] - 2.6), (base[0] + .4, base[1] - 5.2), (base[0] + 1.6 + cab_dx, base[1] - 6.6)]
    else:
        pts = [base, (base[0] + 3, base[1] - 1.2), (base[0] + 6, base[1] - 1.8), (base[0] + 7 + cab_dx, base[1] - 2.2)]
    for i in range(3):
        seg(L, pts[i], pts[i + 1], .9 - i * .15, .75 - i * .15, C["cuello"])
    cab = pts[-1]
    L.circ(cab, 1.05, C["cabeza"])
    seg(L, (cab[0] - .4, cab[1] - .5), (cab[0] - 2.6, cab[1] - .2), .25, .1, C["ceja"])   # penacho
    pico_l = 4.2 if cuello == 2 else 3.4
    L.poly([(cab[0] + .6, cab[1] - .4), (cab[0] + .6 + pico_l, cab[1] + .15), (cab[0] + .6, cab[1] + .45)], C["pico"])
    L.circ((cab[0] + .2, cab[1] - .2), .25, C["ojo"])
    if est == "ataque" and f < .6:
        for k in range(3):
            seg(L, (cab[0] - 1 - k * 1.5, cab[1] - .8 + k * .8), (cab[0] - 2.4 - k * 1.5, cab[1] - .8 + k * .8), .15, .1, "#ffffff")


def murcielago(L, est, f):
    C = dict(cuerpo="#3a2a3a", membrana="#5a3a4a", hueso="#2a1a2a", ojo="#ff4848", oreja="#4a3040", colmillo="#f0e8e0")
    ph = f * TAU
    if est == "colgado":   # cabeza abajo, envuelto en las alas
        L.rect(-.2, -12.5, .4, 1.2, "#2a1a2a")
        L.elip((0, -8.5), 1.8, 3.4, C["membrana"]); L.elip((.3, -8.8), 1.1, 2.6, C["cuerpo"])
        L.circ((0, -5.4), 1.2, C["cuerpo"])
        L.poly([(-.9, -4.8), (-1.3, -3.4), (-.3, -4.4)], C["oreja"]); L.poly([(.9, -4.8), (1.3, -3.4), (.3, -4.4)], C["oreja"])
        L.circ((-.4, -5.6), .25, C["ojo"]); L.circ((.4, -5.6), .25, C["ojo"])
        return
    abre = math.sin(ph * (1.5 if est == "ataque" else 1))
    cuerpo = (0, -6 + math.cos(ph) * .8)
    for lado, k in ((-1, .85), (1, 1)):
        hombro = (cuerpo[0] + lado * .6, cuerpo[1] - .4)
        a = math.radians(abre * 55)
        muneca = (hombro[0] + lado * math.cos(a) * 3.2, hombro[1] - math.sin(a) * 3.2)
        dedos = [(muneca[0] + lado * math.cos(a + math.radians(-30 + j * 30)) * (4.5 - j * .8) * k,
                  muneca[1] - math.sin(a + math.radians(-30 + j * 30)) * (4.5 - j * .8) * k + j * 1.2) for j in range(4)]
        L.poly([hombro, muneca] + dedos + [(cuerpo[0] + lado * .4, cuerpo[1] + 1.4)], C["membrana"] if lado > 0 else mezcla(C["membrana"], -.2))
        for q in dedos:
            seg(L, muneca, q, .22, .1, C["hueso"])
        seg(L, hombro, muneca, .45, .3, C["hueso"])
    L.elip(cuerpo, 1.5, 2.0, C["cuerpo"])
    cab = (cuerpo[0], cuerpo[1] - 2.2)
    L.circ(cab, 1.2, C["cuerpo"])
    L.poly([(cab[0] - .9, cab[1] - .5), (cab[0] - 1.3, cab[1] - 2.2), (cab[0] - .2, cab[1] - 1)], C["oreja"])
    L.poly([(cab[0] + .9, cab[1] - .5), (cab[0] + 1.3, cab[1] - 2.2), (cab[0] + .2, cab[1] - 1)], C["oreja"])
    L.circ((cab[0] - .45, cab[1] - .1), .28, C["ojo"]); L.circ((cab[0] + .45, cab[1] - .1), .28, C["ojo"])
    if est == "ataque":   # la boca abierta con los colmillos
        L.rect(cab[0] - .5, cab[1] + .5, 1, .6, "#1a0a10")
        L.rect(cab[0] - .4, cab[1] + .5, .2, .4, C["colmillo"]); L.rect(cab[0] + .2, cab[1] + .5, .2, .4, C["colmillo"])
    seg(L, (cuerpo[0] - .4, cuerpo[1] + 1.6), (cuerpo[0] - .6, cuerpo[1] + 2.6), .2, .15, C["hueso"])   # patitas
    seg(L, (cuerpo[0] + .4, cuerpo[1] + 1.6), (cuerpo[0] + .6, cuerpo[1] + 2.6), .2, .15, C["hueso"])


CUERVO = dict(cuerpo="#24222c", pecho="#34303e", cuello="#24222c", cabeza="#2a2834", pico="#3a3a44", ojo="#ff9a48", ala="#2a2834", ala_lo="#16141c",
              ala_hi="#3e3a4c", primaria="#1e1c26", cola="#1a1820", muslo="#24222c", pata="#3a3a44", garra="#5a5a64", envergadura=7.5)
HALCON = dict(cuerpo="#6a4a2e", pecho="#e8dcc0", cuello="#7a5a3a", cabeza="#4a3626", pico="#3a3a44", ojo="#ffd040", ala="#7a5a3a", ala_lo="#4a3424",
              ala_hi="#9a7a52", primaria="#3a2a1c", cola="#6a4a2e", muslo="#e8dcc0", pata="#e8b830", garra="#1a1a1a", ceja="#2a1a10", envergadura=9.5,
              clava=True)

CRIATURAS = {
    "cuervo": (lambda L, e, f: ave(L, e, f, CUERVO, cuello=.6, pico=2.2, cola=3.2), (24, 18), {"base": 6, "prepara": 2, "picada": 3}),
    "halcon": (lambda L, e, f: ave(L, e, f, HALCON, cuello=.4, pico=1.6, cola=3.6), (28, 22), {"base": 6, "prepara": 2, "ataque": 2, "clavado": 4}),
    "garza": (garza, (30, 26), {"base": 6, "prepara": 2, "ataque": 2}),
    "murcielago": (murcielago, (24, 20), {"colgado": 2, "base": 4, "ataque": 4}),
}
CICLO = {"base", "colgado", "clavado", "ataque_m"}


def main(nombres):
    for nombre in nombres or CRIATURAS:
        fn, (w, h), cuadros = CRIATURAS[nombre]
        shutil.rmtree(RAIZ / "src" / "sprites" / f"b-{nombre}", ignore_errors=True)
        for est, n in cuadros.items():
            d = RAIZ / "src" / "sprites" / f"b-{nombre}" / est
            d.mkdir(parents=True, exist_ok=True)
            for i in range(n):
                L = Lienzo(w, h)
                ciclo = est in CICLO or (nombre == "murcielago")
                fn(L, est, i / n if ciclo else i / max(1, n - 1))
                L.bajar().save(d / f"frame_{i}.png")
        print(nombre, ", ".join(f"{e}×{n}" for e, n in cuadros.items()))


if __name__ == "__main__":
    main(sys.argv[1:])
