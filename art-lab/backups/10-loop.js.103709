/* ---------- Bucle ---------- */
function step(dt) {
  clock += dt;
  if (hitstop > 0) { hitstop -= dt; return; }
  save.time += dt;
  if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
  if (roomLabel) { roomLabel.t -= dt; if (roomLabel.t <= 0) roomLabel = null; }
  fade = Math.max(0, fade - dt * 3); shake = Math.max(0, shake - dt);
  updateParticles(dt); updateAmb(dt); updateWorld(dt);
  if (respawnT > 0) {
    respawnT -= dt;
    if (respawnT <= 0) {
      if (respawnKind === 'shrine') spawnAtShrine();
      else { p.x = p.lastSafe.x; p.y = p.lastSafe.y; p.vx = p.vy = 0; p.inv = 0.8; p.dashT = 0; p.knockT = 0; snapScarf(); snapCam(); }
      fade = 1;
    }
    clearPressed(); return;
  }
  updatePlayer(dt);
  checkTransition();
  updateScarf();
  updateCam(dt);
  updateEnemies(dt);
  combat();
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
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  perfAvg += (dt - perfAvg) * .05; perfT += dt;
  if (quality && perfT > 5 && perfAvg > 0.03) quality = 0;   // equipos lentos: sin bloom ni distorsión
  if (state === 'play') { acc += dt; while (acc >= STEP && state === 'play') { prevSnap = snapState(); step(STEP); acc -= STEP; } }
  else { acc = 0; prevSnap = null; clock += dt; if (cur) { updateAmb(dt); updateWorld(dt); updateScarf(); updateCam(dt); } }
  if (state === 'play' && prevSnap) renderInterp(now / 1000, Math.min(1, acc / STEP)); else render(now / 1000);
  requestAnimationFrame(frame);
}
