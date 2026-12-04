"""Test 4: V4 reequilibra IPAdapter vs ControlNet para recuperar side profile.

Diferencias con test3:
- IPAdapter weight 0.55 (era 0.75), weight_type 'linear' (era 'style transfer'),
  end_at 0.55 (solo primera mitad del denoising, para no pisar el pose en la fase final)
- ControlNet strength 0.95 (era 0.75), end_percent 0.95 (era 0.85) para dominar la pose
- Prompt refuerza 'STRICT SIDE PROFILE, profile view, facing right' en mayúsculas
- Negative suma 'front view, three-quarter view, facing camera, facing viewer'
- CFG 8.5 (era 8.0), más agresivo con el prompt
- Seeds 10001-10004
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from common import collect_output, queue_prompt, upload_image, wait_history
from test2_ronin_posed import draw_openpose, pose_idle, pose_jump_up, pose_run_mid, pose_slash_side

ROOT = Path(__file__).resolve().parents[2]
V2_DIR = ROOT / "art-lab" / "outputs" / "test2-ronin-posed"
OUT_DIR = ROOT / "art-lab" / "outputs" / "test4-ronin-sideprofile"
REF_IMAGE = V2_DIR / "slash_side-seed8004-0.png"

CHAR_BASE = (
    "pixel art sprite of a wandering ronin samurai, STRICT SIDE PROFILE VIEW, "
    "profile view, facing right, head and body in profile, "
    "single standalone character, full body visible head to feet, "
    "straw sedge hat (sugegasa), black kimono with red accents, red sash, dark hakama, "
    "katana at hip, sumi-e ink wash style, dark fantasy, Hollow Knight character aesthetic, "
    "Nine Sols aesthetic, limited palette deep indigo black and vermillion red and washi cream, "
    "clean pixel outlines, flat shading, single pose, dark grey background, no items, "
    "no character sheet, no multiple views, no text, isolated character"
)

NEGATIVE = (
    "front view, three-quarter view, facing camera, facing viewer, frontal pose, "
    "looking at camera, two arms visible symmetrical, body turned toward camera, "
    "character sheet, multiple poses, multiple views, item sheet, text, items, objects, "
    "weapons as separate items, 3d render, realistic photography, blurry, anti-aliasing, "
    "smooth gradient, deformed limbs, extra limbs, background scenery, grid layout, "
    "concept art, reference sheet, red robe, long red flowing dress, bald head, no hat"
)

POSES_V4 = [
    ("idle",       pose_idle,       10001),
    ("run_mid",    pose_run_mid,    10002),
    ("jump_up",    pose_jump_up,    10003),
    ("slash_side", pose_slash_side, 10004),
]


def build_workflow(seed: int, pose_filename: str, ref_filename: str) -> dict:
    return {
        "4": {"class_type": "CheckpointLoaderSimple",
              "inputs": {"ckpt_name": "sd_xl_base_1.0.safetensors"}},
        "10": {"class_type": "LoraLoader",
               "inputs": {"model": ["4", 0], "clip": ["4", 1],
                          "lora_name": "pixel-art-xl.safetensors",
                          "strength_model": 1.3, "strength_clip": 1.3}},
        "30": {"class_type": "IPAdapterModelLoader",
               "inputs": {"ipadapter_file": "ip-adapter_sdxl_vit-h.safetensors"}},
        "31": {"class_type": "CLIPVisionLoader",
               "inputs": {"clip_name": "CLIP-ViT-H-14-laion2B-s32B-b79K.safetensors"}},
        "32": {"class_type": "LoadImage", "inputs": {"image": ref_filename}},
        "33": {"class_type": "IPAdapterAdvanced",
               "inputs": {"model": ["10", 0], "ipadapter": ["30", 0], "image": ["32", 0],
                          "clip_vision": ["31", 0], "weight": 0.55,
                          "weight_type": "linear", "combine_embeds": "concat",
                          "start_at": 0.0, "end_at": 0.55, "embeds_scaling": "V only"}},
        "20": {"class_type": "LoadImage", "inputs": {"image": pose_filename}},
        "21": {"class_type": "ControlNetLoader",
               "inputs": {"control_net_name": "openpose-sdxl/diffusion_pytorch_model.safetensors"}},
        "6": {"class_type": "CLIPTextEncode",
              "inputs": {"clip": ["10", 1], "text": CHAR_BASE}},
        "7": {"class_type": "CLIPTextEncode",
              "inputs": {"clip": ["10", 1], "text": NEGATIVE}},
        "22": {"class_type": "ControlNetApplyAdvanced",
               "inputs": {"positive": ["6", 0], "negative": ["7", 0],
                          "control_net": ["21", 0], "image": ["20", 0],
                          "strength": 0.95, "start_percent": 0.0, "end_percent": 0.95}},
        "5": {"class_type": "EmptyLatentImage",
              "inputs": {"width": 768, "height": 1024, "batch_size": 1}},
        "3": {"class_type": "KSampler",
              "inputs": {"model": ["33", 0], "positive": ["22", 0], "negative": ["22", 1],
                         "latent_image": ["5", 0], "seed": seed, "steps": 32, "cfg": 8.5,
                         "sampler_name": "euler_ancestral", "scheduler": "normal", "denoise": 1.0}},
        "8": {"class_type": "VAEDecode", "inputs": {"samples": ["3", 0], "vae": ["4", 2]}},
        "9": {"class_type": "SaveImage",
              "inputs": {"images": ["8", 0], "filename_prefix": f"ronin-sideprofile-{seed}"}},
    }


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    if not REF_IMAGE.exists():
        print(f"Falta reference: {REF_IMAGE}")
        return 1
    print(f"Subiendo reference: {REF_IMAGE.name}")
    ref_filename = upload_image(REF_IMAGE)
    print(f"  ref: {ref_filename}")
    for name, pose_fn, seed in POSES_V4:
        print(f"\n=== {name} (seed {seed}) ===")
        pose_bytes = draw_openpose(pose_fn())
        pose_path = OUT_DIR / f"pose-{name}.png"
        pose_path.write_bytes(pose_bytes)
        pose_filename = upload_image(pose_path)
        print(f"  pose subida: {pose_filename}")
        wf = build_workflow(seed, pose_filename, ref_filename)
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
