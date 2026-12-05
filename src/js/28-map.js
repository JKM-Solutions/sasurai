/* ---------- Mapa ---------- */
let mapaGeo = null;
const ZONA_COLOR = {"Camino del exilio": "#8a6a4a", "Aldea quemada": "#c8503a", "Bosque de bambú": "#4a8a4a", "Cuevas del pozo": "#3a6a8a", "Arrozales anegados": "#8aa04a", "Ciudad del castillo": "#a0708a", "Arena de los kenshi": "#b08040", "Muralla y torre del castillo": "#5a5a8a", "Forja de Kanemori": "#c87a3a", "Paso nevado": "#9ab0c8", "Santuario del maestro": "#d0a040", "Aldea sumergida": "#3a8a8a", "Del otro lado": "#2a2a3a", "Mil torii": "#c83a3a"};
const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
// Pantalla completa de mapa (M o Tab): muestra la forma real de cada sala visitada.
function toggleMap() {
  if (state === 'play' || state === 'pause') { state = 'map'; show(null); for (const k in keys) keys[k] = false; sfx('ui'); }
  else if (state === 'map') { state = 'play'; }
}
function drawMapScreen(t) {
  const g = ctx, pw = cv.width, ph = cv.height;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = 'rgba(5,5,12,.94)'; g.fillRect(0, 0, pw, ph);
  const u = Math.max(.7, Math.min(2.4, ph / 430)); g.setTransform(u, 0, 0, u, 0, 0);
  const sw = pw / u, sh = ph / u;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#efe6d2'; g.font = `700 22px ${SERIF}`; g.fillText('Mapa', sw / 2, 30);
  g.strokeStyle = 'rgba(239,230,210,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(sw / 2 - 70, 48); g.lineTo(sw / 2 + 70, 48); g.stroke();
  // los interiores no van al mapa; con el mapa de una zona (tienda) también salen sus salas sin pisar
  const vis = Object.values(rooms).filter(r => !r.interior && (dios.mapa || save.visited.includes(r.key) || (save.mapas[r.zone] && (!r.secreta || om('mame')))));   // dios.mapa: 65-dios.js
  if (!vis.length) return;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const r of vis) { x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }
  const areaW = sw - 60, areaH = sh - 120, k = Math.min(areaW / (x1 - x0), areaH / (y1 - y0), .4);
  const ox = sw / 2 - (x0 + x1) / 2 * k, oy = 62 + areaH / 2 - (y0 + y1) / 2 * k;
  const c = k * TILE;
  mapaGeo = { u, ox, oy, k, vis };   // para ir tocando el mapa (65-dios.js)
  for (const r of vis) {
    const rx = ox + r.x * k, ry = oy + r.y * k, here = r === cur, pisada = save.visited.includes(r.key);
    g.globalAlpha = pisada ? 1 : .45;
    // como en Hollow Knight: el espacio libre relleno apenas y su CONTORNO con el color de la zona (nada de cajas)
    const col = ZONA_COLOR[r.zone] || '#efe6d2';
    const libre = (x, y) => x >= 0 && y >= 0 && x < r.nc && y < r.nr && !'#BXGK'.includes(r.grid[y][x]);
    g.fillStyle = here ? 'rgba(239,230,210,.22)' : hexA(col, .16);
    g.beginPath();   // un solo relleno: sin costuras entre celdas
    for (let y = 0; y < r.nr; y++) for (let x = 0; x < r.nc; x++) if (libre(x, y)) g.rect(rx + x * c - .2, ry + y * c - .2, c + .4, c + .4);
    g.fill();
    g.strokeStyle = here ? C.shu : hexA(col, .9); g.lineWidth = here ? 1.4 : .9; g.lineCap = 'round';
    g.beginPath();
    for (let y = 0; y < r.nr; y++) for (let x = 0; x < r.nc; x++) {
      if (!libre(x, y)) continue;
      const X = rx + x * c, Y = ry + y * c;
      if (!libre(x, y - 1) && y > 0) { g.moveTo(X, Y); g.lineTo(X + c, Y); }
      if (!libre(x, y + 1) && y < r.nr - 1) { g.moveTo(X, Y + c); g.lineTo(X + c, Y + c); }
      if (!libre(x - 1, y) && x > 0) { g.moveTo(X, Y); g.lineTo(X, Y + c); }
      if (!libre(x + 1, y) && x < r.nc - 1) { g.moveTo(X + c, Y); g.lineTo(X + c, Y + c); }
    }
    g.stroke();
    if (r.w * k > 60) { g.fillStyle = here ? '#efe6d2' : 'rgba(239,230,210,.6)'; g.font = `500 ${Math.min(11, r.w * k / 9)}px ${SANS}`; g.fillText(r.name, rx + r.w * k / 2, ry + r.h * k + 8); }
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
  // posición del ronin
  const px = ox + (cur.x + p.x + p.w / 2) * k, py = oy + (cur.y + p.y + p.h / 2) * k, pulse = 3 + Math.sin(t * 5) * 1;
  g.fillStyle = 'rgba(200,56,42,.35)'; circle(g, px, py, pulse + 3);
  g.fillStyle = C.shu; circle(g, px, py, 2.6);
  // leyenda
  g.font = `400 11px ${SANS}`; g.fillStyle = 'rgba(239,230,210,.7)';
  const touch = document.documentElement.classList.contains('touch');
  const total = Object.values(rooms).filter(r => !r.interior).length, pis = vis.filter(r => save.visited.includes(r.key)).length;
  const l1 = `${pis} de ${total} salas visitadas`, l2 = `◆ linterna  ·  ● vos${save.bolsa ? '  ·  ● bolsa' : ''}  ·  ${touch ? 'tocá Mapa para cerrar' : 'M o Tab para cerrar'}${dios.tp ? '  ·  tocá una sala para ir' : ''}`;
  if (g.measureText(l1 + '  ·  ' + l2).width < sw - 24) g.fillText(l1 + '  ·  ' + l2, sw / 2, sh - 18);
  else { g.fillText(l1, sw / 2, sh - 32); g.fillText(l2, sw / 2, sh - 16); }
}
