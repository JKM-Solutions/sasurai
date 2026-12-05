/* ---------- Interiores (tema «casa»): lugares seguros donde viven los personajes ----------
   Salas aparte, fuera del recorrido: se entra por una puerta (objeto «puerta» en Tiled, 41-personajes.js)
   y no tienen enemigos. Propiedad de sala «estilo» para variar el decorado:
     farol  — taller de faroles de papel (O-Tsuya)
     bodega — barriles de sake y estantes (Gonbei)
     tienda — estantes de mercancía, rollos y amuletos colgados (Kōsuke)
     (otro) — habitación con tokonoma y pergamino colgado
   Planos: far = pared del fondo (madera, vigas, shōji con luna) · back = lo del estilo ·
           mid = columnas · fg = viga y noren en primer plano. */
TH.casa = { sky: ['#0b0706', '#1a110c', '#24170f'], fog: '240,190,130', far: '#21150e', far2: '#180f0a', mid: '#120b07', fg: '#050302',
  rock: '#24170f', rockHi: '#3a2618', edge: '#6a4a30', top: '#5a4028', topHi: '#8a6a40', style: 'wood', dark: .14, rays: null,
  amb: { kind: 'spore', c: ['#f0c890', '#d8a060', '#fff0d0'], vx: 2, vy: -3, rate: .18, from: 'any' } };

