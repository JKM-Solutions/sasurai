/* ---------- Cuerpo de ceniza (灰) + peligros de fuego ----------
   Habilidad: save.abilities.ceniza. La da la Madre de los onibi (cuevas-12, habilidad=ceniza).
   Mientras la tenés sos inmune a:
   - brasas (tile «E»): tiles de suelo quemante; con pies cerca te queman cada ~0.6 s.
   - calor (propiedad de sala «calor» = daño por segundo, 0 si no está): drena vida por segundo
     en toda la sala si no tenés ceniza.  */
const BRASA_COOLDOWN = .6;
p._brasaT = 0; p._calorT = 0;

function _enBrasa() {
  // la brasa se dibuja al pie del tile y le quema al ronin si su cuerpo pasa por encima:
  // chequeamos todos los tiles que superpone la caja del ronin
  const x0 = Math.floor((p.x + 2) / TILE), x1 = Math.floor((p.x + p.w - 2) / TILE);
  const y0 = Math.floor((p.y + 2) / TILE), y1 = Math.floor((p.y + p.h - 1) / TILE);
  for (let y = Math.max(0, y0); y <= Math.min(ROWS - 1, y1); y++)
    for (let x = x0; x <= x1; x++) if (tileAt(x, y) === 'E') return true;
  return false;
}

const _updatePlayerFuego = updatePlayer;
updatePlayer = function (dt) {
  _updatePlayerFuego(dt);
  if (state !== 'play' || escena || respawnT > 0 || p.inv > 0) return;
  const ab = save.abilities;
  // ---- brasas: daño por contacto si no tenés ceniza ----
  if (!ab.ceniza) {
    if (_enBrasa()) {
      p._brasaT -= dt;
      if (p._brasaT <= 0) { p._brasaT = BRASA_COOLDOWN; hurtPlayer(p.x + p.w / 2); }
      if (Math.random() < .5) particles.push({ x: p.x + Math.random() * p.w, y: p.y + p.h - 2, vx: (Math.random() - .5) * 20, vy: -30 - Math.random() * 40, life: .5, max: .5, c: Math.random() < .5 ? '#ffb04a' : '#ff6020', s: 1.1, g: -40, a: 1 });
    } else p._brasaT = Math.max(0, p._brasaT - dt);
    // ---- calor: daño por segundo en toda la sala ----
    const calor = cur && cur.calor ? Number(cur.calor) : 0;
    if (calor > 0) {
      p._calorT += dt * calor;
      if (p._calorT >= 1) { p._calorT -= 1; hurtPlayer(p.x + p.w / 2); }
      if (Math.random() < .25) particles.push({ x: cam.x + Math.random() * VW, y: cam.y + Math.random() * VH, vx: (Math.random() - .5) * 10, vy: -8 - Math.random() * 20, life: .8, max: .8, c: 'rgba(255,120,60,.45)', s: 2, g: -10, a: .5 });
    } else p._calorT = 0;
  } else { p._brasaT = 0; p._calorT = 0; }
};

/* Dibujo del tile de brasa (no es sólido: se apoya en el piso) */
function _brasaTile(g, X, Y, rnd) {
  // una capa de carbones con chispas rojas; alfa mayor cuando el jugador tiene la ceniza
  for (let k = 0; k < 6; k++) {
    const r = .9 + rnd() * .9, cx = X + 2 + rnd() * (TILE - 4), cy = Y + TILE - 2 - rnd() * 3.5;
    g.fillStyle = `rgba(${40 + rnd() * 40},${20 + rnd() * 20},${20 + rnd() * 20},.9)`;
    g.beginPath(); g.arc(cx, cy, r + .4, 0, TAU); g.fill();
    g.fillStyle = `rgba(${220 + rnd() * 35},${90 + rnd() * 70},${30 + rnd() * 30},${.6 + rnd() * .3})`;
    g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  }
  // ascua caliente en el centro
  const cx = X + TILE / 2, cy = Y + TILE - 3;
  g.fillStyle = 'rgba(255,200,80,.65)'; g.beginPath(); g.arc(cx, cy, 1.6, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,240,180,.85)'; g.beginPath(); g.arc(cx, cy, .7, 0, TAU); g.fill();
}
window.TILE_DRAWERS = window.TILE_DRAWERS || {};
window.TILE_DRAWERS.E = _brasaTile;

/* Chispas y pulso de calor cada cuadro (encima del baked) */
function drawBrasasActivas(g, t) {
  if (!cur) return;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (cur.grid[y][x] === 'E' && inView(x * TILE + 8)) {
    if (Math.random() < .3) particles.push({ x: x * TILE + 2 + Math.random() * (TILE - 4), y: y * TILE + TILE - 2, vx: (Math.random() - .5) * 10, vy: -25 - Math.random() * 40, life: .5 + Math.random() * .4, max: .9, c: Math.random() < .5 ? '#ffb04a' : '#ff6020', s: .8, g: -30, a: 1 });
  }
}

Object.assign(LECTURAS, {
  'brasa-cartel': { forma: 'cartel', kanji: '炭', lineas: ['Un cartel con el borde chamuscado:', '«Las brasas de la aldea no se apagan. Se apagan los pies de quien las pisa. Hay un cuerpo que no se quema: el de la que las guarda.»'] },
  'calor-cartel': { forma: 'cartel', kanji: '熱', lineas: ['Un cartel atado con alambre, lleno de hollín:', '«Acá el aire quema. Si no cargás la ceniza encima, respirá corto y salí rápido.»'] },
});
