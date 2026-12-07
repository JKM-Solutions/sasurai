/* ---------- Aldea quemada: escenario rediseñado por planos ----------
   De atrás hacia adelante (f = factor de parallax):
   far  (0.25) luna velada por humo, la Montaña del maestro con su santuario en la cima (hacia donde
               va la historia), cordillera lejana y el resplandor del incendio en el horizonte.
   back (0.40) cordillera cercana con casas ardiendo chiquitas y columnas de humo iluminadas desde abajo.
   mid  (0.55) la aldea: casas con techos hundidos y brasas, torre de vigía, torii roto, nobori rasgados
               y un árbol muerto con farol. Todo con luz de fuego desde abajo (degradado en la silueta).
   fg   (1.30) siluetas negras cercanas: postes quemados, cerca rota, pasto alto, rama colgante.
   Se dibuja liso; si están los escenarios pixelados (tecla V), makeLayer lo pixela después. */

const BIOMA = {};   // BIOMA[tema] = { far, back, mid, fg }: el que exista reemplaza al dibujo genérico

// Silueta con luz de incendio desde abajo: arriba el color del plano, abajo tibio
function fuegoDesdeAbajo(g, y0, y1, col, tibio) {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, col); gr.addColorStop(.6, col); gr.addColorStop(1, tibio);
  return gr;
}
function humo(g, x, base, alto, ancho, r, a) {
  for (let k = 0; k < 14; k++) {
    const u = k / 13, y = base - u * alto, rx = ancho * (.5 + u * 1.3), ry = ancho * (.4 + u * .7);
    const tib = Math.max(0, 1 - u * 2.2);   // abajo lo ilumina el fuego
    g.fillStyle = `rgba(${90 + tib * 120 | 0},${70 + tib * 40 | 0},${88 - tib * 20 | 0},${a * (1 - u * .7)})`;
    ellipse(g, x + Math.sin(u * 4 + r() * 2) * ancho * .8 + u * ancho * 2.2, y, rx, ry);
  }
}
function casaQuemada(g, x, base, w, h, col, tibio, r, colapso) {
  g.fillStyle = fuegoDesdeAbajo(g, base - h * 1.6, base, col, tibio);
  g.beginPath();
  g.moveTo(x, base); g.lineTo(x, base - h);
  // techo a dos aguas, hundido de un lado si colapsó
  const cumbre = base - h - h * .6, mid = x + w * .5;
  g.lineTo(x - w * .16, base - h); g.lineTo(x + w * .18, cumbre);
  if (colapso) { g.lineTo(mid - w * .05, cumbre + h * .1); g.lineTo(mid + w * .1, base - h * .75); g.lineTo(x + w * .72, cumbre + h * .25); }
  else g.lineTo(x + w * .82, cumbre);
  g.lineTo(x + w * 1.16, base - h); g.lineTo(x + w, base - h); g.lineTo(x + w, base); g.closePath(); g.fill();
  // vigas que asoman
  g.strokeStyle = col; g.lineWidth = .9; g.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const bx = x + w * (.25 + i * .25); g.beginPath(); g.moveTo(bx, cumbre + h * .2); g.lineTo(bx + (r() - .5) * 7, cumbre - h * (.15 + r() * .35)); g.stroke(); }
  // ventana con brasas
  if (r() < .75) {
    const wx = x + w * (.2 + r() * .5), wy = base - h * (.35 + r() * .3);
    softGlow(g, wx + 2, wy + 1.5, 12, '255,110,50', .45);
    g.fillStyle = '#ff8a3c'; g.fillRect(wx, wy, 4, 3); g.fillStyle = '#ffd08a'; g.fillRect(wx + 1, wy + 1.2, 1.6, 1.2);
  }
}
function torreVigia(g, x, base, sc, col, tibio) {
  g.fillStyle = fuegoDesdeAbajo(g, base - 60 * sc, base, col, tibio);
  for (const dx of [-7, 6]) g.fillRect(x + dx * sc, base - 46 * sc, 1.6 * sc, 46 * sc);   // patas
  g.save(); g.strokeStyle = col; g.lineWidth = .8 * sc;
  for (let k = 0; k < 3; k++) { const y = base - (10 + k * 12) * sc; g.beginPath(); g.moveTo(x - 7 * sc, y); g.lineTo(x + 7.6 * sc, y - 10 * sc); g.moveTo(x + 7.6 * sc, y); g.lineTo(x - 7 * sc, y - 10 * sc); g.stroke(); }
  g.restore();
  g.fillRect(x - 10 * sc, base - 50 * sc, 20 * sc, 5 * sc);   // plataforma
  g.beginPath(); g.moveTo(x - 13 * sc, base - 50 * sc); g.lineTo(x, base - 58 * sc); g.lineTo(x + 6 * sc, base - 55 * sc); g.lineTo(x + 3 * sc, base - 52 * sc); g.lineTo(x + 13 * sc, base - 50 * sc); g.closePath(); g.fill();   // techo roto
  softGlow(g, x, base - 47 * sc, 9 * sc, '255,140,70', .3);
}
function toriiRoto(g, cx, base, sc, col, tibio) {
  g.fillStyle = fuegoDesdeAbajo(g, base - 48 * sc, base, col, tibio);
  g.fillRect(cx - 18 * sc, base - 40 * sc, 3.2 * sc, 40 * sc);
  g.fillRect(cx + 14.8 * sc, base - 22 * sc, 3.2 * sc, 22 * sc);   // pilar derecho partido
  g.save(); g.translate(cx - 16 * sc, base - 40 * sc); g.rotate(.22);   // dintel caído en diagonal
  g.beginPath(); g.moveTo(-10 * sc, -2 * sc); g.quadraticCurveTo(20 * sc, -4 * sc, 46 * sc, -2 * sc); g.lineTo(44 * sc, 2.6 * sc); g.quadraticCurveTo(20 * sc, .5 * sc, -9 * sc, 2 * sc); g.closePath(); g.fill();
  g.restore();
}
function nobori(g, x, base, sc, col, r) {
  g.fillStyle = col; g.fillRect(x, base - 44 * sc, 1 * sc, 44 * sc);
  g.fillStyle = '#5a1712';
  g.beginPath(); g.moveTo(x + 1 * sc, base - 42 * sc); g.lineTo(x + 8 * sc, base - 42 * sc);
  for (let k = 0; k <= 6; k++) g.lineTo(x + (8 - (k % 2) * 2.5 - r()) * sc, base - (42 - 16 - k * 2) * sc);   // borde inferior rasgado
  g.lineTo(x + 1 * sc, base - 22 * sc); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,170,120,.18)'; g.fillRect(x + 1 * sc, base - 42 * sc, 7 * sc, 1.2 * sc);
}
function arbolMuerto(g, x, base, sc, col, tibio, r) {
  g.strokeStyle = fuegoDesdeAbajo(g, base - 70 * sc, base, col, tibio); g.lineCap = 'round';
  g.lineWidth = 3.4 * sc; g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x - 5 * sc, base - 30 * sc, x + 3 * sc, base - 52 * sc); g.stroke();
  const ramas = [];
  for (let i = 0; i < 7; i++) {
    const y = base - (28 + r() * 26) * sc, d = i % 2 ? 1 : -1, len = (14 + r() * 14) * sc;
    g.lineWidth = (1.4 - i * .1) * sc; g.beginPath(); g.moveTo(x, y);
    const ex = x + d * len, ey = y - len * (.4 + r() * .4);
    g.quadraticCurveTo(x + d * len * .5, y - len * .1, ex, ey); g.stroke();
    ramas.push([ex, ey, d]);
  }
  // farol colgando de la rama más larga hacia afuera
  const [lx, ly] = ramas.reduce((a, b) => Math.abs(b[0] - x) > Math.abs(a[0] - x) ? b : a);
  g.strokeStyle = col; g.lineWidth = .4; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx, ly + 9 * sc); g.stroke();
  hangingLantern(g, lx, ly + 13 * sc, sc * .8, true);
}

