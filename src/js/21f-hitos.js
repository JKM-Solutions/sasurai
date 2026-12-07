/* ---------- Hitos de sala: la pieza que hace reconocible cada lugar ----------
   Se ubican en Tiled como rectángulos de clase «hito» en la capa de objetos; el nombre es el tipo
   (torii, lapida, jizo, rueda, campana, pozo, tejas, puesto…). tools/build.mjs los pasa a room.objs.
   Cada tipo dice dónde va:
     capa 'detras'  detrás de la roca, en el plano de juego (rueda, campana, árboles, puestos)
     capa 'encima'  sobre la roca: es arte de los tiles sólidos que cubre (lápidas, la viga del torii, tejas).
                    Con tapa: true, los tiles sólidos dentro del rectángulo no se pintan como roca ni llevan
                    pasto: lo que se ve es exactamente lo que se pisa.
   La parte quieta se pinta una vez dentro del lienzo del terreno (hitosEnTerreno, desde buildTerrain) y la que
   se mueve (rueda que gira, campana que se mece, soga del pozo) cada cuadro (drawHitos, desde render). */

const TINTA = '#0b0914', HUESO = '#d9cfb8', HUESO_A = '217,207,184';
const hitosDe = room => (room.objs || []).filter(o => o.t === 'hito' && HITOS[o.id]);

// celdas sólidas tapadas por un hito (no se pintan como roca)
function tapado(room) {
  if (room._tapado) return room._tapado;
  const s = new Set();
  for (const o of hitosDe(room)) {
    if (!HITOS[o.id].tapa) continue;
    for (let y = Math.floor(o.y / TILE); y < Math.ceil((o.y + o.h) / TILE); y++)
      for (let x = Math.floor(o.x / TILE); x < Math.ceil((o.x + o.w) / TILE); x++)
        if (room.grid[y] && '#X'.includes(room.grid[y][x])) s.add(x + ',' + y);
  }
  for (const I of islasDe(room)) for (const [x, y] of I.cells) s.add(x + ',' + y);   // islas de madera (21g-islas.js)
  return (room._tapado = s);
}

let _hitoBuf = null;
function hitosEnTerreno(g, room) {
  const m = g.getTransform(); _salaHitos = room;
  g.save(); dibujarIslas(g, room); g.restore();   // 21g-islas.js
  for (const o of hitosDe(room)) {
    const H = HITOS[o.id]; if (!H.fijo) continue;
    const r = seeded(room.seed + o.x * 7 + o.y * 13);
    if (H.capa !== 'detras') { g.save(); H.fijo(g, o, r, TH[room.theme]); g.restore(); continue; }
    // detrás de la roca: se pinta aparte (en orden normal) y se pone debajo de lo ya pintado
    const c = g.canvas;
    if (!_hitoBuf || _hitoBuf.width !== c.width || _hitoBuf.height !== c.height) _hitoBuf = mk(c.width, c.height);
    const b = _hitoBuf.getContext('2d');
    b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, c.width, c.height); b.setTransform(m);
    H.fijo(b, o, r, TH[room.theme]);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; g.drawImage(_hitoBuf, 0, 0); g.restore();
  }
}
function drawHitos(g, t, capa) {
  for (const o of hitosDe(cur)) {
    const H = HITOS[o.id];
    if (!H.vivo || (H.capaViva || H.capa) !== capa) continue;
    if (o.x + o.w < cam.x - 40 || o.x > cam.x + VW + 40) continue;
    H.vivo(g, o, t, TH[cur.theme]);
  }
}

