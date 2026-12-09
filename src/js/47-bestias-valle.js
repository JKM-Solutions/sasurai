/* ---------- Bestias del valle: Aldea, Bosque de bambú, Cuevas del pozo, Arrozales ----------
   (motor y tipos en 46-bestiario.js; dibujos provisorios: origen en los pies, mirando a la derecha) */

// ================= Aldea quemada =================
B('arquero', { nombre: 'Ashigaru arquero', kanji: '弓足軽', zona: 'aldea', w: 12, h: 14, hp: 2, tipo: 'arquero', vel: 18, distMin: 64, vista: 180, prep: .7, cdAtq: 2,
  tiro: { vel: 200, arco: 40, g: 160, tipo: 'flecha' }, color: C.ashi,
  dibujar(g, e, t) {
    const tensa = e.st === 'prepara' ? Math.min(1, 1 - e.stT / .7) : 0;
    patas(g, [-1.6, 1.6], -5.5, 5.5, 0, '#2a1610', 2.4);
    g.fillStyle = C.ashi; g.beginPath(); g.moveTo(-4, -5); g.lineTo(-3.4, -11.5); g.lineTo(3.4, -11.5); g.lineTo(4, -5); g.fill();
    g.fillStyle = C.ashiHi; for (let k = 0; k < 3; k++) g.fillRect(-3.6, -10.6 + k * 2, 7.2, .6);
    g.strokeStyle = '#5a3a1c'; g.lineWidth = 1; g.beginPath(); g.arc(4.5 - tensa * 1.5, -9, 6.5, -1.2, 1.2); g.stroke();   // arco
    g.strokeStyle = '#d8d0c0'; g.lineWidth = .35; g.beginPath(); g.moveTo(6.8, -15); g.lineTo(2.5 - tensa * 4, -9); g.lineTo(6.8, -3); g.stroke();
    if (tensa > 0) { g.strokeStyle = '#c8b088'; g.lineWidth = .8; g.beginPath(); g.moveTo(2.5 - tensa * 4, -9); g.lineTo(10, -9); g.stroke(); }
    g.fillStyle = '#120a08'; ellipse(g, .6, -13, 2.2, 1.7); ojos(g, 1.6, -13, '255,90,60', .4, 1.6);
    g.fillStyle = '#1c1d2b'; g.beginPath(); g.moveTo(-6, -14); g.quadraticCurveTo(0, -17.8, 6, -14); g.quadraticCurveTo(0, -13.2, -6, -14); g.fill();
    g.fillStyle = '#5a3a1c'; g.fillRect(-5.5, -12, 2, 6); g.fillStyle = '#d8d0c0'; g.fillRect(-5.2, -13.5, .4, 2); g.fillRect(-4.3, -13.8, .4, 2);   // aljaba
  } });

// paraguas viejo (kasa-obake): patrulla a saltitos y no persigue; sólo lastima si lo tocás. Enseña el rebote (como el crawlid)
B('kasa', { nombre: 'Paraguas viejo', kanji: '唐傘', zona: 'aldea', w: 12, h: 14, hp: 2, tipo: 'salta', vista: 0, vel: 40, salto: 210, cdSalto: .7, contacto: true,
  dibujar(g, e, t) {
    const aire = !e.onGround, sq = aire ? 1.08 : 1 - Math.max(0, Math.sin(e.anim * 5)) * .06;
    g.save(); g.scale(1, sq);
    g.strokeStyle = '#3a2416'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(0, -1); g.lineTo(0, -6); g.stroke();   // la pata de madera
    g.fillStyle = '#1c1418'; g.beginPath(); g.moveTo(-7, -6); g.quadraticCurveTo(-6.4, -14.5, 0, -16); g.quadraticCurveTo(6.4, -14.5, 7, -6);   // el papel aceitado, roto
    g.lineTo(5, -7.2); g.lineTo(3.2, -6); g.lineTo(1, -7.4); g.lineTo(-1.6, -6); g.lineTo(-3.8, -7.3); g.lineTo(-5.6, -6); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(226,214,188,.75)'; g.lineWidth = .5; g.beginPath(); g.moveTo(-6.6, -7); g.quadraticCurveTo(-6, -14.2, 0, -15.6); g.quadraticCurveTo(4, -15, 5.8, -11); g.stroke();   // filo hueso del lado de la luz
    for (const k of [-4, 0, 4]) { g.beginPath(); g.moveTo(0, -15.6); g.lineTo(k * 1.4, -6.6); g.strokeStyle = 'rgba(90,60,40,.6)'; g.stroke(); }   // varillas
    g.fillStyle = '#efe6d2'; ellipse(g, 1.8, -11, 1.9, 1.5); g.fillStyle = '#120a08'; circle(g, 2.3, -11, .8);   // el ojo
    g.fillStyle = '#a8322a'; g.beginPath(); g.moveTo(1, -8.2); g.quadraticCurveTo(4.5, -6.4 + Math.sin(t * 8) * .8, 6, -4.6); g.lineTo(2.6, -7.8); g.fill();   // la lengua
    g.restore();
  } });
