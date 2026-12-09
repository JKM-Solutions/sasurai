#!/usr/bin/env python3
"""F2 tanda 3: sumergida, abismo, torii + kagos restantes."""
import json
from pathlib import Path
MAPS = Path(__file__).resolve().parent.parent / 'maps'
CHAR_TO_ID = { '#':0, '^':1, 'B':2, 'p':3, 'S':4, 'D':5, 'H':6, 'R':7, 'e':8, 'f':9,
               'X':10, 'G':11, 'L':12, 'M':13, 'W':14, 'K':15, 'A':16, 'V':17, 'T':18,
               'I':19, 'Q':20, 'O':21, 'P':22, 'E':23, 'J':24, 'U':25, 'Y':26, 'C':27, 'N':28, 'Z':29 }
def cargar(s): return json.loads((MAPS / s).read_text())
def guardar(s, m): (MAPS / s).write_text(json.dumps(m, indent=1, ensure_ascii=False) + '\n')
def piso_real(grid, col, w, h):
    for r in range(h - 1, 0, -1):
        if col < w and grid[r * w + col] != 0 and grid[(r - 1) * w + col] == 0:
            return r
    return None
def aplicar(e):
    sala = e['sala']; m = cargar(sala)
    firstgid = m['tilesets'][0]['firstgid']
    terreno = next(L for L in m['layers'] if L.get('name') == 'terreno')
    w, h = terreno['width'], terreno['height']; grid = terreno['data']
    put = 0
    for spec in e.get('tiles', []):
        ch, coords = spec.split('@')
        if ',' in coords: c, r = map(int, coords.split(','))
        else:
            c = int(coords); piso = piso_real(grid, c, w, h)
            r = piso - 1 if piso else h - 2
        idx = r * w + c
        if idx < len(grid): grid[idx] = firstgid + CHAR_TO_ID[ch]; put += 1
    props = m.setdefault('properties', [])
    for k, v in e.get('props', {}).items():
        ex = next((p for p in props if p['name'] == k), None)
        t = 'bool' if isinstance(v, bool) else 'int' if isinstance(v, int) and not isinstance(v, bool) else 'string'
        if ex: ex['type'] = t; ex['value'] = v
        else: props.append({'name': k, 'type': t, 'value': v})
    guardar(sala, m); print(f'  {sala}: {put} tiles, props={list(e.get("props",{}).keys())}')

PLAN = [
  # Sumergida: pisos fantasma + 1 kago
  { 'sala': 'sumergida-03.tmj', 'tiles': ['P@18', 'P@19', 'P@20', 'P@21'] },
  { 'sala': 'sumergida-07.tmj', 'tiles': ['P@14', 'P@16', 'P@18'] },
  { 'sala': 'sumergida-01.tmj', 'tiles': ['Z@10'], 'props': { 'kago-nombre': 'Sumergida · superficie' } },
  # Abismo: pisos fantasma (sin flauta → caés)
  { 'sala': 'abismo-01.tmj', 'tiles': ['P@15', 'P@16', 'P@17', 'P@18', 'P@19'] },
  { 'sala': 'abismo-03.tmj', 'tiles': ['P@12', 'P@14', 'P@16', 'P@18', 'P@20'] },
  # Mil torii: extra barro + espinas de tinta (ya existen); sólo kago
  { 'sala': 'torii-00.tmj', 'tiles': ['Z@5'], 'props': { 'kago-nombre': 'Torii · entrada' } },
  # Forja interior: calor fuerte en forja-08
  { 'sala': 'forja-08.tmj', 'tiles': ['E@18', 'E@22', 'E@26'], 'props': { 'calor': 4 } },
  # Más bosque bambú obligatorio
  { 'sala': 'bosque-08.tmj', 'tiles': ['J@15', 'J@22', 'J@35'] },
  { 'sala': 'bosque-11.tmj', 'tiles': ['J@18', 'J@28'] },
  # Más santuario con ofudas largos
  { 'sala': 'santuario-01.tmj', 'tiles': ['O@18', 'O@22', 'O@26'], 'props': { 'ofuda': 'sho-kaku-chi' } },
  { 'sala': 'santuario-12.tmj', 'tiles': ['O@15', 'O@20', 'O@25'], 'props': { 'ofuda': 'u-sho-u' } },
  # Muralla con sierras extra
  { 'sala': 'muralla-02.tmj', 'tiles': ['C@25'], 'props': { 'sierras': 'h 2 1.4' } },
  { 'sala': 'muralla-11.tmj', 'tiles': ['C@18'], 'props': { 'sierras': 'v 3 2.5' } },
  # Ciudad extra alarmas
  { 'sala': 'ciudad-13.tmj', 'tiles': ['N@25'], 'props': { 'alarma-refuerzos': 'ninja' } },
  { 'sala': 'ciudad-18.tmj', 'tiles': ['N@15', 'N@30'], 'props': { 'alarma-refuerzos': 'samurai,shinobi' } },
  # Cuevas platafomas extras
  { 'sala': 'cuevas-06.tmj', 'tiles': ['Y@15', 'Y@18', 'Y@21'] },
  { 'sala': 'cuevas-10.tmj', 'tiles': ['Y@20', 'Y@23', 'Y@26'] },
  # Arrozales barro + compuertas extra
  { 'sala': 'arrozales-06.tmj', 'tiles': ['U@22', 'U@24', 'U@26'] },
  { 'sala': 'arrozales-07.tmj', 'tiles': ['U@15', 'U@20', 'U@25'] },
]
for e in PLAN:
    try: aplicar(e)
    except FileNotFoundError: print(f'  {e["sala"]}: NO EXISTE')
    except Exception as ex: print(f'  {e["sala"]}: ERROR {ex}')
