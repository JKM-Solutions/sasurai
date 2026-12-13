# Ronda r2 — Santuario del maestro (2026-12-12/13)

Segunda ronda formal (agente crítico, sólo mediciones). Compara contra `santuario-2026-12-09-r1.md` (5,83). 16 salas `santuario-00..15`.

**Método** (réplica: `scratchpad/critico-medir.mjs "<zona>" fotos` + `scratchpad/critico-jefes.mjs <sala-jefe>`): carga de cada sala por `dev.ir`, conteo real de tiles/objetos/enemigos vivos, captura, bot ingenuo (derecha+tajo+salto 600 cuadros) y bot reactivo contra el jefe (5 HP, sin consumibles). Base: `main` al 2026-12-13 ~00:20 con los commits de los otros agentes (peligros-a/b, enemigos, jefes, feel). Los bots no juegan bien: sirven para roturas y órdenes de magnitud, no para sensaciones.

## Puntajes

| Rol | r1 | r2 | Δ |
|---|---|---|---|
| Jugador | 5,8 | 5,9 | +0,1 |
| Combate | 6,0 | 6,2 | +0,2 |
| Arte | 7,0 | 7,0 | 0 |
| Niveles | 5,5 | 5,8 | +0,3 |
| Sonido | 5,5 | 5,5 | 0 |
| Crítico duro | 5,2 | 5,3 | +0,1 |
| **Promedio** | **5,83** | **5,95** | **+0,12** |

## Qué cambió desde r1 (verificado)

- **Sellos `O` 16 + pilares de tinta `K` 55** (peligros-b): 55 `K` es la mayor densidad de tinta de todo el juego; tutorial `O` en santuario-01 y `K` en santuario-03.
- 37 enemigos en 4 tipos (`ofuda` 15, `sellador` 10, `sombra` 8, `komainu` 4). Sin enemigos: 04 (Tetsu), 13, 14 (Maestro), 15 (secreta).
- NPC nuevos: `d-discipulo`, `d-eco-maestro`, `d-jizo`, `otsuya-santuario`, `tetsu-santuario`. Zona con 7 NPC.
- Jefes: **Tetsu 3** (santuario-04, 32 HP, bot 10 HP en 32 s, fase 1) y **Maestro** (santuario-14, 46 HP, bot 18 HP en 22 s, fase 1): ambos matan al bot antes de la fase 2; el Maestro (46 HP) es el jefe con más HP de las 18 peleas medidas excepto el Sellado.
- Música `templo` compartida (sin pista propia). santuario-00 reportó `null/undefined` a los 0,67 s (la primera sala de la zona).
- Captura santuario-03: paleta púrpura-ámbar, farolillos y vigas; mejor lectura de plataformas que Forja.

## Bugs y sugerencias (priorizados)

### ALTA
1. **Música sin pista propia** (Sonido 5,5): comparte `templo`. Un santuario con 16 salas y el jefe final de ciclo necesita tema propio; hoy sólo difiere por el cambio a pista de jefe.
2. **Población monótona**: 15 `ofuda` = 40 % de los enemigos (todos sellos/talismanes voladores). `komainu` ×4 es el único bicho cuerpo a cuerpo de entrada (Combate).
3. **Tetsu 3 y Maestro (46 HP) no llegan a fase 2 con el bot**: peleas de ~30 s en fase 1 sin pausa; para un humano con 5 HP es larga sin checkpoint de sala (Combate).

### MEDIA
4. **55 `K` (10 salas) + 16 `O` en 16 salas**: ambos son obstáculos «con llave» (sombra / flauta); si el jugador no los entiende tutorialmente no pasa. Verificar que los tutoriales (01 y 03) se lean sin texto (Jugador).
5. **santuario-04 «Puente de Tetsu» es sala de escena + NPC + 3 `^`**: poco espacio para el duelo (30×34) (Niveles).
6. **Secreta única (santuario-15 Biblioteca)** con `mame` y vasija (Niveles).
7. **Sin gate propio**: ninguna habilidad nueva se estrena aquí (Niveles).
8. **`d-eco-maestro` (santuario-06)** adelanta la historia del Maestro: confirmar que no lo spoilea (Crítico narrativo).

### BAJA
9. HUD banner «鉄 剣 1/5» (global).
10. Salas `60×34` ×4 con fondo casi igual (Arte).
11. Nombres «Corredor de los sellos» y su II (Jugador).

## Dudas abiertas
- ¿El Maestro debe tener 46 HP y 2 fases largas o ablandar a ~38 como el Daimyō?

## Plan para r3
Tema musical propio, 2 enemigos nuevos (no ofuda), revisión de la duración del Maestro. Meta: 6,6.
