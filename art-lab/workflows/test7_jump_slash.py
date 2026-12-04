"""Test 7: V6 run_mid salió perfecto pero jump y slash quedaron pegados al init.
V7 solo regenera esas 2 con denoise 0.85 (era 0.70) para dejar al ControlNet
romper más la silueta y adoptar la pose aérea / de ataque.

Diferencias con test6:
- Solo poses jump_up y slash_side
- Denoise 0.85 (era 0.70)
- Seeds 13003, 13004
- Resto idéntico (img2img + ControlNet OpenPose, SIN IPAdapter)
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from common import collect_output, queue_prompt, upload_image, wait_history
from test2_ronin_posed import draw_openpose
from test5_ronin_action import pose_jump_high, pose_slash_full
from test6_ronin_img2img import build_workflow

ROOT = Path(__file__).resolve().parents[2]
V4_DIR = ROOT / "art-lab" / "outputs" / "test4-ronin-sideprofile"
OUT_DIR = ROOT / "art-lab" / "outputs" / "test7-jump-slash"
INIT_IMAGE = V4_DIR / "idle-seed10001-0.png"

POSES_V7 = [
    ("jump_up",    pose_jump_high,  13003,
     ", mid-jump in the air, knees tucked up to chest, arms raised, airborne"),
    ("slash_side", pose_slash_full, 13004,
     ", swinging katana forward, sword extended far in front, striking pose, action pose, lunge"),
]


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    if not INIT_IMAGE.exists():
        print(f"Falta init: {INIT_IMAGE}")
        return 1
    init_filename = upload_image(INIT_IMAGE)
    print(f"init: {init_filename}")
    for name, pose_fn, seed, extra in POSES_V7:
        print(f"\n=== {name} (seed {seed}, denoise 0.85) ===")
        pose_bytes = draw_openpose(pose_fn())
        pose_path = OUT_DIR / f"pose-{name}.png"
        pose_path.write_bytes(pose_bytes)
        pose_filename = upload_image(pose_path)
        wf = build_workflow(seed, pose_filename, init_filename, extra, denoise=0.85)
        pid = queue_prompt(wf)
        print(f"  queued {pid}")
        history = wait_history(pid)
        saved = collect_output(history, "9", OUT_DIR, f"{name}-seed{seed}")
        for p in saved:
            print(f"  -> {p}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
