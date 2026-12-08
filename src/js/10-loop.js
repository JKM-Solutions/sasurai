/* ---------- Bucle ---------- */
function step(dt) {
  clock += dt;
  p.danoT = Math.max(0, (p.danoT || 0) - dt);
  pasoMascaraRota(dt);   // la máscara se quiebra ya durante el congelado del golpe
  if (hitstop > 0) { hitstop -= dt; return; }
  save.time += dt;
  if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
  if (roomLabel) { roomLabel.t -= dt; if (roomLabel.t <= 0) roomLabel = null; }
  fade = Math.max(0, fade - dt * 3); shake = Math.max(0, shake - dt);
  updateParticles(dt); updateAmb(dt); updateWorld(dt); explorar(dt);   // explorar: revela el mapa (28-map.js)
  if (respawnT > 0) {
    respawnT -= dt;
    if (respawnT <= 0) {
      if (respawnKind === 'shrine') { perderBolsa(); perderKi(); enemigosVuelven(); spawnAtShrine(); sfx('renace'); }   // 43-moneda.js · 08c-ki.js
      else {
        p.x = p.lastSafe.x; p.y = p.lastSafe.y; p.vx = p.vy = 0; p.inv = 0.8; p.dashT = 0;
        const pie = p.y + p.h, lado = [-1, 1].find(s => [8, 20, 36, 52, 64].some(dd => peligroCerca(p.x + p.w / 2 + s * dd, pie, 0)));
        // mantener hacia el foso no vuelve a tirarte: hay que soltar esa dirección
        if (lado) { p.face = -lado; p.esperaSoltar = lado > 0 ? 'right' : 'left'; p.esperaT = .7; for (let k = 0; k < 8 && !isSolid(Math.floor((p.x + p.w / 2 - lado * 10) / TILE), Math.floor((p.y + p.h / 2) / TILE)); k++) p.x -= lado; }
        p.recoilT = .3;   // un instante sin control: soltar la dirección antes de seguir
        snapScarf(); snapCam();
      }
      fade = 1;
    }
    clearPressed(); return;
  }
  const enEscena = !!escena;
  updateEscena(dt);   // 40-escenas.js
  if (enEscena || escena) { pasoEnEscena(dt); clearPressed(); return; }
  pasoDios();   // 65-dios.js
  const kiReal = pasoKi(dt);   // 08c-ki.js: concentrarse deja quieto
  const salaAntes = cur, teclasReales = pasoSubida(dt);   // 08b-subida.js
  let soltar = null;   // después de reaparecer junto a un peligro, la dirección hacia él no cuenta hasta soltarla
  if (p.esperaSoltar) { p.esperaT = (p.esperaT || 0) - dt; if (!keys[p.esperaSoltar] || p.esperaT <= 0) p.esperaSoltar = null; else { soltar = p.esperaSoltar; keys[soltar] = false; } }   // r10 ítem 2: a lo sumo .7 s (con el stick o un dedo apoyado nunca soltabas y no podías moverte)
  updatePlayer(dt);
  if ((p.danoT || 0) > (p._danoAntes || 0)) golpeRecibido();
  p._danoAntes = p.danoT || 0;
  if (soltar) keys[soltar] = true;
  if (teclasReales) { keys.left = teclasReales.left; keys.right = teclasReales.right; }
  if (kiReal) Object.assign(keys, kiReal);
  updateNPCs(dt);
  // el retroceso de un golpe no te cambia de sala (volvías y el enemigo tenía la vida llena): te frena en el borde
  if (p.danoT > 0 && (p.x + p.w / 2 < 0 || p.x + p.w / 2 > W)) { p.x = Math.max(-p.w / 2 + 1, Math.min(W - p.w / 2 - 1, p.x)); p.vx = 0; }
  checkTransition();
  if (cur !== salaAntes) empezarSubida();
  updateScarf();
  updateCam(dt);
  updateEnemies(dt);
  updateJefe(dt);   // 42-jefes.js
  updateMoneda(dt);   // 43-moneda.js
  updateOmamori(dt);   // 45-omamori.js
  combat();
  actualizarKiai(dt);   // 08c-ki.js
  if (respawnT <= 0) hazards();
  if (respawnT <= 0 && state === 'play') interactions();
  clearPressed();
}

