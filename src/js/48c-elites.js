/* ---------- Élites y bestias de acecho (agente variedad, 2026-12-13): Torii, Santuario, Muralla, Arena ----------
   Par de 47c-elites.js (que define MOVS.acecho, colgante y el gancho de plantado de las que cuelgan).
   Torii:     élite «eco partido»          · acecho «pie del torii»
   Santuario: élite «ofuda-samurái»        · acecho «sombra-shide»
   Muralla:   élite «portador de kanabō»   · acecho «nobori vivo»
   Arena:     «ashigaru veterano» y «shinobi de bronce» (reemplazan a la avispa y la langosta, que eran del campo). */

// ================= TORII =================
// Élite: eco partido (割響). Un eco del rōnin con una grieta roja de arriba abajo. El primer tajo lo parte en dos mitades
// más chicas y rápidas (cada una con 1 de vida): matarlo es pelear contra dos si no se lo remata de una.
const dibEco = dibujarSombra('#100608', '230,40,50');
function mitadEco(g, e, t, lado, sep) {
  g.save(); g.beginPath(); g.rect(lado > 0 ? sep : -14 - sep, -24, 14, 28); g.clip();
  g.translate(lado * sep, 0); dibEco(g, e, t); g.restore();
}
B('eco-partido', { nombre: 'Eco partido', kanji: '割響', zona: 'torii', w: 12, h: 17, hp: 2, tipo: 'ecopartido', elite: true,
  vel: 30, vista: 170, prep: .6, cdAtq: 1.7, mon: [9, 14],
  dibujar(g, e, t) {
    const prep = e.st === 'prepara', sep = prep ? .5 + (1 - e.stT / .6) * 1.6 : e.st === 'ataque' ? 2 : .35;   // la grieta se abre antes del tajo
    g.save(); g.scale(1.2, 1.2);
    mitadEco(g, e, t, -1, sep); mitadEco(g, e, t, 1, sep);
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,50,60,${.55 + Math.sin(t * 7) * .2 + (prep ? .25 : 0)})`; g.lineWidth = .5 + sep * .35;
    g.beginPath(); g.moveTo(.5, -16); g.lineTo(-.4, -12); g.lineTo(.7, -8); g.lineTo(-.2, -4); g.lineTo(.3, -.5); g.stroke(); g.restore();
    g.restore();
  } });
B('eco-mitad', { nombre: 'Mitad de eco', kanji: '半響', zona: 'torii', w: 7, h: 13, hp: 1, tipo: 'patrulla', embiste: true, persigue: true, golpe: [10, 10],
  vel: 40, velAtq: 190, vista: 190, alcance: 72, prep: .3, cdAtq: 1.1, mon: [3, 5],
  dibujar(g, e, t) {
    const lado = e.lado || 1;
    g.save(); g.scale(1.05, 1.05); mitadEco(g, e, t, lado, 0);
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,50,60,${.6 + Math.sin(t * 9) * .25})`; g.lineWidth = .8;
    g.beginPath(); g.moveTo(0, -14); g.lineTo(-lado * .5, -10); g.lineTo(lado * .4, -6); g.lineTo(0, -.5); g.stroke(); g.restore();
  } });
function partirEco(e) {
  const m = BESTIAS['eco-mitad'], cx = e.x + e.w / 2, fy = e.y + e.h;
  e.partido = true;
  const otra = crearBestia('eco-mitad', cx + 5, fy, true);   // invocada: no queda anotada como muerta (sólo la original)
  otra.lado = 1; otra.dir = 1; otra.kbT = .22; otra.kb = 170; otra.vy = -150; otra.cd = .9;
  e.def = m; e.x += (e.w - m.w) / 2; e.y += e.h - m.h; e.w = m.w; e.h = m.h; e.hp = e.max = 1;
  e.lado = -1; e.dir = -1; e.kbT = .22; e.kb = -170; e.vy = -150; e.st = 'base'; e.cd = .9; e.golpe = null;
  sfx('bloqueo'); shake = Math.max(shake, .1);
  for (let i = 0; i < 12; i++) particles.push({ x: cx, y: fy - 4 - Math.random() * 12, vx: (Math.random() - .5) * 140, vy: -20 - Math.random() * 60, life: .5, max: .5, c: i % 2 ? '#e23a48' : '#2a1018', s: 1, g: 200, a: 1 });
}
MOVS.ecopartido = function (e, d, dt, v) {
  if (e.hp < e.max && !e.partido) { partirEco(e); return; }
  if (e.st === 'base') {
    if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
    andar(e, dt, Math.abs(v.dx) > 30 || v.d > d.vista ? e.dir * d.vel : 0);
    if (e.cd <= 0 && Math.abs(v.dx) < 50 && Math.abs(v.dy) < 26 && respawnT <= 0) { e.st = 'prepara'; e.stT = d.prep; }
  } else if (e.st === 'prepara') {
    andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'ataque'; e.stT = .24; sfx('e:tajo', (e.x - p.x) / 160); }
  } else if (e.st === 'ataque') {   // un tajo ancho que parte el aire a los dos lados de la grieta
    andar(e, dt, e.dir * 70, false); e.golpe = golpeDe(e, { golpe: [30, 16], golpeY: 0 });
    e.stT -= dt; if (e.stT <= 0) { e.st = 'recover'; e.stT = .95; }
  } else if (e.st === 'recover') {
    andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq; }
  }
};

