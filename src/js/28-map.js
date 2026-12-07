/* ---------- Mapa ----------
   Como en Hollow Knight y Silksong: el mapa se va revelando mientras caminás (celdas de 4×4 tiles alrededor del ronin), se puede
   recorrer (flechas/stick/arrastrar), acercar y alejar (Saltar/Tajo, rueda, pellizco), centrar en vos (Impulso) y marcar puntos
   (Garfio; Ki cambia el tipo). Las salidas que llevan a salas todavía no visitadas se marcan con una flecha.
   · save.exp[sala] = cadena '0'/'1' por celda revelada · save.expV = versión (las partidas viejas dan por reveladas sus salas visitadas)
   · save.pins = [{ x, y, t }] marcadores en píxeles del mundo. */
let mapaGeo = null;
const ZONA_COLOR = {"Camino del exilio": "#8a6a4a", "Aldea quemada": "#c8503a", "Bosque de bambú": "#4a8a4a", "Cuevas del pozo": "#3a6a8a", "Arrozales anegados": "#8aa04a", "Ciudad del castillo": "#a0708a", "Arena de los kenshi": "#b08040", "Muralla y torre del castillo": "#5a5a8a", "Forja de Kanemori": "#c87a3a", "Paso nevado": "#9ab0c8", "Santuario del maestro": "#d0a040", "Aldea sumergida": "#3a8a8a", "Del otro lado": "#2a2a3a", "Mil torii": "#c83a3a"};
const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
const CELDA = 4;
const PIN_COLOR = ['#e0523d', '#8fb4ff', '#d8a445', '#6fb3a0', '#c08ad0'], PIN_NOMBRE = ['peligro', 'agua', 'tesoro', 'secreto', 'nota'];
const mapaV = { cx: 0, cy: 0, k: .26, ult: 0, frontera: [], pct: 0, tipo: 0, pointers: new Map(), distPinch: 0 };
const celdasDe = r => ({ cols: Math.ceil(r.nc / CELDA), rows: Math.ceil(r.nr / CELDA) });

// ¿está revelado el tile (x, y) de la sala?
function revelada(r, x, y) {
  const e = save.exp && save.exp[r.key];
  if (e === undefined) return !save.expV && save.visited.includes(r.key);
  return e.charCodeAt((y >> 2) * celdasDe(r).cols + (x >> 2)) === 49;
}
// se llama en cada paso del juego: revela lo que el ronin tiene a la vista
let _expT = 0, _expSucio = false;
function explorar(dt) {
  if (!cur || cur.interior) return;
  const exp = (save.exp ||= {});
  if (!save.expV) {   // migración: en una partida vieja las salas ya visitadas quedan enteras
    save.expV = 1;
    for (const k of save.visited) { const r = rooms[k]; if (r && !r.interior && k !== cur.key && exp[k] === undefined) { const c = celdasDe(r); exp[k] = '1'.repeat(c.cols * c.rows); } }
  }
  const { cols, rows } = celdasDe(cur);
  let s = exp[cur.key]; if (s === undefined) s = exp[cur.key] = '0'.repeat(cols * rows);
  const tx = Math.floor((p.x + p.w / 2) / TILE), ty = Math.floor((p.y + p.h / 2) / TILE);
  const c0 = Math.max(0, (tx - 14) >> 2), c1 = Math.min(cols - 1, (tx + 14) >> 2), r0 = Math.max(0, (ty - 8) >> 2), r1 = Math.min(rows - 1, (ty + 8) >> 2);
  let cambio = false;
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { const i = r * cols + c; if (s.charCodeAt(i) !== 49) { s = s.slice(0, i) + '1' + s.slice(i + 1); cambio = true; } }
  if (cambio) { exp[cur.key] = s; cur._mapV = (cur._mapV || 0) + 1; _expSucio = true; }
  if (_expSucio && (_expT += dt) > 3) { _expT = 0; _expSucio = false; writeSave(); }
}

