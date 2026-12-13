/* ---------- Bestias del castillo y la montaña: Ciudad, Muralla, Forja, Paso nevado, Santuario,
   Aldea sumergida, Del otro lado y Mil torii (motor en 46-bestiario.js; dibujos provisorios) ---------- */

// ================= Ciudad del castillo =================
function dibujarSamurai(armadura, adorno, pesado) {
  return function (g, e, t) {
    const ph = e.anim * (pesado ? 5 : 7), at = e.st === 'ataque' || (e.st === 'contra' && e.stT <= .22), prep = e.st === 'prepara' || (e.st === 'contra' && e.stT > .22), abierto = e.st === 'abierto';
    const s = pesado ? 1.2 : 1; g.scale(s, s);
    patas(g, [-1.7, 1.7], -5.5, 5.5, e.st === 'base' ? ph : 0, '#141018', 2.6);
    g.fillStyle = armadura; g.beginPath(); g.moveTo(-4.4, -5); g.lineTo(-3.8, -12); g.lineTo(3.8, -12); g.lineTo(4.4, -5); g.fill();
    g.fillStyle = adorno; for (let k = 0; k < 3; k++) g.fillRect(-4, -11 + k * 2.2, 8, .7);
    g.fillStyle = armadura; g.fillRect(-5.6, -12.4, 3, 3.4); g.fillRect(2.6, -12.4, 3, 3.4);   // sode
    g.fillStyle = '#100c10'; ellipse(g, .6, -13.6, 2.4, 1.9); ojos(g, 1.8, -13.8, '255,200,90', .4, 1.6);
    g.fillStyle = armadura; g.beginPath(); g.moveTo(-3.6, -14.4); g.quadraticCurveTo(.5, -18.5, 4, -14.4); g.fill();
    g.fillStyle = C.kin; g.beginPath(); g.moveTo(-.5, -16.6); g.lineTo(-3, -20); g.lineTo(.5, -17); g.lineTo(3.5, -20); g.lineTo(1.5, -16.6); g.fill();   // kuwagata
    // katana: en guardia adelante; arriba al preparar; barrido al atacar; caída si está abierto
    g.save(); g.translate(3, -9); g.rotate(prep ? -2.3 : at ? .1 : abierto ? 1.2 : -.6);
    g.fillStyle = '#1a1418'; g.fillRect(-2, -.7, 2.6, 1.4); g.fillStyle = C.kin; g.fillRect(.4, -1.1, .6, 2.2);
    g.fillStyle = '#e8eef5'; g.beginPath(); g.moveTo(1, -.5); g.quadraticCurveTo(7, -1.4, 12, -1.6); g.lineTo(1, .5); g.fill(); g.restore();
    if (e.st === 'base' && e.def.guardia) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 8, -11, 5, '200,220,255', .25); g.restore(); }
  };
}
B('samurai', { nombre: 'Samurái de guardia', kanji: '侍', zona: 'ciudad', w: 12, h: 15, hp: 4, tipo: 'samurai', vel: 20, vista: 150, guardia: true, contra: true, alcance: 30, prep: .7, cdAtq: 1.4,
  dibujar: dibujarSamurai('#2a2438', '#8a5a9a', false) });

B('arcabucero', { nombre: 'Arcabucero', kanji: '鉄砲', zona: 'ciudad', w: 12, h: 14, hp: 2, tipo: 'arcabucero', vel: 18, recto: true, vista: 220, prep: 1.1, recarga: 1.7,
  tiro: { vel: 360, tipo: 'bala', r: 2 }, tiroY: .45,
  dibujar(g, e, t) {
    const prep = e.st === 'prepara';
    g.fillStyle = '#1e1812'; g.fillRect(-2.5, -5.5, 2, 5.5); g.fillRect(.5, -5.5, 2, 5.5);
    g.fillStyle = '#3a3a30'; g.beginPath(); g.moveTo(-4, -5); g.lineTo(-3.4, -11.5); g.lineTo(3.4, -11.5); g.lineTo(4, -5); g.fill();
    g.fillStyle = '#6a6a50'; g.fillRect(-3.6, -9, 7.2, .7);
    g.fillStyle = '#120e0a'; ellipse(g, .6, -13, 2.2, 1.7); ojos(g, 1.6, -13, '255,200,120', .35, 1.5);
    g.fillStyle = '#2a2a3a'; g.beginPath(); g.moveTo(-6.4, -14); g.quadraticCurveTo(0, -17.5, 6.4, -14); g.quadraticCurveTo(0, -13.2, -6.4, -14); g.fill();
    g.save(); g.translate(1, -8); g.rotate(prep ? 0 : .5);
    g.fillStyle = '#4a3020'; g.fillRect(-4, -1, 6, 2); g.fillStyle = '#2a2a30'; g.fillRect(1, -.6, 11, 1.2);
    if (prep) { g.globalCompositeOperation = 'lighter'; const fl = .6 + Math.sin(t * 30) * .3; softGlow(g, 0, -1.4, 4, '255,140,60', fl); g.fillStyle = '#ffd080'; circle(g, 0, -1.4, .5); }
    g.restore();
  } });

