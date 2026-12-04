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
  if (p.onGround && !npcCerca) for (const d of puertas) if (Math.abs(px - d.x) < 12 && Math.abs(p.y + p.h - d.y) < 6) { puertaCerca = d; break; }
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
  if (L.forma === 'lapida') {   // lápida de piedra con kanji tallado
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
// cartel del noren según adónde lleva la puerta: tienda 商, si no casa 宿
function cartelPuerta(d) {
  if (d._k === undefined) { const o = buscarPuerta(d.id, cur.key); d._k = o && o.room.estilo === 'tienda' ? '商' : '宿'; }
  return d._k;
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
    if (n.def.dibujar) n.def.dibujar(g, n, t); else figura(g, n.x, n.y, n.face, t + n.fase, n.def.aspecto || {});
  }
}
// x = centro, y = pies, face = ±1. o: { alto, ancho, ropa, hakama, faja, piel, pelo, sombrero: 'kasa'|'jingasa'|'moño'|'vincha', encorvada, extra(g, h, t) }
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