// polilla de brasa: vuela hacia vos en curva, con giro lento (como la vengefly): se esquiva cambiando de lado y se corta hacia arriba
B('polilla', { nombre: 'Polilla de brasa', kanji: '火蛾', zona: 'aldea', w: 10, h: 8, hp: 2, tipo: 'vuela', vuelaDibujo: true, persigue: true, vel: 18, velP: 62, giro: 1.25, vista: 140, amp: 5, rango: 40, contacto: true,
  luz: 22, luzRgb: '255,140,60',
  dibujar(g, e, t) {
    g.translate(0, -4);
    const atq = e.st === 'ataque', aletF = atq ? 32 : 24;
    const a = Math.sin(t * aletF + e.anim) * (atq ? .9 : .6);
    // trail de brasas detrás (como el cuervo tiene trail cuando pica)
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let k = 1; k <= 3; k++) {
      g.fillStyle = `rgba(255,${120 + Math.sin(t * 8 + k) * 30 | 0},50,${.28 - k * .07})`;
      circle(g, -4 - k * 2, 0 + Math.sin(t * 6 + k) * .6, 1.6 - k * .3);
    }
    g.restore();
    // alas (par superior/inferior) con rim encendido tipo sumi-e
    for (const s of [-1, 1]) {
      g.save(); g.scale(1, s); g.rotate(-a);
      // sombra del ala (trazo grueso)
      g.fillStyle = '#20141a';
      g.beginPath(); g.moveTo(.4, 0); g.quadraticCurveTo(-2.2, -5.4, -7, -5.6); g.quadraticCurveTo(-8, -3, -6.2, -.4); g.quadraticCurveTo(-3, -1, .4, 0); g.fill();
      // mancha ocular del ala (patrón típico de polillas, estilo sumi-e)
      g.fillStyle = 'rgba(200,50,30,.55)'; circle(g, -4.2, -3.2, 1.2);
      g.fillStyle = 'rgba(255,220,180,.85)'; circle(g, -4.2, -3.2, .5);
      // rim encendido del borde del ala (composite lighter: se despega del fondo oscuro)
      g.save(); g.globalCompositeOperation = 'lighter';
      g.strokeStyle = `rgba(255,${150 + Math.sin(t * 9) * 40 | 0},70,.95)`; g.lineWidth = .7;
      g.beginPath(); g.moveTo(-.4, -.6); g.quadraticCurveTo(-3, -6, -7.2, -5.4); g.quadraticCurveTo(-7.8, -3.2, -6.2, -.8); g.stroke();
      g.restore();
      g.restore();
    }
    // cuerpo peludo + antenas (coherencia con el resto: cabeza pequeña + rasgos visibles)
    g.fillStyle = '#120a08'; ellipse(g, 0, 0, 3.4, 1.5);
    // segmentos del cuerpo (líneas finas): detalle sumi-e
    g.strokeStyle = 'rgba(100,60,50,.6)'; g.lineWidth = .3;
    g.beginPath(); g.moveTo(-2, .4); g.lineTo(-2, -.4); g.moveTo(-.8, .5); g.lineTo(-.8, -.5); g.moveTo(.4, .5); g.lineTo(.4, -.5); g.stroke();
    // antenas (en abanico, emplumadas)
    g.strokeStyle = '#1a0e0c'; g.lineWidth = .35; g.lineCap = 'round';
    for (const sa of [-1, 1]) {
      g.save(); g.scale(1, sa);
      g.beginPath(); g.moveTo(2.8, -.3); g.quadraticCurveTo(4.2, -1.4, 5, -2.6); g.stroke();
      for (let k = 0; k < 3; k++) { const px = 3.6 + k * .5, py = -.9 - k * .5; g.beginPath(); g.moveTo(px, py); g.lineTo(px + .5, py - .8); g.stroke(); }
      g.restore();
    }
    // ojos encendidos (coherente con ojos() del resto)
    g.save(); g.globalCompositeOperation = 'lighter';
    g.fillStyle = `rgba(255,150,60,${.75 + Math.sin(t * 12) * .15})`; circle(g, 2.4, -.4, .7); circle(g, 2.4, .4, .7);
    g.restore();
    // punto blanco de resalte en el cuerpo (como el resto de bestias)
    g.fillStyle = '#efe6d2'; circle(g, 2.6, 0, .35);
  } });

function dibujarPerro(c1, c2) {
  return function (g, e, t) {
    const corre = e.st === 'ataque', ph = e.anim * (corre ? 22 : 10);
    patas(g, [-5, -3, 3, 5], -5, 5, ph, '#140c0a', 1.5);
    g.fillStyle = c1; ellipse(g, 0, -6.5, 7, 3.2);
    g.fillStyle = c2; ellipse(g, 1, -7.6, 5, 1.2);
    g.save(); g.translate(6, -8); g.rotate(corre ? .25 : -.1);
    g.fillStyle = c1; ellipse(g, 0, 0, 3.4, 2.6); g.beginPath(); g.moveTo(1.5, -.4); g.lineTo(5.5, .6); g.lineTo(1.5, 1.8); g.fill();
    g.beginPath(); g.moveTo(-1.5, -2); g.lineTo(-.6, -4.6); g.lineTo(.6, -2); g.fill();
    if (e.st === 'prepara' || corre) { g.fillStyle = '#f0e8e0'; g.fillRect(2.5, 1.2, 2.5, .5); }
    g.restore(); ojos(g, 7.4, -8.6, '255,80,50', .4, 0);
    g.fillStyle = C.shu; g.fillRect(3.2, -8.5, 1, 3);   // collar
    g.strokeStyle = c1; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-6.5, -7); g.quadraticCurveTo(-9, -10 + Math.sin(ph) , -10, -8); g.stroke();
  };
}
B('perro', { nombre: 'Perro de guerra', kanji: '戦犬', zona: 'aldea', w: 16, h: 10, hp: 2, vel: 24, tipo: 'cazador', vista: 120, prep: .35, velAtq: 190, salta: 56, saltoV: 290, cdAtq: .8,
  dibujar: dibujarPerro('#2a1c18', '#4a2e26') });

