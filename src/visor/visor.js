/* ---------- Visor de escenarios + notas del mapa ----------
   Se compila en visor.html (tools/build.mjs) con TODO el código del juego, menos 99-init.
   Renderiza cada sala ENTERA con el render del juego (fondo, parallax, terreno, entidades) y las
   pone en su lugar del mundo. Se navega arrastrando y con la rueda (o pellizcando en el celu).

   Notas: modo «Nota» + clic en el mapa. Se guardan en docs/notas-mapa.json a través de
   tools/servidor.py (GET/PUT /api/notas). Coordenadas: sala + x,y en unidades dentro de la sala. */
const VK = 2;                                   // px de imagen por unidad del mundo
const VIS = { objetos: true, luz: false, ocultos: true, solidos: false, grilla: false, nombres: true, notas: true };
const TIPOS = { error: ['Error', '#e0483a'], idea: ['Idea', '#e8b04a'], otro: ['Otro', '#6aa8e0'] };
const $ = (s, el = document) => el.querySelector(s);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

/* --- el render del juego, adaptado a «sala entera» --- */
const _luz = drawLighting, _bolsillos = drawPocketCover;
drawLighting = (t, sx, sy) => { if (VIS.luz) _luz(t, sx, sy); };
drawPocketCover = g => { if (!VIS.ocultos) _bolsillos(g); };
drawPlayer = () => {}; drawScarf = () => {};   // el protagonista no va en el visor (su bufanda quedaba estirada en diagonal)
const imgs = {};                                 // key -> canvas con la sala entera

function capturar(r) {
  enterRoom(r.key);
  cur.art = null;
  const pw = Math.round(r.w * VK), ph = Math.round(r.h * VK);
  cv.width = pw; cv.height = ph;
  S = VK; VW = r.w; VH = r.h; artGen++;
  buildVignette(); vignette = mk(1, 1);          // sin viñeta: se mira la sala entera
  cam.x = cam.y = 0; cam.look = 0;
  p.x = -9999; p.y = -9999; p.vx = p.vy = 0;    // el protagonista fuera de cuadro
  fade = 0; roomLabel = null; flashT = 0; shake = 0; particles = [];
  render(1.5); while (pixCola.length) pixTick(1e9); render(1.5);
  const c = mk(pw, ph); c.getContext('2d').drawImage(cv, 0, 0);
  cur.art = null;                                // liberar las capas: nos quedamos sólo con la foto
  return c;
}
const SALAS = () => Object.values(rooms);
async function renderTodo() {
  const est = $('#vz-estado'), lista = SALAS();
  for (let i = 0; i < lista.length; i++) {
    est.textContent = `Renderizando ${i + 1}/${lista.length}: ${lista[i].name}…`;
    await new Promise(r => setTimeout(r, 0));
    try { imgs[lista[i].key] = capturar(lista[i]); } catch (e) { console.error(e); imgs[lista[i].key] = null; }
    dibujar();
  }
  est.textContent = `${lista.length} salas · ${prefs.pixelEsc === false ? 'liso' : 'pixelado'}`;
}

/* --- vista: x,y = mundo en la esquina superior izquierda; z = px de pantalla por unidad --- */
const vz = $('#vz-c'), vg = vz.getContext('2d');
const vista = { x: 0, y: 0, z: 1 };
let dpr = 1;
function limites() {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const r of SALAS()) { if (r.interior) continue; x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }
  return { x0, y0, x1, y1 };
}
function encuadrar(x0, y0, x1, y1, margen = 30) {
  const w = vz.clientWidth, h = vz.clientHeight;
  vista.z = Math.min((w - margen * 2) / (x1 - x0), (h - margen * 2) / (y1 - y0));
  vista.x = (x0 + x1) / 2 - w / 2 / vista.z; vista.y = (y0 + y1) / 2 - h / 2 / vista.z;
  dibujar();
}
function verTodo() { const b = limites(); encuadrar(b.x0, b.y0, b.x1, b.y1); }
function verSala(r) { encuadrar(r.x, r.y, r.x + r.w, r.y + r.h, 16); history.replaceState(null, '', '#' + r.key); }
const aMundo = (sx, sy) => ({ x: vista.x + sx / vista.z, y: vista.y + sy / vista.z });
const aPantalla = (wx, wy) => ({ x: (wx - vista.x) * vista.z, y: (wy - vista.y) * vista.z });
function salaEn(wx, wy) { return SALAS().find(r => wx >= r.x && wx < r.x + r.w && wy >= r.y && wy < r.y + r.h) || null; }

