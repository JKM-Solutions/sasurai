/* ---------- Bestias extra (agente enemigos, 2026-12-12): bosque, arrozales, cuevas, torii ----------
   Motores nuevos en 47b-mov-extra.js; el resto reusa los de 46-bestiario.js. Todas con dibujo por código. */
function variante(base, extra) { const d = Object.assign({}, BESTIAS[base]); delete d.id; return Object.assign(d, extra); }

// ================= Bosque: ciempiés de bambú y lirón-oni =================
B('mukade', { nombre: 'Ciempiés de bambú', kanji: '竹百足', zona: 'bosque', w: 22, h: 7, hp: 3, tipo: 'mukade', vel: 24, velAtq: 190, vista: 140, alcance: 70, prep: .55, cdAtq: 1.5, golpe: [12, 6], golpeY: 0,
  dibujar(g, e, t) {
    const ph = e.anim * 9, n = 10, alza = e.st === 'prepara' ? 1 : 0, baja = e.st === 'abierto' ? 1 : 0, lunge = e.st === 'ataque';
    for (let i = 0; i < n; i++) {   // de la cola (i=0) a la cabeza (i=n-1)
      const f = i / (n - 1), x = -10 + i * 2.1 + (lunge ? f * 1.5 : 0);
      const y = -3 + Math.sin(ph - i * .8) * (lunge ? .3 : .7) - alza * f * f * 6 + baja * f * 1.4;
      const pata = Math.sin(ph * 1.6 - i * .9) * 1.3;
      g.strokeStyle = '#b8742c'; g.lineWidth = .6; g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x - .8 + pata * .5, y + 3.6 + Math.abs(pata) * .3); g.moveTo(x + .4, y + 1); g.lineTo(x + 1 + pata * .5, y + 3.4); g.stroke();
      g.fillStyle = i % 2 ? '#3f5f2e' : '#58803c'; ellipse(g, x, y, 1.7 - f * .15 + (i === n - 1 ? .8 : 0), 2.1);
      g.fillStyle = '#1c2a12'; g.fillRect(x + .9, y - 2, .45, 4);   // la junta, como el nudo del bambú
    }
    const hx = -10 + (n - 1) * 2.1 + 2.2 + (lunge ? 1.5 : 0), hy = -3 + Math.sin(ph - (n - 1) * .8) * (lunge ? .3 : .7) - alza * 6 + baja * 1.4;
    g.fillStyle = '#7a2a1a'; ellipse(g, hx, hy, 2.6, 2.2);
    g.strokeStyle = '#d8d0b0'; g.lineWidth = .7; const ab = alza || lunge ? 1.6 : .5;
    g.beginPath(); g.moveTo(hx + 2, hy + 1); g.lineTo(hx + 4.4, hy + 1 + ab); g.moveTo(hx + 2, hy + 1.6); g.lineTo(hx + 4.4, hy + 1.6 - ab * .6); g.stroke();
    g.strokeStyle = '#c8b070'; g.lineWidth = .4; g.beginPath(); g.moveTo(hx + 1, hy - 1.6); g.quadraticCurveTo(hx + 4, hy - 4 - Math.sin(t * 6), hx + 6, hy - 2); g.stroke();
    ojos(g, hx + 1.2, hy - .4, '255,200,80', .4, 0);
  } });

