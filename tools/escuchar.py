#!/usr/bin/env python3
"""Arma escuchar.html: todas las tomas de música (art-lab/outputs/musica) para elegir de oído.
La que está en uso (audio/musica/<pista>.mp3) se marca. Uso: python3 tools/escuchar.py"""
import hashlib
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
TOMAS, USO = RAIZ / "art-lab/outputs/musica", RAIZ / "audio/musica"
NOMBRES = {"aldea": "Aldea quemada", "arrozal": "Arrozales", "bambu": "Bosque de bambú", "ciudad": "Ciudad del castillo", "castillo": "Muralla y castillo",
           "dojo": "Arena de los kenshi", "templo": "Santuario", "torii": "Mil torii", "nieve": "Paso nevado", "cueva": "Cuevas", "minas": "Forja de Kanemori",
           "sumergida": "Aldea sumergida", "tinta": "Del otro lado", "aldea-bajo": "Bajo la aldea (pozo, bodegas, desván)", "emboscada": "Emboscada del mercado", "sargento": "Sargento del tambor", "minijefe": "Minijefes", "jefe": "Jefes", "final": "Pelea final", "titulo": "Pantalla de título"}
h = lambda p: hashlib.md5(p.read_bytes()).hexdigest()
filas = []
for pista, nombre in NOMBRES.items():
    uso = USO / f"{pista}.mp3"; hu = h(uso) if uso.exists() else None
    tomas = sorted(TOMAS.glob(f"{pista}-*.mp3"))
    celdas = "".join(f'<div class="toma{" usa" if hu and h(t) == hu else ""}"><b>toma {t.stem.split("-")[-1]}</b>{" · en uso" if hu and h(t) == hu else ""}'
                     f'<audio controls preload="none" src="art-lab/outputs/musica/{t.name}"></audio></div>' for t in tomas)
    filas.append(f'<section><h2>{nombre} <small>{pista}</small></h2>{celdas or "<i>sin tomas todavía</i>"}</section>')
(RAIZ / "escuchar.html").write_text(f"""<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sasurai — música</title>
<style>body{{background:#141118;color:#efe6d2;font:16px/1.4 Georgia,serif;max-width:900px;margin:auto;padding:1em}}
h1{{font-weight:500}}h2{{font-size:1.1em;margin:.2em 0;font-weight:500}}small{{color:#8a8090}}section{{border-top:1px solid #3a2f3c;padding:.7em 0}}
.toma{{display:flex;align-items:center;gap:.8em;margin:.3em 0;flex-wrap:wrap}}.toma b{{width:4.5em;font-weight:500}}.usa b{{color:#e0603e}}audio{{flex:1;min-width:240px}}</style>
<h1>Sasurai — música por zona</h1><p>Escuchá las tomas y decime cuál querés en cada una (por ejemplo «bambú 1, jefe 0»). La marcada es la que suena en el juego.</p>
{''.join(filas)}""", encoding="utf-8")
print("escuchar.html:", sum(1 for _ in TOMAS.glob("*.mp3")), "tomas")
