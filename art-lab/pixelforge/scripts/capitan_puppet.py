"""Títere del Capitán de lanceros (jefe de la aldea, src/js/61-jefe-capitan.js).

Mismo método que el ronin, el ashigaru y el Sargento (ronin_puppet.Canvas), en la laca negra de la guardia con
filos hueso, pero el más grande del área (×2 del ronin, más que el Sargento): jingasa alta con maedate dorado,
un sashimono grande que ondea en la espalda y una yari larga con hoja hueso. Cada ataque tiene su silueta:
la carga echa la lanza atrás a la altura del pecho; el barrido se agacha con la lanza a ras del piso;
la alzada apunta al cielo; en la pausa queda apoyado en la lanza clavada (la ventana se ve).

Salida: src/sprites/j-capitan/<grupo>/frame_N.png — grupos: base, carga, estocada, barre, barrido, agacha,
alza, salto, garrocha, grito, pausa. Lienzo 260×140, pies abajo al centro (x=130, y=138.5), 0.375 u/px.
Uso:    python3 capitan_puppet.py [--salida dir] [--sheet hoja.png]
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from ronin_puppet import P, Canvas, add, hx, limb_quad, rot  # noqa: E402
from ashigaru_puppet import leg  # noqa: E402  (registra la paleta a_*)

CW, CH = 260, 140
CX, GROUND = 130.0, 138.5
ESCALA = 2.75
RAIZ = Path(__file__).resolve().parents[3]

P.update({
    "c_flag": hx("#b8301f"), "c_flag_lo": hx("#7a1c12"), "c_mon": hx("#e2d6bc"),
    "c_pole": hx("#2a1c14"), "c_blade": hx("#e2d6bc"), "c_blade_lo": hx("#a89c84"),
    "c_shaft": hx("#3a2616"), "c_shaft_hi": hx("#6a4a2c"), "c_gold": hx("#d8a445"),
})


def brazo(cv, hombro, mano, near):
    mid = add(((hombro[0] + mano[0]) / 2, (hombro[1] + mano[1]) / 2), (-0.4, 1.6))
    col = "a_cloth" if near else "a_cloth_lo"
    cv.line(hombro, mid, 3.0, col)
    cv.line(mid, mano, 2.7, col)
    cv.circle(mano, 1.6, "a_armor_lo" if near else "a_cloth_lo")


def sashimono(cv, base, lean, ond):
    """Estandarte en la espalda: asta alta y una bandera grande que ondea."""
    top = add(base, rot((-3.0, -26.0), lean * 0.6))
    cv.line(base, top, 0.9, "c_pole")
    pts_a, pts_b = [], []
    for i in range(9):
        u = i / 8
        y = top[1] + 1 + u * 15
        x0 = top[0] - 0.4
        w = 9.5 + math.sin(u * 3.0 + ond) * 1.2
        pts_a.append((x0, y))
        pts_b.append((x0 - w + math.sin(u * 4 + ond) * 0.8, y + math.sin(u * 2 + ond) * 0.6))
    cv.poly(pts_a + pts_b[::-1], "c_flag")
    cv.poly([pts_a[0], pts_b[0], pts_b[1], pts_a[1]], "c_flag_lo")
    c = ((pts_a[4][0] + pts_b[4][0]) / 2, (pts_a[4][1] + pts_b[4][1]) / 2)
    cv.circle(c, 2.6, "c_mon")
    cv.circle(c, 1.3, "c_flag")


def yari(cv, grip, ang, largo=34, atras=12):
    d = rot((1, 0), ang)
    tip0 = add(grip, (d[0] * largo, d[1] * largo))
    butt = add(grip, (-d[0] * atras, -d[1] * atras))
    cv.line(butt, tip0, 1.4, "c_shaft")
    cv.line(add(grip, (d[0] * 4, d[1] * 4)), add(grip, (d[0] * 14, d[1] * 14)), 0.5, "c_shaft_hi")
    n = (-d[1], d[0])
    tip1 = add(tip0, (d[0] * 8, d[1] * 8))
    cv.poly([add(tip0, (n[0] * 1.6, n[1] * 1.6)), tip1, add(tip0, (-n[0] * 1.6, -n[1] * 1.6))], "c_blade_lo")
    cv.poly([add(tip0, (n[0] * 0.3, n[1] * 0.3)), tip1, add(tip0, (-n[0] * 1.4, -n[1] * 1.4))], "c_blade")
    cv.circle(tip0, 1.0, "c_gold")
    return grip, d


def dibujar(pose):
    cv = Canvas(CW, CH)
    cv.k, cv.o = ESCALA, (CX, GROUND)
    lean, bob = pose["lean"], pose["bob"]
    hip = (CX + pose.get("hip_dx", 0), GROUND - 14.5 + bob)
    neck = add(hip, rot((0, -12.5), lean))
    sh_near = add(neck, rot((1.6, 1.8), lean))
    sh_far = add(neck, rot((-2.0, 1.4), lean))

    # --- capa lejana: estandarte, pierna y brazo lejanos
    sashimono(cv, add(neck, rot((-3.5, 2.0), lean)), lean, pose.get("ond", 0))
    leg(cv, add(hip, (-1.6, 0)), pose["far_thigh"], pose["far_knee"], False)
    grip = add(neck, rot(pose.get("grip", (3.5, 6.0)), lean))
    ang = pose["lanza"]
    d = rot((1, 0), ang)
    mano2 = add(grip, (d[0] * pose.get("mano2", 8), d[1] * pose.get("mano2", 8)))
    brazo(cv, sh_far, mano2, False)

    # --- torso: dō laqueado con filos hueso, cordones rojos, faldar de 4 placas
    do = [add(neck, rot((-5.2, 0.4), lean)), add(neck, rot((5.0, 0.4), lean)),
          add(hip, rot((5.6, -0.5), lean * 0.6)), add(hip, rot((-5.0, -0.5), lean * 0.6))]
    cv.poly(do, "a_armor")
    cv.poly([do[0], add(neck, rot((-2.0, 0.4), lean)), add(hip, rot((-2.2, -0.5), lean * 0.6)), do[3]], "a_armor_lo")
    for k in range(4):
        y = 2.4 + k * 2.5
        cv.poly(limb_quad(add(neck, rot((-5.0, y), lean)), add(neck, rot((5.2, y), lean)), 1.1, 1.1), "a_armor_hi")
    for k in range(3):
        x = -2.0 + k * 3.0
        cv.poly(limb_quad(add(neck, rot((x, 1.5), lean)), add(neck, rot((x, 11.0), lean)), 0.8, 0.8), "a_lace")
    sw = pose.get("sway", 0)
    for k, dx in enumerate((-4.2, -1.4, 1.5, 4.2)):
        top = add(hip, rot((dx, -0.6), lean * 0.6))
        s = sw * (1 if k % 2 else -1)
        bot = add(top, (s * 0.8, 6.0))
        cv.poly(limb_quad(top, bot, 3.2, 3.6), "a_armor_lo" if k == 0 else "a_armor")
        cv.poly(limb_quad(add(top, (0, 2.6)), add(top, (s * 0.4, 2.61)), 3.4, 0.8), "a_armor_hi")

    # --- pierna cercana
    leg(cv, add(hip, (1.6, 0.2)), pose["near_thigh"], pose["near_knee"], True)

    # --- cabeza: mempo oscuro, ojos rojos, jingasa alta con maedate dorado (media luna)
    head = add(neck, rot((1.0, -2.8), lean))
    cv.circle(head, 2.9, "a_face")
    cv.circle(add(head, (1.7, 0.3)), 0.6, "a_eye")
    cv.circle(add(head, (0.0, 0.3)), 0.5, "a_eye")
    tilt = lean * 0.5 + pose.get("hat_tilt", 0)
    hb = add(head, (0.2, -1.8))
    hl, hr = add(hb, rot((-8.0, 0.8), tilt)), add(hb, rot((8.0, 0.8), tilt))
    apex = add(hb, rot((0, -4.6), tilt))
    cv.poly([hl, add(hb, rot((-3, -3.0), tilt)), apex, add(hb, rot((3, -3.0), tilt)), hr, add(hb, rot((0, 1.2), tilt))], "a_hat")
    cv.poly([add(hb, rot((-2.5, -3.0), tilt)), apex, add(hb, rot((1.0, -3.2), tilt))], "a_hat_hi")
    cv.poly(limb_quad(hl, hr, 0.9, 0.9), "a_armor_hi")
    for i in range(7):   # maedate: media luna dorada sobre la jingasa
        a = math.pi * (1.1 + i * 0.13)
        cv.circle(add(apex, rot((math.cos(a) * 4.2, -1.2 + math.sin(a) * 3.0), tilt)), 0.7, "c_gold")

    # --- lanza y brazo cercano (adelante de todo)
    yari(cv, grip, ang, pose.get("largo", 34), pose.get("atras", 12))
    cv.poly(limb_quad(add(sh_near, (-1.6, -0.8)), add(sh_near, (0.6, 3.8)), 4.8, 4.0), "a_armor")
    cv.poly(limb_quad(add(sh_near, (-1.4, 1.4)), add(sh_near, (0.2, 1.5)), 4.6, 0.8), "a_armor_hi")
    brazo(cv, sh_near, grip, True)
    return cv.downsample()


def base(**kw):
    p = dict(lean=3, bob=0, near_thigh=10, near_knee=10, far_thigh=-10, far_knee=10, lanza=-4, ond=0)
    p.update(kw)
    return p


def g_base():
    out = []
    for i in range(6):
        t = i / 6
        s, c = math.sin(t * 2 * math.pi), math.cos(t * 2 * math.pi)
        out.append(dibujar(base(bob=abs(c) * -0.7 + 0.4, near_thigh=12 + 4 * s, far_thigh=-12 - 4 * s, lanza=-4 + c * 1.2, ond=t * 6.28, sway=s * 0.8)))
    return out


def g_carga():   # estocada: la lanza atrás a la altura del pecho, el cuerpo hacia atrás
    return [dibujar(base(bob=1.6, lean=-8, hip_dx=-1.5, near_thigh=24, near_knee=30, far_thigh=-24, far_knee=20, lanza=-8, grip=(-6, 5.5), largo=20, atras=20, mano2=4, ond=1)),
            dibujar(base(bob=2.4, lean=-13, hip_dx=-3, near_thigh=32, near_knee=44, far_thigh=-28, far_knee=30, lanza=-10, grip=(-9, 5.5), largo=18, atras=24, mano2=4, ond=2))]


def g_estocada():  # zancada larga, lanza horizontal al máximo
    return [dibujar(base(bob=1.6, lean=12, hip_dx=2, near_thigh=46, near_knee=16, far_thigh=-38, far_knee=10, lanza=0, grip=(7, 6), mano2=5, ond=3, sway=1.5)),
            dibujar(base(bob=2.2, lean=18, hip_dx=4, near_thigh=54, near_knee=20, far_thigh=-44, far_knee=12, lanza=1, grip=(10, 6.5), mano2=5, largo=38, ond=3.5, sway=2)),
            dibujar(base(bob=2.0, lean=15, hip_dx=3, near_thigh=50, near_knee=20, far_thigh=-40, far_knee=12, lanza=2, grip=(8, 6.5), mano2=5, largo=36, ond=4, sway=1.6))]


def g_barre():     # carga del barrido: agachado hasta el piso, la lanza baja y atrás, a ras del suelo
    return [dibujar(base(bob=5.2, lean=14, hip_dx=-1, near_thigh=60, near_knee=95, far_thigh=-45, far_knee=80, lanza=172, grip=(-2, 9), mano2=-6, atras=6, ond=1)),
            dibujar(base(bob=5.6, lean=18, hip_dx=-1.5, near_thigh=64, near_knee=100, far_thigh=-48, far_knee=84, lanza=176, grip=(-3, 9.5), mano2=-6, atras=6, ond=2))]


def g_barrido():   # la lanza barre a ras del piso de atrás hacia adelante
    out = []
    for i, a in enumerate((150, 60, 8)):
        out.append(dibujar(base(bob=5.0, lean=16 - i * 3, near_thigh=58, near_knee=90, far_thigh=-46, far_knee=76,
                                lanza=a if a < 100 else 168, grip=(4, 9.5), mano2=6, ond=2 + i, sway=2)))
    return out


def g_agacha():    # se agacha para saltar: lanza hacia arriba-adelante
    return [dibujar(base(bob=3.6, lean=6, near_thigh=40, near_knee=70, far_thigh=-30, far_knee=56, lanza=-60, grip=(3, 6), ond=1)),
            dibujar(base(bob=4.2, lean=8, near_thigh=44, near_knee=76, far_thigh=-34, far_knee=60, lanza=-70, grip=(3, 6), ond=2))]


def g_alza():      # estocada vertical contra el que rebota encima
    return [dibujar(base(bob=1.0, lean=-4, near_thigh=16, near_knee=14, far_thigh=-16, far_knee=12, lanza=-90, grip=(2, 3), mano2=6, ond=1)),
            dibujar(base(bob=0.2, lean=-6, near_thigh=12, near_knee=8, far_thigh=-12, far_knee=8, lanza=-92, grip=(2, 0), mano2=6, largo=38, ond=2))]


def g_salto():
    return [dibujar(base(bob=-1, lean=4, near_thigh=40, near_knee=60, far_thigh=-10, far_knee=50, lanza=30, ond=1)),
            dibujar(base(bob=-1, lean=6, near_thigh=46, near_knee=70, far_thigh=-6, far_knee=56, lanza=45, ond=2))]


def g_garrocha():  # la lanza clavada atrás, el cuerpo vuela por encima
    out = []
    for i, (a, l) in enumerate(((120, 6), (95, -4), (60, 8))):
        out.append(dibujar(base(bob=-2, lean=l, near_thigh=50, near_knee=80, far_thigh=20, far_knee=70, lanza=a, grip=(2, 5), ond=i)))
    return out


def g_grito():
    return [dibujar(base(bob=0.4, lean=-12, near_thigh=20, near_knee=10, far_thigh=-20, far_knee=10, lanza=-75, grip=(3, 2), ond=1)),
            dibujar(base(bob=0.0, lean=-14, near_thigh=22, near_knee=10, far_thigh=-22, far_knee=10, lanza=-80, grip=(3, 1), ond=2.5, hip_dx=0.4))]


def g_pausa():     # apoyado en la lanza clavada en el piso, encorvado: la ventana
    return [dibujar(base(bob=2.0, lean=14, near_thigh=20, near_knee=26, far_thigh=-14, far_knee=24, lanza=78, grip=(6, 4), mano2=3, ond=1)),
            dibujar(base(bob=2.4, lean=16, near_thigh=20, near_knee=28, far_thigh=-14, far_knee=26, lanza=80, grip=(6, 4.5), mano2=3, ond=1.6))]


def g_amago():     # amago: pisotón adelante con media estocada corta (la lanza no se estira) y la recoge de golpe
    return [dibujar(base(bob=2.0, lean=10, hip_dx=2.5, near_thigh=38, near_knee=34, far_thigh=-22, far_knee=16, lanza=-14, grip=(4, 4.5), largo=24, atras=16, mano2=4, ond=2, sway=1.2, hat_tilt=4)),
            dibujar(base(bob=1.6, lean=4, hip_dx=1, near_thigh=30, near_knee=24, far_thigh=-18, far_knee=14, lanza=-22, grip=(0, 4), largo=22, atras=18, mano2=4, ond=3, sway=.6, hat_tilt=2)),
            dibujar(base(bob=1.2, lean=-4, hip_dx=-.5, near_thigh=20, near_knee=18, far_thigh=-16, far_knee=12, lanza=-10, grip=(-3, 5), largo=22, atras=20, mano2=4, ond=3.6))]


SETS = {"base": g_base, "amago": g_amago, "carga": g_carga, "estocada": g_estocada, "barre": g_barre, "barrido": g_barrido, "agacha": g_agacha,
        "alza": g_alza, "salto": g_salto, "garrocha": g_garrocha, "grito": g_grito, "pausa": g_pausa}


def main():
    base_dir = RAIZ / "src" / "sprites" / "j-capitan"
    if "--salida" in sys.argv:
        base_dir = Path(sys.argv[sys.argv.index("--salida") + 1])
    sets = {n: f() for n, f in SETS.items()}
    for n, frames in sets.items():
        d = base_dir / n
        d.mkdir(parents=True, exist_ok=True)
        for old in d.glob("frame_*.png"):
            old.unlink()
        for i, f in enumerate(frames):
            f.save(d / f"frame_{i}.png")
        print(f"{n}: {len(frames)}")
    if "--sheet" in sys.argv:
        allf = [f for fr in sets.values() for f in fr]
        cols = 6
        rows = math.ceil(len(allf) / cols)
        tw, th = CW * 5 // 4, CH * 5 // 4
        sheet = Image.new("RGBA", (cols * (tw + 4), rows * (th + 4)), (74, 60, 60, 255))
        for i, f in enumerate(allf):
            g = f.resize((tw, th), Image.NEAREST)
            sheet.paste(g, ((i % cols) * (tw + 4), (i // cols) * (th + 4)), g)
        sheet.save(sys.argv[sys.argv.index("--sheet") + 1])


if __name__ == "__main__":
    main()
