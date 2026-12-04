"""Test 1: 4 key poses del ronin para validar look antes de spritesheets completos.

Estrategia:
- Generar a 768x768 con SDXL + pixel-art-xl LoRA, denoise 1.0
- Prompt descriptivo del personaje + variante de pose por frame
- Sin IPAdapter en primera corrida (queremos ver que da el modelo "fresco")
- Postproc despues: rembg + quantize + resize a 24x32

Poses:
  1 idle        (parado, respirando, katana envainada)
  2 run_mid    (midframe correr, pierna extendida, bufanda al viento)
  3 jump_up    (aire ascendente, piernas flexionadas, hakama pliegues)
  4 slash_side (tajo lateral, katana extendida al frente, impulso)

Salida: outputs/test1-ronin-keys/<nombre>-seedXXXX-0.png
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from common import collect_output, queue_prompt, wait_history

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "art-lab" / "outputs" / "test1-ronin-keys"

# Prompt base del personaje — debe ser identico en todas las poses para consistencia
CHAR_BASE = (
    "pixel art side-view sprite of a wandering ronin samurai, dark fantasy aesthetic, "
    "hooded figure with black kimono robe, dark grey hakama pants, long flowing red scarf "
    "trailing behind, worn straw hat tilted back resting on neck, katana sheathed at left hip, "
    "weathered geta sandals, face shadowed under hood, tragic expression, "
    "Hollow Knight character style, Nine Sols aesthetic, sumi-e ink wash textures, "
    "clean pixel outlines, flat shading, limited palette: deep indigo blacks, washi cream, "
    "vermillion red accents, muted ochre, single character centered on dark background"
)

POSES: list[tuple[str, str, int]] = [
    ("idle", "standing still in idle pose breathing slow, katana sheathed, slight sway", 7001),
    ("run_mid", "mid-stride running pose, one leg extended forward one leg back pushing off, "
                "scarf billowing behind to the left, hood slightly back, dynamic motion", 7002),
    ("jump_up", "rising mid-air jump pose, both legs tucked up bent at knees, arms slightly back, "
                "scarf trailing straight down behind, upward momentum", 7003),
    ("slash_side", "action pose slashing katana horizontally forward, blade extended fully to the right, "
                   "front leg planted, back leg braced, scarf whipping right, intense strike motion", 7004),
]

NEGATIVE = (
    "3d render, realistic photography, blurry, anti-aliasing, smooth gradient, "
    "multiple characters, modern clothing, text, logo, watermark, "
    "deformed limbs, extra limbs, horror face, bright saturated colors, "
    "cheerful, chibi, anime moe"
)


def build_workflow(seed: int, pose_detail: str) -> dict:
    prompt = f"{CHAR_BASE}, {pose_detail}"
    return {
        "4": {"class_type": "CheckpointLoaderSimple",
              "inputs": {"ckpt_name": "sd_xl_base_1.0.safetensors"}},
        "10": {"class_type": "LoraLoader",
               "inputs": {"model": ["4", 0], "clip": ["4", 1],
                          "lora_name": "pixel-art-xl.safetensors",
                          "strength_model": 1.3, "strength_clip": 1.3}},
        "6": {"class_type": "CLIPTextEncode",
              "inputs": {"clip": ["10", 1], "text": prompt}},
        "7": {"class_type": "CLIPTextEncode",
              "inputs": {"clip": ["10", 1], "text": NEGATIVE}},
        "5": {"class_type": "EmptyLatentImage",
              "inputs": {"width": 768, "height": 768, "batch_size": 1}},
        "3": {"class_type": "KSampler",
              "inputs": {"model": ["10", 0], "positive": ["6", 0], "negative": ["7", 0],
                         "latent_image": ["5", 0], "seed": seed, "steps": 32, "cfg": 8.0,
                         "sampler_name": "euler_ancestral", "scheduler": "normal", "denoise": 1.0}},
        "8": {"class_type": "VAEDecode", "inputs": {"samples": ["3", 0], "vae": ["4", 2]}},
        "9": {"class_type": "SaveImage",
              "inputs": {"images": ["8", 0], "filename_prefix": f"ronin-{seed}"}},
    }


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for name, detail, seed in POSES:
        print(f"\n=== {name} (seed {seed}) ===")
        wf = build_workflow(seed, detail)
        pid = queue_prompt(wf)
        print(f"  queued {pid}")
        history = wait_history(pid)
        saved = collect_output(history, "9", OUT_DIR, f"{name}-seed{seed}")
        for p in saved:
            print(f"  -> {p}")
    print(f"\nTodo en {OUT_DIR}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
