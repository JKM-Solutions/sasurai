"""Títere del onibi (fuego fatuo): llama en forma de gota con lenguas que se desprenden.

Mira a la derecha (avanza hacia +x), así que la punta se inclina hacia atrás. 6 frames de parpadeo
en bucle. Lienzo 40×48; el centro del cuerpo (el que usa el juego, e.x+e.w/2, e.y+e.h/2) está en (20, 30).
Bordes duros y pocos colores; el resplandor lo sigue poniendo el juego por código (softGlow).

Uso:  python3 onibi_puppet.py <salida_dir> [--sheet hoja.png]
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from ronin_puppet import P, Canvas, hx  # noqa: E402

OW, OH = 40, 48
CX, CY = 20.0, 30.0

P.update({
    "o_edge": hx("#2f8a78"),   # borde exterior de la llama
    "o_body": hx("#7fd6c2"),   # C.oni
    "o_mid": hx("#b4ecdf"),
    "o_core": hx("#e4fff7"),   # C.oniHi
    "o_eye": hx("#0d2a26"),
})


def flame(cx, cy, r, tip_len, tip_dx, wob, t, n=28):
    """Polígono de gota: semicírculo abajo y dos flancos ondulados que suben a la punta."""
    pts = []
    tip = (cx + tip_dx, cy - r - tip_len)
    # flanco derecho de la punta al ecuador
    for i in range(n // 2 + 1):
        u = i / (n // 2)
        x = cx + tip_dx * (1 - u) ** 2 + r * math.sin(u * math.pi / 2) * (1 + 0.08 * math.sin(t * 6.28 + u * 5))
        y = tip[1] + (cy - tip[1]) * (u ** 0.8)
        x += wob * math.sin(u * 7 + t * 6.28) * (1 - u)
        pts.append((x, y))
    # semicírculo inferior
    for i in range(1, n):
        a = i / n * math.pi
        pts.append((cx + r * math.cos(a), cy + r * 0.92 * math.sin(a)))
    # flanco izquierdo del ecuador a la punta
    for i in range(n // 2, -1, -1):
        u = i / (n // 2)
        x = cx + tip_dx * (1 - u) ** 2 - r * math.sin(u * math.pi / 2) * (1 + 0.08 * math.sin(t * 6.28 + u * 4 + 1))
        y = tip[1] + (cy - tip[1]) * (u ** 0.8)
        x += wob * math.sin(u * 6 + t * 6.28 + 2) * (1 - u)
        pts.append((x, y))
    return pts


def draw_onibi(t, flare=0.0):
    cv = Canvas(OW, OH)
    s = math.sin(t * 2 * math.pi)
    c = math.cos(t * 2 * math.pi)
    tip_len = 12 + 3 * s + flare
    tip_dx = -4.5 - 1.5 * c          # la punta va hacia atrás
    # lenguas sueltas que suben y se separan (en distintas fases del ciclo)
    for k, (ph, ox) in enumerate(((0.0, -6.0), (0.5, 4.0))):
        u = (t + ph) % 1.0
        lx, ly = CX + ox - u * 3.5, CY - 8 - u * 16
        size = 2.6 * (1 - u)
        if size > 0.6:
            cv.poly(flame(lx, ly, size, size * 2.2, -1.0, 0.3, t + k, n=12), "o_edge" if u > 0.55 else "o_body")
    cv.poly(flame(CX, CY, 10.5, tip_len + 2, tip_dx - 0.5, 1.4, t), "o_edge")
    cv.poly(flame(CX, CY, 9.2, tip_len, tip_dx, 1.2, t), "o_body")
    cv.poly(flame(CX - 0.3, CY + 1.2, 6.6, tip_len * 0.55, tip_dx * 0.6, 0.6, t + 0.3), "o_mid")
    # núcleo: óvalo claro abajo, donde están los ojos
    cv.poly(flame(CX - 0.2, CY + 2.4, 5.0, 2.5, 0, 0, t, n=16), "o_core")
    # ojos: dos óvalos oscuros verticales, parpadean en un frame
    blink = 0.35 if abs(t - 0.66) < 0.05 else 1.0
    for ex in (-2.4, 2.4):
        h = 1.9 * blink
        cv.poly([(CX + ex - 1.0, CY + 2.2 - h), (CX + ex + 1.0, CY + 2.2 - h), (CX + ex + 1.0, CY + 2.2 + h), (CX + ex - 1.0, CY + 2.2 + h)], "o_eye")
    return cv.downsample()


def main():
    out = Path(sys.argv[1])
    sets = {"float": [draw_onibi(i / 6) for i in range(6)]}
    for n, frames in sets.items():
        d = out / n
        d.mkdir(parents=True, exist_ok=True)
        for old in d.glob("frame_*.png"):
            old.unlink()
        for i, f in enumerate(frames):
            f.save(d / f"frame_{i}.png")
        print(f"{n}: {len(frames)} frames -> {d}")
    if "--sheet" in sys.argv:
        k = 5
        fr = sets["float"]
        bgs = [(239, 230, 210, 255), (20, 22, 30, 255)]
        sheet = Image.new("RGBA", (len(fr) * (OW * k + 6), len(bgs) * (OH * k + 6)), (120, 120, 120, 255))
        for r, bg in enumerate(bgs):
            for i, f in enumerate(fr):
                tile = Image.new("RGBA", (OW, OH), bg)
                tile.alpha_composite(f)
                sheet.paste(tile.resize((OW * k, OH * k), Image.NEAREST), (i * (OW * k + 6), r * (OH * k + 6)))
        sheet.save(sys.argv[sys.argv.index("--sheet") + 1])


if __name__ == "__main__":
    main()
