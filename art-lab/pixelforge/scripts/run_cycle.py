"""Deriva un ciclo de corrida de 4 frames a partir del V6 run_mid.

V6 run_mid es nuestro frame 1 (mid-stride, torso al frente). Los otros 3 los
construyo moviendo la región de las piernas y ajustando bob del torso.

Convención de frames (al estilo HK):
    0 - CONTACT  : pierna delantera toca suelo (más adelantada), trasera por despegar
    1 - DOWN     : = V6 base (zancada mid, torso bajo)
    2 - PASS     : piernas cruzándose, torso un poco más alto
    3 - HIGH     : pierna delantera empezando a bajar, trasera al frente
"""
from __future__ import annotations

import sys
from pathlib import Path

HERE = Path(__file__).resolve()
sys.path.insert(0, str(HERE.parents[2]))

from pixelforge import Sprite
from pixelforge.palette import C

ROOT = HERE.parents[3]
V6 = ROOT / "art-lab" / "outputs" / "test6-ronin-img2img" / "run_mid-seed12002-0.png"
V6_DOWNSCALED = ROOT / "src" / "sprites" / "player" / "run_mid.png"
OUT_DIR = ROOT / "src" / "sprites" / "player" / "run"
PREVIEW_DIR = ROOT / "art-lab" / "outputs" / "run-cycle-preview"

# Rectángulo que cubre las piernas en el 48x64 (medido mirando V6 6x)
# y=36 obi; y=40 cadera; y=62 pies; x=15 a x=36
LEG_RECT = (12, 38, 28, 24)   # (x, y, w, h)
TORSO_SHIFT_Y = {    # cuánto baja/sube el torso según frame (bob)
    0: 0,    # contact: torso normal
    1: 0,    # down: ya es la base, no toco
    2: -1,   # pass: torso un poco más alto
    3: 0,    # high: torso baja al bajar peso
}
LEG_SHIFT = {        # (dx, dy) de la región de piernas por frame
    0: (2, 0),       # pierna delantera más al frente
    1: (0, 0),       # base V6 sin cambios
    2: (-1, -1),     # piernas replegadas (pass)
    3: (-3, 0),      # pierna delantera retrocede, trasera cruza
}


def mask_region(s: Sprite, x: int, y: int, w: int, h: int) -> None:
    """Deja transparente la región indicada."""
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            s.pixel(xx, yy, (0, 0, 0, 0))


def make_frame(frame_idx: int, base: Sprite) -> Sprite:
    s = base.copy()
    # Guardo las piernas antes de moverlas
    lx, ly, lw, lh = LEG_RECT
    # Capturo buffer original de piernas
    buf = []
    for yy in range(ly, ly + lh):
        row = []
        for xx in range(lx, lx + lw):
            row.append(s.get(xx, yy))
        buf.append(row)
    # Borro las piernas del canvas
    mask_region(s, lx, ly, lw, lh)
    # Aplico shift de torso (sube/baja 1px todo lo que haya sobre la cintura)
    dy_torso = TORSO_SHIFT_Y[frame_idx]
    if dy_torso != 0:
        waist = ly
        # Captura torso + hat
        torso_buf = []
        for yy in range(0, waist):
            row = []
            for xx in range(s.w):
                row.append(s.get(xx, yy))
            torso_buf.append(row)
        # Borra torso en canvas
        mask_region(s, 0, 0, s.w, waist)
        # Reescribe desplazado
        for yy, row in enumerate(torso_buf):
            dst_y = yy + dy_torso
            if 0 <= dst_y < s.h:
                for xx, px in enumerate(row):
                    if px[3] > 0:
                        s.pixel(xx, dst_y, px)
    # Pego piernas desplazadas
    dx, dy = LEG_SHIFT[frame_idx]
    for yy, row in enumerate(buf):
        for xx, px in enumerate(row):
            if px[3] == 0:
                continue
            nx = lx + xx + dx
            ny = ly + yy + dy
            if 0 <= nx < s.w and 0 <= ny < s.h:
                s.pixel(nx, ny, px)
    return s


def main() -> int:
    if not V6.exists():
        print(f"Falta V6: {V6}")
        return 1
    base = Sprite.load(V6_DOWNSCALED)
    print(f"base 48x64 cargado ({len(base.dump_opaque())} px opacos)")
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    for i in range(4):
        frame = make_frame(i, base)
        out = OUT_DIR / f"frame_{i}.png"
        frame.save(out)
        prev = PREVIEW_DIR / f"frame_{i}_6x.png"
        frame.preview_6x(prev)
        print(f"  frame {i}: {out} ({len(frame.dump_opaque())} px)  preview {prev}")
    # también genero un sheet horizontal 4xFW x FH para mirarlo de un saque
    from PIL import Image
    sheet = Image.new("RGBA", (base.w * 4, base.h), (0, 0, 0, 0))
    for i in range(4):
        img = Image.open(OUT_DIR / f"frame_{i}.png")
        sheet.paste(img, (i * base.w, 0), img)
    sheet_path = PREVIEW_DIR / "sheet.png"
    sheet.save(sheet_path)
    sheet_6x = sheet.resize((sheet.width * 6, sheet.height * 6), Image.NEAREST)
    sheet_6x.save(PREVIEW_DIR / "sheet_6x.png")
    print(f"sheet: {sheet_path}  6x: {PREVIEW_DIR / 'sheet_6x.png'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
