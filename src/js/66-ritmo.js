/* ---------- Ritmo del combate ----------
   Primera versión (2026-12-05): todo el tiempo de los enemigos al 85 % y vida ×1,5. El equipo de prueba lo marcó como
   «cámara lenta» (la gravedad también se frenaba) y vidas parejas. Ahora: tiempo real para todo, y sólo el AVISO
   (estado «prepara») dura más, para leerlo. Las vidas van a mano en cada bestia (47/48-bestias-*.js). */
const RITMO = { prepara: .7, resto: 1, balas: .9, jefe: 1 };
const ritmoBestia = e => e.st === 'prepara' ? RITMO.prepara : RITMO.resto;
// vidas de la primera área, a mano (el resto queda como está definido)
// vidas a mano: viven lo suficiente para mostrar su patrón (ronda 4)
for (const [id, hp] of Object.entries({ aldeano: 3, arquero: 3, cuervo: 2, perro: 4 })) if (BESTIAS[id]) BESTIAS[id].hp = hp;
