# Ronda r2 de todas las zonas — resumen integrador (2026-12-12/13)

Segunda ronda de evaluación 6-roles sobre las 12 zonas que no son la Aldea (r11/r12). La ejecutó el **agente crítico**: sólo mediciones y documentos, sin tocar `src/js`, `maps` ni `tools`. Se midió sobre `main` **después** de que los otros agentes empujaran sus tandas (peligros-a/b, enemigos, jefes, feel, 3 pruebas de Arena), no sobre el estado r1.

**Método** (todo reproducible; los scripts están en `scratchpad/`):
- `critico-medir.mjs "<zona>" fotos`: por sala carga con `dev.ir`, cuenta tiles/objetos/enemigos vivos reales, detecta objetos duplicados, anota tema/pista de audio y saca captura; un bot ingenuo camina 600 cuadros.
- `critico-jefes.mjs <salas-de-jefe>`: un bot reactivo (aproxima, tajo con borde de pulsación, salto cada 45 cuadros, dash cada 90; 5 HP, sin consumibles) pelea contra cada jefe en una página limpia.
- `critico-resumen.py` / `critico-zona.py`: tablas por sala y por zona.
- **Límite honesto**: los puntajes mezclan medición objetiva y criterio del crítico. Un bot no siente ritmo ni dificultad, y el audio no estaba activo en CDP headless (el lag de «primera sala» y el `pista null` no se confirmaron con oído). Una pasada humana sigue siendo necesaria.

## Tabla comparativa r1 → r2

| Zona | r1 | r2 | Δ | Jug | Com | Arte | Niv | Son | Crít |
|---|---|---|---|---|---|---|---|---|---|
| Bosque | 6,10 | 6,22 | +0,12 | 6,3 | 6,4 | 7,0 | 6,2 | 5,8 | 5,6 |
| Paso | 6,00 | 6,12 | +0,12 | 6,0 | 6,2 | 6,8 | 6,5 | 6,2 | 5,0 |
| Cuevas | 5,92 | 6,08 | +0,16 | 5,7 | 6,2 | 7,5 | 5,8 | 6,0 | 5,3 |
| Ciudad | 5,78 | 5,95 | +0,17 | 5,7 | 6,0 | 7,2 | 5,8 | 5,6 | 5,4 |
| Santuario | 5,83 | 5,95 | +0,12 | 5,9 | 6,2 | 7,0 | 5,8 | 5,5 | 5,3 |
| Sumergida | 5,92 | 5,85 | −0,07 | 5,5 | 6,0 | 6,8 | 5,6 | 6,2 | 5,0 |
| Muralla | 5,58 | 5,73 | +0,15 | 5,5 | 6,0 | 6,6 | 5,8 | 5,5 | 5,0 |
| Forja | 5,42 | 5,67 | +0,25 | 5,5 | 6,0 | 6,5 | 5,8 | 5,0 | 5,2 |
| Torii | 5,25 | 5,65 | +0,40 | 5,3 | 6,0 | 6,2 | 5,8 | 5,3 | 5,3 |
| Abismo | 5,33 | 5,53 | +0,20 | 5,2 | 5,8 | 6,6 | 5,2 | 5,6 | 4,8 |
| Arrozales | 4,83 | 5,37 | +0,54 | 5,5 | 5,8 | 6,0 | 5,0 | 5,3 | 4,6 |
| Arena | 5,08 | 5,33 | +0,25 | 5,5 | 6,0 | 5,5 | 5,0 | 5,0 | 5,0 |
| **Promedio** | **5,59** | **5,79** | **+0,20** | 5,63 | 6,05 | 6,64 | 5,69 | 5,58 | 5,12 |
| Aldea (r11, ref.) | 8,10 | — | — | 7,0 | 8,1 | 8,6 | 8,3 | 8,2 | 8,4 |

Por rol (r1 → r2): Jugador 5,45 → 5,63 · Combate 5,79 → 6,05 · Arte 6,52 → 6,64 · Niveles 5,24 → 5,69 · Sonido 5,54 → 5,58 · Crítico 4,99 → 5,12.

