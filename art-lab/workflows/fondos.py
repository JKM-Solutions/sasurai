"""Fondos de Sasurai con SDXL (ComfyUI del .22 por el túnel 8188).

Por zona salen dos capas en escala de grises, pintadas como tinta sumi-e:
  far  — el paisaje lejano con cielo (opaco); el juego lo colorea con un mapa de degradé de la paleta TH.
  mid  — siluetas más cercanas sobre papel blanco; el blanco se vuelve transparente.
Postproceso: escala de grises, se hace repetible a lo ancho (fundido de bordes) y se baja a ALTO px de alto.
Salida: fondos/<tema>-<capa>.png (L para far, LA para mid) + art-lab/outputs/fondos/ con las crudas.

La placa es compartida (el GOS y el mentat tienen modelos ahí): antes de cada imagen exige VRAM libre
y al terminar descarga el modelo con /free.
Uso: python3 fondos.py [tema[:capa]...] [--semillas N]
"""
from __future__ import annotations

import io
import zlib
import json
import sys
import time
import urllib.request
from pathlib import Path

from PIL import Image, ImageFilter, ImageOps

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import SERVER, fetch_image, queue_prompt, wait_history  # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
CRUDAS = RAIZ / "art-lab" / "outputs" / "fondos"
SALIDA = RAIZ / "fondos"
VRAM_MIN = 2200          # MiB libres: ComfyUI carga SDXL por partes si no entra entero; nunca desaloja al GOS ni al mentat
ALTO = 400               # alto final de cada capa (px)
ANCHO_GEN, ALTO_GEN = 1536, 640

ESTILO = ("traditional japanese sumi-e ink wash painting, monochrome black ink on rice paper, "
          "soft gradients of grey wash, expressive brush strokes, wide panoramic landscape, side view, flat horizon, ")
NEG = ("color, colorful, people, person, text, signature, red seal stamp, calligraphy, watermark, frame, border, photo, 3d render, "
       "blurry, lowres, vignette, perspective from above, foreground branches, framing trees")
FAR_EXTRA = ("only distant scenery, nothing in the foreground, no trees or branches at the edges, "
             "lower third dissolves into soft mist, ")
MID_EXTRA = ("isolated dark ink silhouettes in the lower half, pure white empty paper background above, "
             "high contrast, no sky wash, ")

ZONAS = {
    "aldea": dict(
        far="night, burning village far away, smoke columns rising, low rolling hills, full moon in hazy sky",
        mid="silhouettes of thatched farmhouses, broken fences, pine trees, a wooden watchtower"),
    "bambu": dict(
        estilo="traditional japanese sumi-e ink painting on rice paper, monochrome, ",
        far="dense bamboo forest seen from inside, many tall straight bamboo stalks with joints and leaves fading into thick fog, layers of bamboo at different distances, no mountains",
        mid="tall bamboo stalks and leaves, dense bamboo grove edge"),
    "cueva": dict(
        estilo="sumi-e black ink wash painting, monochrome, ",
        far="underground cave interior seen from inside, dark rock ceiling with hanging stalactites at the top, rock pillars and stalagmites, deep darkness, faint light far away, no sky, no mountains",
        mid="rock columns, stalagmites and hanging stalactites silhouettes"),
    "castillo": dict(
        far="japanese castle on a hill at night, castle walls and towers in the distance, clouds",
        mid="castle stone walls, pagoda rooftops, pine trees, banners"),
    "templo": dict(
        far="mountain temple among clouds, distant pagoda, steep peaks, mist",
        mid="temple gates, stone lanterns, old cedar trees"),
    "arrozal": dict(
        far="terraced rice fields under rain, distant farmhouses, low mountains, cloudy sky",
        mid="rice stalks, scarecrow, small irrigation channels, willow trees"),
    "ciudad": dict(
        far="edo period town rooftops at night, distant castle keep, lanterns glow, hazy sky",
        mid="silhouettes of wooden townhouses, tiled roofs, hanging lanterns, shop banners"),
    "dojo": dict(
        far="mountain dojo courtyard, distant pine covered hills, calm sky",
        mid="dojo building roof, wooden training posts, pine trees"),
    "minas": dict(
        estilo="sumi-e black ink wash painting, monochrome, ",
        far="inside an old underground mine, wooden support beams and scaffolding, rock walls and ceiling, ladders, rope pulleys, darkness, no sky, no mountains",
        mid="wooden mine supports, beams, rope pulleys, mine carts silhouettes"),
    "nieve": dict(
        far="snowy mountain pass, jagged snow peaks, blizzard, pale sky",
        mid="snow covered pine trees, rocks with snow, frozen shrine"),
    "sumergida": dict(
        estilo="sumi-e ink wash painting, monochrome, ",
        far="underwater view of a drowned japanese village on the lake bottom, sunken roofs and broken houses, light rays coming down from the water surface above, seaweed, bubbles, no sky, no mountains",
        mid="submerged ruined houses, seaweed, sunken boats silhouettes"),
    "tinta": dict(
        estilo="abstract sumi-e ink art, monochrome, ",
        far="surreal void made of spilled black ink, huge swirling ink clouds and splashes, ink dripping upward, floating broken torii gate fragments, dreamlike, no mountains, no landscape",
        mid="ink splashes, dripping brush strokes, broken torii fragments floating"),
    "torii": dict(
        far="mountain path with endless torii gates fading into fog, sacred mountain, moon",
        mid="row of torii gates, stone fox statues, stone lanterns"),
}