function redimensionar() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  vz.width = Math.round(vz.clientWidth * dpr); vz.height = Math.round(vz.clientHeight * dpr);
  dibujar();
}

let pedido = false;
function dibujar() { if (!pedido) { pedido = true; requestAnimationFrame(() => { pedido = false; pintar(); }); } }
function pintar() {
  const g = vg, z = vista.z;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#08080c'; g.fillRect(0, 0, vz.width, vz.height);
  g.setTransform(dpr * z, 0, 0, dpr * z, -vista.x * z * dpr, -vista.y * z * dpr);
  g.imageSmoothingEnabled = z < VK;
  for (const r of SALAS()) {
    const im = imgs[r.key];
    if (im) g.drawImage(im, r.x, r.y, r.w, r.h);
    else { g.fillStyle = '#1b1c28'; g.fillRect(r.x, r.y, r.w, r.h); }
    if (VIS.solidos) {
      g.fillStyle = 'rgba(80,220,255,.35)';
      for (let y = 0; y < r.nr; y++) for (let x = 0; x < r.nc; x++) {
        const ch = r.grid[y][x];
        if (ch === '#') g.fillRect(r.x + x * TILE, r.y + y * TILE, TILE, TILE);
        else if (ch !== '.') { g.fillStyle = 'rgba(255,120,60,.45)'; g.fillRect(r.x + x * TILE, r.y + y * TILE, TILE, TILE); g.fillStyle = 'rgba(80,220,255,.35)'; }
      }
    }
    if (VIS.grilla && z * TILE > 7) {
      g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1 / z; g.beginPath();
      for (let x = 0; x <= r.nc; x++) { g.moveTo(r.x + x * TILE, r.y); g.lineTo(r.x + x * TILE, r.y + r.h); }
      for (let y = 0; y <= r.nr; y++) { g.moveTo(r.x, r.y + y * TILE); g.lineTo(r.x + r.w, r.y + y * TILE); }
      g.stroke();
    }
    g.strokeStyle = r === selSala ? '#f0e6cf' : 'rgba(240,230,210,.35)'; g.lineWidth = (r === selSala ? 2.5 : 1.2) / z;
    g.strokeRect(r.x, r.y, r.w, r.h);
  }
  // en pantalla (sin escala): nombres y notas
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.imageSmoothingEnabled = true;
  if (VIS.nombres && vista.z >= .22) {
    g.font = '600 12px system-ui, sans-serif'; g.textBaseline = 'top';
    for (const r of SALAS()) {
      const s = aPantalla(r.x, r.y), txt = r.name;
      const w = g.measureText(txt).width + 10;
      g.fillStyle = 'rgba(8,8,12,.72)'; g.fillRect(s.x + 4, s.y + 4, w, 18);
      g.fillStyle = '#f0e6cf'; g.fillText(txt, s.x + 9, s.y + 7);
      // fichas del armado: jefe, minijefe, habilidad que se gana, sala oscura o secreta
      const f = r.ficha || {}, fichas = [];
      if (f.jefe) fichas.push(['鬼 ' + f.jefe, '#ff7060']);
      if (f.minijefe) fichas.push(['⚔ ' + f.minijefe, '#f0a050']);
      if (f.habilidad) fichas.push(['★ ' + f.habilidad, '#90e0ff']);
      if (r.oscuro) fichas.push(['● oscura (farol)', '#a0a0c0']);
      if (r.secreta) fichas.push(['秘 secreta', '#d0a0ff']);
      fichas.forEach(([tx, col], i) => {
        const w2 = g.measureText(tx).width + 10;
        g.fillStyle = 'rgba(8,8,12,.72)'; g.fillRect(s.x + 4, s.y + 24 + i * 19, w2, 18);
        g.fillStyle = col; g.fillText(tx, s.x + 9, s.y + 27 + i * 19);
      });
    }
  }
  if (VIS.nombres && vista.z < .4) {   // de lejos: el nombre de cada zona en el medio de sus salas
    const zonas = {};
    for (const r of SALAS()) if (!r.interior) { const z = (zonas[r.zone] ||= { x: 0, y: 0, n: 0 }); z.x += r.x + r.w / 2; z.y += r.y + r.h / 2; z.n++; }
    g.font = '700 20px system-ui, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center';
    for (const [nom, z] of Object.entries(zonas)) {
      const s = aPantalla(z.x / z.n, z.y / z.n), w = g.measureText(nom).width + 16;
      g.fillStyle = 'rgba(8,8,12,.8)'; g.fillRect(s.x - w / 2, s.y - 15, w, 30);
      g.fillStyle = '#f0e6cf'; g.fillText(nom, s.x, s.y);
    }
    g.textAlign = 'left';
  }
  if (VIS.objetos) for (const r of SALAS()) for (const o of r.objs || []) {   // NPCs y disparadores de escena (capa «objetos» de Tiled)
    const q = aPantalla(r.x + o.x, r.y + o.y);
    g.font = '600 11px system-ui, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left';
    if (o.t === 'escena') {
      g.setLineDash([5, 4]); g.strokeStyle = '#e8b04a'; g.lineWidth = 1.5; g.strokeRect(q.x, q.y, o.w * vista.z, o.h * vista.z); g.setLineDash([]);
      g.fillStyle = '#e8b04a'; g.fillText('▶ ' + o.id, q.x + 3, q.y + 9);
    } else {
      const def = o.t === 'npc' ? NPCS[o.id] : o.t === 'lectura' ? LECTURAS[o.id] : o.t === 'enemigo' ? BESTIAS[o.id] : null;
      const ok = o.t === 'puerta' ? !!buscarPuertaVisor(o.id, r.key) : o.t === 'vasija' ? +o.id > 0 : o.t === 'hierro' ? true : o.t === 'omamori' ? !!OMAMORI[o.id] : !!def;
      const col = !ok ? '#ff5050' : o.t === 'npc' ? def.color : o.t === 'puerta' ? '#f0a050' : o.t === 'vasija' ? '#e0b04c' : o.t === 'omamori' ? '#f0d890' : o.t === 'enemigo' ? '#ff6a5a' : o.t === 'hierro' ? '#a8c0ff' : '#d8cfe0';
      const tx = (o.t === 'puerta' ? '門 ' : o.t === 'lectura' ? '札 ' : o.t === 'vasija' ? '文 ' : o.t === 'omamori' ? '守 ' : o.t === 'enemigo' ? '敵 ' : o.t === 'hierro' ? '鉄 ' : '') + ((o.t === 'npc' || o.t === 'enemigo') && def ? def.nombre : o.t === 'omamori' && OMAMORI[o.id] ? OMAMORI[o.id].nombre : o.id) + (ok ? '' : ' (?)');
      g.fillStyle = col; g.beginPath(); g.arc(q.x, q.y - 4, 4, 0, TAU); g.fill();
      if (vista.z > .9) {
        const w = g.measureText(tx).width + 8;
        g.fillStyle = 'rgba(8,8,12,.75)'; g.fillRect(q.x + 7, q.y - 12, w, 16); g.fillStyle = col; g.fillText(tx, q.x + 11, q.y - 4);
      }
    }
  }
  if (VIS.notas) notasVisibles().forEach((n, i) => pin(g, n));
  if (borrador) pin(g, borrador, true);
}
function buscarPuertaVisor(id, desde) { return SALAS().find(r => r.key !== desde && (r.objs || []).some(o => o.t === 'puerta' && o.id === id)); }
function posNota(n) { const r = rooms[n.sala]; return r ? { x: r.x + n.x, y: r.y + n.y } : { x: n.x, y: n.y }; }
function pin(g, n, nuevo) {
  const w = posNota(n), s = aPantalla(w.x, w.y), col = (TIPOS[n.tipo] || TIPOS.otro)[1];
  const hecho = n.estado === 'resuelta', act = sel && sel.id === n.id;
  g.save(); g.translate(s.x, s.y);
  g.globalAlpha = hecho ? .5 : 1;
  g.fillStyle = col; g.strokeStyle = act || nuevo ? '#fff' : '#08080c'; g.lineWidth = act || nuevo ? 2.5 : 1.5;
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-4, -8, -11, -12, -11, -20); g.arc(0, -20, 11, Math.PI, 0); g.bezierCurveTo(11, -12, 4, -8, 0, 0); g.closePath();
  if (hecho) { g.stroke(); g.fillStyle = 'rgba(8,8,12,.8)'; g.fill(); } else { g.fill(); g.stroke(); }
  g.fillStyle = hecho ? col : '#08080c'; g.font = '700 11px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(nuevo ? '+' : hecho ? '✓' : String(numero(n)), 0, -20);
  g.restore();
}

