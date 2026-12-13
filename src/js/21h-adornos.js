/* ---------- Adornos propios de cada zona (agente enemigos, 2026-12-12) ----------
   Suman cosas SOBRE el arte que ya hay (21-backgrounds.js, 21d-biomas.js) sin reemplazarlo, para que cada zona se
   vea distinta al entrar y no sólo cambie el tinte. Tres vías:
     · ADORNOS[tema].far / .mid / .fg  → capas de parallax (se hornean con el resto; pasan por el pixelado)
     · ADORNOS[tema].statics(room, d, h) → decorados fijos que se dibujan en el terreno (STATIC_EXTRA)
     · ADORNOS[tema].vivo(dt, d)       → chispas, burbujas… como partículas (sumadas, sin ctx.filter)
   Todo con referencias japonesas y estilo sumi-e (siluetas, un acento de color). */

// ---------------- piezas sueltas ----------------
function estandarteRoto(g, x, y, r) {   // asta con un estandarte hecho jirones
  g.fillStyle = '#2a1c12'; g.fillRect(x - .6, y - 26, 1.2, 26); circle(g, x, y - 26.6, 1);
  g.fillStyle = '#6a2a3a'; g.fillRect(x + .6, y - 25, 7, 3.6);
  for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x + .6 + k * 1.8, y - 21.4); g.lineTo(x + 2.2 + k * 1.8, y - 21.4); g.lineTo(x + 1.4 + k * 1.8 + (r() - .5) * 2, y - 16 - r() * 5); g.fill(); }
  g.fillStyle = '#d0b070'; g.fillRect(x + 2.4, y - 24.2, 2.2, .8);
}
function picasApiladas(g, x, y, r) {
  for (let i = 0; i < 4; i++) {
    const a = -Math.PI / 2 + (i - 1.5) * .22, l = 22 + r() * 4, bx = x + (i - 1.5) * 2.4, tx = bx + Math.cos(a) * l, ty = y + Math.sin(a) * l;
    g.strokeStyle = '#3a2a1a'; g.lineWidth = .8; g.beginPath(); g.moveTo(bx, y + .5); g.lineTo(tx, ty); g.stroke();
    g.fillStyle = '#c8ccd8'; g.beginPath(); g.moveTo(tx + Math.cos(a) * 4.5, ty + Math.sin(a) * 4.5); g.lineTo(tx - Math.sin(a) * 1.3, ty + Math.cos(a) * 1.3); g.lineTo(tx + Math.sin(a) * 1.3, ty - Math.cos(a) * 1.3); g.fill();
  }
  g.fillStyle = '#4a3020'; g.fillRect(x - 5, y - 6, 10, 1);   // la soga que las ata
}
function antorchaCuerno(g, x, y, t) {   // un cuerno de buey de hierro clavado en un poste, con la llama adentro
  g.fillStyle = '#2a2220'; g.fillRect(x - 1, y - 12, 2, 12); g.fillRect(x - 3, y - 1, 6, 1);
  g.strokeStyle = '#8a8478'; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 4.5, y - 15); g.quadraticCurveTo(x - 2, y - 11.5, x + 1, y - 12); g.quadraticCurveTo(x + 4.5, y - 12.5, x + 5.4, y - 17.5); g.stroke();
  g.strokeStyle = '#4a463e'; g.lineWidth = .6; g.beginPath(); g.moveTo(x - 4.5, y - 15); g.quadraticCurveTo(x - 2, y - 12.2, x + 1, y - 12.6); g.stroke();
  g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, x + 4.4, y - 18.8, 8, '255,150,70', .55);
  g.fillStyle = '#ffb860'; g.beginPath(); g.moveTo(x + 2.6, y - 17); g.quadraticCurveTo(x + 3.6, y - 21, x + 4.8, y - 23.4); g.quadraticCurveTo(x + 6.6, y - 20, x + 6.2, y - 17); g.fill();
  g.fillStyle = '#fff0c0'; ellipse(g, x + 4.5, y - 18.4, .9, 1.8); g.restore();
}
function ofudasColgadas(g, x, y, r) {   // tiras de papel con sellos que cuelgan del techo
  const n = 3 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const bx = x + (i - (n - 1) / 2) * 4.4, len = 9 + r() * 8, ang = (r() - .5) * .14;
    g.save(); g.translate(bx, y); g.rotate(ang);
    g.strokeStyle = '#3a2a1a'; g.lineWidth = .4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 2.4); g.stroke();
    g.fillStyle = '#e8dcc0'; g.fillRect(-1.6, 2.4, 3.2, len);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(.4, 2.4, 1.2, len);
    g.fillStyle = C.shu; g.fillRect(-.45, 4.2, .9, len - 3.6); g.fillRect(-1.1, 5.4 + r() * 2, 2.2, .5);
    g.restore();
  }
}
function shimenawa(g, x, y, largo, r) {   // soga trenzada que cuelga en curva, con shide (papel en zigzag)
  const caida = 5 + largo * .08;
  g.strokeStyle = '#a89868'; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + largo / 2, y + caida * 2, x + largo, y); g.stroke();
  g.strokeStyle = '#6a5a38'; g.lineWidth = .5; g.setLineDash([1.2, 1.2]); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + largo / 2, y + caida * 2, x + largo, y); g.stroke(); g.setLineDash([]);
  for (let k = 1; k <= 3; k++) {
    const u = k / 4, bx = x + largo * u, by = y + 4 * caida * u * (1 - u);
    g.fillStyle = '#f2ead4'; g.beginPath(); g.moveTo(bx - 1.4, by + .8); g.lineTo(bx + 1.4, by + .8); g.lineTo(bx + .6, by + 3.4); g.lineTo(bx + 1.6, by + 5); g.lineTo(bx - .6, by + 7); g.lineTo(bx - .4, by + 4.4); g.fill();
  }
}
function campanaColgada(g, x, y, t) {
  g.strokeStyle = '#3a2a1a'; g.lineWidth = .7; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 5); g.stroke();
  g.fillStyle = '#7a5a2a'; g.beginPath(); g.moveTo(x - 1.4, y + 5); g.lineTo(x + 1.4, y + 5); g.lineTo(x + 3.6, y + 12); g.lineTo(x - 3.6, y + 12); g.fill();
  g.fillStyle = '#a07a3a'; g.fillRect(x - 3.6, y + 11.4, 7.2, .8); g.fillStyle = '#4a3418'; g.fillRect(x - 2.8, y + 8, 5.6, .5);
  g.fillStyle = '#2a1c0c'; circle(g, x, y + 13.2, .9);
}
function sacoCarbon(g, x, y, r) {
  g.fillStyle = '#6a5a40'; g.beginPath(); g.moveTo(x - 4.4, y); g.quadraticCurveTo(x - 5.6, y - 5, x - 3.2, y - 8.4); g.lineTo(x + 3.2, y - 8.4); g.quadraticCurveTo(x + 5.6, y - 5, x + 4.4, y); g.fill();
  g.fillStyle = '#4a3c28'; g.fillRect(x - 3.4, y - 6.6, 6.8, .7);   // la atadura
  for (let i = 0; i < 5; i++) { g.fillStyle = r() < .5 ? '#1a1210' : '#2c1c14'; circle(g, x - 2.6 + r() * 5.2, y - 9 - r() * 1.4, .9 + r() * .7); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,120,50,.6)'; circle(g, x - 1 + r() * 2, y - 9.4, .5); g.restore();
}
function espigaAlta(g, x, y, r) {   // espigas de arroz cargadas: se doblan con el peso
  for (let i = 0; i < 5; i++) {
    const bx = x + (i - 2) * 2.2, al = 11 + r() * 6, dobla = 2.4 + r() * 2.2, tx = bx + dobla, ty = y - al;
    g.strokeStyle = '#7a8a3a'; g.lineWidth = .6; g.beginPath(); g.moveTo(bx, y); g.quadraticCurveTo(bx + .2, y - al * .8, tx, ty); g.stroke();
    g.fillStyle = '#d8b84a'; for (let k = 0; k < 4; k++) ellipse(g, tx + k * .5 + .4, ty + 1 + k * 1.6, .8, 1.2, -.3);
  }
}
function canalito(g, x, y, w) {   // acequia de riego: el agua apenas por debajo del piso, con un reflejo
  g.fillStyle = '#1a2a2a'; g.fillRect(x - w / 2, y - 1.2, w, 2.4);
  g.fillStyle = 'rgba(150,190,200,.7)'; g.fillRect(x - w / 2 + .8, y - .8, w - 1.6, 1.2);
  g.fillStyle = 'rgba(255,240,200,.55)'; g.fillRect(x - w / 2 + 2, y - .7, 3, .4); g.fillRect(x + 1, y - .3, 4, .4);
  g.fillStyle = '#4a3a24'; g.fillRect(x - w / 2 - .8, y - 2.4, 1.6, 3.6); g.fillRect(x + w / 2 - .8, y - 2.4, 1.6, 3.6);   // las tablitas de la compuerta
}
function ramaBambuCaida(g, x, y, r) {   // caña caída con hojas sobre el piso
  g.save(); g.translate(x, y - 1.4); g.rotate(-.08 + r() * .16);
  const l = 14 + r() * 8;
  g.fillStyle = '#4a7a38'; g.fillRect(-l / 2, -1.2, l, 2.4); g.fillStyle = '#b4e078'; g.fillRect(-l / 2, -1.2, l, .6);
  g.fillStyle = '#1c2a14'; for (let k = 1; k < 4; k++) g.fillRect(-l / 2 + k * l / 4, -1.4, .7, 2.8);
  for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#6aa04a' : '#8cc060'; ellipse(g, -l / 2 + r() * l, -1.6 - r() * 1.6, 3.2, .8, (r() - .5) * 1.4); }
  g.restore();
}
function hojarasca(g, x, y, r) {
  for (let k = 0; k < 7; k++) { g.fillStyle = ['#8cc060', '#6aa04a', '#c8b060'][k % 3]; ellipse(g, x - 6 + r() * 12, y - .8 - r() * 1.2, 2.6, .6, (r() - .5) * 1.8); }
}
function vigaHundida(g, x, y, r) {
  g.save(); g.translate(x, y); g.rotate(-.5 + r() * .25);
  g.fillStyle = '#2a2420'; g.fillRect(-1.6, -22, 3.2, 22); g.fillStyle = '#3a322a'; g.fillRect(-1.6, -22, 1, 22);
  g.beginPath(); g.moveTo(-1.6, -22); g.lineTo(-.4, -24.6); g.lineTo(.6, -22.6); g.lineTo(1.6, -25); g.lineTo(1.6, -22); g.fill();   // extremo astillado
  g.strokeStyle = '#3a8a7a'; g.lineWidth = .8; g.beginPath(); g.moveTo(1.6, -6); g.quadraticCurveTo(4, -9, 2.4, -13); g.stroke();   // alga colgada
  g.restore();
}
function siluetaMonje(g, x, y, r) {   // figura negra arrodillada con kasa: sólo el borde rojo
  g.fillStyle = '#0a0406'; g.beginPath(); g.moveTo(x - 5, y); g.quadraticCurveTo(x - 4.4, y - 8, x - 1.6, y - 9.6); g.lineTo(x + 1.6, y - 9.6); g.quadraticCurveTo(x + 4.6, y - 8, x + 5, y); g.fill();
  g.beginPath(); g.moveTo(x - 6, y - 10.6); g.quadraticCurveTo(x, y - 15.8, x + 6, y - 10.6); g.fill();
  g.strokeStyle = 'rgba(200,36,40,.55)'; g.lineWidth = .5; g.beginPath(); g.moveTo(x - 5.6, y - 10.8); g.quadraticCurveTo(x, y - 15.6, x + 5.6, y - 10.8); g.stroke();
  g.beginPath(); g.moveTo(x + 4.6, y - 7); g.quadraticCurveTo(x + 5, y - 2, x + 5, y); g.stroke();
}
function estrellaApagada(g, x, y, rad, a) {   // una estrella que ya no da luz: disco oscuro con su anillo y una tachadura
  g.fillStyle = `rgba(4,3,6,${.9 * a})`; circle(g, x, y, rad);
  g.strokeStyle = `rgba(232,224,208,${.35 * a})`; g.lineWidth = .5; g.beginPath(); g.arc(x, y, rad + 1.6, 0, TAU); g.stroke();
  g.strokeStyle = `rgba(200,40,50,${.4 * a})`; g.lineWidth = .5; g.beginPath(); g.moveTo(x - rad * .8, y - rad * .8); g.lineTo(x + rad * .8, y + rad * .8); g.stroke();
}
function arbolSinRaiz(g, x, y, sc, rot, col, borde) {   // árbol flotando, de cabeza al cielo: el tronco termina en un corte limpio, sin raíces
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
  g.fillStyle = col; g.beginPath(); g.moveTo(-3, 0); g.lineTo(-2.4, -26); g.lineTo(2.4, -26); g.lineTo(3, 0); g.closePath(); g.fill();
  for (const [bx, by, l, a] of [[0, -20, 14, -.9], [0, -15, 12, .8], [0, -25, 10, -.3], [0, -24, 11, .5]]) {
    g.save(); g.translate(bx, by); g.rotate(a); g.fillRect(-1, -l, 2, l); ellipse(g, 0, -l, 5, 2.6, 0); ellipse(g, 1.4, -l * .6, 3.4, 1.6, .5); g.restore();
  }
  g.strokeStyle = borde; g.lineWidth = .5; g.beginPath(); g.moveTo(-3, 0); g.lineTo(3, 0); g.stroke();   // el corte
  g.restore();
}

