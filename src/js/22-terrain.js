/* ---------- Terreno ---------- */
function aclarar(hex, k, suma) {   // color hex → más claro (multiplica y suma), para las luces de la roca
  const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k + suma)));
  return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')';
}
function calidez(rgb, k) {   // mezcla un color 'rgb(r,g,b)' con un gris cálido
  const m = rgb.match(/\d+/g).map(Number), w = [128, 104, 86];
  return 'rgb(' + m.map((v, i) => Math.round(v + (w[i] - v) * k)).join(',') + ')';
}
function buildTerrain(room) {
  const R = pixelEsc() ? PIX_R : S;
  const T = TH[room.theme], c = mk(W * R, H * R), g = c.getContext('2d');
  g.scale(R, R);
  c.pix = R === PIX_R;
  const rnd = seeded(room.seed + 99);
  const tap = tapado(room);   // tiles con arte propio (21f-hitos.js): se pisan pero no se pintan como roca
  const at = (x, y) => (x < 0 || x >= COLS || y < 0 || y >= ROWS) ? '#' : tap.has(x + ',' + y) ? '.' : room.grid[y][x];
  const sol = (x, y) => '#XIQ'.includes(at(x, y));
  const open = (x, y) => !'#BXIQ'.includes(at(x, y));
  const cells = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if ('#XIQ'.includes(room.grid[y][x]) && !tap.has(x + ',' + y)) cells.push([x, y]);

  if (room.interior) pintarInterior(g, T, rnd, cells, sol, open);
  else {
  // 1. masa base
  g.fillStyle = T.rock;
  for (const [x, y] of cells) g.fillRect(x * TILE - .4, y * TILE - .4, TILE + .8, TILE + .8);
  // r6 ítem 4: subir el valor de la masa (la roca estaba en 3-5 % de luminosidad y se leía como un agujero negro)
  // (un solo path y un solo fill: con un fill por tile el alfa se doblaba en el solape de .8 px y salían costuras cada tile)
  g.fillStyle = calidez(aclarar(T.rockHi, 1.7, 14), .3); g.globalAlpha = .7; g.beginPath();   // r9 ítem 4: la roca vira a gris cálido para separar al ronin azul-violeta (por fondo, sin contorno en el sprite)
  for (const [x, y] of cells) g.rect(x * TILE, y * TILE, TILE, TILE);
  g.fill(); g.globalAlpha = 1;

  // 2. textura interior según estilo
  for (const [x, y] of cells) {
    const X = x * TILE, Y = y * TILE;
    if (T.style === 'block') {          // ishigaki: piedras irregulares
      g.strokeStyle = T.edge; g.globalAlpha = .45; g.lineWidth = .45;
      const off = (y % 2) * 5;
      for (let r = 0; r < 2; r++) for (let k = -1; k < 2; k++) {
        const bx = X + k * 10 + off + rnd() * 1.5, by = Y + r * 8 + rnd(), bw = 9 + rnd() * 1.5, bh = 7.2;
        g.beginPath(); g.moveTo(bx + 1.5, by); g.lineTo(bx + bw - 1, by + rnd() * .8); g.lineTo(bx + bw, by + bh - 1); g.lineTo(bx + bw - 1.5, by + bh); g.lineTo(bx + 1, by + bh - rnd() * .8); g.lineTo(bx, by + 1.2); g.closePath();
        g.save(); g.beginPath(); g.rect(X, Y, TILE, TILE); g.clip();
        g.fillStyle = rnd() < .5 ? T.rockHi : T.rock; g.globalAlpha = .35; g.fill(); g.globalAlpha = .5; g.stroke(); g.restore();
      }
      g.globalAlpha = 1;
    } else if (T.style === 'wood') {    // tablas de madera
      g.fillStyle = 'rgba(0,0,0,.28)';
      for (let k = 0; k < 4; k++) g.fillRect(X, Y + k * 4 + 3.6, TILE, .4);
      g.fillStyle = 'rgba(255,190,140,.05)'; g.fillRect(X + rnd() * 10, Y + rnd() * 12, 4 + rnd() * 6, .5);
    } else {                            // roca/tierra: manchas y grietas
      g.fillStyle = T.rockHi; g.globalAlpha = .28;
      if (rnd() < .55) ellipse(g, X + rnd() * 16, Y + rnd() * 16, 2 + rnd() * 3, 1 + rnd() * 1.5, rnd() * 3);
      g.globalAlpha = .22; g.strokeStyle = '#000'; g.lineWidth = .35;
      if (rnd() < .3) { const cx = X + rnd() * 16, cy = Y + rnd() * 16; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (rnd() - .5) * 6, cy + 2 + rnd() * 3); g.lineTo(cx + (rnd() - .5) * 6, cy + 5 + rnd() * 3); g.stroke(); }
      g.globalAlpha = 1;
      // vetas a pincel: estratos largos y apenas curvos (no losas lisas); recortados a la roca de esta fila
      if (rnd() < .5) {
        const L = sol(x - 1, y) ? 16 : 0, R = sol(x + 1, y) ? 16 : 0, vy = Y + 3 + rnd() * 10, vx = X - L * .5 + rnd() * 6, len = 12 + rnd() * (10 + (L + R) * .4), cv = (rnd() - .5) * 3;
        g.save(); g.beginPath(); g.rect(X - L, Y, TILE + L + R, TILE); g.clip();
        g.lineCap = 'round';
        g.strokeStyle = 'rgba(0,0,0,.42)'; g.lineWidth = .7 + rnd() * .6; g.beginPath(); g.moveTo(vx, vy); g.quadraticCurveTo(vx + len / 2, vy + cv, vx + len, vy + cv * .4); g.stroke();
        g.strokeStyle = aclarar(T.rockHi, 2.2, 22); g.globalAlpha = .6; g.lineWidth = .7; g.beginPath(); g.moveTo(vx + 1, vy - .9); g.quadraticCurveTo(vx + len / 2, vy + cv - .9, vx + len - 2, vy + cv * .4 - .9); g.stroke();
        g.restore();
      }
      // r8 ítem 4: grietas claras ramificadas, de orientación variada (diagonales), y hollín en la cara expuesta
      if (rnd() < .16) {
        const gx = X + 2 + rnd() * 12, gy = Y + 2 + rnd() * 12; let ang = rnd() * Math.PI;
        g.save(); g.beginPath(); g.rect(X, Y, TILE, TILE); g.clip(); g.lineCap = 'round';
        g.strokeStyle = aclarar(T.rockHi, 2.4, 26); g.globalAlpha = .55; g.lineWidth = .55;
        let cx = gx, cy = gy;
        for (let k = 0; k < 3; k++) { const nx = cx + Math.cos(ang) * (3 + rnd() * 3), ny = cy + Math.sin(ang) * (3 + rnd() * 3); g.beginPath(); g.moveTo(cx, cy); g.lineTo(nx, ny); g.stroke();
          if (rnd() < .5) { const a2 = ang + (rnd() < .5 ? .8 : -.8); g.beginPath(); g.moveTo(nx, ny); g.lineTo(nx + Math.cos(a2) * 2.5, ny + Math.sin(a2) * 2.5); g.stroke(); }
          cx = nx; cy = ny; ang += (rnd() - .5) * .9; }
        g.restore(); g.globalAlpha = 1;
      }
      if (open(x, y - 1) && rnd() < .3) { g.fillStyle = 'rgba(8,6,10,.35)'; ellipse(g, X + 2 + rnd() * 12, Y + 1.5 + rnd() * 2, 2 + rnd() * 3, .9 + rnd() * .8, 0); }   // hollín bajo el filo
    }
  }

  // 3. esquinas exteriores redondeadas
  g.globalCompositeOperation = 'destination-out';
  const rr = T.style === 'block' ? 1.2 : T.style === 'wood' ? 4 : 7.5;   // tierra/cueva: esquinas bien redondas (forma orgánica)
  for (const [x, y] of cells) {
    const X = x * TILE, Y = y * TILE;
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const nx = sx > 0 ? x - 1 : x + 1, ny = sy > 0 ? y - 1 : y + 1;
      if (open(nx, y) && open(x, ny)) {
        const cx = sx > 0 ? X : X + TILE, cy = sy > 0 ? Y : Y + TILE;
        g.beginPath(); g.moveTo(cx - sx * .5, cy - sy * .5); g.lineTo(cx + sx * rr, cy - sy * .5); g.quadraticCurveTo(cx, cy, cx - sx * .5, cy + sy * rr); g.closePath(); g.fill();
      }
    }
  }
  g.globalCompositeOperation = 'source-over';
  // 3b. rincones interiores: donde el piso (o el techo) se junta con una pared, la roca hace curva
  if (T.style !== 'block') {
    const fr = T.style === 'wood' ? 3 : 6.5;
    g.fillStyle = T.rock;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (!open(x, y) || at(x, y) !== '.') continue;
      for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {   // pared al costado sx y piso/techo en sy
        if (sol(x + sx, y) && sol(x, y + sy) && sol(x + sx, y + sy)) {
          const cx = x * TILE + (sx > 0 ? TILE : 0), cy = y * TILE + (sy > 0 ? TILE : 0);
          g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - sx * fr, cy); g.quadraticCurveTo(cx, cy, cx, cy - sy * fr); g.closePath();
          g.moveTo(cx, cy); g.lineTo(cx - sx * fr, cy); g.arc(cx - sx * fr, cy - sy * fr, fr, sy > 0 ? (sx > 0 ? Math.PI / 2 : Math.PI / 2) : -Math.PI / 2, sy > 0 ? (sx > 0 ? 0 : Math.PI) : (sx > 0 ? 0 : Math.PI), sx * sy > 0); g.lineTo(cx, cy);
          g.fill();
        }
      }
    }
  }

  // 4. sombra interior: oscurece lejos de las superficies
  // un solo path con coordenadas exactas y un único fill: sin solapes de alfa, no se ve la grilla
  // r8 ítem 4: la sombra se dibuja aparte, se desenfoca y se aplica sólo sobre la roca (source-atop): antes eran rectángulos de borde duro
  {
    const sh = mk(W * R, H * R), sg = sh.getContext('2d'); sg.scale(R, R);
    sg.fillStyle = 'rgba(0,0,0,.42)'; sg.beginPath();
    for (const [x, y] of cells) if (sol(x, y - 1) && sol(x, y + 1) && sol(x - 1, y) && sol(x + 1, y)) sg.rect(x * TILE, y * TILE, TILE, TILE);
    sg.fill();
    const bl = mk(W * R, H * R), bg = bl.getContext('2d'); bg.filter = `blur(${7 * R}px)`; bg.drawImage(sh, 0, 0);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.drawImage(bl, 0, 0); g.restore();
  }

  // 4b. contorno a pincel (sumi-e)
  for (const [x, y] of cells) {
    const X = x * TILE, Y = y * TILE;
    if (open(x, y - 1)) brushEdge(g, X, Y, X + TILE, Y, 0, 1);
    if (open(x, y + 1)) brushEdge(g, X, Y + TILE, X + TILE, Y + TILE, 0, -1);
    if (open(x - 1, y)) brushEdge(g, X, Y, X, Y + TILE, 1, 0);
    if (open(x + 1, y)) brushEdge(g, X + TILE, Y, X + TILE, Y + TILE, -1, 0);
  }
  // 4c. volumen (r6 ítem 4): la roca ocupaba un tercio de la pantalla y se veía negra y plana.
  // Luz de arriba a la izquierda: borde claro en lo que mira al cielo y a la izquierda, sombra de cavidad bajo los voladizos
  // y en lo que mira a la derecha, y lóbulos de piedra más clara repartidos por la masa.
  {
    const lc = aclarar(T.rockHi, 1.9, 14), lc2 = aclarar(T.rockHi, 1.35, 8);
    const banda = (X, Y, w, h, x0, y0, x1, y1, col, a0) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a0; g.fillStyle = gr; g.fillRect(X, Y, w, h); g.globalAlpha = 1; };
    for (const [x, y] of cells) {
      const X = x * TILE, Y = y * TILE;
      if (rnd() < .5) { g.globalAlpha = .13; g.fillStyle = lc2; ellipse(g, X + 3 + rnd() * 10, Y + 3 + rnd() * 10, 3 + rnd() * 3, 1.6 + rnd() * 1.6, (rnd() - .5) * .8); g.globalAlpha = 1; }
      if (open(x, y - 1)) banda(X, Y, TILE, 10, 0, Y, 0, Y + 10, lc, 1);               // cara que mira al cielo
      if (open(x - 1, y)) banda(X, Y, 5, TILE, X, 0, X + 5, 0, lc2, .7);               // cara a la luz (izquierda)
      if (open(x + 1, y)) banda(X + TILE - 6, Y, 6, TILE, X + TILE, 0, X + TILE - 6, 0, '#000', .5);   // cara en sombra
      if (open(x, y + 1)) banda(X, Y + TILE - 8, TILE, 8, 0, Y + TILE, 0, Y + TILE - 8, '#000', .75);   // cavidad bajo el voladizo
    }
  }
  // 5. bordes
  for (const [x, y] of cells) {
    const X = x * TILE, Y = y * TILE;
    const oL = open(x - 1, y), oR = open(x + 1, y);
    if (open(x, y - 1)) topEdge(g, T, X, Y, rnd, oL, oR, at(x - 1, y - 1) === '^' || at(x, y - 1) === '^' || at(x + 1, y - 1) === '^');
    if (open(x, y + 1)) bottomEdge(g, T, X, Y, rnd);
    if (oL) sideEdge(g, T, X, Y, -1, rnd);
    if (oR) sideEdge(g, T, X + TILE, Y, 1, rnd);
  }

  suavizarTerreno(c, room, R, T, at);   // silueta orgánica: esquinas redondas y rincones con curva
  }
  g.setTransform(R, 0, 0, R, 0, 0);
  // 6. barricadas y estacas
  room.puntas = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const ch = room.grid[y][x];
    if (ch === 'B') barricade(g, x * TILE, y * TILE, at(x, y - 1) !== 'B', at(x, y + 1) !== 'B', rnd);
    else if (ch === 'X' && open(x, y - 1) && (at(x - 1, y) === 'X' || at(x + 1, y) === 'X')) tablones(g, x * TILE, y * TILE, rnd, at(x - 1, y) !== 'X', at(x + 1, y) !== 'X');
    else if (ch === 'X') cracks(g, x * TILE, y * TILE, rnd, open(x - 1, y) || open(x + 1, y) || open(x, y - 1) || open(x, y + 1));
    else if (ch === 'I') hielo(g, x * TILE, y * TILE, rnd, open(x, y - 1));
    else if (ch === 'Q') cristal(g, x * TILE, y * TILE, rnd);
    else if (window.TILE_DRAWERS && window.TILE_DRAWERS[ch]) window.TILE_DRAWERS[ch](g, x * TILE, y * TILE, rnd);   // tiles de otros módulos: ofuda, fantasma, brasa (68d/68e)
    else if (ch === 'G') gate(g, x * TILE, y * TILE, at(x - 1, y) === 'G' || at(x + 1, y) === 'G');
    else if (ch === '^') stakes(g, x * TILE, y * TILE, rnd, room.theme, room.puntas);
    else if (ch === 'W') agua(g, x * TILE, y * TILE, at(x, y - 1) !== 'W');
    else if (ch === 'K') tinta(g, x * TILE, y * TILE, rnd, at(x, y - 1) !== 'K', at(x, y + 1) !== 'K');
    else if (ch === 'T') reja(g, x * TILE, y * TILE, at(x - 1, y) !== 'T', at(x + 1, y) !== 'T');
    else if (ch === 'A') argolla(g, x * TILE, y * TILE);
    else if (ch === 'V') corriente(g, x * TILE, y * TILE, rnd);
  }
  // 7. decorados fijos de cada zona
  if (!room.deco) room.deco = buildDeco(room);
  for (const q of room.deco.statics) drawStatic(g, q);
  hitosEnTerreno(g, room);   // la pieza de cada sala (21f-hitos.js)
  if (c.pix) pixelar(c, 20, 2);
  return c;
}
// Interiores: arquitectura, no roca. Se pinta por tramos continuos (nada repetido por tile, sin esquinas
// redondas): pared de tablas anchas (o sillares en hiladas, si el estilo es piedra), piso de tablas con su
// viga, pilares en las caras de los costados, vigas con cabezas en las caras de abajo y ménsulas bajo los altillos
function pintarInterior(g, T, rnd, cells, sol, open) {
  const piedra = T.style === 'block';
  const zona = new Path2D();
  for (const [x, y] of cells) zona.rect(x * TILE, y * TILE, TILE, TILE);
  g.fillStyle = T.rock; g.fill(zona);
  g.save(); g.clip(zona);
  if (piedra) {
    g.lineWidth = .5; g.strokeStyle = 'rgba(0,0,0,.55)';
    for (let y = 0, f = 0; y < H; y += 9, f++) {
      for (let x = -(f % 2) * 8 - rnd() * 5; x < W;) {
        const w = 11 + rnd() * 10;
        g.fillStyle = rnd() < .5 ? T.rockHi : T.rock; g.globalAlpha = .45; g.fillRect(x + .6, y + .6, w - 1.2, 7.8);
        g.globalAlpha = .6; g.strokeRect(x + .5, y + .5, w - 1, 8);
        x += w;
      }
    }
    g.globalAlpha = 1;
  } else {
    for (let x = rnd() * 8; x < W; x += 9 + rnd() * 8) {
      g.fillStyle = 'rgba(0,0,0,.32)'; g.fillRect(x, 0, .5, H);
      g.fillStyle = 'rgba(255,200,150,.04)'; g.fillRect(x + .7, 0, 2 + rnd() * 3, H);
    }
    for (let y = 44 + rnd() * 12; y < H; y += 72) {   // nuki: travesaño corrido
      g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(0, y, W, 3.2);
      g.fillStyle = 'rgba(255,200,150,.07)'; g.fillRect(0, y, W, .5);
    }
  }
  g.restore();
  // tramos de cara: [x0, x1) por fila para arriba/abajo, [y0, y1) por columna para los costados
  const tramos = (cond, horiz) => {
    const out = [], A = horiz ? ROWS : COLS, B = horiz ? COLS : ROWS;
    for (let a = 0; a < A; a++) for (let b = 0; b < B;) {
      const x = horiz ? b : a, y = horiz ? a : b;
      if (!cond(x, y)) { b++; continue; }
      let e = b; while (e < B && cond(horiz ? e : a, horiz ? a : e)) e++;
      out.push([a, b, e]); b = e;
    }
    return out;
  };
  const es = (x, y) => sol(x, y) && x >= 0 && y >= 0 && x < COLS && y < ROWS;
  // costados: pilar (hashira) con su luz del lado de la sala
  for (const d of [-1, 1]) for (const [x, y0, y1] of tramos((x, y) => es(x, y) && open(x + d, y), false)) {
    const X = d < 0 ? x * TILE : (x + 1) * TILE - 4.5, Y = y0 * TILE, h = (y1 - y0) * TILE;
    g.fillStyle = piedra ? 'rgba(0,0,0,.3)' : T.edge; g.globalAlpha = piedra ? 1 : .55; g.fillRect(X, Y, 4.5, h);
    g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(d < 0 ? X + 4.5 : X - .8, Y, .8, h);
    g.fillStyle = T.topHi; g.globalAlpha = .3; g.fillRect(d < 0 ? X : X + 3.9, Y, .6, h); g.globalAlpha = 1;
  }
  // caras de abajo: viga con cabezas de vigueta cada tanto
  for (const [y, x0, x1] of tramos((x, y) => es(x, y) && open(x, y + 1), true)) {
    const X = x0 * TILE, Y = (y + 1) * TILE, w = (x1 - x0) * TILE;
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(X, Y - 4, w, 4);
    g.fillStyle = T.edge; g.globalAlpha = .45; g.fillRect(X, Y - 4, w, .7); g.globalAlpha = 1;
    if (!piedra) for (let k = X + 6 + rnd() * 6; k < X + w - 4; k += 20 + rnd() * 8) { g.fillStyle = T.rockHi; g.fillRect(k, Y - 3.4, 3, 3.4); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(k + 2.4, Y - 3.4, .6, 3.4); }
  }
  // caras de arriba: piso de tablas (o losa) con su sombra; altillos sueltos llevan ménsulas
  for (const [y, x0, x1] of tramos((x, y) => es(x, y) && open(x, y - 1), true)) {
    const X = x0 * TILE, Y = y * TILE, w = (x1 - x0) * TILE, grueso = piedra ? 3 : 4.5;
    g.fillStyle = T.top; g.fillRect(X, Y, w, grueso);
    if (!piedra) for (let k = X + 4 + rnd() * 10; k < X + w - 2; k += 14 + rnd() * 20) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(k, Y + .8, .5, grueso - .8); }
    g.fillStyle = T.topHi; g.globalAlpha = .8; g.fillRect(X, Y, w, .7); g.globalAlpha = 1;
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(X, Y + grueso, w, 1.2);
    const grad = g.createLinearGradient(0, Y + grueso, 0, Y + grueso + 14);
    grad.addColorStop(0, 'rgba(0,0,0,.28)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.clip(zona); g.fillStyle = grad; g.fillRect(X, Y + grueso + 1.2, w, 14); g.restore();
    if (piedra) continue;
    for (const [lx, d] of [[x0, -1], [x1 - 1, 1]]) {   // ménsula bajo la punta suelta de un altillo
      if (!open(lx + d, y) || !open(lx, y + 1)) continue;
      const bx = d < 0 ? lx * TILE + 5 : (lx + 1) * TILE - 5, by = (y + 1) * TILE;
      g.fillStyle = T.rock; g.beginPath(); g.moveTo(bx - 2 * d, by); g.lineTo(bx + 6 * -d, by); g.lineTo(bx - 2 * d, by + 9); g.closePath(); g.fill();
      g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(bx - 2 * d - (d > 0 ? 1.4 : 0), by, 1.4, 11);
    }
  }
}

