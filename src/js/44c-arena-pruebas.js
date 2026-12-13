/* ---------- Las 3 pruebas de la Arena (dōjō de los kenshi) ----------
   Las salas llevan la prop «prueba» (hub / jefe-rush / oleadas / cronometro) y un hito «prueba-*».
   Flags: save.flags['arena:prueba-jefe-rush' | 'arena:prueba-oleadas' | 'arena:prueba-cronometro'].
     jefe-rush   (arena-01) vencer al Maestro de armas en una sola vida, en ≤ 80 s de pelea activa.
     oleadas     (arena-02) dejar la sala de las gradas sin un solo bicho vivo.
     cronometro  (arena-03) matar a todos los bichos de la sala de armas en ≤ 30 s desde que entrás.
   Con las 3 se marca 'arena:pruebas-completas' y el Maestro Sōzen (arena-00) abre su compuerta final: la licencia. */
const ARENA_PRUEBAS = {
  'jefe-rush':  { kanji: '速', nombre: 'Prueba del filo veloz', sub: 'Maestro de armas vencido en menos de 80 s.' },
  'oleadas':    { kanji: '波', nombre: 'Prueba de las gradas', sub: 'Las gradas quedaron en silencio.' },
  'cronometro': { kanji: '時', nombre: 'Prueba del reloj', sub: 'La sala de armas, limpia en menos de 30 s.' },
};
const pruebaArena = id => !!(save && save.flags && save.flags['arena:prueba-' + id]);
const pruebasArenaCompletas = () => Object.keys(ARENA_PRUEBAS).every(pruebaArena);
function ganarPruebaArena(id) {
  if (pruebaArena(id)) return;
  save.flags['arena:prueba-' + id] = true;
  const P = ARENA_PRUEBAS[id], n = Object.keys(ARENA_PRUEBAS).filter(pruebaArena).length;
  showBanner(P.kanji, P.nombre, `${P.sub} (${n}/3)`, 3.4); sfx('bolsa');
  if (pruebasArenaCompletas()) save.flags['arena:pruebas-completas'] = true;
  writeSave();
}
const _arena = { k: null, t: 0, visto: false, rush: 0 };
function _arenaTick(dt) {
  _envolverSozen();
  if (!cur || state !== 'play') return;
  if (_arena.k !== cur.key) { _arena.k = cur.key; _arena.t = 0; _arena.visto = false; _arena.rush = 0; }
  _arena.t += dt;
  const vivos = enemies.filter(e => e.alive !== false && e.hp > 0 && e.kind !== 'jefe').length;
  if (vivos) _arena.visto = true;
  if (cur.key === 'arena-01') {
    if (jefe && jefe.id === 'maestro-armas' && jefe.activo && !jefe.ganado) _arena.rush += dt;
    else if (!jefe && !(save.flags['jefe:maestro-armas'])) _arena.rush = 0;
    if (save.flags['jefe:maestro-armas'] && _arena.rush > 0 && _arena.rush <= 80) ganarPruebaArena('jefe-rush');
  } else if (cur.key === 'arena-02') {
    if (_arena.t > 1.5 && !vivos) ganarPruebaArena('oleadas');
  } else if (cur.key === 'arena-03') {
    if (_arena.visto && !vivos && _arena.t <= 30) ganarPruebaArena('cronometro');
  }
}
const _updatePlayerArena = updatePlayer;
updatePlayer = function (dt) { _updatePlayerArena(dt); _arenaTick(dt); };

// compuerta final: el Maestro Sōzen paga la licencia cuando están las 3 (NPCS se define en 63: se envuelve al primer cuadro)
function _envolverSozen() {
  const N = typeof NPCS !== 'undefined' && NPCS['maestro-dojo'];
  if (!N || N._licencia) return;
  N._licencia = true;
  const _hablarSozen = N.hablar;
  N.hablar = function* (E, n, vez) {
    if (save.flags['arena:pruebas-completas'] && !save.flags['arena:licencia']) {
      save.flags['arena:licencia'] = true;
      yield E.decir('maestro-dojo', ['Las tres. Filo, gradas y reloj. Hace años que nadie las cierra.', 'La compuerta del fondo es tuya. Llevá esto: lo que mi alumno nunca quiso cargar.']);
      save.mon = (save.mon || 0) + 150; sfx('bolsa'); writeSave();
      yield E.aviso('免', 'Licencia del dōjō', 'Las tres pruebas, cumplidas. +150 mon.', 3.6);
      return;
    }
    yield* _hablarSozen.call(this, E, n, vez);
  };
}
