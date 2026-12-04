"""Test 6: V6 abandona IPAdapter. Usa img2img (VAEEncode + denoise parcial) con el
sprite V4 idle como latente inicial, y OpenPose solo como ControlNet.

Rationale: SDXL+LoRA+IPAdapter tenían un prior demasiado fuerte hacia "retrato
de personaje parado" (V3, V4, V5 todos tirando a stance estática aunque el stick
figure pidiera acción). En img2img la identidad viene del latente inicial (no hay
que "dibujarla" desde cero), y la pose puede moverse con ControlNet sin pelearle
a un conditioning de identidad.

Diferencias con test5:
- NO IPAdapter (quitamos nodos 30/31/32/33)
- Load V4 idle 48x64 (o versión HD 768x1024) como init image
- VAEEncode → KSampler con denoise 0.70 (preserva silueta/color base, deja cambiar pose)
- ControlNet strength 0.95 sigue fuerte
- Seeds 12001-12004 (idle no se regenera, usa el V4 directo)
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from common import collect_output, queue_prompt, upload_image, wait_history
from test2_ronin_posed import draw_openpose
from test5_ronin_action import (
    CHAR_BASE, NEGATIVE,
    pose_run_wide, pose_jump_high, pose_slash_full,
)

ROOT = Path(__file__).resolve().parents[2]
V4_DIR = ROOT / "art-lab" / "outputs" / "test4-ronin-sideprofile"
OUT_DIR = ROOT / "art-lab" / "outputs" / "test6-ronin-img2img"
INIT_IMAGE = V4_DIR / "idle-seed10001-0.png"    # 768x1024, V4 idle (identidad bloqueada)

POSES_V6 = [
    ("run_mid",    pose_run_wide,    12002,
     ", mid-stride running, legs spread wide, one leg forward one back, dynamic action pose"),
    ("jump_up",    pose_jump_high,   12003,
     ", mid-jump in the air, knees tucked up to chest, arms raised, airborne"),
    ("slash_side", pose_slash_full,  12004,
     ", swinging katana forward, sword extended far in front, striking pose, action pose, lunge"),
]


def build_workflow(seed: int, pose_filename: str, init_filename: str, extra_prompt: str,
                   denoise: float = 0.70) -> dict:
    return {
        "4": {"class_type": "CheckpointLoaderSimple",
              "inputs": {"ckpt_name": "sd_xl_base_1.0.safetensors"}},
        "10": {"class_type": "LoraLoader",
               "inputs": {"model": ["4", 0], "clip": ["4", 1],
                          "lora_name": "pixel-art-xl.safetensors",
                          "strength_model": 1.3, "strength_clip": 1.3}},
        # Init image → VAEEncode → latente
        "40": {"class_type": "LoadImage", "inputs": {"image": init_filename}},
        "41": {"class_type": "VAEEncode",
               "inputs": {"pixels": ["40", 0], "vae": ["4", 2]}},
        # Pose + ControlNet
        "20": {"class_type": "LoadImage", "inputs": {"image": pose_filename}},
        "21": {"class_type": "ControlNetLoader",
               "inputs": {"control_net_name": "openpose-sdxl/diffusion_pytorch_model.safetensors"}},
        "6": {"class_type": "CLIPTextEncode",
              "inputs": {"clip": ["10", 1], "text": CHAR_BASE + extra_prompt}},
        "7": {"class_type": "CLIPTextEncode",
              "inputs": {"clip": ["10", 1], "text": NEGATIVE}},
        "22": {"class_type": "ControlNetApplyAdvanced",
               "inputs": {"positive": ["6", 0], "negative": ["7", 0],
                          "control_net": ["21", 0], "image": ["20", 0],
                          "strength": 0.95, "start_percent": 0.0, "end_percent": 0.95}},
        # KSampler con latente inicial (NO EmptyLatentImage)
        "3": {"class_type": "KSampler",
              "inputs": {"model": ["10", 0], "positive": ["22", 0], "negative": ["22", 1],
                         "latent_image": ["41", 0], "seed": seed, "steps": 32, "cfg": 8.0,
                         "sampler_name": "euler_ancestral", "scheduler": "normal",
                         "denoise": denoise}},
        "8": {"class_type": "VAEDecode", "inputs": {"samples": ["3", 0], "vae": ["4", 2]}},
        "9": {"class_type": "SaveImage",
              "inputs": {"images": ["8", 0], "filename_prefix": f"ronin-img2img-{seed}"}},
    }


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    if not INIT_IMAGE.exists():
        print(f"Falta init image: {INIT_IMAGE}")
        return 1
    print(f"Subiendo init: {INIT_IMAGE.name}")
    init_filename = upload_image(INIT_IMAGE)
    print(f"  init: {init_filename}")
    for name, pose_fn, seed, extra in POSES_V6:
        print(f"\n=== {name} (seed {seed}) ===")
        pose_bytes = draw_openpose(pose_fn())
        pose_path = OUT_DIR / f"pose-{name}.png"
        pose_path.write_bytes(pose_bytes)
        pose_filename = upload_image(pose_path)
        print(f"  pose: {pose_filename}")
        wf = build_workflow(seed, pose_filename, init_filename, extra)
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
