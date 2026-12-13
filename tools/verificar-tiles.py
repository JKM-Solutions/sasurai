#!/usr/bin/env python3
"""Cuenta tiles peligrosos (sierra, barro, tinta, cristal...) pintados por sala en maps/*.tmj.
Uso: python3 tools/verificar-tiles.py [clase ...]   (por defecto sierra barro tinta cristal)
Sirve para comprobar que lo plantado en Tiled existe de verdad en la rejilla."""
import json, glob, sys, collections, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ts = json.load(open(f'{root}/maps/tiles.tsj'))
cls = {t['id']: (t.get('type') or t.get('class')) for t in ts['tiles']}
want = set(sys.argv[1:]) or {'sierra', 'barro', 'tinta', 'cristal'}
tot = collections.Counter()
for f in sorted(glob.glob(f'{root}/maps/*.tmj')):
    d = json.load(open(f)); c = collections.Counter()
    for l in d['layers']:
        if l['type'] == 'tilelayer':
            for g in l['data']:
                k = cls.get((g & 0x1fffffff) - 1)
                if k in want: c[k] += 1
    if c:
        print(os.path.basename(f), dict(c)); tot.update(c)
print('TOTAL', dict(tot))
