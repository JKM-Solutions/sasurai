"""Títere de los objetos: tōrō (linterna de piedra), palanca, pergaminos y fragmento de máscara.

Las formas se dibujan en UNIDADES DEL MUNDO (las mismas que usa el código del juego) y el lienzo
las escala a 1/0.375 px por unidad, igual que el PJ. Los efectos (resplandor, columna de luz, aro,
balanceo y giro) los sigue poniendo el juego por código: acá va sólo el objeto sólido.

Salida (src/sprites/<objeto>/<estado>/frame_N.png):
  toro/apagada, toro/encendida (3 frames de llama)     lienzo 40×64, base en (20, 63)
  palanca/base, palanca/mango_off, palanca/mango_on    base 24×24 con pie en (12, 22);
                                                       mango 12×36 con pivote en (6, 32)
  pergamino/D, pergamino/H, pergamino/R, mascara/M     lienzo 40×48, centro en (20, 24)

Uso:  python3 objetos_puppet.py <salida_dir> [--sheet hoja.png]
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

from PIL import Image, ImageFont

sys.path.insert(0, str(Path(__file__).parent))
from ronin_puppet import P, SS, Canvas, hx  # noqa: E402

PX = 0.375          # unidades del mundo por px (igual que el PJ)
K = 1 / PX

P.update({
    "st": hx("#6a697e"), "sd": hx("#45445a"), "sl": hx("#9a99ae"), "sdd": hx("#2e2d3e"),
    "moss": hx("#4f6a3a"),
    "win_off": hx("#15141f"), "win_a": hx("#ffd27a"), "win_b": hx("#fff1c4"), "win_c": hx("#e08a3a"),
    "wood": hx("#3a2a1c"), "wood_d": hx("#2a1d14"), "wood_l": hx("#6a4a2c"), "wood_h": hx("#8e6a42"),
    "knob_off": hx("#c8382a"), "knob_off_h": hx("#ef6a4a"), "knob_on": hx("#8a8070"), "knob_on_h": hx("#aaa290"),
    "rod": hx("#3a2418"), "rod_h": hx("#5e3c26"), "paper": hx("#efe4c8"), "paper_d": hx("#d6c7a2"),
    "kin": hx("#d8a445"), "ink": hx("#16182b"), "shu": hx("#c8382a"),
    "mask": hx("#f2ead8"), "mask_d": hx("#cfc4ae"), "mask_e": hx("#8c8270"),
})

FONT = None
for idx in range(10):
    try:
        f = ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc", 10, index=idx)
    except OSError:
        break
    if "JP" in f.getname()[0]:
        FONT = idx
        break


FONT_SANS = 0
for idx in range(10):
    try:
        if "JP" in ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", 10, index=idx).getname()[0]:
            FONT_SANS = idx
            break
    except OSError:
        break


class Obj(Canvas):
    """Lienzo que recibe coordenadas del mundo relativas a un origen (ox, oy) en px."""

    def __init__(self, w, h, ox, oy):
        super().__init__(w, h)
        self.k, self.o = K, (ox, oy)
        self.ox, self.oy = ox, oy

    def w2(self, x, y):
        return (self.ox + x, self.oy + y)   # el tf de Canvas escala alrededor de o

    def rect(self, x, y, w, h, col):
        self.poly([self.w2(x, y), self.w2(x + w, y), self.w2(x + w, y + h), self.w2(x, y + h)], col)

    def wpoly(self, pts, col):
        self.poly([self.w2(x, y) for x, y in pts], col)

    def wcircle(self, x, y, r, col):
        self.circle(self.w2(x, y), r, col)

    def wellipse(self, x, y, rx, ry, rot, col, n=20):
        pts = []
        for i in range(n):
            a = i / n * 2 * math.pi
            px, py = rx * math.cos(a), ry * math.sin(a)
            pts.append((x + px * math.cos(rot) - py * math.sin(rot), y + px * math.sin(rot) + py * math.cos(rot)))
        self.wpoly(pts, col)

    def kanji(self, ch, x, y, size, col):
        font = ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc", int(size * self.k * SS), index=FONT or 0)
        cx, cy = self.tf(*self.w2(x, y))
        self.d.text((cx, cy), ch, font=font, fill=P[col], anchor="mm")


def bezier(p0, p1, p2, p3, n=10):
    out = []
    for i in range(n + 1):
        t = i / n
        a, b, c, d = (1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3
        out.append((a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]))
    return out


# ---------- tōrō ----------
def toro(lit, flick=0):
    cv = Obj(40, 64, 20, 63)
    # basamento con musgo
    cv.rect(-5.5, -2, 11, 2, "sd"); cv.rect(-5.5, -2, 11, 0.6, "st"); cv.rect(-5.5, -0.7, 3.2, 0.7, "moss")
    cv.rect(-4.2, -3.2, 8.4, 1.4, "st"); cv.rect(-4.2, -3.2, 8.4, 0.5, "sl")
    # fuste con luz a la izquierda y sombra a la derecha
    cv.rect(-1.7, -10, 3.4, 7, "st"); cv.rect(-1.7, -10, 0.8, 7, "sl"); cv.rect(0.9, -10, 0.8, 7, "sd")
    # plataforma
    cv.rect(-4.4, -11.6, 8.8, 1.7, "sd"); cv.rect(-4.4, -11.6, 8.8, 0.5, "st")
    # cámara de la luz
    cv.rect(-3.4, -16.6, 6.8, 5.1, "st"); cv.rect(-3.4, -16.6, 0.8, 5.1, "sl"); cv.rect(2.6, -16.6, 0.8, 5.1, "sd")
    if lit:
        a = ("win_a", "win_b", "win_a")[flick]
        cv.rect(-1.9, -15.5, 3.8, 3, "win_c")
        cv.rect(-1.5, -15.2 + 0.2 * flick, 3.0, 2.5 - 0.2 * flick, a)
        cv.rect(-0.6, -14.4 + 0.3 * (flick == 1), 1.2, 1.4, "win_b")
    else:
        cv.rect(-1.9, -15.5, 3.8, 3, "win_off")
    # techo curvo con cara inferior en sombra
    roof = [(-6.4, -16.4)] + bezier((-6.4, -16.4), (-4.2, -17.2), (-3.6, -18.6), (-3.2, -19.6), 6)[1:] + \
           [(3.2, -19.6)] + bezier((3.2, -19.6), (3.6, -18.6), (4.2, -17.2), (6.4, -16.4), 6)[1:]
    cv.wpoly(roof, "sl")
    cv.wpoly([(-6.4, -16.4), (6.4, -16.4), (4.6, -16.0), (-4.6, -16.0)], "sdd")
    cv.wpoly([(-3.2, -19.6), (3.2, -19.6), (2.6, -18.9), (-2.6, -18.9)], "st")
    # remate
    cv.rect(-1.1, -21.2, 2.2, 1.7, "st"); cv.wcircle(0, -21.8, 1.1, "sl")
    return cv.downsample()


# ---------- palanca ----------
def palanca_base():
    cv = Obj(24, 24, 12, 22)
    cv.rect(-4, -3, 8, 3, "wood"); cv.rect(-4, -3, 8, 0.6, "wood_l"); cv.rect(-4, -0.6, 8, 0.6, "wood_d")
    cv.rect(-2.5, -6, 5, 3.5, "wood_d"); cv.rect(-2.5, -6, 5, 0.5, "wood")
    cv.wcircle(0, -5, 0.8, "kin")   # perno del pivote
    return cv.downsample()


def palanca_mango(on):
    cv = Obj(12, 36, 6, 32)   # pivote en (6, 32); el mango apunta hacia arriba
    cv.rect(-0.65, -10, 1.3, 10, "wood_l"); cv.rect(-0.65, -10, 0.45, 10, "wood_h")
    k, kh = ("knob_on", "knob_on_h") if on else ("knob_off", "knob_off_h")
    cv.wcircle(0, -10.5, 1.6, k); cv.wcircle(-0.5, -11.0, 0.6, kh)
    return cv.downsample()


# ---------- pergaminos ----------
def pergamino(ch, col):
    cv = Obj(40, 48, 20, 24)
    cv.rect(-5, -6.2, 10, 12.4, "paper")
    cv.rect(3.8, -6.2, 1.2, 12.4, "paper_d")
    cv.rect(-5, 4.8, 10, 1.4, "paper_d")
    for y in (-8, 6):
        cv.rect(-6.5, y, 13, 2, "rod"); cv.rect(-6.5, y, 13, 0.6, "rod_h")
        cv.wcircle(-6.7, y + 1, 0.9, "kin"); cv.wcircle(6.7, y + 1, 0.9, "kin")
    img = cv.downsample()
    return kanji_sobre(img, ch, col, cx=20 - 0.4, cy=24 + 0.3, alto=15, cobertura=0.3)


def kanji_sobre(img, ch, col, cx, cy, alto, cobertura=0.35):
    """Kanji en px reales: se dibuja a 4× y se reduce por cobertura, así no se pierden trazos finos."""
    q = 4
    # gótica de trazo parejo: en la mincho los horizontales quedan por debajo de 1 px y desaparecen
    font = ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", alto * q, index=FONT_SANS)
    m = Image.new("L", (img.width * q, img.height * q), 0)
    from PIL import ImageDraw
    ImageDraw.Draw(m).text((cx * q, cy * q), ch, font=font, fill=255, anchor="mm")
    m = m.resize(img.size, Image.BOX)
    out = img.copy()
    px, mp = out.load(), m.load()
    for y in range(img.height):
        for x in range(img.width):
            if mp[x, y] >= 255 * cobertura and px[x, y][3]:
                px[x, y] = P[col]
    return out


def mascara():
    cv = Obj(40, 48, 20, 24)
    edge = bezier((0, 8), (-6.5, 4), (-7, -5), (0, -7.5), 14)
    broken = [(1.2, -4), (-0.6, -1), (1.6, 2), (0, 8)]
    cv.wpoly(edge + broken, "mask")
    # sombra interna del lado izquierdo (volumen, no contorno)
    inner = bezier((-0.5, 7), (-5.4, 3.6), (-5.9, -4.2), (-0.5, -6.6), 12)
    cv.wpoly(edge[:] + inner[::-1], "mask_d")
    cv.wellipse(-2.6, -0.6, 1.5, 2.2, 0.35, "ink")
    # grieta del borde roto
    cv.wpoly([(1.2, -4), (-0.6, -1), (1.6, 2), (1.0, 2.2), (-1.2, -1), (0.6, -4)], "mask_e")
    return cv.downsample()


SETS = {
    ("toro", "apagada"): lambda: [toro(False)],
    ("toro", "encendida"): lambda: [toro(True, i) for i in range(3)],
    ("palanca", "base"): lambda: [palanca_base()],
    ("palanca", "mango_off"): lambda: [palanca_mango(False)],
    ("palanca", "mango_on"): lambda: [palanca_mango(True)],
    ("pergamino", "D"): lambda: [pergamino("鶴", "ink")],
    ("pergamino", "H"): lambda: [pergamino("居", "shu")],
    ("pergamino", "R"): lambda: [pergamino("刀", "kin")],
    ("mascara", "M"): lambda: [mascara()],
}


def main():
    out = Path(sys.argv[1])
    allf = []
    for (obj, st), fn in SETS.items():
        frames = fn()
        d = out / obj / st
        d.mkdir(parents=True, exist_ok=True)
        for old in d.glob("frame_*.png"):
            old.unlink()
        for i, f in enumerate(frames):
            f.save(d / f"frame_{i}.png")
            allf.append(f)
        print(f"{obj}/{st}: {len(frames)} frames")
    if "--sheet" in sys.argv:
        k = 5
        x = 0
        sheet = Image.new("RGBA", (sum(f.width * k + 8 for f in allf), 64 * k), (239, 230, 210, 255))
        for f in allf:
            sheet.alpha_composite(f.resize((f.width * k, f.height * k), Image.NEAREST), (x, 64 * k - f.height * k))
            x += f.width * k + 8
        sheet.save(sys.argv[sys.argv.index("--sheet") + 1])


if __name__ == "__main__":
    main()
