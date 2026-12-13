#!/usr/bin/env node
// Sonda de jefes r2: bot reactivo simple por jefe. Uso: node scratchpad/critico-jefes.mjs sala1 sala2 ...
const SALAS = process.argv.slice(2);
const base = 'http://127.0.0.1:' + (process.env.CDP_PORT || 9555);
const tab = await (await fetch(base + '/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const m = await Promise.race([send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }), new Promise(r => setTimeout(() => r({ timeout: 1 }), 60000))]); if (m.timeout) return { timeout: true }; if (m.result?.exceptionDetails) return { err: m.result.exceptionDetails.exception?.description?.slice(0, 200) }; return m.result?.result?.value; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable');
await send('Page.navigate', { url: 'http://127.0.0.1:8788/index.html' }); await sleep(700);
await ev('localStorage.clear()');
await send('Page.navigate', { url: 'http://127.0.0.1:8788/index.html?dev' }); for (let i = 0; i < 60 && (await ev('typeof dev')) !== 'object'; i++) await sleep(1000); await sleep(500);
await ev(`document.querySelector('#slots .slot-main').click()`); await sleep(800);
await ev('window.__congelado = true');
const res = [];
for (const k of SALAS) {
  await send('Page.navigate', { url: 'http://127.0.0.1:8788/index.html?dev' }); for (let i = 0; i < 60 && (await ev('typeof dev')) !== 'object'; i++) await sleep(1000); await sleep(500);
  await ev(`document.querySelector('#slots .slot-main').click()`); await sleep(800); await ev('window.__congelado = true');
  const r = await ev(`(() => { const K = dev.keys, P = dev.pressed; const R = dev.rooms[${JSON.stringify(k)}]; const esc = (R.objs||[]).find(o => o.t === 'escena');
    if (!esc) return { k: ${JSON.stringify(k)}, error: 'sin escena' };
    dev.ir(${JSON.stringify(k)}, esc.x + (esc.w||32)/2, esc.y + (esc.h||32) - 8); dev.p.hp = dev.p.maxHp = Math.max(dev.p.maxHp, 5);
    for (let i = 0; i < 30; i++) dev.step(1/60);
    let tEsc = 0; for (let i = 0; i < 900 && !(dev.jefe && dev.jefe.e); i++) { K.attack = i % 2 === 0; K.right = i % 3 === 0; dev.step(1/60); tEsc++; }
    for (const a in K) K[a] = false;
    if (!dev.jefe || !dev.jefe.e) return { k: ${JSON.stringify(k)}, id: esc.id, error: 'jefe no aparece tras ' + tEsc + ' cuadros', st: dev.state };
    const J = dev.jefe, hp0 = J.e.hp, id = J.id; const tr = []; let golpesRecibidos = 0, hpP = dev.p.hp, muertes0 = dev.save.deaths, t = 0, minHp = hpP, ganado = false;
    for (t = 0; t < 5400; t++) { // 90 s
      const e = J.e, p = dev.p; if (!e.alive || e.hp <= 0) { ganado = true; break; }
      const dx = (e.x + e.w/2) - (p.x + p.w/2), dy = (e.y + e.h/2) - (p.y + p.h/2);
      K.left = dx < -20; K.right = dx > 20; { const ata = Math.abs(dx) < 60 && Math.abs(dy) < 60; K.attack = ata; if (ata && t % 14 === 0) P.attack = true; }
      if (t % 45 === 0) { P.jump = true; K.jump = true; } else K.jump = t % 45 < 14;
      if (t % 90 === 40) { P.dash = true; K.dash = true; } else K.dash = false;
      dev.step(1/60);
      if (dev.p.hp < hpP) { golpesRecibidos += hpP - dev.p.hp; } hpP = dev.p.hp; minHp = Math.min(minHp, hpP);
      if (dev.save.deaths > muertes0) break;
      if (t % 300 === 0) tr.push(Math.round(e.hp));
    }
    for (const a in K) K[a] = false;
    return { k: ${JSON.stringify(k)}, id, hp0, hpFin: Math.round(dev.jefe.e.hp), ganado, segundos: Math.round(t/60), danioRecibido: golpesRecibidos, murio: dev.save.deaths > muertes0, escenaCuadros: tEsc, curva: tr.join(','), fase: dev.jefe.e.fase||dev.jefe.e.phase, recompensa: JSON.stringify(dev.save.omamori||dev.save.omas||'').slice(0,80) }; })()`);
  res.push(r); console.error(JSON.stringify(r));
}
console.log(JSON.stringify(res));
await fetch(base + '/json/close/' + tab.id); ws.close();