// Acecho: pie del torii (鳥居足). Un pilarcito lacado entre las piedras: si pasás cerca se levanta, abre las raíces y
// clava una columna hacia arriba. Después queda expuesto (ventana) y vuelve a disfrazarse. Aviso: un brillo rojo en la base.
B('pie-torii', { nombre: 'Pie del torii', kanji: '鳥居足', zona: 'torii', w: 14, h: 18, hp: 2, tipo: 'acecho', oculto: true, despierta: 30, surge: .5, vel: 0, vista: 90,
  acecho: { ataque: 'columna', prep: .38, atq: .26, ventana: 1.3, hunde: .5, caja: [16, 38] }, mon: [4, 7],
  dibujar(g, e, t) {
    const piedra = () => { g.fillStyle = '#3a3238'; g.fillRect(-6.5, -3, 13, 3); g.fillStyle = '#4e4650'; g.fillRect(-6.5, -3, 13, .8); };
    if (e.st === 'oculto' || e.st === 'hundido') {
      const k = e.st === 'hundido' ? Math.max(0, e.stT / .5) : 1;
      piedra(); g.fillStyle = '#b8302a'; g.fillRect(-3.4, -3 - 6 * k, 6.8, 6 * k); g.fillStyle = '#14101a'; g.fillRect(-4.2, -4.4 - 6 * k, 8.4, 1.5);
      const brillo = .5 + .5 * Math.sin(t * 2.2 + e.anim);   // la base respira un rojo muy tenue
      g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 0, -3, 5, '230,50,50', .12 + .22 * brillo * brillo); g.restore();
      return;
    }
    const alto = e.st === 'surge' ? 6 + (1 - e.stT / .5) * 11 : e.st === 'prepara' ? 17 : e.st === 'ataque' ? 36 : e.st === 'recover' ? 8 : 14;
    piedra();
    const ab = e.st === 'prepara' ? 1 : e.st === 'ataque' ? 1.4 : e.st === 'recover' ? -.2 : .4;
    g.strokeStyle = '#5a1a18'; g.lineWidth = 1.4;   // raíces-garra
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 3.2, -3); g.quadraticCurveTo(s * (8 + ab * 3), -4 - ab * 6, s * (9 + ab * 2.5), -9 - ab * 9); g.stroke(); }
    g.fillStyle = '#b8302a'; g.fillRect(-3.6, -3 - alto, 7.2, alto);
    g.fillStyle = '#8a2420'; g.fillRect(1.2, -3 - alto, 2.4, alto);
    g.fillStyle = '#14101a'; g.fillRect(-4.8, -4.4 - alto, 9.6, 1.7);                          // el kasagi, hecho tapa
    if (alto > 12) { g.fillStyle = '#14101a'; ellipse(g, 0, -3 - alto * .6, 1.9, .9 + (e.st === 'ataque' ? 1.2 : 0)); ojos(g, 0, -3 - alto * .6 - .2, '255,210,90', .45, 0); }   // la hendija del ojo
    if (e.st === 'prepara') { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 0, -3 - alto, 9, '255,60,50', .4 + Math.abs(Math.sin(t * 22)) * .3); g.restore(); }
    if (e.st === 'ataque') { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,90,70,.28)'; g.fillRect(-8, -3 - alto, 16, alto); g.restore(); }
  } });