/* --- notas --- */
let notas = [], sel = null, borrador = null, filtro = 'abiertas', modoNota = false, selSala = null;
const numero = n => notas.indexOf(n) + 1;
const notasVisibles = () => notas.filter(n => filtro === 'todas' || (filtro === 'abiertas') === (n.estado !== 'resuelta'));
async function cargarNotas() {
  try { const r = await fetch('api/notas', { cache: 'no-store' }); notas = r.ok ? await r.json() : []; if (!r.ok) avisar('No pude leer las notas (¿servidor?)'); }
  catch (e) { notas = []; avisar('Sin servidor de notas: abrí el visor desde el juego (puerto 8788)'); }
  listar(); dibujar();
}
async function guardarNotas() {
  try {
    const r = await fetch('api/notas', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(notas) });
    if (!r.ok) throw new Error(r.status);
    avisar('Guardado ✓');
  } catch (e) { avisar('¡No se pudo guardar! (' + e.message + ')', true); }
}
let avisoT = 0;
function avisar(txt, malo) { const a = $('#vz-aviso'); a.textContent = txt; a.className = malo ? 'malo' : ''; a.hidden = false; clearTimeout(avisoT); avisoT = setTimeout(() => { a.hidden = true; }, 2600); }

function nuevaNota(wx, wy) {
  const r = salaEn(wx, wy);
  borrador = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), sala: r ? r.key : '',
    x: Math.round(r ? wx - r.x : wx), y: Math.round(r ? wy - r.y : wy), tipo: 'error', texto: '', estado: 'abierta', creada: new Date().toISOString() };
  sel = null; editar(borrador, true); dibujar();
}
function nombreSala(n) { const r = rooms[n.sala]; return r ? r.name : 'fuera de las salas'; }
function lugar(n) { return `${nombreSala(n)} · tile ${Math.floor(n.x / TILE)},${Math.floor(n.y / TILE)}`; }