B('ninja', { nombre: 'Ninja', kanji: '忍者', zona: 'ciudad', w: 10, h: 14, hp: 3, tipo: 'ninja2', vel: 34, vista: 150, cdAtq: 1.6,
  dibujar: dibujarNinja('#2c2c42', '#7a4a8a') });

B('sohei', { nombre: 'Monje guerrero', kanji: '僧兵', zona: 'ciudad', w: 13, h: 16, hp: 4, tipo: 'sohei', vel: 20, vista: 150, cdAtq: 1.5,
  dibujar(g, e, t) {
    const ph = e.anim * 6, at = e.st === 'ataque', prep = e.st === 'prepara';
    patas(g, [-1.7, 1.7], -5.5, 5.5, e.st === 'base' ? ph : 0, '#1a1418', 2.6);
    g.fillStyle = '#e8e4d8'; g.beginPath(); g.moveTo(-4.6, -5); g.lineTo(-4, -12.5); g.lineTo(4, -12.5); g.lineTo(4.8, -5); g.fill();
    g.fillStyle = '#3a3040'; g.beginPath(); g.moveTo(-4, -12.5); g.lineTo(4, -12.5); g.lineTo(-1, -5); g.fill();   // kesa
    g.fillStyle = '#e8e4d8'; g.beginPath(); g.arc(.8, -14.5, 3.4, Math.PI * .9, Math.PI * 2.4); g.fill();   // capucha
    g.fillStyle = '#100c10'; g.fillRect(.8, -15.4, 3, 2); ojos(g, 3.2, -14.6, '255,120,80', .35, 1.3);
    g.save(); g.translate(2, -10); g.rotate(prep ? -2.5 : at ? .05 : -.9);
    g.strokeStyle = '#5a3a20'; g.lineWidth = 1; g.beginPath(); g.moveTo(-6, 0); g.lineTo(14, 0); g.stroke();
    g.fillStyle = '#e8eef5'; g.beginPath(); g.moveTo(14, -1); g.quadraticCurveTo(20, -2.8, 22, -.5); g.lineTo(14, 1); g.fill(); g.restore();
  } });

B('farolero', { nombre: 'Farolero', kanji: '灯番', zona: 'ciudad', w: 11, h: 14, hp: 1, tipo: 'alarma', vel: 22, vista: 130, luz: 70, luzRgb: '255,200,120', mon: [8, 12],
  dibujar(g, e, t) {
    const ph = e.anim * (e.st === 'huye' ? 14 : 6), toca = e.st === 'toca';
    patas(g, [-1.5, 1.5], -5.5, 5.5, ph, '#1a1410', 2);
    g.fillStyle = '#5a3a2a'; g.beginPath(); g.moveTo(-3.6, -5); g.lineTo(-3, -11.5); g.lineTo(3, -11.5); g.lineTo(3.6, -5); g.fill();
    g.fillStyle = '#d8b89a'; circle(g, .8, -13, 2.2); g.fillStyle = '#1a1414'; g.fillRect(1.6, -13.4, .6, .6);
    g.fillStyle = '#2a2420'; g.fillRect(-1.6, -15.6, 4.6, 1.2);
    g.strokeStyle = '#3a2a1a'; g.lineWidth = .8; g.beginPath(); g.moveTo(2, -10); g.lineTo(5, toca ? -16 : -12); g.stroke();
    const lx = 6, ly = (toca ? -17 : -13) + Math.sin(t * 4) * .6;
    g.strokeStyle = '#3a2a1a'; g.lineWidth = .3; g.beginPath(); g.moveTo(5, toca ? -16 : -12); g.lineTo(lx, ly - 2.5); g.stroke();
    farolPapel(g, lx, ly, 2, true);
    if (toca) { g.fillStyle = C.shu; g.font = `700 8px ${SERIF}`; g.textAlign = 'center'; g.fillText('!', 0, -20 + Math.sin(t * 20)); }
  } });

B('perro-guardia', { nombre: 'Perro guardián', kanji: '番犬', zona: 'ciudad', w: 16, h: 10, hp: 3, vel: 26, tipo: 'cazador', vista: 130, prep: .3, velAtq: 210, salta: 60, saltoV: 300, cdAtq: 1.3,
  dibujar: dibujarPerro('#3a3024', '#c8b090') });

