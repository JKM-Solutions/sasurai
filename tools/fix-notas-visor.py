#!/usr/bin/env python3
"""Fixes para las notas del visor:
 - Brasa de cementerio: borrada (fuera de contexto de zona)
 - Pozo del mercado: agregar agua W en el fondo para que tenga coherencia
 - Cuevas-03 (Y sueltas): secuencia continua"""
import json
from pathlib import Path
MAPS = Path(__file__).resolve().parent.parent / 'maps'

def cargar(s): return json.loads((MAPS / s).read_text())
def guardar(s, m): (MAPS / s).write_text(json.dumps(m, indent=1, ensure_ascii=False) + '\n')

# 1) borrar brasas de aldea-cementerio (col 12-13 row 10)
m = cargar('aldea-cementerio.tmj')
terreno = next(L for L in m['layers'] if L.get('name') == 'terreno')
w = terreno['width']; fg = m['tilesets'][0]['firstgid']
brasa_gid = fg + 23
cambios = 0
for i, g in enumerate(terreno['data']):
    if g == brasa_gid:
        r, c = divmod(i, w)
        # dejar solo las de la aldea-quemada en la ruta principal, no estas que molestan
        if 9 <= c <= 15 and r <= 11:
            terreno['data'][i] = 0; cambios += 1
guardar('aldea-cementerio.tmj', m)
print(f'aldea-cementerio: {cambios} brasas quitadas del camino principal')

# 2) pozo del mercado: agregar agua W (gid fg+14) en el fondo
m = cargar('plaza-del-mercado.tmj')
terreno = next(L for L in m['layers'] if L.get('name') == 'terreno')
w = terreno['width']; fg = m['tilesets'][0]['firstgid']
agua_gid = fg + 14
# user marcó (346,227) → col 21 row 14. Piso rajado en row 15. Agregamos agua en row 14 cols 20-22
for c in [20, 21, 22]:
    for r in [14, 15, 16]:
        idx = r * w + c
        if idx < len(terreno['data']) and terreno['data'][idx] == 0:
            terreno['data'][idx] = agua_gid
guardar('plaza-del-mercado.tmj', m)
print('plaza-del-mercado: agua en el pozo (cols 20-22 rows 14-16)')

# 3) cuevas-03: las Y en cols 18, 20, 22 sueltas → cols 18, 19, 20, 21, 22 continuas en la misma fila
m = cargar('cuevas-03.tmj')
terreno = next(L for L in m['layers'] if L.get('name') == 'terreno')
w = terreno['width']; fg = m['tilesets'][0]['firstgid']
fragil_gid = fg + 26
# borrar Ys sueltas y re-plantar continuas
for i, g in enumerate(terreno['data']):
    if g == fragil_gid: terreno['data'][i] = 0
# fila 12, cols 18-22: Y continuas
for c in [18, 19, 20, 21, 22]:
    idx = 12 * w + c
    if idx < len(terreno['data']) and terreno['data'][idx] == 0:
        terreno['data'][idx] = fragil_gid
guardar('cuevas-03.tmj', m)
print('cuevas-03: Y continuas en cols 18-22 fila 12')
