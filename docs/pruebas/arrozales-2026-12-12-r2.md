# Ronda r2 — Arrozales anegados (2026-12-12/13)

Segunda ronda formal (agente crítico, sólo mediciones). Compara contra `arrozales-2026-12-08-r1.md` (4,83, la zona peor puntuada de r1). 18 salas `arrozales-00..17` + Molino de agua (zona incluida).

**Método** (réplica: `scratchpad/critico-medir.mjs "<zona>" fotos` + `scratchpad/critico-jefes.mjs <sala-jefe>`): carga de cada sala por `dev.ir`, conteo real de tiles/objetos/enemigos vivos, captura, bot ingenuo (derecha+tajo+salto 600 cuadros) y bot reactivo contra el jefe (5 HP, sin consumibles). Base: `main` al 2026-12-13 ~00:20 con los commits de los otros agentes (peligros-a/b, enemigos, jefes, feel). Los bots no juegan bien: sirven para roturas y órdenes de magnitud, no para sensaciones.

## Puntajes

| Rol | r1 | r2 | Δ |
|---|---|---|---|
| Jugador | 5,5 | 5,5 | 0 |
| Combate | 5,0 | 5,8 | +0,8 |
| Arte | 5,5 | 6,0 | +0,5 |
| Niveles | 3,5 | 5,0 | +1,5 |
| Sonido | 5,0 | 5,3 | +0,3 |
| Crítico duro | 4,5 | 4,6 | +0,1 |
| **Promedio** | **4,83** | **5,37** | **+0,54** |

Mayor mejora de r2, pero sigue siendo de las más bajas.

## Qué cambió desde r1 (verificado)

- **Cero salas sin enemigos** (r1: 8): 62 enemigos en 7 tipos (`langosta` 29, `kakashi` 13, `kappa-joven` 7, `rana` 6, `kappa` 3, `garza` 2, `oni` 2). Nuevo: kappa joven.
- Barro `U` ×57 en 11 salas medidas (peligros-a), compuertas con palanca en arrozales-12/16, `W` ×102 (aguas).
- Arte diferenciado (enemigos 0a1ba4c): captura arrozales-04 es verde-oliva con aldeas de fondo y pasto; muy distinta de Aldea/Bosque.
- Jefe **Kappa del dique** (arrozales-09, 26 HP): bot 19 HP en 25 s, fase 2, murió. Combate parejo.
- Música `arrozal` propia en 17/19; la sala del molino reporta `molino/aldea` (tema propio del molino).
- Omamori: `arroz`, `filo` (molino), `kaeru` (arrozales-16). 2 secretas (14/15).

## Bugs y sugerencias (priorizados)

### ALTA
1. **Enemigos apilados en 6 salas**: `langosta` duplicada en arrozales-02 (@552,176), -07 (@312,176), -10 (@360,192), -11 (@648,144), -12 (@88,160), -13 (@184,160) — objetos duplicados en el `.tmj`. La «población» de 29 langostas incluye 6 clones; en juego 2 langostas idénticas ocupan el mismo píxel (Combate, Crítico).
2. **El barro `U` no frena y es un hueco de 1 tile**: `U` no está en `SOLID` (`02-core.js:96`); verificado por CDP: un jugador puesto sobre `U` en arrozales-04 termina de pie en la fila de abajo (y=242) sin estado de barro. El propio agente peligros-a lo avisó. 57 tiles de peligro que hoy no hacen nada (Niveles, Jugador).
3. **`langosta` = 47 % de los enemigos** (29/62): monotonía; el kakashi (13) es el único «de zona» con identidad propia (Combate).

### MEDIA
4. **Compuertas con palanca**: confirmar en vivo que arrozales-12/16 abren y bajan el `W` (18 + 15 tiles de agua); sólo se midió presencia (Niveles).
5. **`langosta` aparece también en Arena** (misma ficha): sugiere reuso excesivo (Originalidad).
6. **Molino de agua** (zona incluida): 47 tiles de `W`, 2 `oni` y 3 pickups — la sala más densa de recompensas; fuera de ruta principal puede pasar inadvertida (Niveles).
7. **Sin enemigos de elite** ni jefe-intermedio fuera del Kappa; 62 enemigos de bajo HP y sin telegrafía distintiva (Combate).
8. **Salas 60×17 ×6 y 90×17 ×4** con 3 langostas + 1 kakashi: patrón corredor idéntico (Niveles).

### BAJA
9. HUD banner «鉄 剣 1/5» (global).
10. Primera sala reporta tema anterior (lag de crossfade) (Sonido, global).
11. Nombres: «Molino de agua» y «Molino de agua chico»; «Compuerta» y «Compuerta vieja» (Jugador).

## Dudas abiertas
- ¿El barro se rearma como tile sólido con fricción (motor) o se reemplaza por otro obstáculo?

## Plan para r3
Que el motor trate `U`, deduplicar enemigos, reemplazar ~12 langostas por 2 tipos nuevos. Meta: 6,2.