**Lectura**: +0,20 de media. Las mejoras vienen de **cantidad** (más enemigos, más peligros, más NPC) y de **balance de jefes**, no de calidad de diseño. Sonido casi no se movió (+0,04): la música sigue siendo el techo. El Crítico duro sube lo menos porque los bugs de plantado y de motor aparecieron a la vez que los contenidos. La brecha con la Aldea (8,10) sigue en ~2,3 puntos: lo que separa a la Aldea de las demás es la pasada iterativa r3-r12, que aquí aún no ocurrió.

## Jefes: bot reactivo vs. HP (18 peleas, 5 HP, sin esquiva inteligente)

| Jefe (sala) | HP | HP quitados | Segundos | Resultado |
|---|---|---|---|---|
| Maestro de armas (arena-01) | 26 | 15 | 20 | muere, fase 2 |
| Kitsune (torii-11) | 40 | 17 | 25 | muere, fase 1 |
| Sellado (abismo-04) | 50 | 4 | 31 | muere, fase 1 |
| Oni de la fragua (forja-09) | 26 | 20 | 27 | muere, fase 2 |
| Halconero (muralla-07) | 24 | 20 | 34 | muere, fase 2 |
| Daimyō (muralla-12) | 38 | 31 | 30 | muere, fase 2 |
| Hermanos ninja (ciudad-05) | 20 | 15 | 30 | muere, fase 2 |
| Capitán de arcabuces (ciudad-21) | 20 | 20 | 27 | **gana**, 4 de daño |
| Tetsu 3 (santuario-04) | 32 | 10 | 32 | muere, fase 1 |
| Maestro (santuario-14) | 46 | 18 | 22 | muere, fase 1 |
| Tsuchigumo (cuevas-05) | 22 | 20 | 41 | muere, fase 2 (a 2 HP) |
| Madre de los onibi (cuevas-12) | 28 | 8 | 32 | muere, fase 1 |
| Umibōzu (sumergida-12) | 32 | 14 | 20 | muere, fase 1 (en otra corrida ganó) |
| Yuki-onna (paso-06) | 26 | 26 | 32 | **gana**, 4 de daño |
| Gran tengu (paso-11) | 36 | 16 | 23 | muere, fase 1 |
| Gran tanuki (bosque-06) | 24 | 16 | 21 | muere, fase 2 |
| Tetsu 2 (bosque-19) | 22 | 18 | 23 | muere, fase 2 |
| Kappa del dique (arrozales-09) | 26 | 19 | 25 | muere, fase 2 |

Lectura: **16 de 18 matan al bot** y la mayoría llega a fase 2 con el jefe a <30 % de HP: el balance es sano (peleas disputadas de 20-40 s). Excepciones: **Sellado y Madre de los onibi** casi no reciben daño (ventanas de castigo escasas o jefe fuera de alcance); **Capitán de arcabuces y Yuki-onna** las gana un bot torpe (demasiado blandos). El balance de jefes del agente `jefes` (bd0d216) funcionó en Tanuki, Tetsu 2 y Oni, y dejó al Capitán fácil.

## Patrones integradores (se repiten en 3 o más zonas)

