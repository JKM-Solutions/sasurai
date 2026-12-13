#!/usr/bin/env node
// Medición feel A-F r3. Uso: CDP_PORT=9777 node scratchpad/critico-feel.mjs  → JSON por tema/zona
import fs from 'fs';
const base = 'http://127.0.0.1:' + (process.env.CDP_PORT || 9555);
const tab = await (await fetch(base + '/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const m = await Promise.race([send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }), new Promise(r => setTimeout(() => r({ timeout: 1 }), 60000))]); if (m.timeout) return { timeout: true }; if (m.result?.exceptionDetails) return { err: m.result.exceptionDetails.exception?.description?.slice(0, 300) }; return m.result?.result?.value; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable');
await send('Page.navigate', { url: 'http://127.0.0.1:8788/index.html' }); await sleep(700);
await ev('localStorage.clear()');
await send('Page.navigate', { url: 'http://127.0.0.1:8788/index.html?dev' }); for (let i = 0; i < 90 && (await ev('typeof dev')) !== 'object'; i++) await sleep(1000); await sleep(500);
await ev(`document.querySelector('#slots .slot-main').click()`); await sleep(1000);
const salas = JSON.parse(process.argv[2] || '[]');
const out = { zonas: [] };
// A+B por sala representativa
for (const k of salas) {
  const r = await ev(`(() => { const k = ${JSON.stringify(k)}; try { dev.ir(k, 40, 40); for (let i = 0; i < 400; i++) dev.step(1/60); dev.dibujar(); dev.dibujar();
    const F = window.__feel; const R = dev.cur;
    return { k, zona: R.zone, tema: R.theme, capas: F.capas.dibujadas.slice(), amb: F.ambient.tipos.slice(), vivas: F.ambient.vivas, ambTema: F.ambient.tema }; } catch (e) { return { k, err: String(e) }; } })()`);
  out.zonas.push(r);
}
// C: tajo real contra un enemigo (frame a frame)
out.hit = await ev(`(() => { try { dev.ir('arrozales-03', 40, 40); for (let i = 0; i < 30; i++) dev.step(1/60);
  const e = dev.enemies.find(q => q.alive && q.w < 40); if (!e) return { err: 'sin enemigo' }; const p = dev.p; e.hp = 99; e.x = p.x + 14; e.y = p.y + p.h - e.h; p.face = 1; e.vx = 0;
  const n0 = window.__feel.hit.n; const hp0 = e.hp; dev.pressed.attack = true; dev.keys.attack = true; let tr = [], hsMax = 0, kickMax = 0, hurtMax = 0, conectoEn = -1;
  for (let i = 0; i < 40; i++) { dev.step(1/60); dev.pressed.attack = false; if (i > 2) dev.keys.attack = false; hsMax = Math.max(hsMax, dev.hitstop); const kk = window._camKick; if (kk) kickMax = Math.max(kickMax, Math.abs(kk.x || 0) + Math.abs(kk.y || 0)); hurtMax = Math.max(hurtMax, e.hurt || 0); if (conectoEn < 0 && window.__feel.hit.n > n0) conectoEn = i; }
  dev.keys.attack = false; const f = window.__feel; return { id: e.id || e.kind, golpes: f.hit.n - n0, dano: hp0 - e.hp, conectoEn, ult: f.hit.ultimo, hitstop_ms: Math.round(hsMax * 1000), kickMax_px: +kickMax.toFixed(2), hurtMax }; } catch (er) { return { err: String(er) }; } })()`);
out.sub = await ev(`(() => { try { const n0 = window.__feel.sub.n; dev.sfx('hit'); return { ctx: dev.audio().ctx, n: window.__feel.sub.n - n0, ult: window.__feel.sub.ultimo }; } catch (er) { return { err: String(er) }; } })()`);
// D: idle 10 s
out.idle = await ev(`(() => { try { dev.ir('bosque-01', 40, 40); for (let i = 0; i < 60; i++) dev.step(1/60); for (const a in dev.keys) dev.keys[a] = false;
  let bobs = [], par = 0, ant = false, quieto = 0; for (let i = 0; i < 600; i++) { dev.step(1/60); dev.dibujar(); const I = window.__feel.idle; if (I) { bobs.push(I.bob); if (I.parpadeo && !ant) par++; ant = I.parpadeo; if (I.quieto) quieto++; } }
  return { bobMin: Math.min(...bobs), bobMax: Math.max(...bobs), parpadeos10s: par, quietoCuadros: quieto }; } catch (er) { return { err: String(er) }; } })()`);
// E: transición
out.trans = await ev(`(() => { try { dev.ir('bosque-01', 40, 40); for (let i = 0; i < 30; i++) dev.step(1/60); const T = window.__feel.trans; const c0 = T.cambios; let maxAprox = 0, sala0 = dev.cur.key, fadeMax = 0, cuadrosAprox = 0; dev.keys.right = true;
  for (let i = 0; i < 2000 && dev.cur.key === sala0; i++) { dev.step(1/60); maxAprox = Math.max(maxAprox, T.aprox); if (T.aprox > .01) cuadrosAprox++; } dev.keys.right = false;
  return { desde: sala0, hasta: dev.cur.key, cambios: T.cambios - c0, maxAprox, cuadrosAprox, revelaInicial: T.revela }; } catch (er) { return { err: String(er) }; } })()`);
// F: micro-feel
out.micro = await ev(`(() => { try { dev.ir('bosque-01', 40, 40); for (let i = 0; i < 40; i++) dev.step(1/60); const F = window.__feel; const p0 = F.polvo || 0; dev.keys.right = true; let squashMax = 0, squashMin = 0, run = 0;
  for (let i = 0; i < 240; i++) { if (i % 60 === 20) { dev.pressed.jump = true; dev.keys.jump = true; } else if (i % 60 === 40) dev.keys.jump = false; dev.step(1/60); if (dev.p.onGround && Math.abs(dev.p.vx) > 70) run++; squashMax = Math.max(squashMax, dev.p.squash || 0); squashMin = Math.min(squashMin, dev.p.squash || 0); }
  dev.keys.right = false; dev.keys.jump = false; return { polvoEmitidos: (F.polvo || 0) - p0, cuadrosCorriendo: run, cuadrosPorPolvo: run / Math.max(1, (F.polvo || 0) - p0), squashMax, squashMin, hielo: F.hielo || 0 }; } catch (er) { return { err: String(er) }; } })()`);
console.log(JSON.stringify(out));
await fetch(base + '/json/close/' + tab.id); process.exit();
