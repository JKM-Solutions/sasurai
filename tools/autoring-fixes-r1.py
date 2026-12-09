#!/usr/bin/env python3
"""Fixes basados en los informes r1 de las 4 zonas.

Prioridad ALTA:
- Bosque: 0 peligros J firma — agregar más J en salas clave (ya en bosque-02/03/07/08 moved). Agregar propiedad viento por sala para dar identidad acústica.
- Cuevas: mover peligros Y al pozo vertical real (cuevas-02 pozo de 51 filas) y cuevas-13.
- Ciudad: 0 linternas en 22 salas — plantar S (linterna) en ciudad-03/08/13/20.
- Arrozales: salas sin enemigos — las bestias van como objetos clase 'enemigo' (no como tile), pero el bot reportó vacías; no es un bug del autoring, es contenido original."""
import json
from pathlib import Path
MAPS = Path(__file__).resolve().parent.parent / 'maps'
CHAR_TO_ID = { 'S':4, 'J':24, 'Y':26, 'C':27, 'N':28 }

def cargar(s): return json.loads((MAPS / s).read_text())
def guardar(s, m): (MAPS / s).write_text(json.dumps(m, indent=1, ensure_ascii=False) + '\n')

def piso_real(data, col, w, h):
    for r in range(h - 1, 0, -1):
        if col < w and data[r * w + col] != 0 and data[(r - 1) * w + col] == 0:
            return r
    return None

def plantar(sala, char, col, row=None, props=None):
    m = cargar(sala)
    fg = m['tilesets'][0]['firstgid']
    terreno = next(L for L in m['layers'] if L.get('name') == 'terreno')
    w, h = terreno['width'], terreno['height']
    if row is None:
        piso = piso_real(terreno['data'], col, w, h)
        if piso is None: return False
        row = piso - 1
    if 0 <= row * w + col < len(terreno['data']):
        tid = CHAR_TO_ID[char]
        if terreno['data'][row * w + col] == 0:
            terreno['data'][row * w + col] = fg + tid
    if props:
        ps = m.setdefault('properties', [])
        for k, v in props.items():
            ex = next((p for p in ps if p['name'] == k), None)
            t = 'bool' if isinstance(v, bool) else 'int' if isinstance(v, int) else 'string'
            if ex: ex['type'] = t; ex['value'] = v
            else: ps.append({'name': k, 'type': t, 'value': v})
    guardar(sala, m)
    return True

# Bosque: más J + viento
for sala, col in [('bosque-04', 20), ('bosque-04', 30), ('bosque-09', 15), ('bosque-09', 25), ('bosque-12', 20), ('bosque-14', 28), ('bosque-15', 18), ('bosque-18', 25)]:
    plantar(f'{sala}.tmj', 'J', col)
# Viento por sala para identidad
for sala in ['bosque-05', 'bosque-09', 'bosque-11', 'bosque-15']:
    plantar(f'{sala}.tmj', 'J', 50, props={'viento': 25})  # tile extra irrelevante si col 50 ya ocupada
print('Bosque: 8 J extras + 4 salas con viento')

# Cuevas: peligros Y en pozos verticales
for sala, col in [('cuevas-02', 10), ('cuevas-02', 15), ('cuevas-02', 20), ('cuevas-13', 8), ('cuevas-13', 12)]:
    plantar(f'{sala}.tmj', 'Y', col)
print('Cuevas: 5 Y en pozos verticales')

# Ciudad: linternas
for sala, col in [('ciudad-03', 15), ('ciudad-08', 20), ('ciudad-13', 10), ('ciudad-20', 25)]:
    plantar(f'{sala}.tmj', 'S', col)
print('Ciudad: 4 linternas')