// ================= SANTUARIO =================
// Élite: ofuda-samurái (札侍). Un guerrero con ofudas pegadas en la armadura; tajea dos veces: uno ancho y otro que sube.
B('ofuda-samurai', { nombre: 'Ofuda-samurái', kanji: '札侍', zona: 'santuario', w: 12, h: 16, hp: 3, tipo: 'ofudasamurai', elite: true,
  vel: 26, vista: 170, prep: .6, cdAtq: 1.6, mon: [10, 15],
  dibujar(g, e, t) {
    const prep = e.st === 'prepara', c1 = e.st === 'ataque', amague = e.st === 'amague', c2 = e.st === 'ataque2', ph = e.anim * 8, camina = e.st === 'base' && Math.abs(e.vx) > 5;
    patas(g, [-1.6, 1.8], -5.2, 5.2, camina ? ph : 0, '#1c1824', 2.1);
    g.fillStyle = '#2a2236'; g.beginPath(); g.moveTo(-5, -5); g.lineTo(-3.8, -11.6); g.lineTo(3.8, -11.6); g.lineTo(5, -5); g.fill();   // hakama + coraza
    g.fillStyle = '#e8dfc8'; g.beginPath(); g.moveTo(-4, -6.4); g.lineTo(-3.4, -12); g.lineTo(3.4, -12); g.lineTo(4, -6.4); g.fill();      // haori blanco
    g.fillStyle = C.shu; for (const [x, y, r] of [[-2.4, -10.4, .2], [1.4, -9.2, -.15], [-1, -7.4, .1]]) { g.save(); g.translate(x, y); g.rotate(r); g.fillRect(-.8, -1.4, 1.6, 2.8); g.restore(); }   // ofudas pegadas
    g.fillStyle = '#d8d0c0'; circle(g, .4, -14, 2.5); g.fillStyle = '#16121c'; g.fillRect(-1.5, -14.8, 3.8, .8);       // máscara blanca: sólo una rendija
    g.fillStyle = '#1c1824'; g.beginPath(); g.moveTo(-4.6, -15); g.quadraticCurveTo(.4, -19.4, 5.4, -15); g.quadraticCurveTo(.4, -14.4, -4.6, -15); g.fill();   // jingasa
    ojos(g, 1.4, -14.4, '255,70,60', .4, 0);
    // la espada: guardada, en alto (aviso), cortando recto, y subiendo
    g.save(); g.translate(2.6, -9);
    const ang = prep ? -1.9 : c1 ? .1 : amague ? .8 : c2 ? -1.4 : .55; g.rotate(ang);
    g.fillStyle = '#c8c8d8'; g.fillRect(0, -.5, 13, 1); g.fillStyle = '#3a2a20'; g.fillRect(-2.4, -.7, 2.4, 1.4); g.restore();
    if (c1 || c2) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,248,230,.75)'; g.lineWidth = 1.6; g.beginPath(); g.arc(3, -9, 12, c1 ? -.5 : -2, c1 ? .5 : -.2); g.stroke(); g.restore(); }
    if (prep) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 7, -14, 9, '255,70,60', .4 + Math.sin(t * 22) * .2); g.restore(); }
    g.fillStyle = 'rgba(239,228,200,.85)'; for (let i = 0; i < 3; i++) { const a = t * 2.4 + i * 2.1; g.fillRect(Math.cos(a) * 7 - .6, -9 + Math.sin(a * 1.3) * 5, 1.2, 2); }   // ofudas sueltas que flotan alrededor
  } });
MOVS.ofudasamurai = function (e, d, dt, v) {
  if (e.st === 'base') {
    if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
    andar(e, dt, Math.abs(v.dx) > 34 || v.d > d.vista ? e.dir * d.vel : 0);
    if (e.cd <= 0 && Math.abs(v.dx) < 46 && Math.abs(v.dy) < 26 && respawnT <= 0) { e.st = 'prepara'; e.stT = d.prep; sfx('e:tajo', (e.x - p.x) / 160); }
  } else if (e.st === 'prepara') {
    andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'ataque'; e.stT = .18; sfx('slash', (e.x - p.x) / 160); }
  } else if (e.st === 'ataque') {   // tajo recto y largo
    andar(e, dt, e.dir * 90, false); e.golpe = golpeDe(e, { golpe: [28, 14], golpeY: 0 });
    e.stT -= dt; if (e.stT <= 0) { e.st = 'amague'; e.stT = .2; e.dir = Math.sign(v.dx) || e.dir; }
  } else if (e.st === 'amague') {   // un respiro de .2 s (se ve la hoja bajar): el segundo viene hacia arriba
    andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'ataque2'; e.stT = .2; sfx('slash', (e.x - p.x) / 160); }
  } else if (e.st === 'ataque2') {
    andar(e, dt, e.dir * 60, false); e.golpe = { x: e.dir > 0 ? e.x + e.w - 2 : e.x - 20, y: e.y - 16, w: 22, h: e.h + 16 };
    e.stT -= dt; if (e.stT <= 0) { e.st = 'recover'; e.stT = 1.0; }
  } else if (e.st === 'recover') {
    andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq; }
  }
};