// el plano intermedio bajo tierra (pozo seco, bodegas): pilares de roca, estalactitas y vigas de entibado
function cuevaAldeaBack(room, T, g, w, h, r) {
  const roca = '#120e1a', luz = '#2a1a22';
  for (let i = 0; i < Math.ceil(w / 90); i++) {   // pilares y columnas de roca
    const x = (i + r() * .8) * w / Math.ceil(w / 90), ancho = 14 + r() * 18;
    const gr = g.createLinearGradient(x - ancho, 0, x + ancho, 0); gr.addColorStop(0, roca); gr.addColorStop(.6, luz); gr.addColorStop(1, roca);
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - ancho, h + 4);
    for (let k = 0; k <= 8; k++) { const y = h - k * h / 8; g.lineTo(x - ancho * (.7 + .3 * Math.sin(k * 1.7 + i)) + (r() - .5) * 3, y); }
    for (let k = 8; k >= 0; k--) { const y = h - k * h / 8; g.lineTo(x + ancho * (.7 + .3 * Math.cos(k * 1.3 + i)) + (r() - .5) * 3, y); }
    g.closePath(); g.fill();
    // estratos: vetas casi horizontales, apenas inclinadas por pilar, recortadas a su silueta
    g.save(); g.clip();
    const incl = (r() - .5) * .12;
    for (let y = h * .08 + r() * 6; y < h; y += 5 + r() * 9) {
      const oscura = r() < .6, yy = y + incl * ancho, cv = (r() - .5) * 4;
      g.strokeStyle = oscura ? 'rgba(0,0,0,.38)' : 'rgba(120,80,90,.16)'; g.lineWidth = oscura ? .7 + r() * .8 : .5;
      g.beginPath(); g.moveTo(x - ancho - 2, y - incl * ancho); g.quadraticCurveTo(x, yy + cv - incl * ancho, x + ancho + 2, yy + incl * ancho); g.stroke();
    }
    g.restore();
  }
  g.fillStyle = roca;   // estalactitas
  for (let i = 0; i < w / 14; i++) { const x = r() * w, l = 8 + r() * 26; g.beginPath(); g.moveTo(x - 3 - r() * 3, -2); g.lineTo(x, l); g.lineTo(x + 3 + r() * 3, -2); g.closePath(); g.fill(); }
  const vg = '#2a1c14';   // entibado: postes y vigas de madera
  for (let i = 0; i < Math.ceil(w / 120); i++) {
    const x = (i + .3 + r() * .4) * w / Math.ceil(w / 120), y = h * (.5 + r() * .15);
    g.fillStyle = vg; g.fillRect(x - 16, y, 2.4, h - y); g.fillRect(x + 14, y, 2.4, h - y); g.fillRect(x - 19, y - 2, 38, 3);
    if (r() < .5) { softGlow(g, x, y + 8, 12, '255,150,70', .3); g.fillStyle = '#ffb060'; g.fillRect(x - .6, y + 4, 1.2, 2); }   // un farolito colgado
  }
  haze(g, w, h * .55, h, T.fog, .12);
}

