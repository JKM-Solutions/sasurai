/* ---------- Objetos de las zonas: omamori nuevos, hierro de estrella, vasijas por bioma, lecturas ----------
   - OMAMORI nuevos (uno por zona, en sus vueltas o secretos; el de la kitsune lo da ella al perder):
       orizuru (caída lenta) · tsuki (ves en lo oscuro) · kaeru (no perdés la bolsa) · kame (+1 máscara)
       toge (al recibir un golpe, los de al lado también) · kitsune (todo 25 % más barato en las tiendas)
   - Hierro de estrella (objeto «hierro» en Tiled, nombre = id): vetas en la Forja; tres tajos y es tuyo.
     Kanemori mejora la espada con cuatro (eso llega con los personajes).
   - Vasijas: el dibujo cambia según el bioma; de 60 mon para arriba es un cofre.
   - Lecturas: formas nuevas (jizō, ema, pergamino, mirador) y los textos de cada zona (BORRADOR).
   - Recuerdos 5 a 8 de las máscaras. */

// ================= omamori =================
Object.assign(OMAMORI, {
  orizuru: { nombre: 'Grulla de papel', kanji: '紙', color: '#efe6d2', ranuras: 1, desc: 'Mil grullas dobladas por una niña del valle. Caés despacio, como una hoja.' },
  tsuki:   { nombre: 'Espejo de luna', kanji: '月', color: '#b8c8e8', ranuras: 1, desc: 'Un espejito de bronce que guarda la luz de la luna. En lo oscuro ves un poco más.' },
  kaeru:   { nombre: 'Ranita de la vuelta', kanji: '帰', color: '#6a9a4a', ranuras: 2, desc: '«Kaeru»: rana, y también volver. Si caés, el mon vuelve con vos: no hay bolsa que buscar.' },
  kame:    { nombre: 'Tortuga de los mil años', kanji: '亀', color: '#4a7a6a', ranuras: 2, desc: 'Un caparazón chiquito con un nombre escrito. Una máscara más de vida.' },
  toge:    { nombre: 'Erizo de castaño', kanji: '棘', color: '#8a5a2a', ranuras: 2, desc: 'Una cáscara de castaña con todas sus púas. Cuando te pegan, los que están pegados a vos también cobran.' },
  kitsune: { nombre: 'Cola de zorro', kanji: '狐', color: '#e0a050', ranuras: 1, desc: 'Un mechón de la novena cola. Los mercaderes te ven con buenos ojos: todo un cuarto más barato.' },
});

// efectos que no tienen otro lugar: se revisan cada cuadro, después de los omamori
const _updateOmamori = updateOmamori;
updateOmamori = function (dt) {
  _updateOmamori(dt);
  const vida = maxHpFor(save) + (om('kame') ? 1 : 0) + (om('panteon-ganador') ? 1 : 0);   // corona del Panteón: +1 máscara
  if (p.maxHp !== vida) { p.maxHp = vida; p.hp = Math.min(p.hp, vida); }
  if (om('orizuru') && p.vy > 150 && !keys.down) p.vy = 150;   // la grulla de papel: caída lenta (↓ para caer rápido)
  updateHierro(dt);
};
const _perderBolsa = perderBolsa;
perderBolsa = function () { if (om('kaeru')) return; _perderBolsa(); };
const _hurtPlayer = hurtPlayer;
hurtPlayer = function (fromX) {
  _hurtPlayer(fromX);
  if (om('toge')) for (const e of enemies) {
    if (!e.alive || e.kind === 'jefe' && !jefe) continue;
    if (Math.abs(e.x + e.w / 2 - (p.x + p.w / 2)) < 34 && Math.abs(e.y + e.h / 2 - (p.y + p.h / 2)) < 30) damageEnemy(e, Math.sign(e.x - p.x) || 1);
  }
};

