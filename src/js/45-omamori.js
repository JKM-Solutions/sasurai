/* ---------- Omamori (amuletos) ----------
   Como los charms de Hollow Knight: cada uno ocupa ranuras; se equipan y se sacan SÓLO en una linterna
   (↑ al lado). Se consiguen comprándolos (Kōsuke), en rincones ocultos (objeto «omamori» en Tiled,
   nombre = id) o como premio (jefes).
     OMAMORI[id] = { nombre, kanji, color, ranuras, desc }
   El efecto de cada uno vive donde actúa, preguntando om(id):
     gato  → 43-moneda.js (soltarMon) · iman → 43-moneda.js (updateMoneda) · nudo → 43-moneda.js (perderBolsa)
     hoja  → 09-enemies.js (damageEnemy) · filo → 09-enemies.js (combat) · arroz y campana → este archivo.
   save.omamori: los que tenés · save.equipados: los puestos · save.ranuras: cuántas hay (empieza en 3). */
const OMAMORI = {
  gato:   { nombre: 'Gato de la fortuna', kanji: '招', color: '#c8a050', ranuras: 1, desc: 'Un maneki-neko de barro con la pata en alto. Los enemigos sueltan la mitad más de mon.' },
  iman:   { nombre: 'Moneda imantada', kanji: '磁', color: '#8a6a3a', ranuras: 1, desc: 'Un mon viejo que tira de los demás. Las monedas vienen a vos desde mucho más lejos.' },
  nudo:   { nombre: 'Nudo de la bolsa', kanji: '結', color: '#5a5e9a', ranuras: 1, desc: 'Un cordón atado siete veces. Al caer, la mitad del mon se queda con vos y sólo la otra mitad va a la bolsa.' },
  campana:{ nombre: 'Campanita del templo', kanji: '鈴', color: '#d8b04a', ranuras: 1, desc: 'Suena bajito cerca de lo escondido. Las paredes rajadas y las vasijas brillan cuando estás cerca.' },
  arroz:  { nombre: 'Arroz de la ofrenda', kanji: '米', color: '#e8dcc0', ranuras: 2, desc: 'Un puñado de arroz que nunca se pudre. Cada diez enemigos que caen, recuperás una máscara.' },
  filo:   { nombre: 'Filo largo', kanji: '長', color: '#9ab0c8', ranuras: 2, desc: 'Una tira de papel con el nombre de un espadachín. El tajo llega más lejos.' },
  hoja:   { nombre: 'Hoja pesada', kanji: '剛', color: C.shu, ranuras: 3, desc: 'El amuleto del capitán, manchado de óxido. Cada tajo pega doble.' },
};
const om = id => !!(save.equipados && save.equipados.includes(id));
const ranurasUsadas = () => (save.equipados || []).reduce((s, id) => s + (OMAMORI[id] ? OMAMORI[id].ranuras : 0), 0);
let amuletosSala = [], bajasArroz = 0;

function darOmamori(id, silencio) {
  if (!OMAMORI[id] || save.omamori.includes(id)) return false;
  save.omamori.push(id); writeSave();
  if (!silencio) {
    const d = OMAMORI[id], primero = save.omamori.length === 1;
    showBanner(d.kanji, d.nombre, primero ? 'Un omamori. Se equipa en una linterna: parate al lado y apretá ' + tecla('up') + '.' : d.desc, primero ? 4.6 : 3.8);
  }
  return true;
}
// objetos «omamori» de la sala (41-personajes.js → prepararObjetos)
function prepararOmamori(room) {
  amuletosSala = [];
  for (const o of room.objs || []) {
    if (o.t !== 'omamori') continue;
    if (!OMAMORI[o.id]) { console.warn(`Omamori desconocido «${o.id}» en ${room.key}`); continue; }
    if (save.omamori.includes(o.id)) continue;
    amuletosSala.push({ id: o.id, x: o.x - 5, y: o.y - 16, w: 10, h: 12, fase: hash(o.x, o.y) * 6 });
  }
}
function updateOmamori(dt) {
  for (const a of amuletosSala) {
    if (a.tomado || !overlap(p, a)) continue;
    a.tomado = true; sfx('pick');
    burst(a.x + 5, a.y + 6, 22, [OMAMORI[a.id].color, C.washi, C.kin], 150, 0);
    darOmamori(a.id);
  }
  amuletosSala = amuletosSala.filter(a => !a.tomado);
}
// arroz de la ofrenda: cada 10 bajas cura una máscara (09-enemies.js → damageEnemy)
function bajaParaArroz() {
  if (!om('arroz')) return;
  if (++bajasArroz < 10) return;
  bajasArroz = 0;
  if (p.hp < p.maxHp) { p.hp++; sfx('save'); burst(p.x + 5, p.y + 4, 14, ['#e8dcc0', C.washi, C.kin], 90, -60); }
}