let last = performance.now(), acc = 0;
/* Interpolación de render: la simulación va a paso fijo (60 Hz) pero la pantalla puede ir a 75/100/144 Hz.
   Sin esto, en un monitor de 100 Hz el mundo avanza en 3 de cada 5 cuadros y se siente trabado.
   Guardamos el estado antes del último paso y dibujamos en el punto intermedio (alpha = acc / STEP). */
let prevSnap = null;
function snapState() { return { room: cur, px: p.x, py: p.y, cx: cam.x, cy: cam.y, en: enemies.map(e => [e, e.x, e.y]) }; }
function renderInterp(t, alpha) {
  const a = prevSnap;
  if (!a || a.room !== cur || Math.abs(p.x - a.px) > 40 || Math.abs(p.y - a.py) > 40 || respawnT > 0) return render(t);
  const lx = (x0, x1) => x0 + (x1 - x0) * alpha;
  const real = { px: p.x, py: p.y, cx: cam.x, cy: cam.y };
  const dx = lx(a.px, p.x) - p.x, dy = lx(a.py, p.y) - p.y;
  p.x += dx; p.y += dy; cam.x = lx(a.cx, cam.x); cam.y = lx(a.cy, cam.y);
  for (const q of scarf) { q.x += dx; q.y += dy; }
  for (const q of cloth) { q.x += dx; q.y += dy; }
  const en = [];
  for (const [e, x0, y0] of a.en) if (e.alive && Math.abs(e.x - x0) < 40) { en.push([e, e.x, e.y]); e.x = lx(x0, e.x); e.y = lx(y0, e.y); }
  try { render(t); }
  finally {
    p.x = real.px; p.y = real.py; cam.x = real.cx; cam.y = real.cy;
    for (const q of scarf) { q.x -= dx; q.y -= dy; }
    for (const q of cloth) { q.x -= dx; q.y -= dy; }
    for (const [e, x, y] of en) { e.x = x; e.y = y; }
  }
}
/* Calidad escalonada: si el promedio pasa de 20 ms por cuadro durante 2,5 s, baja un escalón y vuelve a medir.
   escalón 1: sin bloom ni distorsión · 2: resolución interna 75 % · 3: resolución interna 55 % */
const RES_SCALE = [1, 0.75, 0.55];
document.addEventListener('visibilitychange', () => { winT0 = 0; winsVistas = 0; });   // volver a la pestaña no cuenta como lentitud
let resLevel = 0;
let winT0 = 0, winN = 0, winsVistas = 0;
function ajusteCalidad(now) {   // mide con el reloj real (el dt del juego viene recortado a 0,1 s)
  if (window.__lite) return;   // modo R36S: resolución fija (el arte horneado depende de ella)
  if (state !== 'play' || window.__cine) { winT0 = 0; return; }   // __cine: grabación cuadro a cuadro (?dev), no es lentitud
  if (!winT0) { winT0 = now; winN = 0; return; }
  winN++;
  if (now - winT0 < 2500) return;
  const media = (now - winT0) / 1000 / winN; winT0 = now; winN = 0;
  if (++winsVistas < 2) return;               // la primera ventana (carga de la sala) no cuenta
  if (media <= 0.02) return;                  // promedio real de la ventana: < 50 fps sostenido
  if (quality) quality = 0;
  else if (resLevel < RES_SCALE.length - 1) { resLevel++; fit(); }
}
/* Contador de fps: agregar ?fps a la dirección */
const fpsBox = /[?&]fps\b/.test(location.search) ? Object.assign(document.createElement('div'), {
  style: 'position:fixed;left:6px;bottom:6px;z-index:99;font:12px monospace;color:#fff;background:#000a;padding:3px 6px;border-radius:4px;pointer-events:none' }) : null;
