"""Comun para los 3 tests gate del pipeline IA v2.

Mismo endpoint ComfyUI que potion_bottle.py (tunelado por SSH al .22:8188).
Adapta el helper de subida de imagenes al endpoint /upload/image de ComfyUI.
"""
from __future__ import annotations

import json
import mimetypes
import time
import urllib.parse
import urllib.request
from pathlib import Path

SERVER = "127.0.0.1:8188"


def queue_prompt(workflow: dict) -> str:
    data = json.dumps({"prompt": workflow}).encode()
    req = urllib.request.Request(
        f"http://{SERVER}/prompt",
        data=data,
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        return json.load(resp)["prompt_id"]


def wait_history(prompt_id: str, timeout_s: int = 600) -> dict:
    deadline = time.monotonic() + timeout_s
    while time.monotonic() < deadline:
        with urllib.request.urlopen(f"http://{SERVER}/history/{prompt_id}", timeout=10) as resp:
            body = json.load(resp)
        if prompt_id in body:
            return body[prompt_id]
        time.sleep(2)
    raise TimeoutError(f"prompt {prompt_id} no completo en {timeout_s}s")


def fetch_image(filename: str, subfolder: str, folder_type: str) -> bytes:
    qs = urllib.parse.urlencode(
        {"filename": filename, "subfolder": subfolder, "type": folder_type}
    )
    with urllib.request.urlopen(f"http://{SERVER}/view?{qs}", timeout=30) as resp:
        return resp.read()


def upload_image(local_path: Path, overwrite: bool = True) -> str:
    """Sube un PNG al input dir de ComfyUI y devuelve el filename servido."""
    boundary = "----boticario-ia-v2"
    filename = local_path.name
    mime = mimetypes.guess_type(filename)[0] or "image/png"
    body_parts: list[bytes] = []
    def part(header: str, value: bytes | str) -> None:
        body_parts.append(f"--{boundary}\r\n".encode())
        body_parts.append(header.encode())
        body_parts.append(b"\r\n\r\n")
        body_parts.append(value if isinstance(value, bytes) else value.encode())
        body_parts.append(b"\r\n")
    part(f'Content-Disposition: form-data; name="image"; filename="{filename}"\r\nContent-Type: {mime}',
         local_path.read_bytes())
    part('Content-Disposition: form-data; name="overwrite"', "true" if overwrite else "false")
    body_parts.append(f"--{boundary}--\r\n".encode())
    body = b"".join(body_parts)
    req = urllib.request.Request(
        f"http://{SERVER}/upload/image",
        data=body,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        meta = json.load(resp)
    return meta.get("name") or filename


def collect_output(history: dict, save_node_id: str, out_dir: Path, prefix: str) -> list[Path]:
    outputs = history.get("outputs", {}).get(save_node_id, {}).get("images", [])
    out_dir.mkdir(parents=True, exist_ok=True)
    saved: list[Path] = []
    for i, img in enumerate(outputs):
        raw = fetch_image(img["filename"], img.get("subfolder", ""), img["type"])
        dst = out_dir / f"{prefix}-{i}.png"
        dst.write_bytes(raw)
        saved.append(dst)
    return saved
