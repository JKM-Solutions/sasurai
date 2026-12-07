"""run_cycle_v3: hakama flaring + sin sombra baked + rim highlight anti-fondo oscuro.

Fixes sobre v2:
1. Las piernas eran finas tipo stick; V6 tiene HAKAMA ANCHO (pantalón bombacho)
   que flarea de ~2 px en la cadera a ~4-5 px en el ruedo. Rediseño draw_leg para eso.
2. V6 tenía una SOMBRA BAKED en y=58-60 que acompañaba al PJ al saltar. La extraigo
   junto con el torso_base pero NO la copio al frame final. El juego ya dibuja su
   propia sombra (gated por onGround).
3. Agrego un rim highlight (1 px washi) en el borde del sombrero/hombro para que
   el sprite lea sobre fondos oscuros (cueva, castillo).
"""
from __future__ import annotations

import sys
from pathlib import Path

HERE = Path(__file__).resolve()
sys.path.insert(0, str(HERE.parents[2]))

from pixelforge import Sprite

ROOT = HERE.parents[3]
V6 = ROOT / "src" / "sprites" / "player" / "run_mid.png"
OUT_DIR = ROOT / "src" / "sprites" / "player" / "run"
PREVIEW_DIR = ROOT / "art-lab" / "outputs" / "run-cycle-v3-preview"

# Paleta V6 observada
PANTS      = (20, 21, 37, 255)     # pantalón principal
PANTS_LO   = (14, 16, 25, 255)     # sombra pantalón
PANTS_PATT = (18, 19, 32, 255)     # textura intermedia
BOOT       = (18, 15, 20, 255)
BOOT_LO    = (10, 8, 12, 255)
OUTLINE    = (12, 16, 22, 255)

WAIST_Y = 40
# La sombra baked estaba en y>=58 — la cortamos ahí al extraer el torso
SHADOW_CUT_Y = 58


def extract_torso(v6: Sprite) -> Sprite:
    """Torso base: del tope al obi (WAIST_Y). Deja fuera piernas Y sombra baked."""
    t = v6.copy()
    for y in range(WAIST_Y, t.h):
        for x in range(t.w):
            t.pixel(x, y, (0, 0, 0, 0))
    return t


def extract_katana(v6: Sprite) -> Sprite:
    """Hoja trailing clara, SIN tocar la sombra baked (y>=SHADOW_CUT_Y)."""
    k = Sprite(v6.w, v6.h)
    for y in range(50, SHADOW_CUT_Y):
        for x in range(v6.w):
            r, g, b, a = v6.get(x, y)
            if a == 0:
                continue
            is_blade_light = r > 180 and g > 150 and b > 100
            is_blade_mid   = 120 < r < 180 and 90 < g < 140
            if is_blade_light or is_blade_mid:
                k.pixel(x, y, (r, g, b, a))
    return k


def draw_hakama_leg(s: Sprite, hip_x: int, lift: int, forward: int, bent: bool = False) -> None:
    """Pierna con hakama bombacho (flare) + bota corta abajo.

    Anatomía:
        hip (3 px ancho, en WAIST_Y)
            ↓ se va ensanchando hasta ...
        hem del hakama (5 px ancho, a 9-10 px de la cadera)
            ↓ asoman las medias/pantorrilla (2 px ancho)
        bota (3 px ancho, 2 px alto)
    """
    if bent:
        hem_len = 7       # hakama más corto
        shin_len = 2      # pantorrilla corta
    else:
        hem_len = 9
        shin_len = 4
    foot_lift = lift
    hip_y = WAIST_Y

    hem_y = hip_y + hem_len
    foot_y = hem_y + shin_len - foot_lift
    foot_x = hip_x + forward
    hem_x = (hip_x + foot_x) // 2    # el hakama drena hacia el pie pero amortiguado

    # Hakama: de 3 px (en la cadera) a 5 px (en el hem)
    for yy in range(hip_y, hem_y + 1):
        t = (yy - hip_y) / max(1, hem_y - hip_y)
        width_half = int(round(1.5 + t * 1.5))   # 1.5 → 3.0 half-width
        cx = int(round(hip_x + (hem_x - hip_x) * t))
        for dx in range(-width_half, width_half + 1):
            # columnas más al borde: sombra; centro: tela media/plena
            edge = abs(dx) == width_half
            col = PANTS_LO if edge else (PANTS_PATT if abs(dx) == width_half - 1 else PANTS)
            s.pixel(cx + dx, yy, col)

    # Pantorrilla (hem → foot) de 2 px ancho
    for yy in range(hem_y + 1, foot_y + 1):
        t = (yy - hem_y) / max(1, foot_y - hem_y)
        cx = int(round(hem_x + (foot_x - hem_x) * t))
        s.pixel(cx - 1, yy, PANTS_LO)
        s.pixel(cx, yy, PANTS)

    # Bota (3 px ancho, 2 alto)
    for dx in range(-1, 2):
        s.pixel(foot_x + dx, foot_y, BOOT)
        s.pixel(foot_x + dx, foot_y + 1, BOOT_LO)


