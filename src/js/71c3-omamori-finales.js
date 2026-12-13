/* ---------- Omamori de las zonas finales (tanda 2, recompensa) ----------
   Uno por cada zona que no premiaba explorar; cada uno vive escondido en una sala secreta (maps/torii-12, abismo-08, arena-04).
     ojo-de-kitsune   — Torii: quieto 2 s, lo oculto parpadea (paredes agrietadas y vasijas de toda la sala)
     hilo-de-la-madre — Abismo: si morís con una bolsa sin recuperar, el hilo la sostiene (no se pierde) y lo que llevás se queda con vos
     cicatriz         — Arena: con una sola máscara, cada cuarto tajo pega 1 más (+25 %) */

Object.assign(OMAMORI, {
  'ojo-de-kitsune':   { nombre: 'Ojo de kitsune',   kanji: '狐', color: '#8aa0ff', ranuras: 1, desc: 'Si te quedás quieto dos segundos, lo oculto parpadea: paredes agrietadas y vasijas se delatan en toda la sala.' },
  'hilo-de-la-madre': { nombre: 'Hilo de la Madre', kanji: '糸', color: '#d04050', ranuras: 2, desc: 'Un hilo rojo que sostiene tu bolsa: si morís con una sin recuperar, no se pierde, y lo que llevás se queda con vos.' },
  'cicatriz':         { nombre: 'Cicatriz',         kanji: '傷', color: '#a05048', ranuras: 2, desc: 'Con una sola máscara, cada cuarto tajo pega 1 más: cuanto menos te queda, más duro golpeás.' },
});

/* ojo de kitsune: tiempo quieto → intensidad del parpadeo (0-1) */
const OJO_QUIETO = 2, OJO_RAMPA = .6;
let ojoT = 0, ojoK = 0;
const _updOjo = updatePlayer;
updatePlayer = function (dt) {
  _updOjo(dt);
  if (state !== 'play') return;
  const quieto = om('ojo-de-kitsune') && p.onGround && Math.abs(p.vx) < 6 && !keys.left && !keys.right && !keys.attack && !keys.dash && p.hp > 0;
  const antes = ojoK;
  ojoT = quieto ? ojoT + dt : 0;
  ojoK = quieto ? Math.min(1, Math.max(0, (ojoT - OJO_QUIETO) / OJO_RAMPA)) : Math.max(0, ojoK - dt * 3);
  if (antes === 0 && ojoK > 0) sfx('ui');   // un campanazo bajito al abrir el ojo
};
const _drawOjo = drawOmamoriSala;
drawOmamoriSala = function (g, t) {
  _drawOjo(g, t);
  if (ojoK <= 0 || !om('ojo-de-kitsune') || !cur) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  const pulso = (tx, ty, f) => .55 + Math.sin(t * 5 + tx * 1.7 + ty * 2.3) * .3 * f;   // parpadeo, desfasado por tile
  for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) {
    if (cur.grid[ty][tx] !== 'X') continue;
    softGlow(g, tx * TILE + 8, ty * TILE + 8, 22, '150,170,255', Math.min(1, ojoK) * pulso(tx, ty, 1));
  }
  for (const v of vasijas) softGlow(g, v.x + 6, v.y + 7, 18, '150,170,255', ojoK * pulso(v.x / 16, v.y / 16, 1) * .8);
  // la pupila: una rendija vertical sobre la cabeza mientras el ojo está abierto
  const cx = p.x + p.w / 2, cy = p.y - 7;
  g.globalAlpha = ojoK * .9; g.fillStyle = 'rgba(160,180,255,.9)';
  g.beginPath(); g.ellipse(cx, cy, 3.2, 1.6 + Math.sin(t * 3) * .2, 0, 0, TAU); g.fill();
  g.globalAlpha = ojoK; g.fillStyle = '#10142c'; g.fillRect(cx - .5, cy - 1.4, 1, 2.8);
  g.restore();
};

/* hilo de la madre: la bolsa anterior no se pierde (se pisa en 43-moneda.js → perderBolsa) */
const _pbHilo = perderBolsa;
perderBolsa = function () {
  const previa = save.bolsa;
  if (om('hilo-de-la-madre') && previa) {
    const donde = (rooms[previa.room] || {}).name || 'donde cayó';
    writeSave();
    showBanner('糸', 'El hilo te sostuvo', `Tu bolsa (${previa.mon} mon) sigue en ${donde}. Lo que llevás se queda con vos.`, 3.8);
    sfx('save');
    return;
  }
  _pbHilo();
};

/* cicatriz: con 1 de vida, 4 tajos cada uno suma 1 (la mitad de un +50 %, o sea +25 %); nunca remata sola */
const _dmgCic = damageEnemy;
damageEnemy = function (e, dir, aim) {
  _dmgCic(e, dir, aim);
  if (!om('cicatriz') || p.hp !== 1 || aim === 'kiai' || !e || !e.alive) return;
  p._cicAcc = (p._cicAcc || 0) + .25;
  if (p._cicAcc < 1) return;
  p._cicAcc = 0;
  if (e.hp > 1) { e.hp -= 1; burst(e.x + e.w / 2, e.y + e.h / 2, 7, ['#c04040', C.washi], 130, 0); }
};
