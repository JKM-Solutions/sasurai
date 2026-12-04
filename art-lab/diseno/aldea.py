#!/usr/bin/env python3
"""Generador del diseño de la Aldea quemada (salas + objetos). Uso único / para iterar el diseño:
   python3 art-lab/diseno/aldea.py      → escribe maps/*.tmj con tools/salas.py

Regla (docs/biblia.md §5): cada plataforma o rincón lleva a algo: secreto, recuerdo, personaje, atajo,
lectura o mirador. Movimiento a pie: subir ≤3 tiles, hueco ≤4. Con grulla (doble salto): ≤6.

Progresión de la zona (sin habilidades al empezar):
  Camino del exilio → Plaza (linterna, O-Tsuya, Tetsu) → Pozo seco → Bodegas (Gonbei) → Molino
  → palanca abre el piso del Puente → Puente del río (linterna, palanca del atajo a la Calle)
  → JEFE: Capitán de lanceros en el puente → Bosque de bambú.
  Desde el Molino: Cueva del pozo (grulla). Con grulla: Calle → Campanario → Desván oculto / Tejados.
Fragmentos de máscara (4 = una máscara + primer recuerdo): Camino, Bodegas, Desván, Tejados.
"""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
SALAS = [sys.executable, str(RAIZ / "tools" / "salas.py")]


class Sala:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.g = [["." for _ in range(w)] for _ in range(h)]
        self.rect(0, 0, w - 1, 0); self.rect(0, h - 1, w - 1, h - 1)
        self.rect(0, 0, 0, h - 1); self.rect(w - 1, 0, w - 1, h - 1)
        self.objs = []

    def rect(self, x0, y0, x1, y1, ch="#"):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.g[y][x] = ch
        return self

    def abrir(self, x0, y0, x1, y1):
        return self.rect(x0, y0, x1, y1, ".")

    def pon(self, x, y, ch):
        self.g[y][x] = ch
        return self

    def obj(self, t, id_, tx, ty, w=0, h=0):
        """tx, ty en tiles: para npc/puerta/lectura, ty = fila donde está parado (los pies quedan en (ty+1)*16)."""
        if t == "escena":
            self.objs.append({"t": t, "id": id_, "x": tx * 16, "y": ty * 16, "w": w * 16, "h": h * 16})
        else:
            self.objs.append({"t": t, "id": id_, "x": tx * 16 + 8, "y": (ty + 1) * 16})
        return self

    def texto(self):
        return "\n".join("".join(f) for f in self.g)


def piso(s, y=15):
    s.rect(1, y, s.w - 2, s.h - 1)
    return s


SALAS_DEF = {}

# ---------- Camino del exilio (60×17): inicio ----------
s = piso(Sala(60, 17))
s.abrir(59, 12, 59, 14)                       # → Plaza
s.pon(3, 14, "p")
s.obj("lectura", "lapida-exilio", 6, 14)
s.rect(14, 15, 16, 15, "^")                   # primeras estacas: aprender a saltar
s.pon(33, 14, "e")                            # primer lancero
s.rect(38, 15, 40, 15, "^")
# escalera de salientes hacia el secreto de arriba a la derecha
s.rect(43, 12, 46, 12)                        # sube 3 desde el piso
s.rect(48, 9, 58, 9)                          # sube 3; sigue como piso del recoveco
s.rect(53, 1, 58, 4)                          # techo del recoveco (macizo: arriba no hay nada que pisar)
s.rect(53, 5, 53, 8, "X")                     # pared agrietada → recoveco
s.pon(57, 8, "M")
s.obj("lectura", "ofrenda-camino", 55, 8)
s.obj("vasija", "20", 54, 8)                   # premio del recoveco
s.obj("omamori", "arroz", 56, 8)               # el arroz de la ofrenda
s.pon(30, 4, "f")
SALAS_DEF["camino-del-exilio"] = s

