/* ---------- Escenarios de los biomas nuevos (parallax: far = lejos, mid = medio, fg = primer plano) ----------
   Arrozales, Ciudad del castillo, dōjō, Forja (minas), Paso nevado, Aldea sumergida, Del otro lado (tinta) y
   Mil torii. Mismas herramientas que 21-backgrounds.js (ridge, wash, haze, pine, house, tenshu, torii…). */

function garza(g, x, y, sc, col) {   // silueta de garza parada
  g.save(); g.translate(x, y); g.scale(sc, sc); g.fillStyle = col;
  ellipse(g, 0, -6, 3, 1.6, -.3); g.fillRect(-.2, -5, .4, 5); g.fillRect(1, -5, .4, 5);
  g.beginPath(); g.moveTo(2, -7); g.quadraticCurveTo(4, -11, 3, -12.5); g.lineTo(3.6, -12.6); g.quadraticCurveTo(5, -11, 2.8, -6.6); g.fill();
  g.beginPath(); g.moveTo(3.2, -12.4); g.lineTo(6.5, -12); g.lineTo(3.4, -11.8); g.fill(); g.restore();
}
function viga(g, x, y0, y1, ancho, col) { g.fillStyle = col; g.fillRect(x - ancho / 2, y0, ancho, y1 - y0); }
function alga(g, x, base, alto, col, r, t0) {
  g.strokeStyle = col; g.lineWidth = 1.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, base);
  for (let k = 1; k <= 6; k++) g.quadraticCurveTo(x + Math.sin(k + t0) * 4, base - alto * (k - .5) / 6, x + Math.sin(k * 1.3 + t0) * 3, base - alto * k / 6);
  g.stroke();
}

// ================= Arrozales: terrazas espejadas, cerros, garzas, espantapájaros =================
BIOMA.arrozal = {
  far(room, T, g, w, h) {
    const r = seeded(room.seed + 21);
    moon(g, w * .3, h * .16, 8);
    ridge(g, r, w, h, h * .52, 22, 70, wash(g, h * .52 - 30, h * .6, T.far2, T.fog));
    tenshu(g, w * .78, h * .53, .5, T.far2, '255,200,120');   // el castillo, lejos
    ridge(g, r, w, h, h * .62, 14, 50, wash(g, h * .62 - 20, h * .7, T.far, T.fog));
    // terrazas espejadas: franjas con el reflejo del cielo
    for (let k = 0; k < 5; k++) {
      const y = h * (.68 + k * .065);
      g.fillStyle = T.far; g.fillRect(-10, y, w + 20, h * .065);
      g.fillStyle = `rgba(200,214,140,${.07 + k * .02})`; g.fillRect(-10, y + 1.5, w + 20, 1.2);
      for (let i = 0; i < 18; i++) { const x = r() * w; g.fillStyle = 'rgba(160,180,90,.25)'; g.fillRect(x, y - 1.5, .6, 2 + r() * 2); }
    }
    haze(g, w, h * .55, h, T.fog, .14);
  },
  mid(room, T, g, w, h) {
    const r = seeded(room.seed + 22), col = T.mid, base = h * .88;
    g.fillStyle = col; g.fillRect(-10, base, w + 20, h);
    for (let i = 0; i < 3; i++) {   // espantapájaros
      const x = r() * w; g.fillStyle = col; g.fillRect(x - .6, base - 18, 1.2, 18); g.fillRect(x - 7, base - 14, 14, 1.2);
      g.beginPath(); g.moveTo(x - 5, base - 18.5); g.quadraticCurveTo(x, base - 23, x + 5, base - 18.5); g.fill(); circle(g, x, base - 17, 2);
    }
    for (let i = 0; i < 4; i++) garza(g, r() * w, base, .9 + r() * .4, col);
    for (let i = 0; i < 3; i++) house(g, r() * w, base, 22 + r() * 10, 12 + r() * 4, col, r, false);
  },
  fg(room, T, g, w, h) {
    const r = seeded(room.seed + 23);
    for (let i = 0; i < Math.ceil(w / 22); i++) grassClump(g, i * 22 + r() * 10, h + 2, 18 + r() * 14, T.fg, r, 14);   // espigas de arroz
  },
};

