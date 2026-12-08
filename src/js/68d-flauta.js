/* ---------- Shakuhachi (尺八): la flauta del maestro ----------
   Habilidad: save.abilities.shakuhachi. La da el Capitán (primer jefe) junto al omamori.
   Entrada: se mantiene la tecla «flauta» y las direcciones tocan notas:
     ← 商 (sho)   ↑ 角 (kaku)   → 徵 (chi)   ↓ 羽 (u).
   Dos efectos de jugabilidad:
   - Patrones de 3-4 notas abren los sellos de ofuda (tile «O») de la sala. El patrón vive en la
     propiedad de sala «ofuda = sho-kaku-chi-u» (o lo que corresponda). Los tiles abiertos se
     guardan en save.ofudaOpen y persisten.
   - Mientras una nota suena (ventana corta), los pisos fantasma (tile «P») son sólidos. */
const FLAUTA_NOTAS = { left: 'sho', up: 'kaku', right: 'chi', down: 'u' };
const FLAUTA_KANJI = { sho: '商', kaku: '角', chi: '徵', u: '羽' };
window.__flautaNota = 0;   // >0 segundos mientras una nota suena: los pisos fantasma son sólidos
const _flauta = { tocando: false, dir: null, buf: [], mostrar: 0 };

function _patronOfuda() { return ((cur && cur.ofuda) || '').trim().toLowerCase().split(/[-, ]+/).filter(Boolean); }
function _probarPatron() {
  const patron = _patronOfuda(); if (!patron.length || _flauta.buf.length < patron.length) return;
  const cola = _flauta.buf.slice(-patron.length);
  if (cola.some((n, i) => n !== patron[i])) return;
  let n = 0;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (cur.grid[y][x] === 'O') {
    cur.grid[y][x] = '.';
    save.ofudaOpen = save.ofudaOpen || {}; save.ofudaOpen[cur.key + ':' + x + ',' + y] = 1;
    burst(x * TILE + 8, y * TILE + 8, 12, ['#efe6d2', '#c8382a', '#ffffff'], 300); n++;
  }
  if (!n) return;
  if (cur.art) cur.art.terrain = null;
  sfx('ofuda:abre'); shake = Math.max(shake, .25); writeSave();
  showBanner('封', 'El sello cede', 'El papel se desarma como una polilla.', 2.4);
  _flauta.buf = [];
}

/* envoltura de updatePlayer: lee la entrada y dispara notas */
const _updatePlayerFlauta = updatePlayer;
updatePlayer = function (dt) {
  if (window.__flautaNota > 0) window.__flautaNota = Math.max(0, window.__flautaNota - dt);
  const ab = save.abilities;
  if (ab.shakuhachi && state === 'play' && !escena && respawnT <= 0) {
    const tocar = !!keys.flauta;
    if (tocar && !_flauta.tocando) { _flauta.tocando = true; _flauta.dir = null; _flauta.mostrar = 2.4; }
    if (tocar) {
      let d = null;
      if (keys.up) d = 'up'; else if (keys.down) d = 'down'; else if (keys.left) d = 'left'; else if (keys.right) d = 'right';
      if (d && d !== _flauta.dir) {
        _flauta.dir = d;
        const n = FLAUTA_NOTAS[d]; _flauta.buf.push(n); if (_flauta.buf.length > 12) _flauta.buf.shift();
        window.__flautaNota = .45; sfx('flauta:' + n); _flauta.mostrar = 2.4;
        _probarPatron();
      } else if (!d) _flauta.dir = null;
    } else if (_flauta.tocando) {
      _flauta.tocando = false; _flauta.dir = null;
    }
    if (_flauta.mostrar > 0) _flauta.mostrar -= dt;
  }
  _updatePlayerFlauta(dt);
};

/* persistir ofuda abiertos entre partidas: aplicar al construir las salas */
const _buildRoomsFlauta = buildRooms;
buildRooms = function () {
  _buildRoomsFlauta();
  const abiertos = save.ofudaOpen || {};
  for (const k in abiertos) {
    const [rk, pos] = k.split(':'); const [x, y] = pos.split(',').map(Number);
    if (rooms[rk]) rooms[rk].grid[y][x] = '.';
  }
};

