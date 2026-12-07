/* ---------- Avalancha (propiedad de sala «avalancha» = segundos entre olas) ----------
   Ciclo: calma → AVISO (2,2 s: retumbo, la nieve cae del techo y la cámara tiembla) → OLA (1,7 s, de la derecha a la izquierda a ras de piso,
   sube hasta ~26 px) → calma. Se esquiva subiéndose a una roca más alta que la ola (o saltando), o saliendo de la sala. Una ola sólo lastima una vez. */
const AV = { sala: null, t: 0, fase: 'calma', frente: 0, golpeo: false };
const AV_AVISO = 2.2, AV_OLA = 1.7, AV_ALTO = 26;
function _avPiso() { return cur.h - 2 * TILE; }
const _updatePlayerAv = updatePlayer;
updatePlayer = function (dt) {
  _updatePlayerAv(dt);
  const per = cur && cur.avalancha ? Number(cur.avalancha) : 0;
  if (AV.sala !== (cur && cur.key)) { AV.sala = cur && cur.key; AV.t = per ? 3 : 0; /* la primera ola avisa a los ~3 s de entrar */ AV.fase = 'calma'; AV.golpeo = false; }
  if (!per || escena || state !== 'play') return;
  AV.t -= dt;
  if (AV.fase === 'calma' && AV.t <= 0) { AV.fase = 'aviso'; AV.t = AV_AVISO; sfx('avalancha:aviso'); }
  else if (AV.fase === 'aviso') {
    shake = Math.max(shake, .06 + .12 * (1 - AV.t / AV_AVISO));
    if (Math.random() < .8) particles.push({ x: cam.x + Math.random() * VW, y: cam.y - 4, vx: (Math.random() - .5) * 10, vy: 60 + Math.random() * 60, life: 1.1, max: 1.1, c: '#f4f8ff', s: 1.1, g: 0, a: 1 });
    if (AV.t <= 0) { AV.fase = 'ola'; AV.t = AV_OLA; AV.frente = cur.w + 40; AV.golpeo = false; sfx('avalancha:ola'); }
  } else if (AV.fase === 'ola') {
    AV.frente -= (cur.w + 200) / AV_OLA * dt; shake = Math.max(shake, .22);
    for (let i = 0; i < 3; i++) particles.push({ x: AV.frente + Math.random() * 40, y: _avPiso() - Math.random() * 40, vx: -80 - Math.random() * 120, vy: -20 - Math.random() * 40, life: .6, max: .6, c: '#ffffff', s: 1.4, g: 0, a: 1 });
    const pies = p.y + p.h;
    if (!AV.golpeo && p.inv <= 0 && pies > _avPiso() - AV_ALTO && p.x + p.w > AV.frente && p.x < AV.frente + 70) { AV.golpeo = true; hurtPlayer(AV.frente + 90); }
    if (AV.t <= 0 || AV.frente < -120) { AV.fase = 'calma'; AV.t = per; }
  }
};
const _drawLightingAv = drawLighting;
drawLighting = function (t, sx, sy) {
  _drawLightingAv(t, sx, sy);
  if (!cur || !cur.avalancha || AV.fase !== 'ola') return;
  const x0 = (AV.frente - cam.x) * S + sx, y1 = (_avPiso() - cam.y) * S + sy, alto = 70 * S, ancho = 110 * S;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over';
  const gr = ctx.createLinearGradient(x0, 0, x0 + ancho, 0);
  gr.addColorStop(0, 'rgba(250,252,255,.95)'); gr.addColorStop(.35, 'rgba(235,244,255,.85)'); gr.addColorStop(1, 'rgba(235,244,255,0)');
  ctx.fillStyle = gr; ctx.fillRect(x0, y1 - alto, ancho, alto + 2 * TILE * S);
  ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.moveTo(x0, y1 - alto * .7);
  for (let k = 0; k <= 8; k++) ctx.lineTo(x0 + (k % 2 ? -10 : 4) * S, y1 - alto * (.7 - k * .09));
  ctx.lineTo(x0, y1 + 20 * S); ctx.fill();
};
