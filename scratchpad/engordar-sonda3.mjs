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


const A = await ev(`(() => { dev.ir('arena-03', 27*16, 15*16-2); dev.p.hp = dev.p.maxHp = 9;
  const log=[]; for (let i = 0; i < 240; i++) { dev.keys.right = true; dev.p.inv = 99; dev.step(1/60); if (i%40===0) log.push([i, dev.cur.key, dev.p.x|0, dev.p.y|0]); }
  dev.keys.right=false; return { log, sala: dev.cur.key, sierras: (dev.cur._sierras||[]).length, enem: dev.enemies.map(e=>e.id) }; })()`);
console.log('A', JSON.stringify(A));
const B = await ev(`(() => { dev.ir('arena-05', 20*16, 15*16-2); dev.p.hp = dev.p.maxHp = 9; dev.p.inv = 0;
  const log=[]; for (let i = 0; i < 360; i++) { dev.keys.right = true; dev.step(1/60); if (i%60===0) log.push([i, dev.cur.key, dev.p.x|0, dev.p.hp]); } dev.keys.right=false; return { log, sierras: dev.cur._sierras.map(s=>[s.x|0,s.y|0]) }; })()`);
console.log('B', JSON.stringify(B));
const C = await ev(`(() => { dev.ir('arena-06', 4*16, 32*16-2); dev.p.hp = dev.p.maxHp = 9; dev.p.inv = 99;
  const n0 = dev.cur.grid.flat().filter(c=>c==='Y').length;
  // sube a P1 (fila 30, col 7) y espera
  dev.p.x = 7*16; dev.p.y = 30*16-16; for (let i=0;i<60;i++) dev.step(1/60);
  const n1 = dev.cur.grid.flat().filter(c=>c==='Y').length;
  return { n0, n1, y: dev.p.y|0, sala: dev.cur.key, enem: dev.enemies.map(e=>e.id) }; })()`);
console.log('C', JSON.stringify(C));
console.log('ERRORES', JSON.stringify(errs.slice(0, 5)));
await fetch(base + '/json/close/' + tab.id); ws.close();