// Acecho: sombra-shide (紙垂影). Cuelga de la cuerda sagrada entre las tiras de papel (no se mecen: ése es el aviso). Cae encima,
// tajea al pisar y vuelve a subir por su cuerda.
B('sombra-shide', { nombre: 'Sombra-shide', kanji: '紙垂影', zona: 'santuario', w: 10, h: 14, hp: 3, tipo: 'colgante', cuelga: 80, vuelaDibujo: true,
  colg: { modo: 'cae', suelta: 22, alcance: 150, prep: .34, ventana: 1.0 }, mon: [6, 9],
  dibujar(g, e, t) {
    const top = (e.techoY || 0) - (e.y + e.h), ocul = e.st === 'cuelga';
    g.strokeStyle = '#8a7a5a'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, top); g.lineTo(0, -e.h + 2); g.stroke();   // la cuerda (hasta el techo)
    if (e.st === 'cuelga') {
      // tiras de shide: cuatro papeles en zigzag, quietos
      g.fillStyle = '#efe6d0'; for (let i = 0; i < 4; i++) { const x = -3.6 + i * 2.4, y0 = -e.h + 1 + (i % 2) * 1.5, L = 8 + (i % 2) * 2; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 1.8, y0); g.lineTo(x + 2.4, y0 + L * .35); g.lineTo(x + .6, y0 + L * .5); g.lineTo(x + 1.8, y0 + L * .75); g.lineTo(x + .2, y0 + L); g.lineTo(x - .2, y0 + L * .7); g.lineTo(x + .6, y0 + L * .5); g.lineTo(x - .4, y0 + L * .3); g.fill(); }
      if (Math.sin(t * 1.4 + e.anim) > .95) { g.fillStyle = 'rgba(255,70,60,.9)'; g.fillRect(-1.2, -e.h + 6, .8, .8); g.fillRect(1.2, -e.h + 6, .8, .8); }
      return;
    }
    const prep = e.st === 'prepara', cae = e.st === 'ataque', tajo = e.st === 'tajo', ph = e.anim * 9;
    if (prep) g.translate(Math.sin(t * 60) * .5, 0);
    g.save(); g.globalAlpha = .92;
    g.fillStyle = '#0a0910'; g.beginPath(); g.moveTo(-3.6, -5); g.lineTo(-3, -11); g.lineTo(3, -11); g.lineTo(3.6, -5); g.fill();
    g.fillRect(-2.4, -5.2, 1.8, 5.2); g.fillRect(.6, -5.2, 1.8, 5.2);
    circle(g, .4, -12.6, 2.4);
    g.fillStyle = '#efe6d0'; g.beginPath(); g.moveTo(-1.6, -11.4); g.lineTo(2.4, -11.4); g.lineTo(.4, -9.4); g.fill();   // máscara: una tira de papel como cara
    g.restore();
    ojos(g, 1.4, -12.6, '255,60,60', .45, 1.4);
    // la hoja: una tira de shide larga y rígida
    g.save(); g.translate(2, -8.4); g.rotate(cae ? -1.3 : tajo ? .2 : prep ? -2 : .8);
    g.fillStyle = '#efe6d0'; g.beginPath(); g.moveTo(0, -.8); g.lineTo(13, -.4); g.lineTo(11, .4); g.lineTo(9, 1.4); g.lineTo(7, .4); g.lineTo(5, 1.4); g.lineTo(0, .8); g.fill();
    g.fillStyle = C.shu; g.fillRect(1, -.3, 8, .5); g.restore();
    if (tajo) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,250,240,.7)'; g.lineWidth = 1.4; g.beginPath(); g.arc(2, -8, 12, -.5, .5); g.stroke(); g.restore(); }
    if (e.st === 'recover') { g.fillStyle = '#f0d890'; for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; g.fillRect(Math.cos(a) * 4 - .5, -16 + Math.sin(a) * 1.2, 1, 1); } }
  } });

// ================= MURALLA =================
// Élite: portador de kanabō (金棒持). Ashigaru de hierro con una maza de púas: lento, no retrocede, y el golpe contra el piso
// lanza cascotes a ras a los dos lados (hay que saltar). Después la maza queda clavada: la ventana.
B('kanabo', { nombre: 'Portador de kanabō', kanji: '金棒持', zona: 'muralla', w: 14, h: 18, hp: 3, tipo: 'kanabo', firme: true, elite: true,
  vel: 14, vista: 170, prep: .85, cdAtq: 1.8, mon: [10, 15],
  dibujar(g, e, t) {
    const prep = e.st === 'prepara', gol = e.st === 'ataque', clav = e.st === 'clavado', ph = e.anim * 6, camina = e.st === 'base' && Math.abs(e.vx) > 4;
    patas(g, [-2.4, 2.6], -6, 6, camina ? ph : 0, '#1a1620', 2.6);
    g.fillStyle = '#3a3640'; g.beginPath(); g.moveTo(-6.4, -6); g.lineTo(-5.4, -13.6); g.lineTo(5.4, -13.6); g.lineTo(6.4, -6); g.fill();   // coraza
    g.fillStyle = '#6a6672'; for (let i = 0; i < 3; i++) g.fillRect(-5 + i * 3.4, -12.6 + i * .2, 3, 5.6);                                        // láminas
    g.fillStyle = C.shu; g.fillRect(-5.4, -9.4, 10.8, .9);
    g.fillStyle = '#2a2630'; ellipse(g, -6.2, -13, 2.6, 1.8); ellipse(g, 6.2, -13, 2.6, 1.8);                                                   // hombreras
    g.fillStyle = '#d8c0a8'; circle(g, 0, -16, 2.6);
    g.fillStyle = '#26222c'; g.beginPath(); g.moveTo(-4, -16.4); g.quadraticCurveTo(0, -21.6, 4, -16.4); g.lineTo(3.4, -15.2); g.lineTo(-3.4, -15.2); g.fill();   // casco kabuto
    g.fillStyle = C.kin; g.beginPath(); g.moveTo(-.6, -20); g.lineTo(0, -23.4); g.lineTo(.6, -20); g.fill();                                      // frontal
    ojos(g, 1.2, -16, prep || gol ? '255,70,50' : '255,200,120', .4, 0);
    // la maza: en el hombro, en alto, bajando y clavada
    g.save(); g.translate(4, -12); g.rotate(prep ? -2.4 : gol ? .5 : clav ? .7 : -.9);
    g.fillStyle = '#4a3a2a'; g.fillRect(0, -1, 15, 2);
    g.fillStyle = '#4a4650'; g.beginPath(); g.moveTo(11, -3.6); g.lineTo(19, -3.6); g.lineTo(19, 3.6); g.lineTo(11, 3.6); g.fill();
    g.fillStyle = '#c8c8d4'; for (const [x, y] of [[12.5, -3.6], [16, -3.6], [12.5, 3.6], [16, 3.6], [19, 0]]) { g.beginPath(); g.moveTo(x - 1, y); g.lineTo(x, y + (y > 0 ? 2.2 : y < 0 ? -2.2 : 0) + (x === 19 ? 2.2 : 0)); g.lineTo(x + 1, y); g.fill(); }
    g.restore();
    if (prep) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 0, -22, 10, '255,70,50', .35 + Math.sin(t * 20) * .2); g.restore(); }
    if (clav) { g.fillStyle = '#f0d890'; for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; g.fillRect(Math.cos(a) * 4 - .5, -25 + Math.sin(a) * 1.2, 1, 1); } }
  } });