function editar(n, esNueva) {
  const f = $('#vz-editor'); f.hidden = false; f.replaceChildren();
  f.appendChild(el('div', 'ed-lugar', (esNueva ? 'Nota nueva — ' : `#${numero(n)} — `) + lugar(n)));
  const tipos = el('div', 'ed-tipos');
  let tipo = n.tipo;
  for (const [k, [nom, col]] of Object.entries(TIPOS)) {
    const b = el('button', 'chip' + (k === tipo ? ' on' : ''), nom); b.type = 'button'; b.style.setProperty('--c', col);
    b.onclick = () => { tipo = k; tipos.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b)); };
    tipos.appendChild(b);
  }
  f.appendChild(tipos);
  const ta = el('textarea'); ta.value = n.texto; ta.rows = 4; ta.placeholder = '¿Qué pasa acá? (p. ej. «esta plataforma no lleva a nada»)';
  f.appendChild(ta);
  if (n.respuesta) { const rp = el('div', 'ed-resp'); rp.appendChild(el('b', null, 'Respuesta: ')); rp.appendChild(document.createTextNode(n.respuesta)); f.appendChild(rp); }
  const bot = el('div', 'ed-bot');
  const ok = el('button', 'prim', 'Guardar'); ok.type = 'button';
  ok.onclick = () => {
    n.tipo = tipo; n.texto = ta.value.trim();
    if (!n.texto) { ta.focus(); return; }
    if (esNueva) { notas.push(n); borrador = null; }
    sel = n; guardarNotas(); listar(); editar(n, false); dibujar();
  };
  bot.appendChild(ok);
  if (!esNueva) {
    const res = el('button', null, n.estado === 'resuelta' ? 'Reabrir' : 'Marcar resuelta'); res.type = 'button';
    res.onclick = () => { n.estado = n.estado === 'resuelta' ? 'abierta' : 'resuelta'; guardarNotas(); listar(); editar(n, false); dibujar(); };
    const del = el('button', 'peligro', 'Borrar'); del.type = 'button';
    del.onclick = () => { if (!confirm('¿Borrar esta nota?')) return; notas = notas.filter(x => x !== n); sel = null; cerrarEditor(); guardarNotas(); listar(); dibujar(); };
    bot.appendChild(res); bot.appendChild(del);
  }
  const can = el('button', null, esNueva ? 'Cancelar' : 'Cerrar'); can.type = 'button';
  can.onclick = () => { borrador = null; sel = null; cerrarEditor(); dibujar(); listar(); };
  bot.appendChild(can);
  f.appendChild(bot);
  $('#vz-panel').classList.add('abierto');
  if (esNueva) setTimeout(() => ta.focus(), 30);
}
function cerrarEditor() { const f = $('#vz-editor'); f.hidden = true; f.replaceChildren(); }

