# Ronda r3 — Aldea sumergida (2026-12-13)

Tercera ronda (agente `critico2`, sólo mediciones y documentos: no se tocó `src/js`, `maps` ni `tools`). Medido sobre `main` con las tandas 2 de limpieza, motor, vacías, recompensa, variedad y jefes2 integradas. Método de r2 + vara feel A-F. Scripts: `scratchpad/critico-medir.mjs`, `critico-jefes.mjs`, `critico-feel*.mjs`, `critico-r3.py`; datos crudos en `scratchpad/r3/`.

## Puntajes

| Rol | r2 | r3 | Δ |
|---|---|---|---|
| Jugador | 5,5 | 5,6 | +0,1 |
| Combate | 6,0 | 6,3 | +0,3 |
| Arte | 6,8 | 6,8 | +0,0 |
| Niveles | 5,6 | 5,9 | +0,3 |
| Sonido | 6,2 | 6,2 | +0,0 |
| Crítico | 5,0 | 5,0 | +0,0 |
| **Promedio** | **5,85** | **5,97** | **+0,12** |

r1 5,92 → r2 5,85 → **r3 5,97**. Vara de aprobación (≥ 8): **NO cumple**. Los Δ son criterio del crítico anclado en las mediciones de abajo; un bot no siente ritmo ni dificultad.

## Lo medido

- 14 salas · 28 enemigos vivos (2.0 por sala) · 4 tipos · el más común: kappa-viejo 39% · salas sin enemigos: 3.
- Duplicados `enemigo` en el `.tmj`: **0** (r2 detectó 9 en Arrozales/Arena/Bosque).
- Secretas 1 · vasijas 6 · omamori 0 · NPC 4 · lecturas 6 · tiles de peligro 116 · salas oscuras 14.
- Bot ingenuo (600 cuadros, 5 HP): muere en 1 de 14 salas.
- Jefe `umibozu` (sumergida-12, 32 HP): bot reactivo muere en fase 2, jefe a 8/32 HP en 27 s (curva 32,32,27,22,15,10).

## Qué cambió desde r2 (verificado)

- Mercado ahogado y Canal oscuro con ahogados, kappa y pez linterna; K/Q alzadas a 4 tiles
- **14 de 14 salas oscuras**: sin cambio en la legibilidad (foto sumergida-02: sólo el radio de luz del ronin se lee)
- Umibōzu: el bot ya no gana (r2 una corrida sí)

## Vara feel A-F

Sala medida: `sumergida-00` · capas dibujadas: far-3, far-2, far-1, near-1, near-2 · ambient tipos [11, 12] (24 partículas vivas).

| Bloque | Resultado |
|---|---|
| A parallax | 6,0/6 — 5 capas presentes (far-3, far-2, far-1, near-1, near-2); motivo propio |
| B ambient | 10,0/10 en el reparto global — burbujas (11) + polvo (12) |
| C tajo | 5/5 compartido (hit-stop 70 ms, kick 2,4 px, flash, sub-bass 50 Hz × 60 ms, chispas por clase) |
| D idle | 3/3 compartido (respira 1 px / 2,8 s, orilla del kimono ±2 px, parpadeo) |
| E transiciones | 2/3 compartido (ver resumen) |
| F micro-feel | 3/3 compartido (polvo 1 por 8 cuadros, squash ±2 px, destellos en hielo) |

**Feel de la zona ≈ 29,0/30** (fórmula: 13 compartidos de C-F + A de la zona + B 10 × fracción vista). Vara mínima 22: **CUMPLE**. Es una medición de **presencia**, no de calidad percibida (ver resumen).

## Pendiente para tanda 3 (de esta zona)

- 3 sala(s) sin enemigos (verificar cuáles son respiro deliberado).
- legibilidad: casi todas las salas oscuras.
- 0 omamori en la zona.
- sólo 6 vasijas.
- Sonido sin cambios desde r2: no se generó música ni sfx propios; el lag de primera sala sigue sin confirmar (no hay audio humano en CDP).
