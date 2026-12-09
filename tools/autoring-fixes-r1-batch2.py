#!/usr/bin/env python3
"""Fixes r1 batch 2: pisos fantasma sin prop ofuda, más densidad de peligros."""
import json
from pathlib import Path
MAPS = Path(__file__).resolve().parent.parent / 'maps'
CHAR_TO_ID = {'J':24, 'O':21, 'P':22, 'C':27, 'E':23, 'N':28}

def cargar(s): return json.loads((MAPS / s).read_text())
def guardar(s, m): (MAPS / s).write_text(json.dumps(m, indent=1, ensure_ascii=False) + '\n')
def piso_real(data, col, w, h):
    for r in range(h - 1, 0, -1):
        if col < w and data[r * w + col] != 0 and data[(r - 1) * w + col] == 0:
            return r
    return None

def addprop(sala, k, v):
    m = cargar(sala); ps = m.setdefault('properties', [])
    ex = next((p for p in ps if p['name']==k), None)
    t = 'bool' if isinstance(v, bool) else 'int' if isinstance(v, int) else 'string'
    if ex: ex['type']=t; ex['value']=v
    else: ps.append({'name':k,'type':t,'value':v})
    guardar(sala, m)

def plantar(sala, char, col):
    m = cargar(sala); fg = m['tilesets'][0]['firstgid']
    terreno = next(L for L in m['layers'] if L.get('name') == 'terreno')
    w, h = terreno['width'], terreno['height']
    piso = piso_real(terreno['data'], col, w, h)
    if piso is None: return False
    row = piso - 1
    if 0 <= row*w+col < len(terreno['data']) and terreno['data'][row*w+col] == 0:
        terreno['data'][row*w+col] = fg + CHAR_TO_ID[char]
    guardar(sala, m); return True

# Prop ofuda en salas con piso fantasma (torii/sumergida/abismo)
for sala, patron in [('torii-02', 'sho-chi-sho'), ('torii-05', 'kaku-u-kaku'), ('torii-08', 'chi-sho-chi-sho'),
                     ('sumergida-03', 'u-sho-u'), ('sumergida-07', 'sho-u-kaku'),
                     ('abismo-01', 'chi-chi-chi'), ('abismo-03', 'u-u-u')]:
    addprop(f'{sala}.tmj', 'ofuda', patron)
print('Prop ofuda en 7 salas con P (torii/sumergida/abismo)')

# Más densidad de peligros firma en zonas con poca
# Muralla: 4 sierras más en salas distintas
for sala, col, prop in [('muralla-03', 20, 'h 3 2'), ('muralla-04', 25, 'v 2 1.6'),
                        ('muralla-06', 15, 'h 2 1.5'), ('muralla-09', 20, 'v 3 2.2')]:
    plantar(f'{sala}.tmj', 'C', col)
    addprop(f'{sala}.tmj', 'sierras', prop)
print('Muralla: 4 sierras extras')

# Santuario: ofudas extras en más salas
for sala, col, patron in [('santuario-03', 20, 'sho-sho-chi'), ('santuario-06', 18, 'kaku-chi-u'),
                          ('santuario-11', 22, 'u-kaku-sho-chi')]:
    plantar(f'{sala}.tmj', 'O', col)
    addprop(f'{sala}.tmj', 'ofuda', patron)
print('Santuario: 3 ofudas extras + patrones')

# Forja: calor en más salas + brasas donde no habían
for sala, col, calor in [('forja-00', 15, 1), ('forja-03', 20, 2), ('forja-06', 18, 3)]:
    plantar(f'{sala}.tmj', 'E', col)
    addprop(f'{sala}.tmj', 'calor', calor)
print('Forja: 3 brasas + calor en forja-00/03/06')

# Paso: viento extra en más salas
for sala, viento in [('paso-04', 30), ('paso-08', -30), ('paso-13', 40), ('paso-17', -35)]:
    addprop(f'{sala}.tmj', 'viento', viento)
print('Paso: viento en 4 salas más')