/* --- equipar en la linterna --- */
function* escenaAmuletos(E) { yield E.amuletos(); }
E.amuletos = function () {
  ESC.amuletos = { sel: 0, t: 0, msg: '', msgT: 0 };
  sfx('ui');
  return espera(dt => {
    const A = ESC.amuletos, lista = save.omamori;
    A.t += dt; A.msgT = Math.max(0, A.msgT - dt);
    if (pressed.up) { A.sel = (A.sel + lista.length - 1) % lista.length; sfx('voz'); }
    if (pressed.down) { A.sel = (A.sel + 1) % lista.length; sfx('voz'); }
    if (A.t < .2) return false;
    if (pressed.attack || pressed.dash) { ESC.amuletos = null; writeSave(); sfx('ui'); return true; }
    if (!pressed.jump) return false;
    const id = lista[A.sel], i = save.equipados.indexOf(id);
    if (i >= 0) { save.equipados.splice(i, 1); sfx('vasija'); }
    else if (ranurasUsadas() + OMAMORI[id].ranuras > save.ranuras) { A.msg = 'No quedan ranuras: sacate otro primero.'; A.msgT = 1.6; sfx('nop'); }
    else { save.equipados.push(id); sfx('bolsa'); }
    return false;
  });
};
// aviso «↑ amuletos» al lado de la linterna (40-escenas.js → drawEscenaUI)
function drawAvisoLinterna(g, t) {
  if (!p.atShrine || escena || state !== 'play' || !save.omamori.length || npcCerca || puertaCerca) return;
  const sx = (p.x + p.w / 2 - cam.x) * S / ui, sy = (p.y - 14 - cam.y) * S / ui;
  const tx = (document.documentElement.classList.contains('touch') ? '▲ ' : tecla('up') + ' ') + 'amuletos';
  g.font = `600 11px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(tx).width + 12;
  g.globalAlpha = .75 + Math.sin(t * 4) * .2; g.fillStyle = 'rgba(6,6,14,.75)'; g.fillRect(sx - w / 2, sy - 9, w, 18);
  g.fillStyle = '#efe6d2'; g.fillText(tx, sx, sy + .5); g.globalAlpha = 1;
}
// en interactions(): ↑ en la linterna abre los amuletos
function interaccionLinterna() {
  if (p.atShrine && pressed.up && !escena && !npcCerca && !puertaCerca && save.omamori.length) { p.vx = 0; correrEscena(escenaAmuletos); }
}

/* --- dibujo --- */
// el amuleto: bolsita de brocado con cordón y nudo, kanji bordado
function amuleto(g, x, y, s, color, kanji, t) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(Math.sin(t * 1.6) * .08);
  g.strokeStyle = '#c8a050'; g.lineWidth = .6; g.beginPath(); g.moveTo(0, -7.5); g.lineTo(0, -5); g.stroke();
  g.fillStyle = '#c8a050'; circle(g, -1, -5.6, 1); circle(g, 1, -5.6, 1);   // nudo
  g.fillStyle = color; g.beginPath(); g.moveTo(-3.6, -4.6); g.lineTo(3.6, -4.6); g.lineTo(4, 4.6); g.quadraticCurveTo(0, 6.2, -4, 4.6); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-3.2, -4.2, 1.4, 8);
  g.fillStyle = 'rgba(20,12,8,.25)'; g.fillRect(-3.6, -2.4, 7.4, .5); g.fillRect(-3.8, 3, 7.8, .5);
  g.fillStyle = /#e8|#d8|#c8/.test(color) ? '#3a2416' : '#f4ecd8'; g.font = `700 4.2px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(kanji, 0, .4);
  g.restore();
}
function drawOmamoriSala(g, t) {
  for (const a of amuletosSala) {
    const d = OMAMORI[a.id], x = a.x + 5, y = a.y + 8 + Math.sin(t * 2 + a.fase) * 1.5;
    softGlow(g, x, y, 22, '255,220,150', .35 + Math.sin(t * 3 + a.fase) * .08);
    amuleto(g, x, y, 1, d.color, d.kanji, t + a.fase);
  }
  if (!om('campana')) return;
  // campanita: lo escondido brilla cuando estás cerca
  const px = p.x + p.w / 2, py = p.y + p.h / 2, R = 110;
  for (let ty = Math.max(0, Math.floor((py - R) / TILE)); ty <= Math.min(ROWS - 1, Math.floor((py + R) / TILE)); ty++)
    for (let tx = Math.max(0, Math.floor((px - R) / TILE)); tx <= Math.min(COLS - 1, Math.floor((px + R) / TILE)); tx++) {
      if (cur.grid[ty][tx] !== 'X') continue;
      const cx = tx * TILE + 8, cy = ty * TILE + 8, k = 1 - Math.hypot(cx - px, cy - py) / R;
      if (k > 0) softGlow(g, cx, cy, 20, '255,215,130', Math.min(1, k * 1.6) * (.6 + Math.sin(t * 4 + tx + ty) * .15));
    }
  for (const v of vasijas) { const k = 1 - Math.hypot(v.x + 6 - px, v.y + 7 - py) / R; if (k > 0) softGlow(g, v.x + 6, v.y + 7, 16, '255,215,130', k * .4); }
}
function drawAmuletos(g, sw, sh, t) {
  const A = ESC.amuletos, lista = save.omamori;
  const bw = Math.min(sw - 24, 520), bh = 104 + lista.length * 24 + 40;
  const x0 = (sw - bw) / 2, y0 = Math.max(10, (sh - bh) / 2 - 8);
  g.save(); g.globalAlpha = Math.min(1, A.t / .2);
  g.fillStyle = 'rgba(3,3,8,.6)'; g.fillRect(0, 0, sw, sh);
  g.fillStyle = 'rgba(10,9,18,.95)'; g.fillRect(x0, y0, bw, bh);
  g.strokeStyle = 'rgba(216,164,69,.55)'; g.lineWidth = 1; g.strokeRect(x0 + 4.5, y0 + 4.5, bw - 9, bh - 9);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillStyle = '#efe6d2'; g.font = `700 16px ${SERIF}`; g.fillText('Omamori', x0 + 20, y0 + 28);
  g.fillStyle = 'rgba(239,230,210,.5)'; g.font = `400 11px ${SANS}`; g.fillText('Amuletos: se ponen y se sacan junto a una linterna.', x0 + 20, y0 + 44);
  // ranuras
  const usadas = ranurasUsadas();
  for (let i = 0; i < save.ranuras; i++) {
    const cx = x0 + bw - 26 - (save.ranuras - 1 - i) * 16, cy = y0 + 26;
    g.strokeStyle = C.kin; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, 5.5, 0, TAU); g.stroke();
    if (i < usadas) { g.fillStyle = C.kin; circle(g, cx, cy, 3.6); }
  }
  g.fillStyle = 'rgba(239,230,210,.5)'; g.font = `400 10px ${SANS}`; g.textAlign = 'right'; g.fillText(`${usadas} de ${save.ranuras} ranuras`, x0 + bw - 18, y0 + 46); g.textAlign = 'left';
  g.fillStyle = 'rgba(239,230,210,.18)'; g.fillRect(x0 + 14, y0 + 56, bw - 28, 1);
  lista.forEach((id, i) => {
    const d = OMAMORI[id], y = y0 + 66 + i * 24, on = i === A.sel, puesto = om(id);
    if (on) { g.fillStyle = 'rgba(216,164,69,.13)'; g.fillRect(x0 + 10, y - 2, bw - 20, 22); g.fillStyle = C.kin; g.fillRect(x0 + 10, y - 2, 3, 22); }
    amuleto(g, x0 + 30, y + 10, 1.7, d.color, d.kanji, puesto ? t : 0);
    g.fillStyle = puesto ? '#efe6d2' : 'rgba(239,230,210,.6)'; g.font = `${on ? 700 : 500} 13px ${SANS}`; g.fillText(d.nombre, x0 + 50, y + 13);
    const anchoNombre = g.measureText(d.nombre).width;
    if (puesto) { g.fillStyle = C.kin; g.font = `700 10px ${SANS}`; g.fillText('PUESTO', x0 + 50 + anchoNombre + 10, y + 13); }
    for (let k = 0; k < d.ranuras; k++) { g.strokeStyle = C.kin; g.lineWidth = 1; g.beginPath(); g.arc(x0 + bw - 26 - k * 11, y + 9, 3.6, 0, TAU); g.stroke(); if (puesto) { g.fillStyle = C.kin; circle(g, x0 + bw - 26 - k * 11, y + 9, 2.2); } }
  });
  const yd = y0 + 66 + lista.length * 24 + 6, sel = OMAMORI[lista[A.sel]];
  g.fillStyle = 'rgba(239,230,210,.18)'; g.fillRect(x0 + 14, yd - 4, bw - 28, 1);
  if (A.msgT > 0) { g.fillStyle = '#ff8a6a'; g.font = `700 12px ${SANS}`; g.fillText(A.msg, x0 + 18, yd + 13); }
  else if (sel) { g.fillStyle = '#cfc8d9'; g.font = `italic 400 12px ${SERIF}`; lineasTexto(g, sel.desc, bw - 36).slice(0, 2).forEach((s, k) => g.fillText(s, x0 + 18, yd + 13 + k * 15)); }
  const touch = document.documentElement.classList.contains('touch');
  g.fillStyle = 'rgba(239,230,210,.45)'; g.font = `400 10px ${SANS}`; g.textAlign = 'center';
  g.fillText(touch ? '▲▼ elegir  ·  Saltar: poner o sacar  ·  Tajo: listo' : `${tecla('up')}${tecla('down')} elegir  ·  ${tecla('jump')}: poner o sacar  ·  ${tecla('attack')}: listo`, x0 + bw / 2, y0 + bh - 10);
  g.restore(); g.textAlign = 'left';
}
