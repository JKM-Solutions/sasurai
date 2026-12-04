# Notas para el plan (pendientes de pasar al roadmap)

Ideas que el usuario va dejando mientras se trabaja. **No son para hacer ya**: van al roadmap
(«Sasurai — Roadmap», Doc en claude.ai) cuando se replanifique.

## 2026-12-04

### Historia más profunda
- La historia actual hay que cambiarla: más profunda, con giros y cambios.
- Varios personajes con peso propio, al estilo Hollow Knight: personajes que reaparecen en distintos
  lugares, con arcos que avanzan a medida que se los vuelve a encontrar.
- Misiones secundarias.
- Áreas ocultas (más allá de los recovecos tras paredes agrietadas que ya existen).

### Cinemáticas y presentación
- Ver cómo hacer cinemáticas con calidad profesional.
- Transiciones entre escenas/zonas.
- Entrada de jefes: escena de presentación del jefe (cartel con nombre, cámara, música) y sus
  transiciones (inicio del combate, cambio de fase, derrota).

### Diseño de niveles: nada que no lleve a ningún lado
- Hoy hay plataformas que no llevan a ningún lado y rincones donde no hay nada. Regla: cada
  plataforma, rama o recoveco tiene que llevar a algo (un secreto, un objeto, un atajo, un personaje,
  una vista) o no va.
- El usuario marca estos casos (y otras ideas) en el visor de escenarios (`visor.html`), que guarda
  las notas en `docs/notas-mapa.json`.

### Escala del juego (2026-12-04)
- En extensión, el juego tiene que ser como Hollow Knight o Silksong: **muchos escenarios y zonas**,
  muchas zonas ocultas, coleccionables, NPCs, jefes y minijefes. La biblia (`docs/biblia.md`) y el
  roadmap se planifican a esa escala; los sistemas (escenas, diálogos, jefes) se arman pensando en
  decenas de personajes y jefes, no en un puñado.

## Pendiente tras la Aldea completa (2026-12-04)
- **Tiendas**: HECHO (mon, vasijas, bolsa al morir, Kōsuke). Omamori HECHOS (7 en la Aldea). Falta: precios y efectos a balancear jugando.
- **Títeres** para O-Tsuya, Tetsu, Gonbei, Kōsuke y el Capitán: hoy son figuras procedurales provisorias.
- Biblia (`docs/biblia.md`) en borrador: falta la revisión del usuario.

## Boceto del mapa completo (2026-12-04)
El usuario pidió un boceto del mapa final porque la primera parte es muy corta: el jefe aparece a 2 pantallas y hay poca variedad de enemigos. Quiere escala HK: muchas salas por zona, varias zonas con su complicación y zonas bloqueadas por habilidad.
- `boceto.html`: vistas Mundo, Aldea (detalle), Progresión y Enemigos.
- Los datos están en `docs/mundo-boceto.json`; se edita ahí.
- Tamaño: 14 zonas (5 opcionales), unas 230 salas, 10 jefes y 11 minijefes, 52 tipos de enemigo y 9 habilidades.
- Está en BORRADOR: espera la revisión del usuario antes de construir.
