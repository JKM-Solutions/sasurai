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