// ================= Muralla y torre =================
B('tronera', { nombre: 'Arquero de tronera', kanji: '狭間', zona: 'muralla', w: 12, h: 14, hp: 2, tipo: 'tronera', firme: true, vista: 200, prep: .6, cdAtq: 1.8,
  tiro: { vel: 230, arco: 20, g: 80, tipo: 'flecha', n: 2 },
  dibujar(g, e, t) {
    const asoma = e.st === 'prepara' ? 1 : .35 + Math.sin(e.anim) * .1;
    g.fillStyle = '#3a3c54'; g.fillRect(-6, -14, 12, 14);   // el muro con la tronera
    g.fillStyle = '#2a2c40'; for (let k = 0; k < 3; k++) g.fillRect(-6, -14 + k * 4.7, 12, .5);
    g.fillStyle = '#08080e'; g.fillRect(-1.6, -12, 3.2, 8);
    g.save(); g.beginPath(); g.rect(-1.6, -12, 3.2, 8); g.clip();
    ojos(g, .9, -9.5 + (1 - asoma), '255,90,60', .4, 1.5); g.restore();
    if (e.st === 'prepara') { g.strokeStyle = '#c8b088'; g.lineWidth = .8; g.beginPath(); g.moveTo(0, -8); g.lineTo(5, -8); g.stroke(); }
  } });

B('acorazado', { nombre: 'Samurái acorazado', kanji: '鎧武者', zona: 'muralla', w: 14, h: 16, hp: 6, tipo: 'acorazado', vel: 14, vista: 160, guardia: true, firme: true, cdAtq: 1.6,
  dibujar: dibujarSamurai('#1e2236', '#c8382a', true) });

B('halcon', { nombre: 'Halcón de cetrería', kanji: '鷹', zona: 'muralla', w: 12, h: 8, hp: 2, tipo: 'halcon', picada: true, vel: 36, vista: 160, velAtq: 280, cdAtq: 1.5, vuelaDibujo: true,
  dibujar: dibujarCuervo('#5a4030', '#7a5a40', '255,220,80') });

// ================= Forja de Kanemori =================
B('salamandra', { nombre: 'Salamandra', kanji: '火蜥蜴', zona: 'forja', w: 14, h: 6, hp: 2, tipo: 'salamandra', vista: 150, vel: 30, persigue: true, golpe: [14, 6], alcance: 30, prep: .4, atq: .35, cdAtq: 1.4, luz: 50, luzRgb: '255,130,50',
  dibujar(g, e, t) {
    const ph = e.anim * 10;
    patas(g, [-4, -2, 3, 5], -3, 3, ph, '#3a1408', 1.3);
    g.fillStyle = '#c84a1a'; ellipse(g, 0, -3.5, 6, 2.2);
    g.fillStyle = '#ff9a3a'; for (let i = 0; i < 4; i++) circle(g, -4 + i * 2.6, -4.6, .6);
    g.fillStyle = '#c84a1a'; ellipse(g, 6.5, -3.8, 2.6, 1.7);
    g.strokeStyle = '#c84a1a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-5.5, -3.2); g.quadraticCurveTo(-9, -2 + Math.sin(ph) * 1.5, -11, -4); g.stroke();
    ojos(g, 7.6, -4.4, '255,240,150', .35, 0);
    if (e.st === 'ataque') { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { softGlow(g, 9 + i * 2.4, -4 + Math.sin(t * 40 + i) * 1.2, 4, '255,150,60', .7); } g.restore(); }
  } });

