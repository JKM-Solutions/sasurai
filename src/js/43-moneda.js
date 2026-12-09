/* ---------- Moneda: el mon (文) ----------
   · Los enemigos sueltan monedas al morir (MON_POR); saltan, rebotan y se juntan al pasar cerca.
     Las sueltas desaparecen al salir de la sala (o a los 40 s), como el geo de Hollow Knight.
   · Vasijas (objeto «vasija» en Tiled, nombre = cantidad de mon): se rompen a tajos y largan su
     contenido de a tercios. Son el premio de los rincones ocultos; una vez rota no vuelve.
   · Al morir, la bolsa queda donde pisaste firme por última vez, con todo el mon. Si llegás a tocarla
     la recuperás; si morís antes, se pierde. Sale marcada en el mapa.
   · save.mon: lo que llevás · save.bolsa: { room, x, y, mon } o null · save.mapas: zonas con mapa. */
const MON_POR = { ashi: [4, 6], oni: [2, 3], jefe: [40, 40] };
const PERDER_BOLSA = true;   // regla de Hollow Knight; en false morir no cuesta mon
let monedas = [], vasijas = [], bolsaAqui = null;
const HUDMON = { ver: 0, mas: 0, masT: 0 };   // el contador sube de a poco; «+n» al juntar
// (sus sonidos están en 07-audio.js, RECETAS)

function soltarMon(x, y, cuanto, mult = 1) {
  let n = Array.isArray(cuanto) ? cuanto[0] + Math.floor(Math.random() * (cuanto[1] - cuanto[0] + 1)) : cuanto;
  { const f = n * mult, e = Math.floor(f); n = e + (Math.random() < f - e ? 1 : 0); }   // redondeo al azar: con factores chicos 1 mon × .4 sigue cayendo 4 de cada 10 veces
  while (n > 0) {
    const v = n >= 10 ? 5 : 1; n -= v;   // de a 5 (las grandes) mientras haya mucho
    const a = -Math.PI / 2 + (Math.random() - .5) * 1.9, s = 110 + Math.random() * 120;
    monedas.push({ x: x - 2, y: y - 2, w: 4, h: 4, vx: Math.cos(a) * s, vy: Math.sin(a) * s, v, t: 0, giro: Math.random() * 6, iman: false, onGround: false });
  }
}
function ganarMon(n) {
  save.mon = (save.mon || 0) + n;
  HUDMON.mas = HUDMON.masT > 0 ? HUDMON.mas + n : n; HUDMON.masT = 1.6;
}
function prepararMoneda(room) {
  monedas = []; vasijas = []; bolsaAqui = null;
  for (const o of room.objs || []) {
    if (o.t !== 'vasija') continue;
    const id = 'v:' + room.key + ':' + o.x + ',' + o.y;
    if (save.got.includes(id)) continue;
    const mon = +o.id;
    vasijas.push({ id, x: o.x - 6, y: o.y - 14, w: 12, h: 14, mon, resto: mon, golpes: 0, temb: 0 });
  }
  const b = save.bolsa;
  if (b && b.room === room.key) {
    // si debajo ya no hay piso (un pozo que se abrió con la palanca), la bolsa cae hasta el primer suelo
    let y = b.y; const tx = Math.floor(b.x / TILE);
    for (let k = 0; k < 40 && y < room.h && !'#XBG'.includes((room.grid[Math.floor((y + 1) / TILE)] || [])[tx] || '#'); k++) y = (Math.floor((y + 1) / TILE) + 1) * TILE;
    bolsaAqui = { x: b.x - 5, y: Math.min(y, room.h) - 12, w: 10, h: 12 };
  }
}
// en hitWalls (09-enemies.js): el tajo también rompe vasijas
function golpearVasijas(hb) {
  for (const v of vasijas) {
    if (p.hitSet.has(v) || !overlap(hb, v)) continue;
    p.hitSet.add(v);
    v.golpes++; v.temb = .25; hitstop = Math.max(hitstop, .04); shake = Math.max(shake, .1);
    const cx = v.x + v.w / 2, cy = v.y + v.h / 2;
    const sale = v.golpes >= 3 ? v.resto : Math.ceil(v.mon / 3);
    v.resto -= sale; soltarMon(cx, cy, sale);
    for (let i = 0; i < 6; i++) particles.push({ x: cx, y: cy, vx: (Math.random() - .5) * 150, vy: -50 - Math.random() * 90, life: .55, max: .55, c: i % 2 ? '#6a4630' : '#3a2418', s: 1.1, g: 600 });
    if (v.golpes >= 3) {
      sfx('rompe'); v.rota = true; save.got.push(v.id); writeSave();
      for (let i = 0; i < 14; i++) particles.push({ x: cx, y: cy, vx: (Math.random() - .5) * 220, vy: -60 - Math.random() * 140, life: .8, max: .8, c: ['#6a4630', '#3a2418', C.shu][i % 3], s: 1.4, g: 650 });
    } else sfx('vasija');
  }
  vasijas = vasijas.filter(v => !v.rota);
}
function updateMoneda(dt) {
  HUDMON.masT = Math.max(0, HUDMON.masT - dt);
  const obj = save.mon || 0;
  if (HUDMON.ver !== obj) HUDMON.ver = HUDMON.ver < obj ? Math.min(obj, HUDMON.ver + Math.max(1, (obj - HUDMON.ver) * dt * 6)) : Math.max(obj, HUDMON.ver - Math.max(1, (HUDMON.ver - obj) * dt * 6));
  for (const v of vasijas) v.temb = Math.max(0, v.temb - dt);
  const px = p.x + p.w / 2, py = p.y + p.h / 2;
  for (const m of monedas) {
    m.t += dt; m.giro += dt * (m.onGround ? 2 : 9);
    const dx = px - (m.x + 2), dy = py - (m.y + 2), d = Math.hypot(dx, dy);
    if (m.t > .35 && d < (om('iman') ? 90 : 30) && respawnT <= 0) m.iman = true;   // moneda imantada (45-omamori.js)
    if (m.iman) {   // se va derecho al ronin
      const s = 260 + m.t * 40; m.x += dx / (d || 1) * s * dt; m.y += dy / (d || 1) * s * dt;
      if (d < 7) { m.fin = true; ganarMon(m.v); sfx('mon'); particles.push({ x: m.x + 2, y: m.y + 2, vx: 0, vy: -30, life: .25, max: .25, c: C.kin, s: 1.2, g: 0 }); }
      continue;
    }
    m.vy = Math.min(m.vy + GRAV_E * dt, MAX_FALL);
    if (moveX(m, m.vx * dt, false)) m.vx *= -.4;
    const vy = m.vy;
    if (moveY(m, m.vy * dt) && vy > 0) { if (vy > 90) { m.vy = -vy * .42; sfx('mon'); } m.vx *= .6; }
    if (m.onGround) m.vx = approach(m.vx, 0, 300 * dt);
    if (m.t > 40) m.fin = true;
  }
  monedas = monedas.filter(m => !m.fin);
  if (bolsaAqui && respawnT <= 0 && overlap(p, bolsaAqui)) {
    const b = save.bolsa; save.bolsa = null; bolsaAqui = null;
    ganarMon(b.mon); sfx('bolsa'); writeSave();
    burst(b.x, b.y - 6, 20, ['#8fb4ff', C.washi, C.kin], 130, -40);
    showBanner('袋', 'Recuperaste tu bolsa', `${b.mon} mon de vuelta.`, 2.6);
  }
}
// al morir (10-loop.js, antes de volver a la linterna): la bolsa queda donde pisaste firme
function perderBolsa() {
  if (!PERDER_BOLSA) return;
  const perdida = save.bolsa;
  save.bolsa = null;
  const queda = om('nudo') ? Math.floor((save.mon || 0) / 2) : 0;   // nudo de la bolsa: la mitad se queda (45-omamori.js)
  if ((save.mon || 0) - queda > 0 && !cur.interior) save.bolsa = { room: cur.key, x: Math.round(p.lastSafe.x + p.w / 2), y: Math.round(p.lastSafe.y + p.h), mon: save.mon - queda };
  if (save.bolsa) { save.mon = queda; HUDMON.ver = queda; }
  writeSave();
  if (save.bolsa) showBanner('袋', 'Se te cayó la bolsa', `${save.bolsa.mon} mon quedaron en ${cur.name}.` + (perdida ? ' La anterior se perdió.' : ''), 3.4);
  else if (perdida) showBanner('袋', 'La bolsa se perdió', `${perdida.mon} mon que no vas a volver a ver.`, 3);
}

