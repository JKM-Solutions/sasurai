#!/bin/bash
# feel-zonas.sh: recorre una sala de cada tema y mide capas de parallax + partículas ambient (A y B del checklist)
cd ~/Proyectos/sasurai
export FOTOS=${FOTOS:-/tmp/feel-fotos}
J="timeout 40 node tools/jugar/jugar.mjs --tab feelz"
$J nuevo bosque-01 >/dev/null 2>&1
for par in aldea:camino-del-exilio bambu:bosque-00 cueva:cuevas-00 arrozal:arrozales-00 ciudad:ciudad-00 dojo:arena-00 castillo:muralla-00 nieve:paso-00 templo:santuario-00 torii:torii-00 minas:forja-00 sumergida:sumergida-00 tinta:abismo-00 casa:casa-del-farol; do
  t=${par%%:*}; s=${par##*:}
  $J ir $s >/dev/null 2>&1; $J paso "!attack:1" 1 >/dev/null 2>&1; $J paso "" 200 >/dev/null 2>&1
  r=$($J js "JSON.stringify({sala:dev.cur.key,capas:window.__feel.capas.dibujadas.length,ambTipos:window.__feel.ambient.tipos.length,vivas:window.__feel.ambient.vivas})" 2>&1 | tail -1)
  echo "$t $r"
  [ -n "$FOTO" ] && $J foto z-$t >/dev/null 2>&1
done
