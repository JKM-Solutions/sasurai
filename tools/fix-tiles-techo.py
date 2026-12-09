#!/usr/bin/env python3
"""Mueve tiles de peligro plantados en el techo (r<2) a la fila sobre el piso real."""
import json
from pathlib import Path

MAPS = Path(__file__).resolve().parent.parent / 'maps'
TID_CHAR = {21:'O', 22:'P', 23:'E', 24:'J', 25:'U', 26:'Y', 27:'C', 28:'N', 29:'Z'}

def piso_real(data, col, w, h):
    for r in range(h - 1, 0, -1):
        if col < w and data[r * w + col] != 0 and data[(r - 1) * w + col] == 0:
            return r
    return None

moved = 0
for f in sorted(MAPS.glob('*.tmj')):
    m = json.loads(f.read_text())
    fg = m['tilesets'][0]['firstgid']
    terreno = next(L for L in m['layers'] if L.get('name') == 'terreno')
    w, h = terreno['width'], terreno['height']
    data = terreno['data']
    cambiados = []
    for i, g in enumerate(data):
        if g == 0: continue
        tid = g - fg
        if tid not in TID_CHAR: continue
        r, c = divmod(i, w)
        if r >= 2: continue
        # buscar piso real en columna c
        piso = piso_real(data, c, w, h)
        if piso is None:
            # columna sin piso; probar vecinas
            for d in [1,-1,2,-2,3,-3]:
                c2 = c + d
                if 0 <= c2 < w:
                    p2 = piso_real(data, c2, w, h)
                    if p2 is not None: c, piso = c2, p2; break
        if piso is None: continue
        destino = piso - 1  # justo arriba del piso
        if destino * w + c >= len(data): continue
        if data[destino * w + c] != 0: continue  # no pisar algo
        data[i] = 0  # borrar del techo
        data[destino * w + c] = g  # poner arriba del piso
        cambiados.append((TID_CHAR[tid], c, destino))
    if cambiados:
        (MAPS / f.name).write_text(json.dumps(m, indent=1, ensure_ascii=False) + '\n')
        moved += len(cambiados)
        print(f'  {f.stem}: {len(cambiados)} → {cambiados[:5]}')
print(f'Total movidos: {moved}')
