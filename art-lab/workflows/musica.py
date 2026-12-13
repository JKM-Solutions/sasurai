"""Música de Sasurai con ACE-Step v1 (ComfyUI del .22 por el túnel 8188).

Una pista por tema de zona, tres de jefe (minijefe, jefe, final) y la del título. Instrumentales, con
instrumentos japoneses (shakuhachi, koto, shamisen, taiko, biwa) y el ánimo de cada zona.
Salida: audio/musica/<pista>.mp3 (la toma elegida) y art-lab/outputs/musica/<pista>-<n>.mp3 (todas las tomas).
El juego las repite con un fundido propio (07b-ambiente-musica.js), así que no hace falta que empalmen.

La placa es compartida: corre con lo que haya libre (ComfyUI carga el modelo por partes) y al terminar lo descarga.
Uso: python3 musica.py [pista...] [--tomas N]      python3 musica.py --elegir pista:n …
"""
from __future__ import annotations

import json
import shutil
import subprocess
import sys
import time
import urllib.request
import zlib
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import SERVER, fetch_image, queue_prompt, wait_history  # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
TOMAS = RAIZ / "art-lab" / "outputs" / "musica"
SALIDA = RAIZ / "audio" / "musica"
VRAM_MIN = 2200

BASE = "instrumental, japanese traditional music, edo period, cinematic game soundtrack, "
PISTAS = {
    # zonas
    "aldea": (100, "melancholic, slow, shakuhachi flute solo, sparse koto, soft rain ambience, mourning, burned village at night, minor key, 70 bpm"),
    "arrozal": (100, "calm, pastoral, koto and shakuhachi duet, gentle, rainy rice fields, nostalgic, pentatonic, 80 bpm"),
    "bambu": (100, "mysterious, airy, shakuhachi breathy, bamboo flute, light percussion, wooden clappers, forest, meditative, 75 bpm"),
    "ciudad": (100, "night town, shamisen melody, quiet taiko, lanterns, tense undertone, edo street, 90 bpm"),
    "castillo": (100, "distant horagai conch calls, soft marching taiko, wind over stone walls, iwato scale, no melody yet, sparse with long silences, military, no synth pads, 60 bpm"),   # musica tanda 2: prompt de docs/musica-por-zona.md
    "dojo": (100, "focused, disciplined, sparse taiko hits, shakuhachi, wooden percussion, training hall, calm intensity, 80 bpm"),
    "templo": (100, "gagaku ensemble, sho mouth organ cluster chords, hichiriki melody, ryuteki flute, soft taiko, imperial court ritual, sacred, long silences, no synth pads, 50 bpm"),   # musica tanda 2
    "torii": (100, "ethereal, otherworldly, kagura bells, ryuteki flute, fox spirits, mysterious shrine path, 70 bpm"),
    "nieve": (100, "cold vast snowy mountain pass, sparse female choir humming, glass harmonics, distant shakuhachi, wind textures, a slow taiko heartbeat far away, long silences, desolate and beautiful, 50 bpm"),   # r11 piloto: coro, vidrio y silencio (antes: koto)
    "cueva": (100, "dark ambient, deep drones, distant water drops, low biwa notes, underground, eerie, 55 bpm"),
    "minas": (100, "anvil hammer rhythm, bellows, distant shakuhachi, iwato scale, forge, heat, no synth, traditional Japanese, 65 bpm"),   # musica tanda 2
    "sumergida": (100, "underwater, dreamy, muffled koto, slow drones, drowned village, haunting, ambient, 55 bpm"),
    "tinta": (100, "surreal, dissonant, eerie ambient, reversed sounds, whispering drones, void, unsettling, 50 bpm"),
    # subzonas de la aldea (r4 ítem 13): bajo tierra sin melodía, y la emboscada con su propio taiko
    "aldea-bajo": (90, "dark drone ambient, sustained low drone only, no melody, no flute, no koto, very sparse distant muffled taiko heartbeat, dripping water, smoldering embers, underground cellar beneath a burned village, minimal, static, 60 bpm"),
    "emboscada": (75, "ambush, tense, aggressive taiko ensemble ostinato, shime-daiko rolls, low shamisen stabs, shakuhachi cries, burning village, minor key, 140 bpm"),
    # jefes y pantallas
    "minijefe": (90, "intense battle, fast taiko drums, shamisen riffs, urgent, combat, samurai duel, 140 bpm"),
    "capitan": (90, "dark duel in a burning village, relentless low taiko ostinato, tsuzumi hits, distorted shamisen tremolo, shakuhachi cries, spear clashes, grief and fury, minor key, 128 bpm"),
    "sargento": (90, "heavy war drum battle, o-daiko march, relentless taiko ostinato, horagai conch blasts, low shamisen, guard sergeant, martial and brutal, minor key, 94 bpm"),
    "jefe": (90, "epic boss battle, heavy taiko ensemble, shakuhachi screams, dramatic strings, powerful, 150 bpm"),
    "final": (90, "climactic final battle, massive taiko, choir drones, shakuhachi, tragic and heroic, master versus student, 145 bpm"),
    "titulo": (60, "main theme, wistful, solo shakuhachi over koto arpeggios, lone wandering ronin, hopeful melancholy, 72 bpm"),
}


