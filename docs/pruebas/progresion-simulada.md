# Verificación de progresión (simulación sobre los mapas reales)

Generado por `tools/progresion.py`. Modelo aproximado (ver cabecera del script): sirve para encontrar bloqueos de diseño, no reemplaza jugar.

**Alcanzadas 228 de 231 salas** (las que faltan son interiores a los que se entra por puerta: casa-del-farol, escondite-gonbei, tienda-kosuke). Jefes vencibles: 20.

## Qué hace falta para llegar a cada jefe con habilidad

| Habilidad | Jefe | Sala | Zona | Requisitos mínimos (alternativas) |
|---|---|---|---|---|
| iai | jefe-gran-tanuki | bosque-06 | Bosque de bambú | nada |
| kappa | jefe-kappa-dique | arrozales-09 | Arrozales anegados | nada |
| kaginawa | jefe-halconero | muralla-07 | Muralla y torre del castillo | nada |
| yamori | jefe-tsuchigumo | cuevas-05 | Cuevas del pozo | {iai} |
| grulla | jefe-yuki-onna | paso-06 | Paso nevado | {yamori} |
| tengu | jefe-gran-tengu | paso-11 | Paso nevado | {yamori} |
| sombra | jefe-umibozu | sumergida-12 | Aldea sumergida | {iai, kappa} |

## Camino al final

- **jefe-maestro** (santuario-14, Santuario del maestro): {yamori}
- **jefe-sellado** (abismo-04, Del otro lado): {yamori, sombra}
- **jefe-kitsune** (torii-11, Mil torii): {yamori}

## Trampas sin retorno (con todas las habilidades)

0 salas con algún lado del que no se vuelve al inicio: ninguna

## Distancia a cada jefe desde el inicio (tiles de recorrido estimados, todas las habilidades)

| Jefe | Sala | Zona | Tiles | Caminando a 6,75 t/s |
|---|---|---|---|---|
| jefe-sargento | aldea-guardia | Aldea quemada | 240 | 0.6 min |
| capitan | aldea-quemada | Aldea quemada | 470 | 1.2 min |
| jefe-tsuchigumo | cuevas-05 | Cuevas del pozo | 649 | 1.6 min |
| jefe-kappa-dique | arrozales-09 | Arrozales anegados | 749 | 1.8 min |
| jefe-oni-fragua | forja-09 | Forja de Kanemori | 828 | 2.0 min |
| jefe-madre-onibi | cuevas-12 | Cuevas del pozo | 840 | 2.1 min |
| jefe-gran-tanuki | bosque-06 | Bosque de bambú | 869 | 2.1 min |
| jefe-umibozu | sumergida-12 | Aldea sumergida | 1175 | 2.9 min |
| jefe-tetsu2 | bosque-19 | Bosque de bambú | 1291 | 3.2 min |
| jefe-hermanos-ninja | ciudad-05 | Ciudad del castillo | 1385 | 3.4 min |
| jefe-capitan-arcabuces | ciudad-21 | Ciudad del castillo | 2015 | 5.0 min |
| jefe-maestro-armas | arena-01 | Arena de los kenshi | 2111 | 5.2 min |
| jefe-halconero | muralla-07 | Muralla y torre del castillo | 2411 | 6.0 min |
| jefe-daimyo | muralla-12 | Muralla y torre del castillo | 2645 | 6.5 min |
| jefe-yuki-onna | paso-06 | Paso nevado | 3096 | 7.6 min |
| jefe-gran-tengu | paso-11 | Paso nevado | 3329 | 8.2 min |
| jefe-tetsu3 | santuario-04 | Santuario del maestro | 3722 | 9.2 min |
| jefe-sellado | abismo-04 | Del otro lado | 3918 | 9.7 min |
| jefe-maestro | santuario-14 | Santuario del maestro | 4107 | 10.1 min |
| jefe-kitsune | torii-11 | Mil torii | 4303 | 10.6 min |

## Contenido por zona

| Zona | Salas | Área (k tiles) | Jefes | Secretas | Oscuras |
|---|---|---|---|---|---|
| Camino del exilio | 3 | 1 | 0 | 0 | 0 |
| Aldea quemada | 24 | 16 | 2 | 3 | 0 |
| Bosque de bambú | 26 | 21 | 2 | 3 | 0 |
| Cuevas del pozo | 20 | 19 | 2 | 2 | 0 |
| Arrozales anegados | 18 | 16 | 1 | 2 | 0 |
| Ciudad del castillo | 28 | 28 | 2 | 2 | 0 |
| Arena de los kenshi | 4 | 2 | 1 | 0 | 0 |
| Muralla y torre del castillo | 20 | 21 | 2 | 2 | 0 |
| Paso nevado | 22 | 20 | 2 | 2 | 0 |
| Santuario del maestro | 16 | 19 | 2 | 1 | 0 |
| Mil torii | 12 | 12 | 1 | 0 | 0 |
| Forja de Kanemori | 16 | 13 | 1 | 1 | 16 |
| Aldea sumergida | 14 | 13 | 1 | 1 | 14 |
| Del otro lado | 8 | 7 | 1 | 0 | 0 |
