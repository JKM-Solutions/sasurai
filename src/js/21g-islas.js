/* ---------- Islas de la aldea como arquitectura ----------
   En las salas de la aldea, los bloques sólidos que flotan (no tocan el borde ni otra roca, de 1-3 filas de alto)
   no se pintan como roca con pasto: son madera del pueblo. Se pisan igual (el grid no cambia).
     · si abajo hay piso: tablado sobre postes con riostra
     · si no, y arriba hay techo: cuelga de dos sogas
     · si no, y al lado hay pared: ménsula clavada a la pared
     · si no: sogas que se pierden hacia arriba
   tapado() (21f-hitos.js) las suma a las celdas que no se pintan como roca; se dibujan desde hitosEnTerreno. */
const ISLA_MAX_ALTO = 3, ISLA_MAX_ANCHO = 12;
const MADERA = { osc: '#1e130d', med: '#35231a', cla: '#6e4e33', filo: '#9c7650', quem: '#0a0604' };

function islasDe(room) {
  if (room._islas) return room._islas;
  const L = [];
  if (room.theme === 'aldea' && !room.interior) {
    const gr = room.grid, nc = room.nc, nr = room.nr, visto = new Set();
    for (let y = 0; y < nr; y++) for (let x = 0; x < nc; x++) {
      if (gr[y][x] !== '#' || visto.has(x + ',' + y)) continue;
      const cells = [], pila = [[x, y]]; let borde = false, otro = false;
      visto.add(x + ',' + y);
      while (pila.length) {
        const [cx, cy] = pila.pop(); cells.push([cx, cy]);
        if (cx === 0 || cy === 0 || cx === nc - 1 || cy === nr - 1) borde = true;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dx, ny = cy + dy, c = gr[ny] && gr[ny][nx];
          if (c === '#' && !visto.has(nx + ',' + ny)) { visto.add(nx + ',' + ny); pila.push([nx, ny]); }
          else if (c && 'XBG'.includes(c)) otro = true;   // pegada a una pared rompible o un portón: es parte del muro
        }
        if (cells.length > 40) borde = true;
      }
      if (borde || otro) continue;
      const xs = cells.map(c => c[0]), ys = cells.map(c => c[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      if (y1 - y0 + 1 > ISLA_MAX_ALTO || x1 - x0 + 1 > ISLA_MAX_ANCHO) continue;
      L.push({ x0, x1, y0, y1, cells, set: new Set(cells.map(c => c[0] + ',' + c[1])) });
    }
    // las que ya tienen arte propio (un hito con tapa encima) se dejan
    const tap = hitosDe(room).filter(o => HITOS[o.id].tapa);
    for (let i = L.length - 1; i >= 0; i--) {
      const I = L[i];
      if (tap.some(o => o.x < (I.x1 + 1) * TILE && o.x + o.w > I.x0 * TILE && o.y < (I.y1 + 1) * TILE && o.y + o.h > I.y0 * TILE)) L.splice(i, 1);
    }
  }
  return (room._islas = L);
}

// qué la sostiene, mirando desde una columna de su borde de abajo
function soporteIsla(room, I, x, yb) {
  const gr = room.grid, firme = (cx, cy) => gr[cy] && '#XBG'.includes(gr[cy][cx]) && !I.set.has(cx + ',' + cy);
  for (let y = yb + 1; y < Math.min(room.nr, yb + 12); y++) if (firme(x, y)) return { t: 'poste', y };
  for (let y = I.y0 - 1; y > Math.max(-1, I.y0 - 11); y--) if (firme(x, y)) return { t: 'soga', y };
  return null;
}

function dibujarIslas(g, room) {
  const L = islasDe(room); if (!L.length) return;
  const gr = room.grid;
  for (const I of L) {
    const r = seeded(room.seed + I.x0 * 31 + I.y0 * 17);
    const en = (x, y) => I.set.has(x + ',' + y);
    // 1. soportes (detrás del tablado): postes al piso, sogas al techo, ménsula a la pared
    const baseY = (I.y1 + 1) * TILE;
    const cols = [I.x0, I.x1]; if (I.x1 - I.x0 >= 6) cols.push(Math.round((I.x0 + I.x1) / 2));
    const pared = (dx) => { for (let k = 1; k <= 2; k++) { const x = dx < 0 ? I.x0 - k : I.x1 + k; if (gr[I.y0] && gr[I.y0][x] === '#') return x; } return null; };
    let algo = false;
    for (const cx of cols) {
      const s = soporteIsla(room, I, cx, I.y1);
      const px = cx * TILE + (cx === I.x0 ? 4 : cx === I.x1 ? TILE - 4 : TILE / 2);
      if (s && s.t === 'poste') {
        algo = true;
        g.fillStyle = MADERA.osc; g.fillRect(px - 1.8, baseY - 2, 3.6, s.y * TILE - baseY + 2);
        g.fillStyle = MADERA.med; g.fillRect(px - 1.8, baseY - 2, 1.1, s.y * TILE - baseY + 2);
        g.fillStyle = MADERA.quem; g.fillRect(px - 2.6, s.y * TILE - 2.5, 5.2, 2.5);   // pie del poste, chamuscado
        const dir = cx === I.x0 ? 1 : -1, dl = Math.min(10, s.y * TILE - baseY);   // riostra
        if (dl > 5) { g.strokeStyle = MADERA.osc; g.lineWidth = 1.6; g.beginPath(); g.moveTo(px, baseY + dl); g.lineTo(px + dir * dl, baseY - 1); g.stroke(); }
      } else if (s && s.t === 'soga') {
        algo = true;
        const ty = (s.y + 1) * TILE;
        g.strokeStyle = 'rgba(20,12,8,.95)'; g.lineWidth = .9; g.beginPath(); g.moveTo(px, ty); g.lineTo(px, I.y0 * TILE + 1); g.stroke();
        g.strokeStyle = 'rgba(150,120,80,.35)'; g.lineWidth = .35; g.beginPath(); g.moveTo(px + .3, ty); g.lineTo(px + .3, I.y0 * TILE + 1); g.stroke();
        g.fillStyle = MADERA.osc; g.fillRect(px - 2, ty, 4, 2);   // gancho
      }
    }
    for (const dx of [-1, 1]) {   // ménsula: triángulo de madera clavado a la pared de al lado
      const wx = pared(dx); if (wx == null) continue;
      algo = true;
      const ex = dx < 0 ? I.x0 * TILE : (I.x1 + 1) * TILE, wxx = dx < 0 ? (wx + 1) * TILE : wx * TILE;
      g.fillStyle = MADERA.osc; g.beginPath(); g.moveTo(wxx, baseY - 2); g.lineTo(ex, baseY - 2); g.lineTo(wxx, baseY + 12); g.closePath(); g.fill();
      g.strokeStyle = MADERA.cla; g.lineWidth = .5; g.beginPath(); g.moveTo(ex, baseY - 2); g.lineTo(wxx, baseY + 12); g.stroke();
    }
    if (!algo) for (const cx of [I.x0, I.x1]) {   // sin nada cerca: sogas que suben hasta perderse
      const px = cx * TILE + (cx === I.x0 ? 4 : TILE - 4), top = Math.max(0, I.y0 * TILE - 90);
      const gg = g.createLinearGradient(0, top, 0, I.y0 * TILE); gg.addColorStop(0, 'rgba(20,12,8,0)'); gg.addColorStop(1, 'rgba(20,12,8,.95)');
      g.strokeStyle = gg; g.lineWidth = .9; g.beginPath(); g.moveTo(px - 3 * (cx === I.x0 ? -1 : 1), top); g.lineTo(px, I.y0 * TILE + 1); g.stroke();
    }
    // 2. el cuerpo, celda por celda: tablas verticales con sombra, tablero arriba, viga abajo
    for (const [x, y] of I.cells) {
      const X = x * TILE, Y = y * TILE, arriba = !en(x, y - 1), abajo = !en(x, y + 1), izq = !en(x - 1, y), der = !en(x + 1, y);
      g.fillStyle = MADERA.med; g.fillRect(X, Y, TILE, TILE);
      for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? 'rgba(0,0,0,.28)' : 'rgba(0,0,0,.12)'; g.fillRect(X + k * 4 + 3.4, Y, .6, TILE); }   // juntas de las tablas
      if (r() < .35) { g.fillStyle = 'rgba(255,200,150,.06)'; g.fillRect(X + r() * 12, Y + 4 + r() * 8, 3 + r() * 4, .5); }   // veta
      if (r() < .25) { g.fillStyle = MADERA.quem; g.globalAlpha = .55; ellipse(g, X + r() * 16, Y + 6 + r() * 8, 2 + r() * 3, 1.5 + r() * 2, r()); g.globalAlpha = 1; }   // quemadura
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(X, Y + TILE * .55, TILE, TILE * .45);   // la sombra de abajo
      if (arriba) {   // tablero
        g.fillStyle = MADERA.osc; g.fillRect(X - (izq ? 1.5 : 0), Y, TILE + (izq ? 1.5 : 0) + (der ? 1.5 : 0), 4.2);
        g.fillStyle = MADERA.cla; g.fillRect(X - (izq ? 1.5 : 0), Y, TILE + (izq ? 1.5 : 0) + (der ? 1.5 : 0), 1);
        g.fillStyle = MADERA.filo; g.globalAlpha = .6; g.fillRect(X + r() * 8, Y, 3 + r() * 5, .5); g.globalAlpha = 1;
        g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(X + 7.5 + (r() - .5) * 3, Y + .8, .5, 3.4);   // junta del tablero
        g.fillStyle = '#c9b48a'; g.globalAlpha = .5; g.fillRect(X + 3, Y + 2.2, .7, .7); g.fillRect(X + 12, Y + 2.2, .7, .7); g.globalAlpha = 1;   // clavos
        if (r() < .3) { g.fillStyle = MADERA.quem; g.fillRect(X + r() * 12, Y, 2 + r() * 3, .9 + r()); }   // borde comido por el fuego
      }
      if (abajo) { g.fillStyle = MADERA.osc; g.fillRect(X, Y + TILE - 3, TILE, 3); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(X, Y + TILE - .8, TILE, .8); }
      if (izq) { g.fillStyle = MADERA.osc; g.fillRect(X - 1.5, Y, 3, TILE); g.fillStyle = MADERA.cla; g.fillRect(X - 1.5, Y, .6, TILE); }
      if (der) { g.fillStyle = MADERA.osc; g.fillRect(X + TILE - 1.5, Y, 3, TILE); }
    }
    // 3. brasas en alguna punta: el pueblo ardió
    if (r() < .5) {
      const ex = (r() < .5 ? I.x0 * TILE + 2 : (I.x1 + 1) * TILE - 4), ey = I.y0 * TILE + 1;
      g.fillStyle = '#e0603e'; g.globalAlpha = .8; g.fillRect(ex, ey, 1.2, .8); g.fillRect(ex + 1.6, ey + .3, .8, .6); g.globalAlpha = 1;
    }
  }
}