// tintes y horas por sala (propiedad «tinte» del mapa): la misma aldea, otro aire en cada barrio
const TINTES = {
  brasa: { sky: ['#12060c', '#3a1018', '#7a2a1c'], fog: '255,120,60', far: '#2a1218', far2: '#1e0c12', mid: '#140810', grade: ['#5a1a18', '#ffa050'] },   // junto al fuego: cuartel y puente
  rio: { sky: ['#040a18', '#0c1e34', '#1c3448'], fog: '120,170,210', far: '#142236', far2: '#0e1a2c', mid: '#0a1220', grade: ['#1c3c70', '#a0d0e8'] },     // el río y el molino: frío, de luna
  humo: { sky: ['#0c0a12', '#24202c', '#3c3440'], fog: '170,150,150', far: '#26222e', far2: '#1c1924', mid: '#120f18', grade: ['#3c3448', '#d8b8a0'] },    // la calle y el mercado: ceniza
  alba: { sky: ['#0a0c22', '#2a2850', '#7a5a78'], fog: '230,160,150', far: '#2a2648', far2: '#201c3c', mid: '#14122a', grade: ['#3a3a8c', '#ffc0a0'] },    // los techos y el campanario: la primera luz
};

BIOMA.aldea = {
  far(room, T, g, w, h) {
    const r = seeded(room.seed + 11);
    // luna velada por el humo
    moon(g, w * .74, h * .17, 10);
    for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(30,22,40,${.22 + r() * .12})`; ellipse(g, w * .74 + (r() - .5) * 40, h * .2 + (r() - .3) * 14, 18 + r() * 16, 3 + r() * 3); }
    // resplandor del incendio sobre el horizonte
    const fg = g.createLinearGradient(0, h * .45, 0, h * .75);
    fg.addColorStop(0, 'rgba(255,110,60,0)'); fg.addColorStop(.7, 'rgba(255,110,60,.22)'); fg.addColorStop(1, 'rgba(255,140,80,.05)');
    g.fillStyle = fg; g.fillRect(-10, h * .45, w + 20, h * .3);
    // la Montaña del maestro: un pico solo, alto, con el santuario arriba
    const px = w * .38, top = h * .16, base = h * .7;
    const mg = g.createLinearGradient(0, top, 0, base);
    mg.addColorStop(0, '#2a2442'); mg.addColorStop(.5, T.far); mg.addColorStop(1, rgba(T.fog, .25));
    g.fillStyle = mg; g.beginPath(); g.moveTo(px - w * .32, base);
    for (let i = 0; i <= 12; i++) { const u = i / 12, x = px - w * .32 + u * w * .32, y = base - (base - top) * Math.pow(u, 1.6) + (r() - .5) * 4; g.lineTo(x, y); }
    for (let i = 1; i <= 12; i++) { const u = 1 - i / 12, x = px + (1 - u) * w * .28, y = base - (base - top) * Math.pow(u, 1.4) + (r() - .5) * 4; g.lineTo(x, y); }
    g.closePath(); g.fill();
    // nieve / luz de luna en la cara izquierda de la cima
    g.fillStyle = 'rgba(230,220,240,.12)'; g.beginPath(); g.moveTo(px, top); g.lineTo(px - w * .05, top + h * .1); g.lineTo(px - w * .015, top + h * .07); g.lineTo(px, top + h * .09); g.closePath(); g.fill();
    // santuario en la cima: pagoda chica + luz
    softGlow(g, px, top - 3, 14, '255,210,150', .35);
    g.fillStyle = '#120e20';
    g.fillRect(px - 1.6, top - 7, 3.2, 6);
    for (let k = 0; k < 3; k++) { const y = top - 3 - k * 3.2, a = 5 - k * 1.2; g.beginPath(); g.moveTo(px - a, y); g.lineTo(px, y - 2); g.lineTo(px + a, y); g.closePath(); g.fill(); }
    g.fillStyle = '#ffd08a'; g.fillRect(px - .5, top - 5, 1, 1.2);
    // cordillera lejana delante del pico
    ridge(g, r, w, h, h * .66, 20, 46, wash(g, h * .66 - 32, h * .66 + 40, T.far2, T.fog));
    haze(g, w, h * .4, h * .8, T.fog, .16);
  },
  back(room, T, g, w, h) {
    const r = seeded(room.seed + 12);
    if (room.fondo === 'cueva') return cuevaAldeaBack(room, T, g, w, h, r);   // bajo tierra: roca y vigas, no el pueblo
    // columnas de humo grueso, iluminadas por el fuego desde abajo
    for (let i = 0; i < 4; i++) humo(g, (i + .2 + r() * .6) * w / 4, h * .74, h * (.45 + r() * .2), 6 + r() * 4, r, .16);
    // cordillera cercana con casitas ardiendo
    const base = h * .76;
    ridge(g, r, w, h, base, 12, 30, fuegoDesdeAbajo(g, base - 20, h, '#120f22', '#3a1a22'));
    for (let i = 0; i < Math.ceil(w / 70); i++) {
      const x = (i + r()) * w / Math.ceil(w / 70), y = base - 4 - r() * 6;
      g.fillStyle = '#0d0b19'; g.fillRect(x, y - 5, 8, 5); g.beginPath(); g.moveTo(x - 1.5, y - 5); g.lineTo(x + 4, y - 8.5); g.lineTo(x + 9.5, y - 5); g.closePath(); g.fill();
      if (r() < .6) { softGlow(g, x + 4, y - 3, 10, '255,110,50', .4); g.fillStyle = '#ff8a3c'; g.fillRect(x + 3, y - 3, 2, 1.5); }
    }
    haze(g, w, h * .7, h, T.fog, .14);
  },
  mid(room, T, g, w, h) {
    const r = seeded(room.seed + 13), col = T.mid, tibio = '#3a1520', base = h * .86;
    const piezas = ['casa', 'casa', 'torre', 'casa', 'arbol', 'torii', 'casa', 'nobori', 'casa'];
    let x = -20, i = Math.floor(r() * piezas.length);
    while (x < w + 20) {
      const p = piezas[i++ % piezas.length];
      if (p === 'casa') { const hw = 26 + r() * 22, hh = 14 + r() * 10; casaQuemada(g, x, base, hw, hh, col, tibio, r, r() < .45); x += hw + 10 + r() * 26; }
      else if (p === 'torre') { torreVigia(g, x + 14, base, .9 + r() * .2, col, tibio); x += 40 + r() * 20; }
      else if (p === 'torii') { toriiRoto(g, x + 26, base, .75, col, tibio); x += 64 + r() * 20; }
      else if (p === 'nobori') { for (let k = 0; k < 3; k++) nobori(g, x + k * 9, base, .7 + r() * .2, col, r); x += 40 + r() * 16; }
      else { arbolMuerto(g, x + 20, base, .9 + r() * .2, col, tibio, r); x += 50 + r() * 20; }
    }
    g.fillStyle = fuegoDesdeAbajo(g, base, h, col, '#1c0b12'); g.fillRect(-10, base, w + 20, h - base + 10);
    // escombros sobre el suelo
    g.fillStyle = col; for (let k = 0; k < w / 12; k++) { const ex = r() * w; g.fillRect(ex, base - 1 - r() * 2, 2 + r() * 4, 3); }
  },
  fg(room, T, g, w, h) {
    const r = seeded(room.seed + 14), col = T.fg;
    if (room.fondo === 'cueva') {   // bajo tierra: piedras y puntales en primer plano, sin pasto ni cercas
      g.fillStyle = col;
      for (let i = 0; i < Math.ceil(w / 60); i++) { const x = (i + r()) * w / Math.ceil(w / 60); ellipse(g, x, h + 2, 8 + r() * 10, 5 + r() * 5); if (r() < .3) { const ph = 8 + r() * 6; g.fillRect(x + 10, h - ph, 4, ph + 4); g.fillRect(x + 8, h - ph - 1.5, 8, 2); } }   // puntal cortado: no tapa el piso de juego
      return;
    }
    g.globalAlpha = .95;
    const n = Math.ceil(w / 55);
    for (let i = 0; i < n; i++) {
      const x = (i + r()) * w / n, q = r();
      grassClump(g, x, h + 2, 16 + r() * 14, col, r, 12);
      g.fillStyle = col;
      if (q < .28) {   // poste quemado con la punta astillada
        const ph = 9 + r() * 8, lean = (r() - .5) * .16;
        g.save(); g.translate(x + 12, h + 2); g.rotate(lean);
        g.beginPath(); g.moveTo(-2.4, 0); g.lineTo(-2.4, -ph); g.lineTo(-.6, -ph - 4); g.lineTo(.4, -ph + 1); g.lineTo(2.4, -ph - 2.5); g.lineTo(2.4, 0); g.closePath(); g.fill();
        g.restore();
      } else if (q < .45) {   // cerca rota
        for (let k = 0; k < 4; k++) g.fillRect(x + k * 6, h - 10 - r() * 6, 1.6, 16);
        g.save(); g.translate(x, h - 6); g.rotate(-.12 + r() * .1); g.fillRect(0, 0, 22, 1.4); g.restore();
      } else if (q < .6) {   // rama colgante desde arriba
        g.strokeStyle = col; g.lineWidth = 1.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, -4); g.quadraticCurveTo(x + 8, 8, x + 4, 18 + r() * 10); g.stroke();
        g.lineWidth = .8; for (let k = 0; k < 3; k++) { const y = 4 + k * 5; g.beginPath(); g.moveTo(x + 4 + k, y); g.lineTo(x + 10 + r() * 6, y - 3 + r() * 6); g.stroke(); }
      }
    }
    g.globalAlpha = 1;
  },
};
