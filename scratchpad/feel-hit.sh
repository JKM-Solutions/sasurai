#!/bin/bash
# feel-hit.sh: pega a un enemigo y mide hit-stop, kick, flash, chispas, sub-bass (checklist C)
cd ~/Proyectos/sasurai; export FOTOS=${FOTOS:-/tmp/feel-fotos}
J="timeout 60 node tools/jugar/jugar.mjs --tab feelh"
$J nuevo arrozales-03 >/dev/null 2>&1
$J js "(()=>{const e=dev.enemies.find(q=>q.id==='kappa-joven'&&q.y>200)||dev.enemies[2];const p=dev.p;p.x=e.x-14;p.y=e.y+e.h-p.h-1;p.face=1;e.hp=9;return e.id})()" 2>&1 | tail -1
$J paso "!attack:1" 1 >/dev/null 2>&1
for i in $(seq 1 14); do
  r=$($J js "JSON.stringify({hs:+dev.hitstop.toFixed(3),hit:window.__feel.hit.ultimo,n:window.__feel.hit.n,kick:window._camKick,sub:window.__feel.sub.ultimo,flash:dev.enemies.map(e=>e.hurt).filter(h=>h>0)})" 2>&1 | tail -1)
  case "$r" in *'"n":0'*) $J paso "" 1 >/dev/null 2>&1;; *) echo "frame $i: $r"; break;; esac
done