function dibujarCuervo(cuerpo, ala, ojo) {
  return function (g, e, t) {
    const at = e.st === 'ataque', aleteo = at ? -.2 : Math.sin(e.anim * 14) * .8;
    g.translate(0, -e.h / 2);
    // Rim visible para que el cuervo se despegue del fondo oscuro (nota del visor:
    // «cuervos difícil de ver y pegar porque ataca y sube»).
    g.save(); g.globalCompositeOperation = 'lighter';
    g.strokeStyle = `rgba(${ojo},${at ? .9 : .45})`; g.lineWidth = .6;
    ellipse(g, 0, 0, 5.6, 3.1, at ? .5 : 0); g.stroke();
    g.restore();
    g.fillStyle = cuerpo; ellipse(g, 0, 0, 5, 2.6, at ? .5 : 0);
    g.beginPath(); g.moveTo(4, -1); g.lineTo(8, .2); g.lineTo(4, 1); g.fill();
    g.fillStyle = '#c8a050'; g.beginPath(); g.moveTo(6.5, -.2); g.lineTo(9, .4); g.lineTo(6.5, .9); g.fill();
    g.fillStyle = cuerpo; g.beginPath(); g.moveTo(-4, 0); g.lineTo(-8, -1.5); g.lineTo(-7.5, 1.5); g.fill();
    for (const s of [-1, 1]) { g.save(); g.scale(1, s); g.rotate(aleteo * s); g.fillStyle = ala; g.beginPath(); g.moveTo(-2, -1); g.quadraticCurveTo(-1, -9, -7, -8); g.quadraticCurveTo(-3, -4, -3, 0); g.fill(); g.restore(); }
    ojos(g, 4.6, -.8, ojo, .55, 0);
    // trail cuando pica: línea roja atrás para leer el vector
    if (at) {
      g.save(); g.globalCompositeOperation = 'lighter';
      g.strokeStyle = `rgba(${ojo},.7)`; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(-6, 0); g.lineTo(-14, 2 + Math.sin(t * 20) * .4); g.stroke();
      g.restore();
    }
  };
}
B('cuervo', { nombre: 'Cuervo de ceniza', kanji: '灰烏', zona: 'aldea', w: 12, h: 9, escala: 1.4, ojoHueso: true, hp: 1, tipo: 'cuervo', picada: true, vel: 30, vista: 120, velAtq: 210, cdAtq: 1.8, vuelaDibujo: true,
  dibujar: dibujarCuervo('#1a1820', '#2c2a36', '255,120,60') });

B('aldeano', { nombre: 'Aldeano de ceniza', kanji: '灰人', zona: 'aldea', w: 10, h: 14, hp: 2, tipo: 'ceniza', vista: 140, vel: 16, persigue: true, oculto: true, despierta: 58, surge: .8, golpe: [10, 8], alcance: 22, prep: .5, atq: .25,
  dibujar(g, e, t) {
    if (e.st === 'oculto' || e.st === 'surge') {
      const k = e.st === 'surge' ? 1 - e.stT / .8 : 0;
      g.fillStyle = '#3a3438'; ellipse(g, 0, 0, 7, 2.5 + k * 2);
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,120,60,.6)'; for (let i = 0; i < 3; i++) circle(g, -3 + i * 3, -1 + Math.sin(t * 3 + i), .5); g.restore();
      if (k <= 0) return;
      g.translate(0, (1 - k) * 12); g.globalAlpha = k;
    }
    const ph = e.anim * 6;
    patas(g, [-1.5, 1.5], -6, 6, ph, '#2a2628', 2);
    g.fillStyle = '#4a4448'; g.beginPath(); g.moveTo(-3.5, -6); g.quadraticCurveTo(-4, -12, 0, -13); g.quadraticCurveTo(4.5, -12, 3.5, -6); g.fill();
    g.fillStyle = '#5a5458'; circle(g, 2, -13.5, 2.4);
    g.strokeStyle = '#4a4448'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(2, -10); g.lineTo(6 + (e.st === 'ataque' ? 3 : 0), -8 + Math.sin(ph) * .5); g.stroke();
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,110,50,.85)'; g.lineWidth = .4;
    g.beginPath(); g.moveTo(-1, -11); g.lineTo(.5, -9); g.lineTo(-.5, -7.5); g.moveTo(1.5, -12); g.lineTo(2.5, -10.5); g.stroke(); g.restore();
    ojos(g, 3, -13.8, '255,140,60', .4, 1.4);
  } });

// ================= Bosque de bambú =================
B('kodama', { nombre: 'Kodama', kanji: '木霊', zona: 'bosque', w: 10, h: 12, hp: 2, tipo: 'kodama', vista: 150, prep: .55, cdAtq: 2,
  tiro: { vel: 150, arco: 120, g: 380, tipo: 'semilla', r: 2 }, luz: 30, luzRgb: '200,255,220',
  dibujar(g, e, t) {
    const tilt = Math.sin(e.anim * 3) * (e.st === 'prepara' ? .5 : .15);
    g.fillStyle = '#e8f0e0'; g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(-3.5, -6, -2, -6.5); g.lineTo(2, -6.5); g.quadraticCurveTo(3.5, -6, 3, 0); g.fill();
    g.save(); g.translate(0, -8); g.rotate(tilt);
    g.fillStyle = '#f4faf0'; ellipse(g, 0, -1, 4.2, 4.6);
    g.fillStyle = '#1a2a20'; ellipse(g, -1.4, -1.6, .7, 1.1); ellipse(g, 1.6, -1.6, .7, 1.1); ellipse(g, .2, 1, .6, .9);
    g.restore();
    g.strokeStyle = '#e8f0e0'; g.lineWidth = .9; g.beginPath(); g.moveTo(-2.5, -4); g.lineTo(-5, -2); g.moveTo(2.5, -4); g.lineTo(5, -3 - (e.st === 'prepara' ? 2 : 0)); g.stroke();
  } });

