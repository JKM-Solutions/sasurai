"""Títere del ashigaru (lancero): mismo método que el ronin, otro cuerpo.

Más bajo y macizo que el ronin, coraza de placas con cordones rojos, faldar de láminas (kusazuri),
jingasa chata con borde rojo, ojos rojos y una lanza larga sostenida con las dos manos.
Lienzo 120×64 (la lanza es larga); el centro del cuerpo está en x=38, el piso en y=62.5.

Uso:  python3 ashigaru_puppet.py <salida_dir> [--sheet hoja.png]
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from ronin_puppet import P, Canvas, add, down, hx, limb_quad, rot  # noqa: E402

AW, AH = 120, 64
CX, GROUND = 38.0, 62.5
ESCALA = 1.45   # mismo tamaño en el mundo que el lancero dibujado por código

P.update({
    # negro laqueado con el filo de las placas en hueso: contraste interno contra los fondos granate
    "a_armor": hx("#1d1517"),     # coraza laqueada
    "a_armor_hi": hx("#d6c9aa"),  # filo hueso de las placas
    "a_armor_lo": hx("#0d090a"),  # coraza en sombra
    "a_lace": hx("#d23c2c"),      # cordones (C.shu)
    "a_cloth": hx("#2b1d1c"),     # pantalón y mangas
    "a_cloth_lo": hx("#130c0b"),  # lado lejano
    "a_sandal": hx("#0e0b0a"),
    "a_hat": hx("#1c1d2b"),       # jingasa laqueada
    "a_hat_hi": hx("#34364d"),
    "a_hat_rim": hx("#a12a1e"),
    "a_face": hx("#120a08"),
    "a_eye": hx("#ff5a3c"),
    "a_shaft": hx("#7a5a36"),
    "a_shaft_lo": hx("#4e3820"),
    "a_steel": hx("#e8eef5"),
    "a_steel_lo": hx("#9aa6b8"),
    "kin": hx("#d8a445"),
})


def leg(cv, hip, thigh, knee_bend, near):
    knee = add(hip, down(thigh, 7.0))
    shin = thigh - knee_bend
    ankle = add(knee, down(shin, 6.8))
    col = "a_cloth" if near else "a_cloth_lo"
    cv.poly(limb_quad(hip, knee, 4.6, 4.0), col)
    cv.poly(limb_quad(knee, ankle, 4.0, 3.2), col)
    cv.circle(knee, 2.1, col)
    # polaina (kyahan) un poco más clara en la pierna cercana
    if near:
        cv.poly(limb_quad(add(knee, down(shin, 2.2)), add(ankle, down(shin, -0.6)), 3.4, 3.0), "a_armor_lo")
    toe = add(ankle, rot((3.0, 0), -max(-15, min(20, shin * 0.5))))
    cv.line(add(ankle, (-0.4, 0.2)), toe, 1.8, "a_sandal")


def arm(cv, shoulder, hand, near):
    mid = add(((shoulder[0] + hand[0]) / 2, (shoulder[1] + hand[1]) / 2), (-0.6, 2.2))
    col = "a_cloth" if near else "a_cloth_lo"
    cv.line(shoulder, mid, 3.0, col)
    cv.line(mid, hand, 2.6, col)
    cv.circle(hand, 1.5, "a_armor_lo" if near else "a_cloth_lo")  # tekko (guante)


def draw_ashigaru(pose):
    cv = Canvas(AW, AH)
    cv.k, cv.o = ESCALA, (CX, GROUND)
    lean, bob = pose["lean"], pose["bob"]
    hip = (CX + pose.get("hip_dx", 0), GROUND - 14.0 + bob)
    neck = add(hip, rot((0, -11.5), lean))
    sh_near = add(neck, rot((1.2, 1.8), lean))
    sh_far = add(neck, rot((-1.6, 1.4), lean))
    t = pose["t"]

    # --- lanza: dirección y manos
    ang = pose["spear_ang"]
    sd = rot((1, 0), ang)
    grip_back = add(add(neck, rot((-2.5, 6.0), lean)), (pose["spear_dx"], 0))
    grip_front = add(grip_back, (sd[0] * 9, sd[1] * 9))
    butt = add(grip_back, (-sd[0] * 14, -sd[1] * 14))
    tip0 = add(grip_front, (sd[0] * 28, sd[1] * 28))
    tip1 = add(tip0, (sd[0] * 5.5, sd[1] * 5.5))

    # --- capa lejana
    leg(cv, add(hip, (-1.2, 0)), pose["far_thigh"], pose["far_knee"], False)
    arm(cv, sh_far, grip_front, False)

    # --- cuerpo: coraza (do) con placas y cordones, hombreras (sode)
    do = [add(neck, rot((-4.6, 0.5), lean)), add(neck, rot((4.4, 0.5), lean)),
          add(hip, rot((5.0, -0.5), lean * 0.6)), add(hip, rot((-4.6, -0.5), lean * 0.6))]
    cv.poly(do, "a_armor")
    cv.poly([do[0], add(neck, rot((-1.8, 0.5), lean)), add(hip, rot((-2.0, -0.5), lean * 0.6)), do[3]], "a_armor_lo")
    for k in range(4):
        y = 2.2 + k * 2.4
        a = add(neck, rot((-4.4, y), lean)); b = add(neck, rot((4.6, y), lean))
        cv.poly(limb_quad(a, b, 1.3, 1.3), "a_armor_hi")
    for k in range(3):
        x = -1.5 + k * 2.6
        cv.poly(limb_quad(add(neck, rot((x, 1.5), lean)), add(neck, rot((x, 10.5), lean)), 0.7, 0.7), "a_lace")
    # faldar de láminas: 3 placas que se mecen con el paso
    sway = pose["sway"]
    for k, dx in enumerate((-3.6, 0.0, 3.4)):
        top = add(hip, rot((dx, -0.6), lean * 0.6))
        sw = sway * (1 if k % 2 else -1)
        bot = add(top, (sw * 0.8, 5.2))
        cv.poly(limb_quad(top, bot, 3.6, 3.9), "a_armor_lo" if k == 0 else "a_armor")
        cv.poly(limb_quad(add(top, (0, 2.4)), add(top, (sw * 0.4, 2.4 + 0.01)), 3.8, 0.8), "a_armor_hi")
    # hombrera cercana
    cv.poly(limb_quad(add(sh_near, (-1.4, -0.6)), add(sh_near, (0.4, 3.4)), 4.2, 3.6), "a_armor")
    cv.poly(limb_quad(add(sh_near, (-1.2, 1.2)), add(sh_near, (0.0, 1.3)), 4.0, 0.8), "a_armor_hi")

    # --- pierna cercana, lanza y brazo cercano
    leg(cv, add(hip, (1.2, 0.2)), pose["near_thigh"], pose["near_knee"], True)
    cv.line(butt, tip0, 1.5, "a_shaft")
    cv.line(butt, add(butt, (sd[0] * 4, sd[1] * 4)), 1.5, "a_shaft_lo")
    cv.circle(tip0, 1.0, "kin")
    nrm = (-sd[1], sd[0])
    cv.poly([add(tip0, (nrm[0] * 1.5, nrm[1] * 1.5)), tip1, add(tip0, (-nrm[0] * 1.5, -nrm[1] * 1.5))], "a_steel_lo")
    cv.poly([add(tip0, (nrm[0] * 0.2, nrm[1] * 0.2)), tip1, add(tip0, (-nrm[0] * 1.3, -nrm[1] * 1.3))], "a_steel")
    arm(cv, sh_near, grip_back, True)

    # --- cabeza: cara en sombra, ojos rojos, jingasa chata
    head = add(neck, rot((0.8, -2.4), lean))
    cv.circle(head, 2.6, "a_face")
    cv.circle(add(head, (1.5, 0.1)), 0.6, "a_eye")
    cv.circle(add(head, (-0.1, 0.1)), 0.5, "a_eye")
    tilt = pose["hat_tilt"]
    hb = add(head, (0.2, -1.8))
    hl, hr = add(hb, rot((-8.5, 0.6), tilt)), add(hb, rot((8.5, 0.6), tilt))
    apex = add(hb, rot((0, -3.6), tilt))
    cv.poly([hl, add(hb, rot((-3, -2.4), tilt)), apex, add(hb, rot((3, -2.4), tilt)), hr, add(hb, rot((0, 1.0), tilt))], "a_hat")
    cv.poly([add(hb, rot((-2.5, -2.5), tilt)), apex, add(hb, rot((1.0, -2.6), tilt))], "a_hat_hi")
    cv.poly(limb_quad(hl, hr, 0.9, 0.9), "a_hat_rim")
    cv.circle(add(apex, (0, 0.3)), 0.7, "kin")
    return cv.downsample()


def base(**kw):
    p = dict(t=0, lean=4, bob=0, near_thigh=6, near_knee=8, far_thigh=-6, far_knee=8,
             spear_ang=-3, spear_dx=0, sway=0, hat_tilt=0)
    p.update(kw)
    return p


def walk():
    """Patrulla: paso corto y pesado de soldado, la lanza se mece, el faldar golpetea."""
    out = []
    for i in range(6):
        t = i / 6
        s = math.sin(t * 2 * math.pi)
        c = math.cos(t * 2 * math.pi)
        out.append(draw_ashigaru(base(
            t=t, bob=abs(c) * -0.8 + 0.4, lean=5,
            near_thigh=22 * s, near_knee=18 + max(0, -c) * 30,
            far_thigh=-22 * s, far_knee=18 + max(0, c) * 30,
            spear_ang=-3 + c * 1.5, sway=s * 1.2, hat_tilt=c * 1.0)))
    return out


def wind():
    """Carga en dos tiempos: recoge (cadera atrás, rodillas flexionadas, lanza tirada 9 px atrás y en alto)
    y retiene clavado con un temblor de 1 px (los 3 últimos cuadros alternan)."""
    out = []
    keys = [dict(bob=1.8, lean=-5, hip_dx=-1.5, near_thigh=24, near_knee=36, far_thigh=-22, far_knee=26,
                 spear_ang=-7, spear_dx=-4, sway=-0.5, hat_tilt=-3),
            dict(bob=3.8, lean=-13, hip_dx=-3.5, near_thigh=38, near_knee=66, far_thigh=-30, far_knee=44,
                 spear_ang=-13, spear_dx=-7, sway=-1.2, hat_tilt=-7)]
    for k in keys:
        out.append(draw_ashigaru(base(t=0.2, **k)))
    for j in (-0.5, 0.5, 0.0):
        k = dict(keys[1]); k["bob"] += j * 0.5; k["spear_dx"] += j * 0.6; k["spear_ang"] += j
        out.append(draw_ashigaru(base(t=0.2, **k)))
    return out


def barre():
    """Barrido bajo: se agacha a ras del piso y la lanza apunta al suelo (se esquiva saltando)."""
    keys = [dict(bob=4.5, lean=12, hip_dx=-1, near_thigh=55, near_knee=85, far_thigh=-40, far_knee=70,
                 spear_ang=16, spear_dx=-5, sway=1.0, hat_tilt=5),
            dict(bob=5.2, lean=18, hip_dx=1, near_thigh=62, near_knee=92, far_thigh=-46, far_knee=76,
                 spear_ang=10, spear_dx=4, sway=2.0, hat_tilt=7)]
    return [draw_ashigaru(base(t=0.4, **k)) for k in keys]


def lunge():
    """Embestida: zancada larga, cuerpo adelante, lanza estirada al máximo."""
    keys = [dict(near_thigh=50, near_knee=20, far_thigh=-38, far_knee=10, spear_dx=5, lean=16, bob=2.0, hip_dx=3),
            dict(near_thigh=55, near_knee=25, far_thigh=-42, far_knee=12, spear_dx=7, lean=20, bob=2.4, hip_dx=4)]
    return [draw_ashigaru(base(t=0.5, spear_ang=0, sway=2.0, hat_tilt=4, **k)) for k in keys]


def hurt():
    """Golpeado: se echa atrás, la lanza se levanta."""
    return [draw_ashigaru(base(t=0.7, lean=-16, bob=1.0, hip_dx=-2, near_thigh=20, near_knee=25,
                               far_thigh=-10, far_knee=35, spear_ang=-25, spear_dx=-3, sway=1.5, hat_tilt=-10))]


SETS = {"walk": walk, "wind": wind, "barre": barre, "lunge": lunge, "hurt": hurt}


def main():
    out = Path(sys.argv[1])
    sets = {n: f() for n, f in SETS.items()}
    for n, frames in sets.items():
        d = out / n
        d.mkdir(parents=True, exist_ok=True)
        for old in d.glob("frame_*.png"):
            old.unlink()
        for i, f in enumerate(frames):
            f.save(d / f"frame_{i}.png")
        print(f"{n}: {len(frames)} frames -> {d}")
    if "--sheet" in sys.argv:
        k = 3
        allf = [(n, f) for n, fr in sets.items() for f in fr]
        cols = 4
        rows = math.ceil(len(allf) / cols)
        sheet = Image.new("RGBA", (cols * (AW * k + 6), rows * (AH * k + 6)), (120, 120, 120, 255))
        for i, (n, f) in enumerate(allf):
            tile = Image.new("RGBA", (AW, AH), (239, 230, 210, 255))
            tile.alpha_composite(f)
            sheet.paste(tile.resize((AW * k, AH * k), Image.NEAREST), ((i % cols) * (AW * k + 6), (i // cols) * (AH * k + 6)))
        sheet.save(sys.argv[sys.argv.index("--sheet") + 1])


if __name__ == "__main__":
    main()
