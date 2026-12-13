# Enemigos — notas (agente enemigos, 2026-12-12)

## Bestias nuevas (motores en `47b-mov-extra.js`, fichas en `48c-bestias-extra.js`)
| id | zona | motor | idea |
|---|---|---|---|
| `mukade` Ciempiés de bambú 竹百足 | Bosque | `mukade` | patrulla pisos y ramas; se yergue (aviso) y se lanza a lo largo; después cabeza baja (ventana) |
| `dormilon` Lirón-oni 眠鼠 | Bosque | `dormilon` | ovillo de hojas («oculto»); al acercarte rueda dos veces pared a pared y queda mareado |
| `kappa-joven` 子河童 | Arrozales | `kappa` (reuso) | kappa chico: 2 de vida, más rápido |
| `gusano-ciego` 盲蟲 | Cuevas | `gusano` (reuso) | pálido, sin ojos, emboscada de pozo |
| `eco-torii` Guardián eco 鳥居守 | Torii | `eco` (reuso) | sombra negra con filo rojo, atraso 1,25 s |
| `toro` Linterna guardiana 灯籠守 | Torii | `tirador` (reuso) | linterna de piedra firme que lanza 3 ofudas en abanico |

`variante(base, extra)` clona una ficha sin copiar el `id`.

## Plantado (objetos `enemigo`, con `tools/salas.py agregar`)
- Arrozales: las 11 salas que estaban vacías o con 1 bestia (kakashi + kappa joven + langosta).
- Bosque: 17 salas (mukade / dormilón; se dejó **bosque-19** sin tocar: es el pasillo de Tetsu 2).
- Cuevas: gusanos ciegos en los pozos verticales (02, 04, 05, 06, 14, 15) + algún común en 03/12/16/17/19.
  El tsuchigumo («arana») no está sobresaturado: 1 sola sala (cuevas-08); el jefe es aparte.
- Torii: 10 salas con guardianes-eco y linternas (no en la 00 ni en la 11).
- Margen: ninguno a menos de 6-8 tiles de un borde (nada emboscando en la puerta), a ≥7 tiles entre sí.

## Arte por zona (`21h-adornos.js`)
Se engancha sobre `drawFar/drawMid/drawFg`, `buildDeco` y `updateWorld` sin reemplazar nada:
Bosque (torii chicos al fondo, cañas caídas, hojarasca) · Arrozales (acequias, espigas cargadas, bandada de garzas) ·
Muralla (estandartes rotos, picas, antorchas de cuerno con luz) · Santuario (ofudas, shimenawa con shide, campanas colgando) ·
Forja (sacos de carbón + chispas sumadas, sin ctx.filter) · Torii (sólo rojo/negro, procesión de siluetas, sin flora; kitsunebi pasa a rojo) ·
Sumergida (vigas hundidas + burbujas) · Abismo (estrellas apagadas, árboles sin raíz flotando).
Densidad: tope `COLS/16` por sala.

## Pendiente
- Sprites de títere (`b-<id>`) para las 6 bestias nuevas: hoy son dibujo por código.
- Balance humano: dormilón (daño de contacto al rodar) y toro (3 ofudas) sin pasada con jugador.
- Los adornos de capa no tienen animación (las capas se hornean); sólo chispas y burbujas son partículas.
