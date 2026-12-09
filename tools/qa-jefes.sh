#!/bin/bash
# QA de jefes: lee trigger de cada jefe del .tmj y teleporta al jugador dentro para disparar
set -e
cd "$(dirname "$0")/.."
# jefe → sala
declare -A SALA
SALA=(
  [capitan]=aldea-quemada [kappa-dique]=arrozales-09 [hermanos-ninja]=ciudad-05
  [capitan-arcabuces]=ciudad-21 [gran-tanuki]=bosque-06 [tsuchigumo]=cuevas-05
  [madre-onibi]=cuevas-12 [yuki-onna]=paso-06 [gran-tengu]=paso-11
  [daimyo]=muralla-12 [halconero]=muralla-07 [maestro-armas]=arena-01
  [sellado]=abismo-04 [tetsu2]=bosque-19 [tetsu3]=santuario-04
  [umibozu]=sumergida-12 [sargento]=aldea-guardia [oni-fragua]=forja-09
  [kitsune]=torii-11 [maestro]=santuario-14
)
OK=0; FAIL=0; FAILS=""
for jefe in "${!SALA[@]}"; do
  sala=${SALA[$jefe]}
  # leer el trigger del tmj
  COORDS=$(python3 -c "
import json, sys
m = json.load(open('maps/${sala}.tmj'))
for L in m['layers']:
  if L.get('type') != 'objectgroup': continue
  for o in L.get('objects', []):
    nm = o.get('name','')
    if nm == 'jefe-${jefe}' or (nm == '${jefe}' and (o.get('type') or o.get('class')) == 'escena'):
      x = o['x'] + o.get('width',0)/2
      y = o['y'] + o.get('height',0)/2
      print(f'{int(x)} {int(y)}'); sys.exit()
print('250 120')
")
  node tools/jugar/jugar.mjs --tab A ir "$sala" $COORDS > /dev/null 2>&1
  node tools/jugar/jugar.mjs --tab A js "delete dev.save.flags['jefe:$jefe']; delete dev.save.flags['intento:$jefe']; 'ok'" > /dev/null 2>&1
  # algunos triggers requieren moverse un poco
  node tools/jugar/jugar.mjs --tab A paso "right" 30 > /dev/null 2>&1
  RES=$(node tools/jugar/jugar.mjs --tab A js "
    ({ jefe: dev.jefe && dev.jefe.id, enescena: !!dev.escena })" 2>&1 | python3 -c "
import json, sys
try:
  d = json.load(sys.stdin)
  if d['jefe'] or d['enescena']: print('OK')
  else: print('NO-JEFE')
except: print('CRASH')
")
  if [ "$RES" = "OK" ]; then OK=$((OK+1)); printf "%-18s %s OK\n" "$jefe" "$sala";
  else FAIL=$((FAIL+1)); FAILS="$FAILS $jefe"; printf "%-18s %s %s @%s\n" "$jefe" "$sala" "$RES" "$COORDS"; fi
done
echo "---"
echo "$OK ok / $FAIL fail de 20"
