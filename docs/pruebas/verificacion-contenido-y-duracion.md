# Verificación de progresión, contenido y duración (2026-12-07)

Fuentes: `tools/progresion.py` (simulación sobre los mapas reales; detalle en `progresion-simulada.md`) y el conteo de objetos de `maps/*.tmj`.
**Es una verificación estática y aproximada: nadie jugó el juego de punta a punta.** Las 11 rondas de prueba cubrieron sólo la Aldea (27 de 231 salas).

## 1. ¿Se puede terminar? (según el modelo)
- 228 de 231 salas alcanzables; las 3 restantes son interiores con puerta (casa-del-farol, escondite-gonbei, tienda-kosuke).
- Los 21 jefes son alcanzables, incluido el final (maestro, `santuario-14`) y los dos finales opcionales (sellado, kitsune).
- 0 trampas sin retorno con todas las habilidades.
- Orden: iai (gran tanuki, sin requisitos) → yamori (tsuchigumo, necesita iai) → con yamori se llega a casi todo, incluido el santuario. Sombra necesita {iai, kappa} y abre «Del otro lado».
- **Hallazgo de diseño:** según el modelo, yamori solo abre el camino al final; grulla, kaginawa y tengu no son obligatorias (el modelo trata el trepado de pared como universal, así que puede ser generoso). Si es intencional, 3 de 7 habilidades son opcionales; si no, hay gates que no gatean.
- Limitaciones del modelo: saltos aproximados (alto, hueco), sin enemigos/proyectiles, sin plataformas móviles, sin arenas que se cierran, sin la oscuridad (farol) ni el hielo/viento; los portones G se abren cuando cae el jefe de esa sala.

## 2. Contenido (conteo de los mapas)
| | Total |
|---|---|
| Salas | 231 (14 zonas) |
| Jefes / minijefes | 21 peleas |
| Tipos de enemigo | 52 (380 colocados, 1,65 por sala) |
| NPC | 27 · lecturas 50 · vasijas 118 |
| Amuletos (omamori) | 8 (6 zonas sin ninguno) |
| Fragmentos de máscara | 13 |
| Mejoras de espada (hierro) | 4 (todas en la Forja) |
| Palancas | 2 · linternas (descanso) 31 |
| Habilidades | 7 por jefe + dash/farol |

Aviso: hay zonas con muy poca variedad (Mil torii: 1 tipo de enemigo; Santuario: 4; Sumergida: 4) y la mayoría fuera de la Aldea es «primer armado» con arte y balance provisorios.

## 3. Duración estimada (suposiciones explícitas, sin medición real)
- Ruta mínima al jefe final: 69 salas, ~4100 tiles (≈10 min corriendo sin pelear) pasando por 8 jefes; hay que sumar los desvíos para iai y yamori.
- Supuestos: ~1,5 min por sala en la ruta (explorando y peleando), ~6 min por jefe la primera vez (3-4 intentos), +20 % de muertes y vuelta atrás.
- **Historia principal, jugador nuevo: ~4-6 h.** Con exploración natural: ~6-8 h. **100 % (231 salas, 21 jefes, secretas, objetos): ~10-13 h.**
- Referencia que me pasó el usuario (Hollow Knight): 27-28 h historia, 43 h con extras, 65-70 h al 100 %. Sasurai hoy está en ~1/5 de la historia principal y ~1/6 del 100 %.
- Corrección: la estimación que di en el chat antes de este análisis (6-9 h / 12-18 h) era optimista; ésta se apoya en el conteo de salas y la ruta.

## 4. Brechas contra un metroidvania de venta (a confirmar con el precio objetivo)
1. Duración: 4-6 h de historia es corto para el rango de precio de un metroidvania de referencia como Hollow Knight; sí es comparable con juegos de ~8-10 h si el pulido fuera alto.
2. Pulido: la Aldea llegó a ~8,1/10 en 11 rondas. Las otras 13 zonas no pasaron ni una ronda: asumí 3-5 rondas por zona.
3. Sistema de progresión: sólo 8 amuletos y 13 fragmentos; HK tiene decenas de amuletos y mejoras. Pocos coleccionables = poca razón para explorar.
4. Densidad de enemigos baja (1,65/sala) y variedad pobre en zonas tardías.
5. Falta una verificación jugando (bots por zona + una persona de punta a punta).
