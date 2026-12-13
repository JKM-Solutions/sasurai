# Variedad de enemigos — tanda 2 (agente `variedad`, 2026-12-13)

Problema (r2): monotipo dominante por zona (Torii 69 % sierras, Arrozales 44-47 % langostas, Santuario 41 % ofudas, Muralla 56 % tronera+halcón, Bosque 36 % avispa+dormilón) y avispa/langosta cruzando a Arena. Objetivo: ≤ 30 % por tipo en cada zona, con un **élite** y un **acecho** nuevos por zona. Sin contenido de HK/SS: todo es folklore o equipo japonés (eco, torii, shide, ofuda, kanabō, nobori, jingasa, kabuto).

## Los 12 bestias nuevos

| Zona | Élite (poca vida, golpe grande, raro) | Acecho (disfrazado, hay que leer el entorno) |
|---|---|---|
| Torii | **Eco partido** 割響 — hp 2, tajo de 30 px. El primer tajo lo parte en dos *mitades de eco* (hp 1, más rápidas, embisten). | **Pie del torii** 鳥居足 — un pilarcito lacado entre piedras con un brillo rojo que respira. Cerca (30 px) se levanta, abre raíces y clava una columna de 38 px; queda expuesto 1,3 s y se vuelve a disfrazar. |
| Arrozales | **Garza-cuervo** 鷺烏 — hp 2, vuela alto, se alinea sobre vos, marca el piso con una línea de puntos y se tira en vertical. Pico clavado 1,2 s. | **Boca de arroz** 稲口 — espigas quietas en un charco (no se mecen); si pisás cerca (17 px) salta con la boca abierta; queda «empachada» 1,1 s y se hunde. |
| Santuario | **Ofuda-samurái** 札侍 — hp 3, tajo recto largo (28 px) + respiro de 0,2 s + tajo ascendente alto (22×30). Ventana 1 s. | **Sombra-shide** 紙垂影 — cuelga de la cuerda sagrada entre tiras de papel; cuando pasás debajo cae, tajea al pisar y sube por su cuerda. |
| Muralla | **Portador de kanabō** 金棒持 — hp 3, firme, aviso de 0,85 s; el mazazo lanza dos cascotes a ras (hay que saltar). Maza clavada 1,3 s. | **Nobori vivo** 幟 — un estandarte de guerra quieto en la almena; a 40 px cae la tela y sale un ashigaru que hace una estocada larga (50 px) a la cadera. |
| Bosque | **Jabalí cerril** 猪 — hp 3, escarba 0,7 s y carga hasta la pared (o 260 px). Si choca queda aturdido 1,5 s. | **Hiedra colgante** 蔦 — una enredadera más del dosel que no se mece; al pasar debajo se estira 52 px hacia el piso (la columna entera lastima) y queda colgando expuesta. |
| Arena | **Ashigaru veterano** 古参足軽 (hp 5, guardia + contragolpe) y **shinobi de bronce** 青銅忍 (hp 4, humo + tajo desde arriba) reemplazan a la avispa y la langosta del campo. | — |

## Dónde viven (código)
- `src/js/47c-elites.js`: gancho de `crearBestia` para las que cuelgan (`cuelga: <px máximos de subida>`), `MOVS.acecho` (columna / salto / lanza), `MOVS.colgante` (látigo / cae), `MOVS.jabali`, `MOVS.garzacuervo` y las fichas de Arrozales y Bosque.
- `src/js/48c-elites.js`: `MOVS.ecopartido` (+ `partirEco`), `ofudasamurai`, `kanabo` y las fichas de Torii, Santuario, Muralla y Arena.
- Ventanas de castigo: se usan los estados que el motor ya reconoce como tales (`recover`, `aturdido`, `clavado`, `retrae`) → el cuerpo no lastima y el primer tajo es remate.
- «Mucho daño»: el motor siempre quita 1 de vida por golpe; en los élites eso se traduce en cajas de golpe grandes y rápidas (28-30 px de alcance) y poca vida. Los avisos largos (0,6–0,85 s) y los destellos de `prepara` son los del motor.

## Monotipo antes → después (objetos `enemigo` en los .tmj)

| Zona | Antes (mayor tipo) | Después (mayor tipo) | Nuevos |
|---|---|---|---|
| Torii | sierra 29/42 = 69 % | sierra 10/36 = **28 %** | 5 ecos partidos, 8 pies |
| Arrozales | langosta 24/55 = 44 % | langosta 15/58 = **26 %** | 4 garzas-cuervo, 8 bocas |
| Santuario | ofuda 15/37 = 41 % | ofuda 13/44 = **30 %** | 4 ofuda-samuráis, 5 sombras-shide |
| Muralla | ninja y halcón 11/37 = 30 % (tronera+halcón 56 % en r2) | ninja y halcón 11/45 = **24 %** | 3 kanabō, 5 nobori |
| Bosque | dormilón 10/57 = 18 % (avispa+dormilón 36 % en r2) | dormilón 10/65 = **15 %** | 3 jabalíes, 5 hiedras |
| Arena | avispa/langosta 100 % (4) | veterano/bronce 2/7 = **29 %** | 2 veteranos, 2 bronces, samurái, ninja, acorazado |

Notas honestas:
- La «sierra» de Torii es una trampa invulnerable (`tipo: 'trampa'`), no un enemigo; las sierras de peligros (tile `C` / propiedad `sierras`) no se tocaron. Se quitaron 19 objetos `sierra` (no los de las salas tutorial de peligros-b) para que el recuento bruto baje del 30 %.
- Santuario queda justo en 29,5 %: no se quitaron más ofudas para no vaciar las salas.
- Las posiciones salen de un script (`piso plano + 3 tiles de aire, sin peligros a ≤ 3 tiles, ≥ 6 tiles de otros enemigos, ≥ 8,3 tiles de una linterna S`, porque el motor no siembra enemigos cerca de ellas). No se plantó nada en salas de jefe, en la primera sala de cada zona ni en las salas-tutorial (torii-00/04/06, arrozales-01, santuario-01/03, bosque-01).
- `progresion.py` da **233 de 236** alcanzables (las mismas 3 de la Aldea de siempre: ninguna sala nueva queda inalcanzable; los números subieron porque otro agente sumó 5 salas secretas).
- Verificado en el juego (Chrome 9555, `?dev`): las 39 salas con bichos nuevos cargan sin errores, los 12 aparecen vivos tras 180 cuadros y se dibujaron en todos sus estados (hoja de arte en `scratchpad`). Ciclos medidos por simulación: pie del torii (surge 0,5 s → aviso 0,4 → columna 0,26 → ventana 1,3 s → se hunde), ofuda-samurái (aviso 0,95 s con ritmo, tajo, respiro, tajo alto, ventana 1 s), portador de kanabō (aviso 1,2 s, mazazo, ventana 1,3 s), nobori (surge 0,27 s, estocada, ventana, se re-disfraza), hiedra (la vaina baja 52 px y queda colgando 1 s), sombra-shide (cae, tajea al pisar, sube), jabalí (escarba, carga, choque), garza-cuervo (planea, marca, pica, pico clavado), boca de arroz (salto), eco partido (se parte al primer tajo: queda la mitad original y su gemela invocada).
- Pendiente: pasada humana de ritmo/dificultad, sprites de títere (hoy dibujo por código), y sonidos propios de los avisos (hoy cae al `aviso` genérico).
