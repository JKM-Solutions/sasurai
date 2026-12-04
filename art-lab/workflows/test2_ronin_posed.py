"""Test 2: ronin con OpenPose ControlNet para forzar pose + side profile.

Diferencias con test1:
- ControlNet OpenPose con stick figures dibujados a mano (PIL) por pose
- Prompt rebuilt: enfatiza strict side profile + single pose + no sheet
- Aspect vertical (768x1024) para full-body de pie
- CFG 8.5 para respetar pose
"""
from __future__ import annotations

import io
import sys
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parent))
from common import collect_output, queue_prompt, upload_image, wait_history

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "art-lab" / "outputs" / "test2-ronin-posed"

CHAR_BASE = (
    "pixel art sprite of a wandering ronin samurai in strict side profile view, "
    "facing right, single standalone character, full body visible head to feet, "
    "hooded figure with black kimono robe, long flowing red scarf, straw hat on head, "
    "katana at hip, sumi-e ink wash style, dark fantasy, Hollow Knight character aesthetic, "
    "Nine Sols aesthetic, limited palette deep indigo and vermillion red and washi cream, "
    "clean pixel outlines, flat shading, single pose, dark grey background, no items, "
    "no character sheet, no multiple views, no text, isolated character"
)

# OpenPose uses 18 keypoints — simplified COCO format
# Index: 0 nose, 1 neck, 2 r_sho, 3 r_elb, 4 r_wri, 5 l_sho, 6 l_elb, 7 l_wri,
#        8 r_hip, 9 r_knee, 10 r_ank, 11 l_hip, 12 l_knee, 13 l_ank,
#        14 r_eye, 15 l_eye, 16 r_ear, 17 l_ear
# Colors per standard OpenPose rendering
JOINT_COLORS = [
    (255, 0, 0), (255, 85, 0), (255, 170, 0), (255, 255, 0), (170, 255, 0),
    (85, 255, 0), (0, 255, 0), (0, 255, 85), (0, 255, 170), (0, 255, 255),
    (0, 170, 255), (0, 85, 255), (0, 0, 255), (85, 0, 255), (170, 0, 255),
    (255, 0, 255), (255, 0, 170), (255, 0, 85),
]
# Limb pairs (connect joints) with their colors
LIMBS = [
    (1, 2, (255, 85, 0)),   (2, 3, (255, 170, 0)), (3, 4, (255, 255, 0)),
    (1, 5, (170, 255, 0)),  (5, 6, (85, 255, 0)),  (6, 7, (0, 255, 0)),
    (1, 8, (0, 255, 85)),   (8, 9, (0, 255, 170)), (9, 10, (0, 255, 255)),
    (1, 11, (0, 170, 255)), (11, 12, (0, 85, 255)),(12, 13, (0, 0, 255)),
    (1, 0, (85, 0, 255)),   (0, 14, (170, 0, 255)),(14, 16, (255, 0, 255)),
    (0, 15, (255, 0, 170)), (15, 17, (255, 0, 85)),
]


def draw_openpose(points: dict, w: int = 768, h: int = 1024) -> bytes:
    """Dibuja un stick figure OpenPose en un canvas negro."""
    img = Image.new("RGB", (w, h), (0, 0, 0))
    draw = ImageDraw.Draw(img)
    # Limbs primero (debajo de joints)
    for a, b, color in LIMBS:
        if a in points and b in points:
            ax, ay = points[a]; bx, by = points[b]
            draw.line([(ax, ay), (bx, by)], fill=color, width=6)
    # Joints (circulos)
    for idx, (x, y) in points.items():
        c = JOINT_COLORS[idx]
        draw.ellipse([(x - 5, y - 5), (x + 5, y + 5)], fill=c)
    buf = io.BytesIO(); img.save(buf, format="PNG")
    return buf.getvalue()


# Coordinates para side profile facing right (x crece a la derecha)
# El personaje mide ~700px de alto en canvas 768x1024, centrado
def pose_idle():
    cx = 384
    return {
        0: (cx + 18, 170),  # nose (ligeramente adelante)
        1: (cx, 250),       # neck
        2: (cx + 8, 260),   # r shoulder (al frente del lado derecho)
        3: (cx + 10, 390),  # r elbow (brazo colgando)
        4: (cx + 12, 510),  # r wrist
        5: (cx - 8, 260),   # l shoulder (atras)
        6: (cx - 10, 390),  # l elbow
        7: (cx - 12, 510),  # l wrist
        8: (cx + 6, 500),   # r hip
        9: (cx + 8, 680),   # r knee
        10: (cx + 10, 860), # r ankle
        11: (cx - 6, 500),  # l hip
        12: (cx - 4, 680),  # l knee
        13: (cx - 2, 860),  # l ankle
    }


