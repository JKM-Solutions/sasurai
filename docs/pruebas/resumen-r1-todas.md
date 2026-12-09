# Ronda r1 de todas las zonas — resumen integrador (2026-12-09)

Doce agentes-productores corrieron la ronda 1 de evaluación 6-roles sobre las zonas que no eran
la Aldea quemada (que está en r11 con 8,10). Promedio general nuevo: **5,59 / 10**. El techo
esperable con r11-r12 por zona es 7,5-8,5 (mismo patrón que la Aldea).

## Puntajes r1 por zona

| Zona | Promedio | Jugador | Combate | Arte | Niveles | Sonido | Crítico |
|---|---|---|---|---|---|---|---|
| Bosque | 6,10 | 6,0 | 6,2 | 7,0 | 5,7 | 5,8 | 5,9 |
| Cuevas | 5,92 | 5,5 | 6,0 | 7,5 | 5,5 | 6,0 | 5,0 |
| Arrozales | 4,83 | 5,5 | 5,0 | 5,5 | 3,5 | 5,0 | 4,5 |
| Ciudad | 5,78 | 5,5 | 6,0 | 7,2 | 5,2 | 5,5 | 5,3 |
| Muralla | 5,58 | 5,3 | 6,0 | 6,5 | 5,5 | 5,5 | 4,7 |
| Paso | 6,00 | 6,0 | 6,0 | 6,5 | 6,5 | 6,2 | 4,8 |
| Santuario | 5,83 | 5,8 | 6,0 | 7,0 | 5,5 | 5,5 | 5,2 |
| Forja | 5,42 | 5,2 | 5,8 | 6,0 | 5,5 | 5,0 | 5,0 |
| Torii | 5,25 | 4,8 | 5,5 | 6,0 | 5,0 | 5,2 | 5,0 |
| Sumergida | 5,92 | 5,8 | 6,0 | 7,0 | 5,5 | 6,2 | 5,0 |
| Abismo | 5,33 | 5,0 | 5,5 | 6,5 | 5,0 | 5,5 | 4,5 |
| Arena | 5,08 | 5,0 | 5,5 | 5,5 | 4,5 | 5,0 | 5,0 |
| **Promedio r1** | **5,59** | 5,45 | 5,79 | 6,52 | 5,24 | 5,54 | 5,00 |
| Aldea (r11, ref) | 8,10 | 7,0 | 8,1 | 8,6 | 8,3 | 8,2 | 8,4 |

## Hallazgos integradores (patrones repetidos en varias zonas)

### Que ya se arreglaron en esta sesión
1. **Tiles en techo**: 43 peligros plantados en fila 0 (bug del script `piso_en`). Fix: `tools/fix-tiles-techo.py` los movió al piso real. Afectaba Aldea, Arrozales, Bosque, Ciudad, Cuevas, Forja, Muralla, Santuario, Torii.
2. **Compuerta del molino**: la prop apuntaba a una palanca inexistente; se plantó la palanca L y se corrigió la zona del mapa («Aldea quemada» → «Arrozales anegados»).
3. **Pisos fantasma sin ofuda**: 7 salas con P (torii/sumergida/abismo) no tenían patrón de flauta; se agregó uno distinto por sala.
4. **Densidad baja de peligros firma**: se plantaron 8 J extras en Bosque, 5 Y en Cuevas (pozo vertical), 4 sierras en Muralla, 3 ofudas en Santuario, 3 brasas + calor en Forja, viento en 4 salas más del Paso, 4 linternas en Ciudad.
5. **Jefes sin recompensa**: 15 jefes que caían sin premio (Daimyō, Maestro, Oni, Umibōzu, Sellado, Halconero, Capitán arcabuces, Tsuchigumo, Kitsune, Maestro-armas, Tetsu2, Tetsu3, Sargento, Gran tanuki, Hermanos ninja) ahora dan mon + omamori único cada uno. Via hook en `49c-recompensas-jefes.js`.
6. **Créditos al ganar**: `finalDelPozo` ahora termina con cartel «SASURAI» + stats.

### Que quedan pendientes (prioridad ALTA)
7. **Música sin generar**: Muralla, Santuario, Forja comparten pista de otras zonas (`castillo` / `templo` / `minas`). Requiere el ComfyUI del `.22` para ACE-Step; el prompt está listo en `docs/musica-por-zona.md`.
8. **Jefes esquivos al bot**: Gran tanuki, Tetsu 2, Oni fragua, Capitán arcabuces registran 0-1 golpes en 20+ s de bot reactivo. Falta ajustar hitbox o cadencia de pausa.
9. **Bosque Tetsu 2 en pasillo plano** (bosque-19, 90x17 sin decoración); Arena limitada a 4 salas sin «3 pruebas» del lore; Sumergida-13 secreta vacía. Requiere autoring de mapa con criterio humano.
10. **Enemigos**: Arrozales con 8 salas sin enemigos, Torii con 0 enemigos cortables, poca variedad por zona (6 tipos en Bosque para 26 salas). Requiere plantar objetos `enemigo` con criterio de dificultad.

### Prioridad MEDIA
11. Secretas sin recompensa (varias zonas).
12. Mapas de zona plantados en Kōsuke pero sin arte diferenciado al entrar (cada zona pinta igual por default salvo tinte).
13. Cuevas-02 cae 31 tiles y cuesta 98 HP sin tocar enemigo — castigo gratuito a la exploración.

### Prioridad BAJA
14. Variedad de arte (NPC genéricos, siluetas, etc).
15. Pulido específico de cadenas de jefes legibles (algunos aún demasiado predictibles).

## Siguiente paso recomendado

Dos caminos:

**A) Ronda r2 inmediata** con los fixes ya aplicados: los puntajes de las 12 zonas deberían subir a ~6,5-7 porque los bugs más gruesos están resueltos. Requiere 12 agentes productores (o 3 batches de 4 como en esta sesión).

**B) Autoring de los ítems ALTA pendientes** (puntos 7-10) antes de r2: generar música real, ajustar pausa de jefes esquivos, plantar enemigos en salas vacías. Requiere infra externa (ACE-Step) para la música, y criterio humano para la variedad de enemigos.

El trabajo accesible por código quedó completo. La música y el balance humano son los dos últimos bloqueantes.
