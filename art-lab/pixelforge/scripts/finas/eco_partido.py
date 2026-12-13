"""Eco partido (élite del Torii): el eco de un rōnin hecho de tinta, con una grieta roja de arriba abajo que se abre
antes de cada tajo. Al primer golpe se parte en dos «mitades de eco» (eco-mitad), más chicas y rápidas.
La grieta se hace en el pos-proceso: el cuadro se corta por el eje y las mitades se separan.
Estados: base (6), prepara (la grieta se abre, 2), ataque (tajo ancho con las mitades separadas, 2), recover (2).
Eco-mitad: base (4), ataque (embiste, 2).
Uso: python3 finas/eco_partido.py   → src/sprites/b-eco-partido y b-eco-mitad
"""
from _nuevos import *  # noqa: F401,F403

C = dict(tinta="#14080c", tinta_hi="#2a1218", tinta_lo="#0a0406", rojo="#e63040", rojo_hi="#ff8a70", ojo="#ff4650")
COLS = dict(pierna=C["tinta"], pierna_lo=C["tinta_lo"], polaina=C["tinta_hi"], polaina_lo=None, brazo=C["tinta_hi"], manga=C["tinta"], brazo_lo=C["tinta_lo"], manga_lo=C["tinta_lo"], mano=C["tinta_hi"])


def eco(L, est, f, mitad=False):
    ph = f * TAU
    if est == "base":
        pi_, bob = caminar(f, 22, 6, 12); incl, br, ang = 5, ((60, 95), (35, 70)), 128
    elif est == "prepara":
        pi_, bob, incl = ((26, 0), (-22, -6)), .5 + math.sin(f * 30) * .15, -4; br, ang = ((165, 175), (60, 90)), -150
    elif est == "ataque":
        pi_, bob, incl = ((36, 6), (-30, -10)), .6, 16; br, ang = ((105, 95), (70, 80)), 94
    else:
        pi_, bob, incl = ((18, 4), (-16, -4)), .8 + math.sin(ph) * .25, 12; br, ang = ((40, 20), (40, 70)), 25

    def torso(L, x):
        ca, pe = x["cadera"], x["pecho"]
        L.poly([(ca[0] - 2.7, ca[1] + 3.0), (pe[0] - 2.6, pe[1] + .3), (pe[0] + 2.5, pe[1]), (ca[0] + 2.8, ca[1] + 3.0)], C["tinta"])
        L.poly([(ca[0] - 2.7, ca[1] + 3.0), (pe[0] - 2.6, pe[1] + .3), (pe[0] - 1.0, pe[1] + .3), (ca[0] - 1.2, ca[1] + 3.0)], C["tinta_lo"])
        L.rect(ca[0] - 2.8, ca[1] - .1, 5.6, .9, C["tinta_hi"])
        # bufanda deshilachada al viento
        for k in range(3):
            y = pe[1] + .3 + k * .7
            cinta(L, [(pe[0] - 1.6, y), (pe[0] - 4 - k, y + math.sin(ph + k) * .8), (pe[0] - 7 - k * 1.4, y + 1.2 + math.sin(ph + k + 1) * 1.1)], .9, .2, C["tinta_hi"])

    def cabeza(L, x, cab):
        L.circ((cab[0] + .3, cab[1] + .2), 2.0, C["tinta"])
        L.circ((cab[0] + 1.4, cab[1]), .42, C["ojo"]); L.circ((cab[0] - .1, cab[1]), .35, C["ojo"])
        L.poly([(cab[0] - 4.8, cab[1] - .9), (cab[0] + .2, cab[1] - 4.4), (cab[0] + 5.2, cab[1] - .9), (cab[0] + .2, cab[1] - .2)], C["tinta_hi"])   # kasa
        L.poly([(cab[0] - 4.8, cab[1] - .9), (cab[0] + .2, cab[1] - 4.4), (cab[0] + .4, cab[1] - .9)], C["tinta"])

    def arma(L, x, mano):
        espada(L, mano, ang, 11, hoja="#3a2030", filo="#e63040", tsuba="#5a2a30", tsuka="#0a0406")
        if est == "ataque" and f > .2:
            pe = x["pecho"]
            arco_tajo(L, (pe[0] + 1, pe[1] + 1.5), 13, math.radians(-75), math.radians(18), C["rojo"], 1.5)

    ctx, cab, mano = humano(L, piernas=pi_, incl=incl, bob=bob, brazos=br, cols=COLS, torso=torso, cabeza=cabeza, arma=arma, cadera_y=-6.4)
    return ctx


def partir(im, est, i, n, sep_de):
    """Corta por la columna central y abre la grieta roja de ancho sep."""
    sep = sep_de(est, i, n)
    w, h = im.size
    cx = w // 2
    out = Image.new("RGBA", (w + sep * 2, h), (0, 0, 0, 0))
    out.alpha_composite(im.crop((0, 0, cx, h)), (0, 0))
    out.alpha_composite(im.crop((cx, 0, w, h)), (cx + sep * 2, 0))
    px = out.load()
    for y in range(h):
        if not any(im.getpixel((x, y))[3] for x in (cx - 1, cx)):
            continue
        # grieta quebrada: zigzag de 1-2 px
        z = (y // 3) % 2
        for x in range(cx - 1 + z, cx + sep * 2 + 1 + z):
            if 0 <= x < out.width and (px[x, y][3] == 0 or sep > 0):
                if sep > 0 or x in (cx - 1 + z, cx + z):
                    px[x, y] = tuple(int(v) for v in ((255, 138, 112, 255) if (y % 5 == 0) else (230, 48, 64, 255)))
    return out


def sep_eco(est, i, n):
    return {"base": 0, "prepara": 1 + i, "ataque": 3, "recover": 1}[est]


def _w(e):
    return lambda L, f: eco(L, e, f)


def _mitad(est):
    def fn(L, f):
        eco(L, "base" if est == "base" else "ataque", f)
    return fn


def recorte(im, est, i, n):
    # eco-mitad: se queda con la mitad delantera (la de la espada)
    w, h = im.size
    out = im.crop((w // 2 - 1, 0, w, h)); full = Image.new("RGBA", (w // 2 + 8, h), (0, 0, 0, 0)); full.alpha_composite(out, (4, 0))
    px = full.load()
    for y in range(h):
        if full.getpixel((4, y))[3]:
            px[4, y] = (230, 48, 64, 255)
    return full


if __name__ == "__main__":
    S = {"base": (6, True), "prepara": (2, False), "ataque": (2, False), "recover": (2, True)}
    guardar("eco-partido", {e: (n, c, _w(e)) for e, (n, c) in S.items()}, 30, 28, post=lambda im, e, i, n: partir(im, e, i, n, sep_eco))
    guardar("eco-mitad", {"base": (4, True, _mitad("base")), "ataque": (2, False, _mitad("ataque"))}, 30, 28, post=recorte)
