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
# Redirigir tono/ruido/metal al synth C (window.__sfx_*) por python: sed con destructurado largo se complica.
python3 - <<'PY'
import re
src = open('game/bundle.js').read()
PATCH = [
  (r"function tono\(out, t, \{ f0, f1 = f0, dur = \.1, tipo = 'sine', vol = \.3, ataque = \.004 \}\) \{",
    "if(window.__lite&&window.__sfx_tono){__sfx_tono(f0,f1,dur,tipo,vol,ataque,window.__sfx_pan||0);return;}"),
  (r"function ruido\(out, t, \{ dur = \.1, vol = \.3, filtro = 'bandpass', f0 = 1000, f1 = f0, q = 1, ataque = \.003 \}\) \{",
    "if(window.__lite&&window.__sfx_ruido){__sfx_ruido(f0,f1,dur,vol,filtro,q,ataque,window.__sfx_pan||0);return;}"),
  (r"function metal\(out, t, \{ f = 1200, dur = \.3, vol = \.2, razon = 1\.41, indice = 3 \}\) \{",
    "if(window.__lite&&window.__sfx_metal){__sfx_metal(f,dur,vol,razon,indice,window.__sfx_pan||0);return;}"),
  (r"function sfx\(name, pan\) \{", "window.__sfx_pan=pan||0;"),
]
out = src; applied = 0
for p, ins in PATCH:
  new, n = re.subn('(' + p + ')', r'\1' + ins, out, count=1)
  if n == 1: out = new; applied += 1
  else: print('NO MATCH:', p[:60])
open('game/bundle.js', 'w').write(out)
print(f'parches: {applied}/4')
PY
cp src/shim.js game/shim.js; cp src/bake.js game/bake.js; cp src/audio.js game/audio.js
[ -e game/fondos ] || ln -s ../../fondos game/fondos
[ -e game/audio ] || ln -s ../../audio game/audio
echo "game/ listo ($(wc -c < game/bundle.js) bytes de bundle)"