const _salaEn = (x, y) => Object.values(rooms).find(r => !r.interior && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
function calcularMapa() {   // frontera (salidas hacia lo no visitado) y porcentaje explorado; al abrir el mapa
  const fr = [], visit = Object.values(rooms).filter(r => !r.interior && save.visited.includes(r.key));
  const libre = (r, x, y) => x >= 0 && y >= 0 && x < r.nc && y < r.nr && !'#BXGK'.includes(r.grid[y][x]);
  for (const r of visit) {
    for (const [lado, n] of [['L', r.nr], ['R', r.nr], ['U', r.nc], ['D', r.nc]]) {
      let ult = -9;
      for (let i = 0; i < n; i++) {
        const x = lado === 'L' ? 0 : lado === 'R' ? r.nc - 1 : i, y = lado === 'U' ? 0 : lado === 'D' ? r.nr - 1 : i;
        if (!libre(r, x, y) || !revelada(r, x, y) || i - ult < 4) continue;
        const wx = r.x + x * TILE + 8, wy = r.y + y * TILE + 8, ex = lado === 'L' ? -10 : lado === 'R' ? 10 : 0, ey = lado === 'U' ? -10 : lado === 'D' ? 10 : 0;
        const vec = _salaEn(wx + ex + (lado === 'L' ? -6 : lado === 'R' ? 6 : 0), wy + ey + (lado === 'U' ? -6 : lado === 'D' ? 6 : 0));
        if (vec && !save.visited.includes(vec.key)) { fr.push({ x: wx + (lado === 'R' ? 8 : lado === 'L' ? -8 : 0), y: wy + (lado === 'D' ? 8 : lado === 'U' ? -8 : 0), lado, zona: vec.zone }); ult = i; }
      }
    }
  }
  mapaV.frontera = fr;
  let tot = 0, rev = 0;
  for (const r of Object.values(rooms)) {
    if (r.interior) continue; const c = celdasDe(r); tot += c.cols * c.rows;
    const e = save.exp && save.exp[r.key];
    if (e !== undefined) { for (let i = 0; i < e.length; i++) if (e.charCodeAt(i) === 49) rev++; } else if (!save.expV && save.visited.includes(r.key)) rev += c.cols * c.rows;
  }
  mapaV.pct = tot ? Math.round(100 * rev / tot) : 0;
}

// Pantalla completa de mapa (M o Tab)
function toggleMap() {
  if (state === 'play' || state === 'pause') {
    state = 'map'; show(null); for (const k in keys) keys[k] = false; sfx('ui');
    mapaV.cx = cur.x + p.x + p.w / 2; mapaV.cy = cur.y + p.y + p.h / 2; mapaV.k = .26; mapaV.ult = 0; mapaV.pointers.clear();
    calcularMapa();
  } else if (state === 'map') { state = 'play'; }
}

// trazo en unidades de tile (1 = un tile) de lo revelado de una sala; se rehace sólo si cambió
function trazoSala(r, todo) {
  const v = r._mapV || 0;
  if (r._trazo && r._trazo.v === v && r._trazo.todo === todo) return r._trazo;
  const relleno = new Path2D(), borde = new Path2D();
  const libre = (x, y) => x >= 0 && y >= 0 && x < r.nc && y < r.nr && !'#BXGK'.includes(r.grid[y][x]);
  const ver = todo ? () => true : (x, y) => revelada(r, x, y);
  for (let y = 0; y < r.nr; y++) for (let x = 0; x < r.nc; x++) {
    if (!libre(x, y) || !ver(x, y)) continue;
    relleno.rect(x - .02, y - .02, 1.04, 1.04);
    if (!libre(x, y - 1) && y > 0) { borde.moveTo(x, y); borde.lineTo(x + 1, y); }
    if (!libre(x, y + 1) && y < r.nr - 1) { borde.moveTo(x, y + 1); borde.lineTo(x + 1, y + 1); }
    if (!libre(x - 1, y) && x > 0) { borde.moveTo(x, y); borde.lineTo(x, y + 1); }
    if (!libre(x + 1, y) && x < r.nc - 1) { borde.moveTo(x + 1, y); borde.lineTo(x + 1, y + 1); }
  }
  return (r._trazo = { v, todo, relleno, borde });
}

// ---- entrada del mapa: arrastrar, rueda y pellizco ----
const _mapaZoom = (f) => { mapaV.k = Math.max(.05, Math.min(1.1, mapaV.k * f)); };
cv.addEventListener('wheel', e => { if (state !== 'map') return; e.preventDefault(); _mapaZoom(Math.exp(-e.deltaY * .0015)); }, { passive: false });
cv.addEventListener('pointerdown', e => { if (state !== 'map') return; mapaV.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { cv.setPointerCapture(e.pointerId); } catch (_) {} mapaV.distPinch = 0; });
cv.addEventListener('pointermove', e => {
  if (state !== 'map' || !mapaV.pointers.has(e.pointerId) || !mapaGeo) return;
  const prev = mapaV.pointers.get(e.pointerId), rc = cv.getBoundingClientRect(), esc = cv.width / rc.width / mapaGeo.u;
  mapaV.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (mapaV.pointers.size === 1) { mapaV.cx -= (e.clientX - prev.x) * esc / mapaV.k; mapaV.cy -= (e.clientY - prev.y) * esc / mapaV.k; }
  else if (mapaV.pointers.size === 2) {
    const [a, b] = [...mapaV.pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
    if (mapaV.distPinch) _mapaZoom(d / mapaV.distPinch); mapaV.distPinch = d;
  }
});
['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, e => { mapaV.pointers.delete(e.pointerId); mapaV.distPinch = 0; }));

function drawMapScreen(t) {
  const g = ctx, pw = cv.width, ph = cv.height;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = 'rgba(5,5,12,.95)'; g.fillRect(0, 0, pw, ph);
  const u = Math.max(.7, Math.min(2.4, ph / 430)); g.setTransform(u, 0, 0, u, 0, 0);
  const sw = pw / u, sh = ph / u;
  // ---- navegación por teclado / stick / botones ----
  const dt = mapaV.ult ? Math.min(.05, t - mapaV.ult) : 0; mapaV.ult = t;
  const v = 230 / mapaV.k;
  if (keys.left) mapaV.cx -= v * dt; if (keys.right) mapaV.cx += v * dt; if (keys.up) mapaV.cy -= v * dt; if (keys.down) mapaV.cy += v * dt;
  if (keys.jump) _mapaZoom(Math.exp(1.4 * dt)); if (keys.attack) _mapaZoom(Math.exp(-1.4 * dt));
  if (pressed.dash) { pressed.dash = false; mapaV.cx = cur.x + p.x + p.w / 2; mapaV.cy = cur.y + p.y + p.h / 2; }
  if (pressed.ki) { pressed.ki = false; mapaV.tipo = (mapaV.tipo + 1) % PIN_COLOR.length; sfx('ui'); }
  if (pressed.gancho) {
    pressed.gancho = false; const pins = (save.pins ||= []), r = 9 / mapaV.k, i = pins.findIndex(q => Math.hypot(q.x - mapaV.cx, q.y - mapaV.cy) < r);
    if (i >= 0) pins.splice(i, 1); else if (pins.length < 40) pins.push({ x: Math.round(mapaV.cx), y: Math.round(mapaV.cy), t: mapaV.tipo });
    sfx('ui'); writeSave();
  }
  for (const a of ['jump', 'attack', 'dash', 'ki', 'gancho', 'up', 'down']) pressed[a] = false;
  const vis = Object.values(rooms).filter(r => !r.interior && (dios.mapa || save.visited.includes(r.key) || (save.mapas[r.zone] && (!r.secreta || om('mame')))));   // dios.mapa: 65-dios.js
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#efe6d2'; g.font = `700 22px ${SERIF}`; g.fillText('Mapa', sw / 2, 24);
  g.strokeStyle = 'rgba(239,230,210,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(sw / 2 - 70, 40); g.lineTo(sw / 2 + 70, 40); g.stroke();
  if (!vis.length) return;
  // límites del mundo revelado: el centro no se va lejos
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const r of vis) { x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }
  mapaV.cx = Math.max(x0 - 200, Math.min(x1 + 200, mapaV.cx)); mapaV.cy = Math.max(y0 - 200, Math.min(y1 + 200, mapaV.cy));
  const areaTop = 52, areaH = sh - 114, k = mapaV.k, c = k * TILE;
  const ox = sw / 2 - mapaV.cx * k, oy = areaTop + areaH / 2 - mapaV.cy * k;
  mapaGeo = { u, ox, oy, k, vis };   // para ir tocando el mapa (65-dios.js)
  g.save(); g.beginPath(); g.rect(0, areaTop - 4, sw, areaH + 8); g.clip();
  for (const r of vis) {
    const rx = ox + r.x * k, ry = oy + r.y * k;
    if (rx > sw || ry > areaTop + areaH || rx + r.w * k < 0 || ry + r.h * k < areaTop) continue;   // fuera de pantalla
    const here = r === cur, pisada = save.visited.includes(r.key), col = ZONA_COLOR[r.zone] || '#efe6d2', tr = trazoSala(r, !pisada);
    g.globalAlpha = pisada ? 1 : .42;
    g.save(); g.translate(rx, ry); g.scale(c, c);
    g.fillStyle = here ? 'rgba(239,230,210,.22)' : hexA(col, .18); g.fill(tr.relleno);
    g.strokeStyle = here ? C.shu : hexA(col, .95); g.lineWidth = (here ? 1.5 : 1) / c; g.lineCap = 'round'; g.stroke(tr.borde);
    g.restore();
    if (pisada && r.w * k > 70) { g.fillStyle = here ? '#efe6d2' : 'rgba(239,230,210,.55)'; g.font = `500 ${Math.min(11, r.w * k / 9)}px ${SANS}`; g.fillText(r.name, rx + r.w * k / 2, ry + r.h * k + 8); }
    g.globalAlpha = 1;
    if (save.bolsa && save.bolsa.room === r.key) {   // la bolsa perdida
      const bx = rx + save.bolsa.x * k, by = ry + save.bolsa.y * k - 3;
      g.fillStyle = `rgba(110,150,255,${.3 + Math.sin(t * 4) * .15})`; circle(g, bx, by, 5);
      g.fillStyle = '#8fb4ff'; circle(g, bx, by, 2.4);
    }
    if (save.shrine && save.shrine.room === r.key) {
      const sx = rx + (save.shrine.tx + .5) * c, sy = ry + (save.shrine.ty + .5) * c;
      g.fillStyle = C.kin; g.save(); g.translate(sx, sy); g.rotate(Math.PI / 4); g.fillRect(-2.6, -2.6, 5.2, 5.2); g.restore();
    }
  }
  // salidas hacia lo que todavía no visitaste
  for (const f of mapaV.frontera) {
    const fx = ox + f.x * k, fy = oy + f.y * k, a = .55 + Math.sin(t * 4 + f.x) * .3, d = f.lado === 'L' ? [-1, 0] : f.lado === 'R' ? [1, 0] : f.lado === 'U' ? [0, -1] : [0, 1];
    g.fillStyle = hexA(ZONA_COLOR[f.zona] || '#efe6d2', Math.min(1, a + .2)); g.beginPath();
    g.moveTo(fx + d[0] * 4.5, fy + d[1] * 4.5); g.lineTo(fx - d[1] * 3.4 - d[0] * 1, fy + d[0] * 3.4 - d[1] * 1); g.lineTo(fx + d[1] * 3.4 - d[0] * 1, fy - d[0] * 3.4 - d[1] * 1); g.closePath(); g.fill();
  }
  // marcadores
  for (const q of (save.pins || [])) {
    const qx = ox + q.x * k, qy = oy + q.y * k;
    g.fillStyle = '#0b0b14'; g.save(); g.translate(qx, qy); g.rotate(Math.PI / 4); g.fillRect(-4.2, -4.2, 8.4, 8.4); g.fillStyle = PIN_COLOR[q.t % PIN_COLOR.length]; g.fillRect(-3, -3, 6, 6); g.restore();
  }
  // posición del ronin
  const px = ox + (cur.x + p.x + p.w / 2) * k, py = oy + (cur.y + p.y + p.h / 2) * k, pulse = 3 + Math.sin(t * 5) * 1;
  g.fillStyle = 'rgba(200,56,42,.35)'; circle(g, px, py, pulse + 3);
  g.fillStyle = C.shu; circle(g, px, py, 2.6);
  g.restore();
  // mira del centro y nombre de lo que hay debajo
  const cx = sw / 2, cy = areaTop + areaH / 2;
  g.strokeStyle = 'rgba(239,230,210,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 6, cy); g.lineTo(cx + 6, cy); g.moveTo(cx, cy - 6); g.lineTo(cx, cy + 6); g.stroke();
  const bajo = _salaEn(mapaV.cx, mapaV.cy);
  g.font = `500 13px ${SANS}`; g.fillStyle = 'rgba(239,230,210,.85)';
  g.fillText(bajo && (save.visited.includes(bajo.key) || save.mapas[bajo.zone]) ? `${bajo.name} · ${bajo.zone}` : '', sw / 2, areaTop + areaH + 14);
  // leyenda
  g.font = `400 11px ${SANS}`; g.fillStyle = 'rgba(239,230,210,.7)';
  const touch = document.documentElement.classList.contains('touch');
  const total = Object.values(rooms).filter(r => !r.interior).length, pis = vis.filter(r => save.visited.includes(r.key)).length;
  const l1 = `${pis} de ${total} salas · ${mapaV.pct} % explorado${save.bolsa ? '  ·  ● bolsa' : ''}  ·  ◆ linterna  ·  ● vos  ·  ▸ salida sin visitar`;
  const l2 = touch ? `Arrastrá o usá el stick · Saltar/Tajo acercar y alejar · Impulso centrar · Garfio marcar (Ki cambia: ${PIN_NOMBRE[mapaV.tipo]}) · Mapa cierra`
    : `Flechas mover · Z/X acercar y alejar · C centrar · F marcar (Q cambia: ${PIN_NOMBRE[mapaV.tipo]}) · rueda y arrastre · M o Tab cierra${dios.tp ? ' · tocá una sala para ir' : ''}`;
  g.fillText(l1, sw / 2, sh - 30); g.fillText(l2, sw / 2, sh - 14);
  g.fillStyle = PIN_COLOR[mapaV.tipo]; g.beginPath(); g.arc(sw / 2 + Math.min(sw / 2 - 20, g.measureText(l2).width / 2 + 10), sh - 14, 3, 0, TAU); g.fill();
}
