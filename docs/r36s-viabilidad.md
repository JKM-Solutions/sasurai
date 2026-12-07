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

## Construcción — fase 1 hecha (2026-12-07): el juego corre nativo
`r36s/` (ver su LEEME): QuickJS-ng + Cairo + SDL2 corriendo el bundle real: se ven sala, fondos, terreno, HUD, PJ, partículas y el cartel de zona; teclado y mando funcionando (no probado en el aparato). Se arrancó con un fallo que costó una hora (el operador por defecto de Cairo era CLEAR en vez de OVER).
**Medido de verdad (modo lite = sin bloom, sin etalonaje overlay/soft-light, resolución 75 %):**
| Máquina | fps | JS solo | Cairo |
|---|---|---|---|
| mleis (x86) | 120 (480×360) | ~4 ms | ~3 ms |
| Raspberry (A72) | ~20 (352×264, la calidad adaptativa del juego baja sola) | 13,5 ms | ~25–30 ms |
| R36S (A35 ≈ ×3 más lento) | **~8–10 (estimado)** | ~40 ms | ~75–90 ms |
Hallazgos: (1) el etalonaje a pantalla completa (overlay/soft-light) cuesta ~7 ms por cuadro en x86 y es inviable en software → se omite; (2) el bloom ya lo apaga el juego solo, pero hay que arrancar sin él; (3) QuickJS gasta ~14 ms/cuadro en la Pi (el arnés daba 6,8: faltaba el costo de pasar argumentos a C); (4) el rasterizador de Cairo domina en el A35.
**Conclusión:** con CPU pura el R36S (RK3326) queda en ~8–10 fps: no jugable. Para llegar a 30 fps hacen falta DOS cosas: render 2D por GPU (GLES: NanoVG o similar, las ~3.000 formas por cuadro tesseladas en CPU y rellenadas por la Mali) y un motor JS con JIT (node 14/16 arm64 con addon N-API) o recortar mucho el JS. En equipos con RK3566/A55 o una Pi sí iría con lo que hay. Alternativa inmediata: streaming con dongle WiFi.

## Fase 2 — render por GPU (2026-12-07)
`r36s/src/glcanvas.c`: el mismo Canvas 2D sobre NanoVG/GLES2; el juego se ve idéntico (fondos, terreno, HUD, PJ, textos).
| Máquina | Cairo (CPU) | GPU (NanoVG) |
|---|---|---|
| mleis (Intel UHD 730) | 122 fps (7,5 ms) | 106 fps (9,3 ms) |
| Raspberry (V3D real, EGL sin pantalla) | ~20 fps (41–50 ms) | ~15–22 fps (39–62 ms) |
**La GPU no ayudó:** el cuello de botella no es rasterizar sino la CPU. En la Pi el JavaScript solo (QuickJS) son ~14 ms/cuadro y el resto (~30–45 ms) es NanoVG + el controlador de Mesa: ~3.000 formas por cuadro → varios miles de llamadas de dibujo (NanoVG emite 1–3 por forma, con stencil para las cóncavas). En el A35 del R36S (×3) eso es ~40 ms de JS + ~100 ms de dibujo: **~7–10 fps**, igual que con Cairo.
**Qué haría falta de verdad (en orden de impacto):**
1. Un renderizador GLES2 propio **con lotes** (triangular en CPU, un vértice por color, una llamada por cientos de formas): el dibujo bajaría de ~35 ms a ~5 ms en la Pi.
2. Un motor JS con JIT (node 14/16 arm64 + addon N-API): el JS pasaría de ~14 ms a ~3 ms en la Pi (~40 → ~10 ms en el A35).
3. Recortar el trabajo del propio juego en un «modo R36S»: menos partículas/follaje/capas decorativas (hoy ~2.800 llamadas de canvas por cuadro).
Con 1+2+3 el R36S podría rondar 25–30 fps; con solo 1+2 unos 15–20. Cada uno son días de trabajo y el A35 sigue siendo el techo. En un RK3566/A55 o una Raspberry ya iría bien con lo que hay.