function listar() {
  const l = $('#vz-lista'); l.replaceChildren();
  const vis = notasVisibles().slice().reverse();
  $('#vz-cuenta').textContent = `${notas.filter(n => n.estado !== 'resuelta').length} abiertas · ${notas.length} en total`;
  if (!vis.length) l.appendChild(el('p', 'vacio', notas.length ? 'Nada con este filtro.' : 'Todavía no hay notas. Tocá «Nota» y después el lugar del mapa.'));
  for (const n of vis) {
    const it = el('button', 'nota' + (sel === n ? ' on' : '') + (n.estado === 'resuelta' ? ' hecha' : '')); it.type = 'button';
    const cab = el('div', 'nota-cab');
    const tg = el('span', 'tag', `#${numero(n)} ${(TIPOS[n.tipo] || TIPOS.otro)[0]}`); tg.style.setProperty('--c', (TIPOS[n.tipo] || TIPOS.otro)[1]);
    cab.appendChild(tg); cab.appendChild(el('span', 'nota-sala', nombreSala(n)));
    it.appendChild(cab); it.appendChild(el('div', 'nota-tx', n.texto));
    if (n.respuesta) it.appendChild(el('div', 'nota-resp', '↳ ' + n.respuesta));
    it.onclick = () => irANota(n);
    l.appendChild(it);
  }
}
function irANota(n) {
  sel = n; borrador = null;
  const w = posNota(n), z = Math.max(vista.z, 2.2);
  vista.z = z; vista.x = w.x - vz.clientWidth / 2 / z; vista.y = w.y - vz.clientHeight / 2 / z;
  editar(n, false); listar(); dibujar();
}

/* --- interacción: arrastrar, rueda, pellizco, clic --- */
const punteros = new Map();
let inicio = null, movido = false, pell = null;
vz.addEventListener('pointerdown', e => {
  vz.setPointerCapture(e.pointerId);
  punteros.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
  if (punteros.size === 1) { inicio = { x: e.offsetX, y: e.offsetY, vx: vista.x, vy: vista.y }; movido = false; }
  if (punteros.size === 2) { const [a, b] = [...punteros.values()]; pell = { d: Math.hypot(a.x - b.x, a.y - b.y), z: vista.z, m: aMundo((a.x + b.x) / 2, (a.y + b.y) / 2) }; movido = true; }
});
vz.addEventListener('pointermove', e => {
  const m = aMundo(e.offsetX, e.offsetY), r = salaEn(m.x, m.y);
  $('#vz-pos').textContent = r ? `${r.name} · tile ${Math.floor((m.x - r.x) / TILE)},${Math.floor((m.y - r.y) / TILE)}` : '';
  if (!punteros.has(e.pointerId)) return;
  punteros.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
  if (punteros.size === 2 && pell) {
    const [a, b] = [...punteros.values()], c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    vista.z = Math.max(.05, Math.min(16, pell.z * Math.hypot(a.x - b.x, a.y - b.y) / pell.d));
    vista.x = pell.m.x - c.x / vista.z; vista.y = pell.m.y - c.y / vista.z; dibujar();
  } else if (punteros.size === 1 && inicio) {
    const dx = e.offsetX - inicio.x, dy = e.offsetY - inicio.y;
    if (Math.hypot(dx, dy) > 6) movido = true;
    if (movido) { vista.x = inicio.vx - dx / vista.z; vista.y = inicio.vy - dy / vista.z; dibujar(); }
  }
});
const soltar = e => {
  if (!punteros.has(e.pointerId)) return;
  punteros.delete(e.pointerId);
  if (punteros.size < 2) pell = null;
  if (e.type === 'pointerup' && punteros.size === 0 && !movido) clic(e.offsetX, e.offsetY);
  if (punteros.size === 0) inicio = null;
};
vz.addEventListener('pointerup', soltar); vz.addEventListener('pointercancel', soltar);
vz.addEventListener('wheel', e => {
  e.preventDefault();
  const m = aMundo(e.offsetX, e.offsetY);
  vista.z = Math.max(.05, Math.min(16, vista.z * Math.exp(-e.deltaY * .0015)));
  vista.x = m.x - e.offsetX / vista.z; vista.y = m.y - e.offsetY / vista.z; dibujar();
}, { passive: false });
function clic(sx, sy) {
  // ¿tocó un pin?
  for (const n of notasVisibles().slice().reverse()) {
    const w = posNota(n), s = aPantalla(w.x, w.y);
    if (Math.hypot(sx - s.x, sy - (s.y - 18)) < 14) { sel = n; borrador = null; editar(n, false); listar(); dibujar(); return; }
  }
  const m = aMundo(sx, sy);
  if (modoNota) { nuevaNota(m.x, m.y); return; }
  const r = salaEn(m.x, m.y);
  if (r) { selSala = r; $('#vz-salas').value = r.key; dibujar(); }
}

