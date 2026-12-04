"""Títere de los tiles especiales: estacas, barricada, pared agrietada y portón.

Cada tile mide 16 unidades del mundo y se dibuja en 43×43 px (la misma densidad que los personajes,
~2,67 px por unidad). Las formas van en unidades del tile (0..16). Cada tile tiene VARIANTES (no es
animación): el juego elige una por posición para que una fila no se vea copiada.

Salida: src/sprites/tile/<nombre>/frame_N.png
  estacas · barricada_sola · barricada_top · barricada_mid · barricada_bottom · agrietada
  porton_v (tablas verticales, pared) · porton_h (tablas horizontales, piso)

Uso:  python3 tiles_puppet.py <salida_dir> [--sheet hoja.png]
"""
from __future__ import annotations

import random
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from ronin_puppet import P, Canvas, hx  # noqa: E402

TPX = 43
TILE = 16.0

P.update({
    "b_dark": hx("#2c4220"), "b_mid": hx("#5f8a3e"), "b_light": hx("#9cbd6a"), "b_node": hx("#22331a"),
    "b_cut": hx("#e8e2c4"), "b_cut_d": hx("#bdb48e"), "gap": hx("#0d0907"), "soil": hx("#1a120c"),
    "rope": hx("#b89a62"), "rope_d": hx("#6e5634"),
    "crack": (8, 6, 10, 170), "crack_hi": (255, 240, 220, 40),
    "plank": hx("#5a3c22"), "plank_d": hx("#3e2816"), "plank_l": hx("#74512f"), "plank_gap": hx("#2a1a10"),
    "iron": hx("#1a1a22"), "iron_l": hx("#34343f"), "rivet": hx("#8a8070"), "frame": hx("#120c08"),
})


class Tile(Canvas):
    def __init__(self):
        super().__init__(TPX, TPX)
        self.k, self.o = TPX / TILE, (0.0, 0.0)

    def rect(self, x, y, w, h, col):
        self.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], col)


def bambu(cv, x, w, top, bottom, punta, rnd):
    """Una caña: tres bandas (sombra, cuerpo, brillo), nudos y, si va, el corte en bisel arriba."""
    if punta:
        lean = (rnd.random() - 0.5) * 1.2
        tip = (x + w * 0.5 + lean, top - 3.2)
        cv.poly([(x, top), tip, (x + w, top + 0.8), (x + w, bottom), (x, bottom)], "b_dark")
        cv.poly([(x + w * 0.22, top + 0.3), tip, (x + w * 0.7, top + 0.6), (x + w * 0.7, bottom), (x + w * 0.22, bottom)], "b_mid")
        cv.poly([(x + w * 0.3, top + 0.6), tip, (x + w * 0.45, top + 1.0), (x + w * 0.45, bottom), (x + w * 0.3, bottom)], "b_light")
        cv.poly([(x + w * 0.15, top + 0.4), tip, (x + w * 0.85, top + 0.9), (x + w * 0.5, top + 0.2)], "b_cut")
        cv.poly([(x + w * 0.5, top + 0.2), tip, (x + w * 0.85, top + 0.9)], "b_cut_d")
    else:
        cv.rect(x, top, w, bottom - top, "b_dark")
        cv.rect(x + w * 0.22, top, w * 0.48, bottom - top, "b_mid")
        cv.rect(x + w * 0.3, top, w * 0.15, bottom - top, "b_light")
    ny = top + 3 + rnd.random() * 4
    while ny < bottom - 1:
        cv.rect(x - 0.1, ny, w + 0.2, 0.55, "b_node")
        ny += 5 + rnd.random() * 2


def estacas(seed):
    rnd = random.Random(seed)
    cv = Tile()
    xs = [1.0, 4.6, 8.4, 12.0]
    rnd.shuffle(hs := [4.0, 5.5, 7.0, 6.0])
    for x, h in zip(xs, hs):
        bambu(cv, x + (rnd.random() - 0.5) * 0.6, 2.8, h + rnd.random() * 1.5, 15.0, True, rnd)
    cv.rect(0, 14.0, 16, 2.0, "soil")
    cv.rect(0, 14.0, 16, 0.5, "b_node")
    return cv.downsample()


def barricada(seed, is_top, is_bottom):
    rnd = random.Random(seed)
    cv = Tile()
    cv.rect(1, 4.5 if is_top else 0, 14, 16, "gap")
    for k in range(3):
        px = 1.2 + k * 4.6
        top = (1.6 + (k % 2) * 1.4 + rnd.random() * 0.6) if is_top else 0.0
        bambu(cv, px, 4.2, top + (2.0 if is_top else 0), 16.0, is_top, rnd)
    for ry in (4.0, 12.0) if not is_top else (6.5, 12.5):
        if is_bottom and ry > 12:
            ry = 11.5
        cv.rect(0.6, ry, 14.8, 1.4, "rope")
        cv.rect(0.6, ry + 1.0, 14.8, 0.4, "rope_d")
        for k in range(6):
            cv.rect(1.0 + k * 2.5, ry, 0.5, 1.4, "rope_d")
    if is_bottom:
        cv.rect(0, 15.0, 16, 1.0, "soil")
    return cv.downsample()


