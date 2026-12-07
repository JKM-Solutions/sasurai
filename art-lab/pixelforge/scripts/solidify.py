"""solidify.py — deja un sprite 100% opaco por dentro usando flood fill desde el borde.

Problema: fill_interior.py cerraba huecos de 1-2 px pero dejaba pasar los medianos.
La forma correcta es:
    1. Hacer flood fill desde todos los píxeles del borde del canvas por los
       transparentes → esos son los EXTERIORES verdaderos (fondo).
    2. Todo lo demás transparente está "atrapado" dentro del cuerpo → rellenar.
Opcionalmente también:
    3. Strip de la sombra baked (todo pixel oscuro en y >= SHADOW_CUT_Y fuera).

El color de relleno es el vecino opaco más común del hueco.

Uso:
    python solidify.py <input.png> <output.png>
    python solidify.py --dir src/sprites/player
"""
from __future__ import annotations

import argparse
import sys
from collections import Counter, deque
from pathlib import Path

HERE = Path(__file__).resolve()
sys.path.insert(0, str(HERE.parents[2]))

from pixelforge import Sprite

DIRS4 = [(-1, 0), (1, 0), (0, -1), (0, 1)]
DIRS8 = [(dx, dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx, dy) != (0, 0)]

SHADOW_CUT_Y = 58


def strip_baked_shadow(s: Sprite) -> int:
    """Elimina los pixeles oscuros (r,g,b<60) en y>=SHADOW_CUT_Y."""
    removed = 0
    for y in range(SHADOW_CUT_Y, s.h):
        for x in range(s.w):
            r, g, b, a = s.get(x, y)
            if a > 0 and r < 60 and g < 60 and b < 70:
                s.pixel(x, y, (0, 0, 0, 0))
                removed += 1
    return removed


def find_exterior(s: Sprite) -> set[tuple[int, int]]:
    """Flood fill desde todos los píxeles transparentes del borde.
    Devuelve el conjunto de píxeles transparentes que forman parte del exterior."""
    exterior: set[tuple[int, int]] = set()
    queue: deque[tuple[int, int]] = deque()
    # Semillas: todos los píxeles de la 1ª y última fila/columna que sean transparentes
    for x in range(s.w):
        for y in (0, s.h - 1):
            if s.get(x, y)[3] == 0:
                queue.append((x, y))
    for y in range(s.h):
        for x in (0, s.w - 1):
            if s.get(x, y)[3] == 0:
                queue.append((x, y))
    while queue:
        x, y = queue.popleft()
        if (x, y) in exterior:
            continue
        exterior.add((x, y))
        for dx, dy in DIRS4:
            nx, ny = x + dx, y + dy
            if not (0 <= nx < s.w and 0 <= ny < s.h):
                continue
            if (nx, ny) in exterior:
                continue
            if s.get(nx, ny)[3] == 0:
                queue.append((nx, ny))
    return exterior


def solidify(s: Sprite) -> tuple[int, int]:
    """Rellena todos los píxeles INTERIORES transparentes.
    Devuelve (shadow_removed, interior_filled)."""
    shadow_removed = strip_baked_shadow(s)
    exterior = find_exterior(s)
    # Interiores transparentes = transparentes que NO están en exterior
    interior_holes: list[tuple[int, int]] = []
    for y in range(s.h):
        for x in range(s.w):
            if s.get(x, y)[3] == 0 and (x, y) not in exterior:
                interior_holes.append((x, y))
    # Rellenar cada hueco con el color opaco más común de sus 8 vecinos.
    # Pasadas múltiples: huecos grandes se rellenan desde los bordes hacia adentro.
    remaining = set(interior_holes)
    filled_total = 0
    for _ in range(8):   # máximo 8 pasadas
        painted: list[tuple[int, int, tuple[int, int, int, int]]] = []
        for x, y in list(remaining):
            neighbors: list[tuple[int, int, int, int]] = []
            for dx, dy in DIRS8:
                nx, ny = x + dx, y + dy
                if not (0 <= nx < s.w and 0 <= ny < s.h):
                    continue
                r, g, b, a = s.get(nx, ny)
                if a > 0:
                    neighbors.append((r, g, b, a))
            if neighbors:
                color = Counter(neighbors).most_common(1)[0][0]
                painted.append((x, y, color))
        if not painted:
            break
        for x, y, c in painted:
            s.pixel(x, y, c)
            remaining.discard((x, y))
        filled_total += len(painted)
    return shadow_removed, filled_total


def process(p: Path, out: Path) -> tuple[int, int]:
    s = Sprite.load(p)
    shadow, interior = solidify(s)
    s.save(out)
    return shadow, interior


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("input", nargs="?", type=Path)
    ap.add_argument("output", nargs="?", type=Path)
    ap.add_argument("--dir", type=Path)
    args = ap.parse_args()

    if args.dir:
        for p in args.dir.rglob("*.png"):
            sh, interior = process(p, p)
            print(f"  {p}: shadow={sh} interior={interior}")
        return 0

    if not args.input or not args.output:
        ap.print_help()
        return 1
    sh, interior = process(args.input, args.output)
    print(f"{args.output}: shadow={sh} interior={interior}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
