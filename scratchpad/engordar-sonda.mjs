#!/usr/bin/env node
// Sonda engordar: carga cada sala, planta al ronin cerca de las bestias nuevas, corre cuadros y reporta estados. Uso: node scratchpad/engordar-sonda.mjs sala...
const SALAS = process.argv.slice(2);
const base = 'http://127.0.0.1:' + (process.env.CDP_PORT || 9555);
const tab = await (await fetch(base + '/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const m = await Promise.race([send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }), new Promise(r => setTimeout(() => r({ timeout: 1 }), 60000))]); return m.result && m.result.result ? m.result.result.value : m; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errs = [];
await send('Runtime.enable'); await send('Page.enable');
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); });
await send('Page.navigate', { url: 'http://127.0.0.1:8788/index.html' }); await sleep(700);
await ev('localStorage.clear()');
await send('Page.navigate', { url: 'http://127.0.0.1:8788/index.html?dev' }); for (let i = 0; i < 60 && (await ev('typeof dev')) !== 'object'; i++) await sleep(1000); await sleep(500);
await ev(`document.querySelector('#slots .slot-main').click()`); await sleep(800); await ev('window.__congelado = true');
for (const k of SALAS) {
  const r = await ev(`(() => { const R = dev.rooms[${JSON.stringify(k)}]; const objs = (R.objs||[]).filter(o => o.t==='enemigo' && /luz-ahogada|sumi-kui/.test(o.id));
    const out = []; for (const o of objs) {
      dev.ir(${JSON.stringify(k)}, o.x - 60, o.y - 2); dev.p.hp = dev.p.maxHp = 9; dev.p.inv = 99;
      for (let i = 0; i < 20; i++) dev.step(1/60);
      const E = dev.enemies.filter(e => e.id === o.id); const seen = {}; let comidos = 0, e0 = E[0];
      const g0 = JSON.stringify(dev.cur.grid);
      for (let i = 0; i < 900; i++) { const K = dev.keys; K.right = i % 90 < 45; K.left = !K.right; dev.p.inv = 99; dev.step(1/60); for (const e of dev.enemies) if (e.id === o.id) seen[e.st] = (seen[e.st]||0) + 1; if (JSON.stringify(dev.cur.grid) !== g0) comidos++; }
      for (const a in dev.keys) dev.keys[a] = false;
      out.push({ id: o.id, n: E.length, x: o.x, y: o.y, estados: seen, gridCambio: comidos, vivo: e0 && e0.alive, hp: e0 && e0.hp });
    } return out; })()`);
  console.log(k, JSON.stringify(r));
}
console.log('ERRORES', JSON.stringify(errs.slice(0, 5)));
await fetch(base + '/json/close/' + tab.id); ws.close();
