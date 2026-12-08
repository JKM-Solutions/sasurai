/* ---------- Peligros vegetales: espinas de bambú (J) y barro (U) ----------
   J  espinas de bambú: sólidas; se cortan con el impulso iai (como las barricadas B).
      Rompe por 04-physics.js (moveX + breakWall), gracias al generalizador a 'BJ'.
   U  barro: NO es sólido (es un piso) — al caminar encima el avance se frena a la mitad.
      Se cruza más fácil con doble salto (grulla) o con el impulso (iai) porque pasan por arriba. */

/* ---- barro: frenado horizontal ---- */
const _updatePlayerBarro = updatePlayer;
updatePlayer = function (dt) {
  const ty = Math.floor((p.y + p.h + 1) / TILE);
  const sobreBarro = ty >= 0 && ty < ROWS && (tileAt(Math.floor((p.x + 2) / TILE), ty) === 'U' || tileAt(Math.floor((p.x + p.w - 2) / TILE), ty) === 'U');
  const vx0 = p.vx;
  _updatePlayerBarro(dt);
  if (sobreBarro && p.onGround && !(p.dashT > 0) && state === 'play' && !escena) {
    p.vx *= .55;   // el barro frena, salvo durante el impulso
    if (Math.random() < .15) particles.push({ x: p.x + Math.random() * p.w, y: p.y + p.h, vx: (Math.random() - .5) * 20, vy: -8 - Math.random() * 10, life: .35, max: .35, c: '#4a3a1e', s: .9, g: 120, a: 1 });
  }
};

/* ---- dibujos (procedurales) ---- */
function _bambuTile(g, X, Y, rnd) {
  // tallo de bambú con espinas que salen de los nudos
  g.fillStyle = '#5a7a30'; g.fillRect(X + 5, Y, 6, TILE);
  g.fillStyle = '#7fa040'; g.fillRect(X + 6, Y, 4, TILE);
  g.fillStyle = '#2e4418'; g.fillRect(X + 5, Y + 5, 6, 1); g.fillRect(X + 5, Y + 11, 6, 1);
  g.strokeStyle = '#9ac260'; g.lineWidth = .6; g.beginPath(); g.moveTo(X + 7, Y); g.lineTo(X + 7, Y + TILE); g.stroke();
  // espinas afiladas a los costados
  g.fillStyle = '#c8e088';
  for (const yy of [Y + 2, Y + 8, Y + 14]) {
    g.beginPath(); g.moveTo(X + 5, yy); g.lineTo(X, yy + 1); g.lineTo(X + 5, yy + 2); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(X + 11, yy); g.lineTo(X + TILE, yy + 1); g.lineTo(X + 11, yy + 2); g.closePath(); g.fill();
  }
}
function _barroTile(g, X, Y, rnd) {
  g.fillStyle = '#3a2a16'; g.fillRect(X, Y + TILE - 4, TILE, 4);
  g.fillStyle = '#5a3a1e'; g.fillRect(X, Y + TILE - 4, TILE, 1.4);
  for (let k = 0; k < 4; k++) {
    const cx = X + 2 + rnd() * (TILE - 4), cy = Y + TILE - 1 - rnd() * 2.6;
    g.fillStyle = `rgba(90,60,30,${.6 + rnd() * .3})`; g.beginPath(); g.arc(cx, cy, .6 + rnd() * .5, 0, TAU); g.fill();
  }
  g.strokeStyle = 'rgba(30,20,10,.5)'; g.lineWidth = .4; g.beginPath(); g.moveTo(X + 2, Y + TILE - 2); g.lineTo(X + TILE - 2, Y + TILE - 2.4); g.stroke();
}
window.TILE_DRAWERS = window.TILE_DRAWERS || {};
window.TILE_DRAWERS.J = _bambuTile;
window.TILE_DRAWERS.U = _barroTile;

Object.assign(LECTURAS, {
  'bambu-cartel': { forma: 'cartel', kanji: '竹', lineas: ['Un cartel con la madera verde y húmeda:', '«La caña de bambú crece en una noche. No se corta con filo lento: pedile al acero que vaya por delante del cuerpo.»'] },
  'barro-cartel': { forma: 'cartel', kanji: '泥', lineas: ['Un cartel apenas asomando del barro:', '«Si te hundís, el paso se te hace el doble. El salto largo no se hunde; el impulso tampoco.»'] },
});
