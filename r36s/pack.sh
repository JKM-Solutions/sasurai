#!/bin/sh
# arma r36s/game/ con el bundle del juego (extraído de ../index.html), el shim y los recursos externos
set -e
cd "$(dirname "$0")"; mkdir -p game
python3 - <<'PY'
import re
h=open('../index.html').read()
m=re.findall(r'<script[^>]*>([\s\S]*?)</script>',h); open('game/bundle.js','w').write(max(m,key=len))
PY
if [ -n "$LITE" ]; then sed -i "s/let quality = 1,/let quality = 0,/; s/^let resLevel = 0;/let resLevel = ${RES:-1};/" game/bundle.js; echo "bundle LITE: sin bloom, resolución nivel ${RES:-1}"; fi
cp src/shim.js game/shim.js; cp src/bake.js game/bake.js; cp src/audio.js game/audio.js
[ -e game/fondos ] || ln -s ../../fondos game/fondos
[ -e game/audio ] || ln -s ../../audio game/audio
echo "game/ listo ($(wc -c < game/bundle.js) bytes de bundle)"
