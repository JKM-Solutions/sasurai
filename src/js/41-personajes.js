/* ---------- Personajes (NPC) y disparadores de escena ----------
   Se ubican en Tiled, en una capa de OBJETOS de la sala (tools/build.mjs los pasa a room.objs):
     · punto de clase «npc», con nombre = id del personaje (p. ej. «otsuya»): los pies del NPC.
     · rectángulo de clase «escena», con nombre = id de la escena: al entrar el PJ, corre una vez.
   Cada personaje se registra en NPCS (en los archivos 6x-historia-*.js):
     NPCS.otsuya = {
       nombre, kanji, color,                // para la caja de diálogo
       alto,                                // en unidades (para el aviso «hablar»)
       aspecto: { ropa, ... },              // figura por código (ver figura()) mientras no tenga títere
       esta() { return true; },             // opcional: si aparece (según la historia)
       *hablar(E, n, vez) { ... },          // conversación; vez = cuántas veces se habló antes
     };
   Las escenas por zona se registran en ESCENAS[id] = function* (E, zona) { ... }. */
const NPCS = {};
const ESCENAS = {};
const LECTURAS = {};   // id -> { kanji, titulo, lineas: [...], forma: 'cartel'|'lapida' } (objeto «lectura» en Tiled)
let npcs = [], disparadores = [], puertas = [], npcCerca = null, puertaCerca = null;

function npcPorId(id) { return npcs.find(n => n.id === id && !n.oculto) || null; }
function prepararObjetos(room) {
  jefeReset();   // una pelea sin terminar se deshace (42-jefes.js)
  npcs = []; disparadores = []; puertas = []; npcCerca = null; puertaCerca = null;
  prepararMoneda(room);   // vasijas y bolsa perdida (43-moneda.js)
  prepararOmamori(room);   // amuletos tirados en la sala (45-omamori.js)
  prepararBestias(room);   // enemigos comunes (46-bestiario.js)
  prepararHierro(room);   // hierro de estrella (50-objetos.js)
  for (const o of room.objs || []) {
    if (o.t === 'npc') {
      const def = NPCS[o.id];
      if (!def) { console.warn(`NPC desconocido «${o.id}» en ${room.key}`); continue; }
      if (def.esta && !def.esta()) continue;
      npcs.push({ id: o.id, def, x: o.x, y: o.y, face: -1, fase: hash(o.x, o.y) * 6, oculto: false });
    } else if (o.t === 'puerta') {
      puertas.push(o);
    } else if (o.t === 'lectura') {
      if (!LECTURAS[o.id]) { console.warn(`Lectura desconocida «${o.id}» en ${room.key}`); continue; }
      puertas.push(Object.assign({ lectura: LECTURAS[o.id] }, o));
    } else if (o.t === 'escena') {
      if (!ESCENAS[o.id]) { console.warn(`Escena desconocida «${o.id}» en ${room.key}`); continue; }
      if (save.flags['vista:' + o.id]) continue;
      o.hecho = false;   // el objeto es de la sala y dura toda la partida: si moriste ante el jefe, la escena vuelve a correr
      disparadores.push(o);
    }
  }
}
function updateNPCs(dt) {
  const px = p.x + p.w / 2;
  for (const n of npcs) {
    if (n.oculto) continue;
    if (Math.abs(px - n.x) < 60 && Math.abs(p.y + p.h - n.y) < 40) n.face = px < n.x ? -1 : 1;
  }
}
// en interactions(): hablar con ↑ y disparadores por zona
function interaccionesNPC() {
  updateNPCs(0);
  const px = p.x + p.w / 2;
  npcCerca = null;
  if (p.onGround) for (const n of npcs) if (!n.oculto && Math.abs(px - n.x) < 22 && Math.abs(p.y + p.h - n.y) < 6) { npcCerca = n; break; }
  puertaCerca = null;
  if (p.onGround && !npcCerca) for (const d of puertas) if (Math.abs(px - d.x) < (d.lectura ? 22 : 12) && Math.abs(p.y + p.h - d.y) < 6) { puertaCerca = d; break; }
  if (puertaCerca && pressed.up && !escena) { correrEscena(puertaCerca.lectura ? leer : atravesarPuerta, puertaCerca); return; }
  if (npcCerca && pressed.up && !escena) {
    const n = npcCerca;
    p.vx = 0; p.face = n.x < px ? -1 : 1;
    correrEscena(charla, n);
    return;
  }
  for (const z of disparadores) {
    if (z.hecho || !overlap(p, z)) continue;
    z.hecho = true; save.flags['vista:' + z.id] = true;
    correrEscena(ESCENAS[z.id], z);
    return;
  }
}
function* charla(E, n) {
  const vez = save.charlas[n.id] || 0;
  save.charlas[n.id] = vez + 1;
  yield* n.def.hablar(E, n, vez);
  writeSave();
}