function farolPapel(g, x, y, r, enc, kanji) {   // farol redondo de papel (chōchin)
  if (enc) softGlow(g, x, y, r * 4, '255,170,90', .35);
  g.fillStyle = enc ? '#e8a050' : '#6a4a34'; ellipse(g, x, y, r, r * 1.25);
  g.strokeStyle = enc ? 'rgba(120,50,20,.45)' : 'rgba(0,0,0,.35)'; g.lineWidth = .3;
  for (let k = -2; k <= 2; k++) { g.beginPath(); g.ellipse(x, y + k * r * .42, r * Math.cos(k * .42), r * .12, 0, 0, TAU); g.stroke(); }
  g.fillStyle = '#1a0e08'; g.fillRect(x - r * .6, y - r * 1.35, r * 1.2, r * .3); g.fillRect(x - r * .6, y + r * 1.08, r * 1.2, r * .3);
  if (enc && kanji) { g.fillStyle = 'rgba(60,15,8,.8)'; g.font = `700 ${r * .9}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(kanji, x, y + .2); }
}
function barril(g, x, base, r, rnd) {   // taru de sake
  const h = r * 2.1;
  g.fillStyle = '#5a3a20'; g.fillRect(x - r, base - h, r * 2, h);
  g.fillStyle = '#7a5230'; g.fillRect(x - r * .5, base - h, r * .7, h);
  g.fillStyle = '#d8c8a0'; g.fillRect(x - r, base - h * .72, r * 2, h * .42);   // etiqueta de paja
  g.fillStyle = '#2a1a10'; g.fillRect(x - r, base - h * .86, r * 2, .5); g.fillRect(x - r, base - h * .18, r * 2, .5);
  g.fillStyle = 'rgba(140,30,20,.85)'; g.font = `700 ${r * .9}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(rnd() < .5 ? '酒' : '福', x, base - h * .51);
  g.fillStyle = '#3a2414'; ellipse(g, x, base - h, r, r * .25);
}

BIOMA.casa = {
  far(room, T, g, w, h) {
    const r = seeded(room.seed + 11);
    g.fillStyle = '#1d130d'; g.fillRect(-10, -10, w + 20, h + 20);
    for (let x = 0; x < w; x += 9 + r() * 4) { g.fillStyle = r() < .5 ? 'rgba(0,0,0,.18)' : 'rgba(120,80,50,.07)'; g.fillRect(x, 0, .6, h); }   // tablas
    // shōji con luna detrás
    const nv = Math.max(1, Math.round(w / 140));
    for (let i = 0; i < nv; i++) {
      const sx = (i + .5) * w / nv - 22, sy = h * .2, sw = 44, sh = h * .34;
      softGlow(g, sx + sw / 2, sy + sh / 2, sw, '150,170,220', .25);
      g.fillStyle = '#4a5878'; g.fillRect(sx, sy, sw, sh);
      g.fillStyle = 'rgba(200,210,235,.5)'; g.fillRect(sx + 2, sy + 2, sw - 4, sh - 4);
      g.fillStyle = '#20150e';
      for (let k = 1; k < 4; k++) g.fillRect(sx + k * sw / 4 - .4, sy, .8, sh);
      for (let k = 1; k < 5; k++) g.fillRect(sx, sy + k * sh / 5 - .4, sw, .8);
      g.fillStyle = 'rgba(30,25,40,.35)'; g.beginPath(); g.moveTo(sx + 4, sy + sh); g.quadraticCurveTo(sx + 14, sy + sh * .4, sx + 26, sy + sh * .55); g.lineTo(sx + 24, sy + sh); g.fill();   // sombra de rama
    }
    g.fillStyle = '#120a06'; g.fillRect(-10, h * .14, w + 20, 3); g.fillRect(-10, h * .58, w + 20, 2.2);   // vigas (nageshi)
    haze(g, w, h * .6, h, '240,170,100', .12);
  },
  back(room, T, g, w, h) {
    const r = seeded(room.seed + 12), est = room.estilo, piso = h - 16;
    if (est === 'farol') {
      // estantes con armazones de farol y faroles colgados de la viga, algunos encendidos
      for (let x = 20; x < w - 20; x += 46 + r() * 20) {
        g.fillStyle = '#2a1a10'; g.fillRect(x, piso - 38, 34, 2); g.fillRect(x, piso - 20, 34, 2); g.fillRect(x, piso - 40, 1.5, 40); g.fillRect(x + 32.5, piso - 40, 1.5, 40);
        for (let k = 0; k < 3; k++) farolPapel(g, x + 7 + k * 10, piso - 25, 3.2, false);
        g.strokeStyle = '#3a2616'; g.lineWidth = .5; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x + 7 + k * 10, piso - 7, 3, 4, 0, 0, TAU); g.stroke(); }
      }
      for (let x = 14; x < w; x += 22 + r() * 18) {
        const y = h * .16 + 8 + r() * 14;
        g.strokeStyle = '#120a06'; g.lineWidth = .4; g.beginPath(); g.moveTo(x, h * .16); g.lineTo(x, y - 5); g.stroke();
        farolPapel(g, x, y, 4 + r() * 2, r() < .6, r() < .5 ? '燈' : '火');
      }
    } else if (est === 'bodega') {
      for (let x = 16; x < w - 10; x += 26 + r() * 14) {
        barril(g, x, piso, 8, r);
        if (r() < .6) barril(g, x + 4, piso - 17, 7, r);
      }
      g.fillStyle = '#2a1a10'; g.fillRect(-5, h * .3, w + 10, 1.6);
      for (let x = 6; x < w; x += 5 + r() * 6) { g.fillStyle = r() < .5 ? '#2c4a3a' : '#5a3a20'; g.fillRect(x, h * .3 - 7, 2.4, 7); g.fillRect(x + .6, h * .3 - 9, 1.2, 2); }   // botellas
    } else if (est === 'tienda') {
      // estantes con mercancía: vasijas, rollos de mapa, cajas; cordel con amuletos; cartel 萬屋
      for (let x = 14; x < w - 30; x += 58 + r() * 16) {
        g.fillStyle = '#2a1a10'; for (const yy of [piso - 44, piso - 26]) g.fillRect(x, yy, 40, 2);
        g.fillRect(x, piso - 46, 1.5, 46); g.fillRect(x + 38.5, piso - 46, 1.5, 46);
        for (let k = 0; k < 4; k++) {
          const ix = x + 5 + k * 9.5, tipo = Math.floor(r() * 3);
          for (const yy of [piso - 44, piso - 26]) {
            if (tipo === 0) { g.fillStyle = r() < .5 ? '#4a2e1e' : '#3a4a5a'; ellipse(g, ix, yy - 3.4, 3, 3.4); }
            else if (tipo === 1) { g.fillStyle = '#d8ccb0'; g.fillRect(ix - 3.5, yy - 3, 7, 3); g.fillStyle = C.shu; g.fillRect(ix - .4, yy - 3, .8, 3); }
            else { g.fillStyle = '#5a3a20'; g.fillRect(ix - 3, yy - 5, 6, 5); g.fillStyle = '#2a180c'; g.fillRect(ix - 3, yy - 3, 6, .4); }
          }
        }
      }
      g.strokeStyle = '#3a2616'; g.lineWidth = .4; g.beginPath(); g.moveTo(0, h * .2 + 6);
      for (let x = 0; x <= w; x += 20) g.quadraticCurveTo(x + 10, h * .2 + 10, x + 20, h * .2 + 6);
      g.stroke();
      for (let x = 8; x < w; x += 13 + r() * 6) {   // omamori colgados
        const yy = h * .2 + 8; g.fillStyle = [C.shu, '#2c5a5a', '#c8a050', '#5a3a6a'][Math.floor(r() * 4)];
        g.fillRect(x - 1.6, yy, 3.2, 4.6); g.fillStyle = 'rgba(239,230,210,.6)'; g.fillRect(x - .9, yy + 1, 1.8, .4);
      }
      const cx = w * .72;   // cartel de la tienda
      g.fillStyle = '#1c120a'; g.fillRect(cx - 15, h * .24, 30, 13); g.fillStyle = '#c8a050'; g.font = `700 8px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('萬屋', cx, h * .24 + 7);
    } else {
      const tx = w * .5 - 30;   // tokonoma con pergamino y florero
      g.fillStyle = '#160d08'; g.fillRect(tx, h * .2, 60, piso - h * .2);
      g.fillStyle = '#e8dcc0'; g.fillRect(tx + 22, h * .24, 16, 44); g.fillStyle = '#1a1210'; g.font = `700 9px ${SERIF}`; g.textAlign = 'center'; g.fillText('心', tx + 30, h * .24 + 18);
      g.fillStyle = '#3a4a5a'; ellipse(g, tx + 46, piso - 5, 4, 5); g.strokeStyle = '#6a8a4a'; g.lineWidth = .6; g.beginPath(); g.moveTo(tx + 46, piso - 9); g.quadraticCurveTo(tx + 40, piso - 22, tx + 44, piso - 30); g.stroke();
    }
    // brasero (hibachi) con brasas: calor de hogar
    const bx = w * (.2 + r() * .15);
    softGlow(g, bx, piso - 4, 26, '255,120,60', .35);
    g.fillStyle = '#2a2420'; g.fillRect(bx - 7, piso - 6, 14, 6); g.fillStyle = '#ff7a3c'; ellipse(g, bx, piso - 6, 5, 1.2);
  },
  mid(room, T, g, w, h) {
    const r = seeded(room.seed + 13);
    for (let x = 0; x < w + 40; x += 90 + r() * 40) {   // columnas (hashira)
      g.fillStyle = '#100906'; g.fillRect(x, 0, 6, h);
      g.fillStyle = 'rgba(160,110,60,.12)'; g.fillRect(x + 1, 0, 1.2, h);
    }
  },
  fg(room, T, g, w, h) {
    const r = seeded(room.seed + 14);
    g.fillStyle = '#060302'; g.fillRect(-10, -4, w + 20, 7);   // viga del primer plano
    for (let x = 10; x < w; x += 70 + r() * 60) {   // noren colgando de la viga
      const nw = 18 + r() * 8;
      for (let k = 0; k < 3; k++) { g.fillStyle = k === 1 ? '#3a0f0c' : '#2a0a08'; g.fillRect(x + k * nw / 3, 2, nw / 3 - .6, 12 + r() * 3); }
    }
  },
};

/* ----- cada interior con su paleta, su pared y su primer plano (el back de arriba pone los objetos) -----
   La sala de tema «casa» con estilo farol/bodega/tienda pasa a tema «casa-<estilo>» (02-core.js) */
const CASA_TEMAS = {
  farol: { sky: ['#140806', '#2a120a', '#3a1a0c'], fog: '255,170,100', far: '#3a1c10', far2: '#2a140c', mid: '#1a0c06',
    rock: '#2e1a10', rockHi: '#4a2a18', edge: '#8a5a30', top: '#6a4224', topHi: '#a8743c', dark: .08,
    amb: { kind: 'ember', c: ['#ffb060', '#ff8a40', '#ffe0a0'], vx: 3, vy: -8, rate: .22, from: 'any' } },
  bodega: { sky: ['#050807', '#0b1210', '#111a17'], fog: '140,180,170', far: '#141c19', far2: '#0e1412', mid: '#090d0c',
    rock: '#1e2420', rockHi: '#2e3631', edge: '#56625a', top: '#3a423c', topHi: '#5c685f', style: 'block', dark: .22, piso: 'piedra',
    amb: { kind: 'spore', c: ['#a8c8c0', '#d0e0d8', '#88a8a0'], vx: 1, vy: 2, rate: .12, from: 'any' } },
  tienda: { sky: ['#120c08', '#22180e', '#2e2012'], fog: '255,225,170', far: '#2c2014', far2: '#22180e', mid: '#140e08',
    rock: '#2a1c12', rockHi: '#40301e', edge: '#7a5a34', top: '#6a5030', topHi: '#a08050', dark: .05,
    amb: { kind: 'spore', c: ['#fff0c8', '#f0d8a0', '#ffffff'], vx: 2, vy: -2, rate: .14, from: 'any' } },
};
const CASA_ESTILO = {
  farol: {
    far(room, T, g, w, h) {   // taller: paredes de barro claro, papel washi secándose en cuerdas, luz de fragua de faroles
      const r = seeded(room.seed + 21);
      g.fillStyle = '#4a2a18'; g.fillRect(-10, -10, w + 20, h + 20);
      for (let x = 0; x < w; x += 60 + r() * 20) { g.fillStyle = 'rgba(255,190,120,.06)'; g.fillRect(x, 0, 30 + r() * 20, h); }   // revoque desparejo
      g.fillStyle = '#24120a'; g.fillRect(-10, h * .1, w + 20, 3.5); g.fillRect(-10, h * .62, w + 20, 2.4);
      for (let x = 30; x < w; x += 110 + r() * 40) { g.fillStyle = '#24120a'; g.fillRect(x, h * .1, 4, h * .52); }   // postes
      for (let fila = 0; fila < 2; fila++) {   // cuerdas con hojas de washi
        const y0 = h * (.2 + fila * .16);
        g.strokeStyle = 'rgba(30,15,8,.8)'; g.lineWidth = .4; g.beginPath(); g.moveTo(0, y0);
        for (let x = 0; x <= w; x += 40) g.quadraticCurveTo(x + 20, y0 + 4, x + 40, y0); g.stroke();
        for (let x = 6 + r() * 10; x < w - 8; x += 13 + r() * 10) {
          const hw = 7 + r() * 4, hh = 9 + r() * 5, yy = y0 + 1.5 + Math.sin(x / 40 * Math.PI) * 2;
          g.fillStyle = r() < .2 ? 'rgba(220,120,80,.75)' : 'rgba(240,225,195,.72)'; g.fillRect(x, yy, hw, hh);
          g.fillStyle = 'rgba(60,30,15,.25)'; g.fillRect(x, yy + hh - 1, hw, 1);
          if (r() < .25) { g.fillStyle = 'rgba(140,30,20,.6)'; g.font = `700 ${hw * .7}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('灯', x + hw / 2, yy + hh / 2); }
        }
      }
      softGlow(g, w * .5, h * .55, w * .5, '255,140,60', .18);
      haze(g, w, h * .55, h, '255,150,80', .16);
    },
    mid(room, T, g, w, h) {   // armazones de bambú de faroles sin papel, colgando
      const r = seeded(room.seed + 23);
      for (let x = 40 + r() * 30; x < w; x += 120 + r() * 60) {
        const y = h * .3 + r() * 20, rr = 9 + r() * 4;
        g.strokeStyle = '#1a0c06'; g.lineWidth = .6; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y - rr * 1.3); g.stroke();
        for (let k = -2; k <= 2; k++) { g.beginPath(); g.ellipse(x, y + k * rr * .42, rr * Math.cos(k * .42), rr * .13, 0, 0, TAU); g.stroke(); }
        g.beginPath(); g.moveTo(x - rr, y); g.lineTo(x + rr, y); g.moveTo(x, y - rr * 1.25); g.lineTo(x, y + rr * 1.25); g.stroke();
      }
    },
    fg(room, T, g, w, h) {
      const r = seeded(room.seed + 24);
      g.fillStyle = '#0a0402'; g.fillRect(-10, -4, w + 20, 6);
      for (let x = 30 + r() * 40; x < w; x += 140 + r() * 80) farolPapel(g, x, 22 + r() * 8, 7, true, '燈');   // faroles grandes encendidos, cerca
    },
  },
  bodega: {
    far(room, T, g, w, h) {   // sótano: muro de piedra, un respiradero con reja y luz de luna, raíces del techo
      const r = seeded(room.seed + 31);
      g.fillStyle = '#121916'; g.fillRect(-10, -10, w + 20, h + 20);
      for (let y = 0; y < h; y += 11) for (let x = -(y % 22) / 2; x < w; x += 16 + r() * 10) {   // piedras
        const sw = 13 + r() * 8, sh = 9 + r() * 2;
        g.fillStyle = r() < .5 ? '#1a2320' : '#161e1b'; g.beginPath();
        g.moveTo(x + 2, y + 1); g.lineTo(x + sw - 1, y + r()); g.lineTo(x + sw, y + sh - 1); g.lineTo(x + 1, y + sh); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = .5; g.stroke();
        if (r() < .12) { g.fillStyle = 'rgba(80,120,80,.25)'; ellipse(g, x + sw / 2, y + sh - 1, sw * .35, 1.4); }   // musgo
      }
      const vx = w * (.55 + r() * .2), vy = h * .12;   // respiradero alto con reja
      g.fillStyle = 'rgba(170,200,230,.10)'; g.beginPath(); g.moveTo(vx, vy); g.lineTo(vx + 26, vy); g.lineTo(vx + 70, h); g.lineTo(vx - 10, h); g.fill();   // haz de luna
      g.fillStyle = '#2a3a48'; g.fillRect(vx, vy, 26, 12); g.fillStyle = 'rgba(190,210,235,.55)'; g.fillRect(vx + 1, vy + 1, 24, 10);
      g.fillStyle = '#0a0e0c'; for (let k = 1; k < 6; k++) g.fillRect(vx + k * 4.3, vy, 1, 12);
      for (let x = 10 + r() * 20; x < w; x += 30 + r() * 40) {   // raíces colgando
        g.strokeStyle = 'rgba(40,30,20,.8)'; g.lineWidth = .5 + r() * .6; g.beginPath(); g.moveTo(x, 0);
        let yy = 0, xx = x; for (let k = 0; k < 4; k++) { xx += (r() - .5) * 6; yy += 4 + r() * 5; g.lineTo(xx, yy); } g.stroke();
      }
      haze(g, w, h * .6, h, '90,130,120', .14);
    },
    mid(room, T, g, w, h) {   // puntales gruesos con travesaño
      const r = seeded(room.seed + 33);
      for (let x = 50 + r() * 30; x < w; x += 150 + r() * 50) {
        g.fillStyle = '#0c100e'; g.fillRect(x, 0, 9, h); g.fillRect(x - 18, h * .12, 45, 6);
        g.fillStyle = 'rgba(140,170,160,.08)'; g.fillRect(x + 1.5, 0, 1.5, h);
      }
      // vela sobre un cajón: el único calor del escondite
      const cx = w * (.3 + r() * .2), base = h - 16;
      softGlow(g, cx, base - 18, 40, '255,190,110', .45);
      g.fillStyle = '#2a1c10'; g.fillRect(cx - 9, base - 12, 18, 12);
      g.fillStyle = '#e8dcc0'; g.fillRect(cx - 1.2, base - 19, 2.4, 7); g.fillStyle = '#ffcc70'; ellipse(g, cx, base - 21, 1.2, 2.2);
    },
    fg(room, T, g, w, h) {   // vigas bajas, soga y telaraña
      const r = seeded(room.seed + 34);
      g.fillStyle = '#030504'; g.fillRect(-10, -4, w + 20, 9);
      for (let x = 60 + r() * 60; x < w; x += 200 + r() * 80) {
        g.strokeStyle = 'rgba(120,100,70,.7)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, 4); g.quadraticCurveTo(x + 6, 30, x - 2, 48); g.stroke();
      }
      g.strokeStyle = 'rgba(200,210,205,.18)'; g.lineWidth = .3;   // telaraña en la esquina
      for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(0, 5); g.lineTo(Math.cos(k * .3) * 30, 5 + Math.sin(k * .3) * 30); g.stroke(); }
      for (let k = 1; k < 4; k++) { g.beginPath(); g.arc(0, 5, k * 8, 0, Math.PI / 2); g.stroke(); }
    },
  },
  tienda: {
    far(room, T, g, w, h) {   // pared de cajoncitos (tansu) y un noren índigo al fondo
      const r = seeded(room.seed + 41);
      g.fillStyle = '#2e2012'; g.fillRect(-10, -10, w + 20, h + 20);
      const y0 = h * .14, y1 = h * .62, cw = 15, ch = 10;
      for (let x = 4; x < w - cw; x += cw + 1) for (let y = y0; y < y1 - ch; y += ch + 1) {
        g.fillStyle = r() < .5 ? '#4a3420' : '#523a24'; g.fillRect(x, y, cw, ch);
        g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, y + ch - .8, cw, .8);
        g.fillStyle = '#b8944a'; g.fillRect(x + cw / 2 - 1.6, y + ch / 2 - .5, 3.2, 1);   // tirador de latón
        if (r() < .08) { g.fillStyle = 'rgba(240,230,200,.8)'; g.fillRect(x + 2, y + 2, 4, 3); }   // etiqueta
      }
      g.fillStyle = '#1a120a'; g.fillRect(-10, y0 - 4, w + 20, 4); g.fillRect(-10, y1, w + 20, 3);
      const nx = w * (.2 + r() * .15), nw = 46;   // noren índigo de la trastienda
      g.fillStyle = '#0c0806'; g.fillRect(nx - 2, y0 - 2, nw + 4, y1 - y0 + 4);
      for (let k = 0; k < 3; k++) { g.fillStyle = k === 1 ? '#22325a' : '#1c2a4c'; g.fillRect(nx + k * nw / 3, y0, nw / 3 - .8, (y1 - y0) * .7); }
      g.fillStyle = 'rgba(235,230,215,.85)'; g.font = `700 12px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('萬', nx + nw / 2, y0 + (y1 - y0) * .32);
      softGlow(g, w * .6, h * .4, w * .45, '255,220,160', .14);
      haze(g, w, h * .55, h, '255,210,150', .1);
    },
    mid(room, T, g, w, h) {   // mostrador con ábaco y balanza; mercadería colgando del techo
      const r = seeded(room.seed + 43), base = h - 16;
      const mx = w * .55;
      g.fillStyle = '#3a2814'; g.fillRect(mx, base - 18, 60, 18); g.fillStyle = '#5a4024'; g.fillRect(mx - 2, base - 20, 64, 3);
      g.fillStyle = '#1a120a'; g.fillRect(mx + 6, base - 25, 22, 5);   // ábaco
      g.fillStyle = '#c8a050'; for (let k = 0; k < 7; k++) circle(g, mx + 8 + k * 3, base - 22.5, .9);
      g.strokeStyle = '#8a6a3a'; g.lineWidth = .5; g.beginPath(); g.moveTo(mx + 44, base - 20); g.lineTo(mx + 44, base - 34); g.moveTo(mx + 36, base - 32); g.lineTo(mx + 52, base - 32); g.stroke();   // balanza
      g.fillStyle = '#8a6a3a'; ellipse(g, mx + 37, base - 27, 3, 1); ellipse(g, mx + 51, base - 28, 3, 1);
      for (let x = 20 + r() * 20; x < w - 10; x += 34 + r() * 30) {   // sandalias de paja, pescado seco, paraguas
        const tipo = Math.floor(r() * 3), y = 14 + r() * 10;
        g.strokeStyle = '#1a120a'; g.lineWidth = .4; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y); g.stroke();
        if (tipo === 0) { g.fillStyle = '#b8a060'; ellipse(g, x - 2, y + 5, 2, 5); ellipse(g, x + 2, y + 5, 2, 5); }
        else if (tipo === 1) { g.fillStyle = '#8a8070'; for (let k = 0; k < 3; k++) ellipse(g, x - 4 + k * 4, y + 6, 1.4, 5); }
        else { g.fillStyle = r() < .5 ? '#a83a2a' : '#2a4a6a'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 20); g.lineTo(x + 3, y + 20); g.fill(); }
      }
    },
    fg(room, T, g, w, h) {   // viga de la entrada con noren índigo y un farol de la tienda
      const r = seeded(room.seed + 44);
      g.fillStyle = '#060402'; g.fillRect(-10, -4, w + 20, 7);
      for (let x = 10; x < w; x += 90 + r() * 60) {
        const nw = 22 + r() * 8;
        for (let k = 0; k < 3; k++) { g.fillStyle = k === 1 ? '#22325a' : '#18254a'; g.fillRect(x + k * nw / 3, 2, nw / 3 - .6, 13 + r() * 3); }
      }
      farolPapel(g, w - 26, 24, 6, true, '萬');
    },
  },
};
for (const [est, t] of Object.entries(CASA_TEMAS)) {
  const tema = 'casa-' + est;
  TH[tema] = Object.assign({}, TH.casa, t);
  BIOMA[tema] = {
    far: (...a) => CASA_ESTILO[est].far(...a),
    back: BIOMA.casa.back,   // los objetos de cada estilo (arriba)
    mid: (...a) => CASA_ESTILO[est].mid(...a),
    fg: (...a) => CASA_ESTILO[est].fg(...a),
  };
  PISO[tema] = t.piso || PISO.casa;
  PISTA_TEMA[tema] = PISTA_TEMA.casa;
}
