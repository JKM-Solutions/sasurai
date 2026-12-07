# Prueba de viabilidad: Sasurai en el R36S (2026-12-07)

Mide, en la Raspberry de casa (aarch64, A72 @1,8 GHz; el R36S es ~3× más lento), cuánto costaría correr el juego sin navegador.
1. **Raster** (`rec.js`, `dump.js`, `conv.py`, `replay.c`): se graba un cuadro de canvas desde Chrome (`dev.dibujar()` con el prototipo parcheado), se exporta con las superficies fuente en PNG y `replay.c` lo reproduce con Cairo midiendo ms/cuadro por tipo de operación. Variables: `FILTER=fast|bilinear|nearest`, `SKIPBLOOM=1`, `TOP=1`, 4.º arg `nolighter`.
   Compilar sin root: `apt-get download libcairo2-dev` + `dpkg -x` y `gcc -I sysroot/usr/include/cairo replay.c -l:libcairo.so.2 -lm`.
2. **JavaScript** (`harness_head.js`+bundle del index.html+`harness_tail.js`, `mkharness.sh`): corre el juego con un DOM/canvas de mentira (Proxy) en cualquier motor (`qjs --std`, `node`).
Resultados y conclusiones: docs/r36s-viabilidad.md