MOVS.kanabo = function (e, d, dt, v) {
  if (e.st === 'base') {
    if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
    andar(e, dt, Math.abs(v.dx) > 28 || v.d > d.vista ? e.dir * d.vel : 0);
    if (e.cd <= 0 && Math.abs(v.dx) < 58 && Math.abs(v.dy) < 26 && respawnT <= 0) { e.st = 'prepara'; e.stT = d.prep; }
  } else if (e.st === 'prepara') {
    andar(e, dt, 0, false); e.stT -= dt;
    if (e.stT <= 0) {
      e.st = 'ataque'; e.stT = .16; sfx('e:choque', (e.x - p.x) / 160); shake = Math.max(shake, .2); dust(e.x + e.w / 2 + e.dir * 12, e.y + e.h, 8);
      for (const s of [-1, 1]) balas.push({ x: e.x + e.w / 2 + e.dir * 14, y: e.y + e.h - 3, vx: s * 125, vy: 0, g: 0, r: 2.8, vida: .62, tipo: 'teja', guiada: 0 });   // cascotes a ras, saltables
    }
  } else if (e.st === 'ataque') {
    andar(e, dt, 0, false); e.golpe = { x: e.dir > 0 ? e.x + e.w - 4 : e.x - 22, y: e.y - 4, w: 26, h: e.h + 4 };
    e.stT -= dt; if (e.stT <= 0) { e.st = 'clavado'; e.stT = 1.3; }
  } else if (e.st === 'clavado') {   // la maza hundida en el piso: la ventana
    andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq; }
  }
};

// Acecho: nobori vivo (幟). Un estandarte de guerra clavado en la almena; al pasar cerca cae la tela y sale un ashigaru con yari
// que hace una estocada larga a la cadera (se salta). Después vuelve a plantarse como estandarte.
B('nobori', { nombre: 'Nobori vivo', kanji: '幟', zona: 'muralla', w: 12, h: 22, hp: 3, tipo: 'acecho', oculto: true, despierta: 40, surge: .42, vel: 0, vista: 100, firme: true,
  acecho: { ataque: 'lanza', prep: .32, atq: .24, ventana: 1.0, hunde: .6, caja: [50, 6] }, mon: [6, 9],
  dibujar(g, e, t) {
    const hoja = (x, y0, y1, w, onda) => { g.beginPath(); g.moveTo(x, y0); g.lineTo(x + w, y0 + onda * .5); g.lineTo(x + w, y1 + onda); g.lineTo(x, y1); g.closePath(); g.fill(); };
    if (e.st === 'oculto' || e.st === 'hundido') {   // el estandarte: asta, travesaño y tela con el mon; cuelga quieto
      const k = e.st === 'hundido' ? Math.max(0, e.stT / .6) : 1;
      g.fillStyle = '#4a3a2a'; g.fillRect(-.7, -24 * k, 1.4, 24 * k); g.fillRect(-1, -24 * k, 4.4, 1);
      g.fillStyle = '#2a3a6a'; hoja(.7, -23.4 * k, -7 * k, 6.4, 0);
      g.fillStyle = '#e8e0cc'; circle(g, 3.9, -15 * k, 2 * k);
      g.fillStyle = '#c8b070'; g.fillRect(-1.4, -25 * k, 2.8, 1.2);
      if (Math.sin(t * 1.6 + e.anim) > .94) { g.fillStyle = 'rgba(255,70,60,.9)'; g.fillRect(2.6, -15.4, .8, .8); g.fillRect(4.4, -15.4, .8, .8); }   // los ojos en el mon
      return;
    }
    const surge = e.st === 'surge', k = surge ? 1 - e.stT / .42 : 1, prep = e.st === 'prepara', est = e.st === 'ataque', ph = e.anim * 8;
    if (surge) { g.fillStyle = '#2a3a6a'; hoja(-5 + k * 10, -12 + k * 12, -2, 5, 3); }   // la tela cae
    patas(g, [-1.8, 1.8], -7, 7, 0, '#1c1824', 2.2);
    g.fillStyle = '#24202c'; g.beginPath(); g.moveTo(-4.6, -7); g.lineTo(-3.8, -15 * k); g.lineTo(3.8, -15 * k); g.lineTo(4.6, -7); g.fill();
    g.fillStyle = '#3a3a52'; g.fillRect(-4, -12.4 * k, 8, 1.2); g.fillStyle = '#c8b070'; g.fillRect(-4.2, -9 * k, 8.4, .8);
    g.fillStyle = '#d0b8a0'; circle(g, 0, -17.6 * k, 2.6);
    g.fillStyle = '#1c1824'; g.beginPath(); g.moveTo(-5.4, -18.6 * k); g.lineTo(0, -23.6 * k); g.lineTo(5.4, -18.6 * k); g.lineTo(0, -17.8 * k); g.fill();   // jingasa cónico
    ojos(g, 1.2, -17.6 * k, '255,80,60', .4, 0);
    const adel = est ? 1 : prep ? -3 : 0;   // la lanza: atrás al apuntar, adelante al clavar
    g.save(); g.translate(2 + adel, -9); g.fillStyle = '#6a5438'; g.fillRect(-14, -.5, 36, 1); g.fillStyle = '#c8c8d8'; g.beginPath(); g.moveTo(22, 0); g.lineTo(18, -1.8); g.lineTo(18, 1.8); g.fill(); g.restore();
    if (est) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,240,210,.35)'; g.fillRect(6, -10, 40, 2.2); g.restore(); }
  } });