B('saru', { nombre: 'Mono saru', kanji: '猿', zona: 'bosque', w: 11, h: 11, hp: 2, tipo: 'saru', vel: 110, salto: 380, vista: 140, cdSalto: .9, golpe: [8, 8],
  dibujar(g, e, t) {
    const aire = e.aire;
    patas(g, [-2, 2], -4, aire ? 3 : 4, aire ? 1 : 0, '#3a2418', 1.8);
    g.fillStyle = '#5a3a24'; ellipse(g, 0, -6.5, 4, 3.6);
    g.fillStyle = '#8a6040'; ellipse(g, .5, -6, 2.4, 2.4);
    g.fillStyle = '#5a3a24'; circle(g, 2.5, -10.5, 3);
    g.fillStyle = '#d86a5a'; ellipse(g, 3.6, -10.2, 1.9, 1.8);
    g.fillStyle = '#5a3a24'; circle(g, .5, -12.6, 1);
    ojos(g, 4.2, -10.8, '40,20,10', .35, 1.2);
    g.strokeStyle = '#3a2418'; g.lineWidth = 1; g.beginPath(); g.moveTo(-3.5, -5); g.bezierCurveTo(-9, -6, -7, -12 + Math.sin(t * 5), -5, -12); g.stroke();
    g.strokeStyle = '#5a3a24'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(1, -8); g.lineTo(aire ? 6 : 4, aire ? -12 : -5); g.stroke();
  } });

B('serpiente', { nombre: 'Serpiente de bambú', kanji: '竹蛇', zona: 'bosque', w: 16, h: 6, hp: 2, tipo: 'serpiente', oculto: true, despierta: 54, surge: .45, ojosOculto: true, vista: 140, vel: 34, persigue: true, embiste: true, alcance: 50, prep: .3, velAtq: 170, atq: .25, cdAtq: 1.3,
  dibujar(g, e, t) {
    const ph = e.anim * 8, n = 8;
    for (let i = n; i >= 0; i--) {
      const x = -8 + i * 1.9, y = -2.2 + Math.sin(ph - i * .8) * 1.4;
      g.fillStyle = i % 2 ? '#4a7a34' : '#6f9a4c'; circle(g, x, y, i === n ? 2.4 : 1.8 - (n - i) * .05);
      if (i % 3 === 0) { g.fillStyle = '#2a4a1c'; g.fillRect(x - .2, y - 1.6, .5, 3.2); }
    }
    const hx = -8 + n * 1.9 + 1.5, hy = -2.2 + Math.sin(ph - n * .8) * 1.4 - (e.st === 'prepara' ? 3 : 0);
    g.fillStyle = '#5a8a3c'; ellipse(g, hx, hy, 3, 2);
    ojos(g, hx + 1, hy - .6, '255,220,80', .4, 0);
    if (e.st !== 'base') { g.strokeStyle = C.shu; g.lineWidth = .4; g.beginPath(); g.moveTo(hx + 2.5, hy + .4); g.lineTo(hx + 5, hy); g.moveTo(hx + 4, hy + .2); g.lineTo(hx + 5, hy + 1); g.stroke(); }
  } });

function dibujarNinja(traje, banda) {
  return function (g, e, t) {
    const ph = e.anim * 9, at = e.st === 'ataque', lanza = e.st === 'lanza';
    patas(g, [-1.5, 1.5], -5.5, 5.5, e.st === 'base' ? ph : 0, '#0e0e14', 2.2);
    g.fillStyle = traje; g.beginPath(); g.moveTo(-3.5, -5); g.lineTo(-3, -11.5); g.lineTo(3, -11.5); g.lineTo(3.6, -5); g.fill();
    g.fillStyle = banda; g.fillRect(-3.4, -7, 7, 1);
    g.fillStyle = traje; circle(g, .5, -13.2, 2.6);
    g.fillStyle = '#d8b89a'; g.fillRect(.8, -14, 2.4, 1.1); ojos(g, 2.8, -13.5, '40,30,30', .35, 1.2);
    g.fillStyle = banda; g.fillRect(-2.2, -15.2, 5, .8);
    g.strokeStyle = banda; g.lineWidth = .7; g.beginPath(); g.moveTo(-2, -14.8); g.quadraticCurveTo(-6, -15 + Math.sin(t * 9) * 1.5, -8, -13 + Math.sin(t * 7)); g.stroke();
    g.save(); g.translate(2.5, -9); g.rotate(at ? -.2 : lanza ? -1.2 : .9);
    g.fillStyle = '#c8ccd8'; g.fillRect(0, -.5, at ? 10 : 7, 1); g.fillStyle = '#1a1a20'; g.fillRect(-2, -.7, 2.2, 1.4); g.restore();
  };
}
B('shinobi', { nombre: 'Shinobi del humo', kanji: '忍', zona: 'bosque', w: 10, h: 14, hp: 3, tipo: 'shinobi', vel: 30, vista: 130, cdAtq: 2.4,
  dibujar: dibujarNinja('#34463c', '#7aa06a') });