// ================= hierro de estrella =================
let hierros = [];
function prepararHierro(room) {
  hierros = [];
  for (const o of room.objs || []) if (o.t === 'hierro' && !save.flags['hierro:' + o.id]) hierros.push({ id: o.id, x: o.x - 7, y: o.y - 12, w: 14, h: 12, golpes: 0, temb: 0 });
}
function updateHierro(dt) {
  for (const h of hierros) {
    h.temb = Math.max(0, h.temb - dt * 4);
    if (p.atkT > 0 && !p.hitSet.has(h) && overlap(attackBox(), h)) {
      p.hitSet.add(h); h.golpes++; h.temb = 1; sfx('bloqueo'); hitstop = Math.max(hitstop, .05);
      for (let i = 0; i < 8; i++) particles.push({ x: h.x + 7, y: h.y + 5, vx: (Math.random() - .5) * 160, vy: -40 - Math.random() * 90, life: .4, max: .4, c: i % 2 ? '#c8d8ff' : '#fff4d0', s: .8, g: 300, a: 1 });
      if (h.golpes >= 3) {
        h.tomado = true; save.flags['hierro:' + h.id] = true; save.hierro = (save.hierro || 0) + 1; sfx('pick');
        burst(h.x + 7, h.y + 5, 26, ['#c8d8ff', C.washi, '#6a7aa8'], 160, 0);
        showBanner('鉄', 'Hierro de estrella', `Tenés ${save.hierro}. Kanemori sabría qué hacer con él.`, 3.4);
        writeSave();
      }
    }
  }
  hierros = hierros.filter(h => !h.tomado);
}
function drawHierro(g, t) {
  for (const h of hierros) {
    const x = h.x + 7 + (h.temb > 0 ? Math.sin(t * 90) * h.temb * 2 : 0), y = h.y + h.h;
    g.fillStyle = 'rgba(0,0,0,.35)'; ellipse(g, x, y, 8, 1.4);
    g.fillStyle = '#26232e'; g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x - 6, y - 8); g.lineTo(x - 1, y - 12); g.lineTo(x + 5, y - 10); g.lineTo(x + 8, y - 3); g.lineTo(x + 7, y); g.fill();
    g.fillStyle = '#3a3646'; g.beginPath(); g.moveTo(x - 6, y - 8); g.lineTo(x - 1, y - 12); g.lineTo(x + 1, y - 6); g.fill();
    g.fillStyle = '#1a2240'; g.beginPath(); g.moveTo(x - 3, y - 2); g.lineTo(x, y - 9); g.lineTo(x + 4, y - 4); g.fill();   // la veta
    g.save(); g.globalCompositeOperation = 'lighter';
    softGlow(g, x, y - 6, 18, '150,180,255', .35 + Math.sin(t * 2) * .1);
    for (let i = 0; i < 4; i++) {   // chispas de estrella
      const k = (t * .8 + i * .37) % 1, px = x - 3 + i * 2.2, py = y - 3 - i * 1.6, r = Math.sin(k * Math.PI) * 1.8;
      g.fillStyle = 'rgba(220,235,255,.9)'; g.fillRect(px - r, py - .25, r * 2, .5); g.fillRect(px - .25, py - r, .5, r * 2);
    }
    g.restore();
    if (h.golpes) { g.strokeStyle = 'rgba(200,220,255,.8)'; g.lineWidth = .5; g.beginPath(); g.moveTo(x - 2, y - 11); g.lineTo(x, y - 7); g.lineTo(x - 2, y - 4); g.stroke(); }
  }
}