def agrietada(seed):
    """Sólo las grietas (transparente alrededor): el juego las pinta encima de la roca de la sala."""
    rnd = random.Random(seed)
    cv = Tile()
    for k in range(2):
        x, y = 3 + rnd.random() * 10, 0.0
        pts = [(x, y)]
        for _ in range(5):
            x += (rnd.random() - 0.5) * 6
            y += 3 + rnd.random() * 1.5
            pts.append((min(15.5, max(0.5, x)), y))
        for a, b in zip(pts, pts[1:]):
            cv.line((a[0] + 0.25, a[1]), (b[0] + 0.25, b[1]), 0.35, "crack_hi")
            cv.line(a, b, 0.6, "crack")
        # una rama corta
        a = pts[2]
        cv.line(a, (a[0] + (rnd.random() - 0.5) * 5, a[1] + 2.5), 0.45, "crack")
    return cv.downsample()


def porton(seed, horiz):
    rnd = random.Random(seed)
    cv = Tile()
    cv.rect(0, 0, 16, 16, "plank_gap")
    for k in range(4):
        a = 1 + k * 3.8
        sh = rnd.choice(("plank", "plank", "plank_d"))
        if horiz:
            cv.rect(0, a, 16, 3, sh); cv.rect(0, a, 16, 0.5, "plank_l")
            for _ in range(2):
                gx = rnd.random() * 13
                cv.rect(gx, a + 1.2 + rnd.random(), 2.5 + rnd.random() * 2, 0.35, "plank_d")
        else:
            cv.rect(a, 0, 3, 16, sh); cv.rect(a, 0, 0.5, 16, "plank_l")
            for _ in range(2):
                gy = rnd.random() * 13
                cv.rect(a + 1.2 + rnd.random(), gy, 0.35, 2.5 + rnd.random() * 2, "plank_d")
    for b in (3.0, 11.4):
        if horiz:
            cv.rect(b, 0, 1.6, 16, "iron"); cv.rect(b, 0, 0.45, 16, "iron_l")
        else:
            cv.rect(0, b, 16, 1.6, "iron"); cv.rect(0, b, 16, 0.45, "iron_l")
    for a, b in ((3.8, 3.8), (12.2, 3.8), (3.8, 12.2), (12.2, 12.2)):
        cv.circle((a, b), 0.6, "rivet")
    for r in ((0, 0, 16, 0.5), (0, 15.5, 16, 0.5), (0, 0, 0.5, 16), (15.5, 0, 0.5, 16)):
        cv.rect(*r, "frame")
    return cv.downsample()


SETS = {
    "estacas": lambda: [estacas(s) for s in range(3)],
    "barricada_sola": lambda: [barricada(s, True, True) for s in range(2)],
    "barricada_top": lambda: [barricada(s, True, False) for s in range(2)],
    "barricada_mid": lambda: [barricada(s, False, False) for s in range(2)],
    "barricada_bottom": lambda: [barricada(s, False, True) for s in range(2)],
    "agrietada": lambda: [agrietada(s) for s in range(3)],
    "porton_v": lambda: [porton(s, False) for s in range(2)],
    "porton_h": lambda: [porton(s, True) for s in range(2)],
}


def main():
    out = Path(sys.argv[1])
    allf = []
    for name, fn in SETS.items():
        frames = fn()
        d = out / name
        d.mkdir(parents=True, exist_ok=True)
        for old in d.glob("frame_*.png"):
            old.unlink()
        for i, f in enumerate(frames):
            f.save(d / f"frame_{i}.png")
            allf.append((name, f))
        print(f"{name}: {len(frames)} variantes")
    if "--sheet" in sys.argv:
        k = 4
        cols = 6
        rows = -(-len(allf) // cols)
        sheet = Image.new("RGBA", (cols * (TPX * k + 8), rows * (TPX * k + 8)), (120, 120, 120, 255))
        for i, (n, f) in enumerate(allf):
            tile = Image.new("RGBA", (TPX, TPX), (64, 62, 82, 255) if n == "agrietada" else (239, 230, 210, 255))
            tile.alpha_composite(f)
            sheet.paste(tile.resize((TPX * k, TPX * k), Image.NEAREST), ((i % cols) * (TPX * k + 8), (i // cols) * (TPX * k + 8)))
        sheet.save(sys.argv[sys.argv.index("--sheet") + 1])


if __name__ == "__main__":
    main()