B('golem', { nombre: 'Gólem de escoria', kanji: '鉄塊', zona: 'forja', w: 16, h: 18, hp: 8, tipo: 'golem', vista: 150, vel: 12, persigue: true, firme: true, golpe: [18, 14], alcance: 30, prep: .8, atq: .3, cdAtq: 2, luz: 40, luzRgb: '255,110,40',
  dibujar(g, e, t) {
    const ph = e.anim * 4, prep = e.st === 'prepara', at = e.st === 'ataque';
    g.fillStyle = '#2a2622'; g.fillRect(-5, -5, 3.5, 5); g.fillRect(1.5, -5, 3.5, 5);
    g.fillStyle = '#3a3430'; g.beginPath(); g.moveTo(-7, -5); g.lineTo(-6, -15); g.lineTo(5, -16); g.lineTo(7, -5); g.fill();
    g.fillStyle = '#4a423c'; ellipse(g, 0, -17, 3.6, 2.6);
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,${110 + Math.sin(t * 3) * 30 | 0},40,.9)`; g.lineWidth = .6;
    g.beginPath(); g.moveTo(-4, -13); g.lineTo(-1, -10); g.lineTo(-3, -7); g.moveTo(2, -14); g.lineTo(4, -9); g.stroke();
    softGlow(g, 1.5, -17.2, 4, '255,140,60', .9); g.restore();
    g.save(); g.translate(5, -12); g.rotate(prep ? -2 : at ? .6 : -.2 + Math.sin(ph) * .1);
    g.fillStyle = '#3a3430'; g.fillRect(0, -2, 9, 4); g.fillStyle = '#4a423c'; ellipse(g, 10, 0, 3.4, 3); g.restore();
  } });

B('oni-herrero', { nombre: 'Oni herrero', kanji: '鬼', zona: 'forja', w: 14, h: 16, hp: 5, tipo: 'oni', vista: 150, vel: 22, persigue: true, golpe: [16, 12], alcance: 28, prep: .55, atq: .25, cdAtq: 1.5,
  dibujar(g, e, t) {
    const ph = e.anim * 6, prep = e.st === 'prepara', at = e.st === 'ataque';
    patas(g, [-2, 2], -5.5, 5.5, e.st === 'base' ? ph : 0, '#6a1a14', 3);
    g.fillStyle = '#a8301e'; g.beginPath(); g.moveTo(-5, -5); g.quadraticCurveTo(-6, -13, 0, -13); g.quadraticCurveTo(6, -13, 5, -5); g.fill();
    g.fillStyle = '#3a2a1a'; g.fillRect(-5, -7, 10, 2.5);   // mandil de cuero
    g.fillStyle = '#a8301e'; circle(g, 1.5, -15, 3.2);
    g.fillStyle = '#e8dcc0'; g.beginPath(); g.moveTo(-.5, -17.5); g.lineTo(-1.5, -21); g.lineTo(.8, -18); g.fill(); g.beginPath(); g.moveTo(3, -17.8); g.lineTo(4.4, -21); g.lineTo(4.2, -17.4); g.fill();
    g.fillStyle = '#1a0a08'; g.fillRect(1.6, -13.8, 3, .8); g.fillStyle = '#f0e8d8'; g.fillRect(2, -13.8, .5, .8); g.fillRect(3.6, -13.8, .5, .8);
    ojos(g, 3.4, -15.6, '255,230,90', .5, 2);
    g.save(); g.translate(3.5, -10); g.rotate(prep ? -2.4 : at ? .9 : -.4);
    g.fillStyle = '#5a3a20'; g.fillRect(0, -.6, 9, 1.2); g.fillStyle = '#3a3a44'; g.fillRect(8, -3, 4, 6); g.restore();
  } });

B('chispa', { nombre: 'Chispa viva', kanji: '火花', zona: 'forja', w: 5, h: 5, hp: 1, tipo: 'chispa', vuelaDibujo: true, persigue: true, vel: 40, velP: 95, vista: 120, erratico: true, giro: 3, amp: 12, luz: 46, luzRgb: '255,180,80',
  dibujar(g, e, t) {
    g.translate(0, -2.5); g.save(); g.globalCompositeOperation = 'lighter';
    softGlow(g, 0, 0, 6, '255,170,70', .9);
    g.strokeStyle = '#ffe0a0'; g.lineWidth = .6;
    for (let i = 0; i < 4; i++) { const a = t * 12 + i * 1.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 3.5, Math.sin(a) * 3.5); g.stroke(); }
    g.fillStyle = '#fff8e0'; circle(g, 0, 0, 1.2); g.restore();
  } });

// ================= Paso nevado =================
B('lobo', { nombre: 'Lobo de nieve', kanji: '狼', zona: 'paso', w: 16, h: 10, hp: 3, vel: 30, tipo: 'cazador', vista: 140, prep: .3, velAtq: 230, salta: 66, saltoV: 320, cdAtq: 1.2,
  dibujar: dibujarPerro('#c8d0dc', '#e8eef5') });

B('karasu', { nombre: 'Karasu-tengu', kanji: '烏天狗', zona: 'paso', w: 12, h: 14, hp: 3, tipo: 'karasu', vuela: true, vel: 20, vista: 180, prep: .55, cdAtq: 2,
  tiro: { vel: 190, tipo: 'viento', r: 3.5, n: 3 }, vuelaDibujo: true,
  dibujar(g, e, t) {
    const a = Math.sin(e.anim * 8) * .7, prep = e.st === 'prepara';
    for (const s of [-1, 1]) { g.save(); g.translate(-1, -10); g.scale(-1, s); g.rotate(a * s * .5 - .3); g.fillStyle = '#1a1822'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4, -9, 10, -7); g.quadraticCurveTo(6, -3, 5, 1); g.fill(); g.restore(); }
    g.fillStyle = '#2a2a3c'; g.beginPath(); g.moveTo(-3.6, -2); g.lineTo(-3, -11); g.lineTo(3, -11); g.lineTo(3.6, -2); g.fill();
    g.fillStyle = '#e8dcc0'; g.fillRect(-3.4, -8, 6.8, 1);
    g.fillStyle = '#1a1822'; circle(g, .6, -13, 2.6);
    g.fillStyle = '#3a3a44'; g.beginPath(); g.moveTo(2.5, -13.6); g.lineTo(6.5, -12.6); g.lineTo(2.5, -11.8); g.fill();
    g.fillStyle = '#1a1414'; g.fillRect(-.8, -16.2, 2.6, 1.4);   // tokin
    ojos(g, 2, -13.6, '255,220,90', .35, 1.2);
    g.save(); g.translate(3, -8); g.rotate(prep ? -1.6 : -.2 + Math.sin(t * 3) * .2);
    g.fillStyle = '#5a3a20'; g.fillRect(0, -.4, 3, .8); g.fillStyle = '#c8a050'; g.beginPath(); g.moveTo(3, 0); g.lineTo(9, -3); g.lineTo(9, 3); g.fill(); g.restore();   // abanico de plumas
  } });

B('monje-helado', { nombre: 'Monje congelado', kanji: '凍僧', zona: 'paso', w: 12, h: 15, hp: 4, tipo: 'helado', vista: 170, vel: 18, persigue: true, oculto: true, despierta: 44, surge: .9, golpe: [14, 10], alcance: 26, prep: .5, atq: .25,
  dibujar(g, e, t) {
    const hielo = e.st === 'oculto' || e.st === 'surge';
    if (e.st === 'surge') g.translate(Math.sin(t * 50) * .8, 0);
    const ph = e.anim * 5;
    patas(g, [-1.6, 1.6], -5.5, 5.5, hielo ? 0 : ph, hielo ? '#8aa8c8' : '#2a2a38', 2.4);
    g.fillStyle = hielo ? '#9ab8d8' : '#4a4a5c'; g.beginPath(); g.moveTo(-4.4, -5); g.lineTo(-3.8, -12.5); g.lineTo(3.8, -12.5); g.lineTo(4.4, -5); g.fill();
    g.fillStyle = hielo ? '#b8d0e8' : '#d8c8b0'; circle(g, .6, -14.2, 2.6);
    g.fillStyle = hielo ? '#c8dcf0' : '#2a2430'; g.beginPath(); g.moveTo(-5.5, -15.6); g.quadraticCurveTo(.6, -19.5, 6.5, -15.6); g.lineTo(-5.5, -15.6); g.fill();   // sombrero de paja helado
    if (hielo) { g.fillStyle = 'rgba(220,240,255,.5)'; g.fillRect(-4.6, -16, 9.6, 16); g.fillStyle = '#e8f4ff'; g.beginPath(); g.moveTo(-4, -16); g.lineTo(-3, -12); g.lineTo(-2, -16); g.fill(); }
    else ojos(g, 1.8, -14.4, '140,220,255', .4, 1.5);
    if (!hielo) { g.strokeStyle = '#6a5a40'; g.lineWidth = 1; g.beginPath(); g.moveTo(3, -10); g.lineTo(e.st === 'ataque' ? 14 : 6, e.st === 'prepara' ? -16 : -7); g.stroke(); }   // shakujō
  } });

B('bola', { nombre: 'Bola de nieve', kanji: '雪玉', zona: 'paso', w: 14, h: 14, hp: 3, tipo: 'rueda', vel: 80, firme: true,
  dibujar(g, e, t) {
    g.translate(0, -7); g.rotate(e.x * .12);
    g.fillStyle = '#e8eef8'; circle(g, 0, 0, 7);
    g.fillStyle = '#c8d4e8'; circle(g, 2, 2, 4.4);
    g.fillStyle = '#5a4a3a'; g.fillRect(-1, -6, 2, 3); g.fillRect(3, -1, 2.5, 1.5);   // ramas y piedras que se llevó
    g.fillStyle = '#7a7a80'; circle(g, -4, 2, 1.2);
  } });

B('yama-oni', { nombre: 'Yama-oni de los picos', kanji: '山鬼', zona: 'paso', w: 18, h: 20, hp: 12, tipo: 'yeti', vista: 150, vel: 18, persigue: true, firme: true, golpe: [18, 14], alcance: 30, prep: .7, atq: .3, cdAtq: 1.8,
  dibujar(g, e, t) {
    const ph = e.anim * 4, prep = e.st === 'prepara', at = e.st === 'ataque';
    patas(g, [-3, 3], -6, 6, e.st === 'base' ? ph : 0, '#b8c0cc', 4);
    g.fillStyle = '#d8dee8'; ellipse(g, 0, -12, 8, 7.5);
    g.fillStyle = '#e8eef5'; for (let i = 0; i < 6; i++) circle(g, -6 + i * 2.4, -18 + Math.sin(i) * 1.5, 2);
    g.fillStyle = '#6a7a8a'; ellipse(g, 4, -14, 2.8, 2.4); ojos(g, 5, -14.6, '80,180,255', .45, 1.8);
    g.fillStyle = '#e8eef5'; g.fillRect(3.4, -12.6, 2.6, .7);
    g.save(); g.translate(5, -12); g.rotate(prep ? -2.6 : at ? .7 : .2 + Math.sin(ph) * .15);
    g.fillStyle = '#d8dee8'; ellipse(g, 6, 0, 6.5, 2.6); g.fillStyle = '#6a7a8a'; circle(g, 12, 0, 2.2); g.restore();
  } });

// ================= Santuario del maestro =================
B('komainu', { nombre: 'Komainu de piedra', kanji: '狛犬', zona: 'santuario', w: 14, h: 12, hp: 5, tipo: 'komainu', vel: 100, salto: 330, vista: 140, cdSalto: 1.4, firme: true, golpe: [8, 10],
  dibujar(g, e, t) {
    const aire = e.aire;
    g.fillStyle = '#6a6a72'; g.fillRect(-5, -4, 3, 4); g.fillRect(2, -4, 3, 4);
    if (aire) g.rotate(-.15);
    g.fillStyle = '#8a8a92'; ellipse(g, 0, -6, 6, 3.6);
    g.fillStyle = '#7a7a82'; circle(g, 4.5, -10, 3.6);
    g.fillStyle = '#5a5a62'; for (let i = 0; i < 5; i++) circle(g, 1.5 + Math.cos(i * 1.3) * 3, -11 + Math.sin(i * 1.3) * 3.4, 1.4);   // melena
    g.fillStyle = '#2a2a30'; g.fillRect(5.6, -8.6, 2.4, 1); g.fillStyle = '#e8e4d8'; g.fillRect(6, -8.6, .5, .8); g.fillRect(7.3, -8.6, .5, .8);
    ojos(g, 6.4, -10.8, '120,255,200', .45, 1.8);
    g.fillStyle = '#7a7a82'; g.beginPath(); g.moveTo(-5.5, -6.5); g.quadraticCurveTo(-9, -12, -6, -12.5); g.quadraticCurveTo(-7, -9, -4, -7.5); g.fill();
    g.strokeStyle = C.shu; g.lineWidth = .7; g.beginPath(); g.moveTo(2, -8.5); g.quadraticCurveTo(4, -6.5, 6.5, -7.5); g.stroke();   // cordón
  } });

B('ofuda', { nombre: 'Ofuda vivo', kanji: '札', zona: 'santuario', w: 8, h: 10, hp: 1, tipo: 'ofuda', vuelaDibujo: true, persigue: true, vel: 18, velP: 40, vista: 140, giro: 1.5, amp: 8,
  dibujar(g, e, t) {
    g.translate(0, -5); g.rotate(Math.sin(t * 4 + e.anim) * .3);
    g.fillStyle = '#efe4c8'; g.fillRect(-3, -5, 6, 10);
    g.fillStyle = C.shu; g.fillRect(-2, -4, 4, 1); g.fillRect(-.4, -3, .8, 6);
    g.fillStyle = '#1a1414'; g.font = `700 3px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('封', 0, 2.5);
    ojos(g, 1, -1.5, '255,60,60', .35, 2);
  } });