B('tanuki', { nombre: 'Tanuki bromista', kanji: '狸', zona: 'bosque', w: 12, h: 12, hp: 3, tipo: 'tanuki', vel: 90, salto: 300, vista: 130, oculto: true, despierta: 40, surge: .5, golpe: [8, 8],
  dibujar(g, e, t) {
    if (e.st === 'oculto') {   // disfrazado de jizō de piedra... con cola
      g.fillStyle = '#6a6a72'; g.fillRect(-3.5, -9, 7, 9); circle(g, 0, -10.5, 3.2);
      g.fillStyle = C.shu; g.fillRect(-3.7, -8, 7.4, 2);
      g.fillStyle = '#5a4030'; ellipse(g, -5, -1.5, 2.5, 1.4, -.4);   // la cola lo delata
      return;
    }
    if (e.st === 'surge') { g.fillStyle = 'rgba(200,190,170,.7)'; for (let i = 0; i < 5; i++) circle(g, Math.sin(i * 2 + t * 9) * 5, -6 + Math.cos(i * 3) * 4, 2.5); return; }
    patas(g, [-2.5, 2.5], -3, 3, e.anim * 10, '#2a1c14', 2);
    g.fillStyle = '#6a4a30'; ellipse(g, 0, -6, 5.5, 5);
    g.fillStyle = '#c8b08a'; ellipse(g, .8, -5, 3.2, 3.6);
    g.fillStyle = '#6a4a30'; circle(g, 3, -11, 3.4);
    g.fillStyle = '#1a120c'; ellipse(g, 3.8, -11, 2.4, 1.3); ojos(g, 4.6, -11.2, '255,230,150', .4, 1.6);
    g.fillStyle = '#6a4a30'; circle(g, 1, -14, 1.1); circle(g, 4.8, -14, 1.1);
    g.fillStyle = '#4a3020'; ellipse(g, -6, -4, 3, 2, .5); g.fillStyle = '#2a1c14'; g.fillRect(-8, -5.5, 1, 3);
    g.fillStyle = '#c8b070'; g.save(); g.translate(-3, -12.5); g.rotate(-.4); g.fillRect(-2.5, -.5, 5, 1); g.restore();   // hoja en la cabeza
  } });

B('avispa', { nombre: 'Avispa', kanji: '蜂', zona: 'bosque', w: 6, h: 6, hp: 1, tipo: 'avispa', vuelaDibujo: true, persigue: true, vel: 30, velP: 70, vista: 110, erratico: true, giro: 3, amp: 6, rango: 30,
  dibujar(g, e, t) {
    g.translate(0, -3);
    g.fillStyle = 'rgba(230,240,255,.5)'; const a = Math.sin(t * 60) * .6; ellipse(g, -.5, -2.2, 2.2, 1, a); ellipse(g, .8, -2.2, 2, .9, -a);
    g.fillStyle = '#e8b030'; ellipse(g, -1, 0, 2.8, 1.8);
    g.fillStyle = '#1a140a'; g.fillRect(-2.6, -1.6, .8, 3.2); g.fillRect(-1, -1.7, .8, 3.4);
    g.fillStyle = '#1a140a'; circle(g, 2.3, -.2, 1.4); g.beginPath(); g.moveTo(-3.6, -.4); g.lineTo(-5.5, .2); g.lineTo(-3.6, .7); g.fill();
  } });

// ================= Cuevas del pozo =================
B('murcielago', { nombre: 'Murciélago', kanji: '蝙蝠', zona: 'cuevas', w: 10, h: 7, hp: 1, tipo: 'murcielago', vuelaDibujo: true, luego: 'vuela', persigue: true, vel: 20, velP: 75, vista: 140, erratico: true, giro: 2.5, suelta: 40,
  dibujar(g, e, t) {
    if (e.st === 'colgado') {
      g.translate(0, -e.h); g.fillStyle = '#1e1824'; ellipse(g, 0, 3.5, 2.4, 3.4);
      g.beginPath(); g.moveTo(-2.4, 1); g.quadraticCurveTo(-3.5, 4, -1.5, 7); g.lineTo(1.5, 7); g.quadraticCurveTo(3.5, 4, 2.4, 1); g.fill();
      ojos(g, .8, 5.8, '255,80,80', .35, 1.6); return;
    }
    g.translate(0, -3.5); const a = Math.sin(e.anim * 16);
    g.fillStyle = '#1e1824'; ellipse(g, 0, 0, 2.4, 2.8);
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 1.5, -1); g.quadraticCurveTo(s * 5, -4 * a - 2, s * 8, -1 - 3 * a); g.lineTo(s * 6.5, 1); g.lineTo(s * 4.5, .2); g.lineTo(s * 3, 1.5); g.closePath(); g.fill(); }
    g.beginPath(); g.moveTo(-1.4, -2); g.lineTo(-1.6, -4); g.lineTo(-.4, -2.6); g.moveTo(1.4, -2); g.lineTo(1.6, -4); g.lineTo(.4, -2.6); g.fill();
    ojos(g, 1, -.6, '255,80,80', .35, 1.8);
  } });

