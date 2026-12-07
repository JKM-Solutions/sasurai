/* ---------- Escenas y diálogos ----------
   Una escena es una función generadora que recibe E (los pasos disponibles):

     function* (E) {
       yield E.franjas(true);
       yield E.camara({ x: 200, y: 120 });
       yield E.decir('tetsu', ['Mirá quién volvió.', 'La espada es mía.']);
       const i = yield E.elegir(['Pelear', 'Irse']);
       if (i === 0) yield E.cartel('鉄', 'Tetsu', 'El otro discípulo');
       yield E.franjas(false);
     }

   Cada yield entrega una «espera» que el motor actualiza en cada paso fijo hasta que termina; lo que
   devuelve la espera (la opción elegida, por ejemplo) es el resultado del yield. Para reusar trozos:
   yield* otraEscena(E). Mientras corre una escena el protagonista no recibe controles (salvo los que
   mande la escena), los enemigos y los peligros se detienen, y el HUD se esconde si hay franjas.

   Se arranca con correrEscena(fn, ...args). Las escenas de la historia viven en 6x-historia-*.js. */
let escena = null;
let camGuion = null;                       // centro de cámara pedido por la escena (null = sigue al PJ)
const escKeys = { left: false, right: false };
const ESC = { franjas: 0, franjasObj: 0, caja: null, cartel: null, recuerdo: null, velo: 0, veloObj: 0, veloV: 2 };
// (sus sonidos están en 07-audio.js, RECETAS)

function correrEscena(fn, ...args) {
  if (escena) return false;
  escena = { it: fn(E, ...args) };
  avanzarEscena(undefined);
  return true;
}
function avanzarEscena(valor) {
  try {
    const r = escena.it.next(valor);
    if (r.done) return terminarEscena();
    escena.espera = r.value || E.esperar(0);
  } catch (err) { console.error('Error en la escena:', err); terminarEscena(); }
}
function terminarEscena() {
  escena = null; camGuion = null; escKeys.left = escKeys.right = false; ESC.salta = false; ESC.mantiene = 0;
  ESC.franjasObj = 0; ESC.caja = null; ESC.veloObj = 0; ESC.tienda = null; ESC.amuletos = null;
}
// Se llama en cada paso fijo (10-loop.js). Lee pressed para avanzar textos y elegir.
function updateEscena(dt) {
  ESC.franjas = approach(ESC.franjas, ESC.franjasObj, dt / .4);
  ESC.velo = approach(ESC.velo, ESC.veloObj, dt * ESC.veloV);
  // mantener el ataque 0,8 s saltea la escena: se corre entera de golpe (con el mundo), y se frena sola en
  // una elección, la tienda o los amuletos (eso no se elige por vos)
  ESC.mantiene = escena && keys.attack ? (ESC.mantiene || 0) + dt : 0;
  if (escena && ESC.mantiene >= .8 && !ESC.salta) { ESC.salta = true; sfx('ui'); }
  if (ESC.salta) {
    let k = 0;
    while (escena && k++ < 1500) {
      if ((ESC.caja && ESC.caja.opciones) || ESC.tienda || ESC.amuletos) { ESC.salta = false; ESC.mantiene = -10; break; }
      const w = escena.espera;
      if (w.tick(1 / 60)) avanzarEscena(w.valor); else pasoEnEscena(1 / 60);
    }
    ESC.franjas = ESC.franjasObj; ESC.velo = ESC.veloObj;
    return;
  }
  let n = 0;
  while (escena && n++ < 30) {
    const w = escena.espera;
    if (!w.tick(dt)) break;
    dt = 0; avanzarEscena(w.valor);
  }
}
// El mundo durante una escena: el PJ sólo con las teclas que manda la escena, sin enemigos ni peligros.
function pasoEnEscena(dt) {
  const real = Object.assign({}, keys);
  for (const k in keys) keys[k] = false;
  keys.left = escKeys.left; keys.right = escKeys.right;
  clearPressed();
  try { updatePlayer(dt); } finally { Object.assign(keys, real); }
  updateScarf(); updateCam(dt); updateNPCs(dt); updateJefe(dt);
}