// ---------------- por zona ----------------
const ADORNOS = {
  // Bosque de bambú: torii chicos perdidos entre las cañas, hojarasca y cañas caídas
  bambu: {
    mid(room, T, g, w, h) {
      const r = seeded(room.seed + 501), base = h * .88;
      for (let i = 0; i < Math.max(2, Math.round(w / 260)); i++) { const x = (i + .3 + r() * .4) * w / Math.max(2, Math.round(w / 260)); torii(g, x, base, .32 + r() * .12, 'rgba(120,36,36,.38)'); }
      haze(g, w, h * .5, h, T.fog, .08);
    },
    statics(room, d, h) { for (const s of h.suelo(40)) d.statics.push({ kind: h.r() < .55 ? 'ramaBambu' : 'hojarasca', x: s.x, y: s.y, seed: h.sem() }); },
  },
  // Arrozales: acequias y espigas pesadas; bandada de garzas en el cielo
  arrozal: {
    far(room, T, g, w, h) {
      const r = seeded(room.seed + 511);
      g.strokeStyle = 'rgba(20,24,30,.55)'; g.lineWidth = .9; g.lineCap = 'round';
      for (let b = 0; b < 2; b++) { const x0 = r() * w * .8, y0 = h * (.1 + r() * .12);
        for (let k = 0; k < 6; k++) { const x = x0 + k * 9 + r() * 4, y = y0 + Math.abs(k - 2.5) * 2.5; g.beginPath(); g.moveTo(x - 3.4, y - 1.4); g.quadraticCurveTo(x - 1.5, y - .2, x, y + 1); g.quadraticCurveTo(x + 1.5, y - .2, x + 3.4, y - 1.4); g.stroke(); } }
    },
    mid(room, T, g, w, h) {
      const r = seeded(room.seed + 512);
      for (let k = 0; k < 3; k++) {   // canales: cintas de agua en fuga entre las terrazas
        const y = h * (.8 + k * .045);
        g.fillStyle = 'rgba(160,200,200,.22)'; g.beginPath(); g.moveTo(-10, y); g.lineTo(w + 10, y); g.lineTo(w + 10, y + 1.6); g.lineTo(-10, y + 2.4); g.fill();
        g.fillStyle = 'rgba(255,244,210,.3)'; for (let i = 0; i < 8; i++) g.fillRect(r() * w, y + .3, 4 + r() * 6, .4);
      }
      for (let i = 0; i < 4; i++) { const x = r() * w; g.fillStyle = T.mid; g.fillRect(x - 1, h * .8 - 5, 2, 9); g.fillRect(x + 5, h * .8 - 5, 2, 9); }   // compuertas de tabla
    },
    statics(room, d, h) { for (const s of h.suelo(46)) { const k = h.r() < .6 ? 'espigaAlta' : 'canalito'; d.statics.push({ kind: k, x: s.x, y: s.y, seed: h.sem() }); } },
  },
  // Muralla: estandartes rotos, picas apiladas, antorchas de cuerno
  castillo: {
    statics(room, d, h) {
      for (const s of h.suelo(52)) {
        const k = ['estandarteRoto', 'picasApiladas', 'antorchaCuerno', 'estandarteRoto', 'antorchaCuerno'][Math.floor(h.r() * 5)];
        d.statics.push({ kind: k, x: s.x, y: s.y, seed: h.sem() });
        if (k === 'antorchaCuerno') d.lights.push({ x: s.x + 4, y: s.y - 18, r: 52, rgb: '255,150,70', flick: 1 });
      }
    },
  },
  // Santuario: ofudas, shimenawa y campanas colgando del techo
  templo: {
    statics(room, d, h) {
      for (const s of h.techo(58)) {
        const k = ['ofudasColgadas', 'shimenawa', 'campanaColgada', 'ofudasColgadas'][Math.floor(h.r() * 4)];
        d.statics.push({ kind: k, x: s.x, y: s.y, seed: h.sem(), largo: 34 + Math.floor(h.r() * 26) });
      }
    },
  },
  // Forja: sacos de carbón y chispas sutiles (partículas sumadas, nada de ctx.filter)
  minas: {
    statics(room, d, h) { for (const s of h.suelo(50)) d.statics.push({ kind: 'sacoCarbon', x: s.x, y: s.y, seed: h.sem() }); },
    vivo(dt, d) {
      if (Math.random() > dt * 5) return;
      const fu = d.statics.filter(q => q.kind === 'yunque' || q.kind === 'carbon' || q.kind === 'sacoCarbon'); if (!fu.length) return;
      const q = fu[Math.floor(Math.random() * fu.length)];
      if (q.x < cam.x - 10 || q.x > cam.x + VW + 10) return;
      particles.push({ x: q.x + (Math.random() - .5) * 6, y: q.y - 5, vx: (Math.random() - .5) * 26, vy: -26 - Math.random() * 34, g: 40, life: .9, max: .9, c: Math.random() < .5 ? '#ffb060' : '#ff7a38', s: .8, a: 1, chispa: 1 });
    },
  },
  // Mil torii: sólo rojo y negro, siluetas, nada de flora
  torii: {
    mid(room, T, g, w, h) {
      const r = seeded(room.seed + 541), base = h * .9;
      for (let k = 0; k < Math.max(2, Math.round(w / 220)); k++) {   // procesión de siluetas que camina entre los torii
        let x = r() * w;
        for (let i = 0; i < 5; i++, x += 7 + r() * 3) { g.fillStyle = '#0a0406'; g.beginPath(); g.moveTo(x - 1.6, base); g.lineTo(x - 1.2, base - 8); g.lineTo(x + 1.2, base - 8); g.lineTo(x + 1.6, base); g.fill(); circle(g, x, base - 9.4, 1.1); g.beginPath(); g.moveTo(x - 3, base - 10); g.quadraticCurveTo(x, base - 13, x + 3, base - 10); g.fill(); }
      }
    },
    statics(room, d, h) {
      d.tufts.length = 0;   // cero flora
      for (const s of h.suelo(130)) d.statics.push({ kind: 'siluetaMonje', x: s.x, y: s.y, seed: h.sem() });
    },
  },
  // Aldea sumergida: vigas hundidas y burbujas
  sumergida: {
    statics(room, d, h) { for (const s of h.suelo(110)) d.statics.push({ kind: 'vigaHundida', x: s.x, y: s.y, seed: h.sem() }); },
    vivo(dt, d) {
      if (Math.random() > dt * 3.5) return;
      const fu = d.statics.filter(q => q.kind === 'alga' || q.kind === 'coral' || q.kind === 'vigaHundida'); if (!fu.length) return;
      const q = fu[Math.floor(Math.random() * fu.length)];
      if (q.x < cam.x - 10 || q.x > cam.x + VW + 10) return;
      particles.push({ x: q.x + (Math.random() - .5) * 5, y: q.y - 8, vx: (Math.random() - .5) * 8, vy: -16 - Math.random() * 14, g: -4, life: 2.6, max: 2.6, c: '#c4f0ec', s: .7 + Math.random() * .6, a: 1 });
    },
  },
  // Del otro lado (abismo): estrellas apagadas y árboles sin raíz flotando
  tinta: {
    far(room, T, g, w, h) {
      const r = seeded(room.seed + 561);
      for (let i = 0; i < 16; i++) estrellaApagada(g, r() * w, r() * h * .7, 1.2 + r() * 1.8, .6 + r() * .4);
    },
    mid(room, T, g, w, h) {
      const r = seeded(room.seed + 562);
      for (let i = 0; i < Math.max(3, Math.round(w / 160)); i++) arbolSinRaiz(g, r() * w, h * (.28 + r() * .4), .8 + r() * .6, (r() - .5) * 1.1 + Math.PI, '#050408', 'rgba(232,224,208,.28)');
    },
  },
};
Object.assign(STATIC_EXTRA, {
  estandarteRoto: (g, q, r) => estandarteRoto(g, q.x, q.y, r), picasApiladas: (g, q, r) => picasApiladas(g, q.x, q.y, r),
  antorchaCuerno: (g, q, r, t) => antorchaCuerno(g, q.x, q.y, t), ofudasColgadas: (g, q, r) => ofudasColgadas(g, q.x, q.y, r),
  shimenawa: (g, q, r) => shimenawa(g, q.x - (q.largo || 40) / 2, q.y, q.largo || 40, r), campanaColgada: (g, q, r, t) => campanaColgada(g, q.x, q.y, t),
  sacoCarbon: (g, q, r) => sacoCarbon(g, q.x, q.y, r), espigaAlta: (g, q, r) => espigaAlta(g, q.x, q.y, r), canalito: (g, q) => canalito(g, q.x, q.y, 14),
  ramaBambu: (g, q, r) => ramaBambuCaida(g, q.x, q.y, r), hojarasca: (g, q, r) => hojarasca(g, q.x, q.y, r),
  vigaHundida: (g, q, r) => vigaHundida(g, q.x, q.y, r), siluetaMonje: (g, q, r) => siluetaMonje(g, q.x, q.y, r),
});
// el kitsunebi del torii era naranja: acá sólo hay rojo y negro
STATIC_LUZ.kitsunebi = [22, '230,50,50'];
STATIC_EXTRA.kitsunebi = (g, q, r, t) => { const { x, y } = q; g.fillStyle = '#1a0a0e'; g.fillRect(x - 1, y - 6, 2, 6); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(230,50,50,.85)'; circle(g, x, y - 8, 1.6); g.restore(); };

// ---------------- enganche: capas, decorados y vida ----------------
(function () {
  const _far = drawFar, _mid = drawMid, _fg = drawFg;
  const capa = (orig, k) => function (room, T, g, w, h) {
    orig(room, T, g, w, h);
    const A = ADORNOS[room.theme];
    if (A && A[k] && room.fondo !== 'cueva') { g.save(); try { A[k](room, T, g, w, h); } finally { g.restore(); } }
  };
  drawFar = capa(_far, 'far'); drawMid = capa(_mid, 'mid'); drawFg = capa(_fg, 'fg');

  const _deco = buildDeco;
  buildDeco = function (room) {
    const d = _deco(room), A = ADORNOS[room.theme];
    if (!A || !A.statics || room.fondo === 'cueva') return d;
    const g = room.grid, r = seeded(room.seed + 4242);
    const at = (x, y) => (x < 0 || x >= COLS || y < 0 || y >= ROWS) ? '#' : g[y][x];
    const libre = (x, y) => !'#BXG'.includes(at(x, y));
    const cerca = (x, y) => { for (const e of room.ents || []) if (Math.abs(e.x - x) <= 1 && Math.abs(e.y - y) <= 1) return true; return false; };
    const ocupado = new Set(d.statics.map(q => Math.round(q.y / 16) + ':' + Math.floor(q.x / 16)));
    const tope = Math.max(2, Math.round(COLS / 16));   // pocos y bien puestos: la sala respira
    const elegir = (cands, sep) => { const out = []; for (const c of cands) if (out.length < tope && r() < .3 && !out.some(o => Math.abs(o.x - c.x) < sep && Math.abs(o.y - c.y) < 24) && !d.statics.some(q => Math.abs(q.x - c.x) < sep * .5 && Math.abs(q.y - c.y) < 24)) out.push(c); return out; };
    const suelo = sep => {   // piso plano con 3 tiles libres encima y sin estacas cerca
      const c = [];
      for (let y = 2; y < ROWS - 1; y++) for (let x = 2; x < COLS - 2; x++)
        if (g[y][x] === '#' && libre(x, y - 1) && libre(x, y - 2) && libre(x, y - 3) && at(x - 1, y) === '#' && at(x + 1, y) === '#' && ![-1, 0, 1].some(k => at(x + k, y - 1) === '^') && !cerca(x, y - 1) && !ocupado.has(y + ':' + x))
          c.push({ x: x * 16 + 3 + r() * 10, y: y * 16 });
      return elegir(c, sep);
    };
    const techo = sep => {   // cielo raso con 3 tiles libres abajo
      const c = [];
      for (let y = 1; y < ROWS - 4; y++) for (let x = 3; x < COLS - 3; x++)
        if (g[y][x] === '#' && libre(x, y + 1) && libre(x, y + 2) && libre(x, y + 3) && libre(x - 1, y + 1) && libre(x + 1, y + 1) && !cerca(x, y + 1))
          c.push({ x: x * 16 + 8, y: (y + 1) * 16 });
      return elegir(c, sep);
    };
    A.statics(room, d, { r, suelo, techo, sem: () => Math.floor(r() * 1000) });
    return d;
  };

  const _upd = updateWorld;
  updateWorld = function (dt) {
    _upd(dt);
    const A = ADORNOS[cur.theme];
    if (A && A.vivo && cur.deco && cur.fondo !== 'cueva') A.vivo(dt, cur.deco);
  };
})();
