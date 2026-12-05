// Graba tomas del juego cuadro a cuadro (30 fps) desde el Chrome sin pantalla del 9555.
//   node grabar.mjs tomas.mjs [nombre…]   → frames/<toma>/f_00000.jpg
import fs from 'fs';
const [archivo, ...solo] = process.argv.slice(2);
const { TOMAS } = await import(new URL(archivo, 'file://' + process.cwd() + '/').href);
const OUT = new URL('./frames', import.meta.url).pathname;   // cuadros: tools/trailer/frames (no se versionan)
const base = 'http://127.0.0.1:9555';
const lista = await (await fetch(base + '/json')).json();
let tab = lista.find(t => t.url.includes('8788') && t.title === 'trailer') || (await (await fetch(base + '/json/new?about:blank', { method: 'PUT' })).json());
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(), errores = [];
ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description?.slice(0, 300)); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const m = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true });
  if (m.result?.exceptionDetails) throw new Error(m.result.exceptionDetails.exception?.description || JSON.stringify(m.result.exceptionDetails)); return m.result?.result?.value; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable');

const POLITICA = fs.readFileSync(new URL('./politica.js', import.meta.url), 'utf8');

async function partida() {
  await send('Page.navigate', { url: 'http://127.0.0.1:8788/index.html' }); await sleep(700);
  await ev(`localStorage.clear()`);
  await send('Page.navigate', { url: 'http://127.0.0.1:8788/index.html?dev' }); await sleep(2500);
  await ev(`document.title = 'trailer'`);
  await ev(`document.querySelector('#slots .slot-main').click()`); await sleep(800);
  await ev(`window.__congelado = true; window.__cine = true; dev.resize(1920, 1080);
    for (const h of ['double','dash','kaginawa','yamori','tengu','kappa','sombra','farol']) dev.save.abilities[h] = true;
    for (let i = 0; i < 30; i++) dev.step(1 / 60); 1`);
  await ev(POLITICA);
}

for (const T of TOMAS) {
  if (solo.length && !solo.includes(T.n)) continue;
  if (T.nueva !== false) await partida();
  const dir = `${OUT}/${T.n}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  await ev(`(() => { dev.dios.inv = ${T.inv !== false}; dev.irASala(${JSON.stringify(T.sala)}${T.tx != null ? `, { tx: ${T.tx}, ty: ${T.ty} }` : ''});
    dev.sinBanner(); dev.roomLabel = ${T.cartel ? 'dev.roomLabel' : 'null'}; dev.fade = 0;
    ${T.prep || ''}
    for (let i = 0; i < ${T.antes ?? 20}; i++) { __pol.soltar(); dev.step(1 / 60); }
    window.__f = 0; window.__POL = ${T.pol || '() => ({})'}; return 1; })()`);
  const t0 = Date.now();
  for (let f = 0; f < T.f; f++) {
    const url = await ev(`(() => { for (let s = 0; s < 2; s++) { __pol.aplicar(__POL(__f, s)); dev.step(1 / 60); __pol.tras(); } __f++; dev.dibujar(); return dev.cv.toDataURL('image/jpeg', .93); })()`);
    fs.writeFileSync(`${dir}/f_${String(f).padStart(5, '0')}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
  }
  const st = await ev(`JSON.stringify({ sala: dev.cur.key, hp: dev.p.hp, jefe: dev.jefe && dev.jefe.e && [dev.jefe.e.st, dev.jefe.e.hp], vivos: dev.enemies.filter(e => e.alive).length })`);
  console.log(`${T.n}: ${T.f} cuadros en ${((Date.now() - t0) / 1000).toFixed(1)} s · ${st}`);
  if (errores.length) { console.log('ERRORES:\n' + errores.join('\n')); errores.length = 0; }
}
process.exit(0);
