# Ronda r3 — Arrozales anegados (2026-12-13)

Tercera ronda (agente `critico2`, sólo mediciones y documentos: no se tocó `src/js`, `maps` ni `tools`). Medido sobre `main` con las tandas 2 de limpieza, motor, vacías, recompensa, variedad y jefes2 integradas. Método de r2 + vara feel A-F. Scripts: `scratchpad/critico-medir.mjs`, `critico-jefes.mjs`, `critico-feel*.mjs`, `critico-r3.py`; datos crudos en `scratchpad/r3/`.

## Puntajes

| Rol | r2 | r3 | Δ |
|---|---|---|---|
| Jugador | 5,5 | 5,9 | +0,4 |
| Combate | 5,8 | 6,4 | +0,6 |
| Arte | 6,0 | 6,1 | +0,1 |
| Niveles | 5,0 | 5,6 | +0,6 |
| Sonido | 5,3 | 5,3 | +0,0 |
| Crítico | 4,6 | 5,2 | +0,6 |
| **Promedio** | **5,37** | **5,75** | **+0,38** |

r1 4,83 → r2 5,37 → **r3 5,75**. Vara de aprobación (≥ 8): **NO cumple**. Los Δ son criterio del crítico anclado en las mediciones de abajo; un bot no siente ritmo ni dificultad.

## Lo medido

- 19 salas · 59 enemigos vivos (3.1 por sala) · 9 tipos · el más común: langosta 24% · salas sin enemigos: 0.
- Duplicados `enemigo` en el `.tmj`: **0** (r2 detectó 9 en Arrozales/Arena/Bosque).
- Secretas 2 · vasijas 12 · omamori 3 · NPC 6 · lecturas 11 · tiles de peligro 170 · salas oscuras 0.
- Bot ingenuo (600 cuadros, 5 HP): muere en 2 de 19 salas.
- Jefe `kappa-dique` (arrozales-09, 26 HP): bot reactivo muere en fase 2, jefe a 1/26 HP en 31 s (curva 26,26,24,21,13,8,2).

## Qué cambió desde r2 (verificado)

- 6 `langosta` duplicadas fuera; 9 tipos de bicho, `langosta` 24 % (r2: 47 %); 0 salas vacías
- barro `U` frena de verdad (×0,6) tras el arreglo del motor; 3 omamori, 12 vasijas
- élites *garza-cuervo* y *boca de arroz*; Kappa del dique muere ante el bot con 1 HP (peleón, bien)

## Vara feel A-F

Sala medida: `arrozales-00` · capas dibujadas: far-3, far-2, far-1, near-1, near-2 · ambient tipos [7, 8] (8 partículas vivas).

| Bloque | Resultado |
|---|---|
| A parallax | 6,0/6 — 5 capas presentes (far-3, far-2, far-1, near-1, near-2); motivo propio |
| B ambient | 10,0/10 en el reparto global — espigas (near-1) + libélulas (8) |
| C tajo | 5/5 compartido (hit-stop 70 ms, kick 2,4 px, flash, sub-bass 50 Hz × 60 ms, chispas por clase) |
| D idle | 3/3 compartido (respira 1 px / 2,8 s, orilla del kimono ±2 px, parpadeo) |
| E transiciones | 2/3 compartido (ver resumen) |
| F micro-feel | 3/3 compartido (polvo 1 por 8 cuadros, squash ±2 px, destellos en hielo) |

**Feel de la zona ≈ 29,0/30** (fórmula: 13 compartidos de C-F + A de la zona + B 10 × fracción vista). Vara mínima 22: **CUMPLE**. Es una medición de **presencia**, no de calidad percibida (ver resumen).

## Pendiente para tanda 3 (de esta zona)

- Sonido sin cambios desde r2: no se generó música ni sfx propios; el lag de primera sala sigue sin confirmar (no hay audio humano en CDP).