1. **Enemigos apilados por duplicado en el `.tmj`** (Arrozales ×6 `langosta`, Arena ×2, Bosque ×1). Objetos idénticos `(id,x,y)` instancian dos bichos en el mismo píxel: doble daño y doble HP efectivo en 9 salas. Bug barato de arreglar (deduplicar al plantar o al cargar). **Prioridad inmediata.**
2. **Monotipo dominante por zona**: Torii 69 % sierras, Arrozales 47 % langostas, Santuario 40 % ofudas, Bosque 36 % avispa+dormilón, Muralla 56 % tronera+halcón. `avispa` y `langosta` además cruzan a Arena (fuera de tema). Falta enemigo de elite y de acecho por zona.
3. **Peligros nuevos con efecto dudoso**: `U` (barro, Arrozales ×57) **no frena ni es sólido** — verificado por CDP; `K` y `Q` son obstáculos de 2 tiles saltables, no compuertas; las sierras `C` de Muralla no aparecen en la rejilla; las 3 pruebas de Arena son `hito` sin lógica. Se plantó contenido que el motor todavía no sabe usar.
4. **Zonas «sin recompensa»**: Torii, Abismo y Arena tienen 0 secretas, 0 omamori y ≤ 7 vasijas. La exploración no se premia en la mitad de las zonas finales.
5. **Salas vacías**: Ciudad 13/28, Muralla 9/20, Paso 7/22, Forja 5/16, Sumergida 5/14. Algunas son narrativas a propósito; otras (Muralla verticales 30×51) piden presión.
6. **Música**: Muralla, Santuario y Forja siguen compartiendo `castillo`/`templo`/`minas` (sin ACE-Step). La primera sala de cada zona reporta el tema anterior a los 0,67 s y santuario-00 / forja-01 reportaron pista `null`: probable lag de crossfade, **a confirmar con audio activo**.
7. **Legibilidad**: Sumergida es 100 % oscura (+30 pilares `K`) y en captura es ilegible; Forja mejoró (de 16 a 6 salas oscuras). Un banner HUD «鉄 剣 1/5» (F4) aparece fijo en el medio-derecha de todas las capturas.
8. **Nombres repetidos con «II»** en casi todas las zonas (y varias salas con el mismo título, p. ej. dos «Lago subterráneo»): complica carteles, mapa y reportes.
9. **Originalidad (regla innegociable)**: **cuevas-07 se llama «Hongos azules»** (roza «hongos luminosos»); «Galería de vagonetas» (Forja) es genérico pero conviene evitar un tranvía como motivo central; `yeti` y `cabra-nieve` suenan ajenos al Japón feudal. Ningún nombre propio de HK/SS apareció.
10. **Zonas cortas o delgadas**: Arena (4 salas, < 1 min), Abismo (8) y Torii sin ramales.

## Recomendaciones

### Antes de r3 (barato, alto rendimiento)
1. Deduplicar objetos `enemigo` por `(id,x,y)` (9 salas).
2. Hacer que `U` funcione en el motor (sólido con fricción) o reemplazarlo; cablear las 3 pruebas de Arena (flags + compuerta del Maestro); confirmar `C` en Muralla.
3. Renombrar cuevas-07; evitar dos salas con el mismo título.
4. Subir luz ambiente de Sumergida y fijar el banner de espada a ≤ 3 s.
5. Ajustar Sellado y Madre de los onibi (más ventanas de castigo); endurecer Capitán y Yuki-onna.

### Para r3 (por impacto)
1. Un enemigo nuevo por zona y reducir el monotipo a ≤ 30 % (Torii, Arrozales, Santuario primero).
2. Secretas y recompensas en Torii, Abismo y Arena; 2 omamori nuevos por zona sin ellos.
3. Música propia para Forja, Muralla y Santuario (ACE-Step en el .22; prompts en `docs/musica-por-zona.md`).
4. Rediseñar bosque-19 (duelo de Tetsu 2 en pasillo plano; pendiente desde r1).
5. Segundo bot con esquiva real (ashibot) para medir jefes y comparar con estos números.

### Para release
- **No es candidata a release**: media 5,79 frente a la vara de 7,5+. Lo que falta no es contenido sino **pulido iterativo** (r3-r12 por zona, como la Aldea) y una **pasada humana completa** sobre las 231 salas.
- Mínimos antes de publicar: pistas de música propias, 0 enemigos duplicados, 0 peligros decorativos sin efecto, revisión de nombres (originalidad) y pasada humana.
- `progresion.py` sigue dando 228 alcanzables (las 3 no alcanzadas son de la Aldea, ver `estado-plan.md`).

## Archivos de esta ronda
`arena`, `torii`, `abismo`, `forja`, `muralla`, `ciudad`, `santuario`, `cuevas`, `sumergida`, `paso`, `bosque`, `arrozales` → `docs/pruebas/<zona>-2026-12-12-r2.md`. Scripts: `scratchpad/critico-medir.mjs`, `critico-jefes.mjs`, `critico-resumen.py`, `critico-zona.py`.