B('dormilon', { nombre: 'Lirón-oni dormilón', kanji: '眠鼠', zona: 'bosque', w: 11, h: 9, hp: 2, tipo: 'dormilon', oculto: true, despierta: 46, surge: .45, vel: 20, velAtq: 175, vista: 110, prep: .5, cdAtq: 2.2,
  dibujar(g, e, t) {
    if (e.st === 'oculto') {   // un ovillo de hojas secas con una colita fuera
      g.fillStyle = '#6a4a28'; ellipse(g, 0, -3.2, 4.8, 3.2);
      g.fillStyle = '#9a7a40'; g.beginPath(); g.moveTo(-3, -4); g.lineTo(-1, -6.4); g.lineTo(.4, -3.6); g.fill(); g.beginPath(); g.moveTo(.6, -3.4); g.lineTo(2.6, -6.2); g.lineTo(3.4, -3); g.fill();
      g.strokeStyle = '#d0a8a0'; g.lineWidth = .5; g.beginPath(); g.moveTo(-4.4, -1.6); g.quadraticCurveTo(-7.5, -1, -6.5, -4.4); g.stroke();
      g.fillStyle = 'rgba(232,224,208,.55)'; g.font = `6px ${SERIF}`; g.textAlign = 'center'; g.fillText('z', 1 + Math.sin(t * 1.6) * 1.2, -9 - (t * 4 % 4));
      return;
    }
    if (e.st === 'surge') { g.fillStyle = 'rgba(160,120,60,.7)'; for (let i = 0; i < 4; i++) circle(g, Math.sin(i * 2 + t * 9) * 4, -4 + Math.cos(i * 3) * 2.5, 1.6); }
    if (e.st === 'rueda') {   // hecho una bola: gira con las rayas del lomo
      g.translate(0, -4.2); g.rotate(e.anim * 11 * (e.dir || 1));
      g.fillStyle = '#7a6a58'; circle(g, 0, 0, 4.6);
      g.strokeStyle = '#3a2c20'; g.lineWidth = .8; g.beginPath(); g.arc(0, 0, 3.2, .3, 2.2); g.stroke(); g.beginPath(); g.arc(0, 0, 3.2, 3.5, 5.4); g.stroke();
      g.fillStyle = C.shu; g.beginPath(); g.moveTo(-1, -4.4); g.lineTo(0, -7); g.lineTo(1.2, -4.4); g.fill();
      return;
    }
    const prep = e.st === 'prepara', mare = e.st === 'mareado', agach = prep ? 1.2 : 0;
    patas(g, [-2, 2], -2, 2.4, e.st === 'base' ? e.anim * 8 : 0, '#3a2c20', 1.4);
    g.fillStyle = '#8a7a66'; ellipse(g, -.4, -5 + agach, 4.8, 3.8 - agach * .3);
    g.fillStyle = '#d8c8a8'; ellipse(g, .8, -4 + agach, 2.8, 2.4);
    g.strokeStyle = '#d0a8a0'; g.lineWidth = .6; g.beginPath(); g.moveTo(-4.6, -3.6); g.quadraticCurveTo(-8, -3, -7.2, -7 + Math.sin(t * 4)); g.stroke();
    g.fillStyle = '#8a7a66'; circle(g, 3, -7.6 + agach, 2.8);
    g.fillStyle = '#c8a8a0'; circle(g, 1.6, -10.6 + agach, 1.4); circle(g, 4.2, -10.4 + agach, 1.3);   // orejas redondas
    g.fillStyle = C.shu; g.beginPath(); g.moveTo(2.2, -10 + agach); g.lineTo(2.8, -12.8 + agach); g.lineTo(3.6, -10 + agach); g.fill();   // un cuernito oni
    g.fillStyle = '#1a1210'; g.fillRect(3.4, -8 + agach, 1.6, .6);   // ojo entornado: tiene sueño
    if (prep) { g.fillStyle = '#1a1210'; g.fillRect(3.4, -8.4 + agach, 1.6, 1); ojos(g, 4.4, -8.2 + agach, '255,120,70', .4, 0); }
    if (mare) { g.fillStyle = '#f0d890'; for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; g.fillRect(3 + Math.cos(a) * 4 - .5, -13 + Math.sin(a) * 1.4, 1, 1); } }
  } });

// ================= Arrozales: kappa joven =================
B('kappa-joven', { nombre: 'Kappa joven', kanji: '子河童', zona: 'arrozales', w: 10, h: 12, hp: 2, tipo: 'kappa', plato: true, vel: 30, vista: 130, cdAtq: 1.1, escala: .85,
  dibujar: dibujarKappa('#7ab26a', false) });

