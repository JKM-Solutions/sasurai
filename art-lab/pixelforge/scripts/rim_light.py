"""Agrega rim light (1 px washi) a los sprites del PJ para que el cuerpo lea
sobre fondos oscuros (cueva, castillo, templo).

Estrategia: por cada pixel OPACO en el sprite, si tiene un vecino TRANSPARENTE,
pinto ese vecino con un color rim. Dirección default: borde izquierdo+arriba
(luz viene desde arriba-izquierda). Eso deja al cuerpo con un halo claro
sin perder el estilo oscuro del PJ.

Uso:
    python rim_light.py <input.png> <output.png> [--sides left,top,right,bottom]
    python rim_light.py --dir src/sprites/player [--sides left,top]
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

HERE = Path(__file__).resolve()
sys.path.insert(0, str(HERE.parents[2]))

from pixelforge import Sprite

DEFAULT_RIM = (239, 230, 210, 220)   # washi semi-translúcido
DEFAULT_SIDES = ("left", "top")       # vienen las dos luces + arriba

OFFSETS = {
    "left":   (-1, 0),
    "right":  (1, 0),
    "top":    (0, -1),
    "bottom": (0, 1),
}


def rim(sprite: Sprite, sides=DEFAULT_SIDES, color=DEFAULT_RIM, mask_colors=None) -> Sprite:
    """Agrega rim light al sprite. mask_colors: si se pasa, solo se añade rim a
    los bordes de píxeles que matchean esos colores (útil para rimear solo el cuerpo
    sin afectar hat/obi que ya tienen alto contraste)."""
    s = sprite.copy()
    to_paint: list[tuple[int, int]] = []
    for y in range(s.h):
        for x in range(s.w):
            r, g, b, a = s.get(x, y)
            if a == 0:
                continue
            if mask_colors and (r, g, b, a) not in mask_colors:
                continue
            for side in sides:
                dx, dy = OFFSETS[side]
                nx, ny = x + dx, y + dy
                if not (0 <= nx < s.w and 0 <= ny < s.h):
                    continue
                nr, ng, nb, na = s.get(nx, ny)
                if na == 0:    # vecino transparente → candidato a rim
                    to_paint.append((nx, ny))
    # Deduplicar
    for x, y in set(to_paint):
        s.pixel(x, y, color)
    return s


def process(path: Path, out: Path, sides=DEFAULT_SIDES, color=DEFAULT_RIM) -> Path:
    s = Sprite.load(path)
    rimmed = rim(s, sides=sides, color=color)
    rimmed.save(out)
    return out


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("input", nargs="?", type=Path)
    ap.add_argument("output", nargs="?", type=Path)
    ap.add_argument("--dir", type=Path, help="procesa recursivamente")
    ap.add_argument("--sides", default="left,top")
    ap.add_argument("--color", default="efe6d2dc", help="hex RGBA (8 chars)")
    args = ap.parse_args()

    sides = tuple(args.sides.split(","))
    h = args.color.lstrip("#")
    color = (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), int(h[6:8], 16))

    if args.dir:
        count = 0
        for p in args.dir.rglob("*.png"):
            if "_preview" in p.name:
                continue
            out = p.with_suffix(".rim.png")
            process(p, out, sides=sides, color=color)
            # Sobrescribo el original tras verificar que out tiene contenido
            if out.stat().st_size > 0:
                out.replace(p)
            print(f"  {p}")
            count += 1
        print(f"{count} sprites con rim light")
        return 0

    if not args.input or not args.output:
        ap.print_help()
        return 1
    process(args.input, args.output, sides=sides, color=color)
    return 0


if __name__ == "__main__":
    sys.exit(main())
