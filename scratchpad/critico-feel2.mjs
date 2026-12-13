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
out.trans = await ev(`(() => { try { const R = dev.rooms; const ks = Object.keys(R); let A = null, B = null;
  for (const a of ks) { const ra = R[a]; if (ra.secreta) continue; for (const b of ks) { const rb = R[b]; if (rb === ra || rb.secreta) continue; if (rb.x === ra.x + ra.nc * 16 && rb.y < ra.y + ra.nr * 16 && rb.y + rb.nr * 16 > ra.y) { A = a; B = b; break; } } if (A) break; }
  if (!A) return { err: 'sin vecinas', muestra: ks.slice(0, 3).map(k => [k, R[k].x, R[k].y, R[k].nc]) };
  dev.ir(A, 40, 40); for (let i = 0; i < 40; i++) dev.step(1/60); const ra = R[A], rb = R[B]; const yMin = Math.max(ra.y, rb.y);
  dev.ir(A, ra.nc * 16 - 140, Math.max(40, yMin - ra.y + 20)); for (let i = 0; i < 40; i++) dev.step(1/60);
  const T = window.__feel.trans; const c0 = T.cambios; let maxAprox = 0, cuadrosAprox = 0, sala0 = dev.cur.key, revela = 0, k0 = 0; dev.keys.right = true;
  for (let i = 0; i < 300; i++) { dev.step(1/60); maxAprox = Math.max(maxAprox, T.aprox); if (T.aprox > .01) cuadrosAprox++; if (dev.cur.key !== sala0 && !k0) { k0 = i; revela = T.revela; } } dev.keys.right = false;
  return { A, B, ahora: dev.cur.key, cambios: T.cambios - c0, maxAprox, cuadrosAprox, ms_oscureciendo: Math.round(cuadrosAprox * 1000 / 60), revelaInicial: revela }; } catch (er) { return { err: String(er) }; } })()`);
// F: hielo (tiles 'I')
out.hielo = await ev(`(() => { try { const R = dev.rooms; let hit = null; for (const k of Object.keys(R)) { const g = R[k].grid; for (let y = 1; y < g.length - 1 && !hit; y++) { const x = g[y].indexOf('I'); if (x > 0 && g[y - 1][x] === '.' && g[y - 1][x + 1] === '.') hit = { k, x, y }; } if (hit) break; }
  if (!hit) return { err: 'sin tile I' }; dev.ir(hit.k, hit.x * 16 - 4, hit.y * 16 - 30); for (let i = 0; i < 30; i++) dev.step(1/60); const F = window.__feel; const h0 = F.hielo || 0; dev.keys.right = true; for (let i = 0; i < 120; i++) dev.step(1/60); dev.keys.right = false; return { sala: hit.k, tile: [hit.x, hit.y], destellos: (F.hielo || 0) - h0, onGround: dev.p.onGround }; } catch (er) { return { err: String(er) }; } })()`);
// B: unión de tipos ambient en 25 s por tema (chispas Forja, vaho Paso, etc.)
out.amb = {};
for (const k of ['forja-00', 'forja-03', 'paso-00', 'paso-02', 'arrozales-03', 'ciudad-02', 'sumergida-02', 'cuevas-02']) {
  out.amb[k] = await ev(`(() => { try { dev.ir(${JSON.stringify(k)}, 60, 60); const u = new Set(); for (let i = 0; i < 1500; i++) { dev.step(1/60); if (i % 30 === 0) { dev.dibujar(); (window.__feel.ambient.tipos || []).forEach(t => u.add(t)); } } return { tema: dev.cur.theme, tipos: [...u].sort((a, b) => a - b) }; } catch (er) { return { err: String(er) }; } })()`);
}
console.log(JSON.stringify(out)); await fetch(base + '/json/close/' + tab.id); process.exit();
