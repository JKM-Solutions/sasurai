"""Ninja de la Ciudad: el cuerpo del shinobi (finas/shinobi.py) con su ropa violeta oscura y su cinta.
Estados: base (corre, 6), prepara (se agacha, 2), lanza (salta atrás tirando kunai, 2: el brazo adelante),
ataque (tajo de pasada, 2), retrocede (voltereta, 4).
Uso: python3 finas/ninja.py   → src/sprites/b-ninja
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import shinobi as S  # noqa: E402
from bestias_puppet import RAIZ, Lienzo  # noqa: E402

S.C.update(traje="#2c2c42", traje_hi="#40405a", traje_lo="#18182a", cinta="#7a4a8a", vendas="#a8a4b8", bomba="#c8ccd8")
POSE = {"base": ("base", 6), "prepara": ("ataque", 2), "lanza": ("prepara", 2), "ataque": ("base", 2), "retrocede": ("retrocede", 4)}

for est, (pose, n) in POSE.items():
    d = RAIZ / "src" / "sprites" / "b-ninja" / est
    d.mkdir(parents=True, exist_ok=True)
    for old in d.glob("frame_*.png"):
        old.unlink()
    for i in range(n):
        L = Lienzo(26, 22)
        S.shinobi(L, pose, (i / n) if pose in ("base", "retrocede") else i / max(1, n - 1))
        L.bajar().save(d / f"frame_{i}.png")
print("ninja listo")