# ---------- Plaza del mercado (30×17) ----------
s = piso(Sala(30, 17))
s.abrir(0, 12, 0, 14); s.abrir(29, 12, 29, 14)
s.abrir(20, 15, 22, 16)                       # pozo → Pozo seco
s.pon(8, 14, "S")
s.obj("puerta", "casa-del-farol", 12, 14)
s.rect(24, 13, 26, 14)                        # cajones apilados (sube 2)
s.rect(15, 11, 21, 11)                        # techo del puesto (sube 2 desde los cajones)
s.obj("npc", "tetsu", 18, 10)
s.obj("lectura", "bando", 16, 10)
s.obj("escena", "tetsu-plaza", 0, 11, 4, 4)
s.pon(23, 5, "f")
SALAS_DEF["plaza-del-mercado"] = s

# ---------- Calle de los artesanos (30×17) ----------
s = piso(Sala(30, 17))
s.abrir(0, 12, 0, 14); s.abrir(29, 12, 29, 14)
s.rect(28, 12, 28, 14, "G"); s.rect(28, 1, 28, 11)   # portón al puente (lo abre la palanca del Puente); muro arriba: no se salta
s.abrir(4, 0, 6, 0)                           # → Campanario (arriba)
s.obj("lectura", "herreria", 12, 14)
s.obj("puerta", "tienda-kosuke", 19, 14)       # la tienda vacía donde se metió Kōsuke
s.pon(9, 14, "e"); s.pon(21, 14, "e")
# escalera al campanario: los tres primeros escalones a pie, el último pide grulla
for (x0, x1, y) in [(13, 16, 12), (9, 12, 9), (14, 17, 6), (9, 12, 3)]:   # cada uno sube 3 y se corre ≤2
    s.rect(x0, y, x1, y)
s.obj("lectura", "mirador-calle", 11, 2)       # mirador; de acá al campanario hay 4 tiles: sólo con grulla
SALAS_DEF["calle-de-los-artesanos"] = s

# ---------- Puente del río (30×17): linterna, atajo y arena del jefe ----------
s = piso(Sala(30, 17))
s.abrir(0, 12, 0, 14); s.abrir(29, 12, 29, 14)
s.abrir(8, 15, 14, 15); s.rect(10, 16, 12, 16, "G")   # zanja con el portón del piso (se abre desde el Molino)
s.pon(6, 14, "S")
s.pon(2, 14, "L")                             # palanca: abre el portón de la Calle
s.obj("escena", "capitan", 16, 11, 2, 4)
s.rect(19, 11, 21, 11); s.rect(25, 11, 27, 11)  # tablones de la arena para esquivar la lanza
SALAS_DEF["aldea-quemada"] = s

# ---------- Pozo seco (30×34): bajada y subida en zigzag ----------
s = Sala(30, 34)
s.rect(1, 32, 28, 32)                         # fondo
s.abrir(20, 0, 22, 0)                         # ← Plaza
s.abrir(29, 29, 29, 31)                       # → Bodegas
s.rect(1, 31, 4, 31, "^")
# caída de una sola vía (se vuelve por el atajo del Puente): repisas que frenan y llevan al nicho
s.rect(14, 8, 18, 8)                          # primera repisa bajo la boca del pozo
s.rect(1, 14, 12, 14)                         # repisa larga: piso del nicho
s.rect(1, 1, 6, 10); s.rect(6, 11, 6, 13, "X")   # pared maciza arriba del nicho y pared agrietada
s.obj("lectura", "pozo-nombres", 3, 13)
s.obj("vasija", "20", 5, 13)
s.pon(22, 18, "f")
SALAS_DEF["pozo-seco"] = s

