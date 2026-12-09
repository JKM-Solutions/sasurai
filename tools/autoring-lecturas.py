#!/usr/bin/env python3
"""Autoring F5: planta objetos lectura en maps, apoyadas sobre piso.
Busca el piso REAL: primer tile sólido desde abajo con aire arriba."""
import json
from pathlib import Path

MAPS = Path(__file__).resolve().parent.parent / 'maps'

def cargar(sala): return json.loads((MAPS / sala).read_text())
def guardar(sala, m): (MAPS / sala).write_text(json.dumps(m, indent=1, ensure_ascii=False) + '\n')

def piso_real(grid, col, w, h):
    """Primera fila (desde abajo) donde grid[r,c]==sólido Y grid[r-1,c]==aire."""
    for r in range(h - 1, 0, -1):
        if col < w and grid[r * w + col] != 0 and grid[(r - 1) * w + col] == 0:
            return r
    return None

PLAN = [
  ('aldea-mercado.tmj', 'aldea-ninos', 25),
  ('bosque-04.tmj', 'bosque-maestro', 30),
  ('cuevas-07.tmj', 'cuevas-madre', 20),
  ('arrozales-08.tmj', 'arrozal-presa', 25),
  ('ciudad-10.tmj', 'ciudad-canto', 18),
  ('muralla-04.tmj', 'muralla-guardia', 22),
  ('paso-14.tmj', 'paso-ermita', 15),
  ('santuario-05.tmj', 'santuario-sello', 30),
  ('torii-06.tmj', 'torii-advertencia', 20),
  ('forja-03.tmj', 'forja-kane', 20),
  ('sumergida-05.tmj', 'sumergida-hoja', 20),
  ('abismo-02.tmj', 'otro-nada', 15),
  ('arena-01.tmj', 'arena-maestro', 15),
]

def plantar(sala, lectura_id, col):
    m = cargar(sala)
    terreno = next(L for L in m['layers'] if L.get('name') == 'terreno')
    w, h = terreno['width'], terreno['height']
    piso = piso_real(terreno['data'], col, w, h)
    # Si la columna no tiene piso real, probar vecinas
    if piso is None:
        for d in [1, -1, 2, -2, 3, -3, 4, -4]:
            c2 = col + d
            if 0 <= c2 < w:
                p = piso_real(terreno['data'], c2, w, h)
                if p is not None: col, piso = c2, p; break
    if piso is None:
        print(f'  {sala}: SIN PISO en columna {col}, skip'); return
    x = col * 16 + 8; y = piso * 16
    objs = next((L for L in m['layers'] if L.get('type') == 'objectgroup' and L.get('name') == 'objetos'), None)
    if not objs:
        nid = max([L['id'] for L in m['layers']] + [0]) + 1
        objs = {'type': 'objectgroup', 'id': nid, 'name': 'objetos', 'objects': [], 'opacity': 1, 'visible': True, 'x': 0, 'y': 0}
        m['layers'].append(objs)
    # Si ya existía, actualizar su posición
    prev = next((o for o in objs['objects'] if o.get('name') == lectura_id), None)
    if prev:
        prev['x'] = x; prev['y'] = y
    else:
        nid = max([o.get('id', 0) for o in objs['objects']] + [m.get('nextobjectid', 1)])
        m['nextobjectid'] = nid + 1
        objs['objects'].append({'id': nid, 'name': lectura_id, 'type': 'lectura', 'x': x, 'y': y, 'width': 0, 'height': 0, 'rotation': 0, 'visible': True})
    guardar(sala, m)
    print(f'  {sala}: «{lectura_id}» en ({x},{y}) [col {col}, row {piso}]')

for sala, lid, col in PLAN:
    try: plantar(sala, lid, col)
    except FileNotFoundError: print(f'  {sala}: NO EXISTE, skip')
    except Exception as ex: print(f'  {sala}: ERROR {ex}')
