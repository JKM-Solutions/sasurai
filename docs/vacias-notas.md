# Salas vacías — decisiones (tanda 2, agente `vacias`)

Criterio de «vacía» (el mismo de r2): sala sin ningún objeto `enemigo`. Censo sobre HEAD `78cfae1`: **36 salas** en 5 zonas (los números de r2 contaban 13/9/7/5/5 porque otros agentes ya habían plantado enemigos). Se pobló **22 de 36 (61 %)**; las 14 restantes son respiro deliberado.

Receta: 2-4 enemigos del repertorio de la zona (ninguno nuevo, ninguno ajeno), 1-2 peligros (estacas `^`; las salas que ya tenían brasas, sierras o estacas no suman otra) y 1 vasija si no tenían. Nada se colocó a ≤ 8 tiles de una linterna (esos enemigos no aparecen nunca: `salas.py analizar` lo marca) ni en los bordes de la sala (transiciones). Las estacas van en tramos de suelo de ≥ 7 tiles, lejos de los extremos, para que se salten y nunca cierren un paso.

## Ciudad (13 vacías → 9 pobladas)
| Sala | Decisión | Contenido |
|---|---|---|
| ciudad-00 Puerta de la ciudad | poblada | arcabucero + perro guardia + vasija (ya tenía estacas) |
| ciudad-01 Escalinata | poblada | farolero + ninja + estacas + vasija (lejos de la linterna) |
| ciudad-02 Barrio de los artesanos | poblada | farolero, arcabucero, ninja + estacas + vasija |
| ciudad-03 Patio trasero | poblada | samurai + perro guardia + vasija (ya tenía estacas) |
| ciudad-04 Callejón sin luna | poblada | ninja, sohei, samurai + estacas |
| ciudad-12 Muro del barrio | poblada | farolero + perro guardia + estacas + vasija |
| ciudad-17 Calle de las linternas | poblada | 4 enemigos + estacas + vasija |
| ciudad-23 Barrio de los artesanos, tras la feria | poblada | farolero + perro guardia + estacas + vasija |
| ciudad-26 Torre del gong | poblada | sohei + perro guardia + estacas (ya guarda vasija y omamori) |
| ciudad-05 Tejado de los hermanos | **respiro** | antesala del jefe (escena de los hermanos ninja) |
| ciudad-21 Portón de los arcabuces | **respiro** | antesala del Capitán; ya tiene portones y estacas |
| ciudad-24 Casa de té escondida | **respiro** | secreta con NPC (Mame): descanso de recompensa |
| ciudad-27 Pozo del templo | **respiro** | agua y un ashigaru pintado en la rejilla: ya no está vacía de verdad |

## Muralla (7 → 4)
| Sala | Decisión | Contenido |
|---|---|---|
| muralla-04 Piso alto | poblada | ninja, arcabucero, halcón (ya tenía sierra) |
| muralla-13 Torre de vigía | poblada | ninja + halcón (ya tenía sierra) |
| muralla-16 Pasillo de los guardias dormidos | poblada | 2 ninja, arcabucero, halcón + estacas + vasija (vertical 30×34) |
| muralla-18 Celda olvidada | poblada | un ninja de guardia + estacas (secreta, 1 solo enemigo a propósito) |
| muralla-07 Halconera | **respiro** | arena del minijefe |
| muralla-12 Salón del daimyō | **respiro** | arena del jefe |
| muralla-17 Tesoro del daimyō | **respiro** | secreta de tesoro, el premio no se defiende |

## Paso (7 → 4)
| Sala | Decisión | Contenido |
|---|---|---|
| paso-03 Sendero helado | poblada | 2 lobos + karasu + estacas |
| paso-07 Ladera de la avalancha | poblada | lobo, centinela de Kuroda, karasu + estacas |
| paso-20 Nido de las grullas | poblada | karasu + copo de ventisca (suelo estrecho: sólo voladores; ya tenía estacas) |
| paso-21 Cueva del ermitaño helado | poblada | centinela de Kuroda + karasu (ya tenía estacas) |
| paso-01 Altar del caminante | **respiro** | linterna + hielo + 5 estacas: ya es duro de cruzar y es el descanso de la zona |
| paso-06 Cueva de la mujer de nieve | **respiro** | arena del minijefe |
| paso-11 Cumbre del tengu | **respiro** | arena del jefe |

## Forja (5 → 3)
| Sala | Decisión | Contenido |
|---|---|---|
| forja-00 Bajada a la forja | poblada | salamandra + 2 chispas + vasija (ya tenía brasas) |
| forja-06 Horno viejo | poblada | salamandra + oni herrero + chispa (ya tenía brasas y estacas) |
| forja-15 Veta de hierro de estrella | poblada | salamandra + chispa guardan la secreta (ya tenía brasas) |
| forja-01 Pasillo de las forjas calladas | **respiro** | linterna + Kanemori, entre la entrada y las prensas |
| forja-09 Corazón de la fragua | **respiro** | arena del jefe |

## Sumergida (4 → 2)
| Sala | Decisión | Contenido |
|---|---|---|
| sumergida-06 Mercado ahogado | poblada | ahogado, kappa viejo, pez linterna |
| sumergida-11 Canal oscuro, compuerta | poblada | 2 kappa viejo + pez linterna + estacas (fuera del radio de la linterna) |
| sumergida-12 Fosa del Umibōzu | **respiro** | arena del jefe |
| sumergida-13 La aldea de antes del fuego | **respiro** | secreta narrativa: el silencio es el punto |

## Verificación
- `node tools/build.mjs`: 231+ salas, sin errores.
- `tools/progresion.py`: todas las salas de las cinco zonas alcanzables; las únicas no alcanzadas son las 3 de la Aldea quemada y `torii-13` (sala nueva de otro agente), ajenas a esta tarea. El total subió de 228/231 a 232/236 porque otros agentes sumaron salas.
- `tools/salas.py analizar` sobre las 22 salas: sin avisos nuevos (los de `paso-03` —vasija:50 y plataformas— ya estaban).

## Pendiente / ojo
- Sin probar a mano en el navegador: el emplazamiento es automático y se revisó en texto. Conviene recorrer ciudad-17, muralla-16 y sumergida-11 en la próxima ronda.
- Las estacas son el único peligro nuevo: el motor ya tiene barro, sierras y tinta, pero se prefirió no mezclar mecánicas en zonas que no las enseñan.
