#!/usr/bin/env python3
"""Economía de Sasurai: cuánto mon entra por zona (vasijas, enemigos, jefes) y cuánto se puede gastar, antes y después del ajuste.
   python3 tools/economia.py   → imprime la tabla y escribe docs/economia.md
Los parámetros reales viven en src/js/69-economia.js (ECON); acá se copian para el cálculo."""
import json, glob, re, collections
from pathlib import Path
R = Path(__file__).resolve().parent.parent
ZMON = {'aldea': (3, 5), 'bosque': (4, 7), 'cuevas': (5, 8), 'arrozales': (5, 9), 'ciudad': (6, 10), 'muralla': (7, 11), 'forja': (8, 12), 'paso': (8, 13), 'santuario': (9, 14), 'sumergida': (9, 14), 'abismo': (10, 16), 'torii': (0, 0), 'arena': (6, 10), 'camino': (3, 5)}
ID = {'Camino del exilio': 'camino', 'Aldea quemada': 'aldea', 'Bosque de bambú': 'bosque', 'Cuevas del pozo': 'cuevas', 'Arrozales anegados': 'arrozales', 'Ciudad del castillo': 'ciudad', 'Arena de los kenshi': 'arena',
      'Muralla y torre del castillo': 'muralla', 'Paso nevado': 'paso', 'Santuario del maestro': 'santuario', 'Mil torii': 'torii', 'Forja de Kanemori': 'forja', 'Aldea sumergida': 'sumergida', 'Del otro lado': 'abismo'}
ORDEN = ['camino', 'aldea', 'bosque', 'cuevas', 'arrozales', 'ciudad', 'muralla', 'paso', 'santuario', 'arena', 'forja', 'sumergida', 'torii', 'abismo']
FACTOR = {'camino': .35, 'aldea': .40, 'bosque': .55, 'cuevas': .65, 'arrozales': .70, 'ciudad': .80, 'arena': 1, 'muralla': .90, 'paso': 1, 'santuario': 1.1, 'torii': 1, 'forja': 1, 'sumergida': 1, 'abismo': 1.2}
PRECIOS = 3.5
JEFES = collections.Counter()   # jefes por zona (escenas jefe-*)
vas = collections.Counter(); ene = collections.Counter(); ashi = collections.Counter(); oni = collections.Counter()
for f in glob.glob(str(R / 'maps/*.tmj')):
    m = json.load(open(f)); z = ID[next(p['value'] for p in m.get('properties', []) if p['name'] == 'zona')]
    for l in m['layers']:
        if l['type'] == 'objectgroup':
            for o in l['objects']:
                t = o.get('type') or o.get('class')
                if t == 'vasija':
                    try: vas[z] += int(o['name'])
                    except ValueError: pass
                elif t == 'enemigo': ene[z] += 1
                elif t == 'escena' and (o['name'].startswith('jefe-') or o['name'] == 'capitan'): JEFES[z] += 1
        elif l['type'] == 'tilelayer' and l['name'] != 'terreno':
            pass
def antes(z): mid = sum(ZMON[z]) / 2; return vas[z] + ene[z] * mid + JEFES[z] * 40
def ahora(z): mid = sum(ZMON[z]) / 2; return (vas[z] + ene[z] * mid + JEFES[z] * 40) * FACTOR[z]
# gastos disponibles por zona (precios base × PRECIOS)
KOS = {'aldea': 30 + 8 * 6 + 100 + 60 + 40 + 50 + 80}                # mapa, 6 rumores, fragmento, 3 omamori, cordón
MAPAS = {'bosque': 40, 'cuevas': 45, 'arrozales': 45, 'ciudad': 60, 'muralla': 60, 'forja': 55, 'paso': 70, 'santuario': 80, 'sumergida': 70, 'torii': 60, 'arena': 30, 'abismo': 90}
EXTRA = {'ciudad': 220, 'paso': 260}
gasto = collections.Counter(); gasto.update(KOS); gasto.update(MAPAS); gasto.update(EXTRA)
filas = []; ca = cn = cg = cgn = 0
out = ['# Economía (modelo de ingreso y gasto)\n', 'Generado por `tools/economia.py`. Ingreso = vasijas + enemigos (promedio de la zona) + jefes (40), sin contar el redondeo ni los amuletos que alteran las monedas. «Antes» es la economía previa al ajuste; «ahora» aplica los factores de `ECON` (src/js/69-economia.js) y los precios ×%.1f.\n' % PRECIOS,
       '| Zona | Ingreso antes | Ingreso ahora | Acumulado ahora | Gasto disponible ahora (acum.) | Se puede comprar |\n|---|---|---|---|---|---|']
for z in ORDEN:
    a, n = antes(z), ahora(z); ca += a; cn += n; cg += gasto[z] * PRECIOS
    out.append(f'| {z} | {a:.0f} | {n:.0f} | {cn:.0f} | {cg:.0f} | {min(100, 100 * cn / cg) if cg else 100:.0f} % |')
out += ['', f'**Total del juego:** ingreso antes {ca:.0f} · ahora {cn:.0f} · gasto en tiendas hoy {cg:.0f} (×{PRECIOS}).',
        'Fuera de las tiendas actuales quedan por venir: mejoras de espada, más amuletos, herramientas, viaje rápido; ahí está el sumidero que falta (ver docs/plan-implementacion.md).',
        '', '**Antes del ajuste:** sólo en la Aldea entraban ~%.0f mon y el primer baúl costaba ~%.0f: se compraba casi todo en un par de salas.' % (antes('aldea') + antes('camino'), KOS['aldea'])]
print('\n'.join(out)); (R / 'docs/economia.md').write_text('\n'.join(out) + '\n')