def vram_libre() -> int:
    with urllib.request.urlopen(f"http://{SERVER}/system_stats", timeout=10) as r:
        d = json.load(r)["devices"][0]
    return int((d["vram_free"] + d.get("torch_vram_free", 0)) // 2**20)   # lo que ComfyUI ya tiene reservado también cuenta


def liberar():
    req = urllib.request.Request(f"http://{SERVER}/free", data=json.dumps({"unload_models": True, "free_memory": True}).encode(),
                                 headers={"Content-Type": "application/json"})
    urllib.request.urlopen(req, timeout=20).read()


def flujo(prompt: str, semilla: int) -> dict:
    return {
        "1": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": "sd_xl_base_1.0.safetensors"}},
        "2": {"class_type": "CLIPTextEncode", "inputs": {"text": prompt, "clip": ["1", 1]}},
        "3": {"class_type": "CLIPTextEncode", "inputs": {"text": NEG, "clip": ["1", 1]}},
        "4": {"class_type": "EmptyLatentImage", "inputs": {"width": ANCHO_GEN, "height": ALTO_GEN, "batch_size": 1}},
        "5": {"class_type": "KSampler", "inputs": {"model": ["1", 0], "positive": ["2", 0], "negative": ["3", 0], "latent_image": ["4", 0],
                                                    "seed": semilla, "steps": 28, "cfg": 6.5, "sampler_name": "dpmpp_2m", "scheduler": "karras", "denoise": 1.0}},
        "6": {"class_type": "VAEDecode", "inputs": {"samples": ["5", 0], "vae": ["1", 2]}},
        "7": {"class_type": "SaveImage", "inputs": {"images": ["6", 0], "filename_prefix": "sasurai_fondo"}},
    }


def generar(prompt: str, semilla: int) -> Image.Image:
    espera = 0
    while vram_libre() < VRAM_MIN:
        if espera == 0:
            print(f"  esperando VRAM libre (hay {vram_libre()} MiB, hacen falta {VRAM_MIN})…", flush=True)
        espera += 1; time.sleep(30)
        if espera > 120:
            raise SystemExit("la placa sigue ocupada después de una hora; corto")
    pid = queue_prompt(flujo(prompt, semilla))
    h = wait_history(pid, 600)
    img = h["outputs"]["7"]["images"][0]
    return Image.open(io.BytesIO(fetch_image(img["filename"], img.get("subfolder", ""), img["type"]))).convert("RGB")


def repetible(im: Image.Image, solape: int) -> Image.Image:
    """Ancho - solape: los últimos `solape` px se funden con los primeros para que el borde derecho empalme con el izquierdo."""
    w, h = im.size; n = w - solape
    out = im.crop((0, 0, n, h))
    for x in range(solape):
        t = x / solape
        a = im.crop((n + x, 0, n + x + 1, h)); b = im.crop((x, 0, x + 1, h))
        out.paste(Image.blend(a, b, t), (x, 0))
    return out


def post(im: Image.Image, capa: str) -> Image.Image:
    g = ImageOps.autocontrast(im.convert("L"), cutoff=1)
    g = repetible(g, 160)
    g = g.resize((round(g.width * ALTO / g.height), ALTO), Image.LANCZOS)
    if capa == "far":
        return g
    # mid: el papel claro se vuelve transparente; la tinta queda con su valor
    alfa = g.point(lambda v: 0 if v > 165 else 255 if v < 85 else int((165 - v) / 80 * 255))   # sólo la tinta fuerte
    alfa = alfa.filter(ImageFilter.GaussianBlur(.6))
    la = Image.merge("LA", (g, alfa))
    return la


def repost(args):
    """--post tema:capa:semilla …  rehace el postproceso de una cruda y la deja como la capa del juego."""
    for a in args:
        tema, capa, s = a.split(":")
        fin = post(Image.open(CRUDAS / f"{tema}-{capa}-{s}.png").convert("RGB"), capa)
        fin.save(SALIDA / f"{tema}-{capa}.png", optimize=True); print(a, "→", f"{tema}-{capa}.png", fin.size)


def main(args):
    if args and args[0] == "--post":
        return repost(args[1:])
    sem = 1
    if "--semillas" in args:
        i = args.index("--semillas"); sem = int(args[i + 1]); args = args[:i] + args[i + 2:]
    pedidos = []
    for a in args or list(ZONAS):
        tema, _, capa = a.partition(":")
        for c in ([capa] if capa else ["far", "mid"]):
            pedidos.append((tema, c))
    CRUDAS.mkdir(parents=True, exist_ok=True); SALIDA.mkdir(parents=True, exist_ok=True)
    try:
        for tema, capa in pedidos:
            z = ZONAS[tema]
            prompt = z.get("estilo", ESTILO) + (MID_EXTRA if capa == "mid" else ("" if "estilo" in z else FAR_EXTRA)) + z[capa]
            for s in range(sem):
                semilla = 1000 + s * 7919 + zlib.crc32((tema + capa).encode()) % 1000
                t0 = time.time()
                im = generar(prompt, semilla)
                cruda = CRUDAS / f"{tema}-{capa}-{s}.png"; im.save(cruda)
                fin = post(im, capa)
                destino = SALIDA / (f"{tema}-{capa}.png" if s == 0 else f"{tema}-{capa}-{s}.png")
                fin.save(destino, optimize=True)
                print(f"{tema}:{capa} semilla {semilla} → {destino.name} {fin.size} ({time.time() - t0:.0f} s)", flush=True)
    finally:
        liberar()
        print("modelo descargado; VRAM libre", vram_libre(), "MiB")


if __name__ == "__main__":
    main(sys.argv[1:])