def vram_libre() -> int:
    with urllib.request.urlopen(f"http://{SERVER}/system_stats", timeout=10) as r:
        d = json.load(r)["devices"][0]
        return int((d["vram_free"] + d.get("torch_vram_free", 0)) // 2**20)   # lo que ComfyUI ya tiene reservado también cuenta


def liberar():
    req = urllib.request.Request(f"http://{SERVER}/free", data=json.dumps({"unload_models": True, "free_memory": True}).encode(),
                                 headers={"Content-Type": "application/json"})
    urllib.request.urlopen(req, timeout=20).read()


def flujo(tags: str, segundos: float, semilla: int) -> dict:
    return {
        "1": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": "ace_step_v1_3.5b.safetensors"}},
        "2": {"class_type": "ModelSamplingSD3", "inputs": {"model": ["1", 0], "shift": 5.0}},
        "3": {"class_type": "LatentOperationTonemapReinhard", "inputs": {"multiplier": 1.0}},
        "4": {"class_type": "LatentApplyOperationCFG", "inputs": {"model": ["2", 0], "operation": ["3", 0]}},
        "5": {"class_type": "TextEncodeAceStepAudio", "inputs": {"clip": ["1", 1], "tags": tags, "lyrics": "[instrumental]", "lyrics_strength": .99}},
        "6": {"class_type": "ConditioningZeroOut", "inputs": {"conditioning": ["5", 0]}},
        "7": {"class_type": "EmptyAceStepLatentAudio", "inputs": {"seconds": segundos, "batch_size": 1}},
        "8": {"class_type": "KSampler", "inputs": {"model": ["4", 0], "positive": ["5", 0], "negative": ["6", 0], "latent_image": ["7", 0],
                                                    "seed": semilla, "steps": 50, "cfg": 5.0, "sampler_name": "euler", "scheduler": "simple", "denoise": 1.0}},
        "9": {"class_type": "VAEDecodeAudio", "inputs": {"samples": ["8", 0], "vae": ["1", 2]}},
        "10": {"class_type": "SaveAudioMP3", "inputs": {"audio": ["9", 0], "filename_prefix": "audio/sasurai", "quality": "128k"}},
    }


def generar(pista: str, toma: int) -> Path:
    seg, tags = PISTAS[pista]
    while vram_libre() < VRAM_MIN:
        print("  esperando VRAM…", flush=True); time.sleep(30)
    semilla = 500 + toma * 7919 + zlib.crc32(pista.encode()) % 997
    h = wait_history(queue_prompt(flujo(BASE + tags, seg, semilla)), 1200)
    a = h["outputs"]["10"]["audio"][0]
    dst = TOMAS / f"{pista}-{toma}.mp3"
    crudo = dst.with_suffix(".crudo.mp3"); crudo.write_bytes(fetch_image(a["filename"], a.get("subfolder", ""), a["type"]))
    # volumen parejo entre pistas: zonas a -18 LUFS, peleas a -16
    lufs = -16 if pista in ("minijefe", "jefe", "final", "emboscada", "sargento") else -18
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(crudo), "-af", f"loudnorm=I={lufs}:TP=-1.5:LRA=11",
                    "-ar", "44100", "-b:a", "128k", str(dst)], check=True)
    crudo.unlink()
    return dst


def main(args):
    if args and args[0] == "--elegir":
        for a in args[1:]:
            pista, n = a.split(":"); shutil.copy(TOMAS / f"{pista}-{n}.mp3", SALIDA / f"{pista}.mp3"); print(a, "→", f"{pista}.mp3")
        return
    tomas = 1
    if "--tomas" in args:
        i = args.index("--tomas"); tomas = int(args[i + 1]); args = args[:i] + args[i + 2:]
    TOMAS.mkdir(parents=True, exist_ok=True); SALIDA.mkdir(parents=True, exist_ok=True)
    try:
        for pista in args or list(PISTAS):
            for n in range(tomas):
                t0 = time.time(); dst = generar(pista, n)
                if n == 0 and not (SALIDA / f"{pista}.mp3").exists():
                    shutil.copy(dst, SALIDA / f"{pista}.mp3")
                print(f"{pista} toma {n} → {dst.name} ({dst.stat().st_size // 1024} KB, {time.time() - t0:.0f} s)", flush=True)
    finally:
        liberar(); print("modelo descargado; VRAM libre", vram_libre(), "MiB")


if __name__ == "__main__":
    main(sys.argv[1:])