/* Dibujos (procedurales, igual que hielo/cristal) --------------------------- */
function _ofudaTile(g, X, Y, rnd) {
  g.fillStyle = 'rgba(234,220,188,.96)'; g.fillRect(X + 1, Y + .5, TILE - 2, TILE - 1);
  g.strokeStyle = 'rgba(90,60,40,.55)'; g.lineWidth = .5; g.strokeRect(X + 1, Y + .5, TILE - 2, TILE - 1);
  g.fillStyle = '#c8382a'; g.fillRect(X + 1.5, Y + 1.2, TILE - 3, .8);
  g.fillStyle = '#2a1a16';
  for (let k = 0; k < 3; k++) { const yy = Y + 4 + k * 3.3; g.fillRect(X + 7.5, yy, 1, 2); g.fillRect(X + 6.7, yy + .3, 2.6, .4); }
  g.fillStyle = 'rgba(200,60,40,.25)'; g.fillRect(X + 1, Y + TILE - 2, TILE - 2, 1.5);
}
function _fantasmaTile(g, X, Y, rnd) {
  g.fillStyle = 'rgba(210,200,240,.22)'; g.fillRect(X + 1, Y + 6, TILE - 2, 4);
  g.strokeStyle = 'rgba(200,180,255,.5)'; g.lineWidth = .5;
  for (let k = 0; k < 3; k++) g.strokeRect(X + 2 + k * 4, Y + 7, 2, 2);
}
function _fantasmaViva(g, X, Y, rnd) {
  g.fillStyle = 'rgba(235,225,255,.85)'; g.fillRect(X + 1, Y + 6, TILE - 2, 4);
  g.strokeStyle = 'rgba(240,230,255,.95)'; g.lineWidth = .7; g.strokeRect(X + 1, Y + 6, TILE - 2, 4);
}
/* registro de tile-drawers para 22-terrain.js */
window.TILE_DRAWERS = window.TILE_DRAWERS || {};
window.TILE_DRAWERS.O = _ofudaTile;
window.TILE_DRAWERS.P = _fantasmaTile;

/* dibujo encima (cada cuadro) de las plataformas fantasma activas */
function drawFantasmasActivas(g) {
  if (!cur || !window.__flautaNota) return;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (cur.grid[y][x] === 'P') _fantasmaViva(g, x * TILE, y * TILE, Math.random);
}

/* HUD mínimo de la flauta mientras se toca (las últimas 6 notas) */
function drawFlautaHUD(g) {
  if (!save.abilities.shakuhachi || _flauta.mostrar <= 0 || !_flauta.buf.length) return;
  const show = _flauta.buf.slice(-6), n = show.length, pad = 6, w = n * 13 + pad * 2;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const x = (cv.width - w * S) / 2, y = cv.height - 90 * S;
  g.globalAlpha = Math.min(1, _flauta.mostrar);
  g.fillStyle = 'rgba(14,16,30,.78)'; g.fillRect(x, y, w * S, 18 * S);
  g.font = (11 * S) + 'px ' + SERIF; g.fillStyle = '#efe6d2'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < n; i++) g.fillText(FLAUTA_KANJI[show[i]], x + (pad + 6.5 + i * 13) * S, y + 9 * S);
  g.restore();
}

/* lecturas de enseñanza */
Object.assign(LECTURAS, {
  'flauta-aprender': { forma: 'cartel', kanji: '尺', lineas: ['Un cartel tallado en bambú:', '«La flauta del maestro guarda cuatro notas. Las piedras con sellos de papel escuchan: si tocás la melodía de la sala, el sello se desarma.»'] },
  'ofuda-cartel': { forma: 'cartel', kanji: '封', lineas: ['Un cartel clavado frente a un muro de papel rojo:', '«El sello sólo cede al que toca la melodía correcta. Mirá las cuerdas tendidas: ellas la insinúan.»'] },
  'fantasma-cartel': { forma: 'cartel', kanji: '幻', lineas: ['Un cartel rayado:', '«Hay pisos que no existen hasta que la flauta los llama. No te sueltes mientras suene: caerás.»'] },
});
