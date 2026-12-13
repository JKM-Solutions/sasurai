#!/usr/bin/env python3
"""Quita enemigos duplicados (mismo nombre, x, y) dentro de una misma capa de objetos en maps/*.tmj.
Uso: python3 tools/dedup-enemigos.py [--dry]"""
import glob, json, os, sys
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dry = '--dry' in sys.argv
total, salas = 0, []
for f in sorted(glob.glob(os.path.join(raiz, 'maps', '*.tmj'))):
    txt = open(f, encoding='utf-8').read()
    d = json.loads(txt)
    n = 0
    for capa in d['layers']:
        if capa.get('type') != 'objectgroup': continue
        vistos, nuevos = set(), []
        for o in capa['objects']:
            if o.get('type') == 'enemigo':
                k = (o.get('name'), o.get('x'), o.get('y'))
                if k in vistos: n += 1; continue
                vistos.add(k)
            nuevos.append(o)
        capa['objects'] = nuevos
    if n:
        salas.append((os.path.basename(f), n)); total += n
        if not dry:
            ind = 1 if txt.startswith('{\n "') else 2
            open(f, 'w', encoding='utf-8').write(json.dumps(d, indent=ind, ensure_ascii=False) + ('\n' if txt.endswith('\n') else ''))
for s, n in salas: print(f'{s}: -{n}')
print(f'{len(salas)} salas, {total} enemigos duplicados {"detectados" if dry else "eliminados"}')
