"""pixelforge — mini-DSL para pintar sprites pixel por pixel con PIL.

Pensado para iterar frames de animación como un pixel artist: cargo un base
(normalmente un sprite IA ya generado), aplico primitivas (pixel, line, rect,
shade, outline), guardo, veo el 6x, ajusto.

Uso típico:

    from pixelforge import Sprite, show, preview_dir
    from pixelforge.palette import C

    s = Sprite.load("sprites/player/idle.png")
    s.pixel(14, 18, C["obi"])                       # un pixel
    s.rect(10, 20, 4, 2, C["kimono_lo"])             # sombra
    s.line(8, 40, 14, 48, C["ronin_boot"])           # línea
    s.outline(C["kimono"], C["kimono_lo"], thick=1)  # oscurece el borde del kimono
    s.save("out/run-frame-0.png")
    show(s, scale=6)                                 # imprime path del 6x
"""
from __future__ import annotations

import os
from pathlib import Path

from PIL import Image

from .palette import C, rgba   # noqa: F401 re-export


RGBA = tuple[int, int, int, int]


class Sprite:
    """Canvas RGBA editable pixel a pixel. Coord (0,0) es la esquina sup-izq."""

    def __init__(self, w: int, h: int, bg: RGBA = (0, 0, 0, 0)):
        self.w = w
        self.h = h
        self.img = Image.new("RGBA", (w, h), bg)
        self._px = self.img.load()

    # ---- carga / guardado ----
    @classmethod
    def load(cls, path: str | Path) -> "Sprite":
        img = Image.open(path).convert("RGBA")
        s = cls(img.width, img.height)
        s.img = img
        s._px = s.img.load()
        return s

    def save(self, path: str | Path) -> Path:
        path = Path(path)
        path.parent.mkdir(parents=True, exist_ok=True)
        self.img.save(path)
        return path

    def copy(self) -> "Sprite":
        other = Sprite(self.w, self.h)
        other.img = self.img.copy()
        other._px = other.img.load()
        return other

    # ---- primitivas ----
    def pixel(self, x: int, y: int, color: RGBA) -> "Sprite":
        if 0 <= x < self.w and 0 <= y < self.h:
            self._px[x, y] = color
        return self

    def get(self, x: int, y: int) -> RGBA:
        if 0 <= x < self.w and 0 <= y < self.h:
            return self._px[x, y]
        return (0, 0, 0, 0)

    def rect(self, x: int, y: int, w: int, h: int, color: RGBA, fill: bool = True) -> "Sprite":
        if fill:
            for yy in range(y, y + h):
                for xx in range(x, x + w):
                    self.pixel(xx, yy, color)
        else:
            for xx in range(x, x + w):
                self.pixel(xx, y, color); self.pixel(xx, y + h - 1, color)
            for yy in range(y, y + h):
                self.pixel(x, yy, color); self.pixel(x + w - 1, yy, color)
        return self

    def line(self, x1: int, y1: int, x2: int, y2: int, color: RGBA) -> "Sprite":
        # Bresenham
        dx = abs(x2 - x1); dy = -abs(y2 - y1)
        sx = 1 if x1 < x2 else -1; sy = 1 if y1 < y2 else -1
        err = dx + dy
        while True:
            self.pixel(x1, y1, color)
            if x1 == x2 and y1 == y2: break
            e2 = 2 * err
            if e2 >= dy: err += dy; x1 += sx
            if e2 <= dx: err += dx; y1 += sy
        return self

    def circle(self, cx: int, cy: int, r: int, color: RGBA, fill: bool = True) -> "Sprite":
        for yy in range(cy - r, cy + r + 1):
            for xx in range(cx - r, cx + r + 1):
                d2 = (xx - cx) ** 2 + (yy - cy) ** 2
                if fill and d2 <= r * r:
                    self.pixel(xx, yy, color)
                elif not fill and abs(d2 - r * r) <= r:
                    self.pixel(xx, yy, color)
        return self

    # ---- operaciones sobre áreas ----
    def replace(self, from_color: RGBA, to_color: RGBA, tol: int = 0) -> "Sprite":
        """Reemplaza todos los píxeles de un color por otro (con tolerancia opcional)."""
        for y in range(self.h):
            for x in range(self.w):
                r, g, b, a = self._px[x, y]
                fr, fg, fb, fa = from_color
                if (abs(r - fr) <= tol and abs(g - fg) <= tol and
                        abs(b - fb) <= tol and abs(a - fa) <= tol):
                    self._px[x, y] = to_color
        return self

    def outline(self, inner: RGBA, border: RGBA, tol: int = 10) -> "Sprite":
        """Pone un píxel del color `border` en los bordes exteriores del área `inner`."""
        marks: list[tuple[int, int]] = []
        for y in range(self.h):
            for x in range(self.w):
                r, g, b, a = self._px[x, y]
                if a == 0:
                    continue
                if _matches((r, g, b, a), inner, tol):
                    for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                        nx, ny = x + dx, y + dy
                        if not (0 <= nx < self.w and 0 <= ny < self.h):
                            continue
                        nr, ng, nb, na = self._px[nx, ny]
                        if na == 0 or not _matches((nr, ng, nb, na), inner, tol):
                            marks.append((nx, ny))
        for x, y in marks:
            self.pixel(x, y, border)
        return self

    def shade_edge(self, inner: RGBA, highlight: RGBA, direction: str = "left", tol: int = 10) -> "Sprite":
        """Pinta los píxeles del borde `direction` del área `inner` con `highlight`.
        direction: left / right / top / bottom."""
        dx, dy = {"left": (-1, 0), "right": (1, 0), "top": (0, -1), "bottom": (0, 1)}[direction]
        marks: list[tuple[int, int]] = []
        for y in range(self.h):
            for x in range(self.w):
                r, g, b, a = self._px[x, y]
                if a == 0 or not _matches((r, g, b, a), inner, tol):
                    continue
                nx, ny = x + dx, y + dy
                if not (0 <= nx < self.w and 0 <= ny < self.h):
                    continue
                nr, ng, nb, na = self._px[nx, ny]
                if na == 0 or not _matches((nr, ng, nb, na), inner, tol):
                    marks.append((x, y))
        for x, y in marks:
            self.pixel(x, y, highlight)
        return self

    def translate_region(self, src_x: int, src_y: int, w: int, h: int,
                         dx: int, dy: int, erase_src: bool = True, erase_color: RGBA = (0, 0, 0, 0)) -> "Sprite":
        """Mueve un rectángulo (dx, dy) dentro del sprite. Útil para variar frames."""
        buf = [[self._px[src_x + xx, src_y + yy] for xx in range(w)] for yy in range(h)]
        if erase_src:
            for yy in range(h):
                for xx in range(w):
                    self.pixel(src_x + xx, src_y + yy, erase_color)
        for yy in range(h):
            for xx in range(w):
                self.pixel(src_x + xx + dx, src_y + yy + dy, buf[yy][xx])
        return self

    def copy_from(self, other: "Sprite", src: tuple[int, int, int, int], dst: tuple[int, int],
                  skip_transparent: bool = True) -> "Sprite":
        """Pega una región de otro sprite en este."""
        sx, sy, w, h = src
        dx, dy = dst
        for yy in range(h):
            for xx in range(w):
                px = other.get(sx + xx, sy + yy)
                if skip_transparent and px[3] == 0:
                    continue
                self.pixel(dx + xx, dy + yy, px)
        return self

    def preview_6x(self, path: str | Path) -> Path:
        path = Path(path)
        path.parent.mkdir(parents=True, exist_ok=True)
        big = self.img.resize((self.w * 6, self.h * 6), Image.NEAREST)
        big.save(path)
        return path

    def dump_opaque(self) -> list[tuple[int, int, RGBA]]:
        """Devuelve [(x,y,color),...] de todos los píxeles opacos. Útil para serializar."""
        out = []
        for y in range(self.h):
            for x in range(self.w):
                px = self._px[x, y]
                if px[3] > 0:
                    out.append((x, y, px))
        return out


def _matches(c1: RGBA, c2: RGBA, tol: int) -> bool:
    return (abs(c1[0] - c2[0]) <= tol and abs(c1[1] - c2[1]) <= tol and
            abs(c1[2] - c2[2]) <= tol and abs(c1[3] - c2[3]) <= 1)


def show(sprite: Sprite, scale: int = 6, path: str | Path = "/tmp/pixelforge-preview.png") -> Path:
    """Guarda un preview escalado y devuelve el path."""
    path = Path(path)
    big = sprite.img.resize((sprite.w * scale, sprite.h * scale), Image.NEAREST)
    big.save(path)
    return path


def preview_dir(dir_path: str | Path, out_dir: str | Path, scale: int = 6) -> list[Path]:
    """Toma todos los *.png de dir_path y guarda su 6x en out_dir."""
    dir_path, out_dir = Path(dir_path), Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    out = []
    for p in sorted(dir_path.glob("*.png")):
        s = Sprite.load(p)
        o = out_dir / p.name
        s.preview_6x(o)
        out.append(o)
    return out
