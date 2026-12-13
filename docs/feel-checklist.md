# Checklist de game feel (agente FEEL)

Vara: «peso, mundo vivo, pulido». Todo se hizo con envoltorios (wrappers) nuevos, sin tocar `08-player.js`, `10-loop.js`,
`20-camera.js` ni `07-audio.js`. Mediciones con `scratchpad/feel-zonas.sh` (A, B) y `scratchpad/feel-hit.sh` (C).
Los contadores quedan en `window.__feel` (capas, ambient, hit, sub, trans, idle, polvo, hielo).

## A) Parallax de 5 capas por zona — HECHO 2026-12-13 (`21j-parallax.js`)
- [x] far-3 (0.10) cresta lejanísima/bruma · far-2 (0.20) segunda cordillera + silueta pequeña del motivo · far-1 (0.40) siluetas del motivo
- [x] near-1 (1.00) decorado cercano vivo: cuelga de techos/crece de pisos de la sala (liana, ofuda, carámbano, farol, cadena, alga, espiga, shimenawa…)
- [x] near-2 (1.40) primer plano flotante fuera de foco (hojas, ceniza, copos, burbujas, pétalos…)
- [x] Medido: `window.__feel.capas.dibujadas` = 5 nombres en los 14 temas (aldea, bambú, cueva, arrozal, ciudad, dojo, castillo, nieve, templo, torii, minas, sumergida, tinta, casa).
- Las 4 capas que ya existían (far .25, back .4, mid .55, fg 1.3) siguen debajo; 21e-fondos-ia.js no se tocó.

## B) Ambient constante por zona — HECHO 2026-12-13 (`21k-ambient.js`)
- [x] bambú: hojas con balanceo perlin + luciérnagas · aldea: cenizas en diagonal + brasas titilantes · paso(nieve): copos + vaho del ronin
- [x] arrozal: espigas que se mecen + libélulas · forja(minas): chispas desde yunques + vapor · santuario(templo): ofudas colgando con viento (near-1) + motas
- [x] sumergida: burbujas + polvo lento · torii: pétalos de sakura · cuevas: motas en un rayo de luz + goteo · ciudad: humo de chimeneas + faroles que titilan
- [x] castillo/dojo/casa: motas en rayo de luz · tinta: motas de tinta
- [x] Medido: 14 de 14 temas con partículas vivas (`__feel.ambient.vivas` > 0). Pool fijo de 120 en Float32Array, sin `ctx.filter`, sin alocación por cuadro.

## C) Tajo con peso — HECHO 2026-12-13 (`10b-game-feel.js`, `20b-camera-feel.js`, `07c-sub-bass.js`)
- [x] Hit-stop: 70 ms común · 95 ms jefe · 110 ms remate · 120 ms mata (medido con `dev.hitstop`: 0.07 / 0.12). Usa la variable `hitstop` del bucle; con `__congelado` no se suma.
- [x] Camera-kick 2,4–4 px en la dirección del golpe (arriba/abajo si el tajo es vertical), decae en 100 ms
- [x] Flash: `e.hurt=0.2` → primer cuadro de blanco puro del sprite + destello aditivo en el punto de contacto (90 ms)
- [x] Sub-bass 50 Hz × 60 ms en `hit` (40 Hz × 160 ms en `impacto:epico`, 46 Hz en `kill`, más en jefes): medido en `__feel.sub.ultimo`
- [x] Chispas 3–5 por golpe, color por clase: hueso = blancas · ninja/sombra = rojas · aldeano/soldado = ceniza · onibi = ámbar · resto = tinta
- Shake calibrado por evento (`FEEL_SHAKE`): golpe .09 · fuerte .16 · remate .22 · muerte de jefe .34 · aterrizaje .07 · daño .26

## D) Idle vivo del ronin — HECHO 2026-12-13 (`08d-idle-vida.js`)
- [x] Respira: ±1 px, período 2,8 s (sube 1,4 s y baja 1,4 s) con segundo armónico irregular (perlin barato)
- [x] Orilla del kimono ondula ±2 px con fase que avanza (6 hilos encima del sprite) + viento del pasto
- [x] Parpadeo cada 3–5 s (línea de 1 px sobre los ojos; el sprite 18×24 no tiene ojos propios)

## E) Transiciones — HECHO 2026-12-13 (`22c-transiciones.js`)
- [x] Oscurece hasta ~70 % en los últimos 22 px antes del borde (≈150 ms corriendo), sólo si del otro lado hay sala (medido: aprox 0,95)
- [x] Al llegar, fade 0,6 → 0 a 3/s ≈ 200 ms de revelado
- [x] Música: ya cruzaba con solape (`07b` FUNDIDO 2,5 s: la pista nueva entra mientras la vieja sale; jefes a 0,25 s). No se tocó: 300 ms se oiría más brusco.
- Nota: no hay pantalla negra total ni pausa: la sala sigue siendo continua como en HK.

## F) Micro-feel del movimiento — HECHO 2026-12-13 (`10b-game-feel.js`, `08d-idle-vida.js`)
- [x] Polvo al correr: 1 cada 6 pasos (medido: 12 polvos en 87 pasos corriendo)
- [x] Squash/stretch ±2 px: agacha al despegar, estira subiendo/cayendo, aplasta al aterrizar (la receta del motor llegaba a ±5 px)
- [x] Hielo: destello azulado corto cada 3 pasos al deslizar sobre `I` (`__feel.hielo`)

## Pendiente / ideas
- near-2 es genérico por familia; se podría afinar por sala (más luz en santuarios, bruma en cuevas).
- El parpadeo y el kimono son overlays: con un sprite sheet de idle propio (art-lab) saldrían del dibujo.
- Falta verificar a mano el ritmo con mando en una pasada completa: son números y capturas, no sensación.
