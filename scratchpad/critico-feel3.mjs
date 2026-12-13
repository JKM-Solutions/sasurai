const base = 'http://127.0.0.1:' + (process.env.CDP_PORT || 9555);
const tab = await (await fetch(base + '/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const m = await Promise.race([send('Runtime.evaluate', { expression: e, returnByValue: true }), new Promise(r => setTimeout(() => r({ timeout: 1 }), 90000))]); if (m.timeout) return { timeout: true }; if (m.result?.exceptionDetails) return { err: m.result.exceptionDetails.exception?.description?.slice(0, 300) }; return m.result?.result?.value; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable');
await send('Page.navigate', { url: 'http://127.0.0.1:8788/index.html' }); await sleep(700); await ev('localStorage.clear()');
await send('Page.navigate', { url: 'http://127.0.0.1:8788/index.html?dev' }); for (let i = 0; i < 90 && (await ev('typeof dev')) !== 'object'; i++) await sleep(1000); await sleep(500);
await ev(`document.querySelector('#slots .slot-main').click()`); await sleep(1000);
const out = {};
// E: hallar una sala con vecina a la derecha y cruzarla corriendo
out.trans = await ev(`(() => { try { dev.ir('bosque-00', 40, 40); for (let i = 0; i < 40; i++) dev.step(1/60); const T = window.__feel.trans; const log = []; let sala0 = dev.cur.key; dev.keys.right = true;
  for (let i = 0; i < 2400; i++) { if (i % 90 === 30) { dev.pressed.jump = true; dev.keys.jump = true; } else if (i % 90 === 55) dev.keys.jump = false; dev.step(1/60); log.push([Math.round(dev.p.x), Math.round(dev.p.y), Math.round(dev.p.vx), Math.round(dev.p.vy), +T.aprox.toFixed(2), dev.cur.key, +T.revela.toFixed(2)]); if (log.length > 14) log.shift(); if (dev.cur.key !== sala0) { for (let j = 0; j < 12; j++) { dev.step(1/60); log.push([Math.round(dev.p.x), Math.round(dev.p.y), 0, 0, +T.aprox.toFixed(2), dev.cur.key, +T.revela.toFixed(2)]); } break; } } dev.keys.right = false; return { W: dev.cur.nc * 16, log }; } catch (er) { return { err: String(er) }; } })()`);
console.log(JSON.stringify(out)); await fetch(base + '/json/close/' + tab.id); process.exit();