function dibujarSombra(cuerpo, ojo) {
  return function (g, e, t) {
    const ph = e.anim * 9, at = e.st === 'ataque';
    g.save(); g.globalAlpha = .85 + Math.sin(t * 6) * .1;
    patas(g, [-1.4, 1.4], -5.5, 5.5, Math.abs(e.vx) > 5 ? ph : 0, cuerpo, 2.2);
    g.fillStyle = cuerpo; g.beginPath(); g.moveTo(-3.6, -5); g.lineTo(-3, -11); g.lineTo(3, -11); g.lineTo(3.6, -5); g.fill();
    circle(g, .5, -12.6, 2.2);
    g.beginPath(); g.moveTo(-5.8, -13.4); g.quadraticCurveTo(.5, -17.2, 6.8, -13.4); g.quadraticCurveTo(.5, -12.4, -5.8, -13.4); g.fill();   // kasa como la tuya
    g.strokeStyle = cuerpo; g.lineWidth = .9; g.beginPath(); g.moveTo(-2, -11); g.quadraticCurveTo(-7, -11 + Math.sin(t * 6) * 2, -10, -9); g.stroke();   // bufanda
    g.save(); g.translate(2.5, -8.5); g.rotate(at ? -.1 : .9); g.fillStyle = cuerpo; g.fillRect(0, -.5, 11, 1); g.restore();
    g.restore();
    ojos(g, 1.8, -12.4, ojo, .4, 1.4);
  };
}
B('sombra', { nombre: 'Discípulo sombra', kanji: '影', zona: 'santuario', w: 10, h: 14, hp: 4, tipo: 'copia', vel: 22, vista: 150, golpe: [14, 8], cdAtq: 1.2,
  dibujar: dibujarSombra('#0a0910', '255,255,255') });

