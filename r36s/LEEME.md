# r36s — runtime nativo de Sasurai (QuickJS + Cairo + SDL2)

Corre el MISMO bundle del juego (`../index.html`) sin navegador:
- `src/canvas.c`: Canvas 2D sobre Cairo (rutas, gradientes, patrones, composición, clip, texto, drawImage, getImageData/putImageData…).
- `src/shim.js`: DOM mínimo, timers/rAF, Image (PNG por data-URI o archivo), localStorage → `save.json`, teclas.
- `src/main.c`: QuickJS + SDL2, bucle, teclado y mando (A→Z salto, B→X tajo, X→C impulso, Y→Q ki, L→F garfio, R→M mapa, Start→Esc, Select→Tab).
Uso: `./fetch-deps.sh && make && LITE=1 RES=1 ./pack.sh && ./r36s --root game --lite --windowed` (`--dev`, `--shot f.png`, `--frames N`, `--eval js`, `R36_PROF=1`, `R36_NOCV=1`).
Faltan: audio, interfaz DOM (título/pausa/menús: hoy arranca solo la primera partida), fuente de los kanji del HUD, empaquetado para ArkOS (glibc 2.28) y render por GPU. Resultados: ../docs/r36s-viabilidad.md.

## Render por GPU (GLES2 + NanoVG)
`make gpu` → `r36s-gpu` (mismo JS, `src/glcanvas.c` en lugar de `canvas.c`). Cada canvas es un FBO; gradientes de varias paradas como texturas LUT cacheadas; composición con funciones de mezcla (overlay/soft-light se omiten); clip sólo rectangular; texto con DejaVu. `SDL_VIDEODRIVER=offscreen` para correr sin pantalla (mleis: Intel UHD; la Pi: V3D real por EGL). `R36_NOVSYNC=1`.
