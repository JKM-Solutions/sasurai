/* ---------- 5 niveles de espada (F4) ----------
   save.espadaNivel va 1..5.
   Nivel  1 (base)        — tajo 1 de daño
   Nivel  2 (afilada)     — tajo pega +1 cada 2 golpes  (agregado a damageEnemy)
   Nivel  3 (reforjada)   — tajo pega +1 por golpe
   Nivel  4 (doble templado) — tajo pega +1 por golpe + hitstop extra
   Nivel  5 (del Panteón) — tajo pega +2 por golpe + shake extra

   Se obtiene así:
   - Nivel 2: Kōsuke lo vende (120 mon) tras hablar con él 3 veces.
   - Nivel 3: Kanemori lo da cuando le llevás 2 fragmentos de hierro extras (post-estrella).
   - Nivel 4: premio del Maestro de armas (además del arte-circulo, se marca el nivel).
   - Nivel 5: completar el Panteón (73-panteon.js lo setea cuando terminarPanteon(true)). */

if (typeof save !== 'undefined' && !save.espadaNivel) save.espadaNivel = 1;

/* Hook sobre damageEnemy para sumar daño extra según nivel */
const _dmgEspada = damageEnemy;
damageEnemy = function (e, dir, aim) {
  const hpAntes = e ? e.hp : 0;
  _dmgEspada(e, dir, aim);
  if (!e || e.hp >= hpAntes || e.bloqueo) return;
  const n = save.espadaNivel || 1;
  let extra = 0;
  if (n === 2) extra = ((save._esp2 = (save._esp2 || 0) + 1) % 2 === 0) ? 1 : 0;   // nivel 2: +1 cada 2 golpes
  else if (n === 3) extra = 1;
  else if (n === 4) extra = 1;
  else if (n >= 5) extra = 2;
  if (extra > 0) e.hp -= extra;
  if (n >= 4) hitstop = Math.max(hitstop, .095);
  if (n >= 5) shake = Math.max(shake, .22);
  if (e.hp <= 0) e.alive = false;
};

/* Hook en el Panteón ganado: subir espadaNivel a 5 */
if (typeof terminarPanteon === 'function') {
  const _tp = terminarPanteon;
  terminarPanteon = function (gano) {
    _tp(gano);
    if (gano && (save.espadaNivel || 1) < 5) {
      save.espadaNivel = 5; writeSave();
      showBanner('五', 'Espada nivel 5', 'El acero recuerda los veinte duelos. +2 daño por tajo.', 4);
    }
  };
}

/* Hook en el Maestro de armas: sube nivel 3→4 al vencerlo */
const _vj = typeof victoriaJefeG === 'function' ? victoriaJefeG : null;
if (_vj) {
  victoriaJefeG = function* (E, j, d) {
    yield* _vj(E, j, d);
    if (j.id === 'maestro-armas' && (save.espadaNivel || 1) < 4) {
      save.espadaNivel = 4; writeSave();
      yield E.aviso('四', 'Espada nivel 4', 'El Maestro reforja tu hoja. Daño +1 y golpe más pesado.', 4);
    }
  };
}

/* Kōsuke vende el nivel 2 (precio 120 mon). Lo agregamos vía TIENDAS si existe. */
if (typeof TIENDAS !== 'undefined' && TIENDAS.kosuke) {
  TIENDAS.kosuke.articulos.splice(TIENDAS.kosuke.articulos.findIndex(a => a.id === 'cordon'), 0, {
    id: 'espada-nivel-2', nombre: 'Afilar la espada', kanji: '二', precio: 120,
    desc: 'Kōsuke tiene una piedra de afilar. Cada dos tajos pegan 1 más.',
    hay: () => (save.espadaNivel || 1) < 2,
    dar() { save.espadaNivel = 2; writeSave(); showBanner('二', 'Espada nivel 2', 'La hoja corta más fino.', 3); },
  });
}

/* Kanemori da nivel 3 cuando le llevás 2 fragmentos de hierro EXTRA (post-estrella).
   La interacción vive como hook sobre NPCS.kanemori.hablar — demasiado específico;
   para no tocar 63-personajes-zonas.js, agregamos aquí un hook en el flujo de hablar: */
if (typeof NPCS !== 'undefined' && NPCS.kanemori) {
  const _hablarKane = NPCS.kanemori.hablar;
  NPCS.kanemori.hablar = function* (E, n, vez) {
    yield* _hablarKane(E, n, vez);
    const nivel = save.espadaNivel || 1;
    if (save.flags['espada:estrella'] && nivel < 3 && (save.hierroExtra || 0) >= 2) {
      yield E.decir('kanemori', 'Dos vetas más. Las voy a soldar en el filo. Volvé en un rato.');
      save.espadaNivel = 3; save.hierroExtra -= 2; writeSave();
      yield E.aviso('三', 'Espada nivel 3', 'Reforjada con hierro extra. +1 daño por tajo.', 4);
    } else if (save.flags['espada:estrella'] && nivel < 3 && !save.flags['dicho:espada3']) {
      save.flags['dicho:espada3'] = 1;
      yield E.decir('kanemori', 'Si traés dos vetas más del hierro de estrella, puedo reforjarla una vez más.');
    }
  };
}

/* HUD: estrellita del nivel bajo el emblema cuando >1 */
function drawEspadaNivelHUD(g) {
  const n = save.espadaNivel || 1; if (n <= 1) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.font = (8 * S) + 'px ' + SERIF; g.fillStyle = C.kin; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText('剣' + ['一','二','三','四','五'][n - 1], 62 * S, 55 * S);
  g.restore();
}
