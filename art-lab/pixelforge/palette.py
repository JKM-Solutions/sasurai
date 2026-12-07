"""Paleta oficial del juego — extraida de src/js/00-config.js `const C = {...}`.
Mantener en sync con ese archivo. Cada color es (r,g,b,a).
"""
from __future__ import annotations


def _hex(h: str, a: int = 255) -> tuple[int, int, int, int]:
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


C = {
    # básicos del juego
    "ink":      _hex("#16182b"),  # trazo de tinta
    "washi":    _hex("#efe6d2"),  # papel washi (claro base)
    "shu":      _hex("#c8382a"),  # bermellón (acento rojo)
    "kin":      _hex("#d8a445"),  # oro
    "take":     _hex("#6f9a4c"),  # bambú
    "take_hi":  _hex("#a9c27a"),
    "kasa":     _hex("#d6b47a"),  # sombrero paja
    "kasa_lo":  _hex("#8a6a3c"),
    "kimono":   _hex("#3d4c86"),  # kimono índigo
    "kimono_hi":_hex("#6878b4"),
    "hakama":   _hex("#232850"),  # pantalón oscuro
    "steel":   _hex("#e8eef5"),
    "oni":      _hex("#7fd6c2"),
    "oni_hi":   _hex("#e4fff7"),
    "ashi":     _hex("#6a3426"),
    "ashi_hi":  _hex("#a65a3e"),
    "sakura":   _hex("#efb0c0"),

    # extra para PJ pixel art derivados de los sprites V4/V6
    "ronin_bg":   _hex("#2e323e"),   # fondo oscuro de los PNG IA
    "ronin_face": _hex("#0a0b17"),   # cara en sombra
    "ronin_skin": _hex("#9c8268"),   # piel visible bajo el ala del sombrero
    "ronin_boot": _hex("#2a2518"),   # bota negra con tinte cálido
    "kasa_edge":  _hex("#6a4c22"),   # borde del sombrero
    "kimono_lo":  _hex("#1a2140"),   # sombra del kimono
    "scarf":      _hex("#8e2219"),   # bufanda roja oscura
    "obi":        _hex("#c23428"),   # obi rojo vivo

    # alpha=0 para transparencia
    "clear":    (0, 0, 0, 0),
}


def rgba(name: str, alpha: int = None) -> tuple[int, int, int, int]:
    r, g, b, a = C[name]
    if alpha is not None:
        a = alpha
    return (r, g, b, a)
