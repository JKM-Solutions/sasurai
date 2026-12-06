"""Títere del Sargento del tambor (minijefe de la aldea, src/js/49-jefes-zonas.js).

Mismo método que el ronin y el ashigaru (ronin_puppet.Canvas: formas limpias a 8× y bajada por mayoría),
en la familia de laca negra del ashigaru con filos hueso, pero a ×1,7 del ronin: macizo, kabuto con
cuernos dorados (maedate), un ō-daiko grande en la espalda que se lee en silueta y un bachi enorme
como maza. Se distingue de su tropa por escala y por el tambor, no por el color.

Salida: src/sprites/j-sargento/<grupo>/frame_N.png — grupos: base, prepara, golpe, magia, grito, tambor.
Lienzo 140×112, pies abajo al centro (x=70, y=110.5), 0.375 u/px.
Uso:    python3 sargento_puppet.py [--sheet hoja.png]
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from ronin_puppet import P, Canvas, add, down, hx, limb_quad, rot  # noqa: E402
from ashigaru_puppet import leg  # noqa: E402  (registra también la paleta a_* del ashigaru)

SW, SH = 140, 112
CX, GROUND = 70.0, 110.5
ESCALA = 2.6
RAIZ = Path(__file__).resolve().parents[3]

P.update({
    "d_rim": hx("#3a1410"),      # aro del tambor: laca roja casi negra
    "d_rim_hi": hx("#7a2a1e"),
    "d_skin": hx("#e2d6bc"),     # parche de cuero, hueso
    "d_skin_lo": hx("#b8aa8c"),
    "d_mon": hx("#c8382a"),      # mitsudomoe rojo
    "d_rope": hx("#d8a445"),     # cuerdas y tachas doradas
    "s_club": hx("#5a3a22"),
    "s_club_lo": hx("#3a2414"),
})


def elipse(cv, c, rx, ry, col, n=28):
    cv.poly([(c[0] + math.cos(i / n * 2 * math.pi) * rx, c[1] + math.sin(i / n * 2 * math.pi) * ry) for i in range(n)], col)


def brazo(cv, hombro, mano, near):
    mid = add(((hombro[0] + mano[0]) / 2, (hombro[1] + mano[1]) / 2), (-0.4, 1.6))
    col = "a_cloth" if near else "a_cloth_lo"
    cv.line(hombro, mid, 3.6, col)
    cv.line(mid, mano, 3.2, col)
    cv.circle(mano, 1.9, "a_armor_lo" if near else "a_cloth_lo")


def tambor(cv, c, golpe=0.0):
    """Ō-daiko de frente al espectador: aro rojo oscuro con tachas, parche hueso y el mon rojo."""
    elipse(cv, c, 8.2, 8.2, "d_rim")
    elipse(cv, add(c, (-0.6, -0.6)), 7.4, 7.4, "d_rim_hi")
    elipse(cv, c, 7.0, 7.0, "d_rim")
    for i in range(10):   # tachas doradas del aro
        a = i / 10 * 2 * math.pi
        cv.circle(add(c, (math.cos(a) * 7.6, math.sin(a) * 7.6)), 0.55, "d_rope")
    r = 5.6 + golpe * 0.5   # el parche vibra con el golpe
    elipse(cv, c, r, r, "d_skin")
    elipse(cv, add(c, (1.2, 1.2)), r - 1.4, r - 1.4, "d_skin_lo")
    elipse(cv, add(c, (-0.4, -0.4)), r - 1.6, r - 1.6, "d_skin")
    for i in range(3):    # mitsudomoe: tres comas
        a = i / 3 * 2 * math.pi + golpe
        h = add(c, (math.cos(a) * 1.5, math.sin(a) * 1.5))
        cv.circle(h, 1.25, "d_mon")
        cv.line(h, add(c, (math.cos(a + 1.4) * 2.8, math.sin(a + 1.4) * 2.8)), 0.8, "d_mon")


def dibujar(pose):
    cv = Canvas(SW, SH)
    cv.k, cv.o = ESCALA, (CX, GROUND)
    lean, bob = pose["lean"], pose["bob"]
    hip = (CX + pose.get("hip_dx", 0), GROUND - 14.0 + bob)
    neck = add(hip, rot((0, -12.5), lean))
    sh_near = add(neck, rot((1.6, 1.8), lean))
    sh_far = add(neck, rot((-2.0, 1.4), lean))

    # --- bachi (maza): dirección desde el puño
    ang = pose["club"]
    cd = rot((1, 0), ang)
    grip = pose.get("grip") or add(neck, rot((4.5, 5.5), lean))
    tip = add(grip, (cd[0] * 17, cd[1] * 17))
    pomo = add(grip, (-cd[0] * 3, -cd[1] * 3))

    # --- capa lejana: tambor en la espalda (con su marco), pierna y brazo lejanos
    dc = add(neck, rot((-8.0, 4.0), lean))
    cv.line(add(neck, rot((-1.5, 0.5), lean)), add(dc, (2.5, -5.5)), 1.1, "s_club_lo")   # correa
    cv.line(add(hip, rot((-2.5, -1), lean)), add(dc, (3.0, 5.5)), 1.1, "s_club_lo")
    tambor(cv, dc, pose.get("golpe_tambor", 0))
    leg(cv, add(hip, (-1.6, 0)), pose["far_thigh"], pose["far_knee"], False)
    if not pose.get("una_mano"):
        brazo(cv, sh_far, add(grip, (cd[0] * -1.5, cd[1] * -1.5)), False)
    else:
        brazo(cv, sh_far, add(sh_far, rot((1.5, 7.5), lean)), False)

    # --- torso: coraza ancha laqueada con filos hueso y cordones rojos; hombreras grandes
    do = [add(neck, rot((-5.6, 0.4), lean)), add(neck, rot((5.4, 0.4), lean)),
          add(hip, rot((6.0, -0.5), lean * 0.6)), add(hip, rot((-5.4, -0.5), lean * 0.6))]
    cv.poly(do, "a_armor")
    cv.poly([do[0], add(neck, rot((-2.2, 0.4), lean)), add(hip, rot((-2.4, -0.5), lean * 0.6)), do[3]], "a_armor_lo")
    for k in range(4):
        y = 2.4 + k * 2.5
        a = add(neck, rot((-5.4, y), lean)); b = add(neck, rot((5.6, y), lean))
        cv.poly(limb_quad(a, b, 1.2, 1.2), "a_armor_hi")
    for k in range(3):
        x = -2.0 + k * 3.0
        cv.poly(limb_quad(add(neck, rot((x, 1.5), lean)), add(neck, rot((x, 11.0), lean)), 0.8, 0.8), "a_lace")
    # faldar: 4 placas
    sway = pose["sway"]
    for k, dx in enumerate((-4.4, -1.4, 1.6, 4.4)):
        top = add(hip, rot((dx, -0.6), lean * 0.6))
        sw = sway * (1 if k % 2 else -1)
        bot = add(top, (sw * 0.8, 6.0))
        cv.poly(limb_quad(top, bot, 3.4, 3.8), "a_armor_lo" if k == 0 else "a_armor")
        cv.poly(limb_quad(add(top, (0, 2.6)), add(top, (sw * 0.4, 2.61)), 3.6, 0.8), "a_armor_hi")

    # --- pierna cercana
    leg(cv, add(hip, (1.6, 0.2)), pose["near_thigh"], pose["near_knee"], True)

    # --- cabeza: mempo oscuro, ojos rojos, kabuto con shikoro y maedate dorado
    head = add(neck, rot((1.0, -2.8), lean))
    cv.circle(head, 3.0, "a_face")
    cv.circle(add(head, (1.7, 0.3)), 0.65, "a_eye")
    cv.circle(add(head, (0.0, 0.3)), 0.55, "a_eye")
    tilt = lean * 0.5 + pose.get("hat_tilt", 0)
    hb = add(head, (0.0, -1.6))
    cv.poly([add(hb, rot((-5.2, 0.4), tilt)), add(hb, rot((-4.2, 3.4), tilt)), add(hb, rot((-1.0, 1.6), tilt)),
             add(hb, rot((3.4, 0.6), tilt)), add(hb, rot((3.8, -0.4), tilt))], "a_armor")          # shikoro
    cv.poly(limb_quad(add(hb, rot((-5.0, 1.2), tilt)), add(hb, rot((-4.2, 3.0), tilt)), 0.8, 0.8), "a_armor_hi")
    cv.poly([add(hb, rot((-3.6, 0.2), tilt)), add(hb, rot((-2.4, -2.8), tilt)), add(hb, rot((0.4, -3.6), tilt)),
             add(hb, rot((3.0, -2.4), tilt)), add(hb, rot((3.6, 0.2), tilt))], "a_hat")             # hachi
    cv.poly([add(hb, rot((-2.0, -2.6), tilt)), add(hb, rot((0.4, -3.5), tilt)), add(hb, rot((0.6, -1.4), tilt))], "a_hat_hi")
    base_cuerno = add(hb, rot((1.6, -1.2), tilt))
    for s in (-1, 1):   # maedate: dos cuernos dorados en V
        cv.line(base_cuerno, add(base_cuerno, rot((s * 3.0 + 2.0, -6.5), tilt)), 0.9, "kin")
    cv.circle(base_cuerno, 0.9, "d_mon")

    # --- bachi y brazo cercano (adelante de todo)
    cv.line(pomo, tip, 2.0, "s_club")
    cv.line(add(grip, (cd[0] * 6, cd[1] * 6)), tip, 2.6, "s_club")
    cv.line(add(grip, (cd[0] * 6, cd[1] * 6)), add(grip, (cd[0] * 6.8, cd[1] * 6.8)), 2.8, "d_rope")
    cv.circle(tip, 1.5, "s_club_lo")
    # hombrera cercana
    cv.poly(limb_quad(add(sh_near, (-1.8, -0.8)), add(sh_near, (0.6, 4.0)), 5.2, 4.4), "a_armor")
    cv.poly(limb_quad(add(sh_near, (-1.6, 1.4)), add(sh_near, (0.2, 1.5)), 5.0, 0.8), "a_armor_hi")
    brazo(cv, sh_near, grip, True)
    return cv.downsample()


def base(**kw):
    p = dict(lean=3, bob=0, near_thigh=8, near_knee=10, far_thigh=-8, far_knee=10, club=60, sway=0)
    p.update(kw)
    return p


def g_base():
    """Paso pesado de guardia: el tambor se mece, la maza cuelga adelante."""
    out = []
    for i in range(6):
        t = i / 6
        s, c = math.sin(t * 2 * math.pi), math.cos(t * 2 * math.pi)
        out.append(dibujar(base(bob=abs(c) * -0.9 + 0.5, lean=4, near_thigh=16 * s, near_knee=14 + max(0, -c) * 26,
                                far_thigh=-16 * s, far_knee=14 + max(0, c) * 26, club=62 + c * 4, sway=s * 1.2)))
    return out


def g_prepara():
    """Carga: se agacha y levanta la maza por encima de la cabeza (aviso grande)."""
    return [dibujar(base(bob=2.2, lean=-6, near_thigh=24, near_knee=34, far_thigh=-22, far_knee=26, club=-120, sway=-0.6)),
            dibujar(base(bob=3.2, lean=-10, near_thigh=30, near_knee=48, far_thigh=-26, far_knee=34, club=-140, sway=-1.0))]


def g_golpe():
    """Mazazo: de arriba hacia adelante y abajo, con todo el cuerpo."""
    return [dibujar(base(bob=1.6, lean=6, near_thigh=36, near_knee=18, far_thigh=-30, far_knee=12, club=-60, sway=1.0)),
            dibujar(base(bob=2.4, lean=14, near_thigh=46, near_knee=22, far_thigh=-36, far_knee=12, club=10, sway=2.0)),
            dibujar(base(bob=3.0, lean=18, near_thigh=50, near_knee=26, far_thigh=-38, far_knee=14, club=45, sway=2.4))]


def g_tambor(fuerte=False):
    """Toca el tambor de la espalda: la maza va hacia atrás por encima del hombro y pega en el parche."""
    out = []
    for i, (club, g) in enumerate(((-150, 0.0), (-205, 0.8), (-170, 0.3))):
        grip = None
        out.append(dibujar(base(bob=1.2 + (1.2 if fuerte else 0), lean=-4 - (6 if fuerte else 0), near_thigh=18, near_knee=20,
                                far_thigh=-16, far_knee=16, club=club, una_mano=True, golpe_tambor=g, sway=-0.8 + i * 0.4)))
    return out


def g_grito():
    return [dibujar(base(bob=0.4, lean=-12, near_thigh=20, near_knee=12, far_thigh=-20, far_knee=12, club=-95, una_mano=True)),
            dibujar(base(bob=0.0, lean=-14, near_thigh=22, near_knee=12, far_thigh=-22, far_knee=12, club=-100, una_mano=True, hip_dx=0.4))]


SETS = {"base": g_base, "prepara": g_prepara, "golpe": g_golpe, "magia": g_tambor, "grito": g_grito,
        "tambor": lambda: g_tambor(True)}


def main():
    base_dir = RAIZ / "src" / "sprites" / "j-sargento"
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
        print(f"{n}: {len(frames)} -> {d}")
    if "--sheet" in sys.argv:
        k = 3
        allf = [f for fr in sets.values() for f in fr]
        cols = 6
        rows = math.ceil(len(allf) / cols)
        sheet = Image.new("RGBA", (cols * (SW * k // 2 + 4), rows * (SH * k // 2 + 4)), (74, 60, 60, 255))
        for i, f in enumerate(allf):
            g = f.resize((SW * k // 2, SH * k // 2), Image.NEAREST)
            sheet.paste(g, ((i % cols) * (SW * k // 2 + 4), (i // cols) * (SH * k // 2 + 4)), g)
        sheet.save(sys.argv[sys.argv.index("--sheet") + 1])


if __name__ == "__main__":
    main()