/* ---- piezas de dibujo ---- */
function tejado(g, x, y, w, alto, col, vuelo = .18) {   // techo japonés con las puntas levantadas
  g.fillStyle = col; g.beginPath();
  g.moveTo(x - w * vuelo, y + alto); g.quadraticCurveTo(x + w * .1, y + alto * .7, x + w * .2, y);
  g.lineTo(x + w * .8, y); g.quadraticCurveTo(x + w * .9, y + alto * .7, x + w * (1 + vuelo), y + alto);
  g.quadraticCurveTo(x + w / 2, y + alto * .78, x - w * vuelo, y + alto); g.fill();
}
function kanjiTallado(g, x, y, k, tam, a = .5) {
  g.fillStyle = `rgba(${HUESO_A},${a})`; g.font = `700 ${tam}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(k, x, y);
}
function musgo(g, x, y, w, r) { g.fillStyle = 'rgba(70,96,58,.75)'; for (let k = 0; k < w / 2; k++) ellipse(g, x + r() * w, y + r() * 1.4, .8 + r(), .5 + r() * .5); }

const HITOS = {
  /* Torii caído: la viga superior (kasagi) tirada en el suelo, que se usa de plataforma.
     El rectángulo cubre la viga; las patas son «torii-pata». */
  torii: {
    capa: 'encima', tapa: true,
    fijo(g, o, r) {
      const { x, y, w, h } = o, lac = '#3a1512', lacHi = '#5e2418';
      // kasagi: madera laqueada negra arriba, bermellón quemado abajo; puntas curvas hacia arriba
      g.fillStyle = TINTA; g.beginPath();
      g.moveTo(x - 6, y - 3); g.quadraticCurveTo(x + w * .2, y + 2, x + w / 2, y + 2); g.quadraticCurveTo(x + w * .8, y + 2, x + w + 6, y - 3);
      g.lineTo(x + w + 4, y + 4); g.lineTo(x - 4, y + 4); g.closePath(); g.fill();
      g.fillStyle = HUESO; g.globalAlpha = .55; g.fillRect(x - 2, y, w + 4, .7); g.globalAlpha = 1;   // labio claro = lo que se pisa
      g.fillStyle = lac; g.fillRect(x, y + 4, w, h - 6);
      g.fillStyle = lacHi; g.fillRect(x, y + 4, w, 1.4);
      // laca saltada y quemaduras
      g.fillStyle = TINTA; for (let k = 0; k < w / 22; k++) { g.globalAlpha = .5 + r() * .3; ellipse(g, x + r() * w, y + 6 + r() * (h - 9), 3 + r() * 5, .7 + r() * .6); }
      g.globalAlpha = 1;
      // gakuzuka: la tablilla del medio, partida
      g.fillStyle = TINTA; g.fillRect(x + w / 2 - 4, y + h - 3, 8, 3);
      // punta astillada
      g.beginPath(); g.moveTo(x + w, y + 4); g.lineTo(x + w + 3, y + 6); g.lineTo(x + w - 1, y + 8); g.lineTo(x + w + 2, y + h - 2); g.lineTo(x + w, y + h); g.closePath(); g.fill();
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + h - 2, w, 2);
    },
  },
  'torii-pata': {   // un pedazo de pilar del torii
    capa: 'encima', tapa: true,
    fijo(g, o, r) {
      const { x, y, w, h } = o, cx = x + w / 2, a = Math.min(w, 11);
      g.fillStyle = '#3e1611'; g.fillRect(cx - a / 2, y, a, h);
      g.fillStyle = '#6a2618'; g.fillRect(cx - a / 2, y, 1.6, h);
      g.fillStyle = TINTA; g.fillRect(cx - a / 2 - 1, y + h - 4, a + 2, 4);   // pie negro (kamaki)
      g.beginPath(); g.moveTo(cx - a / 2, y); g.lineTo(cx - 1, y - 3); g.lineTo(cx + 1, y + 1); g.lineTo(cx + a / 2, y - 2); g.lineTo(cx + a / 2, y + 2); g.lineTo(cx - a / 2, y + 2); g.fill();
      g.fillStyle = HUESO; g.globalAlpha = .45; g.fillRect(cx - a / 2, y + 1, a, .6); g.globalAlpha = 1;
    },
  },
  /* Torii entero, lejos en el plano de juego (detrás): el que todavía está parado */
  'torii-parado': {
    capa: 'detras',
    fijo(g, o) {
      const { x, y, w, h } = o, col = '#1e0f16';
      g.fillStyle = col;
      g.fillRect(x + w * .16, y + 8, 4, h - 8); g.fillRect(x + w * .84 - 4, y + 8, 4, h - 8);
      g.fillRect(x + w * .08, y + 14, w * .84, 2.5);   // nuki
      g.beginPath(); g.moveTo(x - 3, y + 2); g.quadraticCurveTo(x + w / 2, y + 7, x + w + 3, y + 2); g.lineTo(x + w, y + 8); g.lineTo(x, y + 8); g.closePath(); g.fill();
      g.fillStyle = 'rgba(120,40,30,.5)'; g.fillRect(x + w * .16, y + 8, 1.2, h - 8); g.fillRect(x + w * .84 - 4, y + 8, 1.2, h - 8);
    },
  },
  /* Lápida de piedra (haka): se pisa, así que el borde de arriba es el de la colisión */
  lapida: {
    capa: 'encima', tapa: true,
    fijo(g, o, r) {
      const { x, y, w, h } = o, piedra = '#3a3550', piedraHi = '#5a5474', base = '#24203a';
      g.fillStyle = base; g.fillRect(x, y + h - 5, w, 5);   // basamento
      g.fillStyle = '#2e2a44'; g.fillRect(x + 1, y + h - 8, w - 2, 3);
      const sw = w - 3, sx = x + 1.5;
      g.fillStyle = piedra; g.beginPath(); g.moveTo(sx, y + 2); g.lineTo(sx + sw / 2, y); g.lineTo(sx + sw, y + 2); g.lineTo(sx + sw, y + h - 8); g.lineTo(sx, y + h - 8); g.closePath(); g.fill();
      g.fillStyle = piedraHi; g.fillRect(sx, y + 2, 1.4, h - 10);
      g.fillStyle = `rgba(${HUESO_A},.6)`; g.beginPath(); g.moveTo(sx, y + 2); g.lineTo(sx + sw / 2, y); g.lineTo(sx + sw, y + 2); g.lineTo(sx + sw, y + 2.8); g.lineTo(sx + sw / 2, y + .8); g.lineTo(sx, y + 2.8); g.fill();
      // inscripción vertical
      const ks = ['南', '無', '阿', '弥', '陀', '仏', '之', '墓', '霊'];
      const n = Math.max(1, Math.floor((h - 12) / 5));
      for (let k = 0; k < n; k++) kanjiTallado(g, x + w / 2, y + 6 + k * 5, ks[Math.floor(r() * ks.length)], 4, .28);
      // grieta y musgo
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = .4; g.beginPath(); const cx = sx + 2 + r() * (sw - 4); g.moveTo(cx, y + 2); g.lineTo(cx + 1.5, y + 5); g.lineTo(cx - .5, y + 8); g.stroke();
      musgo(g, sx, y + h - 9, sw, r);
    },
  },
  /* Estelas de madera (sotoba) clavadas detrás de las tumbas */
  sotoba: {
    capa: 'detras',
    fijo(g, o, r) {
      const { x, y, w, h } = o, n = Math.max(2, Math.floor(w / 8));
      for (let k = 0; k < n; k++) {
        const bx = x + (k + .5) * w / n + (r() - .5) * 2, bh = h * (.4 + r() * .3), lean = (r() - .5) * .3;
        g.save(); g.translate(bx, y + h); g.rotate(lean);
        g.fillStyle = '#4a4258'; g.fillRect(-1.4, -bh, 2.8, bh);
        g.beginPath(); g.moveTo(-1.4, -bh); g.lineTo(0, -bh - 2.5); g.lineTo(1.4, -bh); g.fill();
        for (let j = 1; j < 4; j++) g.fillRect(-1.9, -bh + j * 2.2, 3.8, .5);   // muescas de las cinco esferas
        g.fillStyle = `rgba(${HUESO_A},.22)`; for (let j = 0; j < bh / 4 - 2; j++) g.fillRect(-.4, -bh + 10 + j * 3, .8, 1.6);
        g.restore();
      }
    },
  },
  /* Jizō de piedra con babero (el rojo gastado es de los pocos rojos del área) */
  jizo: {
    capa: 'detras',
    fijo(g, o) {
      const { x, y, w, h } = o, cx = x + w / 2, b = y + h;
      g.fillStyle = '#2c2840'; ellipse(g, cx, b - 2, w * .42, 2.4);   // pedestal
      g.fillStyle = '#4a4560'; g.beginPath(); g.moveTo(cx - w * .3, b - 2); g.quadraticCurveTo(cx - w * .34, b - h * .55, cx, b - h * .62); g.quadraticCurveTo(cx + w * .34, b - h * .55, cx + w * .3, b - 2); g.fill();
      g.fillStyle = '#5a5574'; circle(g, cx, b - h * .74, w * .2);   // cabeza
      g.fillStyle = '#7a2a22'; g.beginPath(); g.moveTo(cx - w * .26, b - h * .58); g.lineTo(cx + w * .26, b - h * .58); g.lineTo(cx, b - h * .36); g.closePath(); g.fill();   // babero
      g.fillStyle = `rgba(${HUESO_A},.5)`; g.fillRect(cx - w * .14, b - h * .78, w * .08, .6); g.fillRect(cx + w * .06, b - h * .78, w * .08, .6);   // ojos cerrados
      g.fillStyle = `rgba(${HUESO_A},.35)`; g.fillRect(cx - w * .3, b - h * .5, 1, h * .4);
    },
    vivo(g, o, t) {   // varilla de incienso con humito
      const cx = o.x + o.w / 2 + o.w * .45, b = o.y + o.h - 3;
      g.fillStyle = '#ffb070'; g.fillRect(cx, b - 4, .5, 4); g.globalCompositeOperation = 'lighter'; softGlow(g, cx + .25, b - 4, 3, '255,150,80', .5); g.globalCompositeOperation = 'source-over';
      g.strokeStyle = `rgba(${HUESO_A},.25)`; g.lineWidth = .4; g.beginPath(); g.moveTo(cx + .25, b - 4);
      for (let k = 1; k < 8; k++) g.lineTo(cx + .25 + Math.sin(t * 1.6 + k * .7) * k * .5, b - 4 - k * 2.2);
      g.stroke();
    },
  },
  /* Rueda de agua del molino: gira y chorrea */
  rueda: {
    capa: 'detras',
    fijo(g, o) {   // el eje y su soporte quedan quietos
      const { x, y, w, h } = o, cx = x + w / 2, cy = y + h / 2;
      g.fillStyle = '#1a1424'; g.fillRect(cx - 2, cy, 4, h / 2); g.fillRect(cx - w * .12, y + h - 3, w * .24, 3);
    },
    capaViva: 'detras',
    vivo(g, o, t) {
      const { x, y, w, h } = o, cx = x + w / 2, cy = y + h / 2, R = Math.min(w, h) / 2 - 1, a0 = t * .5;
      g.save(); g.translate(cx, cy);
      g.strokeStyle = '#2a2030'; g.lineWidth = 2.2; g.beginPath(); g.arc(0, 0, R - 2, 0, TAU); g.stroke();
      g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, R * .55, 0, TAU); g.stroke();
      g.strokeStyle = '#1e1826'; g.lineWidth = 1.3;
      for (let k = 0; k < 8; k++) { const a = a0 + k * TAU / 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * (R - 2), Math.sin(a) * (R - 2)); g.stroke(); }
      g.fillStyle = '#2e2434';
      for (let k = 0; k < 16; k++) { const a = a0 + k * TAU / 16; g.save(); g.rotate(a); g.fillRect(R - 4, -1.6, 6, 3.2); g.restore(); }
      g.strokeStyle = `rgba(${HUESO_A},.25)`; g.lineWidth = .5; g.beginPath(); g.arc(0, 0, R - 1, -2.4, -1.2); g.stroke();
      g.fillStyle = TINTA; circle(g, 0, 0, 2.6); g.fillStyle = `rgba(${HUESO_A},.5)`; circle(g, -.6, -.6, .7);
      g.restore();
      // agua que cae de las paletas de la derecha
      g.fillStyle = 'rgba(150,170,210,.35)';
      for (let k = 0; k < 6; k++) { const ph = (t * 1.3 + k / 6) % 1; g.fillRect(cx + R * .7 + (k % 3) * 1.5, cy - R * .3 + ph * R * 1.2, .7, 2 + ph * 2); }
    },
  },
  /* La campana grande del campanario, colgada de su viga; se mece */
  campana: {
    capa: 'detras',
    fijo(g, o) {
      const { x, y, w } = o;
      g.fillStyle = '#1a1424'; g.fillRect(x - 4, y, w + 8, 4);   // viga
      g.fillRect(x - 4, y, 3, 8); g.fillRect(x + w + 1, y, 3, 8);
      tejado(g, x - 8, y - 9, w + 16, 9, '#120e1c', .12);
    },
    capaViva: 'detras',
    vivo(g, o, t) {
      const { x, y, w, h } = o, cx = x + w / 2, ang = Math.sin(t * .8) * .035 + (o.toque || 0) * Math.sin(t * 9) * .2;
      if (o.toque) o.toque = Math.max(0, o.toque - 1 / 60);
      g.save(); g.translate(cx, y + 4); g.rotate(ang);
      const bh = h - 6, bw = w * .8;
      g.fillStyle = '#2b2a2e'; g.fillRect(-1.5, 0, 3, 4);   // ryūzu (la argolla)
      const gr = g.createLinearGradient(-bw / 2, 0, bw / 2, 0); gr.addColorStop(0, '#2a3a36'); gr.addColorStop(.35, '#4e6660'); gr.addColorStop(1, '#1a2422');
      // bonshō: cúpula redonda arriba, cuerpo casi recto y un labio que se abre abajo
      g.fillStyle = gr; g.beginPath(); g.moveTo(-bw * .4, bh * .3); g.quadraticCurveTo(-bw * .42, 3, 0, 3); g.quadraticCurveTo(bw * .42, 3, bw * .4, bh * .3);
      g.lineTo(bw * .42, bh * .86); g.quadraticCurveTo(bw * .44, bh * .95, bw * .5, bh); g.lineTo(-bw * .5, bh); g.quadraticCurveTo(-bw * .44, bh * .95, -bw * .42, bh * .86); g.closePath(); g.fill();
      g.fillStyle = 'rgba(0,0,0,.35)'; for (const f of [.32, .62, .84]) g.fillRect(-bw * .42, bh * f, bw * .84, .7); g.fillRect(-bw * .02, bh * .32, bw * .04, bh * .52);
      g.fillStyle = 'rgba(190,220,200,.3)'; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) circle(g, -bw * .28 + i * 3, 8 + j * 3, .6);   // tetillas (chi)
      g.fillStyle = `rgba(${HUESO_A},.45)`; circle(g, bw * .22, bh * .72, 1.6);   // el punto donde se golpea
      g.restore();
      // el tronco que la golpea, colgado de sogas
      const tx = x + w + 6 + Math.sin(t * .8 + 1) * 1.2;
      g.strokeStyle = '#1a1424'; g.lineWidth = .4; g.beginPath(); g.moveTo(tx, y + 2); g.lineTo(tx, y + h * .65); g.moveTo(tx + 14, y + 2); g.lineTo(tx + 14, y + h * .65); g.stroke();
      g.fillStyle = '#241c22'; g.fillRect(tx - 2, y + h * .65, 18, 3.4);
    },
  },
  /* Pozo de la plaza: techito, polea y soga con el balde; tapa los tiles del brocal */
  pozo: {
    capa: 'encima', tapa: true,
    fijo(g, o, r) {
      const { x, y, w, h } = o, b = y + h;
      // brocal de piedra (los tiles del borde)
      for (const cx of [x, x + w - TILE]) {
        let alto = 0; while (isSolidEn(o, cx + 8, b - alto - TILE / 2)) alto += TILE;   // tantos tiles como tenga el brocal
        alto = alto || TILE;
        g.fillStyle = '#34304a'; g.fillRect(cx + 1, b - alto, TILE - 2, alto);
        g.fillStyle = '#46415e'; for (let k = 0; k < alto / 5.3; k++) g.fillRect(cx + 1, b - alto + k * 5.3, TILE - 2, .6);
        for (let k = 0; k < alto / 5.3; k++) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(cx + 1 + ((k % 2) ? 5 : 10), b - alto + k * 5.3, .6, 5.3); }
        g.fillStyle = `rgba(${HUESO_A},.55)`; g.fillRect(cx + 1, b - alto, TILE - 2, .8);
        musgo(g, cx + 1, b - 4, TILE - 2, r);
      }
      // postes y techito
      g.fillStyle = '#1c1622'; g.fillRect(x + 6, y + 8, 2.4, h - TILE * 2 - 8); g.fillRect(x + w - 8.4, y + 8, 2.4, h - TILE * 2 - 8);
      tejado(g, x - 2, y, w + 4, 10, '#130f1d', .1);
      g.fillStyle = `rgba(${HUESO_A},.2)`; g.fillRect(x + w * .1, y + 1, w * .8, .6);
      g.fillStyle = '#1c1622'; g.fillRect(x + 6, y + 13, w - 12, 2);   // travesaño
      g.fillStyle = '#2a2230'; circle(g, x + w / 2, y + 14, 2.6);   // polea
    },
    capaViva: 'detras',
    vivo(g, o, t) {
      const { x, y, w, h } = o, cx = x + w / 2, lg = h - TILE - 6 + Math.sin(t * .9) * 3;
      g.strokeStyle = '#4a3a2c'; g.lineWidth = .6; g.beginPath(); g.moveTo(cx, y + 16); g.lineTo(cx + Math.sin(t * .7) * .8, y + 16 + lg); g.stroke();
      const bx = cx + Math.sin(t * .7) * .8, by = y + 16 + lg;
      g.fillStyle = '#2a2026'; g.beginPath(); g.moveTo(bx - 3, by); g.lineTo(bx + 3, by); g.lineTo(bx + 2.4, by + 4.5); g.lineTo(bx - 2.4, by + 4.5); g.fill();
      g.fillStyle = `rgba(${HUESO_A},.3)`; g.fillRect(bx - 3, by + 1.2, 6, .5);
    },
  },
  /* Tejas kawara: plataformas que son techos (tejados) */
  tejas: {
    capa: 'encima', tapa: true,
    fijo(g, o, r) {
      const { x, y, w, h } = o;
      g.fillStyle = '#1a1828'; g.fillRect(x, y + 3, w, h - 3);
      // hileras de tejas redondas que caen hacia el alero
      for (let fy = y + 4; fy < y + h - 2; fy += 3.2) {
        g.fillStyle = '#2b2a40'; g.fillRect(x, fy, w, 1.6);
        g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x, fy + 1.6, w, .6);
      }
      g.fillStyle = 'rgba(60,58,88,.35)'; for (let tx = x + 1; tx < x + w; tx += 4) g.fillRect(tx, y + 3, .5, h - 5);
      // cumbrera con su teja de punta (onigawara) en las puntas
      g.fillStyle = TINTA; g.fillRect(x - 2, y, w + 4, 3.4);
      g.fillStyle = `rgba(${HUESO_A},.6)`; g.fillRect(x - 2, y, w + 4, .8);
      for (const ex of [x - 3, x + w + 1]) { g.fillStyle = TINTA; g.fillRect(ex, y - 2, 2.4, 5); }
      // alero de abajo con las puntas de las tejas (tomoe)
      g.fillStyle = '#121020'; g.fillRect(x - 3, y + h - 2.5, w + 6, 2.5);
      g.fillStyle = 'rgba(90,86,120,.6)'; for (let tx = x - 2; tx < x + w + 2; tx += 3) circle(g, tx + 1, y + h - 1.2, .9);
      // tejas sueltas y huecos quemados
      for (let k = 0; k < w / 20; k++) { g.fillStyle = TINTA; g.globalAlpha = .7; ellipse(g, x + 4 + r() * (w - 8), y + 6 + r() * (h - 10), 2 + r() * 2.5, 1 + r()); }
      g.globalAlpha = 1;
    },
  },
  /* Puesto de mercado quemado: toldo rasgado, noren y mostrador */
  puesto: {
    capa: 'detras',
    fijo(g, o, r) {
      const { x, y, w, h } = o, b = y + h;
      g.fillStyle = '#18121e'; g.fillRect(x + 2, y + 6, 2.4, h - 6); g.fillRect(x + w - 4.4, y + 6, 2.4, h - 6);
      g.fillRect(x, b - h * .38, w, 3); g.fillRect(x + 2, b - h * .38 + 3, w - 4, h * .38 - 3);   // mostrador
      g.fillStyle = '#3a2a2a'; g.beginPath(); g.moveTo(x - 4, y + 8); g.lineTo(x + w / 2, y); g.lineTo(x + w + 4, y + 8); g.closePath(); g.fill();   // toldo
      // noren rasgado
      const cols = ['#2c3a5c', '#3a2a40', '#2c3a5c'];
      for (let k = 0; k < 3; k++) {
        const nx = x + 5 + k * (w - 10) / 3, nw = (w - 12) / 3, nh = 7 + r() * 5;
        g.fillStyle = cols[k]; g.beginPath(); g.moveTo(nx, y + 8); g.lineTo(nx + nw, y + 8); g.lineTo(nx + nw, y + 8 + nh * (.6 + r() * .4)); g.lineTo(nx + nw * .5, y + 8 + nh * .7); g.lineTo(nx, y + 8 + nh); g.closePath(); g.fill();
      }
      kanjiTallado(g, x + w / 2, y + 12, ['酒', '米', '魚', '茶', '飴'][Math.floor(r() * 5)], 5, .5);
      // cajas y vasijas sobre el mostrador
      g.fillStyle = '#241a1e'; for (let k = 0; k < 3; k++) { const cx = x + 6 + r() * (w - 14); g.fillRect(cx, b - h * .38 - 4, 5, 4); }
      g.fillStyle = '#2e2430'; ellipse(g, x + w - 9, b - h * .38 - 3, 3, 3);
    },
  },
  /* Caqui (huerto): árbol retorcido con frutos naranjas */
  caqui: {
    capa: 'detras',
    fijo(g, o, r) {
      const { x, y, w, h } = o, cx = x + w / 2, b = y + h;
      g.strokeStyle = '#16101a'; g.lineCap = 'round';
      g.lineWidth = 4; g.beginPath(); g.moveTo(cx, b); g.quadraticCurveTo(cx - 4, b - h * .4, cx + 2, b - h * .6); g.stroke();
      const puntas = [];
      for (let k = 0; k < 6; k++) {
        const d = k % 2 ? 1 : -1, len = w * (.25 + r() * .25), sy = b - h * (.45 + r() * .2);
        g.lineWidth = 2 - k * .2; g.beginPath(); g.moveTo(cx, sy); const ex = cx + d * len, ey = sy - h * (.15 + r() * .25);
        g.quadraticCurveTo(cx + d * len * .4, sy - 4, ex, ey); g.stroke(); puntas.push([ex, ey]);
      }
      for (const [px, py] of puntas) for (let k = 0; k < 3; k++) {
        const fx = px + (r() - .5) * 10, fy = py + r() * 6;
        g.strokeStyle = '#16101a'; g.lineWidth = .4; g.beginPath(); g.moveTo(px, py); g.lineTo(fx, fy); g.stroke();
        g.fillStyle = '#c4622c'; circle(g, fx, fy + 1.6, 1.8); g.fillStyle = 'rgba(255,200,140,.5)'; circle(g, fx - .5, fy + 1.1, .6);
        g.fillStyle = '#1e2a14'; g.fillRect(fx - 1, fy - .2, 2, .7);
      }
      g.fillStyle = '#c4622c'; for (let k = 0; k < 4; k++) circle(g, cx - w * .3 + r() * w * .6, b - 1, 1.5);   // caídos
    },
  },
  /* Barriles de sake apilados (bodegas): tapa los tiles que son barriles */
  barriles: {
    capa: 'encima', tapa: true,
    fijo(g, o, r) {
      const { x, y, w, h } = o;
      for (let by = y; by < y + h; by += TILE) for (let bx = x; bx < x + w; bx += TILE) {
        g.fillStyle = '#3a2a22'; g.fillRect(bx + .5, by, TILE - 1, TILE);
        g.fillStyle = '#4e382a'; g.fillRect(bx + 2, by, 2, TILE);
        g.fillStyle = '#16101a'; g.fillRect(bx + .5, by + 2.5, TILE - 1, 1.2); g.fillRect(bx + .5, by + TILE - 3.7, TILE - 1, 1.2);
        g.fillStyle = '#d9cfb8'; g.globalAlpha = .7; g.fillRect(bx + 4, by + 5, TILE - 8, TILE - 10); g.globalAlpha = 1;   // etiqueta de papel
        g.fillStyle = TINTA; g.globalAlpha = .9; g.font = `700 4.5px ${SERIF}`; g.fillText(['酒', '菊', '正', '宗'][Math.floor(r() * 4)], bx + TILE / 2, by + TILE / 2); g.globalAlpha = 1;
      }
      g.fillStyle = `rgba(${HUESO_A},.5)`; g.fillRect(x, y, w, .7);
    },
  },
  /* Torre de vigía de madera en el plano de juego */
  torre: {
    capa: 'detras',
    fijo(g, o) {
      const { x, y, w, h } = o, col = '#16111e';
      g.strokeStyle = col; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x + 3, y + h); g.lineTo(x + w * .25, y + 12); g.moveTo(x + w - 3, y + h); g.lineTo(x + w * .75, y + 12); g.stroke();
      g.lineWidth = .8; for (let k = 1; k < 5; k++) { const yy = y + 12 + k * (h - 12) / 5, s = (yy - y - 12) / (h - 12); g.beginPath(); g.moveTo(x + 3 + (w * .25 - 3) * (1 - s), yy); g.lineTo(x + w - 3 - (w * .25 - 3) * (1 - s), yy); g.stroke(); }
      g.fillStyle = col; g.fillRect(x + w * .18, y + 8, w * .64, 5);
      tejado(g, x + w * .1, y, w * .8, 8, col, .15);
    },
    capaViva: 'detras',
    vivo(g, o, t) { g.globalCompositeOperation = 'lighter'; softGlow(g, o.x + o.w / 2, o.y + 10, 10, '255,140,70', .3 + Math.sin(t * 7) * .05); g.globalCompositeOperation = 'source-over'; },
  },
  /* Armero: lanzas y naginatas en su soporte */
  armas: {
    capa: 'detras',
    fijo(g, o, r) {
      const { x, y, w, h } = o;
      g.fillStyle = '#1a1420'; g.fillRect(x, y + h * .2, w, 2); g.fillRect(x, y + h - 3, w, 3); g.fillRect(x, y + h * .2, 2, h * .8); g.fillRect(x + w - 2, y + h * .2, 2, h * .8);
      for (let k = 0; k < Math.floor(w / 5); k++) {
        const ax = x + 4 + k * 5, tip = y + r() * 4, falta = r() < .3;
        if (falta) continue;
        g.fillStyle = '#2a2018'; g.fillRect(ax, tip + 6, 1.2, h - 6 - 3);
        g.fillStyle = '#9aa4b4'; g.beginPath(); g.moveTo(ax + .6, tip); g.lineTo(ax + 1.8, tip + 6); g.lineTo(ax - .6, tip + 6); g.fill();
        g.fillStyle = `rgba(${HUESO_A},.6)`; g.fillRect(ax + .3, tip + 1, .4, 4);
      }
    },
  },
  /* Cartel de camino (al salir del exilio): poste con tabla y dirección a la aldea */
  cartel: {
    capa: 'detras',
    fijo(g, o) {
      const { x, y, w, h } = o, cx = x + w / 2;
      g.fillStyle = '#1e1622'; g.fillRect(cx - 1.2, y + 4, 2.4, h - 4);
      g.save(); g.translate(cx, y + 8); g.rotate(-.06);
      g.fillStyle = '#3a2c26'; g.beginPath(); g.moveTo(-10, -4); g.lineTo(10, -4); g.lineTo(14, 0); g.lineTo(10, 4); g.lineTo(-10, 4); g.closePath(); g.fill();
      g.fillStyle = `rgba(${HUESO_A},.25)`; g.fillRect(-10, -4, 20, .6);
      kanjiTallado(g, 1, .3, '村 →', 5, .75);
      g.restore();
      g.fillStyle = '#1e1622'; g.fillRect(cx - 4, y + h - 2, 8, 2);
    },
  },
  /* Puente de madera sobre el río: tapa las tablas (tiles) */
  puente: {
    capa: 'encima', tapa: true,
    fijo(g, o, r) {
      const { x, y, w, h } = o;
      g.fillStyle = '#2c2026'; g.fillRect(x, y, w, Math.min(h, 6));
      for (let k = 0; k < w; k += 4) { g.fillStyle = r() < .15 ? TINTA : '#3a2a2c'; g.fillRect(x + k, y, 3.4, 4); }
      g.fillStyle = `rgba(${HUESO_A},.5)`; g.fillRect(x, y, w, .7);
      g.fillStyle = '#1a1220'; g.fillRect(x, y + 4, w, 2);
      // baranda con postes
      g.fillStyle = '#1e1622';
      for (let k = 0; k <= w; k += 24) g.fillRect(x + k - 1, y - 10, 2, 10);
      g.fillRect(x, y - 9, w, 1.4);
      for (let k = 0; k <= w; k += 24) { g.fillStyle = '#2a2030'; g.fillRect(x + k - 1.6, y - 12, 3.2, 2.4); }
      // pilotes bajo el agua
      if (h > 8) { g.fillStyle = '#16101a'; for (let k = 12; k < w; k += 40) g.fillRect(x + k, y + 6, 3, h - 6); }
    },
  },
  /* Río bajo el puente: franja de agua que corre (detrás de las tablas) */
  rio: {
    capa: 'detras',
    vivo(g, o, t) {
      const { x, y, w, h } = o, x0 = Math.max(x, cam.x - 8), x1 = Math.min(x + w, cam.x + VW + 8);
      const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#1c2140'); gr.addColorStop(1, '#0a0b1a');
      g.fillStyle = gr; g.fillRect(x0, y, x1 - x0, h);
      g.fillStyle = 'rgba(214,96,64,.22)';   // el incendio reflejado
      for (let k = Math.floor(x0 / 18); k * 18 < x1; k++) { const ph = (t * 22 + k * 37) % 18; g.fillRect(k * 18 + ph, y + 4 + (k % 3) * 5, 5 + (k % 4), .7); }
      g.fillStyle = 'rgba(200,210,240,.18)';
      for (let k = Math.floor(x0 / 26); k * 26 < x1; k++) { const ph = (t * 30 + k * 53) % 26; g.fillRect(k * 26 + ph, y + 2 + (k % 2) * 9, 3, .5); }
    },
  },
  /* Soga que cuelga desde la boca del pozo (pozo seco), con el balde abajo */
  soga: {
    capa: 'detras',
    vivo(g, o, t) {
      const { x, y, h } = o, sw = Math.sin(t * .6) * 3;
      g.strokeStyle = '#4a3a2c'; g.lineWidth = .7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + sw * .5, y + h * .5, x + sw, y + h); g.stroke();
      g.fillStyle = '#2a2026'; g.beginPath(); g.moveTo(x + sw - 3.5, y + h); g.lineTo(x + sw + 3.5, y + h); g.lineTo(x + sw + 2.8, y + h + 5); g.lineTo(x + sw - 2.8, y + h + 5); g.fill();
      g.fillStyle = `rgba(${HUESO_A},.3)`; g.fillRect(x + sw - 3.5, y + h + 1.2, 7, .5);
    },
  },
  /* Tablado: piso de madera en altura (altillos, escalones de obra) con sus pies derechos hasta el suelo */
  tablado: {
    capa: 'encima', tapa: true,
    fijo(g, o, r) {
      const { x, y, w, h } = o, suelo = Math.min(H, y + h + 96);
      // pies derechos: bajan hasta el primer sólido debajo (o 6 tiles)
      for (const px of [x + 4, x + w - 7].concat(w > 96 ? [x + w / 2 - 1.5] : [])) {
        let fy = y + h; while (fy < suelo && !isSolidEn(o, px + 1.5, fy)) fy += 2;
        g.fillStyle = '#1e161e'; g.fillRect(px, y + h, 3, fy - y - h); g.fillStyle = 'rgba(255,190,140,.06)'; g.fillRect(px, y + h, .8, fy - y - h);
      }
      g.fillStyle = '#3a2c28'; g.fillRect(x, y, w, h * .55);
      for (let k = 0; k < w; k += 7 + Math.floor(r() * 4)) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + k, y, .5, h * .55); }
      g.fillStyle = '#1e161e'; g.fillRect(x, y + h * .55, w, h * .45);   // viga
      for (let k = 6; k < w; k += 16) { g.fillStyle = '#2a2026'; g.fillRect(x + k, y + h * .55, 3, h * .45); }   // cabezas de las vigas
      g.fillStyle = `rgba(${HUESO_A},.55)`; g.fillRect(x, y, w, .7);
    },
  },
  /* Yagura del portón (aldea-quemada): la columna maciza que cuelga del techo es el cuerpo de la torre;
     abajo, el dintel y dos pies derechos hasta el piso hacen el paso por debajo. Madera chamuscada */
  yagura: {
    capa: 'encima', tapa: true,
    fijo(g, o, r) {
      const { x, y, w, h } = o, fondo = y + h, oscuro = '#140e14', madera = '#2c2024', luz = `rgba(${HUESO_A},.35)`;
      // pies derechos del paso: del dintel al primer sólido de abajo
      for (const px of [x - 5, x + w + 1]) {
        let fy = fondo; while (fy < H && !isSolidEn(o, px + 2, fy)) fy += 2;
        g.fillStyle = oscuro; g.fillRect(px, fondo, 4, fy - fondo);
        g.fillStyle = 'rgba(255,190,140,.08)'; g.fillRect(px, fondo, 1, fy - fondo);
        g.fillStyle = '#0b0810'; g.fillRect(px - 1.5, fy - 3, 7, 3);   // zapata
      }
      // cuerpo: tablas verticales con quemaduras
      g.fillStyle = madera; g.fillRect(x, y, w, h);
      for (let k = x + 2 + r() * 3; k < x + w; k += 4 + r() * 3) { g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(k, y, .6, h); }
      for (let i = 0; i < h / 14; i++) { g.fillStyle = 'rgba(0,0,0,.35)'; ellipse(g, x + r() * w, y + r() * h, 2 + r() * 4, 3 + r() * 7, 0); }
      for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(255,110,50,.22)'; g.fillRect(x + r() * (w - 3), y + h * .3 + r() * h * .6, 1 + r() * 2, .8); }   // brasas en las juntas
      // riostras en cruz entre travesaños
      const pisos = [y + h * .18, y + h * .5, fondo - 40];
      g.strokeStyle = oscuro; g.lineWidth = 1.6;
      for (let i = 0; i < pisos.length - 1; i++) { g.beginPath(); g.moveTo(x + 2, pisos[i] + 3); g.lineTo(x + w - 2, pisos[i + 1] - 1); g.moveTo(x + w - 2, pisos[i] + 3); g.lineTo(x + 2, pisos[i + 1] - 1); g.stroke(); }
      for (const py of pisos) { g.fillStyle = oscuro; g.fillRect(x - 2, py, w + 4, 3.5); g.fillStyle = luz; g.fillRect(x - 2, py, w + 4, .6); }
      // caseta de guardia sobre el paso: aleros, troneras y un farol
      const cy = fondo - 34;
      g.fillStyle = '#231a1e'; g.fillRect(x - 6, cy, w + 12, 22);
      g.fillStyle = 'rgba(0,0,0,.4)'; for (let k = x - 4; k < x + w + 6; k += 5) g.fillRect(k, cy, .6, 22);
      for (const sx of [x + 4, x + w - 10]) { g.fillStyle = '#07050a'; g.fillRect(sx, cy + 7, 6, 3); }   // troneras
      tejado(g, x - 12, cy - 9, w + 24, 10, oscuro, .12);
      tejado(g, x - 7, pisos[0] - 8, w + 14, 8, oscuro, .1);
      // dintel del paso con cabezas de viga
      g.fillStyle = oscuro; g.fillRect(x - 9, fondo - 8, w + 18, 8);
      g.fillStyle = luz; g.fillRect(x - 9, fondo - 8, w + 18, .6);
      for (const bx of [x - 9, x + w + 5]) { g.fillStyle = '#3a2c2c'; g.fillRect(bx, fondo - 7, 4, 6); }
      // costados con luz del fuego (sin contorno: sólo la cara que mira a la plaza)
      g.fillStyle = 'rgba(255,140,80,.12)'; g.fillRect(x, y, 1.2, h);
    },
    capaViva: 'encima',
    vivo(g, o, t) {   // farol colgado bajo el alero de la caseta
      const fx = o.x + o.w / 2, fy = o.y + o.h - 4;
      g.strokeStyle = '#0b0810'; g.lineWidth = .5; g.beginPath(); g.moveTo(fx, o.y + o.h - 8); g.lineTo(fx, fy + 3); g.stroke();
      g.globalCompositeOperation = 'lighter'; softGlow(g, fx, fy + 8, 14, '255,140,70', .28 + Math.sin(t * 6.3) * .05); g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#c86a34'; ellipse(g, fx, fy + 8, 3, 3.6);
      g.fillStyle = '#1a0e08'; g.fillRect(fx - 2, fy + 3.8, 4, .9); g.fillRect(fx - 2, fy + 11.4, 4, .9);
    },
  },
  /* Baranda del mirador, sobre el borde */
  baranda: {
    capa: 'detras',
    fijo(g, o) {
      const { x, y, w, h } = o;
      g.fillStyle = '#3a2c34';
      for (let k = 0; k <= w; k += 12) { g.fillRect(x + k - 1, y, 2, h); g.fillStyle = '#2a1e26'; g.fillRect(x + k - 1.6, y - 1.6, 3.2, 2); g.fillStyle = '#3a2c34'; }
      g.fillRect(x, y + 1, w, 1.8); g.fillRect(x, y + h * .55, w, 1.2);
      g.fillStyle = `rgba(${HUESO_A},.4)`; g.fillRect(x, y + 1, w, .6);
    },
  },
};

// ¿hay sólido en este punto del mundo? (para que los pies derechos lleguen al piso) — usa la sala del hito
let _salaHitos = null;
function isSolidEn(o, x, y) { const r = _salaHitos, tx = Math.floor(x / TILE), ty = Math.floor(y / TILE); return !!(r && r.grid[ty] && '#X'.includes(r.grid[ty][tx])); }

// tocar la campana con un tajo (la hace sonar y mecerse)
function tocarHito(caja) {
  for (const o of hitosDe(cur)) {
    if (o.id !== 'campana' || (o.toque || 0) > 0) continue;   // suena de nuevo recién cuando dejó de mecerse
    if (caja.x < o.x + o.w && caja.x + caja.w > o.x && caja.y < o.y + o.h && caja.y + caja.h > o.y) { o.toque = 2.2; sfx('campana'); shake = Math.max(shake, .15); }
  }
}
