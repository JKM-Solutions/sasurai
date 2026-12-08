/* ---------- Alarmas de la Ciudad (N) ----------
   Tile «N» marca un gong-centinela. Si el ronin entra en un radio de 3 tiles sin estar
   en el impulso (paso de sombra), el gong SUENA y aparecen 1-2 refuerzos (ashigaru) en
   los costados. La alarma tiene un cooldown de 4 s y una marca per-sala en save.flags
   «alarma:<sala>:<col>,<fila>» para no spamear por re-entradas. */
const ALARMA_RADIO = 3 * TILE, ALARMA_CD = 4;

const _enterRoomAlarma = (typeof enterRoom === 'function') ? enterRoom : null;
if (_enterRoomAlarma) {
  enterRoom = function (k) {
    _enterRoomAlarma(k);
    const r = cur, lista = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (r.grid[y][x] === 'N') {
      lista.push({ col: x, fila: y, cx: x * TILE + 8, cy: y * TILE + 8, cd: 0, viva: 1 });
    }
    r._alarmas = lista;
  };
}

function _alarmaSonar(a) {
  a.cd = ALARMA_CD;
  save.flags['alarma:' + cur.key + ':' + a.col + ',' + a.fila] = (save.flags['alarma:' + cur.key + ':' + a.col + ',' + a.fila] || 0) + 1;
  shake = Math.max(shake, .35); flashT = Math.max(flashT || 0, .12); sfx('alarma:gong');
  showBanner('警', 'Alarma', 'Un gong resuena en la calle. Vienen refuerzos.', 2.2);
  if (typeof crearBestia === 'function') {
    const ids = ((cur && cur.alarmaRefuerzos) || 'samurai').split(/[ ,]+/).filter(Boolean);
    const lados = [-1, 1];
    for (let i = 0; i < 2; i++) {
      const id = ids[i % ids.length];
      if (!BESTIAS[id]) continue;
      const x = Math.max(TILE, Math.min(W - TILE * 2, a.cx + lados[i] * (VW / 2 - TILE)));
      const b = crearBestia(id, x, pisoBajo(x, 12) - TILE * 2, true);
      if (b) { b.hp = b.max = Math.max(3, Math.round((b.max || 3) * .7)); b.invocado = true; }
    }
  }
}

function _alarmasUpdate(dt) {
  if (!cur || !cur._alarmas || !cur._alarmas.length) return;
  if (state !== 'play' || escena || respawnT > 0) return;
  for (const a of cur._alarmas) {
    a.cd = Math.max(0, a.cd - dt);
    if (a.cd > 0) continue;
    const dx = (p.x + p.w / 2) - a.cx, dy = (p.y + p.h / 2) - a.cy;
    if (Math.hypot(dx, dy) > ALARMA_RADIO) continue;
    if (p.dashT > 0 && save.abilities.sombra) continue;   // el paso de sombra pasa sin alertar
    _alarmaSonar(a);
  }
}

const _updatePlayerAlarma = updatePlayer;
updatePlayer = function (dt) { _updatePlayerAlarma(dt); _alarmasUpdate(dt); };

function drawAlarmas(g, t) {
  if (!cur || !cur._alarmas) return;
  for (const a of cur._alarmas) {
    if (!inView(a.cx)) continue;
    g.save(); g.translate(a.cx, a.cy);
    // gong colgado con una viga
    g.strokeStyle = '#3a2a1a'; g.lineWidth = 1; g.beginPath(); g.moveTo(-8, -8); g.lineTo(8, -8); g.stroke();
    g.strokeStyle = '#5a3a24'; g.beginPath(); g.moveTo(-6, -8); g.lineTo(-6, -1); g.moveTo(6, -8); g.lineTo(6, -1); g.stroke();
    // plato de bronce
    g.fillStyle = '#c0a040'; g.beginPath(); g.ellipse(0, 1, 7, 7.5, 0, 0, TAU); g.fill();
    g.fillStyle = '#8a6a20'; g.beginPath(); g.ellipse(0, 1, 7, 7.5, 0, 0, TAU); g.lineWidth = .8; g.strokeStyle = '#201410'; g.stroke();
    g.fillStyle = '#e8c848'; g.beginPath(); g.ellipse(-1.5, -.5, 2, 2.5, 0, 0, TAU); g.fill();
    // onda sonora si está sonando (cd recién bajado)
    const son = (ALARMA_CD - a.cd) / .5;
    if (a.cd > ALARMA_CD - .5 && son > 0) {
      g.globalAlpha = Math.max(0, 1 - son);
      g.strokeStyle = '#ffd04a'; g.lineWidth = 1.2;
      g.beginPath(); g.arc(0, 1, 8 + son * 10, 0, TAU); g.stroke();
    }
    g.restore();
  }
}

Object.assign(LECTURAS, {
  'alarma-cartel': { forma: 'cartel', kanji: '警', lineas: ['Un cartel con un ideograma rojo:', '«El gong es la voz del barrio. Si suena, en segundos se llena la calle. Pasá en sombra: el impulso es más rápido que el badajo.»'] },
});
