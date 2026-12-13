"""Shinobi de bronce (Arena): el cuerpo del shinobi (finas/shinobi.py) con traje casi negro, placas de bronce y máscara de bronce.
Estados: base (corre agachado, 6), prepara (tira la bomba, 2), ataque (cae con el tajo, 2), retrocede (voltereta, 4).
Uso: python3 finas/shinobi_bronce.py   → src/sprites/b-shinobi-bronce
"""
from _nuevos import *  # noqa: F401,F403
import shinobi as S  # noqa: E402

S.C.update(traje="#1c1822", traje_hi="#3a3040", traje_lo="#0c0a10", piel="#c8903f", cinta="#b8803a", vendas="#d8a050",
           bomba="#b8803a", mecha="#ffb050", hoja="#d8a050", tsuka="#241608")
POSE = {"base": ("base", 6), "prepara": ("prepara", 2), "ataque": ("ataque", 2), "retrocede": ("retrocede", 4)}


def _w(pose, cic):
    def fn(L, f):
        S.shinobi(L, pose, f)
    return fn


if __name__ == "__main__":
    guardar("shinobi-bronce", {e: (n, p in ("base", "retrocede"), _w(p, p in ("base", "retrocede"))) for e, (p, n) in POSE.items()}, 26, 22)