/* --- puertas: dos objetos «puerta» con el mismo nombre se conectan (una afuera, otra en el interior) --- */
function buscarPuerta(id, desde) {
  for (const k in rooms) { if (k === desde) continue; const o = rooms[k].objs.find(q => q.t === 'puerta' && q.id === id); if (o) return { room: rooms[k], o }; }
  return null;
}
function* atravesarPuerta(E, d) {
  const dest = buscarPuerta(d.id, cur.key);
  if (!dest) return;
  sfx('tinta');
  yield E.velo(1, .22);
  enterRoom(dest.room.key);
  p.x = dest.o.x - p.w / 2; p.y = dest.o.y - p.h; p.vx = p.vy = 0; p.dashT = 0;
  p.face = dest.o.x < W / 2 ? 1 : -1;
  p.lastSafe = { x: p.x, y: p.y }; snapScarf(); snapCam();
  yield E.esperar(.12);
  yield E.velo(0, .35);
}
function* leer(E, d) {
  const L = d.lectura;
  save.flags['leido:' + d.id] = true;
  yield E.decir(null, L.lineas);
}
function drawLectura(g, d, t) {
  const x = d.x, y = d.y, L = d.lectura;
  if (DIBUJO_LECTURA[L.forma]) DIBUJO_LECTURA[L.forma](g, x, y, L, t);   // 50-objetos.js
  else if (L.forma === 'lapida') {   // lápida de piedra con kanji tallado
    g.fillStyle = '#2a2838'; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x - 6, y - 14); g.quadraticCurveTo(x, y - 19, x + 6, y - 14); g.lineTo(x + 6, y); g.fill();
    g.fillStyle = '#3e3b52'; g.fillRect(x - 4.5, y - 13, 2, 13);
    g.fillStyle = 'rgba(200,190,220,.55)'; g.font = `700 6px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(L.kanji || '碑', x, y - 8);
  } else {   // cartel de madera (kōsatsu) con techito
    g.fillStyle = '#1a0f0a'; g.fillRect(x - .8, y - 16, 1.6, 16);
    g.fillStyle = '#5a3e26'; g.fillRect(x - 7, y - 17, 14, 9);
    g.fillStyle = '#e4d6b8'; g.fillRect(x - 6, y - 16, 12, 7);
    g.fillStyle = '#1a0f0a'; g.beginPath(); g.moveTo(x - 9, y - 17); g.lineTo(x, y - 20.5); g.lineTo(x + 9, y - 17); g.fill();
    g.fillStyle = 'rgba(30,18,12,.85)'; g.font = `700 5px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(L.kanji || '札', x, y - 12.4);
  }
  if (!save.flags['leido:' + d.id]) { g.fillStyle = `rgba(255,220,150,${.5 + Math.sin(t * 3 + x) * .3})`; circle(g, x, y - 23, .9); }   // sin leer: chispa
}
// Afuera: entrada iluminada con alero y noren. Adentro: shōji corredizo con la noche detrás.
// adónde lleva la puerta: el estilo del interior decide la fachada y el cartel del noren
function estiloPuerta(d) {
  if (d._est === undefined) { const o = buscarPuerta(d.id, cur.key); d._est = o ? o.room.estilo || '' : ''; }
  return d._est;
}
const cartelPuerta = d => ({ tienda: '商', bodega: '蔵' })[estiloPuerta(d)] || '宿';
/* Fachada alrededor de la puerta (afuera): sin esto se ve una puerta sola en el aire.
   64 de ancho y ~60 de alto sobre el piso (techo hasta 78 de ancho): dejar ese lugar libre en la sala.
   tienda: kanban 萬屋, mercancía y farol · farol: casa con faroles de papel en el alero ·
   bodega: depósito (kura) de revoque blanco con zócalo de tejas · otro: casa común. */
