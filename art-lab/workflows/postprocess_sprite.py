"""Convierte un PNG 768x1024 de ComfyUI en un sprite 48x64 listo para el juego.

Pipeline:
1. Recorta al bounding box del personaje (umbral de luminancia vs fondo gris oscuro)
2. Hace fondo transparente (los pixeles del gris de fondo ± tolerancia pasan a alfa 0)
3. Escala a 48 de ancho (manteniendo aspect ratio) con nearest neighbor
4. Pad/center a canvas 48x64 (ancho fijo, alto suficiente para hat + scarf)
5. Quantiza a 32 colores con la paleta del juego como seed

Uso:
    python postprocess_sprite.py entrada.png salida.png
    python postprocess_sprite.py --dir outputs/test4-ronin-sideprofile
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

from PIL import Image

SPRITE_W, SPRITE_H = 48, 64
BG_TARGET = (46, 50, 62)       # gris azulado tipico del fondo SDXL
BG_TOLERANCE = 28              # 0-255 en cada canal
PAD_BELOW_FEET = 2             # pixeles de aire bajo los pies


def luminance(r: int, g: int, b: int) -> int:
    return (r * 299 + g * 587 + b * 114) // 1000


def is_bg(pixel: tuple[int, ...]) -> bool:
    r, g, b = pixel[0], pixel[1], pixel[2]
    return (abs(r - BG_TARGET[0]) < BG_TOLERANCE and
            abs(g - BG_TARGET[1]) < BG_TOLERANCE and
            abs(b - BG_TARGET[2]) < BG_TOLERANCE)


def crop_character(img: Image.Image) -> Image.Image:
    """Recorta al bounding box donde hay pixeles que no son fondo."""
    rgba = img.convert("RGBA")
    px = rgba.load()
    w, h = rgba.size
    min_x, min_y, max_x, max_y = w, h, 0, 0
    for y in range(h):
        for x in range(w):
            if not is_bg(px[x, y]):
                if x < min_x: min_x = x
                if y < min_y: min_y = y
                if x > max_x: max_x = x
                if y > max_y: max_y = y
    if min_x >= max_x or min_y >= max_y:
        return rgba
    # margen pequeno para no cortar el hat
    pad = 4
    min_x = max(0, min_x - pad); min_y = max(0, min_y - pad)
    max_x = min(w, max_x + pad); max_y = min(h, max_y + pad)
    return rgba.crop((min_x, min_y, max_x, max_y))


def make_bg_transparent(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    px = rgba.load()
    w, h = rgba.size
    for y in range(h):
        for x in range(w):
            if is_bg(px[x, y]):
                px[x, y] = (0, 0, 0, 0)
    return rgba


def scale_to_sprite(img: Image.Image) -> Image.Image:
    """Escala al ancho objetivo preservando aspect ratio y centra en canvas SPRITE_WxSPRITE_H."""
    w, h = img.size
    scale = SPRITE_W / w
    new_w = SPRITE_W
    new_h = max(1, int(round(h * scale)))
    # si pasa de SPRITE_H, escala por altura
    if new_h > SPRITE_H - PAD_BELOW_FEET:
        scale = (SPRITE_H - PAD_BELOW_FEET) / h
        new_h = SPRITE_H - PAD_BELOW_FEET
        new_w = max(1, int(round(w * scale)))
    scaled = img.resize((new_w, new_h), Image.NEAREST)
    canvas = Image.new("RGBA", (SPRITE_W, SPRITE_H), (0, 0, 0, 0))
    ox = (SPRITE_W - new_w) // 2
    oy = SPRITE_H - new_h - PAD_BELOW_FEET
    canvas.paste(scaled, (ox, oy), scaled)
    return canvas


def quantize_palette(img: Image.Image, colors: int = 32) -> Image.Image:
    """Quantiza preservando el alpha channel."""
    rgba = img.convert("RGBA")
    # separa alpha, quantiza RGB
    r, g, b, a = rgba.split()
    rgb = Image.merge("RGB", (r, g, b))
    q = rgb.quantize(colors=colors, method=Image.Quantize.MEDIANCUT).convert("RGB")
    out = Image.merge("RGBA", (*q.split(), a))
    return out


def process(src: Path, dst: Path, quant: int = 32) -> Path:
    img = Image.open(src)
    cropped = crop_character(img)
    transparent = make_bg_transparent(cropped)
    sized = scale_to_sprite(transparent)
    final = quantize_palette(sized, colors=quant) if quant > 0 else sized
    dst.parent.mkdir(parents=True, exist_ok=True)
    final.save(dst)
    return dst


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("src", nargs="?", type=Path)
    ap.add_argument("dst", nargs="?", type=Path)
    ap.add_argument("--dir", type=Path, help="procesa todos los *-0.png del directorio")
    ap.add_argument("--quant", type=int, default=32)
    args = ap.parse_args()

    if args.dir:
        out_dir = args.dir / "sprites"
        count = 0
        for src in sorted(args.dir.glob("*-seed*-0.png")):
            # extrae el nombre: "idle-seed10001-0.png" -> "idle.png"
            name = src.name.split("-seed")[0]
            dst = out_dir / f"{name}.png"
            process(src, dst, args.quant)
            print(f"  {src.name} -> {dst}")
            count += 1
        print(f"{count} sprites en {out_dir}")
        return 0

    if not args.src or not args.dst:
        ap.print_help()
        return 1
    process(args.src, args.dst, args.quant)
    print(f"-> {args.dst}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
