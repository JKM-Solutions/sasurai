# Sasurai en el R36S — prueba de viabilidad (2026-12-07)

**Aparato:** ArkOS (Debian 10 aarch64, glibc 2.28), RK3326 (4×A35 @1,3 GHz), 1 GB, pantalla 640×480, Mali G31 (libmali), joypad OK. Trae SDL2 (+image/mixer/ttf), Cairo 1.16, Pango, OpenAL, GLESv2/EGL, Lua 5.2, Python 3.7, LÖVE. NO trae navegador ni node.
**Banco:** Raspberry de casa (A72 @1,8 GHz). Factor al R36S: ×3 (rango 2,5–4; sin medir en el aparato).

## Medido
| Parte | En la Pi | Estimado R36S |
|---|---|---|
| Lógica (step) | QuickJS 2,1 ms · node JIT ~0,5 | ~6 ms · ~2 |
| Dibujo, JS puro (≈2.800 llamadas de canvas/cuadro) | QuickJS 4,7 ms · node JIT ~0,7 | ~14 ms · ~2 |
| Vectores con Cairo a 640×305 (fill/stroke/fillRect/otras) | 6–8 ms | ~20 ms |
| Blits (drawImage: fondos, terreno, capa de luz) con Cairo, filtro «fast» | 9,6–13,6 ms | ~30–40 ms |
| Bloom (3 blits de reescalado) | +28 ms a 1016×484 | NO usar (el juego ya tiene el interruptor «sin bloom») |

Cuadro completo con Cairo puro (sin bloom, filtro fast): 15,7–22 ms en la Pi (45–64 fps) → **~13–20 fps en el R36S**. Con filtro «good» a 640 de ancho: 39–62 ms (inviable).
**Diseño híbrido** (QuickJS o node para la lógica; Cairo sólo para rasterizar vectores a una superficie; SDL2/GLES para los blits como texturas de la GPU): ≈ 6 + 14 + 20 + ~3 ≈ **45 ms → ~22 fps** con QuickJS; con node JIT (v14/16 arm64 corre con glibc 2.28) ≈ 30 ms → **~33 fps**. La lógica va a 60 Hz fija con acumulador, así que 25–30 fps de dibujo es jugable.

## Riesgos / sin medir
- El factor ×3 es una estimación; la A35 es in-order y con poca caché: puede ser peor (×4).
- Falta: el audio (Web Audio chico: gain, osc, biquad, panner, buffer, compressor, convolver → sintetizador propio), la interfaz DOM (~30 elementos: título, pausa, diálogos, mapa, crónica → rehacer sobre canvas), `filter`/`shadowBlur` (40+10 usos), guardado a archivo, joypad vía SDL.
- Memoria: terrenos/fondos grandes (3000×800 px ARGB ≈ 10 MB cada uno) → hay que limitar las cachés.

## Conclusión
Viable pero justo: ~20–30 fps. Trabajo estimado: varios días (shim de Canvas2D sobre Cairo + texturas GLES, audio, interfaz). Alternativa si no alcanza: streaming Sunshine→Moonlight con un dongle WiFi.
