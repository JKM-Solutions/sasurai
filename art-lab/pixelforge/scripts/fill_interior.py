"""Rellena los píxeles transparentes INTERIORES de un sprite.

Un hueco interior es un pixel transparente que:
- tiene al menos N vecinos opacos en las 8 direcciones (default N=5), O
- está rodeado por opacos en la misma fila (al menos un opaco a cada lado).

Se rellena con el color más frecuente entre los vecinos opacos directos.

Uso:
    python fill_interior.py <input.png> <output.png>
    python fill_interior.py --dir src/sprites/player
"""
from __future__ import annotations

import argparse
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve()
sys.path.insert(0, str(HERE.parents[2]))

from pixelforge import Sprite

DIRS8 = [(dx, dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx, dy) != (0, 0)]


def fill(sprite: Sprite, min_opaque_neighbors: int = 5, passes: int = 2) -> Sprite:
    """Rellena huecos interiores. Hace varias pasadas para tapar huecos más grandes."""
    s = sprite.copy()
    total_filled = 0
    for _ in range(passes):
        # Mapa de opacidad del estado actual
        op = [[s.get(x, y)[3] > 0 for x in range(s.w)] for y in range(s.h)]
        to_fill: list[tuple[int, int, tuple[int, int, int, int]]] = []
        for y in range(s.h):
            for x in range(s.w):
                if op[y][x]:
                    continue
                # Criterio A: contar vecinos opacos en 8 direcciones
                opaque_neighbors = []
                for dx, dy in DIRS8:
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < s.w and 0 <= ny < s.h and op[ny][nx]:
                        opaque_neighbors.append(s.get(nx, ny))
                # Criterio B: rodeado en la fila por opacos
                has_left  = any(op[y][xx] for xx in range(0, x))
                has_right = any(op[y][xx] for xx in range(x + 1, s.w))
                has_above = any(op[yy][x] for yy in range(0, y))
                has_below = any(op[yy][x] for yy in range(y + 1, s.h))
                enclosed = has_left and has_right and has_above and has_below

                if (len(opaque_neighbors) >= min_opaque_neighbors or
                        (enclosed and len(opaque_neighbors) >= 3)):
                    # Color más frecuente entre vecinos
                    cnt = Counter(opaque_neighbors)
                    color = cnt.most_common(1)[0][0]
                    to_fill.append((x, y, color))
        for x, y, color in to_fill:
            s.pixel(x, y, color)
        total_filled += len(to_fill)
        if not to_fill:
            break
    return s, total_filled


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("input", nargs="?", type=Path)
    ap.add_argument("output", nargs="?", type=Path)
    ap.add_argument("--dir", type=Path)
    ap.add_argument("--min-neighbors", type=int, default=5)
    ap.add_argument("--passes", type=int, default=2)
    args = ap.parse_args()

    def process(p: Path, out: Path) -> int:
        s = Sprite.load(p)
        filled, n = fill(s, min_opaque_neighbors=args.min_neighbors, passes=args.passes)
        filled.save(out)
        return n

    if args.dir:
        for p in args.dir.rglob("*.png"):
            n = process(p, p)
            print(f"  {p}: {n} huecos tapados")
        return 0

    if not args.input or not args.output:
        ap.print_help()
        return 1
    n = process(args.input, args.output)
    print(f"{args.output}: {n} huecos tapados")
    return 0


if __name__ == "__main__":
    sys.exit(main())