/* --- dibujo --- */
function moneda(g, x, y, r, giro, grande) {   // mon: disco con agujero cuadrado, girando
  const sx = Math.max(.18, Math.abs(Math.cos(giro)));
  g.save(); g.translate(x, y); g.scale(sx, 1);
  g.fillStyle = grande ? '#e0b04c' : '#c07a3a'; circle(g, 0, 0, r);
  g.fillStyle = grande ? '#fff0b8' : '#eaa868'; circle(g, -r * .25, -r * .25, r * .45);
  g.fillStyle = grande ? '#8a6420' : '#6a3a18'; g.fillRect(-r * .32, -r * .32, r * .64, r * .64);
  g.restore();
}
function drawVasija(g, v, t) {
  if (vasijaPorBioma(g, v, t)) return;   // 50-objetos.js: cesto, tinaja, arcón, cofre…
  const cx = v.x + v.w / 2, base = v.y + v.h, tb = v.temb > 0 ? Math.sin(t * 90) * v.temb * 4 : 0;
  g.save(); g.translate(cx + tb, base);
  g.fillStyle = 'rgba(0,0,0,.35)'; ellipse(g, 0, 0, 7, 1.3);
  g.fillStyle = '#4a2e1e'; g.beginPath(); g.moveTo(-3, -14); g.quadraticCurveTo(-8.5, -11, -7, -4); g.quadraticCurveTo(-6, 0, 0, 0); g.quadraticCurveTo(6, 0, 7, -4); g.quadraticCurveTo(8.5, -11, 3, -14); g.closePath(); g.fill();
  g.fillStyle = 'rgba(160,110,70,.35)'; g.beginPath(); g.ellipse(-3, -7, 1.8, 4.5, .2, 0, TAU); g.fill();   // brillo del barniz
  g.fillStyle = '#2a1810'; g.fillRect(-3.4, -15.2, 6.8, 1.6);   // boca
  g.fillStyle = '#e8dcc0'; g.fillRect(-1.8, -12, 3.6, 7);       // sello de papel
  g.fillStyle = C.shu; g.font = `700 3px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('封', 0, -8.4);
  g.strokeStyle = 'rgba(10,6,4,.9)'; g.lineWidth = .5;   // grietas según los golpes
  if (v.golpes >= 1) { g.beginPath(); g.moveTo(4, -12); g.lineTo(2.6, -8); g.lineTo(4.6, -5); g.stroke(); }
  if (v.golpes >= 2) { g.beginPath(); g.moveTo(-5, -10); g.lineTo(-3.2, -6); g.lineTo(-5.4, -2); g.stroke(); }
  g.restore();
}
function drawBolsa(g, b, t) {   // kinchaku con fuegos fatuos azules + silueta fantasmal del ronin
  const x = b.x + b.w / 2, y = b.y + b.h + Math.sin(t * 2) * 1.2 - 2;
  softGlow(g, x, y - 5, 28, '110,150,255', .5 + Math.sin(t * 3) * .1);
  // sombra del ronin: silueta azul traslúcida flotando sobre la bolsa
  const sy = y - 24 + Math.sin(t * 1.6) * 1.5;
  g.save(); g.globalAlpha = .35 + Math.sin(t * 3) * .08;
  g.fillStyle = '#5a7ecc';
  // cabeza
  g.beginPath(); g.arc(x, sy - 6, 2.4, 0, TAU); g.fill();
  // kasa (sombrero plano del rōnin)
  g.fillStyle = '#4a6ab8'; g.beginPath(); g.ellipse(x, sy - 8, 4.2, 1.1, 0, 0, TAU); g.fill();
  // cuerpo (kimono que se disuelve hacia abajo)
  g.fillStyle = '#5a7ecc';
  g.beginPath(); g.moveTo(x - 2.5, sy - 4); g.lineTo(x + 2.5, sy - 4); g.lineTo(x + 3.2, sy + 6); g.lineTo(x - 3.2, sy + 6); g.closePath(); g.fill();
  // bufanda flotante
  g.strokeStyle = 'rgba(200,56,42,.4)'; g.lineWidth = .8;
  g.beginPath(); g.moveTo(x - 2, sy - 2); g.quadraticCurveTo(x - 6 + Math.sin(t * 2) * 2, sy, x - 3, sy + 3); g.stroke();
  g.restore();
  // fuegos fatuos
  for (let i = 0; i < 3; i++) {
    const a = t * 1.4 + i * TAU / 3, fx = x + Math.cos(a) * 8, fy = y - 6 + Math.sin(a) * 3;
    g.fillStyle = `rgba(150,190,255,${.55 + Math.sin(t * 6 + i) * .2})`; ellipse(g, fx, fy, 1.1, 1.8);
  }
  // el kinchaku en el piso
  g.fillStyle = '#3a3c6a'; g.beginPath(); g.moveTo(x - 3, y - 9); g.quadraticCurveTo(x - 7, y - 4, x - 5, y); g.lineTo(x + 5, y); g.quadraticCurveTo(x + 7, y - 4, x + 3, y - 9); g.closePath(); g.fill();
  g.fillStyle = '#5a5e9a'; g.fillRect(x - 3.6, y - 9.6, 7.2, 1.4);
  g.strokeStyle = C.shu; g.lineWidth = .6; g.beginPath(); g.moveTo(x - 2, y - 9); g.quadraticCurveTo(x, y - 12, x + 2, y - 9); g.stroke();
  g.fillStyle = 'rgba(239,230,210,.75)'; g.font = `700 3.4px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('文', x, y - 4.2);
}
function drawMoneda(g, t) {
  for (const v of vasijas) drawVasija(g, v, t);
  if (bolsaAqui) drawBolsa(g, bolsaAqui, t);
  for (const m of monedas) {
    if (m.t > 34 && Math.floor(m.t * 8) % 2) continue;
    moneda(g, m.x + 2, m.y + 2, m.v >= 5 ? 2.6 : 2, m.giro, m.v >= 5);
  }
}
// contador del HUD (26-hud.js), debajo del emblema
function drawMonHUD(g, t) {
  const x = 22, y = 76, n = Math.round(HUDMON.ver);
  moneda(g, x, y, 5, .3, false);
  g.fillStyle = '#efe6d2'; g.font = `700 13px ${SERIF}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(String(n), x + 10, y + 1);
  if (HUDMON.masT > 0) {
    const ancho = g.measureText(String(n)).width;
    g.globalAlpha = Math.min(1, HUDMON.masT * 2); g.fillStyle = C.kin; g.font = `600 11px ${SANS}`;
    g.fillText('+' + HUDMON.mas, x + 16 + ancho, y + 1); g.globalAlpha = 1;
  }
}
