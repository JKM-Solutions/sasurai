"""Samurái acorazado (Muralla): la armadura del samurái (finas/samurai.py) más grande, laca negra con cordón rojo.
Estados: base (6), prepara (2: jōdan), ataque (3: barrido bajo), contra (2: la carga con el hombro), abierto (2).
Uso: python3 finas/acorazado.py   → src/sprites/b-acorazado
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import samurai as S  # noqa: E402
from bestias_puppet import RAIZ, Lienzo  # noqa: E402

S.C.update(lam="#1e2236", lam_hi="#2e3450", lam_lo="#12141f", cordon="#c8382a", tela="#14161f", tela_lo="#0a0b10", menpo="#2a0e0c")
POSE = {"base": ("base", 6), "prepara": ("prepara", 2), "ataque": ("contra", 3), "carga": ("ataque", 2), "abierto": ("abierto", 2)}
for est, (pose, n) in POSE.items():
    d = RAIZ / "src" / "sprites" / "b-acorazado" / est
    d.mkdir(parents=True, exist_ok=True)
    for old in d.glob("frame_*.png"):
        old.unlink()
    for i in range(n):
        L = Lienzo(36, 38, esc=1.22)
        S.samurai(L, pose, i / n if pose in ("base", "abierto") else i / max(1, n - 1))
        L.bajar().save(d / f"frame_{i}.png")
print("acorazado listo")