B('arana', { nombre: 'Tsuchigumo chica', kanji: '土蜘蛛', zona: 'cuevas', w: 12, h: 8, hp: 2, tipo: 'arana', vuelaDibujo: true, luego: 'patrulla', vel: 36, persigue: true, embiste: true, alcance: 46, prep: .3, velAtq: 150, atq: .25, suelta: 26,
  dibujar(g, e, t) {
    const colg = e.st === 'colgado';
    if (colg) { g.strokeStyle = 'rgba(220,220,230,.5)'; g.lineWidth = .3; g.beginPath(); g.moveTo(0, -e.h); g.lineTo(0, -e.h - 8); g.stroke(); g.scale(1, -1); g.translate(0, e.h); }
    const ph = e.anim * 14;
    g.strokeStyle = '#1c1418'; g.lineWidth = .9;
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
      const x0 = s * (1 + i * .6), sw = Math.sin(ph + i * 1.3 + (s > 0 ? 0 : 2)) * 1.2;
      g.beginPath(); g.moveTo(x0, -4); g.lineTo(x0 + s * (3 + i * .8), -6.5 + sw); g.lineTo(x0 + s * (4.5 + i * 1.2), 0); g.stroke();
    }
    g.fillStyle = '#2a1e24'; ellipse(g, -1.5, -4.5, 4, 3); g.fillStyle = '#7a3a2a'; ellipse(g, -2, -5, 1.6, 1);
    g.fillStyle = '#1c1418'; circle(g, 2.5, -4, 2);
    ojos(g, 3.6, -4.6, '255,60,60', .3, .9); ojos(g, 3.3, -3.6, '255,60,60', .25, .9);
  } });

B('colmena', { nombre: 'Onibi de colmena', kanji: '群鬼火', zona: 'cuevas', w: 12, h: 12, hp: 3, tipo: 'onibi', vuelaDibujo: true, persigue: true, vel: 18, velP: 34, vista: 130, giro: 1.2, luz: 70, luzRgb: '110,220,190',
  dibujar(g, e, t) {
    g.translate(0, -6); g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const a = t * 2.5 + i * TAU / 3 + e.anim, x = Math.cos(a) * 4, y = Math.sin(a) * 3, fl = Math.sin(t * 14 + i) * .5;
      g.fillStyle = 'rgba(127,214,194,.85)'; g.beginPath(); g.moveTo(x, y - 6 - fl); g.bezierCurveTo(x + 3, y - 3, x + 3.6, y + 1.5, x, y + 3); g.bezierCurveTo(x - 3.6, y + 1.5, x - 3, y - 3, x, y - 6 - fl); g.fill();
      g.fillStyle = 'rgba(228,255,247,.95)'; ellipse(g, x, y + .5, 1.6, 2);
    }
    g.restore();
  } });

B('gusano', { nombre: 'Gusano de ceniza', kanji: '灰蟲', zona: 'cuevas', w: 14, h: 7, hp: 3, tipo: 'gusano', vista: 140, vel: 22, persigue: true, oculto: true, despierta: 40, surge: .5, embiste: true, alcance: 40, prep: .35, velAtq: 140, atq: .3,
  dibujar(g, e, t) {
    if (e.st === 'oculto') { g.fillStyle = '#4a4040'; for (let i = 0; i < 4; i++) circle(g, -5 + i * 3.4, -.5 - Math.abs(Math.sin(t * 2 + i)) * .8, 1.4); return; }
    const k = e.st === 'surge' ? 1 - e.stT / .5 : 1, ph = e.anim * 7;
    for (let i = 0; i < 7; i++) {
      const x = -7 + i * 2.2, y = -2.5 - Math.max(0, Math.sin(ph - i * .7)) * 2 * k - (i === 6 ? 1.5 : 0);
      g.fillStyle = i % 2 ? '#5a504c' : '#6e6460'; circle(g, x, y + (1 - k) * 4, 2.6 - Math.abs(i - 3) * .15);
    }
    g.fillStyle = '#3a2e2c'; circle(g, 7.5, -4 + (1 - k) * 4, 1.6);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,120,60,.9)'; circle(g, 8.3, -4.2 + (1 - k) * 4, .7); g.restore();
  } });

B('minero', { nombre: 'Minero hueco', kanji: '坑夫', zona: 'cuevas', w: 12, h: 14, hp: 3, tipo: 'minero', vel: 16, vista: 150, cdAtq: 1.8, luz: 50, luzRgb: '255,190,110',
  dibujar(g, e, t) {
    const ph = e.anim * 6, at = e.st === 'ataque', prep = e.st === 'prepara';
    patas(g, [-1.5, 1.5], -5.5, 5.5, ph, '#2a2420', 2.2);
    g.fillStyle = '#4a4038'; g.beginPath(); g.moveTo(-4, -5); g.quadraticCurveTo(-4.5, -12, 0, -12); g.quadraticCurveTo(4, -12, 3.5, -5); g.fill();
    g.fillStyle = '#d8d0c0'; circle(g, 1.5, -13.4, 2.4);   // calavera
    g.fillStyle = '#1a1414'; circle(g, 2.6, -13.6, .7); circle(g, .9, -13.6, .6); g.fillRect(1.2, -12, 2, .4);
    g.fillStyle = '#5a4a30'; g.beginPath(); g.ellipse(1.2, -15, 3.2, 1.2, 0, Math.PI, 0); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 3.6, -15.4, 6, '255,190,110', .8); g.restore();
    g.save(); g.translate(2, -9); g.rotate(prep ? -2.2 : at ? .8 : -.3);
    g.strokeStyle = '#6a4a2c'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(8, 0); g.stroke();
    g.strokeStyle = '#9a9aa8'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(8, -3.5); g.quadraticCurveTo(10, 0, 8, 3.5); g.stroke(); g.restore();
  } });

