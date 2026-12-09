/* ---------- Omamori adicionales (F4) ----------
   Cuatro amuletos con efecto real, todos hookeados acá para no tocar otros archivos:
     raiz    — El pogo (↓+tajo) pega 1 extra.
     lotus   — Al curar, la invulnerabilidad dura 0,4 s más.
     onigiri — La primera muerte por partida te revive con 2 máscaras (una sola vez).
     sombra+ — El paso de sombra dura 0,08 s más (ventana de invulnerabilidad extendida).
*/
Object.assign(OMAMORI, {
  raiz:   { nombre: 'Raíz vieja',       kanji: '根', color: '#6a4a24', ranuras: 2, desc: 'Un pedazo de raíz retorcida. El pogo (↓+tajo) pega un daño más.' },
  lotus:  { nombre: 'Loto del arrozal', kanji: '蓮', color: '#c8a0c8', ranuras: 1, desc: 'Un loto con un hilo de kappa. Al curarte, quedás un rato más invulnerable.' },
  onigiri:{ nombre: 'Onigiri de la madre', kanji: '飯', color: '#efe6d2', ranuras: 2, desc: 'Un onigiri salado envuelto en algas. La primera vez que morís, volvés con dos máscaras. Una sola vez por partida.' },
  'sombra-plus': { nombre: 'Tinta de la noche', kanji: '夜', color: '#1a141e', ranuras: 2, desc: 'Un frasco de tinta pesada. El paso de sombra dura un pelo más.' },
});

/* onigiri: resurrect once per partida */
if (typeof die === 'function') {
  const _die = die;
  die = function () {
    if (om('onigiri') && !save.flags['onigiri:usado']) {
      save.flags['onigiri:usado'] = true; writeSave();
      p.hp = 2; p.inv = 2.2; shake = Math.max(shake, .4); fade = .8; sfx('cura');
      showBanner('飯', 'Onigiri', 'La madre te sostiene por una vez. Volvés con dos máscaras.', 3.8);
      return;
    }
    _die();
  };
}

/* raiz: pogo pega +1 */
if (typeof damageEnemy === 'function') {
  const _dmg = damageEnemy;
  damageEnemy = function (e, dir, aim) {
    _dmg(e, dir, aim);
    if (om('raiz') && aim === 'down' && e.alive && !e.bloqueo) {
      e.hp -= 1;   // el extra del pogo
      if (e.hp <= 0) e.alive = false;
    }
  };
}

/* lotus: al curar, +0,4 s de inv. El timer de cura vive en 08c-ki.js como p.cura */
const _updOmamoriLotus = updatePlayer;
updatePlayer = function (dt) {
  const curaAntes = p.cura || 0;
  _updOmamoriLotus(dt);
  if (om('lotus') && curaAntes > 0 && (!p.cura || p.cura <= 0)) {   // acabó una cura
    p.inv = Math.max(p.inv, .4);
  }
  // sombra+: extender dashT cuando el impulso cuenta como paso de sombra
  if (om('sombra-plus') && save.abilities.sombra && p.dashT > 0 && !p._sombraPlusDado) {
    p.dashT += .08; p._sombraPlusDado = true;
  }
  if (p.dashT <= 0) p._sombraPlusDado = false;
};
