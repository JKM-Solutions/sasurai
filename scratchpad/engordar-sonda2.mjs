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

const R1 = await ev(`(() => { const k='abismo-01'; dev.ir(k, 200-30, 336-2); dev.p.hp = dev.p.maxHp = 9; dev.p.inv = 99;
  const log = []; const e = () => dev.enemies.find(e => e.id === 'sumi-kui'); const count = () => dev.cur.grid.flat().filter(c => c === '#').length;
  const n0 = count(); let minN = n0, t1 = -1, tRest = -1;
  for (let i = 0; i < 1200; i++) { dev.p.inv = 99; dev.step(1/60); const n = count(); if (n < minN) { minN = n; if (t1 < 0) t1 = i; } if (t1 >= 0 && n === n0 && tRest < 0) tRest = i; if (i % 120 === 0) log.push([i, e() && e().st, dev.p.x|0, dev.p.y|0, n]); }
  return { n0, minN, t1, tRest, log, sala: dev.cur.key }; })()`);
console.log('sumi', JSON.stringify(R1));
const R2 = await ev(`(() => { const k='abismo-01'; dev.ir(k, 200-40, 144); dev.p.hp = dev.p.maxHp = 9; dev.p.inv = 99;
  const e = () => dev.enemies.find(e => e.id === 'luz-ahogada'); const log = []; let apagada = 0, kills = 0;
  for (let i = 0; i < 900; i++) { dev.p.inv = 99; const L = e(); if (!L) { kills++; break; } const dx = L.x - dev.p.x, dy = L.y - dev.p.y; dev.keys.left = dx < -12; dev.keys.right = dx > 12; if (Math.abs(dx) < 26 && Math.abs(dy) < 26 && i % 20 === 0) dev.pressed.attack = true; dev.step(1/60); if (L.st === 'aturdido') apagada++; if (i % 60 === 0) log.push([i, L.st, L.hp, L.x|0, L.y|0]); }
  for (const a in dev.keys) dev.keys[a] = false; return { apagada, kills, log, alive: !!e() }; })()`);
console.log('luz', JSON.stringify(R2));
console.log('ERRORES', JSON.stringify(errs.slice(0, 5)));
await fetch(base + '/json/close/' + tab.id); ws.close();