/* --- pasos --- */
const espera = (tick, extra) => Object.assign({ valor: undefined, tick }, extra);
const avanza = () => pressed.jump || pressed.attack || ESC.salta;
const E = {
  esperar(s) { let t = 0; return espera(dt => (t += dt) >= s); },
  franjas(on) { ESC.franjasObj = on ? 1 : 0; return espera(() => Math.abs(ESC.franjas - ESC.franjasObj) < .01); },
  // quien: id de NPCS, 'pj' o null (narración). textos: uno o varios (cada uno espera su tecla)
  decir(quien, textos) {
    const lista = Array.isArray(textos) ? textos : [textos];
    ESC.caja = { quien, lista, i: 0, chars: 0, t: 0 };
    return espera(dt => {
      const c = ESC.caja; if (!c) return true;
      const txt = c.lista[c.i], antes = Math.floor(c.chars);
      c.t += dt; c.chars = Math.min(txt.length, c.chars + dt * 48);
      if (Math.floor(c.chars) !== antes && Math.floor(c.chars) % 3 === 0 && txt[Math.floor(c.chars)] !== ' ') sfx('voz');
      if (!avanza() || c.t < .12) return false;
      if (c.chars < txt.length) { c.chars = txt.length; return false; }
      if (++c.i < c.lista.length) { c.chars = 0; c.t = 0; return false; }
      ESC.caja = null; return true;
    });
  },
  // opciones en la caja; arriba/abajo para elegir, saltar o atacar para confirmar. Devuelve el índice.
  elegir(opciones, pregunta = '') {
    ESC.caja = { quien: 'pj', lista: [pregunta], i: 0, chars: pregunta.length, t: 0, opciones, sel: 0 };
    const w = espera(dt => {
      const c = ESC.caja; c.t += dt;
      if (pressed.up) { c.sel = (c.sel + opciones.length - 1) % opciones.length; sfx('voz'); }
      if (pressed.down) { c.sel = (c.sel + 1) % opciones.length; sfx('voz'); }
      if (!avanza() || c.t < .15) return false;
      w.valor = c.sel; ESC.caja = null; return true;
    });
    return w;
  },
  // centro de cámara: {x, y} en la sala, un NPC ('npc:id') o null para volver al PJ. Espera a llegar.
  camara(obj, maxT = 2) {
    if (typeof obj === 'string' && obj.startsWith('npc:')) { const n = npcPorId(obj.slice(4)); obj = n ? { x: n.x, y: n.y - 10 } : null; }
    camGuion = obj;
    let t = 0;
    return espera(dt => {
      t += dt;
      const tg = camTarget(); const lx = Math.max(0, Math.min(W - VW, tg.x)), ly = Math.max(0, Math.min(H - VH, tg.y));
      return t >= maxT || (t > .2 && Math.abs(cam.x - lx) < 1.5 && Math.abs(cam.y - ly) < 1.5);
    });
  },
  // el PJ camina hasta x (unidades de la sala)
  caminar(x, maxT = 4) {
    let t = 0;
    return espera(dt => {
      t += dt; const cx = p.x + p.w / 2, d = x - cx;
      escKeys.right = d > 2; escKeys.left = d < -2;
      if (Math.abs(d) <= 2 || t >= maxT) { escKeys.left = escKeys.right = false; return Math.abs(p.vx) < 5 || t >= maxT; }
      return false;
    });
  },
  mirar(dir) { if (typeof dir === 'string') { const n = npcPorId(dir); if (n) dir = n.x < p.x + p.w / 2 ? -1 : 1; } p.face = dir < 0 ? -1 : 1; return E.esperar(0); },
  // cartel de presentación (jefes y minijefes): kanji grande, nombre y subtítulo
  cartel(kanji, nombre, sub = '', dur = 3.4) {
    ESC.cartel = { kanji, nombre, sub, t: 0, dur }; sfx('gong'); shake = Math.max(shake, .25);
    return espera(dt => { const c = ESC.cartel; if (!c) return true; c.t += dt; if (c.t >= c.dur) { ESC.cartel = null; return true; } return false; });
  },
  // recuerdo: pantalla de washi con líneas en tinta que aparecen de a una; se cierra con una tecla
  recuerdo(lineas, titulo = '記憶') {
    ESC.recuerdo = { lineas, titulo, t: 0, fin: -1 };
    const PASO = 1.5;
    return espera(dt => {
      const r = ESC.recuerdo; r.t += dt;
      if (r.fin < 0) { if (r.t > lineas.length * PASO + .4 && avanza()) { r.fin = 0; sfx('tinta'); } return false; }
      r.fin += dt; if (r.fin >= .9) { ESC.recuerdo = null; return true; } return false;
    });
  },
  velo(a, s = .5) { ESC.veloObj = a; ESC.veloV = 1 / Math.max(.01, s); return espera(() => Math.abs(ESC.velo - a) < .01); },
  marca(flag, v = true) { save.flags[flag] = v; writeSave(); return E.esperar(0); },
  sonido(n) { sfx(n); return E.esperar(0); },
  temblor(s = .3) { shake = Math.max(shake, s); return E.esperar(0); },
  aviso(kanji, titulo, sub, dur = 3.2) { showBanner(kanji, titulo, sub, dur); return E.esperar(0); },
  // el NPC desaparece en una nube de tinta (se va de la escena)
  npcIrse(id) {
    const n = npcPorId(id);
    if (n) { n.oculto = true; burst(n.x, n.y - 8, 26, ['#0b0a10', '#2a2633', C.washi], 120, -40); sfx('tinta'); }
    return E.esperar(.4);
  },
};

