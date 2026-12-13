#!/usr/bin/env python3
"""Lista salas con nombres sospechosos: títulos repetidos, sufijos numerales (II, III), y
términos que remiten a otros juegos o fuera del Japón feudal. Sale con 1 si hay algo.
Uso: python3 tools/originalidad.py"""
import glob, json, os, re, sys, collections
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOSPECHOSOS = ['hongos azules', 'vagoneta', 'tranvía', 'yeti', 'cabra-nieve', 'hallownest', 'crossroads',
               'greenpath', 'deepnest', 'mantis', 'crystal peak', 'knight', 'hornet', 'pharloom']
tit = collections.defaultdict(list); malos = []
for f in sorted(glob.glob(os.path.join(raiz, 'maps', '*.tmj'))):
    d = json.load(open(f, encoding='utf-8'))
    p = {x['name']: x['value'] for x in d.get('properties', [])}
    n = p.get('nombre', ''); b = os.path.basename(f)
    tit[n].append(b)
    if re.search(r'\b(II|III|IV|V)\b|\s\d+$', n): malos.append((b, n, 'sufijo numeral'))
    for s in SOSPECHOSOS:
        if s in n.lower(): malos.append((b, n, f'término sospechoso "{s}"'))
    for l in d['layers']:
        if l.get('type') == 'objectgroup':
            for o in l['objects']:
                if o.get('type') == 'enemigo' and o.get('name') in ('yeti', 'cabra-nieve'):
                    malos.append((b, o['name'], 'enemigo con nombre ajeno al folklore japonés')); break
for n, fs in tit.items():
    if len(fs) > 1: malos.append((', '.join(fs), n, 'título repetido'))
for b, n, m in malos: print(f'{b}: "{n}" — {m}')
print(f'{len(malos)} sospechas')
sys.exit(1 if malos else 0)
