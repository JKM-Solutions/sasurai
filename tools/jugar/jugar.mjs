#!/usr/bin/env node
// Mando a distancia de Sasurai para agentes de prueba (Chrome sin pantalla en el 9555 + juego en 127.0.0.1:8788).
// Cada agente usa SU pestaña (--tab nombre) y el juego queda vivo entre llamadas.
//
//   node tools/jugar/jugar.mjs --tab A nuevo [sala]            partida nueva (opcional: arrancar en una sala)
//   node tools/jugar/jugar.mjs --tab A paso "right,jump" 30    mantiene esas acciones 30 cuadros (60 por segundo)
//        acciones: left right up down jump attack dash ki gancho; con «!» adelante sólo se aprieta en el primer cuadro
//        (ej. "right,!attack" = camina a la derecha y tira UN tajo). Devuelve el estado al final.
//   node tools/jugar/jugar.mjs --tab A tira "right:20 | right,!jump:25 | !attack:20"   varios pasos seguidos
//   node tools/jugar/jugar.mjs --tab A foto [nombre]           captura (≤1400 px) → imprime la ruta del PNG
//   node tools/jugar/jugar.mjs --tab A tira "…" --fotos 10     igual, sacando una foto cada 10 cuadros (tira de fotos)
//   node tools/jugar/jugar.mjs --tab A estado                  sala, vida, ki, posición, enemigos cerca, salidas
//   node tools/jugar/jugar.mjs --tab A sala                    la sala en texto (# roca, ^ pinchos, @ vos, letras: enemigos)
//   node tools/jugar/jugar.mjs --tab A ir <sala> [x y]         teletransporte (modo de prueba)
//   node tools/jugar/jugar.mjs --tab A irt <sala> <col> <fila>  teletransporte POR TILE sobre suelo real: baja desde esa fila hasta el primer piso
//        sólido y no te deja en el aire ni sobre pinchos (si la columna es pinchos o vacío, busca la columna vecina más cercana)
//   node tools/jugar/jugar.mjs --tab A estados [segundos]      bot PASIVO: no toca nada y registra la secuencia de estados del jefe (o del
//        enemigo más cercano) cada vez que cambia; sirve para ver cadenas repetidas (default 60 s de juego)
//   node tools/jugar/jugar.mjs --tab A js "<expresión>"        evaluar en el juego (dev.* está disponible)
//   NOTAS: dev.audio().log = los últimos 50 sfx {t, n, pan}; dev.audio().sonaron = los nombres distintos. 'nuevo' arranca la partida (el título es
//   un menú). Para el Capitán: ir aldea-quemada 300 200, paso "right" 40 y mantener 'attack' 120 cuadros: recién cuando termina la escena dev.jefe se llena.
//   SALTO COMPLETO (3 tiles): "jump,!jump:1 | jump:10 | up:30"  (el !jump arma el salto, mantener 'jump' 10 cuadros lo sostiene)
//   Una escena se saltea manteniendo 'attack' 0,8 s (paso "attack" 60); 'dev.sinBanner()' limpia el cartel de zona antes de una foto.
import fs from 'fs';
const args = process.argv.slice(2);
const ti = args.indexOf('--tab'); const TAB = ti >= 0 ? args.splice(ti, 2)[1] : 'jugador';
const fi = args.indexOf('--fotos'); const CADA = fi >= 0 ? +args.splice(fi, 2)[1] : 0;
const [cmd, ...resto] = args;
const DIR = process.env.FOTOS || '/tmp/claude-1000/s/763382016717/scratchpad/jugar';
fs.mkdirSync(DIR, { recursive: true });
const REG = DIR + '/tabs.json';
const reg = fs.existsSync(REG) ? JSON.parse(fs.readFileSync(REG, 'utf8')) : {};
const base = 'http://127.0.0.1:9555';
let lista = await (await fetch(base + '/json')).json();
let tab = lista.find(t => t.id === reg[TAB]);
if (!tab) {
  tab = await (await fetch(base + '/json/new?about:blank', { method: 'PUT' })).json();
  reg[TAB] = tab.id; fs.writeFileSync(REG, JSON.stringify(reg));
}
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(), errores = [];
ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description?.slice(0, 300)); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const m = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (m.result?.exceptionDetails) throw new Error(m.result.exceptionDetails.exception?.description?.slice(0, 400)); return m.result?.result?.value; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable');
const congelar = () => ev(`window.__congelado = true`).catch(() => {});   // el juego sólo avanza con los pasos de esta herramienta

