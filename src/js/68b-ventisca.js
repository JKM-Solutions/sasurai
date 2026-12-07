/* Ventisca (propiedad de sala «ventisca» 0..1): la nieve cierra la vista a un círculo alrededor del Sasurai.
   Las decisiones del Paso la atenúan (mundo('ventiscaMult')). Con el amuleto koori se ve algo más lejos.
   Suena: el viento fuerte del tema nieve se hace más grande con ella (en salas sin `viento` lo mueve este módulo). */
const _drawLightingV = drawLighting;
const _ventisca = () => cur && cur.ventisca ? Math.min(1, Number(cur.ventisca) * mundo('ventiscaMult', 1)) : 0;
drawLighting = function (t, sx, sy) {
  _drawLightingV(t, sx, sy);
  const v = _ventisca();
  if (v <= 0 || typeof REDUCED !== 'undefined' && REDUCED && v < .5) return;
  const cw = ctx.canvas.width, ch = ctx.canvas.height;
  const dir = Math.sign(Number(cur.viento) || 1) || 1;
  const px = (p.x + 5 - cam.x) * S + sx, py = (p.y + 7 - cam.y) * S + sy;
  const koori = typeof om === 'function' && om('koori') ? 22 : 0;
  const r = (150 - 90 * v + koori) * S;   // 5-6 tiles a v=.8; nunca menos de ~3,5 tiles
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  const rafaga = .75 + .25 * Math.sin(t * 1.1 + (cur.x || 0) * .001);
  const gr = ctx.createRadialGradient(px, py, r * .3, px, py, r * 1.5);
  gr.addColorStop(0, 'rgba(205,220,235,0)');
  gr.addColorStop(.5, `rgba(205,220,235,${.5 * v * rafaga})`);
  gr.addColorStop(1, `rgba(220,232,244,${.92 * v})`);
  ctx.fillStyle = gr; ctx.fillRect(0, 0, cw, ch);
  // rachas horizontales: van hacia donde empuja el viento y se aceleran con la ráfaga
  ctx.strokeStyle = `rgba(244,248,255,${.4 * v})`; ctx.lineWidth = Math.max(1, S * .8);
  ctx.beginPath();
  for (let i = 0; i < 34; i++) {
    const k = i * 97.13, y = (k * 53) % ch, u = ((k * 31 + t * dir * (320 + i * 16) * rafaga) % (cw + 140) + cw + 140) % (cw + 140) - 70;
    ctx.moveTo(u, y); ctx.lineTo(u + dir * 28 * S * (.6 + v), y + 2 * S);
  }
  ctx.stroke();
};
// sonido: el viento fuerte crece con la ventisca aunque la sala no tenga `viento`
const _updatePlayerV = updatePlayer;
updatePlayer = function (dt) {
  _updatePlayerV(dt);
  const v = _ventisca();
  if (v > 0 && !Number(cur.viento) && typeof ambSon !== 'undefined' && actx && ambSon.camas) {
    const rafaga = .3 + .7 * Math.max(0, Math.sin(clock * .7 + (cur.x || 0) * .001));
    for (const c of ambSon.camas) if (c.nombre === 'vientoFuerte') c.g.gain.setTargetAtTime(CAMAS.vientoFuerte[3] * (.7 + 2.2 * v * rafaga), actx.currentTime, .15);
  }
};