/* --- página --- */
function armar() {
  const root = $('#visor');
  const sl = $('#vz-salas');
  sl.appendChild(Object.assign(el('option', null, 'Mundo entero'), { value: '' }));
  const zonas = {};
  for (const r of SALAS()) (zonas[r.zone] ||= []).push(r);
  for (const [z, rs] of Object.entries(zonas)) {
    const og = document.createElement('optgroup'); og.label = z;
    for (const r of rs) og.appendChild(Object.assign(el('option', null, `${r.name} (${r.theme})`), { value: r.key }));
    sl.appendChild(og);
  }
  sl.onchange = () => { const r = rooms[sl.value]; selSala = r || null; if (r) verSala(r); else { verTodo(); history.replaceState(null, '', location.pathname + location.search); } };
  const tg = $('#vz-capas');
  const capas = [['nombres', 'Nombres'], ['objetos', 'Personajes'], ['notas', 'Notas'], ['solidos', 'Sólidos'], ['grilla', 'Grilla'], ['ocultos', 'Ver ocultos', true], ['luz', 'Oscuridad', true]];
  for (const [k, nom, rerender] of capas) {
    const b = el('button', 'chip' + (VIS[k] ? ' on' : ''), nom); b.type = 'button';
    b.title = rerender ? 'Vuelve a renderizar las salas' : '';
    b.onclick = () => { VIS[k] = !VIS[k]; b.classList.toggle('on', VIS[k]); if (rerender) renderTodo(); else dibujar(); };
    tg.appendChild(b);
  }
  const px = el('button', 'chip' + (prefs.pixelEsc !== false ? ' on' : ''), 'Pixelado'); px.type = 'button';
  px.onclick = () => { prefs.pixelEsc = prefs.pixelEsc === false; px.classList.toggle('on', prefs.pixelEsc !== false); renderTodo(); };
  tg.appendChild(px);
  const bn = $('#vz-modo');
  const ponerModo = on => { modoNota = on; bn.classList.toggle('on', on); vz.classList.toggle('nota', on); };
  bn.onclick = () => ponerModo(!modoNota);
  $('#vz-todo').onclick = () => { sl.value = ''; selSala = null; verTodo(); };
  document.querySelectorAll('#vz-filtro .chip').forEach(b => b.onclick = () => {
    filtro = b.dataset.f; document.querySelectorAll('#vz-filtro .chip').forEach(x => x.classList.toggle('on', x === b)); listar(); dibujar();
  });
  $('#vz-panel-tog').onclick = () => $('#vz-panel').classList.toggle('abierto');
  addEventListener('keydown', e => {
    e.stopPropagation();                         // el teclado del juego (G, V…) no corre en el visor
    if (e.target.closest('textarea, input, select')) return;
    if (e.key === 'n' || e.key === 'N') ponerModo(!modoNota);
    if (e.key === 'Escape') { ponerModo(false); if (borrador) { borrador = null; cerrarEditor(); dibujar(); } }
  }, true);
  root.hidden = false;
  new ResizeObserver(redimensionar).observe(vz);
  redimensionar();
  const ini = rooms[decodeURIComponent(location.hash.slice(1))];
  if (ini) { sl.value = ini.key; selSala = ini; verSala(ini); } else verTodo();
  addEventListener('hashchange', () => { const r = rooms[decodeURIComponent(location.hash.slice(1))]; if (r) { sl.value = r.key; selSala = r; verSala(r); } });   // enlaces visor.html#sala con la pestaña abierta
  cargarNotas();
  renderTodo();
}

/* arranque: el mundo tal como viene (sin partida guardada) y sin el bucle del juego */
if (/[?&]liso\b/.test(location.search)) prefs.pixelEsc = false;
fit();
setupWorld(true);
state = 'visor';
const esperar = [...Object.values(PLAYER_SPRITES).flat(), ...Object.values(ENT_SPRITES).flatMap(c => Object.values(c).flat())].filter(i => !spriteReady(i)).map(i => new Promise(r => { i.onload = i.onerror = r; }));
Promise.all(esperar).then(armar);
