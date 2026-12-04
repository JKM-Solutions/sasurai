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
let npcs = [], disparadores = [], npcCerca = null;

function npcPorId(id) { return npcs.find(n => n.id === id && !n.oculto) || null; }
function prepararObjetos(room) {
  npcs = []; disparadores = []; npcCerca = null;
  for (const o of room.objs || []) {
    if (o.t === 'npc') {
      const def = NPCS[o.id];
      if (!def) { console.warn(`NPC desconocido «${o.id}» en ${room.key}`); continue; }
      if (def.esta && !def.esta()) continue;
      npcs.push({ id: o.id, def, x: o.x, y: o.y, face: -1, fase: hash(o.x, o.y) * 6, oculto: false });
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
