#!/usr/bin/env python3
"""Mueve vasijas/lecturas flotantes al piso real."""
import json
from pathlib import Path
MAPS = Path(__file__).resolve().parent.parent / 'maps'

# (sala, nombre, y_destino)
FIXES = [
    ('campanario.tmj', '30', 496),
    ('bosque-07.tmj',  '30', 480),
    ('bosque-08.tmj',  '30', 480),
    ('cuevas-09.tmj',  '30', None),   # piso en y=0, está en un techo invertido; skip
    ('paso-17.tmj',    '80', 512),
    ('forja-02.tmj',   '30', None),   # también cuelga del techo
]

for sala, nom, y_dest in FIXES:
    if y_dest is None:
        # borrar la vasija flotante del techo (mejor que dejarla inválida)
        m = json.loads((MAPS / sala).read_text())
        for L in m.get('layers', []):
            if L.get('type') != 'objectgroup': continue
            L['objects'] = [o for o in L.get('objects', []) if not (o.get('name') == nom and (o.get('type') or o.get('class')) == 'vasija')]
        (MAPS / sala).write_text(json.dumps(m, indent=1, ensure_ascii=False) + '\n')
        print(f'  {sala}: vasija «{nom}» borrada (flotante en techo sin piso)')
        continue
    m = json.loads((MAPS / sala).read_text())
    cambiado = False
    for L in m.get('layers', []):
        if L.get('type') != 'objectgroup': continue
        for o in L.get('objects', []):
            if o.get('name') == nom and (o.get('type') or o.get('class')) == 'vasija':
                o['y'] = y_dest; cambiado = True
    if cambiado:
        (MAPS / sala).write_text(json.dumps(m, indent=1, ensure_ascii=False) + '\n')
        print(f'  {sala}: vasija «{nom}» → y={y_dest}')