def pose_run_mid():
    cx = 384
    return {
        0: (cx + 32, 180),   # head forward-lean
        1: (cx + 20, 260),
        2: (cx + 30, 270),   # r shoulder forward
        3: (cx + 60, 360),   # r elbow bent back
        4: (cx + 40, 450),   # r wrist (back)
        5: (cx + 10, 270),
        6: (cx + 40, 360),   # l elbow forward
        7: (cx + 70, 440),   # l wrist (forward)
        8: (cx + 16, 500),
        9: (cx + 70, 620),   # r knee forward (leading)
        10: (cx + 100, 820), # r ankle forward extended
        11: (cx + 4, 500),
        12: (cx - 30, 620),  # l knee back
        13: (cx - 50, 800),  # l ankle back pushing off
    }


def pose_jump_up():
    cx = 384
    return {
        0: (cx + 20, 180),
        1: (cx + 10, 260),
        2: (cx + 20, 275),
        3: (cx + 40, 340),   # elbows up/back
        4: (cx + 50, 400),
        5: (cx, 275),
        6: (cx - 20, 340),
        7: (cx - 30, 400),
        8: (cx + 12, 500),
        9: (cx + 50, 620),   # rodillas flexionadas arriba
        10: (cx + 40, 740),  # pies plegados
        11: (cx - 4, 500),
        12: (cx - 30, 620),
        13: (cx - 20, 740),
    }


def pose_slash_side():
    cx = 384
    return {
        0: (cx + 20, 180),
        1: (cx + 10, 260),
        2: (cx + 60, 290),   # r shoulder lanzado adelante
        3: (cx + 140, 300),  # r elbow extendido
        4: (cx + 240, 290),  # r wrist bien lejos (katana al frente)
        5: (cx - 10, 270),
        6: (cx - 40, 340),
        7: (cx - 30, 430),
        8: (cx + 20, 500),   # cadera rotada
        9: (cx + 80, 680),   # pierna delantera plantada
        10: (cx + 100, 860),
        11: (cx - 10, 500),
        12: (cx - 50, 680),  # pierna trasera flexionada
        13: (cx - 90, 860),
    }


POSES = [
    ("idle", pose_idle, 8001),
    ("run_mid", pose_run_mid, 8002),
    ("jump_up", pose_jump_up, 8003),
    ("slash_side", pose_slash_side, 8004),
]

NEGATIVE = (
    "character sheet, multiple poses, multiple views, item sheet, text, items, objects, "
    "weapons as separate items, 3d render, realistic photography, blurry, anti-aliasing, "
    "smooth gradient, deformed limbs, extra limbs, background scenery, grid layout, "
    "concept art, reference sheet"
)


def build_workflow(seed: int, pose_filename: str) -> dict:
    return {
        "4": {"class_type": "CheckpointLoaderSimple",
              "inputs": {"ckpt_name": "sd_xl_base_1.0.safetensors"}},
        "10": {"class_type": "LoraLoader",
               "inputs": {"model": ["4", 0], "clip": ["4", 1],
                          "lora_name": "pixel-art-xl.safetensors",
                          "strength_model": 1.3, "strength_clip": 1.3}},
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
                          "strength": 0.85, "start_percent": 0.0, "end_percent": 0.9}},
        "5": {"class_type": "EmptyLatentImage",
              "inputs": {"width": 768, "height": 1024, "batch_size": 1}},
        "3": {"class_type": "KSampler",
              "inputs": {"model": ["10", 0], "positive": ["22", 0], "negative": ["22", 1],
                         "latent_image": ["5", 0], "seed": seed, "steps": 32, "cfg": 8.5,
                         "sampler_name": "euler_ancestral", "scheduler": "normal", "denoise": 1.0}},
        "8": {"class_type": "VAEDecode", "inputs": {"samples": ["3", 0], "vae": ["4", 2]}},
        "9": {"class_type": "SaveImage",
              "inputs": {"images": ["8", 0], "filename_prefix": f"ronin-posed-{seed}"}},
    }


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for name, pose_fn, seed in POSES:
        print(f"\n=== {name} (seed {seed}) ===")
        pose_bytes = draw_openpose(pose_fn())
        pose_path = OUT_DIR / f"pose-{name}.png"
        pose_path.write_bytes(pose_bytes)
        pose_filename = upload_image(pose_path)
        print(f"  pose subida: {pose_filename}")
        wf = build_workflow(seed, pose_filename)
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