const ESTADO = `(() => { const p = dev.p, r = dev.cur; if (!r) return { sala: null };
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  const en = dev.enemies.filter(e => e.alive && !e.oculto).map(e => ({ id: e.id || e.kind, st: e.st, hp: e.hp, dx: Math.round(e.x + e.w / 2 - cx), dy: Math.round(e.y + e.h / 2 - cy) })).sort((a, b) => Math.hypot(a.dx, a.dy) - Math.hypot(b.dx, b.dy)).slice(0, 6);
  return { sala: r.key, nombre: r.name, zona: r.zone, tam: [r.nc, r.nr], x: Math.round(p.x), y: Math.round(p.y), tile: [Math.floor(cx / 16), Math.floor(cy / 16)], suelo: p.onGround,
    vida: p.hp + '/' + p.maxHp, ki: p.ki || 0, monedas: dev.save.mon || 0, muertes: dev.save.deaths, escena: !!dev.escena, estado: dev.state,
    enemigos: en, jefe: dev.jefe && dev.jefe.e ? { id: dev.jefe.id, hp: dev.jefe.e.hp, activo: dev.jefe.activo } : null,
    texto: dev.esc ? JSON.stringify(dev.esc).slice(0, 200) : undefined }; })()`;
async function foto(nombre) {
  await ev(`dev.dibujar && dev.dibujar()`);
  const s = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1600, height: 900, scale: .8 } });
  const f = `${DIR}/${TAB}-${nombre || Date.now()}.png`; fs.writeFileSync(f, Buffer.from(s.result.data, 'base64')); return f;
}
async function paso(spec, n, fotos, soltar = true) {
  const acc = spec.split(',').map(s => s.trim()).filter(Boolean);
  const mant = acc.filter(a => !a.startsWith('!')), una = acc.filter(a => a.startsWith('!')).map(a => a.slice(1));
  const rutas = [];
  for (let k = 0; k < n; k += (fotos || n)) {
    const m = Math.min(fotos || n, n - k);
    await ev(`(() => { const K = dev.keys, P = dev.pressed; for (const a in K) K[a] = false;
      ${JSON.stringify(mant)}.forEach(a => K[a] = true);
      if (${k === 0}) ${JSON.stringify(una)}.forEach(a => { P[a] = true; K[a] = true; });
      for (let i = 0; i < ${m}; i++) { dev.step(1 / 60); if (i === 0) ${JSON.stringify(una)}.forEach(a => K[a] = ${JSON.stringify(mant)}.includes(a)); }
      ${soltar ? 'for (const a in K) K[a] = false;' : ''} })()`);
    if (fotos) rutas.push(await foto(`${Date.now()}`));
  }
  return rutas;
}
try {
  let out;
  if (cmd !== 'nuevo') await congelar();
  if (cmd === 'nuevo') {
    const sala = resto[0] ? `&sala=${encodeURIComponent(resto[0])}` : '';
    await send('Page.navigate', { url: 'http://127.0.0.1:8788/index.html' }); await sleep(700);
    await ev(`localStorage.clear()`);
    await send('Page.navigate', { url: `http://127.0.0.1:8788/index.html?dev${sala}` }); await sleep(2500);
    await ev(`document.querySelector('#slots .slot-main').click()`); await sleep(800); await congelar();
    await ev(`(() => { for (let i = 0; i < 30; i++) dev.step(1 / 60); })()`);
    out = await ev(ESTADO);
  } else if (cmd === 'paso') { const r = await paso(resto[0] || '', +(resto[1] || 30), CADA); out = { ...(await ev(ESTADO)), fotos: r.length ? r : undefined }; }
  else if (cmd === 'tira') {
    const fotos = [];
    const tramos = (resto[0] || '').split('|');
    for (const [i, t] of tramos.entries()) { const [s, n] = t.trim().split(':'); fotos.push(...await paso(s || '', +(n || 30), CADA, i === tramos.length - 1)); }
    out = { ...(await ev(ESTADO)), fotos: fotos.length ? fotos : undefined };
  }
  else if (cmd === 'foto') out = await foto(resto[0]);
  else if (cmd === 'estado') out = await ev(ESTADO);
  else if (cmd === 'sala') out = await ev(`(() => { const r = dev.cur, p = dev.p, g = r.grid.map(f => f.split ? f.split('') : [...f]);
      for (const e of dev.enemies) if (e.alive) { const x = Math.floor((e.x + e.w / 2) / 16), y = Math.floor((e.y + e.h / 2) / 16); if (g[y] && g[y][x] !== undefined) g[y][x] = (e.id || e.kind)[0].toUpperCase(); }
      const x = Math.floor((p.x + p.w / 2) / 16), y = Math.floor((p.y + p.h / 2) / 16); if (g[y]) g[y][x] = '@';
      return r.key + ' (' + r.name + ')\\n' + g.map(f => f.join('')).join('\\n'); })()`);
  else if (cmd === 'ir') out = await ev(`(() => { dev.ir(${JSON.stringify(resto[0])}, ${+(resto[1] || 40)}, ${+(resto[2] || 40)}); for (let i = 0; i < 20; i++) dev.step(1 / 60); return 1; })()`) && await ev(ESTADO);
  else if (cmd === 'irt') {
    const [sala, col, fila] = [resto[0], +resto[1], +resto[2]];
    out = await ev(`(() => { const T = 16; dev.ir(${JSON.stringify(sala)}, 40, 40); const r = dev.cur, g = r.grid, nr = g.length, nc = g[0].length;
      const sol = (c, f) => c < 0 || c >= nc || f >= nr || '#XGIQ'.includes(g[f][c]);   // fuera por abajo cuenta como piso
      const sitio = c => { for (let f = Math.max(0, ${fila}); f < nr; f++) { if (g[f][c] === '^') return null; if (sol(c, f + 1) && !sol(c, f) && g[f + 1] && g[f + 1][c] !== '^') return f; if (sol(c, f)) return null; } return null; };
      let best = null; for (let d = 0; d <= 8 && best === null; d++) for (const c of d ? [${col} - d, ${col} + d] : [${col}]) { const f = c >= 0 && c < nc ? sitio(c) : null; if (f !== null) { best = [c, f]; break; } }
      if (!best) return { error: 'sin suelo cerca de ' + ${col} + ',' + ${fila} };
      dev.ir(${JSON.stringify(sala)}, best[0] * T, (best[1] + 1) * T); for (let i = 0; i < 20; i++) dev.step(1 / 60); return { tile: best }; })()`);
    out = { ...(out || {}), ...(await ev(ESTADO)) };
  }
  else if (cmd === 'estados') {
    const seg = +(resto[0] || 60), regs = [];
    let ant = '';
    for (let k = 0; k < seg * 60; k++) {
      await ev(`dev.step(1 / 60)`);
      if (k % 3) continue;
      const st = await ev(`(() => { const j = dev.jefe && dev.jefe.e && dev.jefe.e.alive ? dev.jefe.e : dev.enemies.find(e => e.alive && !e.oculto); return j ? (j.id || j.kind) + ':' + j.st + (j.mov && /prep|golpe/.test(j.st) ? '/' + j.mov.n : '') : '-'; })()`);
      if (st !== ant) { regs.push(((k / 60).toFixed(1)) + 's ' + st); ant = st; }
    }
    out = { segundos: seg, cambios: regs.length, secuencia: regs.slice(0, 400), estado: await ev(ESTADO) };
  }
  else if (cmd === 'js') out = await ev(resto.join(' '));
  else { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter(l => l.startsWith('//')).join('\n')); process.exit(0); }
  console.log(typeof out === 'string' ? out : JSON.stringify(out, null, 1));
  if (errores.length) console.log('ERRORES DEL JUEGO:\n' + errores.join('\n'));
} catch (e) { console.log('FALLÓ: ' + e.message); }
ws.close();
