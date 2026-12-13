#!/usr/bin/env node
// Medición r2 por zona (solo lectura + bot ingenuo). Uso: node scratchpad/critico-medir.mjs "Arena de los kenshi" [fotos]
import fs from 'fs';
const ZONA = process.argv[2], FOTO = process.argv[3] === 'fotos';
const DIR = process.env.FOTOS || '/tmp/critico-fotos'; fs.mkdirSync(DIR, { recursive: true });
const base = 'http://127.0.0.1:' + (process.env.CDP_PORT || 9555);
const tab = await (await fetch(base + '/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const m = await Promise.race([send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }), new Promise(r => setTimeout(() => r({ timeout: 1 }), 20000))]); if (m.timeout) return { timeout: true }; if (m.result?.exceptionDetails) return { err: m.result.exceptionDetails.exception?.description?.slice(0, 200) }; return m.result?.result?.value; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable');
await send('Page.navigate', { url: 'http://127.0.0.1:8788/index.html' }); await sleep(700);
await ev('localStorage.clear()');
await send('Page.navigate', { url: 'http://127.0.0.1:8788/index.html?dev' }); for (let i = 0; i < 60 && (await ev('typeof dev')) !== 'object'; i++) await sleep(1000); await sleep(500);
await ev(`document.querySelector('#slots .slot-main').click()`); await sleep(800);
await ev('window.__congelado = true');
const claves = await ev(`Object.keys(dev.rooms).filter(k => dev.rooms[k].zone === ${JSON.stringify(ZONA)})`);
const out = [];
for (const k of claves) {
  const r = await ev(`(() => { dev.ir(${JSON.stringify(k)}, 40, 40); for (let i = 0; i < 40; i++) dev.step(1/60);
    const R = dev.cur, cnt = {}; R.grid.forEach(f => { for (const c of (f.split ? f.split('') : f)) cnt[c] = (cnt[c] || 0) + 1; });
    const ob = {}; (R.objs || []).forEach(o => { const n = o.t + (o.id ? ':' + o.id : ''); ob[n] = (ob[n] || 0) + 1; });
    const dup = {}; (R.objs || []).filter(o => o.t === 'enemigo').forEach(o => { const q = o.id + '@' + o.x + ',' + o.y; dup[q] = (dup[q] || 0) + 1; });
    const A = dev.audio();
    return { k: R.key, nombre: R.name, tema: R.theme, nc: R.nc, nr: R.nr, secreta: !!R.secreta, oscuro: !!R.oscuro, interior: !!R.interior, viento: !!R.viento, calor: !!R.calor, ofuda: !!R.ofuda, sierras: R.sierras ? 1 : 0,
      tiles: cnt, objs: ob, dups: Object.entries(dup).filter(x => x[1] > 1).map(x => x[0]), ents: (R.ents || []).map(e => e.t).join(''), enem: dev.enemies.filter(e => e.alive).map(e => e.id || e.kind),
      musica: A.tema + '/' + A.pista, falta: A.falta, camas: A.camas, jefe: dev.jefe && dev.jefe.id }; })()`);
  // bot ingenuo: 600 cuadros caminando a la derecha atacando
  const b = await ev(`(() => { const K = dev.keys, P = dev.pressed; const h0 = dev.p.hp, m0 = dev.save.deaths, x0 = dev.p.x; let kills0 = dev.enemies.filter(e=>!e.alive).length;
    for (let i = 0; i < 600; i++) { K.right = true; K.attack = i % 20 < 3; if (i % 50 === 10) { P.jump = true; K.jump = true; } else K.jump = i % 50 < 22 && i % 50 > 10; dev.step(1/60); }
    for (const a in K) K[a] = false; return { hp: h0 + '→' + dev.p.hp, muertes: dev.save.deaths - m0, avance: Math.round(dev.p.x - x0), sala: dev.cur.key }; })()`);
  r.bot = b;
  if (FOTO) { await ev(`dev.ir(${JSON.stringify(k)}, 40, 40); for (let i=0;i<20;i++) dev.step(1/60); dev.sinBanner && dev.sinBanner(); dev.dibujar && dev.dibujar()`);
    const s = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1600, height: 900, scale: .5 } }); fs.writeFileSync(`${DIR}/${k}.png`, Buffer.from(s.result.data, 'base64')); }
  out.push(r);
}
console.log(JSON.stringify(out));
await fetch(base + '/json/close/' + tab.id);
ws.close();