// ================= Ciudad del castillo: techos, la torre, faroles colgados =================
BIOMA.ciudad = {
  far(room, T, g, w, h) {
    const r = seeded(room.seed + 31);
    moon(g, w * .82, h * .16, 9);
    tenshu(g, w * .5, h * .62, 1.3, T.far2, '255,190,110');
    ridge(g, r, w, h, h * .7, 6, 24, wash(g, h * .7 - 10, h * .78, T.far, T.fog));
    haze(g, w, h * .45, h * .8, T.fog, .12);
  },
  mid(room, T, g, w, h) {
    const r = seeded(room.seed + 32), col = T.mid, base = h * .86;
    let x = -20;
    while (x < w) {   // techos de la ciudad con ventanas encendidas
      const hw = 30 + r() * 26, hh = 16 + r() * 16;
      house(g, x, base, hw, hh, col, r, false);
      for (let k = 0; k < 3; k++) if (r() < .55) { g.fillStyle = 'rgba(255,180,100,.55)'; g.fillRect(x + 4 + k * hw / 3, base - hh * .45, 3, 3); }
      x += hw + 4 + r() * 10;
    }
    g.fillStyle = col; g.fillRect(-10, base, w + 20, h);
    // cuerdas con faroles de papel entre los techos
    for (let i = 0; i < 2; i++) {
      const y = h * (.42 + i * .1); g.strokeStyle = 'rgba(20,12,18,.8)'; g.lineWidth = .5; g.beginPath(); g.moveTo(-10, y); g.quadraticCurveTo(w / 2, y + 14, w + 10, y); g.stroke();
      for (let k = 1; k < 8; k++) { const fx = k * w / 8, fy = y + Math.sin(k / 8 * Math.PI) * 14 + 4; farolPapel(g, fx, fy, 2.2, r() < .8); }
    }
  },
};