function drawFachada(g, d, t) {
  const x = d.x, y = d.y, est = estiloPuerta(d), r = seeded(d.x * 7 + d.y);
  const bw = 64, bh = est === 'bodega' ? 64 : 56, x0 = x - bw / 2, top = y - bh;
  g.save();
  if (est === 'bodega') {   // kura: revoque claro, zócalo namako, techo pesado
    g.fillStyle = '#34312e'; g.fillRect(x0, top, bw, bh);
    g.fillStyle = 'rgba(20,16,14,.35)'; g.fillRect(x0, top, bw, 14);   // hollín arriba
    g.fillStyle = '#1e1c22'; g.fillRect(x0, y - 18, bw, 18);
    g.strokeStyle = 'rgba(150,150,160,.45)'; g.lineWidth = .7;
    for (let k = 0; k < 9; k++) { const cx = x0 + 4 + k * 7.5; g.beginPath(); g.moveTo(cx - 3, y - 9); g.lineTo(cx, y - 15); g.lineTo(cx + 3, y - 9); g.lineTo(cx, y - 3); g.closePath(); g.stroke(); }
    g.fillStyle = '#1a1210'; g.fillRect(x0 + 8, top + 12, 9, 9); g.fillRect(x0 + bw - 17, top + 12, 9, 9);   // ventanucos
    g.fillStyle = '#3a2a1e'; g.fillRect(x0 + 9, top + 13, 3, 7); g.fillRect(x0 + bw - 16, top + 13, 3, 7);
    for (const bx of [x0 - 4, x0 + bw + 4]) { barril(g, bx, y, 6.5, r); }   // barriles al lado
  } else {
    // pared: tablas oscuras abajo, revoque arriba, vigas
    g.fillStyle = '#24160e'; g.fillRect(x0, top, bw, bh);
    g.fillStyle = '#3e342e'; g.fillRect(x0 + 2, top + 2, bw - 4, bh * .38);
    g.fillStyle = 'rgba(15,10,8,.4)'; g.fillRect(x0 + 2, top + 2, bw - 4, 6);   // hollín
    for (let k = 0; k < bw; k += 5) { g.fillStyle = k % 10 ? 'rgba(0,0,0,.22)' : 'rgba(120,80,50,.1)'; g.fillRect(x0 + k, top + bh * .4, .7, bh * .6); }
    g.fillStyle = '#120a06'; g.fillRect(x0, top + bh * .38, bw, 2.2); g.fillRect(x0, top, 2.4, bh); g.fillRect(x0 + bw - 2.4, top, 2.4, bh);
    // ventana enrejada (koshi) con luz cálida
    const vx = x0 + 6, vy = top + bh * .48, vw = 14, vh = 14;
    softGlow(g, vx + vw / 2, vy + vh / 2, 16, '255,170,90', .22);
    g.fillStyle = '#c87a3a'; g.fillRect(vx, vy, vw, vh); g.fillStyle = '#e8a860'; g.fillRect(vx + 2, vy + 2, vw - 4, vh - 4);
    g.fillStyle = '#1a0e08'; for (let k = 0; k <= 6; k++) g.fillRect(vx + k * vw / 6 - .4, vy, .9, vh);
    if (est === 'tienda') {
      // mercancía a la derecha de la puerta: canastos, vasijas y un atado de rollos
      const mx = x + 14;
      g.fillStyle = '#2a1a10'; g.fillRect(mx, y - 7, 16, 1.5);
      g.fillStyle = '#7a5a30'; ellipse(g, mx + 4, y - 3, 3.6, 3); g.fillStyle = '#4a2e1e'; ellipse(g, mx + 11, y - 10, 2.8, 3.2);
      g.fillStyle = '#d8ccb0'; g.fillRect(mx + 6, y - 5.6, 7, 2.2); g.fillStyle = C.shu; g.fillRect(mx + 9, y - 5.6, .8, 2.2);
      // kanban vertical colgado
      g.fillStyle = '#1c120a'; g.fillRect(x - 28, top + 4, 8, 26); g.fillStyle = '#c8a050'; g.font = `700 5.6px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('萬', x - 24, top + 11); g.fillText('屋', x - 24, top + 19); g.fillText('商', x - 24, top + 26.5);
    }
  }
  // techo de tejas (kawara) con alero
  const rw = 78, rx = x - rw / 2, ry = top - 2;
  g.fillStyle = '#100c12'; g.beginPath(); g.moveTo(rx, ry + 2); g.quadraticCurveTo(x - rw * .3, ry - 2, x - rw * .2, ry - 12); g.lineTo(x + rw * .2, ry - 12); g.quadraticCurveTo(x + rw * .3, ry - 2, rx + rw, ry + 2); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(120,110,130,.25)'; g.lineWidth = .5;
  for (let k = 1; k < 4; k++) { const yy = ry - k * 3; g.beginPath(); g.moveTo(rx + k * 4, yy + 1.5); g.lineTo(rx + rw - k * 4, yy + 1.5); g.stroke(); }
  g.fillStyle = '#08060a'; g.fillRect(x - rw * .2 - 2, ry - 14, rw * .4 + 4, 3);   // cumbrera
  g.fillStyle = '#1a141c'; g.fillRect(x - rw * .2 - 4, ry - 16, 4, 5); g.fillRect(x + rw * .2, ry - 16, 4, 5);   // onigawara
  if (est === 'farol' || est === 'tienda') {   // faroles colgando del alero
    for (const fx of est === 'farol' ? [x - 24, x + 24] : [x + 24]) {
      g.strokeStyle = '#120a06'; g.lineWidth = .4; g.beginPath(); g.moveTo(fx, ry + 1); g.lineTo(fx, ry + 4); g.stroke();
      farolPapel(g, fx, ry + 8 + Math.sin(t * 1.4 + fx) * .4, 3.2, true, est === 'farol' ? '燈' : '商');
    }
  }
  g.restore();
}
function drawPuertas(g, t) {
  for (const d of puertas) {
    if (d.lectura) { drawLectura(g, d, t); continue; }
    const x = d.x, y = d.y;
    if (cur.interior) {
      g.fillStyle = '#0c0a14'; g.fillRect(x - 9, y - 26, 18, 26);
      g.fillStyle = '#3c4866'; g.fillRect(x - 8, y - 25, 16, 25);
      g.fillStyle = 'rgba(190,200,230,.45)'; g.fillRect(x - 7, y - 24, 6.5, 23); g.fillRect(x + .5, y - 24, 6.5, 23);
      g.fillStyle = '#1a120c'; for (let k = 1; k < 5; k++) { g.fillRect(x - 7, y - 24 + k * 4.6, 14, .5); } g.fillRect(x - .5, y - 25, 1, 25);
    } else {
      drawFachada(g, d, t);
      softGlow(g, x, y - 10, 30, '255,170,90', .3 + Math.sin(t * 2.3 + x) * .03);
      g.fillStyle = '#0e0806'; g.fillRect(x - 11, y - 28, 22, 28);                 // marco
      g.fillStyle = '#e8a050'; g.fillRect(x - 8, y - 24, 16, 24);                   // luz de adentro
      g.fillStyle = '#ffd9a0'; g.fillRect(x - 5, y - 22, 10, 22);
      g.fillStyle = '#1a0f0a'; g.beginPath(); g.moveTo(x - 17, y - 27); g.lineTo(x + 17, y - 27); g.lineTo(x + 13, y - 32); g.lineTo(x - 13, y - 32); g.fill();   // alero
      const ond = Math.sin(t * 1.7 + x) * .6;
      for (let k = 0; k < 3; k++) { g.fillStyle = k === 1 ? '#7a1c14' : '#5e1610'; g.fillRect(x - 8 + k * 5.4, y - 24, 5, 9 + (k === 1 ? ond : -ond * .5)); }   // noren
      g.fillStyle = 'rgba(239,230,210,.8)'; g.font = `700 3.6px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(cartelPuerta(d), x, y - 19);
    }
  }
}

