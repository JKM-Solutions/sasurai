# Notas de balance de jefes (agente JEFES, 2026-12-12)

Bot de medición propio: `scratchpad/…/bot.mjs` (CDP, in-page, `CAUTO=1` = cauteloso: sólo pega en la pausa del jefe y huye de todo
aviso; sin CAUTO = pega siempre que está cerca). Los bots de `scratchpad/` citados en el encargo no existían en esta máquina.

## Antes (bot permisivo, valores originales)
| jefe | golpes en 20 s | tiempo en matarlo |
|---|---|---|
| Gran tanuki (20 hp) | – | 17 s |
| Tetsu 2 (26 hp) | 16 | 36 s |
| Oni fragua (36 hp) | 21 | 57 s |
| Capitán arcabuces (22 hp) | 2 | 66 s (el cauteloso: 0-1 golpes en 90 s) |

## Cambios
- `d.pausaMul` (49-jefes-zonas): multiplica la pausa tras cada golpe = ventana de castigo más larga y legible.
- `d.recarga`: al cerrar disparo/muro/lluvia suena `e:recarga` (cerrojo del arcabuz): la ventana se oye.
- Capitán: se planta a 62 px (antes 110), vel 38, pausa de disparo 1,1 s ×1,35, muro con hueco de 3 casillas, hp 20.
- Oni fragua: hp 26, dist 46, pausa ×1,4, yunque pausa .8.
- Gran tanuki: hp 24, pausa ×1,25.
- Tetsu 2: hp 22.

## Después (bot cauteloso, 100-110 s)
Tanuki: 4 golpes/20 s, muerto a los 54 s · Tetsu 2: 6/20 s, ~19 golpes en 105 s · Oni: 4/20 s, 24 golpes en 105 s ·
Capitán: 1-4/20 s, 13-19 golpes en 95 s. El bot cauteloso es más lento que un jugador real.
