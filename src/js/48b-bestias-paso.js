/* ---------- Bestias propias del Paso nevado (las comunes de la zona eran yama-oni, lobo, monje helado, bola y karasu) ----------
   Reusan los motores de 46-bestiario.js: copo = ofuda (volador), cristal vivo = gólem, cabra = rana (salta), centinela = samurái con guardia.
   Dibujo provisorio (procedural) como el resto del bestiario hasta que tengan su títere. */
B('copo-ventisca', { nombre: 'Soplo de ventisca', kanji: '吹雪', zona: 'paso', w: 9, h: 9, hp: 2, tipo: 'ofuda', vuelaDibujo: true, persigue: true, vel: 22, velP: 52, vista: 150, giro: 2.2, amp: 10, erratico: true, luz: 36, luzRgb: '190,225,255',
  dibujar(g, e, t) {
    g.translate(0, -4.5); g.rotate(t * 1.6 + e.anim);
    g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 0, 0, 7, '190,225,255', .35); g.restore();
    g.strokeStyle = '#eaf6ff'; g.lineWidth = .8;
    for (let k = 0; k < 3; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(-4.4, 0); g.lineTo(4.4, 0); g.moveTo(2.4, -1.4); g.lineTo(3.6, 0); g.lineTo(2.4, 1.4); g.moveTo(-2.4, -1.4); g.lineTo(-3.6, 0); g.lineTo(-2.4, 1.4); g.stroke(); }
    g.rotate(-t * 1.6 - e.anim); ojos(g, 0, 0, '120,200,255', .4, 1.8);
  } });

B('cristal-vivo', { nombre: 'Cristal viviente', kanji: '氷晶', zona: 'paso', w: 14, h: 17, hp: 6, tipo: 'golem', vista: 140, vel: 14, persigue: true, firme: true, golpe: [16, 14], alcance: 28, prep: .7, atq: .3, cdAtq: 2, luz: 44, luzRgb: '140,210,255',
  dibujar(g, e, t) {
    const prep = e.st === 'prepara', at = e.st === 'ataque', ph = e.anim * 4;
    g.fillStyle = '#7ab4d8'; g.fillRect(-5, -5, 3.4, 5); g.fillRect(1.6, -5, 3.4, 5);
    g.fillStyle = '#a8d8f0'; g.beginPath(); g.moveTo(-6, -5); g.lineTo(-4.5, -15); g.lineTo(0, -18); g.lineTo(4.5, -14); g.lineTo(6, -5); g.fill();
    g.fillStyle = '#e8f8ff'; g.beginPath(); g.moveTo(-2, -6); g.lineTo(-3, -14); g.lineTo(0, -16); g.lineTo(-.5, -7); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 0, -11, 7 + Math.sin(t * 3) * 1.2, '140,210,255', .45); g.restore();
    ojos(g, 2.2, -12, '255,255,255', .4, 1.7);
    g.save(); g.translate(4.5, -11); g.rotate(prep ? -2.2 : at ? .7 : -.2 + Math.sin(ph) * .12);
    g.fillStyle = '#a8d8f0'; g.beginPath(); g.moveTo(0, -2); g.lineTo(9, 0); g.lineTo(0, 2); g.fill(); g.restore();
  } });

B('kamoshika', { nombre: 'Kamoshika de las cumbres', kanji: '岩羊', zona: 'paso', w: 14, h: 11, hp: 3, tipo: 'salta', vel: 95, salto: 350, vista: 150, cdSalto: 1.6, prep: .3, golpe: [6, 8], firme: true,
  dibujar(g, e, t) {
    const aire = e.aire; if (e.st === 'prepara') g.scale(1.08, .86);   // agachada: va a saltar
    g.fillStyle = '#9aa2ae'; g.fillRect(-5.5, -4.5, 1.6, 4.5); g.fillRect(-2.6, -4.5, 1.6, 4.5); g.fillRect(2, -4.5, 1.6, 4.5); g.fillRect(4.6, -4.5, 1.6, 4.5);
    if (aire) g.rotate(-.12);
    g.fillStyle = '#e8ecf2'; ellipse(g, 0, -6.5, 6.4, 3.4);
    g.fillStyle = '#d4dae4'; ellipse(g, 5.4, -9.4, 2.6, 2.2);
    g.strokeStyle = '#5a5648'; g.lineWidth = .9; g.beginPath(); g.moveTo(5, -11); g.quadraticCurveTo(2.5, -15.5, -.5, -13); g.stroke();   // cuerno
    ojos(g, 6.4, -9.8, '255,210,120', .35, 1.3);
    g.fillStyle = '#c8cfd9'; g.beginPath(); g.moveTo(6.5, -7.6); g.lineTo(8.4, -6); g.lineTo(5.4, -6.4); g.fill();   // barba
  } });

B('centinela-kuroda', { nombre: 'Centinela de Kuroda', kanji: '凍侍', zona: 'paso', w: 12, h: 15, hp: 5, tipo: 'samurai', vel: 18, vista: 150, guardia: true, contra: true, alcance: 30, prep: .75, cdAtq: 1.5,
  dibujar: dibujarSamurai('#3a4a5c', '#9ac0e0', false) });
