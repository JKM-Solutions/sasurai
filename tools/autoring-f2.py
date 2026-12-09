#!/usr/bin/env python3
"""Autoring F2: planta tiles de peligros nuevos en salas específicas.

Las entradas de PLAN usan una especificación compacta:
  'E@30'  → plantar brasa (E) en la columna 30, justo encima del piso de esa columna.
  'E@30,13' → plantar brasa en (col=30, row=13), coordenada explícita.

Mapping id→char consistente con build.mjs."""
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

def piso_en(grid, col, w, h):
    """Primera fila (de arriba hacia abajo) donde hay sólido en esa columna."""
    for r in range(h):
        if col < w and grid[r * w + col] != 0: return r
    return h - 1

def aplicar(entry):
    sala = entry['sala']; m = cargar(sala)
    firstgid = m['tilesets'][0]['firstgid']
    terreno = next(L for L in m['layers'] if L.get('name') == 'terreno')
    w, h = terreno['width'], terreno['height']; grid = terreno['data']
    put = 0
    for spec in entry.get('tiles', []):
        if '@' not in spec:
            print(f'    bad spec {spec}'); continue
        ch, coords = spec.split('@')
        if ',' in coords:
            c, r = map(int, coords.split(','))
        else:
            c = int(coords); r = piso_en(grid, c, w, h) - 1   # justo arriba del piso
            if r < 0: r = 0
        idx = r * w + c
        if idx < len(grid): grid[idx] = firstgid + CHAR_TO_ID[ch]; put += 1
    props = m.setdefault('properties', [])
    for k, v in entry.get('props', {}).items():
        existing = next((p for p in props if p['name'] == k), None)
        t = 'bool' if isinstance(v, bool) else 'int' if isinstance(v, int) and not isinstance(v, bool) else 'string'
        if existing: existing['type'] = t; existing['value'] = v
        else: props.append({'name': k, 'type': t, 'value': v})
    guardar(sala, m)
    print(f'  {sala}: {put} tiles, props={list(entry.get("props",{}).keys())}')

# Autoring tanda 2: más densidad por zona, siguiendo tabla 2.3 del plan.
PLAN = [
  # --- Aldea quemada: brasas en 3 salas (ya tiene 2 en la puente)
  { 'sala': 'aldea-cementerio.tmj', 'tiles': ['E@12', 'E@13', 'E@40'] },
  { 'sala': 'aldea-mercado.tmj',    'tiles': ['E@18', 'E@30'] },

  # --- Bosque de bambú: espinas de bambú en varias salas (gate iai)
  { 'sala': 'bosque-02.tmj', 'tiles': ['J@22', 'J@30'] },
  { 'sala': 'bosque-03.tmj', 'tiles': ['J@18', 'J@24', 'J@38'] },
  { 'sala': 'bosque-07.tmj', 'tiles': ['J@16', 'J@40'] },

  # --- Cuevas: plataformas frágiles y agujeros
  { 'sala': 'cuevas-04.tmj', 'tiles': ['Y@18', 'Y@22', 'Y@26'] },
  { 'sala': 'cuevas-08.tmj', 'tiles': ['Y@15', 'Y@30'] },

  # --- Arrozales: barro + 1 compuerta extra
  { 'sala': 'arrozales-03.tmj', 'tiles': ['U@20', 'U@21', 'U@22', 'U@40'] },
  { 'sala': 'arrozales-05.tmj', 'tiles': ['U@18', 'U@30'] },

  # --- Ciudad: alarmas en 2 más
  { 'sala': 'ciudad-02.tmj', 'tiles': ['N@25'], 'props': { 'alarma-refuerzos': 'samurai' } },
  { 'sala': 'ciudad-07.tmj', 'tiles': ['N@20', 'N@40'], 'props': { 'alarma-refuerzos': 'samurai,shinobi' } },

  # --- Muralla: sierras en 2 más
  { 'sala': 'muralla-08.tmj', 'tiles': ['C@25'], 'props': { 'sierras': 'v 2 1.6' } },
  { 'sala': 'muralla-10.tmj', 'tiles': ['C@15', 'C@30'], 'props': { 'sierras': 'h 3 1.8; h 3 2.2' } },

  # --- Forja: calor + brasas en más salas
  { 'sala': 'forja-02.tmj', 'tiles': ['E@20', 'E@25'], 'props': { 'calor': 1 } },
  { 'sala': 'forja-04.tmj', 'tiles': ['E@18', 'E@22', 'E@26'], 'props': { 'calor': 2 } },
  { 'sala': 'forja-07.tmj', 'tiles': ['E@15', 'E@30'], 'props': { 'calor': 3 } },

  # --- Santuario: más ofudas con patrones distintos por sala
  { 'sala': 'santuario-05.tmj', 'tiles': ['O@18', 'O@22'], 'props': { 'ofuda': 'u-chi-kaku' } },
  { 'sala': 'santuario-08.tmj', 'tiles': ['O@15', 'O@25'], 'props': { 'ofuda': 'sho-u-sho' } },

  # --- Mil torii: pisos fantasma (shakuhachi obligatoria)
  { 'sala': 'torii-02.tmj', 'tiles': ['P@15', 'P@16', 'P@17', 'P@18'] },
  { 'sala': 'torii-08.tmj', 'tiles': ['P@12', 'P@14', 'P@16', 'P@18', 'P@20'] },
]

if __name__ == '__main__':
  print('Autoring F2 — tanda 2:')
  for entry in PLAN:
    try: aplicar(entry)
    except FileNotFoundError: print(f'  {entry["sala"]}: NO EXISTE, skip')
    except Exception as ex: print(f'  {entry["sala"]}: ERROR {ex}')