// ================= vasijas según el bioma (y cofres) =================
function grietasVasija(g, v) {
  g.strokeStyle = 'rgba(10,6,4,.9)'; g.lineWidth = .5;
  if (v.golpes >= 1) { g.beginPath(); g.moveTo(4, -12); g.lineTo(2.6, -8); g.lineTo(4.6, -5); g.stroke(); }
  if (v.golpes >= 2) { g.beginPath(); g.moveTo(-5, -10); g.lineTo(-3.2, -6); g.lineTo(-5.4, -2); g.stroke(); }
}
function selloVasija(g, y = -8.4) {
  g.fillStyle = '#e8dcc0'; g.fillRect(-1.8, y - 3.6, 3.6, 7);
  g.fillStyle = C.shu; g.font = `700 3px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('封', 0, y);
}
const VASIJA_TEMA = { bambu: 'cesto', cueva: 'barro', arrozal: 'tinaja', ciudad: 'laca', castillo: 'arcon', minas: 'crisol', nieve: 'hielo', templo: 'saisen', sumergida: 'coral', tinta: 'tintero', torii: 'ofrenda', dojo: 'laca' };
const DIBUJO_VASIJA = {
  cesto(g) {   // cesto de bambú tapado
    g.fillStyle = '#8a7a3a'; g.beginPath(); g.moveTo(-6, -12); g.lineTo(6, -12); g.lineTo(5, 0); g.lineTo(-5, 0); g.fill();
    g.strokeStyle = '#5a4a1a'; g.lineWidth = .5; for (let i = -5; i <= 5; i += 2) { g.beginPath(); g.moveTo(i, -12); g.lineTo(i * .85, 0); g.stroke(); }
    for (let y = -10; y < 0; y += 2.5) { g.beginPath(); g.moveTo(-5.8, y); g.lineTo(5.8, y); g.stroke(); }
    g.fillStyle = '#6a5a2a'; ellipse(g, 0, -12.5, 6.5, 1.6); selloVasija(g, -7);
  },
  barro(g) {   // olla de barro tosca
    g.fillStyle = '#5a4434'; g.beginPath(); g.moveTo(-3, -13); g.quadraticCurveTo(-9, -9, -6.5, -2); g.quadraticCurveTo(0, 1, 6.5, -2); g.quadraticCurveTo(9, -9, 3, -13); g.fill();
    g.fillStyle = '#3a2a20'; g.fillRect(-3.6, -14.2, 7.2, 1.6); g.fillStyle = 'rgba(120,200,170,.4)'; circle(g, 4, -4, 1.2); circle(g, -5, -6, .8); selloVasija(g, -7.6);
  },
  tinaja(g) {   // tinaja de arroz con cuerda de paja
    g.fillStyle = '#6a5038'; g.beginPath(); g.moveTo(-5, -14); g.quadraticCurveTo(-8, -7, -6, 0); g.lineTo(6, 0); g.quadraticCurveTo(8, -7, 5, -14); g.fill();
    g.fillStyle = '#c8b070'; g.fillRect(-7.4, -9, 14.8, 1.4); g.fillRect(-6.4, -4, 12.8, 1.2);
    g.fillStyle = '#e8dcc0'; ellipse(g, 0, -14, 5, 1.4); selloVasija(g, -6.4);
  },
  laca(g) {   // caja de laca negra y roja
    g.fillStyle = '#1a1014'; g.fillRect(-6.5, -11, 13, 11); g.fillStyle = '#8a2a20'; g.fillRect(-6.5, -12.4, 13, 2);
    g.fillStyle = C.kin; g.fillRect(-.8, -10.6, 1.6, 2); circle(g, -4, -5, .7); circle(g, 4, -5, .7);
    g.strokeStyle = 'rgba(216,164,69,.6)'; g.lineWidth = .4; g.beginPath(); g.moveTo(-4, -3); g.quadraticCurveTo(0, -7, 4, -3); g.stroke();
  },
  arcon(g) {   // arcón de la guardia con herrajes
    g.fillStyle = '#3a2a1a'; g.fillRect(-7, -10, 14, 10); g.fillStyle = '#4a3424'; g.beginPath(); g.moveTo(-7, -10); g.quadraticCurveTo(0, -14, 7, -10); g.fill();
    g.fillStyle = '#5a5a6a'; g.fillRect(-7, -6, 14, 1); g.fillRect(-5, -12, 1, 12); g.fillRect(4, -12, 1, 12); g.fillStyle = C.kin; g.fillRect(-1, -8, 2, 2.4);
  },
  crisol(g, v, t) {   // crisol con escoria que todavía brilla
    g.fillStyle = '#3a3030'; g.beginPath(); g.moveTo(-6, -11); g.lineTo(6, -11); g.lineTo(4, 0); g.lineTo(-4, 0); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,${120 + Math.sin(t * 3) * 30 | 0},50,.9)`; ellipse(g, 0, -11, 5.5, 1.4); softGlow(g, 0, -12, 10, '255,130,60', .4); g.restore();
    g.fillStyle = '#5a4a44'; g.fillRect(-7, -12, 2, 1.4); selloVasija(g, -5.6);
  },
  hielo(g) {   // vasija atrapada en hielo
    DIBUJO_VASIJA.barro(g);
    g.fillStyle = 'rgba(200,225,255,.45)'; g.beginPath(); g.moveTo(-8, 0); g.lineTo(-8.5, -10); g.lineTo(-3, -16); g.lineTo(5, -15); g.lineTo(8.5, -8); g.lineTo(8, 0); g.fill();
    g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(-6, -12, 1, 6); g.fillRect(5, -10, .8, 4);
  },
  saisen(g) {   // caja de ofrendas del santuario
    g.fillStyle = '#4a2a1a'; g.fillRect(-7, -9, 14, 9); g.fillStyle = '#2a1810'; for (let i = -6; i <= 5; i += 2) g.fillRect(i, -9, 1, 2.6);
    g.fillStyle = '#e8dcc0'; g.font = `700 3.4px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('奉納', 0, -4);
    g.fillStyle = C.shu; g.fillRect(-7.5, -10.4, 15, 1.4);
  },
  coral(g) {   // vasija ahogada, con lapas y algas
    DIBUJO_VASIJA.barro(g);
    g.fillStyle = '#3a6a5a'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-4 + i * 4, -13); g.quadraticCurveTo(-6 + i * 4, -17, -3 + i * 4, -19); g.lineTo(-3.4 + i * 4, -13); g.fill(); }
    g.fillStyle = '#c8c0a8'; circle(g, -5, -3, 1); circle(g, 5, -6, .8); circle(g, 2, -2, .7);
  },
  tintero(g) {   // un tintero enorme
    g.fillStyle = '#0a090c'; ellipse(g, 0, -5, 7, 5); g.fillRect(-3, -12, 6, 4);
    g.strokeStyle = 'rgba(232,224,208,.6)'; g.lineWidth = .4; g.beginPath(); g.ellipse(0, -5, 7, 5, 0, 0, TAU); g.stroke();
    g.fillStyle = '#e8e0d0'; g.fillRect(-1.2, -9, 2.4, 6); g.fillStyle = C.shu; g.fillRect(-.3, -8.5, .6, 4.6);
  },
  ofrenda(g) {   // ofrenda de sake frente a un torii
    g.fillStyle = '#c8382a'; g.fillRect(-7, -14, 1.4, 14); g.fillRect(5.6, -14, 1.4, 14); g.fillRect(-8, -14, 16, 1.4);
    DIBUJO_VASIJA.tinaja(g);
  },
  cofre(g) {   // cofre del tesoro: laca, oro y una cuerda roja
    g.fillStyle = '#1a0e10'; g.fillRect(-9, -11, 18, 11); g.fillStyle = '#2a1418'; g.beginPath(); g.moveTo(-9, -11); g.quadraticCurveTo(0, -16, 9, -11); g.fill();
    g.fillStyle = C.kin; g.fillRect(-9, -11.4, 18, 1); g.fillRect(-9, -1, 18, 1); g.fillRect(-1.6, -10, 3.2, 3.6);
    g.strokeStyle = C.shu; g.lineWidth = .8; g.beginPath(); g.moveTo(-6, -13.6); g.lineTo(-6, 0); g.moveTo(6, -13.6); g.lineTo(6, 0); g.stroke();
    g.fillStyle = 'rgba(216,164,69,.5)'; g.font = `700 4px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('宝', 0, -5);
  },
};
// dibuja la variante de la vasija si corresponde (43-moneda.js la llama primero); false = la de siempre
function vasijaPorBioma(g, v, t) {
  const est = v.mon >= 60 ? 'cofre' : VASIJA_TEMA[cur && cur.theme];
  if (!est || !DIBUJO_VASIJA[est]) return false;
  const tb = v.temb > 0 ? Math.sin(t * 90) * v.temb * 4 : 0;
  g.save(); g.translate(v.x + v.w / 2 + tb, v.y + v.h);
  g.fillStyle = 'rgba(0,0,0,.35)'; ellipse(g, 0, 0, est === 'cofre' ? 10 : 7, 1.3);
  if (est === 'cofre') { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 0, -8, 16, '230,180,80', .25 + Math.sin(t * 2) * .08); g.restore(); }
  DIBUJO_VASIJA[est](g, v, t); grietasVasija(g, v);
  g.restore();
  return true;
}

