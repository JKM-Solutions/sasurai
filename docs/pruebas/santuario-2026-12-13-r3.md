# Ronda r3 — Santuario del maestro (2026-12-13)

Tercera ronda (agente `critico2`, sólo mediciones y documentos: no se tocó `src/js`, `maps` ni `tools`). Medido sobre `main` con las tandas 2 de limpieza, motor, vacías, recompensa, variedad y jefes2 integradas. Método de r2 + vara feel A-F. Scripts: `scratchpad/critico-medir.mjs`, `critico-jefes.mjs`, `critico-feel*.mjs`, `critico-r3.py`; datos crudos en `scratchpad/r3/`.

## Puntajes

| Rol | r2 | r3 | Δ |
|---|---|---|---|
| Jugador | 5,9 | 5,9 | +0,0 |
| Combate | 6,2 | 6,2 | +0,0 |
| Arte | 7,0 | 7,1 | +0,1 |
| Niveles | 5,8 | 6,0 | +0,2 |
| Sonido | 5,5 | 5,5 | +0,0 |
| Crítico | 5,3 | 5,0 | -0,3 |
| **Promedio** | **5,95** | **5,95** | **+0,00** |

r1 5,83 → r2 5,95 → **r3 5,95**. Vara de aprobación (≥ 8): **NO cumple**. Los Δ son criterio del crítico anclado en las mediciones de abajo; un bot no siente ritmo ni dificultad.

## Lo medido

- 16 salas · 44 enemigos vivos (2.8 por sala) · 6 tipos · el más común: ofuda 30% · salas sin enemigos: 4.
- Duplicados `enemigo` en el `.tmj`: **0** (r2 detectó 9 en Arrozales/Arena/Bosque).
- Secretas 1 · vasijas 3 · omamori 0 · NPC 7 · lecturas 7 · tiles de peligro 151 · salas oscuras 0.
- Bot ingenuo (600 cuadros, 5 HP): muere en 0 de 16 salas.
- Jefe `tetsu3` (santuario-04, 32 HP): bot reactivo muere en fase 1, jefe a 32/32 HP en 90 s (curva 32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32).
- Jefe `maestro` (santuario-14, 46 HP): bot reactivo muere en fase 1, jefe a 24/46 HP en 25 s (curva 46,46,45,38,32,24).

## Qué cambió desde r2 (verificado)

- élites nuevos (ofuda-samurái y otros) compensados por el jefe **Tetsu 3 intocable: 0 de 32 HP en 90 s** (r2: 10 HP)
- sólo 3 vasijas y 0 omamori
- música sigue compartida (`templo`)

## Vara feel A-F

Sala medida: `santuario-00` · capas dibujadas: far-3, far-2, far-1, near-1, near-2 · ambient tipos [12, 13] (11 partículas vivas).

| Bloque | Resultado |
|---|---|
| A parallax | 5,5/6 — 5 capas presentes (far-3, far-2, far-1, near-1, near-2); motivo de far-1 repetido en otra zona |
| B ambient | 10,0/10 en el reparto global — motas + pétalos; ofudas colgando (near-1); far-1 `torii` repite el de Torii |
| C tajo | 5/5 compartido (hit-stop 70 ms, kick 2,4 px, flash, sub-bass 50 Hz × 60 ms, chispas por clase) |
| D idle | 3/3 compartido (respira 1 px / 2,8 s, orilla del kimono ±2 px, parpadeo) |
| E transiciones | 2/3 compartido (ver resumen) |
| F micro-feel | 3/3 compartido (polvo 1 por 8 cuadros, squash ±2 px, destellos en hielo) |

**Feel de la zona ≈ 28,5/30** (fórmula: 13 compartidos de C-F + A de la zona + B 10 × fracción vista). Vara mínima 22: **CUMPLE**. Es una medición de **presencia**, no de calidad percibida (ver resumen).

## Pendiente para tanda 3 (de esta zona)

- 4 sala(s) sin enemigos (verificar cuáles son respiro deliberado).
- 0 omamori en la zona.
- sólo 3 vasijas.
- jefe `tetsu3` casi no recibe daño (0 HP en 90 s): ventanas de castigo o alcance.
- Sonido sin cambios desde r2: no se generó música ni sfx propios; el lag de primera sala sigue sin confirmar (no hay audio humano en CDP).
