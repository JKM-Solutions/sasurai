"""run_cycle_v2: ciclo de corrida profesional, piernas redibujadas desde cero por frame.

Flujo:
1. Extrae un TORSO BASE de V6 run_mid recortando la mitad inferior (y >= 40 va fuera).
2. Extrae una KATANA constante (la hoja trailing) de V6.
3. Para cada frame del ciclo, compone: torso + hat_tilt(frame) + legs(frame) + katana.
4. Las piernas se dibujan con primitivas pixelforge en paleta V6 (sin translate_region).

Ciclo HK-style de 4 frames mirando a la derecha:
    0 CONTACT_R  : pierna derecha plantada bien adelante, izquierda alzada atrás
    1 PASS_R2L   : pierna derecha empujando atrás, izquierda balanceando al frente
    2 CONTACT_L  : izquierda planta adelante, derecha arriba atrás
    3 PASS_L2R   : izquierda empuja atrás, derecha balancea al frente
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
PREVIEW_DIR = ROOT / "art-lab" / "outputs" / "run-cycle-v2-preview"

# Paleta V6 observada (colores exactos del sprite original)
PANTS      = (20, 21, 37, 255)     # #141525  tela principal pantalón
PANTS_LO   = (14, 16, 25, 255)     # #0e1019  sombra pantalón
BOOT       = (18, 15, 20, 255)     # #120f14  bota oscura neutra (menos cálida)
BOOT_LO    = (10, 8, 12, 255)      # #0a080c  sombra bota
OUTLINE    = (12, 16, 22, 255)     # #0c1016  outline general
OBI_SHADOW = (156, 20, 15, 255)    # debajo del obi (acento rojo oscurecido)

# Y donde empieza la cintura/piernas (frontera entre torso y piernas)
WAIST_Y = 40
FOOT_Y_BASE = 60  # fila a la que llegan los pies cuando están planos


def extract_torso(v6: Sprite) -> Sprite:
    """Copia V6 pero deja transparente la mitad inferior (piernas + katana)."""
    t = v6.copy()
    # Limpio piernas
    for y in range(WAIST_Y, t.h):
        for x in range(t.w):
            t.pixel(x, y, (0, 0, 0, 0))
    return t


def extract_katana(v6: Sprite) -> Sprite:
    """Deja solo la katana trailing (línea diagonal al piso) en un canvas aparte."""
    k = Sprite(v6.w, v6.h)
    # La hoja trailing del V6 va aproximadamente de (10, 54) a (28, 62)
    # Captura tanto la hoja clara (beige/oro) como su contorno de tinta
    for y in range(50, v6.h):
        for x in range(v6.w):
            r, g, b, a = v6.get(x, y)
            if a == 0:
                continue
            # Hoja clara (beige/oro #f7ebc2) OR ocre medio (#907258) OR borde tinta oscura (#1c0d17)
            is_blade_light = r > 180 and g > 150 and b > 100
            is_blade_mid   = 120 < r < 180 and 90 < g < 140
            is_edge_dark   = r < 60 and g < 40 and b < 40
            if is_blade_light or is_blade_mid:
                k.pixel(x, y, (r, g, b, a))
            elif is_edge_dark and y > 56:  # solo bordes de la hoja, no del cuerpo
                k.pixel(x, y, (r, g, b, a))
    return k


def draw_leg(s: Sprite, hip_x: int, lift: int, forward: int, bent: bool = False) -> None:
    """Dibuja una pierna partiendo de la cadera.

    hip_x    : columna de la cadera (0-47)
    lift     : cuánto se alza el pie respecto al piso (0 = planta plantada)
    forward  : cuánto se desplaza el pie horizontalmente (positivo = adelante)
    bent     : rodilla flexionada (comprime la pierna verticalmente)
    """
    # Longitud de pierna (ajusta si bent)
    leg_len = 16 if not bent else 11
    hip_y = WAIST_Y
    foot_y = hip_y + leg_len - lift
    foot_x = hip_x + forward
    # Rodilla a mitad de camino
    knee_y = hip_y + leg_len // 2 - (1 if bent else 0)
    knee_x = (hip_x + foot_x) // 2 + (1 if bent and forward > 0 else 0)
    # Muslo (hip → knee): 3 px de ancho, outline a los lados
    for yy in range(hip_y, knee_y + 1):
        t = (yy - hip_y) / max(1, knee_y - hip_y)
        cx = int(round(hip_x + (knee_x - hip_x) * t))
        s.pixel(cx - 1, yy, PANTS_LO)
        s.pixel(cx, yy, PANTS)
        s.pixel(cx + 1, yy, PANTS)
    # Pantorrilla (knee → foot): 2 px de ancho
    for yy in range(knee_y, foot_y + 1):
        t = (yy - knee_y) / max(1, foot_y - knee_y)
        cx = int(round(knee_x + (foot_x - knee_x) * t))
        s.pixel(cx - 1, yy, PANTS_LO)
        s.pixel(cx, yy, PANTS)
    # Pie (3 px de ancho, 2 de alto)
    for dx in range(-1, 3):
        s.pixel(foot_x + dx, foot_y, BOOT)
        s.pixel(foot_x + dx, foot_y + 1, BOOT_LO)
    # Outline general
    # (El outline se re-aplica después a todo con shade_edge/outline si hace falta)


def shift_hat(s: Sprite, dy: int) -> Sprite:
    """Desplaza verticalmente la banda del sombrero (y=0..13) por dy pixels."""
    if dy == 0:
        return s
    hat_buf = []
    for yy in range(0, 14):
        row = []
        for xx in range(s.w):
            row.append(s.get(xx, yy))
        hat_buf.append(row)
    # Limpio banda hat
    for yy in range(0, 14):
        for xx in range(s.w):
            s.pixel(xx, yy, (0, 0, 0, 0))
    # Reescribo
    for yy, row in enumerate(hat_buf):
        dst_y = yy + dy
        if 0 <= dst_y < s.h:
            for xx, px in enumerate(row):
                if px[3] > 0:
                    s.pixel(xx, dst_y, px)
    return s


# Perfiles de pose por frame.
# Coordenadas de cadera para pierna DERECHA e IZQUIERDA (la derecha es la más visible
# en side profile hacia la derecha; la izquierda queda detrás).
# hip_x base (x del centro del cuerpo): ~22
HIP_RIGHT = 22
HIP_LEFT  = 20

FRAMES = [
    # Zancadas exageradas para que el ciclo lea bien a tamaño de juego (18x24)
    # (hat_dy, right_leg (lift, forward, bent), left_leg (lift, forward, bent))
    (0,  (0,  7, False), (8, -5, True)),   # 0 CONTACT_R: der muy adelante, izq alzada bien atrás
    (-1, (4,  3, True),  (4,  2, True)),   # 1 PASS_R2L : flexionadas cruzándose (torso sube)
    (0,  (8, -5, True),  (0,  7, False)),  # 2 CONTACT_L: izq adelante, der alzada atrás
    (-1, (4,  2, True),  (4,  3, True)),   # 3 PASS_L2R : simétrico al 1
]


def make_frame(torso: Sprite, katana: Sprite, idx: int) -> Sprite:
    s = torso.copy()
    hat_dy, right, left = FRAMES[idx]
    # Legs: la IZQUIERDA primero (atrás, que la derecha la tape)
    draw_leg(s, HIP_LEFT, *left)
    draw_leg(s, HIP_RIGHT, *right)
    # Katana trailing constante
    for y in range(katana.h):
        for x in range(katana.w):
            px = katana.get(x, y)
            if px[3] > 0:
                s.pixel(x, y, px)
    # Hat tilt sutil
    if hat_dy != 0:
        s = shift_hat(s, hat_dy)
    return s


def main() -> int:
    v6 = Sprite.load(V6)
    print(f"V6 cargado 48x64  ({len(v6.dump_opaque())} px)")
    torso = extract_torso(v6)
    katana = extract_katana(v6)
    print(f"torso base: {len(torso.dump_opaque())} px  |  katana layer: {len(katana.dump_opaque())} px")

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
        print(f"  frame {i}: {p}")

    # Sheet 4xw
    sheet = Image.new("RGBA", (v6.w * 4, v6.h), (0, 0, 0, 0))
    for i, img in enumerate(frames):
        sheet.paste(img, (i * v6.w, 0), img)
    sheet.save(PREVIEW_DIR / "sheet.png")
    sheet.resize((sheet.width * 6, sheet.height * 6), Image.NEAREST).save(PREVIEW_DIR / "sheet_6x.png")

    # GIF animado (10 fps)
    sheet_gif = [img.convert("RGBA") for img in frames]
    scaled = [s.resize((s.width * 8, s.height * 8), Image.NEAREST) for s in sheet_gif]
    scaled[0].save(PREVIEW_DIR / "cycle.gif", save_all=True,
                   append_images=scaled[1:], duration=100, loop=0, disposal=2, transparency=0)
    print(f"sheet: {PREVIEW_DIR / 'sheet_6x.png'}")
    print(f"gif:   {PREVIEW_DIR / 'cycle.gif'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