// ================= lecturas: formas nuevas =================
const DIBUJO_LECTURA = {
  jizo(g, x, y, L, t) {   // jizō de piedra con babero rojo
    g.fillStyle = '#5a5a64'; g.fillRect(x - 4, y - 10, 8, 10); circle(g, x, y - 12, 3.6);
    g.fillStyle = '#6a6a74'; g.fillRect(x - 4, y - 10, 2, 10);
    g.fillStyle = C.shu; g.beginPath(); g.moveTo(x - 4.4, y - 9.6); g.lineTo(x + 4.4, y - 9.6); g.lineTo(x, y - 4.6); g.fill();
    g.fillStyle = '#3a3a44'; g.fillRect(x - 1.6, y - 12.5, 1, .5); g.fillRect(x + .8, y - 12.5, 1, .5);
    g.fillStyle = '#4a4a54'; g.fillRect(x - 6, y - 1, 12, 1.4);
  },
  ema(g, x, y, L, t) {   // tablillas votivas colgadas de un travesaño
    g.fillStyle = '#3a2418'; g.fillRect(x - 9, y - 14, 1.4, 14); g.fillRect(x + 7.6, y - 14, 1.4, 14); g.fillRect(x - 10, y - 14.5, 20, 1.6);
    for (let i = 0; i < 3; i++) {
      const ex = x - 6 + i * 6, a = Math.sin(t * 1.5 + i) * .08;
      g.save(); g.translate(ex, y - 12.5); g.rotate(a);
      g.fillStyle = '#c8a878'; g.beginPath(); g.moveTo(-2.4, 1); g.lineTo(0, -.4); g.lineTo(2.4, 1); g.lineTo(2.4, 5); g.lineTo(-2.4, 5); g.fill();
      g.fillStyle = 'rgba(40,20,10,.7)'; g.fillRect(-1.4, 2, 2.8, .4); g.fillRect(-1.4, 3.2, 2, .4); g.restore();
    }
    g.fillStyle = 'rgba(30,18,12,.8)'; g.font = `700 4px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(L.kanji || '絵', x, y - 2.5);
  },
  pergamino(g, x, y, L, t) {   // rollo abierto sobre un atril
    g.fillStyle = '#2a1810'; g.fillRect(x - .8, y - 9, 1.6, 9); g.fillRect(x - 4, y - 1, 8, 1);
    g.save(); g.translate(x, y - 11); g.rotate(-.25);
    g.fillStyle = '#e8dcc0'; g.fillRect(-6, -3, 12, 6); g.fillStyle = '#5a3a20'; g.fillRect(-7, -3.4, 1.6, 6.8); g.fillRect(5.4, -3.4, 1.6, 6.8);
    g.fillStyle = 'rgba(30,18,12,.8)'; g.font = `700 4px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(L.kanji || '巻', 0, .2);
    g.restore();
  },
  mirador(g, x, y, L, t) {   // piedra para sentarse a mirar
    g.fillStyle = '#4a4656'; g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x - 6, y - 4); g.lineTo(x + 6, y - 5); g.lineTo(x + 7, y); g.fill();
    g.fillStyle = '#5a5666'; g.fillRect(x - 5, y - 5, 10, 1.2);
    g.fillStyle = 'rgba(232,224,208,.75)'; g.font = `700 4px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('眺', x, y - 2.4);
    g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, x, y - 8, 10, '255,220,150', .15 + Math.sin(t * 2) * .05); g.restore();
  },
};

// ================= lecturas de las zonas (BORRADOR) =================
Object.assign(LECTURAS, {
  'bosque-1': { forma: 'jizo', kanji: '地', lineas: ['Un jizō a la entrada del bosque, con un babero nuevo.', 'Alguien le dejó un caqui. Los soldados no entran acá: dicen que el bambú se mueve solo.'] },
  'bosque-2': { forma: 'cartel', kanji: '樵', lineas: ['Cartel del leñador: «Se busca cabeza. Es mía. Si la ven, no la miren a los ojos.»', 'Abajo, con otra letra: «Mame la tiene. Pregúntenle al tanuki.»'] },
  'bosque-mirador': { forma: 'mirador', lineas: ['Desde la copa del bambú se ve la aldea: todavía arde, pero el humo no sube.', 'El fuego está quieto, como pintado. Un fuego así no lo prendió un soldado.'] },
  'cuevas-1': { forma: 'lapida', kanji: '坑', lineas: ['«A los mineros del pozo, que bajaron a buscar agua y encontraron fuego azul.»', 'La lista de nombres sigue hasta el piso. Los últimos están escritos con prisa.'] },
  'cuevas-2': { forma: 'pergamino', kanji: '記', lineas: ['Diario de un minero: «Los fuegos azules no queman. Lloran.»', '«Hoy uno me siguió hasta la salida y no se animó a cruzar. Creo que era mi vecino.»'] },
  'cuevas-mirador': { forma: 'mirador', lineas: ['Un hueco en la roca deja ver el lago de abajo, quieto y negro.', 'En el fondo hay techos. Techos de casas, bajo el agua.'] },
  'arrozales-1': { forma: 'jizo', kanji: '田', lineas: ['El jizō de los arrozales tiene barro hasta las rodillas.', 'Le dejaron tres granos de arroz. Uno por cada cosecha que no llegó.'] },
  'arrozales-2': { forma: 'cartel', kanji: '水', lineas: ['«Orden del señor Kuroda: las compuertas quedan cerradas. Nadie riega para el valle quemado.»', 'Alguien rayó «Kuroda» y escribió encima: «el kappa manda acá».'] },
  'arrozales-mirador': { forma: 'mirador', lineas: ['El agua de los arrozales refleja el castillo dado vuelta.', 'Visto así, parece que la montaña está abajo y el cielo arriba es un pozo.'] },
  'ciudad-1': { forma: 'cartel', kanji: '町', lineas: ['«Toque de queda al ponerse el sol. Los faroleros darán aviso.»', '«Quien hable de la montaña será llevado al castillo.»'] },
  'ciudad-2': { forma: 'ema', kanji: '願', lineas: ['Ema del templo del barrio. Uno dice: «Que mi hijo vuelva de la guardia.»', 'Otro: «Que el fuego de la aldea no baje hasta acá.» Otro, con letra de niño: «Quiero ver un tanuki.»'] },
  'ciudad-mirador': { forma: 'mirador', lineas: ['Desde los techos se ve la muralla entera, y arriba la torre con su luz.', 'Esa luz no se apagó en diez años. Dicen que el señor no duerme.'] },
  'arena-1': { forma: 'pergamino', kanji: '道', lineas: ['Reglamento del dōjō: «Primero se aprende a caer. Después, a levantarse. Recién ahí, a pegar.»', 'Es lo mismo que decía el maestro. Con las mismas palabras.'] },
  'muralla-1': { forma: 'lapida', kanji: '城', lineas: ['Piedra fundacional: «Muralla levantada por orden del clan Kuroda para guardar el paso.»', 'No dice guardar la ciudad. Dice guardar el paso. Mirando hacia la montaña.'] },
  'muralla-2': { forma: 'pergamino', kanji: '番', lineas: ['Turnos de guardia. Un nombre aparece todas las noches: Heisuke.', 'Al margen: «Heisuke pidió volver a su casa. Denegado. Nadie baja hasta que la montaña duerma.»'] },
  'muralla-mirador': { forma: 'mirador', lineas: ['Desde la torre se ve todo: la aldea, el río, el bosque, la ciudad.', 'Y del otro lado, el paso nevado y el santuario. Una sola línea, de la aldea a la cumbre.'] },
  'forja-1': { forma: 'lapida', kanji: '鍛', lineas: ['«Kanemori, herrero. Forjó la espada del maestro con hierro caído del cielo.»', '«Murió en su fragua. La fragua no se enteró.»'] },
  'forja-2': { forma: 'pergamino', kanji: '鉄', lineas: ['Notas de Kanemori: «Cuatro vetas de hierro de estrella quedan en estas minas.»', '«Con cuatro, cualquier hoja corta lo que no se ve.»'] },
  'forja-mirador': { forma: 'mirador', lineas: ['Por una grieta se ve el corazón de la mina: un horno que respira solo.', 'Alguien sigue avivando el fuego. Alguien grande.'] },
  'paso-1': { forma: 'jizo', kanji: '道', lineas: ['El jizō del paso está enterrado en nieve hasta el cuello.', 'Le pusieron un sombrero de paja. Alguien que subió por acá se acordó de él.'] },
  'paso-2': { forma: 'ema', kanji: '登', lineas: ['Tablillas de peregrinos, todas con la misma fecha, diez años atrás.', '«Subimos a pedirle al maestro que apague el fuego.» Ninguna tablilla dice que bajaron.'] },
  'paso-mirador': { forma: 'mirador', lineas: ['Arriba de las nubes, el santuario. Una espada clavada brilla en el patio.', 'No está apoyada. Está clavada. Como un clavo que sostiene algo.'] },
  'santuario-1': { forma: 'ema', kanji: '師', lineas: ['Ema con la letra del maestro: «Que mis discípulos no suban nunca hasta acá.»', 'Al lado, otra, con la letra de O-Tsuya: «Que suban.»'] },
  'santuario-2': { forma: 'pergamino', kanji: '封', lineas: ['«El sello se sostiene con una hoja y un nombre. La hoja es la espada. El nombre, el de quien la clava.»', '«Si la hoja se saca, el nombre debe quedarse.»'] },
  'santuario-mirador': { forma: 'mirador', lineas: ['Desde el santuario, el valle parece un dibujo en tinta.', 'Y la aldea, una mancha roja que no se seca.'] },
  'sumergida-1': { forma: 'lapida', kanji: '沈', lineas: ['Un cartel de la aldea, bajo el agua: el mismo nombre que la aldea quemada.', 'La fecha es de hace cien años. La aldea ya había ardido una vez. Y se había hundido.'] },
  'sumergida-2': { forma: 'jizo', kanji: '水', lineas: ['Un jizō bajo el agua, con un babero que no se pudre.', 'Tiene la misma cara que el de la entrada del bosque.'] },
  'sumergida-mirador': { forma: 'mirador', lineas: ['Mirando para arriba, la superficie del agua es un cielo de plata.', 'Del otro lado se mueven sombras. Desde acá, la aldea de arriba es la que está ahogada.'] },
  'abismo-1': { forma: 'pergamino', kanji: '無', lineas: ['Un pergamino en blanco. Cuando lo mirás, aparece tu nombre.', 'Cuando dejás de mirarlo, se borra.'] },
  'abismo-mirador': { forma: 'mirador', lineas: ['No hay nada que mirar.', 'Y sin embargo, alguien dejó una piedra para sentarse.'] },
  'torii-1': { forma: 'ema', kanji: '狐', lineas: ['«Novecientos noventa y nueve torii. Falta uno. El que lo levante, que me avise.» — la zorra.'] },
  'torii-mirador': { forma: 'mirador', lineas: ['Desde el último torii, la fila roja baja hasta perderse en la niebla.', 'Contarlos de vuelta no tiene sentido: cada vez son más.'] },
});
