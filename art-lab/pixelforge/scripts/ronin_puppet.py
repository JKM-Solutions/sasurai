"""Títere del ronin: dibuja cada frame como una pose completa (no desplazando píxeles).

Se dibuja con formas limpias a SS× (supersample) y se baja a 48×64 por mayoría de
color por bloque: paleta fija, sin antialias, sin huecos interiores, sin contorno.

Uso:  python3 ronin_puppet.py <salida_dir> [--sheet hoja.png]
"""
from __future__ import annotations

import math
import sys
from collections import Counter
from pathlib import Path

from PIL import Image, ImageDraw

W, H = 48, 64
SS = 8
GROUND = 61.5  # y del piso (PLAYER_SPRITE_FOOT_Y = 2)


def hx(h):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 255)


# Paleta del PJ: 10 colores, nada más.
P = {
    "kasa": hx("#d6b47a"),      # sombrero paja
    "kasa_lo": hx("#8a6a3c"),   # ala inferior del sombrero
    "face": hx("#0a0b17"),      # cara en sombra
    "kimono": hx("#2c3462"),    # índigo, lado cercano
    "kimono_hi": hx("#7a82c0"), # brillo de hombro / manga cercana (más claro: se lee sobre fondos oscuros)
    "kimono_lo": hx("#171b38"), # lado lejano
    "hakama": hx("#252a52"),    # pierna cercana
    "hakama_lo": hx("#11132a"), # pierna lejana
    "obi": hx("#c23428"),       # obi y bufanda
    "scarf": hx("#8e2219"),     # bufanda en sombra
    "boot": hx("#2a2518"),
    "saya": hx("#16182b"),      # vaina
    "kin": hx("#d8a445"),       # tsuba / remate
    "skin": hx("#9c8268"),      # mano
    "steel": hx("#e8eef5"),     # hoja desenvainada
    "steel_lo": hx("#9aa6b8"),  # filo en sombra
}


def rot(v, deg):
    a = math.radians(deg)
    x, y = v
    return (x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a))


def add(a, b):
    return (a[0] + b[0], a[1] + b[1])


def limb_quad(p0, p1, w0, w1):
    """Cuadrilátero de p0 a p1 con anchos w0 (en p0) y w1 (en p1)."""
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]
    L = math.hypot(dx, dy) or 1
    nx, ny = -dy / L, dx / L
    return [
        (p0[0] + nx * w0 / 2, p0[1] + ny * w0 / 2),
        (p1[0] + nx * w1 / 2, p1[1] + ny * w1 / 2),
        (p1[0] - nx * w1 / 2, p1[1] - ny * w1 / 2),
        (p0[0] - nx * w0 / 2, p0[1] - ny * w0 / 2),
    ]


def down(deg, length):
    """Vector hacia abajo rotado `deg` (positivo = hacia adelante, +x)."""
    return rot((0, length), -deg)