B('sellador', { nombre: 'Monje sellador', kanji: '封僧', zona: 'santuario', w: 12, h: 15, hp: 3, tipo: 'sellador', vel: 12, vista: 190, prep: .8, cdAtq: 2.6,
  tiro: { vel: 85, tipo: 'ofuda', r: 3, guiada: 1.6, vida: 5 },
  dibujar(g, e, t) {
    const prep = e.st === 'prepara';
    g.fillStyle = '#1a1418'; g.fillRect(-2.5, -5.5, 2, 5.5); g.fillRect(.5, -5.5, 2, 5.5);
    g.fillStyle = '#3a2a40'; g.beginPath(); g.moveTo(-4.6, -5); g.lineTo(-3.8, -12.5); g.lineTo(3.8, -12.5); g.lineTo(4.6, -5); g.fill();
    g.fillStyle = C.kin; g.fillRect(-4, -9.5, 8, .8);
    g.fillStyle = '#d8c0a8'; circle(g, .6, -14, 2.6); g.fillStyle = '#1a1414'; g.fillRect(1.2, -14.4, 2, .4);
    g.save(); g.translate(2.5, -10); g.rotate(prep ? -1 : .4);
    g.fillStyle = '#d8c0a8'; g.fillRect(0, -.6, 4, 1.2); g.fillStyle = '#efe4c8'; g.fillRect(3.5, -2.5, 3, 5); g.fillStyle = C.shu; g.fillRect(4.6, -2, .8, 4); g.restore();
    if (prep) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 7, -10, 8, '255,90,60', .4 + Math.sin(t * 20) * .2); g.restore(); }
  } });

