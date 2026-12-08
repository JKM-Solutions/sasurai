/* ---------- Sierras de bambú giratorias (C) ----------
   Tile «C» marca el centro de una sierra. Oscila horizontalmente ±3 tiles cada 2 s (seno)
   y gira sobre sí misma; al tocar al ronin le pega como una estaca.
   La dirección y la amplitud se pueden tunear por sala con la prop «sierras» = «vert amp per; …»
   en orden del tile (si no, defaults). Siempre son inofensivas durante el impulso iai (gracias
   a p.inv), lo que les da el patrón «timing + iai» de la tabla 2.2 del plan. */
const SIERRA_RADIO = 9, SIERRA_AMP = 3 * TILE, SIERRA_PER = 2;

const _enterRoomSierras = (typeof enterRoom === 'function') ? enterRoom : null;
if (_enterRoomSierras) {
  enterRoom = function (k) {
    _enterRoomSierras(k);
    const r = cur, lista = []; let i = 0;
    const config = ((r && r.sierras) || '').split(/[;\n]/).map(s => s.trim()).filter(Boolean);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (r.grid[y][x] === 'C') {
      r.grid[y][x] = '.';
      const cfg = config[i++] || '';
      const [eje, amp, per] = cfg.split(/[ ,]+/);
      lista.push({ cx: x * TILE + 8, cy: y * TILE + 8, eje: eje === 'v' ? 'v' : 'h', amp: +amp > 0 ? +amp * TILE : SIERRA_AMP, per: +per > 0 ? +per : SIERRA_PER, t: 0 });
    }
    r._sierras = lista;
  };
}

function _sierrasUpdate(dt) {
  if (!cur || !cur._sierras || !cur._sierras.length) return;
  if (state !== 'play' || escena) return;
  for (const s of cur._sierras) {
    s.t += dt;
    const k = Math.sin(s.t / s.per * TAU);
    s.x = s.eje === 'h' ? s.cx + s.amp * k : s.cx;
    s.y = s.eje === 'v' ? s.cy + s.amp * k : s.cy;
    if (p.inv <= 0 && state === 'play' && !escena && Math.hypot((p.x + p.w / 2) - s.x, (p.y + p.h / 2) - s.y) < SIERRA_RADIO + 6) {
      hurtPlayer(s.x);
    }
  }
}
const _updateSierras = updatePlayer;
updatePlayer = function (dt) { _updateSierras(dt); _sierrasUpdate(dt); };

function drawSierras(g, t) {
  if (!cur || !cur._sierras) return;
  const ang = t * 14;
  for (const s of cur._sierras) {
    if (!inView(s.x)) continue;
    g.save(); g.translate(s.x, s.y); g.rotate(ang);
    // dientes en estrella de 10 puntas
    g.fillStyle = '#c8d078'; g.beginPath();
    for (let k = 0; k < 20; k++) { const a = k * TAU / 20, r = k % 2 === 0 ? SIERRA_RADIO : SIERRA_RADIO * .65; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.closePath(); g.fill();
    g.fillStyle = '#5a6a30'; g.beginPath(); g.arc(0, 0, SIERRA_RADIO * .45, 0, TAU); g.fill();
    g.fillStyle = '#20180a'; g.beginPath(); g.arc(0, 0, 1.6, 0, TAU); g.fill();
    g.restore();
  }
}

Object.assign(LECTURAS, {
  'sierra-cartel': { forma: 'cartel', kanji: '歯', lineas: ['Un cartel con tajos profundos:', '«La sierra no se detiene por tu grito. Pasá cuando esté cerca de la pared: ahí frena un instante. Con el impulso iai no te corta.»'] },
});