if (fpsBox) document.body.appendChild(fpsBox);
let fpsN = 0, fpsT0 = 0, fpsPeor = 0;
function medirFps(now, dt) {
  fpsN++; fpsPeor = Math.max(fpsPeor, dt);
  if (now - fpsT0 < 500) return;
  const fps = fpsN * 1000 / (now - fpsT0);
  fpsBox.textContent = `${fps.toFixed(0)} fps · prom ${(perfAvg * 1000).toFixed(1)} ms · peor ${(fpsPeor * 1000).toFixed(0)} ms · ${quality ? 'bloom' : 'sin bloom'} · res ${Math.round(RES_SCALE[resLevel] * 100)}% · ${cv.width}×${cv.height} · sala ${artMs.toFixed(0)} ms${pixelEsc() ? ' · pixel' : ' · liso'}`;
  fpsN = 0; fpsT0 = now; fpsPeor = 0;
}
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  perfAvg += (dt - perfAvg) * .05; perfT += dt;
  ajusteCalidad(now);
  if (fpsBox) medirFps(now, dt);
  try { updateAudio(dt); } catch (e) {}   // 07b-ambiente-musica.js
  // __congelado: tools/jugar avanza el juego a mano (cuadro por cuadro)
  const _p0 = window.__prof ? performance.now() : 0; let _ns = 0;
  if (state === 'play' && !window.__congelado) { acc += dt; while (acc >= STEP && state === 'play') { prevSnap = window.__lite ? null : snapState(); step(STEP); acc -= STEP; _ns++; } }
  else { acc = 0; prevSnap = null; clock += dt; if (cur) { updateAmb(dt); updateWorld(dt); updateScarf(); updateCam(dt); } }
  if (pixCola.length) pixTick(4);
  const _p1 = window.__prof ? performance.now() : 0;
  try { if (state === 'play' && prevSnap) renderInterp(now / 1000, Math.min(1, acc / STEP)); else render(now / 1000); }
  catch (e) { if (!frame._err) { frame._err = 1; console.error('render', e); } }   // una excepción de dibujo no debe matar el bucle
  if (window.__prof) { const q = window.__profAcc || (window.__profAcc = { n: 0, steps: 0, ms1: 0, ms2: 0 }); q.n++; q.steps += _ns; q.ms1 += _p1 - _p0; q.ms2 += performance.now() - _p1; if (q.n >= 120) { console.log('perfil: pasos/cuadro=' + (q.steps / q.n).toFixed(2) + '  lógica(+snap)=' + (q.ms1 / q.n).toFixed(1) + ' ms  dibujo=' + (q.ms2 / q.n).toFixed(1) + ' ms'); window.__profAcc = null; } }
  requestAnimationFrame(frame);
}

// golpe recibido (hurtPlayer sube p.danoT): salpicadura de tinta desde el PJ y la máscara perdida que estalla en el HUD
let mascaraRota = [];
function golpeRecibido() {
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  for (let i = 0; i < 18; i++) { const a = Math.random() * TAU, v = 60 + Math.random() * 160; particles.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: .5 + Math.random() * .3, max: .8, c: i % 4 ? '#08060c' : C.washi, s: 1 + Math.random() * 1.2, g: 260, a: 1 }); }
  // cinco trozos que salen hacia afuera a 40-70 px/s y caen con gravedad
  mascaraRota.push({ i: p.hp, t: .8, trozos: Array.from({ length: 5 }, (_, k) => { const a = -Math.PI / 2 + (k - 2) * .75 + (Math.random() - .5) * .4, v = 40 + Math.random() * 30; return { x: 0, y: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() - .5, s: 2 + Math.random() * 2.5 }; }) });
}
function pasoMascaraRota(dt) {
  for (const q of mascaraRota) { q.t -= dt; for (const f of q.trozos) { f.vy += 260 * dt; f.x += f.vx * dt; f.y += f.vy * dt; } }
  mascaraRota = mascaraRota.filter(q => q.t > 0); }
// morir suena (die vive en 08-player.js; acá se envuelve para no tocarlo)
{
  const dieOriginal = die;
  die = function () { sfx('muerte'); return dieOriginal(); };
}