// ================= Aldea sumergida =================
B('kappa-viejo', { nombre: 'Kappa anciano', kanji: '老河童', zona: 'sumergida', w: 12, h: 14, hp: 4, tipo: 'kappa', plato: true, vel: 22, vista: 150, cdAtq: 1.3,
  dibujar: dibujarKappa('#3a6a5a', true) });

B('anguila', { nombre: 'Anguila', kanji: '鰻', zona: 'sumergida', w: 18, h: 6, hp: 2, tipo: 'anguila', vuelaDibujo: true, persigue: true, vel: 45, velP: 70, vista: 120, giro: 1.8, amp: 5, ondas: 3, rango: 80, luz: 26, luzRgb: '120,220,230',
  dibujar(g, e, t) {
    g.translate(0, -3); const ph = e.anim * 10;
    for (let i = 0; i < 10; i++) { const x = -9 + i * 2, y = Math.sin(ph - i * .7) * 1.6; g.fillStyle = i % 2 ? '#2a3a3a' : '#344848'; circle(g, x, y, 1.9 - Math.abs(i - 7) * .08); }
    g.fillStyle = '#3a5050'; ellipse(g, 11, Math.sin(ph - 7) * 1.6, 2.6, 1.8);
    ojos(g, 12, Math.sin(ph - 7) * 1.6 - .6, '160,255,240', .35, 0);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(120,230,230,.6)'; for (let i = 0; i < 4; i++) circle(g, -6 + i * 4, Math.sin(ph - i * 2.8) * 1.6 - 1.4, .4); g.restore();
  } });