// ================= ARENA: el coliseo tiene sus propios combatientes =================
B('ashigaru-veterano', { nombre: 'Ashigaru veterano', kanji: '古参足軽', zona: 'arena', w: 12, h: 15, hp: 5, tipo: 'samurai', vel: 22, vista: 160, guardia: true, contra: true, alcance: 32, prep: .65, cdAtq: 1.3, mon: [7, 11],
  dibujar(g, e, t) {
    const prep = e.st === 'prepara', at = e.st === 'ataque', ph = e.anim * 8, camina = e.st === 'base' && Math.abs(e.vx) > 5;
    patas(g, [-1.8, 1.8], -5.4, 5.4, camina ? ph : 0, '#2a2418', 2.2);
    g.fillStyle = '#5a1e1a'; g.beginPath(); g.moveTo(-5, -5); g.lineTo(-4.2, -12); g.lineTo(4.2, -12); g.lineTo(5, -5); g.fill();            // dō laqueado rojo oscuro
    g.fillStyle = '#7a2a22'; for (let i = 0; i < 3; i++) g.fillRect(-4 + i * 2.8, -11.4, 2.4, 5.8);
    g.fillStyle = C.kin; g.fillRect(-4.6, -8.4, 9.2, .7);
    g.fillStyle = '#d0b098'; circle(g, 0, -14.2, 2.5); g.fillStyle = '#6a5a4a'; g.fillRect(-2, -13.4, 4, .8);                                  // barba entrecana
    g.fillStyle = '#3a2e22'; g.beginPath(); g.moveTo(-6, -14.6); g.lineTo(0, -19.6); g.lineTo(6, -14.6); g.lineTo(0, -13.8); g.fill();          // jingasa de hierro
    g.fillStyle = C.kin; circle(g, 0, -17, .8);
    ojos(g, 1.2, -14.2, prep || at ? '255,80,50' : '255,200,120', .4, 0);
    g.fillStyle = '#4a4a56'; g.beginPath(); g.moveTo(3, -12); g.lineTo(8, -11); g.lineTo(8, -3); g.lineTo(3, -2.4); g.fill();                    // escudo de mano
    g.fillStyle = C.shu; circle(g, 5.6, -7, 1.1);
    g.save(); g.translate(1, -9); g.rotate(prep ? -1.8 : at ? .15 : .7); g.fillStyle = '#c8c8d8'; g.fillRect(0, -.5, 11, 1); g.fillStyle = '#3a2a20'; g.fillRect(-2, -.7, 2, 1.4); g.restore();
    if (prep) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 8, -13, 8, '255,70,50', .35 + Math.sin(t * 22) * .2); g.restore(); }
  } });
B('shinobi-bronce', variante('shinobi', { nombre: 'Shinobi de bronce', kanji: '青銅忍', zona: 'arena', hp: 4, cdAtq: 1.9, vel: 36, mon: [7, 11],
  dibujar(g, e, t) {
    const ph = e.anim * 9, camina = e.st === 'base' && Math.abs(e.vx) > 5, at = e.st === 'ataque', prep = e.st === 'prepara';
    patas(g, [-1.4, 1.4], -5.4, 5.4, camina ? ph : 0, '#1a1410', 2);
    g.fillStyle = '#1a1620'; g.beginPath(); g.moveTo(-3.8, -5); g.lineTo(-3, -11); g.lineTo(3, -11); g.lineTo(3.8, -5); g.fill();
    g.fillStyle = '#b8803a'; g.fillRect(-3.2, -10.6, 6.4, 1.6); g.fillRect(-3.4, -7.4, 6.8, 1);                                                // placas de bronce en pecho y cintura
    g.fillStyle = '#d8a050'; g.fillRect(-3.2, -10.6, 6.4, .5);
    g.fillStyle = '#1a1620'; circle(g, .4, -12.8, 2.3);
    g.fillStyle = '#b8803a'; g.beginPath(); g.moveTo(-2.2, -13.4); g.lineTo(3, -13.4); g.lineTo(2.4, -11.4); g.lineTo(-1.6, -11.4); g.fill();   // máscara de bronce
    g.fillStyle = '#1a1620'; g.fillRect(-1.4, -12.6, 3.6, .6);
    g.strokeStyle = '#1a1620'; g.lineWidth = .9; g.beginPath(); g.moveTo(-2, -12); g.quadraticCurveTo(-7, -12 + Math.sin(t * 7) * 2, -10, -9.6); g.stroke();   // bufanda
    g.fillStyle = '#d8a050'; g.fillRect(2.4, -9.6, 1.6, 2.2); g.fillRect(-4.2, -9.6, 1.6, 2.2);                                              // brazales
    ojos(g, 1.6, -12.8, '255,190,80', .4, 1.2);
    g.save(); g.translate(3, -8.4); g.rotate(at ? -.2 : prep ? -1.2 : .5); g.fillStyle = '#9a7a50'; g.fillRect(0, -.4, 8, .8); g.restore();       // ninjatō corto de bronce
    if (prep) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 4, -9, 7, '255,190,80', .35); g.restore(); }
  } }));

