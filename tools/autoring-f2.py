#!/usr/bin/env python3
"""Autoring F2: planta tiles de peligros nuevos en salas específicas y les suma propiedades.

   Cada entrada de PLAN define:
     - sala: archivo del .tmj
     - tiles: lista de (char, col, row) a plantar en la capa «terreno»
     - props: dict {name: value} a agregar/reemplazar

   No borra tiles existentes; sólo los SOBRESCRIBE donde pisa. Usa firstgid del .tmj."""
import json, sys
from pathlib import Path

MAPS = Path(__file__).resolve().parent.parent / 'maps'
CHAR_TO_ID = { '#':0, '^':1, 'B':2, 'p':3, 'S':4, 'D':5, 'H':6, 'R':7, 'e':8, 'f':9,
               'X':10, 'G':11, 'L':12, 'M':13, 'W':14, 'K':15, 'A':16, 'V':17, 'T':18,
               'I':19, 'Q':20, 'O':21, 'P':22, 'E':23, 'J':24, 'U':25, 'Y':26, 'C':27, 'N':28, 'Z':29 }

def cargar(sala):
    return json.loads((MAPS / sala).read_text())

def guardar(sala, m):
    (MAPS / sala).write_text(json.dumps(m, indent=1, ensure_ascii=False) + '\n')

def aplicar(entry):
    sala = entry['sala']; m = cargar(sala)
    firstgid = m['tilesets'][0]['firstgid']
    terreno = next(L for L in m['layers'] if L.get('name') == 'terreno')
    w = terreno['width']
    # tiles
    for ch, c, r in entry.get('tiles', []):
        idx = r * w + c
        if idx < len(terreno['data']):
            terreno['data'][idx] = firstgid + CHAR_TO_ID[ch]
    # props
    props = m.setdefault('properties', [])
    for k, v in entry.get('props', {}).items():
        existing = next((p for p in props if p['name'] == k), None)
        t = 'bool' if isinstance(v, bool) else 'int' if isinstance(v, int) and not isinstance(v, bool) else 'string'
        if existing: existing['type'] = t; existing['value'] = v
        else: props.append({'name': k, 'type': t, 'value': v})
    guardar(sala, m)
    print(f'  {sala}: {len(entry.get("tiles",[]))} tiles, props={list(entry.get("props",{}).keys())}')

PLAN = [
  # ---- Aldea quemada: brasas en rincón secreto + kago en plaza
  { 'sala': 'aldea-quemada.tmj', 'tiles': [
      ('E', 55, 14), ('E', 56, 14),
      ('Z', 10, 14),
    ], 'props': { 'kago-nombre': 'Aldea · plaza' } },

  # ---- Bosque de bambú: espinas de bambú en una sala intermedia + kago en la entrada
  { 'sala': 'bosque-05.tmj', 'tiles': [ ('J', 20, 13), ('J', 20, 14) ] },
  { 'sala': 'bosque-01.tmj', 'tiles': [ ('Z', 8, 14) ], 'props': { 'kago-nombre': 'Bosque · entrada' } },

  # ---- Cuevas del pozo: plataformas frágiles sobre un foso
  { 'sala': 'cuevas-03.tmj', 'tiles': [ ('Y', 18, 12), ('Y', 20, 12), ('Y', 22, 12) ] },
  { 'sala': 'cuevas-01.tmj', 'tiles': [ ('Z', 5, 14) ], 'props': { 'kago-nombre': 'Cuevas · boca' } },

  # ---- Arrozales: barro + compuerta
  { 'sala': 'arrozales-02.tmj', 'tiles': [ ('U', 25, 14), ('U', 26, 14), ('U', 27, 14) ] },
  { 'sala': 'molino-de-agua.tmj', 'props': { 'compuertas': 'molino-palanca 18,29,29,32' } },

  # ---- Ciudad del castillo: alarma con samurai
  { 'sala': 'ciudad-05.tmj', 'tiles': [ ('N', 15, 10) ], 'props': { 'alarma-refuerzos': 'samurai,arcabucero' } },
  { 'sala': 'ciudad-01.tmj', 'tiles': [ ('Z', 10, 14) ], 'props': { 'kago-nombre': 'Ciudad · plaza' } },

  # ---- Muralla: sierra oscilante
  { 'sala': 'muralla-05.tmj', 'tiles': [ ('C', 15, 10) ], 'props': { 'sierras': 'h 3 2' } },

  # ---- Forja: calor + brasas
  { 'sala': 'forja-05.tmj', 'tiles': [ ('E', 20, 14), ('E', 21, 14), ('E', 22, 14) ], 'props': { 'calor': 2 } },
  { 'sala': 'forja-01.tmj', 'tiles': [ ('Z', 5, 14) ], 'props': { 'kago-nombre': 'Forja · fuelle' } },

  # ---- Santuario del maestro: ofudas con patrón de flauta
  { 'sala': 'santuario-10.tmj', 'tiles': [ ('O', 20, 12), ('O', 20, 13), ('O', 20, 14) ], 'props': { 'ofuda': 'sho-kaku-chi-u' } },
  { 'sala': 'santuario-00.tmj', 'tiles': [ ('Z', 5, 14) ], 'props': { 'kago-nombre': 'Santuario · torii' } },

  # ---- Mil torii: pisos fantasma
  { 'sala': 'torii-05.tmj', 'tiles': [ ('P', 15, 12), ('P', 16, 12), ('P', 17, 12) ] },

  # ---- Paso nevado: ya tiene bastante — sólo kago en la cumbre
  { 'sala': 'paso-10.tmj', 'tiles': [ ('Z', 10, 14) ], 'props': { 'kago-nombre': 'Paso · cumbre' } },
]

if __name__ == '__main__':
  print('Autoring F2:')
  for entry in PLAN:
    try: aplicar(entry)
    except FileNotFoundError: print(f'  {entry["sala"]}: NO EXISTE, skip')
    except Exception as ex: print(f'  {entry["sala"]}: ERROR {ex}')
