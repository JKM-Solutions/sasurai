#!/bin/bash
cd ~/Proyectos/sasurai; export CDP_PORT=9777
for z in "$@"; do
  n=$(echo "$z" | tr ' ' '_' | iconv -f utf8 -t ascii//TRANSLIT)
  timeout 900 node scratchpad/critico-medir.mjs "$z" > scratchpad/r3/m-$n.json 2> scratchpad/r3/m-$n.err
  echo "$z -> $(wc -c < scratchpad/r3/m-$n.json) bytes" >> scratchpad/r3/progreso.txt
done
echo FIN >> scratchpad/r3/progreso.txt