/* ---------- Títeres de las 12 bestias nuevas (agente arte, 2026-12-13) ----------
   art-lab/pixelforge/scripts/finas/<bicho>.py → src/sprites/b-<id>/<estado>/frame_N.png. Se engancha envolviendo
   spriteBestia (46-bestiario.js, sin tocar): la rama del motor ya dibuja el sprite con flash, silueta y cadáver; si el
   sprite no cargó (o `prefs.sprite` está apagado) devuelve null y queda el dibujo por código de arriba.
   Las que cuelgan (hiedra, sombra-shide) se devuelven como un lienzo con la liana pegada arriba: el motor ancla por los pies. */
const SPR_NUEVOS = (() => {
  const prog = (S, n, k) => S[n] && pickByProgress(S[n], Math.max(0, Math.min(.999, k)));
  const lazo = (S, n, fps, clk) => S[n] && pickFrame(S[n], fps, clk);
  const cuelgaLiana = (e, img, color, ancho) => {   // lienzo: liana (hasta el techo) + el cuerpo abajo
    const k = .375, alto = Math.max(0, (e.y + e.h) - (e.techoY || 0)), px = Math.ceil(alto / k);
    if (px <= img.naturalHeight) return img;
    const clave = img.src + '|' + px, c = (cuelgaLiana.cache = cuelgaLiana.cache || new Map()).get(clave);
    if (c) return c;
    const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = px;
    const x = cv.getContext('2d'), cx = Math.floor(cv.width / 2);
    x.fillStyle = color[0]; x.fillRect(cx - ancho, 0, ancho * 2, px - img.naturalHeight + 6);
    x.fillStyle = color[1]; x.fillRect(cx - ancho, 0, 1, px - img.naturalHeight + 6);
    x.drawImage(img, 0, px - img.naturalHeight);
    cv.naturalWidth = cv.width; cv.naturalHeight = cv.height;
    cuelgaLiana.cache.set(clave, cv);
    return cv;
  };
  return {
    'jabali': (e, t, S) => e.st === 'prepara' ? lazo(S, 'prepara', 6, t) : e.st === 'ataque' ? lazo(S, 'ataque', 14, t) : e.st === 'aturdido' ? lazo(S, 'aturdido', 4, t) : lazo(S, 'base', 8, e.anim),
    'hiedra': (e, t, S) => {
      let i;
      if (e.st === 'cuelga') i = prog(S, 'cuelga', Math.sin(t * 1.9 + e.anim) > .95 ? .9 : 0);
      else i = e.st === 'prepara' ? prog(S, 'prepara', 1 - e.stT / .5) : e.st === 'ataque' ? lazo(S, 'ataque', 10, t) : e.st === 'recover' ? lazo(S, 'recover', 4, t) : lazo(S, 'base', 4, t);
      return i && cuelgaLiana(e, i, ['#3a5a26', '#5a8a3a'], 1);
    },
    'sombra-shide': (e, t, S) => {
      let i;
      if (e.st === 'cuelga') i = prog(S, 'cuelga', Math.sin(t * 1.4 + e.anim) > .95 ? .9 : 0);
      else i = e.st === 'prepara' ? lazo(S, 'prepara', 20, t) : e.st === 'ataque' ? lazo(S, 'ataque', 12, t) : e.st === 'tajo' ? prog(S, 'tajo', 1 - e.stT / .24) : e.st === 'retrae' ? lazo(S, 'retrae', 8, t) : lazo(S, 'recover', 5, t);
      return i && ((e.st === 'cuelga' || e.st === 'retrae' || e.cuerda) ? cuelgaLiana(e, i, ['#8a7a5a', '#b8a880'], 1) : i);
    },
    'garza-cuervo': (e, t, S) => {
      if (e.st === 'prepara') {   // la marca de la picada (el motor no la sabe: era parte del dibujo por código)
        try {
          const dist = Math.min(pisoBajo(e.x + e.w / 2, e.y + e.h, 14) - (e.y + e.h), 150), k = Math.max(0, 1 - e.stT / .6);
          ctx.save(); ctx.strokeStyle = `rgba(255,110,70,${.25 + .5 * k})`; ctx.lineWidth = .8; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, dist);
          ctx.setLineDash([]); ctx.ellipse(0, dist, 12 - 6 * k, 2.2, 0, 0, TAU); ctx.stroke(); ctx.restore();
        } catch (_) { /* sin marca */ }
        return lazo(S, 'prepara', 10, t);
      }
      return e.st === 'ataque' ? lazo(S, 'ataque', 10, t) : e.st === 'clavado' ? lazo(S, 'clavado', 4, t) : e.st === 'remonta' || e.st === 'recover' ? lazo(S, 'remonta', 12, t) : lazo(S, 'base', 7, t);
    },
    'boca-arroz': (e, t, S) => e.st === 'oculto' ? prog(S, 'oculto', Math.sin(t * 1.7 + e.anim) > .93 ? .9 : 0) : e.st === 'hundido' ? prog(S, 'hundido', 1 - e.stT / .6) : e.st === 'surge' ? prog(S, 'surge', 1 - e.stT / .34) :
      e.st === 'prepara' ? prog(S, 'prepara', 1 - e.stT / .2) : e.st === 'ataque' ? prog(S, 'ataque', 1 - e.stT / .9) : e.st === 'recover' ? lazo(S, 'recover', 6, t) : lazo(S, 'base', 4, t),
    'eco-partido': (e, t, S) => e.st === 'prepara' ? prog(S, 'prepara', 1 - e.stT / .6) : e.st === 'ataque' ? S.ataque && S.ataque[e.stT > .12 ? 0 : 1] : e.st === 'recover' ? lazo(S, 'recover', 4, t) : lazo(S, 'base', 8, e.anim),
    'eco-mitad': (e, t, S) => e.st === 'ataque' ? lazo(S, 'ataque', 14, t) : lazo(S, 'base', 12, e.anim),
    'pie-torii': (e, t, S) => e.st === 'oculto' ? prog(S, 'oculto', Math.sin(t * 2.2 + e.anim) > .3 ? .9 : 0) : e.st === 'hundido' ? prog(S, 'hundido', 1 - e.stT / .5) : e.st === 'surge' ? prog(S, 'surge', 1 - e.stT / .5) :
      e.st === 'prepara' ? lazo(S, 'prepara', 12, t) : e.st === 'ataque' ? lazo(S, 'ataque', 14, t) : lazo(S, 'recover', 5, t),
    'ofuda-samurai': (e, t, S) => e.st === 'prepara' ? prog(S, 'prepara', 1 - e.stT / .6) : e.st === 'ataque' ? prog(S, 'ataque', 1 - e.stT / .18) : e.st === 'amague' ? lazo(S, 'amague', 10, t) :
      e.st === 'ataque2' ? prog(S, 'ataque2', 1 - e.stT / .2) : e.st === 'recover' ? lazo(S, 'recover', 4, t) : lazo(S, 'base', 8, e.anim),
    'kanabo': (e, t, S) => e.st === 'prepara' ? prog(S, 'prepara', 1 - e.stT / .85) : e.st === 'ataque' ? prog(S, 'ataque', 1 - e.stT / .16) : e.st === 'clavado' ? lazo(S, 'clavado', 3, t) : lazo(S, 'base', 6, e.anim),
    'nobori': (e, t, S) => e.st === 'oculto' ? prog(S, 'oculto', Math.sin(t * 1.6 + e.anim) > .94 ? .9 : 0) : e.st === 'hundido' ? prog(S, 'hundido', 1 - e.stT / .6) : e.st === 'surge' ? prog(S, 'surge', 1 - e.stT / .42) :
      e.st === 'prepara' ? lazo(S, 'prepara', 10, t) : e.st === 'ataque' ? lazo(S, 'ataque', 10, t) : lazo(S, 'recover', 5, t),
    'ashigaru-veterano': (e, t, S) => e.st === 'prepara' ? prog(S, 'prepara', 1 - e.stT / .65) : e.st === 'ataque' ? prog(S, 'ataque', 1 - e.stT / .3) : e.st === 'contra' ? prog(S, 'contra', 1 - e.stT / .38) :
      e.st === 'abierto' ? lazo(S, 'abierto', 4, t) : lazo(S, 'base', 8, e.anim),
    'shinobi-bronce': (e, t, S) => e.st === 'prepara' ? lazo(S, 'prepara', 10, t) : e.st === 'ataque' ? lazo(S, 'ataque', 10, t) : e.st === 'retrocede' ? lazo(S, 'retrocede', 12, e.anim) : lazo(S, 'base', 9, e.anim),
  };
})();
const _spriteBestia48c = spriteBestia;
spriteBestia = function (e, t) {
  const f = SPR_NUEVOS[e.id], S = f && ENT_SPRITES['b-' + e.id];
  if (!S || !S.base && !S.cuelga && !S.oculto) return _spriteBestia48c(e, t);
  try { return f(e, t, S) || null; } catch (_) { return null; }
};
