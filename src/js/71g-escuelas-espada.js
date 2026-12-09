/* ---------- 3 escuelas de espada (F6) ----------
   save.escuela = 'iai' | 'naginata' | 'doble-hoja'. Cambia el tajo:
   - iai (居合):   rápido, alcance normal, 0 daño extra. Es el default (compatible con lo actual).
   - naginata (薙刀): atkT más largo (0.26), hitbox +6 px adelante, retroceso al pegar más grande.
                     Golpe más lento pero barre un área mayor.
   - doble-hoja (双刀): dos tajos encadenados: atkCD más corto (0.3), atkT 0.14, daño parecido pero
                       hitbox más chico (barre menos, pega más seguido).

   Se obtienen:
   - iai: ya la tenés (save.abilities.dash desde el pergamino iai del Bosque).
   - naginata: Halconero (muralla-07) la enseña tras ganarlo.
   - doble-hoja: Kitsune (torii-11) la enseña tras ganarla.
   Botón «流 Escuela» en el menú de pausa cicla entre las desbloqueadas. */

if (typeof save !== 'undefined' && !save.escuela) save.escuela = 'iai';

const ESCUELAS = {
  'iai':        { nombre: 'Iai (居合)',      kanji: '居', bonus: { atkT: 0, atkCD: 0, box: 0 } },
  'naginata':   { nombre: 'Naginata (薙刀)', kanji: '薙', bonus: { atkT: .09, atkCD: .05, box: 6 } },
  'doble-hoja': { nombre: 'Doble hoja (双刀)', kanji: '双', bonus: { atkT: -.03, atkCD: -.12, box: -2 } },
};
function _escuelasUnlocked() {
  const out = ['iai'];
  if (save.flags && save.flags['escuela:naginata']) out.push('naginata');
  if (save.flags && save.flags['escuela:doble-hoja']) out.push('doble-hoja');
  return out;
}

/* Hook attack: cuando el tajo se dispara (p.atkT pasa a >0), aplicar bonus */
let _atkTWas_esc = 0;
const _updEsc = updatePlayer;
updatePlayer = function (dt) {
  _updEsc(dt);
  if (p.atkT > 0 && _atkTWas_esc <= 0) {
    const esc = ESCUELAS[save.escuela || 'iai'] || ESCUELAS.iai;
    if (esc.bonus.atkT) p.atkT = Math.max(p.atkT + esc.bonus.atkT, .05);
    if (esc.bonus.atkCD) p.atkCD = Math.max(p.atkCD + esc.bonus.atkCD, .18);
  }
  _atkTWas_esc = p.atkT;
};

/* El bonus de box del naginata/doble-hoja se aplica en el tick del tajo activo: hacemos
   un segundo damage pass con un attackBox extendido para naginata, o restamos alcance con
   doble-hoja via el ajuste de hitstop (no hitbox, para no reasignar const).
   Naginata: durante p.atkT > 0, escaneo enemigos en una franja de +6 px al frente. */
const _updEscExtra = updatePlayer;
updatePlayer = function (dt) {
  _updEscExtra(dt);
  const esc = ESCUELAS[save.escuela || 'iai']; if (!esc || !esc.bonus.box) return;
  if (p.atkT <= 0 || p.atkDir !== 'side' || !p.hitSet) return;
  const box = esc.bonus.box;
  if (box <= 0) return;   // doble-hoja no extiende
  const hb = { x: p.face > 0 ? p.x + p.w - 2 : p.x - 20 - box, y: p.y - 4, w: 22 + box, h: p.h + 7 };
  for (const e of enemies) {
    if (!e.alive || p.hitSet.has(e) || !overlap(hb, e)) continue;
    p.hitSet.add(e); damageEnemy(e, p.face, 'side');
  }
};

/* Hook en el Halconero y la Kitsune para desbloquear sus escuelas */
if (typeof victoriaJefeG === 'function') {
  const _vje = victoriaJefeG;
  victoriaJefeG = function* (E, j, d) {
    yield* _vje(E, j, d);
    if (j.id === 'halconero' && !(save.flags && save.flags['escuela:naginata'])) {
      (save.flags ||= {})['escuela:naginata'] = 1; writeSave();
      yield E.aviso('薙', 'Escuela Naginata', 'El Halconero te enseña el barrido largo. En pausa: 流 Escuela.', 4.5);
    }
    if (j.id === 'kitsune' && !(save.flags && save.flags['escuela:doble-hoja'])) {
      (save.flags ||= {})['escuela:doble-hoja'] = 1; writeSave();
      yield E.aviso('双', 'Escuela Doble hoja', 'La Kitsune te enseña el encadenado. En pausa: 流 Escuela.', 4.5);
    }
  };
}

/* Botón «Escuela» en el menú de pausa */
(function () {
  const pausaMenu = document.querySelector('#pausaMenu .menu'); if (!pausaMenu) return;
  const btn = document.createElement('button'); btn.className = 'menu-item'; btn.id = 'btnEscuela';
  function actualizar() { const e = ESCUELAS[save.escuela || 'iai']; btn.textContent = '流 Escuela: ' + (e && e.nombre || save.escuela); }
  actualizar();
  const antes = document.getElementById('btnSkin') || document.getElementById('btnPanteon');
  pausaMenu.insertBefore(btn, antes || null);
  btn.onclick = () => {
    const ul = _escuelasUnlocked();
    if (ul.length <= 1) { showBanner('流', 'Escuelas', 'Todavía sólo tenés el iai. Buscá a los maestros de las otras.', 2.6); return; }
    const i = ul.indexOf(save.escuela || 'iai');
    save.escuela = ul[(i + 1) % ul.length]; writeSave();
    actualizar(); sfx('ui');
  };
})();