/* --- dibujo (pantalla) --- */
function lineasTexto(g, str, maxW) {
  const out = []; let line = '';
  for (const w of str.split(' ')) {
    const test = line ? line + ' ' + w : w;
    if (g.measureText(test).width > maxW && line) { out.push(line); line = w; } else line = test;
  }
  if (line) out.push(line);
  return out;
}
function drawEscenaUI(t) {
  const g = ctx;
  ui = Math.max(.7, Math.min(2.4, cv.height / 430));
  g.setTransform(ui, 0, 0, ui, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const sw = cv.width / ui, sh = cv.height / ui;
  if (escena && ESC.mantiene > .15) {   // mantener para saltear: un círculo que se completa
    const k = Math.min(1, (ESC.mantiene - .15) / .65), x = sw - 22, y = sh - 22;
    g.strokeStyle = 'rgba(239,230,210,.25)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(239,230,210,.9)'; g.beginPath(); g.arc(x, y, 8, -Math.PI / 2, -Math.PI / 2 + k * TAU); g.stroke();
    g.fillStyle = 'rgba(239,230,210,.7)'; g.font = `11px ${SERIF}`; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText('saltear', x - 13, y);
  }
  // aviso para hablar
  if (npcCerca && !escena && state === 'play') {
    const sx = (npcCerca.x - cam.x) * S / ui, sy = (npcCerca.y - npcCerca.def.alto - 9 - cam.y) * S / ui;
    const tx = document.documentElement.classList.contains('touch') ? '▲ hablar' : tecla('up') + ' hablar';
    g.font = `600 11px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(tx).width + 12, a = .75 + Math.sin(t * 4) * .2;
    g.globalAlpha = a; g.fillStyle = 'rgba(6,6,14,.75)'; g.fillRect(sx - w / 2, sy - 9, w, 18);
    g.fillStyle = '#efe6d2'; g.fillText(tx, sx, sy + .5); g.globalAlpha = 1;
  }
  if (puertaCerca && !escena && state === 'play') {
    const sx = (puertaCerca.x - cam.x) * S / ui, sy = (puertaCerca.y - 36 - cam.y) * S / ui;
    const tx = (document.documentElement.classList.contains('touch') ? '▲ ' : tecla('up') + ' ') + (puertaCerca.lectura ? 'leer' : cur.interior ? 'salir' : 'entrar');
    g.font = `600 11px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(tx).width + 12;
    g.globalAlpha = .75 + Math.sin(t * 4) * .2; g.fillStyle = 'rgba(6,6,14,.75)'; g.fillRect(sx - w / 2, sy - 9, w, 18);
    g.fillStyle = '#efe6d2'; g.fillText(tx, sx, sy + .5); g.globalAlpha = 1;
  }
  drawAvisoLinterna(g, t);   // «↑ amuletos» (45-omamori.js)
  // franjas
  if (ESC.franjas > 0) {
    const e = ESC.franjas * ESC.franjas * (3 - 2 * ESC.franjas), bh = sh * .11 * e;
    g.fillStyle = '#030306'; g.fillRect(0, 0, sw, bh); g.fillRect(0, sh - bh, sw, bh);
  }
  drawBarraJefe(g, sw, sh);
  if (ESC.tienda) drawTienda(g, sw, sh, t);
  if (ESC.amuletos) drawAmuletos(g, sw, sh, t);
  if (ESC.caja) drawCaja(g, sw, sh, t);
  if (ESC.cartel) drawCartel(g, sw, sh);
  if (ESC.velo > 0) { g.fillStyle = `rgba(2,2,6,${ESC.velo})`; g.fillRect(0, 0, sw, sh); }
  if (ESC.recuerdo) drawRecuerdo(g, sw, sh, t);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.globalAlpha = 1;
}
function drawCaja(g, sw, sh, t) {
  const c = ESC.caja, def = NPCS[c.quien];
  const bw = Math.min(document.documentElement.classList.contains('app') ? sw * .5 : sw - 24, 540), x0 = (sw - bw) / 2;   // modo app: la caja ocupa la mitad central y no tapa Tajo ni Saltar (r11 ítem 4)
  const nOp = c.opciones ? c.opciones.length : 0;
  const bh = c.opciones ? 30 + nOp * 19 + (c.lista[0] ? 18 : 0) : 84;
  const y0 = ESC.franjas > .5 && !c.opciones ? 10 : sh - bh - Math.max(14, sh * .11 * ESC.franjas + 8);   // con franjas (presentaciones), arriba: no tapa a los que hablan
  g.fillStyle = 'rgba(5,5,10,.86)'; g.fillRect(x0, y0, bw, bh);
  g.strokeStyle = 'rgba(239,230,210,.45)'; g.lineWidth = 1; g.strokeRect(x0 + 3.5, y0 + 3.5, bw - 7, bh - 7);
  g.fillStyle = C.shu; g.fillRect(x0 + 3, y0 + 3, 2, bh - 6);
  let tx = x0 + 18;
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  if (def) {   // sello con el kanji del personaje y su nombre
    const sx = x0 + 34, sy = y0 + bh / 2;
    g.fillStyle = def.color; g.save(); g.translate(sx, sy); g.rotate(-.06); g.fillRect(-17, -17, 34, 34);
    g.strokeStyle = 'rgba(239,230,210,.75)'; g.strokeRect(-13.5, -13.5, 27, 27);
    g.fillStyle = '#f4ecd8'; g.font = `700 19px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(def.kanji, 0, 1); g.restore();
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    tx = x0 + 62;
    g.fillStyle = def.color; g.font = `700 14px ${SERIF}`; g.fillText(def.nombre, tx, y0 + 22);
  }
  const tw = x0 + bw - 18 - tx;
  if (c.opciones) {
    let y = y0 + 22;
    if (c.lista[0]) { g.fillStyle = '#cfc8d9'; g.font = `400 13px ${SANS}`; g.fillText(c.lista[0], tx, y); y += 18; }
    c.opciones.forEach((o, i) => {
      const on = i === c.sel;
      g.fillStyle = on ? '#efe6d2' : 'rgba(207,200,217,.6)'; g.font = `${on ? 700 : 400} 13px ${SANS}`;
      g.fillText((on ? '▸ ' : '   ') + o, tx, y + 4 + i * 19);
    });
    return;
  }
  g.font = c.quien ? `400 13.5px ${SANS}` : `italic 400 13.5px ${SERIF}`;
  g.fillStyle = c.quien ? '#efe6d2' : '#d8cfe0';
  const txt = c.lista[c.i], lin = lineasTexto(g, txt, tw);
  let resto = Math.floor(c.chars), y = y0 + (def ? 42 : 30);
  for (const l of lin) { if (resto <= 0) break; g.fillText(l.slice(0, resto), tx, y); resto -= l.length + 1; y += 18; }
  if (c.chars >= txt.length) {   // ▼ para seguir
    g.fillStyle = C.shu; const by = y0 + bh - 14 + Math.sin(t * 6) * 1.5;
    g.beginPath(); g.moveTo(x0 + bw - 22, by); g.lineTo(x0 + bw - 14, by); g.lineTo(x0 + bw - 18, by + 5); g.fill();
  }
}
function drawCartel(g, sw, sh) {
  const c = ESC.cartel, k = c.t / c.dur;
  const a = Math.min(1, c.t / .35, (c.dur - c.t) / .5);
  const cy = sh * .42;
  g.save(); g.globalAlpha = Math.max(0, a);
  const gr = g.createLinearGradient(0, cy - 70, 0, cy + 70);
  gr.addColorStop(0, 'rgba(3,3,8,0)'); gr.addColorStop(.5, 'rgba(3,3,8,.72)'); gr.addColorStop(1, 'rgba(3,3,8,0)');
  g.fillStyle = gr; g.fillRect(0, cy - 70, sw, 140);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(200,56,42,.32)'; g.font = `700 ${Math.min(150, sh * .34)}px ${SERIF}`;
  g.fillText(c.kanji, sw / 2 + (k - .5) * 30, cy + 4);
  if (c.sub) { g.fillStyle = '#cfc8d9'; g.font = `400 13px ${SERIF}`; g.fillText(c.sub, sw / 2, cy - 30); }
  const fs = Math.min(46, sw / 9);
  g.fillStyle = '#f4ecd8'; g.font = `700 ${fs}px ${SERIF}`; g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 14;
  g.fillText(c.nombre, sw / 2, cy + 6); g.shadowBlur = 0;
  // trazo de pincel que se dibuja de izquierda a derecha
  const tw = g.measureText(c.nombre).width / 2 + 50, prog = Math.min(1, c.t / .7);
  g.fillStyle = C.shu; g.beginPath();
  g.moveTo(sw / 2 - tw, cy + fs * .62); g.quadraticCurveTo(sw / 2, cy + fs * .62 - 3, sw / 2 - tw + tw * 2 * prog, cy + fs * .62 + 1);
  g.lineTo(sw / 2 - tw + tw * 2 * prog, cy + fs * .62 + 3.5); g.quadraticCurveTo(sw / 2, cy + fs * .62 + 3, sw / 2 - tw, cy + fs * .62 + 2.2); g.fill();
  g.restore();
}
function drawRecuerdo(g, sw, sh, t) {
  const r = ESC.recuerdo, PASO = 1.5;
  const a = r.fin < 0 ? Math.min(1, r.t / .8) : Math.max(0, 1 - r.fin / .9);
  g.save(); g.globalAlpha = a;
  g.fillStyle = '#e9dfc8'; g.fillRect(0, 0, sw, sh);
  if (washiPat) { g.globalCompositeOperation = 'multiply'; g.fillStyle = washiPat; g.fillRect(0, 0, sw, sh); g.globalCompositeOperation = 'source-over'; }
  const vg = g.createRadialGradient(sw / 2, sh / 2, Math.min(sw, sh) * .3, sw / 2, sh / 2, Math.max(sw, sh) * .7);
  vg.addColorStop(0, 'rgba(60,40,20,0)'); vg.addColorStop(1, 'rgba(60,40,20,.35)'); g.fillStyle = vg; g.fillRect(0, 0, sw, sh);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(200,56,42,.85)'; g.font = `700 22px ${SERIF}`; g.fillText(r.titulo, sw / 2, sh * .2);
  const fs = Math.min(19, sw / 26), lh = fs * 2;
  g.font = `400 ${fs}px ${SERIF}`;
  const y0 = sh / 2 - (r.lineas.length - 1) * lh / 2;
  r.lineas.forEach((l, i) => {
    const la = Math.max(0, Math.min(1, (r.t - i * PASO) / .9));
    if (!la) return;
    g.globalAlpha = a * la; g.fillStyle = '#1a1210';
    g.fillText(l, sw / 2, y0 + i * lh + (1 - la) * 4);
  });
  if (r.fin < 0 && r.t > r.lineas.length * PASO + .4) {
    g.globalAlpha = a * (.5 + Math.sin(t * 3) * .3); g.fillStyle = '#5a4a3a'; g.font = `400 11px ${SANS}`;
    g.fillText('— seguir —', sw / 2, sh * .84);
  }
  g.restore();
}