B('ahogado', { nombre: 'Ahogado', kanji: '溺', zona: 'sumergida', w: 11, h: 14, hp: 3, tipo: 'ahogado', vista: 150, vel: 14, persigue: true, oculto: true, despierta: 50, surge: 1, golpe: [10, 10], alcance: 22, prep: .6, atq: .3,
  dibujar(g, e, t) {
    if (e.st === 'oculto') { g.fillStyle = 'rgba(120,200,210,.35)'; ellipse(g, 0, -1, 6, 1.5); g.fillStyle = '#2a3a3a'; for (let i = 0; i < 3; i++) circle(g, -3 + i * 3, -1, .8); return; }
    const k = e.st === 'surge' ? 1 - e.stT : 1; g.translate(0, (1 - k) * 14);
    const ph = e.anim * 5;
    patas(g, [-1.4, 1.4], -5.5, 5.5, ph, '#1e2a2a', 2);
    g.fillStyle = '#3a5050'; g.beginPath(); g.moveTo(-3.6, -5); g.quadraticCurveTo(-4, -12, 0, -12.5); g.quadraticCurveTo(4, -12, 3.6, -5); g.fill();
    g.fillStyle = '#6a8a88'; circle(g, 1, -13.6, 2.4);
    g.strokeStyle = '#1a2424'; g.lineWidth = .5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-1 + i * .9, -15.6); g.lineTo(-1.4 + i * .9 + Math.sin(t * 2 + i) * .5, -9); g.stroke(); }   // pelo mojado
    ojos(g, 2, -13.4, '180,255,240', .35, 1.4);
    g.strokeStyle = '#3a5050'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(1.5, -10); g.lineTo(6, -9 + Math.sin(ph) * 1.4); g.moveTo(-1, -10); g.lineTo(4, -8); g.stroke();
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(150,230,240,.5)'; circle(g, -2, -14 - (t * 8 % 6), .5); g.restore();
  } });

B('pez', { nombre: 'Pez linterna', kanji: '提灯魚', zona: 'sumergida', w: 12, h: 9, hp: 2, tipo: 'pez', vuelaDibujo: true, persigue: true, vel: 14, velP: 36, vista: 110, giro: 1, amp: 6, luz: 90, luzRgb: '190,255,230',
  dibujar(g, e, t) {
    g.translate(0, -4.5);
    g.fillStyle = '#1a1e2a'; ellipse(g, 0, 0, 6, 4.2);
    g.beginPath(); g.moveTo(-5, 0); g.lineTo(-9, -3 + Math.sin(t * 8)); g.lineTo(-9, 3 + Math.sin(t * 8)); g.fill();
    g.fillStyle = '#e8e8f0'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(3 + i, .8); g.lineTo(3.5 + i, 2.4); g.lineTo(4 + i, .8); g.fill(); }
    g.strokeStyle = '#2a3040'; g.lineWidth = .5; g.beginPath(); g.moveTo(1, -3.8); g.quadraticCurveTo(5, -9, 8, -6); g.stroke();
    g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 8, -5.6, 7, '190,255,230', .9); g.fillStyle = '#f0fff8'; circle(g, 8, -5.6, 1.2); g.restore();
    ojos(g, 3, -1.4, '255,240,200', .5, 0);
  } });

// ================= Del otro lado =================
B('eco', { nombre: 'Eco de tu pasado', kanji: '響', zona: 'abismo', w: 10, h: 14, hp: 3, tipo: 'eco', atraso: .9, vel: 26, vista: 170, golpe: [14, 8], cdAtq: 1, espejo: 1,
  dibujar: dibujarSombra('#e8e0d0', '200,40,50') });

B('nada', { nombre: 'La nada', kanji: '無', zona: 'abismo', w: 14, h: 14, hp: 4, tipo: 'nada', vel: 22, vista: 220, vuelaDibujo: true,
  dibujar(g, e, t) {
    g.translate(0, -7);
    g.fillStyle = '#000000'; g.beginPath();
    for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU, r = 6.5 + Math.sin(a * 3 + t * 2) * 1.2 + Math.sin(a * 5 - t * 3) * .6; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.fill();
    g.strokeStyle = 'rgba(232,224,208,.55)'; g.lineWidth = .5; g.stroke();
    g.strokeStyle = 'rgba(200,40,50,.5)'; g.beginPath(); g.arc(0, 0, 3 + Math.sin(t * 4) * .6, 0, TAU); g.stroke();
  } });

// ================= Mil torii =================
B('sierra', { nombre: 'Sierra de bambú', kanji: '鋸', zona: 'torii', w: 14, h: 14, hp: 1, tipo: 'trampa', vel: 50, rango: 4, invulnerable: true, mon: [0, 0], vuelaDibujo: true,
  dibujar(g, e, t) {
    g.translate(0, -5); g.rotate(t * 12);
    g.fillStyle = '#c8b070';
    for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); g.beginPath(); g.moveTo(0, -4); g.lineTo(2.2, -8); g.lineTo(-1, -6.5); g.fill(); }
    g.fillStyle = '#8a6a3a'; circle(g, 0, 0, 4.5); g.fillStyle = '#3a2a1a'; circle(g, 0, 0, 1.4);
    g.strokeStyle = '#5a4020'; g.lineWidth = .5; g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.stroke();
  } });
