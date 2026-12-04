"""Test 5: V5 empuja la pose real de cada acción (run con zancada ancha, jump con
rodillas al pecho, slash con sable totalmente extendido). Antes la pose OpenPose era
modesta y el IPAdapter se lo comía: V4 salió lindo pero los 4 cerca de idle.

Diferencias con test4:
- Stick figures rediseñados: zancadas y ángulos extremos para que ControlNet
  tenga señal clara aunque IPAdapter empuje a parado
- IPAdapter weight 0.45 (era 0.55), end_at 0.4 (era 0.55) — menos influencia tardía
- Prompt por pose: cada acción agrega sus descriptores dinámicos al prompt base
- Seeds 11001-11004
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from common import collect_output, queue_prompt, upload_image, wait_history
from test2_ronin_posed import draw_openpose

ROOT = Path(__file__).resolve().parents[2]
V2_DIR = ROOT / "art-lab" / "outputs" / "test2-ronin-posed"
OUT_DIR = ROOT / "art-lab" / "outputs" / "test5-ronin-action"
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
    "static standing pose, idle standing, "
    "character sheet, multiple poses, multiple views, item sheet, text, items, objects, "
    "weapons as separate items, 3d render, realistic photography, blurry, anti-aliasing, "
    "smooth gradient, deformed limbs, extra limbs, background scenery, grid layout, "
    "concept art, reference sheet, red robe, long red flowing dress, bald head, no hat"
)


# ---- Stick figures rediseñados con ángulos extremos ----

def pose_run_wide():
    """Zancada amplia: pierna delantera totalmente al frente, trasera empujando atrás."""
    cx = 384
    return {
        0: (cx + 40, 180),   # cabeza inclinada al frente
        1: (cx + 26, 260),   # cuello lean forward
        2: (cx + 36, 275),   # hombro derecho adelante
        3: (cx + 90, 345),   # codo flexionado hacia atrás
        4: (cx + 50, 435),   # muñeca pegada al cuerpo
        5: (cx + 16, 275),   # hombro izquierdo (atrás)
        6: (cx + 60, 345),   # codo delantero
        7: (cx + 120, 420),  # muñeca extendida al frente (arm pump)
        8: (cx + 22, 500),   # cadera
        9: (cx + 130, 600),  # RODILLA DELANTERA MUY ADELANTE Y ARRIBA
        10: (cx + 180, 760), # TOBILLO DELANTERO EXTENDIDO
        11: (cx + 6, 500),
        12: (cx - 90, 660),  # rodilla trasera estirada
        13: (cx - 130, 820), # TOBILLO TRASERO EMPUJANDO LEJOS ATRÁS
    }


def pose_jump_high():
    """Salto: rodillas al pecho (tuck), brazos alzados."""
    cx = 384
    return {
        0: (cx + 10, 160),   # cabeza alta
        1: (cx + 4, 240),
        2: (cx + 16, 255),
        3: (cx + 50, 220),   # BRAZO DERECHO ALZADO HACIA ARRIBA Y ATRÁS
        4: (cx + 80, 180),   # MUÑECA EN EL AIRE
        5: (cx - 8, 255),
        6: (cx - 40, 225),   # BRAZO IZQUIERDO ALZADO
        7: (cx - 70, 185),
        8: (cx + 14, 440),
        9: (cx + 30, 470),   # RODILLAS MUY FLEXIONADAS HACIA EL PECHO
        10: (cx + 40, 470),  # PIES RECOGIDOS (casi tocando glúteos)
        11: (cx - 2, 440),
        12: (cx - 20, 470),
        13: (cx - 30, 470),
    }


def pose_slash_full():
    """Slash en pleno barrido: sable totalmente extendido al frente, pierna atrás plantada."""
    cx = 384
    return {
        0: (cx + 30, 190),   # cabeza girada al frente
        1: (cx + 14, 260),
        2: (cx + 80, 290),   # hombro derecho lanzado adelante
        3: (cx + 180, 320),  # codo extendido LEJOS
        4: (cx + 290, 310),  # MUÑECA AL FINAL — sable con el brazo estirado
        5: (cx - 10, 270),   # hombro izquierdo retrasado
        6: (cx - 60, 320),
        7: (cx - 80, 400),
        8: (cx + 30, 500),
        9: (cx + 110, 700),  # PIERNA DELANTERA PLANTADA Y FLEXIONADA
        10: (cx + 130, 870),
        11: (cx - 20, 500),
        12: (cx - 100, 680), # pierna trasera MUY atrás
        13: (cx - 160, 860),
    }


def pose_idle_subtle():
    """Idle contrapposto suave: un pie ligeramente adelantado, peso en el otro."""
    cx = 384
    return {
        0: (cx + 20, 170),   # cabeza
        1: (cx + 4, 250),    # cuello
        2: (cx + 14, 260),
        3: (cx + 18, 390),
        4: (cx + 24, 510),   # mano derecha cerca del hilt de la katana
        5: (cx - 8, 260),
        6: (cx - 10, 390),
        7: (cx - 14, 510),
        8: (cx + 10, 500),
        9: (cx + 14, 680),   # peso en pierna derecha
        10: (cx + 16, 860),
        11: (cx - 6, 500),
        12: (cx + 4, 680),   # pie izquierdo apenas adelante
        13: (cx + 10, 860),
    }


POSES_V5 = [
    ("idle",       pose_idle_subtle, 11001, ""),
    ("run_mid",    pose_run_wide,    11002, ", mid-stride running, legs spread wide, one leg forward one back, dynamic action pose"),
    ("jump_up",    pose_jump_high,   11003, ", mid-jump in the air, knees tucked up to chest, arms raised, airborne"),
    ("slash_side", pose_slash_full,  11004, ", swinging katana forward, sword extended far in front, striking pose, action pose, lunge"),
]


def build_workflow(seed: int, pose_filename: str, ref_filename: str, extra_prompt: str) -> dict:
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
                          "clip_vision": ["31", 0], "weight": 0.45,
                          "weight_type": "linear", "combine_embeds": "concat",
                          "start_at": 0.0, "end_at": 0.4, "embeds_scaling": "V only"}},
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
        "5": {"class_type": "EmptyLatentImage",
              "inputs": {"width": 768, "height": 1024, "batch_size": 1}},
        "3": {"class_type": "KSampler",
              "inputs": {"model": ["33", 0], "positive": ["22", 0], "negative": ["22", 1],
                         "latent_image": ["5", 0], "seed": seed, "steps": 32, "cfg": 8.5,
                         "sampler_name": "euler_ancestral", "scheduler": "normal", "denoise": 1.0}},
        "8": {"class_type": "VAEDecode", "inputs": {"samples": ["3", 0], "vae": ["4", 2]}},
        "9": {"class_type": "SaveImage",
              "inputs": {"images": ["8", 0], "filename_prefix": f"ronin-action-{seed}"}},
    }


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    if not REF_IMAGE.exists():
        print(f"Falta reference: {REF_IMAGE}")
        return 1
    print(f"Subiendo reference: {REF_IMAGE.name}")
    ref_filename = upload_image(REF_IMAGE)
    print(f"  ref: {ref_filename}")
    for name, pose_fn, seed, extra in POSES_V5:
        print(f"\n=== {name} (seed {seed}) ===")
        pose_bytes = draw_openpose(pose_fn())
        pose_path = OUT_DIR / f"pose-{name}.png"
        pose_path.write_bytes(pose_bytes)
        pose_filename = upload_image(pose_path)
        print(f"  pose subida: {pose_filename}")
        wf = build_workflow(seed, pose_filename, ref_filename, extra)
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
