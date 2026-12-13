/* ---------- Abismo: fichas y dibujo de la luz ahogada y la sumi-kui (agente engordar, 2026-12-13) ----------
   Movimientos en 47d-abismo-extra.js. Dibujo por código, origen en los pies, mirando a la derecha. */

// Luz ahogada (溺灯): una llama pálida de los que se perdieron en el agua del fondo.
B('luz-ahogada', { nombre: 'Luz ahogada', kanji: '溺灯', zona: 'abismo', w: 10, h: 10, hp: 2, tipo: 'luzahogada', vuela: true, vuelaDibujo: true,
  vel: 34, vista: 190, alcance: 78, prep: .55, velAtq: 175, ventana: .8, cdAtq: 1.9, apagada: 2.4, mon: [10, 16],
  dibujar(g, e, t) {
    const out = e.st === 'aturdido', prep = e.st === 'prepara', atq = e.st === 'ataque', rec = e.st === 'recover';
    g.translate(0, -5);
    const pul = out ? 0 : prep ? .75 + Math.sin(t * 38) * .25 : rec ? .35 : .6 + Math.sin(t * 5 + e.anim) * .12;
    if (out) {   // apagada: un caparazón gris con humo de agua y burbujas
      g.fillStyle = '#2c3a44'; circle(g, 0, 0, 4); g.fillStyle = '#3e5260'; circle(g, -1, -1, 2.2);
      g.strokeStyle = 'rgba(160,200,215,.5)'; g.lineWidth = .7; g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(2 + Math.sin(t * 3) * 2, -8, -1, -12); g.stroke();
      g.strokeStyle = 'rgba(190,225,235,.7)'; g.lineWidth = .5; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-3 + i * 3, -7 - ((t * 9 + i * 3) % 7), .9 + i * .2, 0, TAU); g.stroke(); }
      ojos(g, 0, -.5, '120,150,160', .25, 1.2);
      return;
    }
    // cola de llama: hacia atrás del movimiento
    const col = atq ? 11 : 6;
    g.fillStyle = `rgba(130,200,225,${.35 + pul * .3})`; g.beginPath(); g.moveTo(-3, -2); g.quadraticCurveTo(-col, -3 + Math.sin(t * 14) * 2, -col - 3, 1 + Math.sin(t * 11) * 1.5); g.quadraticCurveTo(-col, 3, -3, 2.4); g.fill();
    // halo
    g.save(); g.globalCompositeOperation = 'lighter';
    const rr = 10 + pul * 6, gr = g.createRadialGradient(0, 0, 1, 0, 0, rr);
    gr.addColorStop(0, `rgba(170,235,255,${.55 * pul + .2})`); gr.addColorStop(1, 'rgba(60,140,190,0)');
    g.fillStyle = gr; circle(g, 0, 0, rr); g.restore();
    // cuerpo de llama con gotas colgando (ahogada)
    const k = prep ? .85 : 1;
    g.fillStyle = '#7fc4dc'; g.beginPath(); g.moveTo(0, -6.2 * k); g.quadraticCurveTo(4.4, -1, 3.8, 1.6); g.quadraticCurveTo(0, 5, -3.8, 1.6); g.quadraticCurveTo(-4.4, -1, 0, -6.2 * k); g.fill();
    g.fillStyle = '#e4f8ff'; circle(g, 0, .6, 2.3 * k);
    g.fillStyle = 'rgba(140,200,225,.8)'; for (let i = 0; i < 2; i++) { const y = 4 + ((t * 7 + i * 2.3) % 5); circle(g, -1.6 + i * 3.2, y, .6); }   // gotas
    ojos(g, 1.2, 0, '40,70,90', .5, 1.5);
  } });

// Sumi-kui (墨喰): masa de tinta que se come el piso bajo tus pies.
B('sumi-kui', { nombre: 'Sumi-kui', kanji: '墨喰', zona: 'abismo', w: 15, h: 9, hp: 2, tipo: 'sumikui',
  vel: 15, vista: 160, alcance: 72, prep: .85, ventana: 1.4, cdAtq: 3.2, dura: 4.5, mon: [10, 16],
  dibujar(g, e, t) {
    const prep = e.st === 'prepara', rec = e.st === 'recover', atq = e.st === 'ataque';
    const hinch = prep ? 1 + (1 - Math.max(0, e.stT) / .85) * .35 : 1, sag = rec ? .62 : 1;
    g.save(); g.scale(hinch, sag * (prep ? 1.12 : 1));
    g.fillStyle = '#120c1a';
    g.beginPath(); g.moveTo(-8, 0);
    for (let i = 0; i <= 6; i++) { const x = -8 + i * 16 / 6; g.lineTo(x, -4.2 - Math.sin(i * 1.7 + t * (prep ? 14 : 3.2)) * 1.4 - (i > 0 && i < 6 ? 2.6 : 0)); }
    g.lineTo(8, 0); g.closePath(); g.fill();
    g.fillStyle = '#2a1c3c'; ellipse(g, -1.4, -5.2, 4.6, 2);   // brillo de tinta fresca
    g.fillStyle = 'rgba(150,110,190,.55)'; ellipse(g, -2.4, -6.2, 1.6, .7);
    g.fillStyle = '#120c1a'; for (let i = 0; i < 3; i++) { const x = -5 + i * 4.6, l = 1.5 + ((t * 3 + i * 1.3) % 2) * 1.2; ellipse(g, x, .2 + l * .2, .9, l); }   // gotas que gotean
    g.restore();
    ojos(g, 3.6, -5.6 * sag, rec ? '170,150,200' : '235,225,255', .55, 1.5);
    if (atq || rec) { g.fillStyle = '#0a0610'; ellipse(g, 5, -2.4 * sag, 2.4, rec ? 1 : 1.9); }   // la boca abierta, o el eructo
    if (prep) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(140,90,200,${.25 + Math.sin(t * 20) * .1})`; ellipse(g, 0, -1, 11 * hinch, 2.4); g.restore(); }
  } });
