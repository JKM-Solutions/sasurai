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
    "kimono_hi": hx("#4a5694"), # brillo de hombro / manga cercana
    "kimono_lo": hx("#171b38"), # lado lejano
    "hakama": hx("#252a52"),    # pierna cercana
    "hakama_lo": hx("#11132a"), # pierna lejana
    "obi": hx("#c23428"),       # obi y bufanda
    "scarf": hx("#8e2219"),     # bufanda en sombra
    "boot": hx("#2a2518"),
    "saya": hx("#16182b"),      # vaina
    "kin": hx("#d8a445"),       # tsuba / remate
    "skin": hx("#9c8268"),      # mano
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
    def __init__(self):
        self.im = Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def poly(self, pts, col):
        self.d.polygon([(x * SS, y * SS) for x, y in pts], fill=P[col])

    def circle(self, c, r, col):
        x, y = c
        self.d.ellipse([(x - r) * SS, (y - r) * SS, (x + r) * SS, (y + r) * SS], fill=P[col])

    def line(self, a, b, w, col):
        self.poly(limb_quad(a, b, w, w), col)
        self.circle(a, w / 2, col)
        self.circle(b, w / 2, col)

    def downsample(self):
        src = self.im.load()
        out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        o = out.load()
        for y in range(H):
            for x in range(W):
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
    elbow = add(shoulder, down(upper_deg, 6.0))
    fore_deg = upper_deg + elbow_bend
    hand = add(elbow, down(fore_deg, 5.0))
    col = "kimono_hi" if near else "kimono_lo"
    # manga ancha del kimono: cuelga y flamea hacia atrás
    sl0 = add(shoulder, (0, 0.5))
    tip = add(elbow, rot((-(3.5 + sleeve_wave), 3.5), 0))
    cv.poly([add(sl0, (-1.6, 0)), add(sl0, (1.6, 0)), add(elbow, (1.8, 1.0)), tip, add(elbow, (-2.4, -1.0))], col)
    cv.line(elbow, hand, 2.0, "kimono" if near else "kimono_lo")
    cv.circle(hand, 1.2, "skin" if near else "boot")
    return hand


def draw_ronin(pose):
    cv = Canvas()
    bob = pose["bob"]
    lean = pose["lean"]
    hip = (23.0, GROUND - 19.0 + bob)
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
        y = sc0[1] + u * 3.5 + math.sin(t * 2 * math.pi - u * 3.2) * (0.6 + u * 2.2)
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
    hilt = add(k0, (-kdir[0] * 4.5, -kdir[1] * 4.5 - 1.2))
    cv.line(k0, hilt, 1.5, "obi")
    cv.circle(k0, 1.2, "kin")

    # --- pierna y brazo cercanos
    leg(cv, add(hip, (0.8, 0.3)), pose["near_thigh"], pose["near_knee"], True, pose["flare"])
    arm(cv, near_sh, pose["near_arm"], pose["near_elbow"], True, 1.2 - wave)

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
    dict(a_thigh=34, a_knee=12, b_thigh=-28, b_knee=55, bob=0.6, lean=14, a_arm=-45, a_elb=-35, b_arm=40, b_elb=-60, flare=1.5),
    # carga: el peso cae, rodilla de apoyo se dobla, la de atrás sube el talón
    dict(a_thigh=16, a_knee=38, b_thigh=-12, b_knee=100, bob=2.2, lean=16, a_arm=-25, a_elb=-30, b_arm=20, b_elb=-55, flare=1.0),
    # paso: apoyo bajo el cuerpo, la otra pasa alta y doblada
    dict(a_thigh=-6, a_knee=22, b_thigh=28, b_knee=115, bob=0.8, lean=15, a_arm=5, a_elb=-30, b_arm=-10, b_elb=-50, flare=0.5),
    # vuelo: empuje, ambos pies en el aire, rodilla delantera arriba
    dict(a_thigh=-34, a_knee=40, b_thigh=55, b_knee=75, bob=-1.4, lean=13, a_arm=35, a_elb=-55, b_arm=-40, b_elb=-40, flare=2.0),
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
                near_arm=k["b_arm"] if near_is_a else k["a_arm"],
                near_elbow=k["b_elb"] if near_is_a else k["a_elb"],
                far_arm=k["a_arm"] if near_is_a else k["b_arm"],
                far_elbow=k["a_elb"] if near_is_a else k["b_elb"],
                tail=1.5 + 1.5 * math.sin(t * 4 * math.pi),
                saya_swing=3 * math.sin(t * 4 * math.pi),
                hat_tilt=-2 + k["bob"] * 0.6,
            )
            frames.append(draw_ronin(pose))
    return frames


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    frames = run_cycle()
    for i, f in enumerate(frames):
        f.save(out / f"frame_{i}.png")
    if "--sheet" in sys.argv:
        k = 3
        bgs = [(239, 230, 210, 255), (255, 255, 255, 255), (46, 50, 62, 255), (10, 10, 14, 255)]
        sheet = Image.new("RGBA", (len(frames) * (W * k + 6), len(bgs) * (H * k + 6)), (120, 120, 120, 255))
        for r, bg in enumerate(bgs):
            for c, f in enumerate(frames):
                tile = Image.new("RGBA", (W, H), bg)
                tile.alpha_composite(f)
                sheet.paste(tile.resize((W * k, H * k), Image.NEAREST), (c * (W * k + 6), r * (H * k + 6)))
        sheet.save(sys.argv[sys.argv.index("--sheet") + 1])
    print(f"{len(frames)} frames -> {out}")


if __name__ == "__main__":
    main()