function brushW(c) { return .75 + .45 * Math.sin(c * .31) + .25 * Math.sin(c * 1.37 + 1) + .15 * Math.sin(c * 3.1); }
function brushEdge(g, x0, y0, x1, y1, nx, ny) {
  const N = 6;
  g.fillStyle = 'rgba(3,2,8,.85)'; g.beginPath();
  for (let i = 0; i <= N; i++) { const k = i / N; g.lineTo(x0 + (x1 - x0) * k - nx * .2, y0 + (y1 - y0) * k - ny * .2); }
  for (let i = N; i >= 0; i--) { const k = i / N, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, w = Math.max(.15, brushW(x + y * 1.7)); g.lineTo(x + nx * w, y + ny * w); }
  g.closePath(); g.fill();
  g.strokeStyle = 'rgba(3,2,8,.4)'; g.lineWidth = .22; g.beginPath();
  for (let i = 0; i <= N; i++) { const k = i / N, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, o = 1.6 + Math.sin((x + y) * .7) * .5; if (Math.sin((x + y) * .45) > -.2) g.lineTo(x + nx * o, y + ny * o); else g.moveTo(x + nx * o, y + ny * o); }
  g.stroke();
}
function drawStatic(g, q) {
  const r = seeded(q.seed + 5), x = q.x, y = q.y;
  g.save(); g.lineCap = 'round';
  const ps = prefs.sprite !== false && ENT_SPRITES['p-' + q.kind];   // títere del prop (art-lab/pixelforge/scripts/props_puppet.py)
  if (ps) {
    const vs = Object.values(ps), img = vs[q.seed % vs.length] && vs[q.seed % vs.length][0];
    if (spriteReady(img)) {
      g.imageSmoothingEnabled = false;
      g.drawImage(img, x - img.naturalWidth / 2 * .375, y - (img.naturalHeight - 1.5) * .375, img.naturalWidth * .375, img.naturalHeight * .375);
      g.imageSmoothingEnabled = true; g.restore(); return;
    }
  }
  if (STATIC_EXTRA[q.kind]) { STATIC_EXTRA[q.kind](g, q, r, 0); g.restore(); return; }   // decorados de los biomas nuevos (21d-biomas.js)
  switch (q.kind) {
    case 'spears':
      for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (r() - .5) * .9, len = 9 + r() * 9, bx = x + (i - 1) * 3;
        const tx = bx + Math.cos(a) * len, ty = y + Math.sin(a) * len;
        g.strokeStyle = '#2e2116'; g.lineWidth = .7; g.beginPath(); g.moveTo(bx, y + 1); g.lineTo(tx, ty); g.stroke();
        if (r() < .6) { g.fillStyle = '#b9c0cc'; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + Math.cos(a) * 3 - .7, ty + Math.sin(a) * 3); g.lineTo(tx + .7, ty); g.fill(); }
        else { g.fillStyle = '#6b1d15'; g.fillRect(tx - .2, ty, 3, 4.5); } }
      break;
    case 'armor':
      g.fillStyle = '#3a1d16'; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x - 4.5, y - 3.5); g.lineTo(x + 4, y - 3.5); g.lineTo(x + 6, y); g.fill();
      g.fillStyle = '#6a3426'; for (let k = 0; k < 2; k++) g.fillRect(x - 5 + k * .5, y - 3 + k * 1.5, 9.5 - k, .6);
      g.fillStyle = '#1c1d2b'; g.beginPath(); g.arc(x + 1, y - 3.5, 3, Math.PI, 0); g.fill();
      g.strokeStyle = C.kin; g.lineWidth = .5; g.beginPath(); g.arc(x + 1, y - 7.5, 2.4, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      break;
    case 'barrel':
      g.fillStyle = '#2a1a12'; g.fillRect(x - 3.5, y - 8, 7, 8); g.fillStyle = '#1a0f0a'; ellipse(g, x, y - 8, 3.5, 1);
      g.fillStyle = '#4a3020'; g.fillRect(x - 3.6, y - 6.5, 7.2, .6); g.fillRect(x - 3.6, y - 2.5, 7.2, .6);
      g.fillStyle = 'rgba(255,110,60,.5)'; g.fillRect(x - 1, y - 8.6, 2, .5);
      break;
    case 'jizo':
      g.fillStyle = '#5d5c6e'; g.fillRect(x - 3, y - 1.5, 6, 1.5);
      g.beginPath(); g.moveTo(x - 2.6, y - 1.5); g.quadraticCurveTo(x - 3, y - 7, x, y - 7.5); g.quadraticCurveTo(x + 3, y - 7, x + 2.6, y - 1.5); g.fill();
      g.fillStyle = '#6d6c80'; circle(g, x, y - 9, 2.2);
      g.fillStyle = '#b8352a'; g.beginPath(); g.moveTo(x - 2.6, y - 7); g.lineTo(x + 2.6, y - 7); g.lineTo(x, y - 4); g.fill();
      g.fillStyle = 'rgba(20,20,30,.6)'; g.fillRect(x - 1.2, y - 9.2, .9, .3); g.fillRect(x + .3, y - 9.2, .9, .3);
      break;
    case 'stump':
      for (let i = 0; i < 3; i++) { const bx = x + (i - 1) * 2.6, h = 3 + r() * 5;
        g.fillStyle = '#3f6a32'; g.beginPath(); g.moveTo(bx - 1, y); g.lineTo(bx - 1, y - h); g.lineTo(bx + 1, y - h - 1.2); g.lineTo(bx + 1, y); g.fill();
        g.fillStyle = '#c9d8a0'; g.beginPath(); g.moveTo(bx - 1, y - h); g.lineTo(bx + 1, y - h - 1.2); g.lineTo(bx + .6, y - h - .4); g.fill(); }
      break;
    case 'sign':
      g.fillStyle = '#2a1d14'; g.fillRect(x - .6, y - 12, 1.2, 12);
      g.fillStyle = '#6a5038'; g.fillRect(x - 5, y - 13, 10, 7);
      g.fillStyle = '#2a1d14'; g.fillRect(x - 5.6, y - 13.8, 11.2, 1);
      g.fillStyle = '#120c08'; g.font = `700 4.2px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('関所', x, y - 9.4);
      break;
    case 'crystal':
      for (let i = 0; i < 3; i++) { const bx = x + (i - 1) * 2.2, h = 4 + r() * 5, a = (i - 1) * .3;
        g.save(); g.translate(bx, y); g.rotate(a);
        g.fillStyle = '#3f9e8a'; g.beginPath(); g.moveTo(-1.2, 0); g.lineTo(-.9, -h); g.lineTo(0, -h - 1.6); g.lineTo(.9, -h); g.lineTo(1.2, 0); g.fill();
        g.fillStyle = '#c4fff0'; g.beginPath(); g.moveTo(-.3, -.5); g.lineTo(-.2, -h); g.lineTo(0, -h - 1.4); g.lineTo(.2, -h + .5); g.fill(); g.restore(); }
      break;
    case 'mush':
      for (let i = 0; i < 3; i++) { const bx = x + (i - 1) * 2.4, h = 1.5 + r() * 2.5;
        g.fillStyle = '#d6e4ef'; g.fillRect(bx - .3, y - h, .6, h); g.fillStyle = '#6fb8ff'; g.beginPath(); g.arc(bx, y - h, 1.4, Math.PI, 0); g.fill(); }
      break;
    case 'candles':
      for (let i = 0; i < 3; i++) { const bx = x + (i - 1) * 2.2, h = 2.5 + r() * 2.5;
        g.fillStyle = '#efe6d2'; g.fillRect(bx - .6, y - h, 1.2, h); g.fillStyle = '#ffcf70'; ellipse(g, bx, y - h - 1, .5, 1.1); }
      break;
    case 'offering':
      g.fillStyle = '#4a2a1a'; g.fillRect(x - 5, y - 5, 10, 5); g.fillStyle = '#1a0e08';
      for (let k = 0; k < 5; k++) g.fillRect(x - 4.4 + k * 2, y - 5, .6, 1.8);
      g.fillStyle = '#c8a050'; g.fillRect(x - 5.5, y - 5.6, 11, .7);
      break;
  }
  g.restore();
}
function topEdge(g, T, X, Y, rnd, oL, oR, sinPasto) {
  const x0 = X + (oL ? 2 : 0), x1 = X + TILE - (oR ? 2 : 0);
  if (T.style === 'block') {                       // tejado de tejas kawara
    g.fillStyle = '#d9cfb6'; g.fillRect(X, Y + 1.2, TILE, 1.8);
    g.fillStyle = T.roof; g.fillRect(X - (oL ? 1.5 : 0), Y - 1.6, TILE + (oL ? 1.5 : 0) + (oR ? 1.5 : 0), 2.8);
    for (let k = 0; k < TILE; k += 2.67) { g.fillStyle = T.roof; circle(g, X + k + 1.3, Y - 1.6, 1.35); g.fillStyle = 'rgba(140,150,210,.35)'; g.fillRect(X + k + .6, Y - 2.7, 1.2, .35); }
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(X, Y + 3, TILE, .8);
    return;
  }
  if (T.style === 'wood') {                         // borde laqueado
    g.fillStyle = T.top; g.fillRect(X, Y, TILE, 2.2);
    g.fillStyle = T.topHi; g.fillRect(X, Y, TILE, .5);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(X, Y + 2.2, TILE, .7);
    if (rnd() < .25) { g.fillStyle = '#d8a445'; g.fillRect(X + 7, Y + .6, 2, 1); }
    return;
  }
  const gr = g.createLinearGradient(0, Y, 0, Y + 7);
  gr.addColorStop(0, T.top); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(x0 - .3, Y, x1 - x0 + .6, 7);
  // labio irregular: el borde sube y baja hasta 1,4 px (piedras y terrones), con la luz siguiendo la forma
  const pts = []; for (let k = 0; k <= 4; k++) pts.push([x0 + (x1 - x0) * k / 4, Y - rnd() * 2]);
  g.fillStyle = T.top; g.beginPath(); g.moveTo(x0, Y + .8);
  for (const [px, py] of pts) g.lineTo(px, py);
  g.lineTo(x1, Y + .8); g.closePath(); g.fill();
  g.strokeStyle = T.topHi; g.globalAlpha = .9; g.lineWidth = .6; g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py + .3) : g.moveTo(px, py + .3)); g.stroke(); g.globalAlpha = 1;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x0, Y + 2.2 + rnd() * .8, x1 - x0, .5 + rnd() * .5);   // la sombra bajo el labio
  const n = sinPasto ? 0 : T.style === 'cave' ? 3 : 6;
  for (let i = 0; i < n; i++) {                     // briznas de pasto / musgo
    const bx = x0 + rnd() * (x1 - x0), h = (T.style === 'cave' ? 1 : 1.6) + rnd() * (T.style === 'cave' ? 2.2 : 4.2), lean = (rnd() - .5) * 2.4, w = .45 + rnd() * .4;
    g.fillStyle = rnd() < .45 ? T.topHi : T.top;
    g.beginPath(); g.moveTo(bx - w, Y + .5); g.quadraticCurveTo(bx + lean * .4, Y - h * .6, bx + lean, Y - h); g.quadraticCurveTo(bx + lean * .3, Y - h * .45, bx + w, Y + .5); g.fill();
  }
  if (T.style === 'cave' && rnd() < .3) { g.fillStyle = '#8fe0c8'; circle(g, x0 + rnd() * (x1 - x0), Y - .8, .55); }
  if (rnd() < .12) { g.fillStyle = 'rgba(0,0,0,.3)'; ellipse(g, x0 + rnd() * 12, Y + .8, 2, .6); }
}
function bottomEdge(g, T, X, Y, rnd) {
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(X, Y + TILE - 1, TILE, 1);
  if (T.style === 'block' || T.style === 'wood') { g.fillStyle = T.edge; g.globalAlpha = .6; g.fillRect(X, Y + TILE - .5, TILE, .5); g.globalAlpha = 1; return; }
  const n = 1 + Math.floor(rnd() * 2);
  for (let i = 0; i < n; i++) {
    const rx = X + 2 + rnd() * 12;
    if (T.style === 'cave') { const len = 2 + rnd() * 5, w = 1 + rnd() * 1.6;
      g.fillStyle = T.rock; g.beginPath(); g.moveTo(rx - w, Y + TILE - .5); g.quadraticCurveTo(rx - w * .2, Y + TILE + len * .6, rx, Y + TILE + len); g.quadraticCurveTo(rx + w * .2, Y + TILE + len * .6, rx + w, Y + TILE - .5); g.fill(); }
    else { const len = 3 + rnd() * 7; g.strokeStyle = T.edge; g.globalAlpha = .7; g.lineWidth = .45;
      g.beginPath(); g.moveTo(rx, Y + TILE); g.bezierCurveTo(rx + 1.5, Y + TILE + len * .3, rx - 1.5, Y + TILE + len * .7, rx + (rnd() - .5) * 2, Y + TILE + len); g.stroke(); g.globalAlpha = 1; }
  }
}
function sideEdge(g, T, X, Y, d, rnd) {
  g.fillStyle = T.edge; g.globalAlpha = .55; g.fillRect(d < 0 ? X : X - .6, Y, .6, TILE); g.globalAlpha = 1;
  if (T.style === 'block' || T.style === 'wood') return;
  g.fillStyle = T.rock;
  for (let i = 0; i < 2; i++) { if (rnd() < .5) { const r = .7 + rnd() * 1.1; circle(g, X + d * r * .25, Y + 2 + rnd() * 12, r); } }
}
// Pared agrietada: casi igual a la roca, con grietas finas como pista
function cracks(g, X, Y, rnd, expuesta) {
  // como en Hollow Knight: casi igual a la roca. Una sola grieta finita y sólo en la cara que da al aire;
  // el resto del bloque no se distingue (hay que sospechar y pegarle)
  if (!expuesta || rnd() < .35) return;
  g.save(); g.beginPath(); g.rect(X, Y, TILE, TILE); g.clip();
  g.lineCap = 'round';
  let x = X + 4 + rnd() * 8, y = Y + rnd() * 4;
  g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = .45; g.beginPath(); g.moveTo(x, y);
  for (let i = 0; i < 3; i++) { x += (rnd() - .5) * 5; y += 2.5 + rnd() * 1.5; g.lineTo(x, y); }
  g.stroke();
  g.restore();
}
// Tapa rompible de un piso (X en fila con aire arriba): tablones de madera quemada, no roca. Como las tapas de HK:
// se ve que es otra cosa y que se puede romper (pisándola o rebotando)
function tablones(g, X, Y, rnd, izq, der) {
  g.fillStyle = '#120c0e'; g.fillRect(X, Y, TILE, 9);
  for (let k = 0; k < 2; k++) {
    const y = Y + .6 + k * 4.2;
    g.fillStyle = k ? '#3a2620' : '#4a3226'; g.fillRect(X, y, TILE, 3.6);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(X + 3 + rnd() * 10, y, .6, 3.6);   // junta
    for (let i = 0; i < 2; i++) { g.fillStyle = 'rgba(0,0,0,.4)'; ellipse(g, X + rnd() * 16, y + 1.8, 1.5 + rnd() * 2.5, .8, 0); }   // chamuscado
  }
  g.fillStyle = `rgba(${HUESO_A},.45)`; g.fillRect(X, Y + .6, TILE, .6);
  if (rnd() < .6) { g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = .6; g.beginPath(); const cx = X + 4 + rnd() * 8; g.moveTo(cx, Y + 1); g.lineTo(cx + 1.5, Y + 4); g.lineTo(cx - .5, Y + 8); g.stroke(); }   // rajadura
  g.fillStyle = '#0b0810';
  if (izq) g.fillRect(X, Y, 2, 10);
  if (der) g.fillRect(X + TILE - 2, Y, 2, 10);
  g.fillStyle = '#8a7a68'; g.fillRect(X + 3, Y + 2.2, .8, .8); g.fillRect(X + 12, Y + 6.4, .8, .8);   // clavos
}
// Reja de madera (koshi) sobre una boca: se pisa, se ve el hueco abajo entre los listones
function reja(g, X, Y, izq, der) {
  g.fillStyle = '#2a1c18'; g.fillRect(X, Y, TILE, 2.2);
  g.fillStyle = `rgba(${HUESO_A},.5)`; g.fillRect(X, Y, TILE, .6);
  for (let k = 1; k < TILE; k += 4) { g.fillStyle = '#1e1416'; g.fillRect(X + k, Y + 2.2, 2, 5.5); g.fillStyle = 'rgba(255,200,150,.08)'; g.fillRect(X + k, Y + 2.2, .6, 5.5); }
  g.fillStyle = '#1e1416'; g.fillRect(X, Y + 7.7, TILE, 1.4);
  if (izq) { g.fillStyle = '#0b0810'; g.fillRect(X, Y, 1.6, 9); }
  if (der) { g.fillStyle = '#0b0810'; g.fillRect(X + TILE - 1.6, Y, 1.6, 9); }
  // r6 ítem 9: barrotes con luz y una flecha hacia abajo (se cruza apretando abajo; no es un cajón ni una baranda)
  g.fillStyle = 'rgba(255,215,170,.28)'; for (let k = 2; k < TILE; k += 4) g.fillRect(X + k, Y + 2.2, .7, 5.5);
  g.fillStyle = 'rgba(240,225,190,.75)'; g.beginPath(); g.moveTo(X + 5.5, Y + 3); g.lineTo(X + 10.5, Y + 3); g.lineTo(X + 8, Y + 7.2); g.closePath(); g.fill();
}
// Portón de madera con herrajes (horizontal si está en un piso)
function gate(g, X, Y, horiz) {
  if (drawTileSpr(g, horiz ? 'porton_h' : 'porton_v', X, Y)) return;
  g.fillStyle = '#2a1a10'; g.fillRect(X, Y, TILE, TILE);
  g.fillStyle = '#5a3c22';
  for (let k = 0; k < 4; k++) { if (horiz) g.fillRect(X, Y + 1 + k * 3.8, TILE, 3); else g.fillRect(X + 1 + k * 3.8, Y, 3, TILE); }
  g.fillStyle = '#1a1a22'; if (horiz) { g.fillRect(X + 3, Y, 1.6, TILE); g.fillRect(X + 11.4, Y, 1.6, TILE); } else { g.fillRect(X, Y + 3, TILE, 1.6); g.fillRect(X, Y + 11.4, TILE, 1.6); }
  g.fillStyle = '#8a8070'; for (const [a, b] of [[3.8, 3.8], [12.2, 3.8], [3.8, 12.2], [12.2, 12.2]]) circle(g, X + a, Y + b, .55);
  g.strokeStyle = 'rgba(3,2,8,.8)'; g.lineWidth = .5; g.strokeRect(X + .25, Y + .25, TILE - .5, TILE - .5);
}
function barricade(g, X, Y, isTop, isBottom, rnd) {
  if (drawTileSpr(g, isTop && isBottom ? 'barricada_sola' : isTop ? 'barricada_top' : isBottom ? 'barricada_bottom' : 'barricada_mid', X, Y)) return;
  g.fillStyle = '#0d0907'; g.fillRect(X + 1, Y, 14, TILE);
  for (let k = 0; k < 3; k++) {
    const px = X + 1.2 + k * 4.6, w = 4.2, top = isTop ? Y + 1 + k % 2 * 1.4 : Y;
    const gr = g.createLinearGradient(px, 0, px + w, 0);
    gr.addColorStop(0, '#3e5a2c'); gr.addColorStop(.35, '#8cb062'); gr.addColorStop(1, '#2c4220');
    g.fillStyle = gr;
    g.beginPath();
    if (isTop) { g.moveTo(px, top + 3); g.lineTo(px + w * .5, top - 1); g.lineTo(px + w, top + 3); } else { g.moveTo(px, top); g.lineTo(px + w, top); }
    g.lineTo(px + w, Y + TILE); g.lineTo(px, Y + TILE); g.closePath(); g.fill();
    g.fillStyle = 'rgba(20,30,10,.7)'; g.fillRect(px, Y + 7 + k, w, .6);
  }
  g.fillStyle = '#b89a62';
  for (const ry of [Y + 4, Y + 12]) { g.fillRect(X + .6, ry, 14.8, 1.3); g.fillStyle = 'rgba(80,60,30,.8)'; for (let k = 0; k < 6; k++) g.fillRect(X + 1 + k * 2.5, ry, .4, 1.3); g.fillStyle = '#b89a62'; }
}
/* Agua honda (W): se ve el fondo verdoso; la superficie con un brillo. Sin kappa te arrastra (09-enemies). */
function agua(g, X, Y, sup) { }   // el agua se pinta viva, de a cuerpos enteros (drawAgua, abajo): por tile quedaba una grilla
// columnas de agua de la sala: { x, y0, y1, sup } en tiles (sup: la de arriba es aire, ahí va la superficie)
function columnasAgua(room) {
  if (room._agua) return room._agua;
  const L = [], gr = room.grid;
  for (let x = 0; x < room.nc; x++) for (let y = 0; y < room.nr; y++) {
    if (gr[y][x] !== 'W') continue;
    let y1 = y; while (y1 + 1 < room.nr && gr[y1 + 1][x] === 'W') y1++;
    L.push({ x, y0: y, y1, sup: y > 0 && gr[y - 1][x] !== 'W' && !'#BXG'.includes(gr[y - 1][x]) });
    y = y1;
  }
  return room._agua = L;
}
function drawAgua(g, t) {
  const L = columnasAgua(cur); if (!L.length) return;
  const ola = X => Math.sin(t * 1.9 + X * .13) * .9 + Math.sin(t * 3.3 - X * .06) * .5;
  for (const c of L) {
    const X = c.x * TILE, top = c.y0 * TILE, bot = (c.y1 + 1) * TILE;
    const a = c.sup ? top + 2 + ola(X) : top, b = c.sup ? top + 2 + ola(X + TILE) : top;
    // se oscurece con la profundidad: claro en la superficie, casi opaco en el fondo (tapa lo que se hunde, como la rueda)
    const fondo = Math.max(56, bot - top), gr = g.createLinearGradient(0, top, 0, top + fondo);
    gr.addColorStop(0, 'rgba(64,132,150,.42)'); gr.addColorStop(Math.min(.5, 20 / fondo), 'rgba(26,74,100,.66)'); gr.addColorStop(Math.min(.9, 56 / fondo), 'rgba(8,24,40,.86)'); gr.addColorStop(1, 'rgba(4,12,22,.96)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(X, a); g.lineTo(X + TILE, b); g.lineTo(X + TILE, bot); g.lineTo(X, bot); g.closePath(); g.fill();
    if (!c.sup) continue;
    g.strokeStyle = 'rgba(214,240,232,.7)'; g.lineWidth = .8; g.beginPath(); g.moveTo(X, a); g.lineTo(X + TILE, b); g.stroke();
    const h = hash(c.x, c.y0), k = (t * .35 + h) % 1;   // destellos que corren por la superficie
    g.fillStyle = `rgba(214,240,232,${.35 * Math.sin(k * Math.PI)})`; g.fillRect(X + k * 14, (a + b) / 2 + 2.5, 2.5, .6);
    g.fillStyle = 'rgba(214,240,232,.12)'; g.fillRect(X + ((h * 13 + t * 4) % 14), (a + b) / 2 + 7 + Math.sin(t + h * 9) * 1.5, 4, .5);
  }
}
/* Barrera de tinta (K): tinta negra espesa con vetas; el Paso de sombra la atraviesa. */
function tinta(g, X, Y, rnd, arriba, abajo) {
  g.fillStyle = '#07060b'; g.fillRect(X, Y, TILE, TILE);
  g.fillStyle = 'rgba(80,60,120,.35)';
  for (let i = 0; i < 3; i++) g.fillRect(X + 2 + rnd() * 12, Y + rnd() * 12, 1, 3 + rnd() * 5);
  if (arriba) { g.fillStyle = '#07060b'; for (let i = 0; i < 4; i++) circle(g, X + 2 + i * 4, Y + (rnd() * 2), 2 + rnd() * 1.5); }
  if (abajo) { g.fillStyle = '#07060b'; g.fillRect(X + 4 + rnd() * 6, Y + TILE, 1.5, 2 + rnd() * 4); }
}
/* Argolla (A): anilla de hierro clavada, para el kaginawa. */
function argolla(g, X, Y) {
  g.strokeStyle = '#1a140e'; g.lineWidth = 3; g.beginPath(); g.arc(X + 8, Y + 9, 4.5, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#b89a5a'; g.lineWidth = 1.4; g.beginPath(); g.arc(X + 8, Y + 9, 4.5, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#3a2e22'; g.fillRect(X + 6, Y, 4, 4);
}
/* Corriente de aire (V): trazos claros hacia arriba (con el abanico del tengu se sube). */
function corriente(g, X, Y, rnd) {
  g.strokeStyle = 'rgba(210,235,245,.22)'; g.lineWidth = 1;
  for (let i = 0; i < 2; i++) { const x = X + 3 + rnd() * 10; g.beginPath(); g.moveTo(x, Y + TILE); g.quadraticCurveTo(x + (rnd() - .5) * 6, Y + 8, x, Y); g.stroke(); }
}
function stakes(g, X, Y, rnd, tema, puntas) {
  // en la aldea, estacas de madera quemada con punta de hueso y manchadas de rojo: que no se confundan con el pasto
  const quemadas = tema === 'aldea';
  if (!quemadas && drawTileSpr(g, 'estacas', X, Y)) { if (puntas) for (let k = 0; k < 4; k++) puntas.push(X + 2 + k * 3.8, Y + 5, 0); return; }
  for (let k = 0; k < 4; k++) {
    const bx = X + 2 + k * 3.8, tipY = Y + (quemadas ? 2 : 4) + rnd() * 4, lean = (rnd() - .5) * 3, w = 1.6;
    const gr = g.createLinearGradient(0, tipY, 0, Y + TILE);
    if (quemadas) { gr.addColorStop(0, '#efe6d2'); gr.addColorStop(.14, '#cfc3a6'); gr.addColorStop(.2, '#7a2018'); gr.addColorStop(.42, '#2a1c20'); gr.addColorStop(1, '#0c0810'); }
    else { gr.addColorStop(0, '#e8e2c4'); gr.addColorStop(.18, '#9cbd6a'); gr.addColorStop(1, '#2c4220'); }
    if (puntas) puntas.push(bx, tipY, lean);
    g.fillStyle = gr; g.beginPath(); g.moveTo(bx - w, Y + TILE); g.lineTo(bx + lean, tipY); g.lineTo(bx + w, Y + TILE); g.closePath(); g.fill();
  }
  g.fillStyle = '#1a120c'; g.fillRect(X, Y + TILE - 2, TILE, 2);
}

let artMs = 0;   // cuánto tardó en armarse el arte de la última sala (lo muestra el contador ?fps)
function ensureArt(room) {
  const t0 = performance.now(), habia = room.art && room.art.gen === artGen && room.art.far && room.art.terrain;
  ensureArt0(room);
  if (!habia) { artMs = performance.now() - t0; if (window.__prof) console.log('arte de ' + room.key + ' generado en ' + artMs.toFixed(0) + ' ms (artGen ' + artGen + ', S ' + S.toFixed(2) + ')'); }
}
function ensureArt0(room) {
  if (!room.art || room.art.gen !== artGen) room.art = { gen: artGen };
  const A = room.art, Tn = room.tinte && TINTES[room.tinte], T = Tn ? Object.assign({}, TH[room.theme], Tn) : TH[room.theme];   // tinte y hora por sala
  if (!A.far) {
    const bk = window.__bakeLoad && window.__bakeLoad(room, 'capas', { S, VW, VH, W, H });   // arte horneado (r36s/bake.js): evita generar las capas en el aparato
    if (bk) { A.far = bk.far; A.back = bk.back; A.mid = bk.mid; A.fg = bk.fg; }
    else {
    A.far = makeLayer(0.25, (g, w, h) => drawFar(room, T, g, w, h));
    const B = BIOMA[room.theme];
    A.back = B && B.back && !fondoListo(room.theme, 'mid') ? makeLayer(0.4, (g, w, h) => B.back(room, T, g, w, h)) : null;   // plano intermedio (sólo biomas rediseñados)
    A.mid = makeLayer(0.55, (g, w, h) => drawMid(room, T, g, w, h));
    A.fg = makeLayer(1.3, (g, w, h) => drawFg(room, T, g, w, h));
    }
    const sky = ctx.createLinearGradient(0, 0, 0, cv.height);
    sky.addColorStop(0, T.sky[0]); sky.addColorStop(.55, T.sky[1]); sky.addColorStop(1, T.sky[2]);
    A.sky = sky;
    const fog = ctx.createLinearGradient(0, cv.height * .35, 0, cv.height);
    fog.addColorStop(0, rgba(T.fog, 0)); fog.addColorStop(1, rgba(T.fog, .16));
    A.fog = fog;
    const gd = ctx.createLinearGradient(0, 0, 0, cv.height), G = (Tn && Tn.grade) || GRADE[room.theme] || GRADE[room.theme.split('-')[0]];   // casa-farol → casa
    gd.addColorStop(0, G[0]); gd.addColorStop(.5, 'rgb(128,128,128)'); gd.addColorStop(1, G[1]);
    A.grade = gd;
  }
  if (!A.terrain) A.terrain = (window.__bakeLoad && window.__bakeLoad(room, 'terreno', { S, VW, VH, W, H, broken: (save && save.broken) || [] })) || buildTerrain(room);
}

/* Silueta orgánica (como Hollow Knight): máscara de lo sólido → desenfoque → corte al 50 %.
   Los bordes rectos largos quedan en su lugar (lo que se pisa no cambia); las esquinas salientes se
   redondean y los rincones se rellenan con curva. La piedra tallada (estilo «block») queda recta. */
let _mascaraBuf = null;
function suavizarTerreno(c, room, R, T, at) {
  if (T.style === 'block') return;
  const k = .5, u = TILE * R * k, pad = 2, mw = Math.ceil((COLS + pad * 2) * u), mh = Math.ceil((ROWS + pad * 2) * u);
  const m = mk(mw, mh), mg = m.getContext('2d');
  mg.fillStyle = '#fff';
  const solido = (x, y) => '#XIQ'.includes(at(Math.max(0, Math.min(COLS - 1, x)), Math.max(0, Math.min(ROWS - 1, y))));   // afuera: como el borde
  for (let y = -pad; y < ROWS + pad; y++) for (let x = -pad; x < COLS + pad; x++) if (solido(x, y)) mg.fillRect((x + pad) * u, (y + pad) * u, u + .6, u + .6);
  const b = mk(mw, mh), bg = b.getContext('2d');
  bg.filter = `blur(${(u * .42).toFixed(1)}px)`; bg.drawImage(m, 0, 0); bg.filter = 'none';
  const img = bg.getImageData(0, 0, mw, mh), d = img.data;
  for (let i = 3; i < d.length; i += 4) { const a = d[i] / 255, s = Math.max(0, Math.min(1, (a - .44) / .12)); d[i] = s * s * (3 - 2 * s) * 255; d[i - 1] = d[i - 2] = d[i - 3] = 255; }
  bg.putImageData(img, 0, 0);
  const g = c.getContext('2d');
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true;
  const sx = pad * u, sy = pad * u, sw = COLS * u, sh = ROWS * u;
  g.globalCompositeOperation = 'destination-in'; g.drawImage(b, sx, sy, sw, sh, 0, 0, c.width, c.height);
  // los rincones que la curva agregó: roca detrás de lo ya pintado
  bg.globalCompositeOperation = 'source-in'; bg.fillStyle = T.rock; bg.fillRect(0, 0, mw, mh);
  g.globalCompositeOperation = 'destination-over'; g.drawImage(b, sx, sy, sw, sh, 0, 0, c.width, c.height);
  g.restore();
}