/* --- figura por código: placeholder legible hasta que cada uno tenga su títere --- */
function drawNPCs(g, t) {
  for (const n of npcs) {
    if (n.oculto) continue;
    const spr = prefs.sprite !== false ? spriteNPC(n, t) : null;   // títere (art-lab/pixelforge/scripts/npcs_puppet.py)
    if (spr) {
      g.save(); g.translate(n.x, n.y); g.scale(n.face || 1, 1); g.imageSmoothingEnabled = false;
      if (n.id === 'kanemori') g.globalAlpha = .62 + Math.sin(t * 2) * .08;   // fantasma
      g.drawImage(spr, -spr.naturalWidth / 2 * .375, -(spr.naturalHeight - 1.5) * .375, spr.naturalWidth * .375, spr.naturalHeight * .375);
      g.restore();
    } else if (n.def.dibujar) n.def.dibujar(g, n, t); else figura(g, n.x, n.y, n.face, t + n.fase, n.def.aspecto || {});
  }
}
// x = centro, y = pies, face = ±1. o: { alto, ancho, ropa, hakama, faja, piel, pelo, sombrero: 'kasa'|'jingasa'|'moño'|'vincha', encorvada, extra(g, h, t) }
// los personajes que aparecen en otras zonas usan el mismo títere
const NPC_ALIAS = { 'gonbei-cuevas': 'gonbei', 'gonbei-ciudad': 'gonbei', 'otsuya-santuario': 'otsuya', 'tetsu-santuario': 'tetsu' };
function spriteNPC(n, t) {
  const S = ENT_SPRITES['n-' + (NPC_ALIAS[n.id] || n.id)];
  return S && S.base ? pickFrame(S.base, 2.5, t + (n.fase || 0)) : null;
}
function figura(g, x, y, face, t, o) {
  const h = o.alto || 16, an = o.ancho || 1, br = Math.sin(t * 1.8) * .25, inc = o.encorvada ? 1.6 : 0;
  g.save(); g.translate(x, y); g.scale(face, 1);
  g.fillStyle = 'rgba(0,0,0,.35)'; ellipse(g, 0, 0, 6.5 * an, 1.3);
  if (o.atras) o.atras(g, h, t);
  // hakama / piernas
  g.fillStyle = o.hakama || '#1b1922';
  g.beginPath(); g.moveTo(-4.6 * an, 0); g.lineTo(4.6 * an, 0); g.lineTo(3.3 * an, -h * .44); g.lineTo(-3.3 * an, -h * .44); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-.3, -h * .4, .6, h * .4);
  // torso
  const cin = -h * .44 + br, hom = -h * .8 + br;
  g.fillStyle = o.ropa || '#4a4458';
  g.beginPath(); g.moveTo(-3.8 * an, cin + 1); g.lineTo(3.8 * an, cin + 1); g.lineTo(3.1 * an + inc, hom); g.lineTo(-3.1 * an + inc, hom + inc * .4); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.moveTo(-3.8 * an, cin + 1); g.lineTo(-1 * an, cin + 1); g.lineTo(-1.2 * an + inc, hom); g.lineTo(-3.1 * an + inc, hom + inc * .4); g.closePath(); g.fill();
  g.fillStyle = o.faja || C.shu; g.fillRect(-3.7 * an, cin - 1.3, 7.4 * an, 1.4);
  g.strokeStyle = 'rgba(239,230,210,.55)'; g.lineWidth = .45; g.beginPath(); g.moveTo(-1 + inc, hom); g.lineTo(1.4, cin - 1.3); g.stroke();
  // brazo adelante
  g.fillStyle = o.ropa || '#4a4458'; g.beginPath(); g.moveTo(1.5 * an + inc, hom + .6); g.lineTo(3.6 * an + inc, hom + 1); g.lineTo(3.2 * an + inc * .5, cin + .5); g.lineTo(1.6 * an, cin); g.closePath(); g.fill();
  // cabeza
  const hx = .5 + inc * 1.2, hy = hom - 2.3;
  g.fillStyle = o.piel || '#d6bf9c'; circle(g, hx, hy, 2.35);
  g.fillStyle = '#16121a'; g.fillRect(hx + .9, hy - .4, .7, .7);   // ojo
  const s = o.sombrero;
  if (s === 'kasa') { g.fillStyle = o.colorSombrero || '#8b6c3e'; g.beginPath(); g.moveTo(hx - 6.2, hy - .2); g.lineTo(hx, hy - 4.6); g.lineTo(hx + 6.2, hy - .2); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(hx - 6.2, hy - .7, 12.4, .6); }
  else if (s === 'jingasa') { g.fillStyle = '#26211f'; ellipse(g, hx, hy - 1.4, 5.2, 1.6); g.fillStyle = '#3a302a'; ellipse(g, hx, hy - 2.2, 2.6, 1.4); g.fillStyle = C.shu; g.fillRect(hx - 5, hy - 1.1, 10, .5); }
  else if (s === 'moño') { g.fillStyle = o.pelo || '#d8d3cc'; ellipse(g, hx - .6, hy - 1.2, 2.6, 1.6); circle(g, hx - 1.8, hy - 2.9, 1.3); g.strokeStyle = '#7a5a2a'; g.lineWidth = .35; g.beginPath(); g.moveTo(hx - 3.5, hy - 3.3); g.lineTo(hx, hy - 2.3); g.stroke(); }
  else if (s === 'vincha') { g.fillStyle = o.pelo || '#15121a'; ellipse(g, hx - .4, hy - 1.1, 2.6, 1.7); g.fillStyle = '#efe6d2'; g.fillRect(hx - 2.5, hy - 1.2, 5, .8);
    const ond = Math.sin(t * 3) * .8; g.beginPath(); g.moveTo(hx - 2.4, hy - 1.2); g.lineTo(hx - 5.5, hy - 1.6 + ond); g.lineTo(hx - 5.2, hy - .7 + ond); g.lineTo(hx - 2.4, hy - .4); g.fill(); }
  if (o.extra) o.extra(g, h, t, hx, hy, cin, hom);
  g.restore();
}
