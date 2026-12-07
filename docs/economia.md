# Economía (modelo de ingreso y gasto)

Generado por `tools/economia.py`. Ingreso = vasijas + enemigos (promedio de la zona) + jefes (40), sin contar el redondeo ni los amuletos que alteran las monedas. «Antes» es la economía previa al ajuste; «ahora» aplica los factores de `ECON` (src/js/69-economia.js) y los precios ×3.5.

| Zona | Ingreso antes | Ingreso ahora | Acumulado ahora | Gasto disponible ahora (acum.) | Se puede comprar |
|---|---|---|---|---|---|
| camino | 20 | 7 | 7 | 0 | 100 % |
| aldea | 733 | 293 | 300 | 1428 | 21 % |
| bosque | 714 | 392 | 693 | 1568 | 44 % |
| cuevas | 692 | 450 | 1143 | 1726 | 66 % |
| arrozales | 631 | 442 | 1584 | 1883 | 84 % |
| ciudad | 641 | 513 | 2097 | 2863 | 73 % |
| muralla | 713 | 642 | 2739 | 3073 | 89 % |
| paso | 748 | 748 | 3486 | 4228 | 82 % |
| santuario | 616 | 677 | 4164 | 4508 | 92 % |
| arena | 103 | 103 | 4266 | 4613 | 92 % |
| forja | 500 | 500 | 4766 | 4806 | 99 % |
| sumergida | 470 | 470 | 5236 | 5050 | 100 % |
| torii | 345 | 345 | 5581 | 5260 | 100 % |
| abismo | 322 | 386 | 5967 | 5576 | 100 % |

**Total del juego:** ingreso antes 7246 · ahora 5967 · gasto en tiendas hoy 5576 (×3.5).
Fuera de las tiendas actuales quedan por venir: mejoras de espada, más amuletos, herramientas, viaje rápido; ahí está el sumidero que falta (ver docs/plan-implementacion.md).

**Antes del ajuste:** sólo en la Aldea entraban ~753 mon y el primer baúl costaba ~408: se compraba casi todo en un par de salas.