# ---------- Bodegas de sake (30×17) ----------
s = piso(Sala(30, 17))
s.abrir(0, 12, 0, 14); s.abrir(29, 12, 29, 14)
s.obj("puerta", "escondite-gonbei", 4, 14)
s.rect(10, 12, 13, 12); s.rect(16, 9, 19, 9); s.rect(22, 6, 26, 6)   # estantes hacia arriba
s.pon(25, 5, "M")
s.obj("lectura", "libro-bodega", 23, 5)
s.obj("vasija", "15", 22, 5)
s.pon(12, 14, "e"); s.pon(20, 14, "e")
SALAS_DEF["bodegas-de-sake"] = s

# ---------- Molino de agua (30×34) ----------
s = Sala(30, 34)
s.rect(1, 32, 28, 32)
s.abrir(0, 29, 0, 31)                         # ← Bodegas
s.abrir(29, 12, 29, 14)                       # → Cueva del pozo (grulla)
s.abrir(10, 0, 12, 0)                         # ↑ piso del Puente (portón)
s.rect(22, 15, 28, 15)                        # repisa hacia la cueva
for (x0, x1, y) in [(5, 9, 29), (11, 15, 26), (17, 21, 23), (22, 26, 20), (16, 20, 17), (10, 14, 14), (4, 8, 11), (10, 14, 8), (15, 19, 5), (8, 14, 2)]:   # sube 3, se corre ≤2
    s.rect(x0, y, x1, y)
s.pon(14, 1, "L")                             # palanca: abre el piso del Puente (el agujero está justo arriba)
s.rect(6, 23, 10, 23)                         # repisa frente al nicho
s.rect(1, 23, 5, 23); s.rect(1, 1, 5, 19); s.rect(5, 20, 5, 22, "B")  # nicho tras barricada (iai); pared maciza arriba
s.obj("lectura", "molinero", 2, 22)
s.obj("vasija", "30", 4, 22)
s.obj("omamori", "filo", 3, 22)                # detrás de la barricada: premio del iai
s.pon(20, 31, "e"); s.pon(22, 9, "f")
SALAS_DEF["molino-de-agua"] = s

# ---------- Campanario (30×34): torre con grulla ----------
s = Sala(30, 34)
s.rect(1, 33, 28, 33); s.abrir(4, 33, 6, 33)   # ← Calle (abajo)
for (x0, x1, y) in [(14, 18, 27), (20, 24, 23), (12, 16, 19), (4, 8, 15), (12, 16, 11), (20, 25, 8)]:
    s.rect(x0, y, x1, y)
s.abrir(29, 7, 29, 9); s.rect(26, 10, 28, 10)  # → Tejados
s.rect(1, 7, 6, 7)                            # repisa del desván
s.rect(1, 4, 1, 6, "X"); s.abrir(0, 4, 0, 6); s.rect(1, 1, 1, 3)  # pared agrietada → Desván oculto
s.rect(13, 4, 18, 4)                          # la campana (se llega desde la repisa de la derecha)
s.obj("lectura", "campana", 15, 3)
s.obj("vasija", "25", 17, 3)
s.obj("omamori", "campana", 14, 3)             # la campanita, junto a la campana
s.pon(18, 22, "f"); s.pon(8, 10, "f")
SALAS_DEF["campanario"] = s

# ---------- Desván oculto (24×13) ----------
s = piso(Sala(24, 13), 11)
s.abrir(23, 4, 23, 6); s.rect(19, 7, 22, 7)
s.pon(5, 10, "M")
s.obj("lectura", "carta-maestro", 9, 10)
s.obj("vasija", "40", 15, 10)                  # el secreto más escondido paga más
SALAS_DEF["desvan-oculto"] = s

# ---------- Tejados (60×17): carrera por los techos (rama sin salida, con premio) ----------
s = Sala(60, 17)
s.rect(1, 15, 58, 15)
s.abrir(0, 7, 0, 9); s.rect(1, 10, 4, 15)
for (x0, x1, y) in [(5, 9, 12), (12, 17, 10), (20, 24, 12), (27, 33, 9), (36, 40, 11), (43, 48, 8), (51, 54, 6)]:
    s.rect(x0, y, x1, y + 1)