// ================= Dōjō: sala de madera, armeros, caligrafía =================
BIOMA.dojo = {
  far(room, T, g, w, h) {
    g.fillStyle = T.far; g.fillRect(-10, -10, w + 20, h + 20);
    for (let i = 0; i < 9; i++) { const x = (i + .5) * w / 9; viga(g, x, -10, h + 10, 5, T.far2); }
    g.fillStyle = T.far2; for (let k = 0; k < 3; k++) g.fillRect(-10, h * (.15 + k * .03), w + 20, 2);
    // kakejiku: rollos con caligrafía
    for (let i = 0; i < 3; i++) {
      const x = (i + .5) * w / 3; g.fillStyle = '#d8ccb0'; g.fillRect(x - 6, h * .25, 12, 34); g.fillStyle = '#3a2418'; g.fillRect(x - 7, h * .25 - 1, 14, 2); g.fillRect(x - 7, h * .25 + 34, 14, 2);
      g.fillStyle = 'rgba(30,18,12,.85)'; g.font = `700 8px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['道', '武', '心'][i], x, h * .25 + 17);
    }
    haze(g, w, h * .6, h, T.fog, .08);
  },
  mid(room, T, g, w, h) {
    const r = seeded(room.seed + 42), col = T.mid, base = h * .9;
    for (let i = 0; i < 4; i++) {   // armeros con lanzas y bokken
      const x = r() * w; g.fillStyle = col; g.fillRect(x - 10, base - 22, 20, 2); g.fillRect(x - 10, base - 6, 20, 2);
      for (let k = 0; k < 5; k++) { g.fillRect(x - 8 + k * 4, base - 34 - (k % 2) * 4, 1, 32); }
    }
    g.fillStyle = col; g.fillRect(-10, base, w + 20, h);
  },
  fg(room, T, g, w, h) {
    const r = seeded(room.seed + 43);
    for (let i = 0; i < 2; i++) { const x = (i + .2 + r() * .6) * w / 2; viga(g, x, -10, h + 10, 9, T.fg); }
  },
};

// ================= Forja: vigas de mina, vagonetas, venas de mineral, horno lejano =================
BIOMA.minas = {
  far(room, T, g, w, h) {
    const r = seeded(room.seed + 51);
    const fg0 = g.createRadialGradient(w * .5, h * .9, 10, w * .5, h * .9, w * .6);
    fg0.addColorStop(0, 'rgba(255,110,40,.28)'); fg0.addColorStop(1, 'rgba(255,110,40,0)'); g.fillStyle = fg0; g.fillRect(-10, -10, w + 20, h + 20);
    ridge(g, r, w, h, h * .72, 26, 34, wash(g, h * .72 - 30, h * .8, T.far, T.fog));
    for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h * .9; g.strokeStyle = `rgba(255,${120 + r() * 60 | 0},50,${.15 + r() * .2})`; g.lineWidth = .6;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 18, y + 6 + r() * 10); g.lineTo(x + (r() - .5) * 20, y + 14 + r() * 10); g.stroke(); }   // venas
    haze(g, w, h * .5, h, T.fog, .1);
  },
  mid(room, T, g, w, h) {
    const r = seeded(room.seed + 52), col = T.mid, base = h * .88;
    for (let i = 0; i < 5; i++) {   // marcos de entibado
      const x = (i + .3 + r() * .4) * w / 5; viga(g, x - 12, base - 46, base, 3, col); viga(g, x + 12, base - 46, base, 3, col);
      g.fillStyle = col; g.fillRect(x - 15, base - 48, 30, 4);
      if (r() < .6) hangingLantern(g, x, base - 40, .8, true);
    }
    g.fillStyle = col; g.fillRect(-10, base, w + 20, h);
    g.fillStyle = '#3a2a22'; g.fillRect(-10, base - 2, w + 20, 1); g.fillRect(-10, base - 4, w + 20, 1);   // rieles
    for (let i = 0; i < 2; i++) {   // vagonetas
      const x = r() * w; g.fillStyle = col; g.beginPath(); g.moveTo(x - 9, base - 12); g.lineTo(x + 9, base - 12); g.lineTo(x + 7, base - 4); g.lineTo(x - 7, base - 4); g.fill();
      circle(g, x - 5, base - 3, 2); circle(g, x + 5, base - 3, 2); softGlow(g, x, base - 13, 6, '255,140,60', .35);
    }
  },
  fg(room, T, g, w, h) {
    const r = seeded(room.seed + 53);
    for (let i = 0; i < Math.ceil(w / 120); i++) { const x = (i + r()) * w / Math.ceil(w / 120); viga(g, x, -10, h + 10, 10, T.fg); g.fillStyle = T.fg; g.fillRect(x - 30, -2, 60, 9); }
  },
};

// ================= Paso nevado: cumbres, pinos cargados, la cumbre del santuario =================
BIOMA.nieve = {
  far(room, T, g, w, h) {
    const r = seeded(room.seed + 61);
    moon(g, w * .25, h * .14, 11);
    // picos nevados
    for (let i = 0; i < 4; i++) {
      const x = (i + .3 + r() * .4) * w / 4, top = h * (.18 + r() * .15), ancho = w * (.18 + r() * .1);
      g.fillStyle = T.far2; g.beginPath(); g.moveTo(x - ancho, h * .7); g.lineTo(x, top); g.lineTo(x + ancho, h * .7); g.fill();
      g.fillStyle = 'rgba(230,240,255,.55)'; g.beginPath(); g.moveTo(x - ancho * .28, top + (h * .7 - top) * .28); g.lineTo(x, top); g.lineTo(x + ancho * .28, top + (h * .7 - top) * .28);
      g.lineTo(x + ancho * .12, top + (h * .7 - top) * .22); g.lineTo(x, top + (h * .7 - top) * .3); g.lineTo(x - ancho * .1, top + (h * .7 - top) * .2); g.fill();
    }
    ridge(g, r, w, h, h * .7, 16, 40, wash(g, h * .7 - 20, h * .8, T.far, T.fog));
    haze(g, w, h * .5, h, T.fog, .16);
  },
  mid(room, T, g, w, h) {
    const r = seeded(room.seed + 62), col = T.mid, base = h * .86;
    g.fillStyle = col; g.fillRect(-10, base, w + 20, h);
    for (let i = 0; i < 9; i++) {
      const x = r() * w, sc = .8 + r() * .7; pine(g, x, base, sc, col, r);
      g.fillStyle = 'rgba(220,232,250,.5)'; for (let k = 0; k < 3; k++) ellipse(g, x + (r() - .5) * 6 * sc, base - (8 + k * 8) * sc, 5 * sc, 1.2 * sc);   // nieve en las ramas
    }
    g.fillStyle = 'rgba(220,232,250,.35)'; for (let x = -10; x < w; x += 12) ellipse(g, x, base, 9, 2.5);   // ventisqueros
  },
};

// ================= Aldea sumergida: casas ahogadas, algas, rayos de luz desde arriba =================
BIOMA.sumergida = {
  far(room, T, g, w, h) {
    const r = seeded(room.seed + 71);
    for (let i = 0; i < 5; i++) {   // rayos de luz que bajan del agua de arriba
      const x = r() * w, gr = g.createLinearGradient(0, 0, 0, h * .8);
      gr.addColorStop(0, 'rgba(140,230,240,.14)'); gr.addColorStop(1, 'rgba(140,230,240,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x - 6, -5); g.lineTo(x + 6, -5); g.lineTo(x + 30, h * .8); g.lineTo(x + 8, h * .8); g.fill();
    }
    let x = -10;
    while (x < w) { const hw = 26 + r() * 20, hh = 14 + r() * 10; house(g, x, h * .78, hw, hh, T.far, r, true); x += hw + 10 + r() * 24; }   // la aldea de antes
    g.fillStyle = T.far; g.fillRect(-10, h * .78, w + 20, h);
    haze(g, w, h * .3, h, T.fog, .14);
  },
  mid(room, T, g, w, h) {
    const r = seeded(room.seed + 72), col = T.mid, base = h * .9;
    for (let i = 0; i < 14; i++) alga(g, r() * w, base + 4, 20 + r() * 40, col, r, r() * 6);
    torii(g, w * (.3 + r() * .4), base, 1.1, col);
    g.fillStyle = col; g.fillRect(-10, base, w + 20, h);
    for (let i = 0; i < 30; i++) { const x = r() * w, y = r() * h * .85; g.strokeStyle = 'rgba(180,240,250,.25)'; g.lineWidth = .4; g.beginPath(); g.arc(x, y, .8 + r() * 1.5, 0, TAU); g.stroke(); }   // burbujas
  },
};

// ================= Del otro lado: tinta que chorrea, caligrafía flotando, un círculo ensō =================
BIOMA.tinta = {
  far(room, T, g, w, h) {
    const r = seeded(room.seed + 81);
    g.fillStyle = '#e8e0d0'; g.globalAlpha = .07; g.fillRect(-10, -10, w + 20, h + 20); g.globalAlpha = 1;
    g.strokeStyle = 'rgba(10,8,12,.85)'; g.lineWidth = 10; g.lineCap = 'round';   // ensō: el círculo de un trazo
    g.beginPath(); g.arc(w * .62, h * .4, Math.min(w, h) * .22, .3, TAU - .5); g.stroke();
    g.lineWidth = 3; g.strokeStyle = 'rgba(200,40,50,.4)'; g.beginPath(); g.arc(w * .62, h * .4, Math.min(w, h) * .22 + 8, 1, 2.2); g.stroke();
    for (let i = 0; i < 14; i++) {   // chorreados
      const x = r() * w, len = 20 + r() * h * .5; g.fillStyle = 'rgba(5,4,8,.75)'; g.fillRect(x, -5, 1.4 + r() * 2, len); circle(g, x + 1, len - 5, 2 + r() * 1.5);
    }
  },
  mid(room, T, g, w, h) {
    const r = seeded(room.seed + 82);
    g.fillStyle = 'rgba(232,224,208,.16)'; g.font = `700 22px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const kanji = '無夢空影忘名師封';
    for (let i = 0; i < 9; i++) { g.save(); g.translate(r() * w, h * (.15 + r() * .6)); g.rotate((r() - .5) * .6); g.fillText(kanji[Math.floor(r() * kanji.length)], 0, 0); g.restore(); }
    for (let i = 0; i < 6; i++) { const x = r() * w, y = h * (.3 + r() * .5); g.fillStyle = '#060508'; ellipse(g, x, y, 14 + r() * 20, 3 + r() * 3); }   // islas de tinta
  },
};

// ================= Mil torii: filas de torii rojos que se pierden en la niebla =================
BIOMA.torii = {
  far(room, T, g, w, h) {
    const r = seeded(room.seed + 91);
    ridge(g, r, w, h, h * .5, 20, 60, wash(g, h * .5 - 30, h * .6, T.far2, T.fog));
    for (let i = 0; i < 14; i++) torii(g, (i + .5) * w / 14, h * .7, .55, `rgba(160,40,36,${.25 + (i % 3) * .08})`);
    haze(g, w, h * .4, h * .85, T.fog, .2);
  },
  mid(room, T, g, w, h) {
    const r = seeded(room.seed + 92), base = h * .9;
    for (let i = 0; i < 8; i++) torii(g, (i + .5) * w / 8 + (r() - .5) * 8, base, 1.25, '#7a1e1a');
    g.fillStyle = T.mid; g.fillRect(-10, base, w + 20, h);
    for (let i = 0; i < 6; i++) { const x = r() * w; g.fillStyle = T.mid; g.fillRect(x - 2, base - 10, 4, 10); circle(g, x, base - 12, 2.6); g.fillStyle = C.shu; g.fillRect(x - 2.4, base - 9.6, 4.8, 1.4); }   // zorros de piedra
  },
  fg(room, T, g, w, h) {
    const r = seeded(room.seed + 93);
    for (let i = 0; i < Math.ceil(w / 90); i++) { const x = (i + r()) * w / Math.ceil(w / 90); g.fillStyle = 'rgba(40,6,8,.92)'; g.fillRect(x - 5, -10, 10, h + 20); g.fillRect(x - 40, 6, 80, 7); }   // pilares de un torii muy cerca
  },
};

// ================= decorados (props) propios de cada bioma: los dibuja drawStatic (22-terrain.js) =================
const STATIC_LUZ = { andon: [30, '255,190,110'], carbon: [26, '255,120,50'], yukimi: [28, '255,210,150'], alga: [18, '120,230,220'], kitsunebi: [22, '255,170,80'] };
const STATIC_EXTRA = {
  gavilla(g, q, r) { const { x, y } = q; for (let i = 0; i < 3; i++) { const bx = x + (i - 1) * 3; g.fillStyle = '#b8a050'; g.beginPath(); g.moveTo(bx - 2, y); g.lineTo(bx, y - 9 - r() * 3); g.lineTo(bx + 2, y); g.fill(); g.fillStyle = '#6a5a2a'; g.fillRect(bx - 1.6, y - 4, 3.2, .8); } },
  tinaja(g, q) { const { x, y } = q; g.fillStyle = '#4a3a2a'; ellipse(g, x, y - 4, 4.5, 4); g.fillStyle = 'rgba(150,200,210,.6)'; ellipse(g, x, y - 7.6, 3.4, .8); },
  andon(g, q, r, t) { const { x, y } = q; g.fillStyle = '#2a1a12'; g.fillRect(x - .7, y - 6, 1.4, 6); g.fillRect(x - 3.5, y - 1, 7, 1);
    g.fillStyle = '#e8d8b0'; g.fillRect(x - 3, y - 13, 6, 7); g.fillStyle = '#2a1a12'; g.fillRect(x - 3.6, y - 13.6, 7.2, 1); g.fillRect(x - 3.6, y - 6.4, 7.2, .8);
    g.fillStyle = 'rgba(255,190,110,.55)'; g.fillRect(x - 2.4, y - 12.4, 4.8, 5.6); },
  maceta(g, q, r) { const { x, y } = q; g.fillStyle = '#5a3a2a'; g.fillRect(x - 3, y - 4, 6, 4); g.fillStyle = '#3a5a30'; for (let i = 0; i < 4; i++) ellipse(g, x - 2 + i * 1.4, y - 6 - r() * 3, 1.6, 2.6, (i - 1.5) * .4); },
  yunque(g, q) { const { x, y } = q; g.fillStyle = '#2a2a30'; g.fillRect(x - 2, y - 4, 4, 4); g.beginPath(); g.moveTo(x - 6, y - 4); g.lineTo(x + 5, y - 4); g.lineTo(x + 7, y - 6.5); g.lineTo(x - 5, y - 6.5); g.fill(); g.fillStyle = '#4a4a54'; g.fillRect(x - 5, y - 6.8, 10, .6); },
  carbon(g, q, r) { const { x, y } = q; for (let i = 0; i < 6; i++) { g.fillStyle = r() < .5 ? '#2a1a14' : '#3a2018'; circle(g, x - 4 + r() * 8, y - 1 - r() * 2.5, 1.2 + r()); }
    g.fillStyle = 'rgba(255,120,50,.8)'; for (let i = 0; i < 3; i++) circle(g, x - 3 + r() * 6, y - 1.5 - r() * 1.5, .6); },
  pico(g, q) { const { x, y } = q; g.strokeStyle = '#5a3a20'; g.lineWidth = .8; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 3, y - 10); g.stroke();
    g.strokeStyle = '#8a8a98'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 11); g.quadraticCurveTo(x + 3, y - 9, x + 6, y - 9.5); g.stroke(); },
  yukimi(g, q) { const { x, y } = q; g.fillStyle = '#5a5a68'; for (const s of [-1, 1]) g.fillRect(x + s * 3 - .5, y - 5, 1, 5); g.fillRect(x - 2.5, y - 8, 5, 3);
    g.fillStyle = 'rgba(255,210,150,.7)'; g.fillRect(x - 1.6, y - 7.4, 3.2, 1.8); g.fillStyle = '#5a5a68'; g.beginPath(); g.moveTo(x - 7, y - 8); g.quadraticCurveTo(x, y - 12, x + 7, y - 8); g.fill();
    g.fillStyle = '#e8eef8'; g.beginPath(); g.moveTo(x - 6.6, y - 8.6); g.quadraticCurveTo(x, y - 13.4, x + 6.6, y - 8.6); g.quadraticCurveTo(x, y - 10.8, x - 6.6, y - 8.6); g.fill(); },
  pinito(g, q, r) { const { x, y } = q; g.fillStyle = '#2a3a3a'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x - 5 + k, y - k * 3.5); g.lineTo(x, y - 6 - k * 3.5); g.lineTo(x + 5 - k, y - k * 3.5); g.fill(); }
    g.fillStyle = '#e8eef8'; for (let k = 0; k < 3; k++) ellipse(g, x, y - 5 - k * 3.5, 2.4 - k * .5, .7); },
  coral(g, q, r) { const { x, y } = q; g.strokeStyle = '#a05a5a'; g.lineWidth = 1; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x, y); const a = -Math.PI / 2 + (i - 1.5) * .45, l = 5 + r() * 4; g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.lineTo(x + Math.cos(a - .4) * (l + 3), y + Math.sin(a - .4) * (l + 3)); g.stroke(); } },
  alga(g, q, r, t) { alga(g, q.x, q.y, 12 + r() * 8, '#3a8a7a', r, (t || 0) * 2); },
  kitsunebi(g, q, r, t) { const { x, y } = q; g.fillStyle = '#4a4656'; g.fillRect(x - 1, y - 6, 2, 6); g.fillStyle = 'rgba(255,180,90,.85)'; circle(g, x, y - 8 + Math.sin(t || 0), 1.6); },
  charco(g, q, r) { const { x, y } = q; g.fillStyle = '#050407'; ellipse(g, x, y - .4, 7 + r() * 4, 1.3); g.fillStyle = 'rgba(200,40,50,.35)'; ellipse(g, x + 2, y - .6, 2, .4); },
  pincel(g, q) { const { x, y } = q; g.save(); g.translate(x, y); g.rotate(-.5); g.fillStyle = '#6a4a2a'; g.fillRect(-.6, -12, 1.2, 10); g.fillStyle = '#0a090c'; g.beginPath(); g.moveTo(-1.2, -2); g.lineTo(1.2, -2); g.lineTo(0, 2); g.fill(); g.restore(); },
  kitsune(g, q) { const { x, y } = q; g.fillStyle = '#d8d0c0'; g.fillRect(x - 3, y - 1.5, 6, 1.5); ellipse(g, x, y - 5, 2.4, 3.6); circle(g, x + .8, y - 9.4, 2);
    g.beginPath(); g.moveTo(x - .4, y - 10.6); g.lineTo(x - .1, y - 13); g.lineTo(x + .9, y - 11); g.fill(); g.beginPath(); g.moveTo(x + 1.4, y - 11); g.lineTo(x + 2.6, y - 13); g.lineTo(x + 2.6, y - 10.4); g.fill();
    g.fillStyle = C.shu; g.fillRect(x - 2.2, y - 7.6, 4.4, 1.2); },
  toriichico(g, q) { torii(g, q.x, q.y, .5, '#a0281e'); },
};
