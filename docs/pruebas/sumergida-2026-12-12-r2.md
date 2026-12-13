# Ronda r2 — Aldea sumergida (2026-12-12/13)

Segunda ronda formal (agente crítico, sólo mediciones). Compara contra `sumergida-2026-12-09-r1.md` (5,92). 14 salas `sumergida-00..13`.

**Método** (réplica: `scratchpad/critico-medir.mjs "<zona>" fotos` + `scratchpad/critico-jefes.mjs <sala-jefe>`): carga de cada sala por `dev.ir`, conteo real de tiles/objetos/enemigos vivos, captura, bot ingenuo (derecha+tajo+salto 600 cuadros) y bot reactivo contra el jefe (5 HP, sin consumibles). Base: `main` al 2026-12-13 ~00:20 con los commits de los otros agentes (peligros-a/b, enemigos, jefes, feel). Los bots no juegan bien: sirven para roturas y órdenes de magnitud, no para sensaciones.

## Puntajes

| Rol | r1 | r2 | Δ |
|---|---|---|---|
| Jugador | 5,8 | 5,5 | −0,3 |
| Combate | 6,0 | 6,0 | 0 |
| Arte | 7,0 | 6,8 | −0,2 |
| Niveles | 5,5 | 5,6 | +0,1 |
| Sonido | 6,2 | 6,2 | 0 |
| Crítico duro | 5,0 | 5,0 | 0 |
| **Promedio** | **5,92** | **5,85** | **−0,07** |

Baja leve: la zona ahora pierde legibilidad. Es la única que retrocede en r2.

## Qué cambió desde r1 (verificado)

- **Pilares de tinta `K` ×30** en 7 salas (peligros-b) sobre una zona que ya es **100 % oscura** (14/14 salas con `oscuro`).
- 22 enemigos (`kappa-viejo` 8, `ahogado` 5, `pez` 5, `anguila` 4); 5 salas sin enemigos (06, 07, 11, 12 jefe, 13 secreta). Peligros: `W` 43, `P` 7, `K` 30.
- F5: `d-ahogado`, `d-anguila`, `d-nino-coral`, lectura `sumergida-hoja`. 4 NPC en total.
- Jefe **Umibōzu** (sumergida-12, 32 HP, 90×17): bot 14 HP en 20 s, fase 1, murió (r1 de esta medición lo ganó 1 de 2 veces: varianza alta).
- Música `sumergida` propia en 13/14 (única zona del sector con tema del agua propio); sumergida-13 «La aldea de antes del fuego» secreta sin enemigos.

## Bugs y sugerencias (priorizados)

### ALTA
1. **Legibilidad**: captura sumergida-03 «Plaza bajo el agua» es casi un cuadrado negro con partículas cian; sólo el halo del farol del jugador es visible. No se distinguen suelo, pared ni enemigos (Arte, Jugador). Subir luz ambiente o pintar contornos de roca en tono frío.
2. **Oscuro + `K` + `W` en 14/14 salas**: tres capas que quitan información; combinadas con el banner del HUD, la zona queda sin contraste. Relajar oscuridad en 04, 08, 10 (salas de 90×17) (Niveles, Jugador).
3. **Umibōzu**: salto de resultado entre corridas (gana/pierde 1-1 con el mismo bot); sugiere un patrón con ventana aleatoria que a veces regala el combate y a veces no (Combate).

### MEDIA
4. **Sin enemigos en 5/14** incluyendo 06 «Mercado ahogado» y 07 «Templo sumergido» (buenas para narrar, pero sin recompensa) (Niveles).
5. **`pez` ×5 y `anguila` ×4**: nadadores; pocos enemigos terrestres/aéreos para zonas fuera del agua (Combate).
6. **Secreta única (sumergida-13)** sin objetos ni NPC (0 vasijas/omamori/NPC en el recuento): sala vacía que se vende como «la aldea de antes del fuego» (Niveles, Crítico). Pendiente desde r1.
7. **El cambio de sumergida-00** (tema `camino/aldea` a los 0,67 s) deja unos instantes de música equivocada en la entrada al mundo submarino (Sonido, global).
8. **Nombres duplicados**: «Puente hundido» y «II», «Canal oscuro» y «II» (Jugador).

### BAJA
9. HUD banner «鉄 剣 1/5» (global).
10. `d-nino-coral` (sumergida-10) sin icono distintivo en la escena a oscuras (Arte).

## Dudas abiertas
- ¿La oscuridad total es de diseño (la Nada come el color) o es una consecuencia del tinte automático de `peligros-b`?

## Plan para r3
Subir luz ambiente 15-20 %, rellenar la secreta 13, estabilizar Umibōzu. Meta: 6,3.