s.rect(55, 4, 58, 4)
s.pon(57, 3, "M")
s.obj("lectura", "vista-montana", 55, 3)
s.obj("vasija", "30", 58, 3)
s.pon(15, 9, "e"); s.pon(30, 8, "e"); s.pon(40, 4, "f")
s.rect(1, 14, 58, 14, "^")                    # caer entre techos: estacas (brasas)
s.rect(1, 14, 4, 14)
SALAS_DEF["tejados"] = s

# ---------- Interiores ----------
s = piso(Sala(20, 10), 8)
s.obj("puerta", "casa-del-farol", 3, 7)
s.obj("npc", "otsuya", 13, 7)
SALAS_DEF["casa-del-farol"] = s
s = piso(Sala(18, 9), 7)
s.obj("puerta", "escondite-gonbei", 3, 6)
s.obj("npc", "gonbei", 11, 6)
SALAS_DEF["escondite-gonbei"] = s
s = piso(Sala(22, 10), 8)
s.obj("puerta", "tienda-kosuke", 3, 7)
s.obj("npc", "kosuke", 14, 7)
SALAS_DEF["tienda-kosuke"] = s

NUEVAS = {
    "casa-del-farol": (-3200, -1600, ["nombre=Casa del farol", "tema=casa", "zona=Aldea quemada", "interior=1", "estilo=farol"]),
    "escondite-gonbei": (-3200, -1280, ["nombre=Escondite de Gonbei", "tema=casa", "zona=Aldea quemada", "interior=1", "estilo=bodega"]),
    "tienda-kosuke": (-3200, -960, ["nombre=Tienda de Kōsuke", "tema=casa", "zona=Aldea quemada", "interior=1", "estilo=tienda"]),
}


def main():
    with tempfile.TemporaryDirectory() as tmp:
        for key, s in SALAS_DEF.items():
            f = Path(tmp) / f"{key}.txt"
            f.write_text(s.texto())
            if key in NUEVAS and not (RAIZ / "maps" / f"{key}.tmj").exists():
                x, y, props = NUEVAS[key]
                subprocess.run(SALAS + ["crear", key, str(f), str(x), str(y)] + props, check=True)
            else:
                subprocess.run(SALAS + ["importar", key, str(f)], check=True)
            subprocess.run(SALAS + ["objetos", key, json.dumps(s.objs)], check=True)
    # bordes que la primera vez sólo son salida (para tools/salas.py analizar)
    for key, bordes in {"calle-de-los-artesanos": "arriba", "molino-de-agua": "arriba,derecha", "campanario": "izquierda,derecha"}.items():
        t = json.loads((RAIZ / "maps" / f"{key}.tmj").read_text())
        t["properties"] = [q for q in t.get("properties", []) if q["name"] != "analisis_sin_entrada"] + [{"name": "analisis_sin_entrada", "type": "string", "value": bordes}]
        (RAIZ / "maps" / f"{key}.tmj").write_text(json.dumps(t, ensure_ascii=False, indent=1))
    # salas secretas: el mapa que vende Kōsuke no las revela
    for key in ["desvan-oculto"]:
        t = json.loads((RAIZ / "maps" / f"{key}.tmj").read_text())
        t["properties"] = [q for q in t.get("properties", []) if q["name"] != "secreta"] + [{"name": "secreta", "type": "bool", "value": True}]
        (RAIZ / "maps" / f"{key}.tmj").write_text(json.dumps(t, ensure_ascii=False, indent=1))
    # tejados: el tema era castillo; son los techos de la aldea
    t = json.loads((RAIZ / "maps" / "tejados.tmj").read_text())
    for p in t.get("properties", []):
        if p["name"] == "tema":
            p["value"] = "aldea"
    (RAIZ / "maps" / "tejados.tmj").write_text(json.dumps(t, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
