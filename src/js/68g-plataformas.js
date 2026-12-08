/* ---------- Plataformas frágiles (Y) ----------
   Tile Y: sólido hasta que lo pisás; al pisarlo arranca un contador (~0,4 s) con temblor;
   al terminar, la celda se vacía y podés caer. La plataforma NO se rompe para siempre:
   al re-entrar a la sala, vuelve (no se escribe en save.broken), igual que en HK. */
const FRAGIL_DUR = .4;
let _fragiles = {};   // key "col,row" → { t, sala }

function _resetFragiles() { _fragiles = {}; }

const _enterRoomFragil = (typeof enterRoom === 'function') ? enterRoom : null;
if (_enterRoomFragil) {
  enterRoom = function (k) { _enterRoomFragil(k); _resetFragiles(); };
}

const _updatePlayerFragil = updatePlayer;
updatePlayer = function (dt) {
  _updatePlayerFragil(dt);
  if (state !== 'play' || escena || respawnT > 0) return;
  if (!p.onGround) return;
  const pie = Math.floor((p.y + p.h + 1) / TILE);
  if (pie < 0 || pie >= ROWS) return;
  for (const col of [Math.floor((p.x + 2) / TILE), Math.floor((p.x + p.w - 2) / TILE)]) {
    if (tileAt(col, pie) !== 'Y') continue;
    const k = col + ',' + pie;
    const r = _fragiles[k] = _fragiles[k] || { t: FRAGIL_DUR, sala: cur.key, col, pie };
    if (r.sala !== cur.key) { r.t = FRAGIL_DUR; r.sala = cur.key; }
    r.t -= dt;
    if (r.t <= 0) {
      cur.grid[pie][col] = '.';
      if (cur.art) cur.art.terrain = null;
      burst(col * TILE + 8, pie * TILE + 8, 10, ['#b89a62', '#8a6a3c', '#d8c080'], 180);
      sfx('fragil:cae');
      delete _fragiles[k];
    }
  }
};

function _fragilTile(g, X, Y, rnd) {
  // tablas viejas con clavos; ligero combado hacia abajo
  g.fillStyle = '#8a6a3c'; g.fillRect(X, Y + 1, TILE, TILE - 3);
  g.fillStyle = '#5a442a'; g.fillRect(X, Y + TILE - 2, TILE, 2);
  g.fillStyle = '#b89a62'; g.fillRect(X, Y + 1, TILE, 1.4);
  g.strokeStyle = 'rgba(40,24,14,.8)'; g.lineWidth = .5;
  for (let k = 1; k < 4; k++) { const x = X + k * 4; g.beginPath(); g.moveTo(x, Y + 2); g.lineTo(x, Y + TILE - 2); g.stroke(); }
  g.fillStyle = '#20150c'; for (const x of [X + 2, X + TILE - 3]) g.fillRect(x, Y + 3, 1, 1);
}
window.TILE_DRAWERS = window.TILE_DRAWERS || {};
window.TILE_DRAWERS.Y = _fragilTile;

/* Temblor visual sobre las plataformas que se están rompiendo */
function drawFragilesActivas(g) {
  for (const k in _fragiles) {
    const r = _fragiles[k], a = r.t / FRAGIL_DUR;
    const dx = (1 - a) * (Math.random() - .5) * 2;
    g.save(); g.translate(r.col * TILE + dx, r.pie * TILE);
    _fragilTile(g, 0, 0, Math.random);
    // polvo que cae
    if (Math.random() < .35) particles.push({ x: r.col * TILE + Math.random() * TILE, y: r.pie * TILE + TILE, vx: (Math.random() - .5) * 8, vy: 8 + Math.random() * 12, life: .5, max: .5, c: '#b89a62', s: .7, g: 80, a: 1 });
    g.restore();
  }
}

/* Y ya está en SOLID (02-core.js); nada extra que hookear */

Object.assign(LECTURAS, {
  'fragil-cartel': { forma: 'cartel', kanji: '朽', lineas: ['Un cartel partido por la mitad:', '«Las tablas no aguantan un pie demasiado tiempo. Si te quedás parado, vas a terminar abajo.»'] },
});
