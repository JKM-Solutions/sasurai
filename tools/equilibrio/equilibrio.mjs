// Prueba de equilibrio de los jefes: un jugador automático (bot.js) pelea cada jefe VUELTAS veces sin dibujar.
// Requiere el juego servido en 127.0.0.1:8788 y un Chrome con --remote-debugging-port=9555.
// Uso: VUELTAS=3 node tools/equilibrio/equilibrio.mjs [ids...]   (MUES=1 muestra choques con el cuerpo; QUEDAR=1 deja la pelea armada)
// Salida: una línea por jefe (tiempo, golpes dados, golpes recibidos, de qué) y el detalle en $SALIDA o /tmp/equilibrio.json.
import fs from 'node:fs';
const soloIds = process.argv.slice(2), VUELTAS = +(process.env.VUELTAS || 3);
const tab = (await (await fetch('http://127.0.0.1:9555/json')).json()).find(t => t.type === 'page');
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(); let err = [];
ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') err.push(m.params.exceptionDetails.exception?.description?.slice(0, 300) || m.params.exceptionDetails.text); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const m = await send('Runtime.evaluate', { expression: e, returnByValue: true }); return m.result?.exceptionDetails ? 'EXC ' + m.result.exceptionDetails.exception?.description?.slice(0, 300) : m.result?.result?.value; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const tecla = async (key, code, vk, ms = 50) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: vk }); await sleep(ms); await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk }); };
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://127.0.0.1:8788/index.html' }); await sleep(800); await ev('localStorage.clear()');
await send('Page.navigate', { url: 'http://127.0.0.1:8788/index.html?dev' }); await sleep(3000);
await ev(`document.querySelector('#slots .slot-main').click()`); await sleep(1200);
console.log(await ev(fs.readFileSync(new URL('./bot.js', import.meta.url), 'utf8') + '; typeof __bot'));
let salas = JSON.parse(await ev(`JSON.stringify(Object.values(dev.rooms).map(r => [r.key, (r.objs.find(o => o.t === 'escena' && (o.id.startsWith('jefe-') || o.id === 'capitan')) || {}).id]).filter(q => q[1]))`));
salas.sort((a, b) => (a[1] === 'jefe-maestro') - (b[1] === 'jefe-maestro'));
const out = {};
for (const [sala, esc] of salas) {
  const jid = esc.replace(/^jefe-/, ''); if (soloIds.length && !soloIds.includes(jid)) continue;
  err = [];
  await ev(`(() => { const r = dev.rooms['${sala}']; const z = r.objs.find(o => o.id === '${esc}'); dev.ir('${sala}', Math.max(24, z.x - 40), 40); Object.assign(dev.save.abilities, { dash: true, double: true, kappa: true }); })()`);
  await sleep(400);
  await ev(`(() => { const z = dev.rooms['${sala}'].objs.find(o => o.id === '${esc}'); dev.p.x = Math.max(32, z.x + 20); })()`);
  let ok = false;
  for (let k = 0; k < 50; k++) { await sleep(250); ok = await ev(`!!(dev.jefe && dev.jefe.activo && !dev.escena)`); if (ok) break; await tecla('z', 'KeyZ', 90); }
  if (!ok) { console.log(jid.padEnd(18), 'NO ARRANCÓ', await ev(`dev.jefe ? 'jefe sin activar' : 'sin jefe'`), err.slice(0, 1).join('')); continue; }
  const datos = await ev(`(() => { const e = dev.jefe.e; const d = dev.JEFES['${jid}'].g; return JSON.stringify({ hp: e.max, golpes: d ? d.golpes.map(m => m.n + ':' + (m.prep || .5)) : null, golpes2: d ? (d.golpes2 || []).map(m => m.n + ':' + (m.prep || .5)) : null }); })()`);
  if (process.env.QUEDAR) { console.log(jid, "en pelea"); break; }
  await ev(`dev.p.hp = dev.p.maxHp; JSON.stringify(__bot.empezar())`);
  let r;
  if (process.env.DBG) console.log("  empezar", await ev(`JSON.stringify([dev.p.x, dev.p.y, !!dev.escena, dev.jefe.e.st, dev.jefe.e.x, dev.jefe.e.y, dev.hitstop, dev.respawnT])`));
  for (let k = 0; k < 400; k++) { r = await ev(`JSON.stringify(__bot.correr(600, ${VUELTAS}))`); if (process.env.DBG && k < 3) console.log("  ", await ev(`JSON.stringify([Math.round(dev.p.x), Math.round(dev.p.y), !!dev.escena, dev.jefe.e.st, Math.round(dev.jefe.e.x), Math.round(dev.jefe.e.y), dev.hitstop, dev.respawnT])`)); if (typeof r !== 'string' || r.startsWith('EXC')) { console.log('ERR', r); break; } r = JSON.parse(r); if (r.fin) break; }
  out[jid] = { sala, ...JSON.parse(datos), ...r };
  const R = r.R, v = R.vueltas;
  const por = Object.entries(R.por).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + '×' + n).join(' ');
  if (process.env.MUES) console.log(JSON.stringify(r.R.mues));
  console.log(jid.padEnd(18), r.fin, R.t.toFixed(1), 'hp', String(out[jid].hp).padStart(2), '| vueltas', v.map(q => `${q.t}s ${q.golpes}peg ${q.recibidos}rec${q.subidas ? " " + q.subidas + "sub" : ""}${q.gano ? '' : ' (no ganó)'}`).join(', '), '|', por, err.length ? ' ERR ' + err.slice(0, 2).join(' / ') : '');
  // terminar la pelea para que se abra el portón y siga
  if (!process.env.QUEDAR) await ev(`dev.jefe && dev.jefe.e && (dev.jefe.e.hp = 0, dev.jefe.e.alive = false)`);
  for (let k = 0; k < 40; k++) { await sleep(250); if (await ev(`!dev.jefe && !dev.escena`)) break; await tecla('z', 'KeyZ', 90); }
}
fs.writeFileSync(process.env.SALIDA || '/tmp/equilibrio.json', JSON.stringify(out, null, 1));
ws.close();