// ================= Arrozales anegados =================
B('kakashi', { nombre: 'Espantapájaros kakashi', kanji: '案山子', zona: 'arrozales', w: 12, h: 18, hp: 3, tipo: 'kakashi', firme: true, alcance: 40, golpe: [16, 8], cdAtq: 1.5,
  dibujar(g, e, t) {
    const gira = e.st === 'ataque' ? e.anim * 30 : e.st === 'prepara' ? Math.sin(t * 40) * .1 : Math.sin(t * 1.5) * .05;
    g.fillStyle = '#5a4028'; g.fillRect(-.7, -12, 1.4, 12);
    g.save(); g.translate(0, -11); g.scale(Math.cos(gira), 1);
    g.fillStyle = '#5a4028'; g.fillRect(-8, -.6, 16, 1.2);
    g.fillStyle = '#c8b070'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 7, -1); g.lineTo(s * 9.5, -2.5); g.lineTo(s * 9.5, 2.5); g.closePath(); g.fill(); }
    g.fillStyle = '#4a5a8a'; g.beginPath(); g.moveTo(-4, -1.5); g.lineTo(4, -1.5); g.lineTo(3, 6); g.lineTo(-3, 6); g.fill();
    g.fillStyle = '#8a3a2a'; g.fillRect(-3.5, 1, 7, 1);
    g.restore();
    g.fillStyle = '#e8dcc0'; circle(g, 0, -14, 2.6);
    g.fillStyle = '#1a1414'; g.fillRect(-1.4, -14.5, .9, .9); g.fillRect(.6, -14.5, .9, .9); g.fillRect(-1, -12.8, 2, .4);
    g.fillStyle = '#c8a860'; g.beginPath(); g.moveTo(-6, -15.4); g.quadraticCurveTo(0, -20, 6, -15.4); g.quadraticCurveTo(0, -16.5, -6, -15.4); g.fill();
    if (e.st === 'prepara') ojos(g, .9, -14, '255,90,60', .45, 2);
  } });

B('langosta', { nombre: 'Langosta', kanji: '蝗', zona: 'arrozales', w: 6, h: 5, hp: 1, tipo: 'langosta', persigue: true, vel: 40, vista: 150, erratico: true, giro: 2.4, amp: 14, rango: 70,
  dibujar(g, e, t) {
    g.translate(0, -2.5);
    g.fillStyle = 'rgba(220,230,180,.45)'; const a = Math.sin(t * 50) * .5; ellipse(g, -1, -1.5, 3, 1, a);
    g.fillStyle = '#7a8a3a'; ellipse(g, 0, 0, 3.2, 1.3);
    g.fillStyle = '#5a6a2a'; circle(g, 2.8, -.3, 1.2);
    g.strokeStyle = '#5a6a2a'; g.lineWidth = .5; g.beginPath(); g.moveTo(-1, .8); g.lineTo(-3, 2.5); g.lineTo(-4, 1); g.stroke();
    ojos(g, 3.3, -.6, '30,30,20', .3, 0);
  } });

B('garza', { nombre: 'Garza', kanji: '鷺', zona: 'arrozales', w: 14, h: 12, hp: 2, tipo: 'garza', vel: 24, vista: 130, velAtq: 240, cdAtq: 2,
  dibujar(g, e, t) {
    const at = e.st === 'ataque' || e.st === 'prepara', a = at ? .3 : Math.sin(e.anim * 6) * .9;
    g.translate(0, -6); if (at) g.rotate(.5);
    g.fillStyle = '#e8ecf0'; ellipse(g, 0, 0, 5.5, 2.6);
    g.strokeStyle = '#e8ecf0'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(4, -1); g.quadraticCurveTo(7, -5, 5.5, -6.5); g.stroke();
    g.fillStyle = '#e8ecf0'; circle(g, 6, -6.6, 1.4);
    g.fillStyle = '#e0b040'; g.beginPath(); g.moveTo(7, -7); g.lineTo(12, -6); g.lineTo(7, -6); g.fill();
    g.fillStyle = '#1a1a20'; g.fillRect(5.2, -7.8, 3, .4); ojos(g, 6.5, -6.9, '255,220,80', .3, 0);
    g.strokeStyle = '#2a2a30'; g.lineWidth = .6; g.beginPath(); g.moveTo(-2, 2); g.lineTo(-6, 6); g.moveTo(0, 2); g.lineTo(-4, 6.5); g.stroke();
    for (const s of [-1, 1]) { g.save(); g.scale(1, s); g.rotate(a * s * .6); g.fillStyle = '#d0d8e0'; g.beginPath(); g.moveTo(1, -1); g.quadraticCurveTo(-2, -10, -9, -8); g.quadraticCurveTo(-5, -3, -4, 0); g.fill(); g.restore(); }
  } });

B('rana', { nombre: 'Rana gigante', kanji: '蛙', zona: 'arrozales', w: 14, h: 10, hp: 3, tipo: 'salta', vel: 120, salto: 360, vista: 150, cdSalto: 1.3, golpe: [6, 8],
  dibujar(g, e, t) {
    const aire = e.aire, inf = e.st === 'base' && !aire ? Math.max(0, Math.sin(t * 4)) : 0;
    g.fillStyle = '#3a6a3a';
    if (aire) { g.fillRect(-7, -3, 4, 1.5); g.fillRect(-8.5, -2, 3, 1.5); } else { ellipse(g, -4, -2, 3.4, 2.2); }
    g.fillStyle = '#4a7a40'; ellipse(g, 0, -5, 6.5, 4.6);
    g.fillStyle = '#c8d090'; ellipse(g, 2, -3, 4, 2.4 + inf);
    g.fillStyle = '#4a7a40'; circle(g, 3.5, -9, 2.2); circle(g, .2, -9.2, 2);
    g.fillStyle = '#e0d060'; circle(g, 3.8, -9.3, 1.3); g.fillStyle = '#1a1a10'; g.fillRect(3.4, -9.6, 1.2, .6);
    g.fillStyle = '#2a4a2a'; g.fillRect(3, -4.5, 3.5, .5);
    g.fillStyle = '#2a4a24'; for (let i = 0; i < 4; i++) circle(g, -3 + i * 2, -7 + (i % 2), .6);
  } });

