#!/bin/bash
# QA: visita todas las salas y chequea que cargan sin crash
set -e
cd "$(dirname "$0")/.."
# Lista de salas desde sasurai.world (todas las salas disponibles)
SALAS=$(python3 -c "
import json
w = json.load(open('maps/sasurai.world'))
from pathlib import Path
for m in w['maps']:
    print(Path(m['fileName']).stem)
")
TOTAL=$(echo "$SALAS" | wc -l)
OK=0
FAIL=0
FAILS=""
LOG=/tmp/qa-salas.log; : > "$LOG"
echo "QA: $TOTAL salas a visitar"
for sala in $SALAS; do
  export SALA="$sala"
  RES=$(node tools/jugar/jugar.mjs --tab A ir "$sala" 100 100 2>&1 | python3 -c "
import json, sys
try: d = json.load(sys.stdin); print('OK' if d.get('sala') else 'FAIL')
except: print('CRASH')
")
  if [ "$RES" = "OK" ]; then
    OK=$((OK+1))
  else
    FAIL=$((FAIL+1)); FAILS="$FAILS $sala"
    echo "FAIL $sala" >> "$LOG"
  fi
done
echo "Resumen: $OK ok, $FAIL fallos ($TOTAL total)"
[ $FAIL -gt 0 ] && echo "Fallos:$FAILS"