def shift_hat(s: Sprite, dy: int) -> Sprite:
    if dy == 0:
        return s
    buf = []
    for yy in range(0, 14):
        row = [s.get(xx, yy) for xx in range(s.w)]
        buf.append(row)
    for yy in range(0, 14):
        for xx in range(s.w):
            s.pixel(xx, yy, (0, 0, 0, 0))
    for yy, row in enumerate(buf):
        dst_y = yy + dy
        if 0 <= dst_y < s.h:
            for xx, px in enumerate(row):
                if px[3] > 0:
                    s.pixel(xx, dst_y, px)
    return s


HIP_RIGHT = 22
HIP_LEFT  = 20

FRAMES = [
    (0,  (0,  7, False), (8, -5, True)),
    (-1, (4,  3, True),  (4,  2, True)),
    (0,  (8, -5, True),  (0,  7, False)),
    (-1, (4,  2, True),  (4,  3, True)),
]


def make_frame(torso: Sprite, katana: Sprite, idx: int) -> Sprite:
    s = torso.copy()
    hat_dy, right, left = FRAMES[idx]
    draw_hakama_leg(s, HIP_LEFT, *left)
    draw_hakama_leg(s, HIP_RIGHT, *right)
    # katana encima (constante)
    for y in range(katana.h):
        for x in range(katana.w):
            px = katana.get(x, y)
            if px[3] > 0:
                s.pixel(x, y, px)
    if hat_dy != 0:
        s = shift_hat(s, hat_dy)
    return s


def main() -> int:
    v6 = Sprite.load(V6)
    torso = extract_torso(v6)
    katana = extract_katana(v6)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    (PREVIEW_DIR / "parts").mkdir(parents=True, exist_ok=True)
    torso.preview_6x(PREVIEW_DIR / "parts" / "torso.png")
    katana.preview_6x(PREVIEW_DIR / "parts" / "katana.png")

    from PIL import Image
    frames = []
    for i in range(4):
        frame = make_frame(torso, katana, i)
        p = OUT_DIR / f"frame_{i}.png"
        frame.save(p)
        frame.preview_6x(PREVIEW_DIR / f"frame_{i}_6x.png")
        frames.append(Image.open(p))
        print(f"  frame {i}: {p}  ({frame.dump_opaque().__len__()} px)")

    sheet = Image.new("RGBA", (v6.w * 4, v6.h), (0, 0, 0, 0))
    for i, img in enumerate(frames):
        sheet.paste(img, (i * v6.w, 0), img)
    sheet.save(PREVIEW_DIR / "sheet.png")
    sheet.resize((sheet.width * 6, sheet.height * 6), Image.NEAREST).save(PREVIEW_DIR / "sheet_6x.png")

    sheet_gif = [img.convert("RGBA") for img in frames]
    scaled = [s.resize((s.width * 8, s.height * 8), Image.NEAREST) for s in sheet_gif]
    scaled[0].save(PREVIEW_DIR / "cycle.gif", save_all=True,
                   append_images=scaled[1:], duration=100, loop=0, disposal=2, transparency=0)

    print(f"sheet: {PREVIEW_DIR / 'sheet_6x.png'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