// ================= Cuevas: gusano ciego de pozo =================
B('gusano-ciego', variante('gusano', { nombre: 'Gusano ciego del pozo', kanji: '盲蟲', w: 12, h: 6, hp: 2, vel: 26, despierta: 46,
  dibujar(g, e, t) {
    if (e.st === 'oculto') { g.fillStyle = '#6a6070'; for (let i = 0; i < 3; i++) circle(g, -3 + i * 3.2, -.4 - Math.abs(Math.sin(t * 2.4 + i)) * .7, 1.2); return; }
    const k = e.st === 'surge' ? 1 - e.stT / .5 : 1, ph = e.anim * 8, prep = e.st === 'prepara';
    for (let i = 0; i < 6; i++) {
      const x = -6 + i * 2.1, y = -2.2 - Math.max(0, Math.sin(ph - i * .8)) * 1.8 * k - (prep ? i * .5 : 0);
      g.fillStyle = i % 2 ? '#b4a8bc' : '#cdc2d2'; circle(g, x, y + (1 - k) * 4, 2.3 - i * .08);
    }
    const hy = -2.2 - (prep ? 3 : 1) + (1 - k) * 4;
    g.fillStyle = '#e4d8dc'; circle(g, 6.6, hy, 2.2);   // sin ojos: sólo la boca en anillo
    g.fillStyle = '#4a2030'; circle(g, 7.8, hy, 1.2); g.fillStyle = '#f4ece4';
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.fillRect(7.8 + Math.cos(a) * 1.1 - .2, hy + Math.sin(a) * 1.1 - .2, .5, .5); }
  } }));

// ================= Torii: guardián eco y linterna guardiana =================
B('eco-torii', variante('eco', { nombre: 'Guardián eco', kanji: '鳥居守', zona: 'torii', atraso: 1.25, hp: 3, vista: 150, mon: [6, 10],
  dibujar(g, e, t) {
    dibujarSombra('#100608', '230,40,50')(g, e, t);
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(214,40,50,${.35 + Math.sin(t * 5) * .15})`; g.lineWidth = .5;
    g.beginPath(); g.moveTo(-3.6, -11); g.lineTo(-4.2, -5); g.moveTo(3.6, -11); g.lineTo(4.2, -5); g.stroke(); g.restore();
  } }));

B('toro', { nombre: 'Linterna guardiana', kanji: '灯籠守', zona: 'torii', w: 12, h: 16, hp: 4, tipo: 'tirador', firme: true, vista: 190, prep: .9, cdAtq: 2.4, mon: [8, 12],
  tiro: { vel: 140, tipo: 'ofuda', n: 3, r: 2.4, vida: 3 }, tiroY: .35, luz: 46, luzRgb: '230,50,50',
  dibujar(g, e, t) {
    const prep = e.st === 'prepara', k = prep ? .6 + Math.abs(Math.sin(t * 14)) * .4 : .35 + Math.sin(t * 2.2) * .1;
    g.fillStyle = '#26202a'; g.fillRect(-5, -2.4, 10, 2.4);                       // base
    g.fillStyle = '#322a36'; g.fillRect(-1.8, -8, 3.6, 6);                        // poste
    g.fillStyle = '#26202a'; g.fillRect(-4.4, -9.4, 8.8, 1.6);                    // asiento
    g.fillStyle = '#3a3240'; g.fillRect(-3.8, -14, 7.6, 4.8);                     // caja de luz
    g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 0, -11.6, 7 + (prep ? 4 : 0), '255,50,50', k * .7); g.restore();
    g.fillStyle = `rgba(230,50,50,${.5 + k * .5})`; g.fillRect(-2.2, -13, 1.6, 2.8); g.fillRect(.6, -13, 1.6, 2.8);   // ventanas encendidas
    g.fillStyle = '#1a141e'; g.beginPath(); g.moveTo(-6.4, -14); g.lineTo(0, -17.6); g.lineTo(6.4, -14); g.lineTo(5.4, -13.2); g.lineTo(-5.4, -13.2); g.fill();   // techo
    g.fillStyle = C.shu; circle(g, 0, -18.1, 1);                                  // hōju
  } });