class Canvas:
    def __init__(self, w=None, h=None):
        self.w, self.h = w or W, h or H
        self.k, self.o = 1.0, (0.0, 0.0)   # escala del personaje alrededor de un pivote (los pies)
        self.im = Image.new("RGBA", (self.w * SS, self.h * SS), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def tf(self, x, y):
        return ((self.o[0] + (x - self.o[0]) * self.k) * SS, (self.o[1] + (y - self.o[1]) * self.k) * SS)

    def poly(self, pts, col):
        self.d.polygon([self.tf(x, y) for x, y in pts], fill=P[col])

    def circle(self, c, r, col):
        x, y = self.tf(*c)
        r = r * self.k * SS
        self.d.ellipse([x - r, y - r, x + r, y + r], fill=P[col])

    def line(self, a, b, w, col):
        self.poly(limb_quad(a, b, w, w), col)
        self.circle(a, w / 2, col)
        self.circle(b, w / 2, col)

    def downsample(self):
        src = self.im.load()
        out = Image.new("RGBA", (self.w, self.h), (0, 0, 0, 0))
        o = out.load()
        for y in range(self.h):
            for x in range(self.w):
                c = Counter(src[x * SS + i, y * SS + j] for i in range(SS) for j in range(SS))
                clear = sum(n for col, n in c.items() if col[3] == 0)
                if clear > SS * SS * 0.55:
                    continue
                best = max(((n, col) for col, n in c.items() if col[3] > 0), default=None)
                if best:
                    o[x, y] = best[1]
        return out


def leg(cv, hip, thigh_deg, knee_bend, near, flare):
    """Pierna con hakama: muslo + canilla que se ensancha al ruedo + bota."""
    knee = add(hip, down(thigh_deg, 9.5))
    shin_deg = thigh_deg - knee_bend
    ankle = add(knee, down(shin_deg, 9.0))
    col = "hakama" if near else "hakama_lo"
    # bota: pie apuntando adelante, siguiendo un poco la canilla
    foot_deg = max(-20, min(25, shin_deg * 0.5)) if knee_bend < 70 else shin_deg * 0.8
    toe = add(ankle, rot((3.6, 0), -foot_deg * 0.6))
    cv.line(add(ankle, (-0.6, -0.4)), toe, 2.4, "boot")
    # hakama: ancho en la cadera, se abre en el ruedo (por arriba de la bota)
    hem = add(knee, down(shin_deg, 7.6))
    cv.poly(limb_quad(hip, knee, 6.0, 6.2), col)
    cv.poly(limb_quad(knee, hem, 6.2, 7.0 + flare), col)
    cv.circle(knee, 3.1, col)
    return ankle


def arm(cv, shoulder, upper_deg, elbow_bend, near, sleeve_wave):
    elbow = add(shoulder, down(upper_deg, 7.2))
    fore_deg = upper_deg + elbow_bend
    hand = add(elbow, down(fore_deg, 6.2))
    col = "kimono_hi" if near else "kimono_lo"
    # manga ancha del kimono: cuelga y flamea hacia atrás
    sl0 = add(shoulder, (0, 0.5))
    tip = add(elbow, rot((-(4.2 + sleeve_wave), 4.2), 0))
    cv.poly([add(sl0, (-2.0, 0)), add(sl0, (2.0, 0)), add(elbow, (2.2, 1.2)), tip, add(elbow, (-2.8, -1.2))], col)
    cv.line(elbow, hand, 2.7, "kimono_hi" if near else "kimono_lo")
    cv.circle(hand, 1.6, "skin" if near else "boot")
    return hand


def draw_ronin(pose):
    cv = Canvas()
    bob = pose["bob"]
    lean = pose["lean"]
    hip = (pose.get("hip_x", 23.0), GROUND - 19.0 + bob)
    neck = add(hip, rot((0, -14.0), lean))
    near_sh = add(neck, rot((0.8, 1.5), lean))
    far_sh = add(neck, rot((-0.8, 1.2), lean))
    t = pose["t"]

    # --- capa lejana: bufanda, brazo y pierna lejanos
    wave = math.sin(t * 2 * math.pi)
    sc0 = add(neck, rot((-1.0, 0.5), lean))
    pts_top, pts_bot = [], []
    for i in range(6):
        u = i / 5
        x = sc0[0] - 3 - u * 12
        y = (sc0[1] + u * (3.5 + pose.get("scarf_dy", 0)) +
             math.sin(t * 2 * math.pi - u * 3.2) * (0.6 + u * 2.2) * pose.get("scarf_amp", 1))
        x += u * pose.get("scarf_dx", 0)
        w = 2.6 - u * 1.2
        pts_top.append((x, y - w / 2))
        pts_bot.append((x, y + w / 2))
    cv.poly(pts_top + pts_bot[::-1], "scarf")

    arm(cv, far_sh, pose["far_arm"], pose["far_elbow"], False, 1.0 + wave)
    leg(cv, add(hip, (-0.8, 0)), pose["far_thigh"], pose["far_knee"], False, pose["flare"])

    # --- torso (haori) con faldón que flamea atrás
    tail = add(hip, (-4.5 - pose["tail"], 6.5 + abs(wave) * 0.6))
    body = [
        add(neck, rot((-4.0, 0), lean)),
        add(neck, rot((3.8, 0), lean)),
        add(hip, rot((4.6, 1.5), lean * 0.5)),
        add(hip, (2.5, 5.5)),
        add(hip, (-1.5, 6.5)),
        tail,
        add(hip, rot((-4.0, -1.0), lean * 0.5)),
    ]
    cv.poly(body, "kimono")
    # sombra de la espalda (volumen interno, no contorno)
    back = [add(neck, rot((-3.4, 0), lean)), add(neck, rot((-1.6, 0), lean)),
            add(hip, rot((-2.2, 0), lean * 0.5)), tail, add(hip, rot((-4.0, -1.0), lean * 0.5))]
    cv.poly(back, "kimono_lo")
    # solapa cruzada del kimono
    cv.poly([add(neck, rot((-0.4, 0.2), lean)), add(neck, rot((1.6, 0.2), lean)),
             add(neck, rot((2.6, 6.5), lean)), add(neck, rot((1.6, 6.8), lean))], "kimono_hi")
    # obi
    ob = add(hip, rot((0, -2.6), lean * 0.6))
    cv.poly(limb_quad(add(ob, rot((-4.3, 0), lean * 0.6)), add(ob, rot((4.4, 0), lean * 0.6)), 2.6, 2.6), "obi")

    # --- katana envainada en la cadera, apunta hacia atrás y abajo
    k0 = add(ob, rot((3.0, -0.6), lean * 0.6))
    kdir = rot((-1, 0.0), -18 + pose["saya_swing"])
    kend = add(k0, (kdir[0] * 17, kdir[1] * 17 + 3.0))
    cv.line(k0, kend, 1.5, "saya")
    if pose.get("blade") is None:
        hilt = add(k0, (-kdir[0] * 4.5, -kdir[1] * 4.5 - 1.2))
        cv.line(k0, hilt, 1.5, "obi")
    cv.circle(k0, 1.2, "kin")

    # --- pierna y brazo cercanos
    leg(cv, add(hip, (0.8, 0.3)), pose["near_thigh"], pose["near_knee"], True, pose["flare"])
    hand = arm(cv, near_sh, pose["near_arm"], pose["near_elbow"], True, 1.2 - wave)
    if pose.get("blade") is not None:
        bd = rot((1, 0), pose["blade"])
        grip0 = add(hand, (-bd[0] * 3.2, -bd[1] * 3.2))
        tsuba = add(hand, (bd[0] * 1.6, bd[1] * 1.6))
        bl = pose.get("blade_len", 13)
        tip = add(hand, (bd[0] * bl, bd[1] * bl))
        cv.line(grip0, tsuba, 1.7, "obi")
        cv.poly(limb_quad(tsuba, tip, 2.8, 1.2), "steel_lo")
        cv.poly(limb_quad(add(tsuba, (bd[1] * 0.5, -bd[0] * 0.5)), add(tip, (bd[1] * 0.3, -bd[0] * 0.3)), 1.6, 0.8), "steel")
        cv.circle(tsuba, 1.3, "kin")
        cv.circle(hand, 1.6, "skin")

    # --- cabeza: cara en sombra bajo el kasa
    head = add(neck, rot((0.6, -3.0), lean))
    cv.circle(head, 3.0, "face")
    brim = add(head, (0, -1.6))
    tilt = pose["hat_tilt"]
    hl = add(brim, rot((-11.5, 0.8), tilt))
    hr = add(brim, rot((11.0, 0.8), tilt))
    apex = add(brim, rot((0.4, -6.2), tilt))
    cv.poly([hl, apex, hr, add(brim, rot((0, 2.4), tilt))], "kasa_lo")
    cv.poly([hl, apex, hr, add(brim, rot((0, 0.6), tilt))], "kasa")
    # cara: ojo con brillo bajo el ala
    cv.circle(add(head, (1.6, 0.6)), 0.55, "kin")
    return cv.downsample()


# Ciclo de corrida de 8 frames. Ángulos en grados: thigh desde la vertical (+ adelante),
# knee = cuánto se dobla la canilla hacia atrás. Mitad 2 es el espejo de la mitad 1.
HALF = [
    # contacto: pierna adelante estirada, la de atrás doblada empujando
    dict(a_thigh=34, a_knee=12, b_thigh=-28, b_knee=55, bob=0.6, lean=14, a_arm=-60, a_elb=55, b_arm=55, b_elb=85, flare=1.5),
    # carga: el peso cae, rodilla de apoyo se dobla, la de atrás sube el talón
    dict(a_thigh=16, a_knee=38, b_thigh=-12, b_knee=100, bob=2.2, lean=16, a_arm=-35, a_elb=60, b_arm=30, b_elb=90, flare=1.0),
    # paso: apoyo bajo el cuerpo, la otra pasa alta y doblada
    dict(a_thigh=-6, a_knee=22, b_thigh=28, b_knee=115, bob=0.8, lean=15, a_arm=5, a_elb=75, b_arm=-5, b_elb=75, flare=0.5),
    # vuelo: empuje, ambos pies en el aire, rodilla delantera arriba
    dict(a_thigh=-34, a_knee=40, b_thigh=55, b_knee=75, bob=-1.4, lean=13, a_arm=50, a_elb=90, b_arm=-55, b_elb=50, flare=2.0),
]


def run_cycle():
    frames = []
    for half in range(2):
        for i, k in enumerate(HALF):
            near_is_a = half == 0
            t = (half * 4 + i) / 8
            pose = dict(
                t=t, bob=k["bob"], lean=k["lean"], flare=k["flare"],
                near_thigh=k["a_thigh"] if near_is_a else k["b_thigh"],
                near_knee=k["a_knee"] if near_is_a else k["b_knee"],
                far_thigh=k["b_thigh"] if near_is_a else k["a_thigh"],
                far_knee=k["b_knee"] if near_is_a else k["a_knee"],
                # brazos opuestos a las piernas
                near_arm=k["a_arm"] if near_is_a else k["b_arm"],
                near_elbow=k["a_elb"] if near_is_a else k["b_elb"],
                far_arm=k["b_arm"] if near_is_a else k["a_arm"],
                far_elbow=k["b_elb"] if near_is_a else k["a_elb"],
                tail=1.5 + 1.5 * math.sin(t * 4 * math.pi),
                saya_swing=3 * math.sin(t * 4 * math.pi),
                hat_tilt=-2 + k["bob"] * 0.6,
            )
            frames.append(draw_ronin(pose))
    return frames


def base_pose(**kw):
    p = dict(t=0, bob=0, lean=4, flare=0, near_thigh=4, near_knee=4, far_thigh=-4, far_knee=4,
             near_arm=-6, near_elbow=20, far_arm=8, far_elbow=20, tail=0.5, saya_swing=0,
             hat_tilt=0, scarf_dy=6, scarf_amp=0.5, scarf_dx=4)
    p.update(kw)
    return p


def idle_cycle():
    """Quieto: respira (sube y baja el pecho), la bufanda se mece. Mano cerca de la empuñadura."""
    out = []
    for i in range(6):
        t = i / 6
        br = math.sin(t * 2 * math.pi)
        out.append(draw_ronin(base_pose(
            t=t, bob=0.5 + br * 0.5, lean=3 + br * 0.8, near_thigh=6, near_knee=8, far_thigh=-5, far_knee=6,
            near_arm=14 + br * 2, near_elbow=42, far_arm=-10 - br * 2, far_elbow=25,
            tail=0.6 + br * 0.4, hat_tilt=-br * 1.2, scarf_amp=0.6, scarf_dy=5.5 + br)))
    return out


def jump_frames():
    """Subida: impulso con rodilla delantera alta, brazos arriba; la bufanda cuelga abajo."""
    out = []
    for i, k in enumerate([0.0, 1.0]):
        out.append(draw_ronin(base_pose(
            t=0.15 + i * 0.25, bob=-1.5 - k, lean=6 - k * 3,
            near_thigh=60 + k * 15, near_knee=95 + k * 15, far_thigh=-15 + k * 25, far_knee=55 + k * 35,
            near_arm=45 + k * 25, near_elbow=60, far_arm=-50 - k * 15, far_elbow=40,
            flare=2.5, tail=2 + k, hat_tilt=-6, scarf_dy=9, scarf_dx=4, scarf_amp=0.7)))
    return out


def fall_frames():
    """Caída: piernas abiertas buscando el piso, brazos abiertos; la bufanda y el faldón suben."""
    out = []
    for i in range(2):
        w = i * 1.0
        out.append(draw_ronin(base_pose(
            t=0.5 + i * 0.25, bob=-1.0, lean=-4,
            near_thigh=25 + w * 5, near_knee=30 + w * 10, far_thigh=-20 - w * 5, far_knee=45,
            near_arm=-80 - w * 10, near_elbow=-20, far_arm=70 + w * 10, far_elbow=30,
            flare=3.5, tail=3.5 + w, hat_tilt=5, scarf_dy=-11 - w * 2, scarf_dx=6, scarf_amp=1.0)))
    return out


def slash_frames():
    """Tajo lateral en 3 tiempos: guardia alta, corte, seguimiento. Estocada con el cuerpo."""
    keys = [
        # guardia: katana arriba y atrás, cuerpo cargado atrás
        dict(lean=-6, bob=1.0, near_thigh=22, near_knee=25, far_thigh=-22, far_knee=30,
             near_arm=-150, near_elbow=-10, far_arm=-130, far_elbow=-20, blade=-125, blade_len=10, tail=1),
        # corte: brazo extendido al frente, hoja horizontal, zancada larga
        dict(lean=20, bob=2.2, near_thigh=45, near_knee=40, far_thigh=-35, far_knee=20,
             near_arm=95, near_elbow=-5, far_arm=70, far_elbow=10, blade=-5, tail=4, flare=2.5),
        # seguimiento: la hoja termina abajo adelante
        dict(lean=14, bob=2.0, near_thigh=40, near_knee=45, far_thigh=-32, far_knee=25,
             near_arm=55, near_elbow=10, far_arm=40, far_elbow=20, blade=40, tail=3, flare=2),
    ]
    return [draw_ronin(base_pose(t=0.2 + i * 0.3, scarf_dy=1, scarf_dx=-2, scarf_amp=1.2, hip_x=18, **k))
            for i, k in enumerate(keys)]


def slash_up_frames():
    """Tajo hacia arriba: agacha y carga abajo, corta vertical, termina arriba."""
    keys = [
        dict(lean=8, bob=2.5, near_thigh=25, near_knee=55, far_thigh=-20, far_knee=50,
             near_arm=30, near_elbow=20, far_arm=10, far_elbow=20, blade=150, blade_len=11),
        dict(lean=-4, bob=-0.5, near_thigh=10, near_knee=10, far_thigh=-12, far_knee=15,
             near_arm=165, near_elbow=5, far_arm=150, far_elbow=10, blade=-85),
        dict(lean=-8, bob=0, near_thigh=8, near_knee=12, far_thigh=-10, far_knee=15,
             near_arm=175, near_elbow=-20, far_arm=160, far_elbow=-10, blade=-115),
    ]
    return [draw_ronin(base_pose(t=0.3 + i * 0.25, scarf_dy=7, scarf_amp=1.0, hip_x=22, tail=2, flare=1.5, **k))
            for i, k in enumerate(keys)]


def slash_down_frames():
    """Tajo hacia abajo en el aire (el del rebote): piernas recogidas, hoja apuntando al piso."""
    keys = [
        dict(lean=-6, near_arm=165, near_elbow=10, far_arm=150, far_elbow=10, blade=-100),
        dict(lean=12, near_arm=25, near_elbow=-5, far_arm=15, far_elbow=0, blade=88),
        dict(lean=15, near_arm=10, near_elbow=-10, far_arm=5, far_elbow=0, blade=100),
    ]
    return [draw_ronin(base_pose(t=0.2 + i * 0.25, bob=-6, near_thigh=55, near_knee=110, far_thigh=35, far_knee=120,
                                 flare=2.5, tail=3, scarf_dy=-8, scarf_dx=4, scarf_amp=1.0, hip_x=22,
                                 hat_tilt=6, blade_len=12, **k))
            for i, k in enumerate(keys)]


def dash_frames():
    """Impulso: el cuerpo se tira adelante, piernas estiradas atrás, todo flamea."""
    out = []
    for i in range(2):
        w = math.sin(i * math.pi)
        out.append(draw_ronin(base_pose(
            t=i * 0.5, bob=-1.0, lean=38, hip_x=25,
            near_thigh=-40 - i * 8, near_knee=25, far_thigh=-15 + i * 6, far_knee=70,
            near_arm=-110, near_elbow=-10, far_arm=-95, far_elbow=-5,
            flare=3.0, tail=7 + i, hat_tilt=-10, scarf_dy=-2 + w, scarf_dx=-6, scarf_amp=0.5)))
    return out


def hurt_frames():
    """Golpe recibido: retrocede doblado, brazos sueltos, el sombrero se ladea."""
    keys = [
        dict(lean=-18, bob=1.0, near_arm=-60, near_elbow=-40, far_arm=60, far_elbow=40, hat_tilt=12,
             near_thigh=20, near_knee=30, far_thigh=-5, far_knee=40),
        dict(lean=-10, bob=2.0, near_arm=-35, near_elbow=-20, far_arm=40, far_elbow=30, hat_tilt=8,
             near_thigh=25, near_knee=45, far_thigh=-10, far_knee=50),
    ]
    return [draw_ronin(base_pose(t=0.6 + i * 0.2, scarf_dy=3, scarf_dx=3, scarf_amp=1.3, tail=3, flare=2, **k))
            for i, k in enumerate(keys)]


def cura_frames():
    """Concentrarse (curarse): rodilla en tierra, katana vertical frente al pecho, cabeza baja. Respira (2 cuadros)."""
    out = []
    for i in range(2):
        br = (-0.4, 0.4)[i]
        out.append(draw_ronin(base_pose(
            t=0.3 + i * 0.5, bob=8 + br * 0.3, lean=6 + br, hip_x=22,
            near_thigh=80, near_knee=80, far_thigh=-12, far_knee=78,
            near_arm=40, near_elbow=70, far_arm=30, far_elbow=80, blade=-92, blade_len=14,
            tail=0.2, hat_tilt=7 + br, scarf_dy=7, scarf_amp=0.3, scarf_dx=6)))
    return out


def kiai_frames():
    """Kiai: inspira echado atrás, grita con el pecho adelante y la mano abierta, y se asienta (3 cuadros)."""
    keys = [
        dict(lean=-9, bob=0.6, near_thigh=10, near_knee=12, far_thigh=-12, far_knee=14,
             near_arm=-40, near_elbow=60, far_arm=-60, far_elbow=50, hat_tilt=-8, tail=1, scarf_amp=0.8),
        dict(lean=16, bob=2.4, near_thigh=38, near_knee=30, far_thigh=-32, far_knee=18,
             near_arm=100, near_elbow=-5, far_arm=-70, far_elbow=10, hat_tilt=-14, tail=4, flare=2.5,
             scarf_dy=-2, scarf_dx=-4, scarf_amp=1.6),
        dict(lean=10, bob=2.0, near_thigh=32, near_knee=30, far_thigh=-28, far_knee=20,
             near_arm=80, near_elbow=10, far_arm=-50, far_elbow=20, hat_tilt=-6, tail=3, flare=1.5,
             scarf_dy=1, scarf_dx=-2, scarf_amp=1.2),
    ]
    return [draw_ronin(base_pose(t=0.2 + i * 0.3, **k)) for i, k in enumerate(keys)]


SETS = {"run": run_cycle, "idle": idle_cycle, "jump_up": jump_frames, "fall": fall_frames,
        "slash_side": slash_frames, "slash_up": slash_up_frames, "slash_down": slash_down_frames,
        "dash": dash_frames, "hurt": hurt_frames, "cura": cura_frames, "kiai": kiai_frames}


def save_sheet(path, sets):
    k = 3
    bgs = [(239, 230, 210, 255), (255, 255, 255, 255), (46, 50, 62, 255), (10, 10, 14, 255)]
    rows = [(n, f, bg) for n, fr in sets.items() for bg in bgs[:2] for f in [fr]]
    cols = max(len(fr) for fr in sets.values())
    sheet = Image.new("RGBA", (cols * (W * k + 6), len(rows) * (H * k + 6)), (120, 120, 120, 255))
    for r, (n, fr, bg) in enumerate(rows):
        for c, f in enumerate(fr):
            tile = Image.new("RGBA", (W, H), bg)
            tile.alpha_composite(f)
            sheet.paste(tile.resize((W * k, H * k), Image.NEAREST), (c * (W * k + 6), r * (H * k + 6)))
    sheet.save(path)


def main():
    out = Path(sys.argv[1])
    names = [a for a in sys.argv[2:] if a in SETS] or list(SETS)
    sets = {n: SETS[n]() for n in names}
    for n, frames in sets.items():
        d = out / n
        d.mkdir(parents=True, exist_ok=True)
        for old in d.glob("frame_*.png"):
            old.unlink()
        for i, f in enumerate(frames):
            f.save(d / f"frame_{i}.png")
        print(f"{n}: {len(frames)} frames -> {d}")
    if "--sheet" in sys.argv:
        save_sheet(sys.argv[sys.argv.index("--sheet") + 1], sets)


if __name__ == "__main__":
    main()
