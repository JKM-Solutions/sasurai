"""run_cycle_v4: usa V6 solidificado tal cual y solo varía los pies entre frames.

El hakama orgánico de V6 (y=40-50, 12-14 px ancho con textura real) queda
intocado — así todos los frames tienen piernas consistentes con el V6.
Solo la zona de los pies (y=51-57) se desplaza ±1-3 px entre frames para
simular el ciclo de corrida.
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
PREVIEW_DIR = ROOT / "art-lab" / "outputs" / "run-cycle-v4-preview"

# Rango vertical del pie (donde las piernas asoman por debajo del hakama)
FOOT_TOP_Y = 51
FOOT_BOT_Y = 57

# dx, dy aplicado a la zona de los pies por frame
FRAME_SHIFT = [
    (2, 0),    # 0 CONTACT_R  — pies adelantados
    (0, 0),    # 1 MID        — V6 base
    (-2, -1),  # 2 PASS       — pies hacia atrás y un poco arriba (lifted)
    (0, 0),    # 3 BASE       — igual al 1 (ciclo 2 frames reales)
]


def make_frame(v6: Sprite, dx: int, dy: int) -> Sprite:
    """Clon de V6 con la banda y=FOOT_TOP_Y..FOOT_BOT_Y desplazada (dx,dy)."""
    s = v6.copy()
    # Guardar píxeles de la zona de pies
    buf: list[list[tuple[int, int, int, int]]] = []
    for y in range(FOOT_TOP_Y, FOOT_BOT_Y + 1):
        row = [s.get(x, y) for x in range(s.w)]
        buf.append(row)
    # Borrar banda original
    for y in range(FOOT_TOP_Y, FOOT_BOT_Y + 1):
        for x in range(s.w):
            s.pixel(x, y, (0, 0, 0, 0))
    # Reescribir desplazada
    for yy, row in enumerate(buf):
        for xx, px in enumerate(row):
            if px[3] == 0:
                continue
            nx = xx + dx
            ny = FOOT_TOP_Y + yy + dy
            if 0 <= nx < s.w and 0 <= ny < s.h:
                s.pixel(nx, ny, px)
    return s


def main() -> int:
    v6 = Sprite.load(V6)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    from PIL import Image
    frames = []
    for i, (dx, dy) in enumerate(FRAME_SHIFT):
        f = make_frame(v6, dx, dy)
        p = OUT_DIR / f"frame_{i}.png"
        f.save(p)
        f.preview_6x(PREVIEW_DIR / f"frame_{i}_6x.png")
        frames.append(Image.open(p))
        print(f"  frame {i}: shift ({dx:+d},{dy:+d})  {p}")
    # sheet 4x
    sheet = Image.new("RGBA", (v6.w * 4, v6.h), (0, 0, 0, 0))
    for i, img in enumerate(frames):
        sheet.paste(img, (i * v6.w, 0), img)
    sheet.save(PREVIEW_DIR / "sheet.png")
    sheet.resize((sheet.width * 6, sheet.height * 6), Image.NEAREST).save(PREVIEW_DIR / "sheet_6x.png")
    # animated gif
    scaled = [img.convert("RGBA").resize((img.width * 8, img.height * 8), Image.NEAREST) for img in frames]
    scaled[0].save(PREVIEW_DIR / "cycle.gif", save_all=True,
                   append_images=scaled[1:], duration=120, loop=0, disposal=2, transparency=0)
    print(f"sheet: {PREVIEW_DIR / 'sheet_6x.png'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