function dibujarKappa(piel, viejo) {
  return function (g, e, t) {
    const ph = e.anim * 7;
    patas(g, [-1.6, 1.6], -5, 5, e.aire ? 0 : ph, '#2a4a30', 2.2);
    g.fillStyle = '#6a5a3a'; ellipse(g, -2.8, -8, 3.6, 4.6);   // caparazón
    g.strokeStyle = '#3a3020'; g.lineWidth = .4; g.beginPath(); g.moveTo(-5, -10); g.lineTo(-1, -6); g.moveTo(-5, -6); g.lineTo(-1, -10); g.stroke();
    g.fillStyle = piel; ellipse(g, .6, -8, 3.6, 4.2);
    g.fillStyle = piel; circle(g, 1.8, -13.2, 3);
    g.fillStyle = '#c8d8d0'; ellipse(g, 1.6, -15.6, 2.4, .8);   // el plato con agua
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(150,220,240,.5)'; ellipse(g, 1.6, -15.8, 1.8, .4); g.restore();
    g.fillStyle = '#3a2a20'; for (let i = -2; i <= 2; i++) g.fillRect(1.6 + i * 1.2 - .3, -15.6, .6, 1.8);
    g.fillStyle = '#d0a040'; g.beginPath(); g.moveTo(3.8, -13); g.lineTo(6.5, -12.4); g.lineTo(3.8, -11.6); g.fill();
    ojos(g, 3.4, -13.8, '255,230,120', .4, 1.4);
    if (viejo) { g.fillStyle = '#d8d8d0'; g.beginPath(); g.moveTo(3, -11.6); g.lineTo(2, -8); g.lineTo(4, -11); g.fill(); }
    g.strokeStyle = piel; g.lineWidth = 1.2; g.beginPath(); g.moveTo(2, -9); g.lineTo(e.aire || e.st === 'ataque' ? 7 : 4.5, e.aire ? -12 : -6); g.stroke();
  };
}
B('kappa', { nombre: 'Kappa', kanji: '河童', zona: 'arrozales', w: 12, h: 14, hp: 3, tipo: 'kappa', plato: true, vel: 22, vista: 150, cdAtq: 1.3,
  dibujar: dibujarKappa('#4a8a5a', false) });

// ================= r7 ítem 1: escudero de la guardia (gramática nueva) =================
// Un común que cambia el ritmo: avanza detrás de un tate (mampara de madera) que para TODO tajo de frente (chispa y nada de daño);
// cuando está a tiro empuja con el escudo (aviso corto) y queda abierto .85 s. Se lo vence por encima (pogo ↓ o tajo ↑), por la espalda
// (saltándole encima) o castigando la ventana después del empujón. Reusa el motor «samurai» sin el contragolpe.
function dibujarEscudero(g, e, t) {
  dibujarSamurai('#5a4a38', '#d0b070', false)(g, e, t);   // armadura de bronce claro: se separa de las casas oscuras y de la roca
  const bash = e.st === 'ataque', baja = e.st === 'abierto', prep = e.st === 'prepara';
  g.save();
  const x = bash ? 8 : prep ? 5.4 : baja ? 1.2 : 6, y0 = baja ? -8 : -19, h = baja ? 8 : 19, w = baja ? 6 : 4.6;
  g.fillStyle = '#2a1c10'; g.fillRect(x - .5, y0 - .5, w + 1, h + 1);                       // marco oscuro: el tate se lee como pieza aparte
  g.fillStyle = baja ? '#6a5030' : '#a77c44'; g.fillRect(x, y0, w, h);
  g.fillStyle = baja ? '#7a6038' : '#c9a060'; for (let k = 0; k < 3; k++) g.fillRect(x + .4 + k * (w / 3), y0 + .4, w / 3 - .5, h - .8);   // tablas claras
  g.fillStyle = '#2a1c10'; g.fillRect(x, y0 + h * .3, w, .8); g.fillRect(x, y0 + h * .68, w, .8);   // travesaños
  if (!baja) { g.fillStyle = C.shu; g.beginPath(); g.arc(x + w / 2, y0 + h * .5, 1.7, 0, TAU); g.fill(); g.fillStyle = '#f4e6c8'; g.beginPath(); g.arc(x + w / 2, y0 + h * .5, .6, 0, TAU); g.fill(); }
  if (baja) { g.fillStyle = 'rgba(255,230,140,.9)'; g.fillRect(x - 1, y0 - 3, 1.2, 2.4); g.fillRect(x + w - .2, y0 - 3, 1.2, 2.4); }   // ventana abierta: dos marcas amarillas sobre el escudo caído
  if (bash) { g.globalCompositeOperation = 'lighter'; softGlow(g, x + w + 1, y0 + h * .5, 7, '255,210,140', .35); }
  g.restore();
}
B('escudero', { nombre: 'Escudero de la guardia', kanji: '盾', zona: 'aldea', w: 12, h: 15, hp: 4, tipo: 'samurai', vel: 18, vista: 150, guardia: true, contra: false, alcance: 28, prep: .65, cdAtq: 1.5,
  finta: true, cdVar: .45,   // r9 ítem 3: espera con ±0,45 s y a veces finta
  sfxPrep: 'tate:prepara', sfxAtq: 'e:empuje', sfxAbre: 'tate:abre', sfxBloq: 'tate:para',   // r8 ítem 2: voz propia (madera, no metal)
  dibujar: dibujarEscudero });
