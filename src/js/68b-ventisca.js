/* Ventisca (propiedad de sala «ventisca» 0..1): la nieve cierra la vista a un círculo alrededor del Sasurai.
   Las decisiones del Paso la atenúan (mundo('ventiscaMult')). Con el amuleto koori se ve algo más lejos. */
const _drawLightingV = drawLighting;
drawLighting = function (t, sx, sy) {
  _drawLightingV(t, sx, sy);
  const v = cur && cur.ventisca ? Math.min(1, Number(cur.ventisca) * mundo('ventiscaMult', 1)) : 0;
  if (v <= 0 || typeof REDUCED !== 'undefined' && REDUCED && v < .5) return;
  const cw = ctx.canvas.width, ch = ctx.canvas.height;
  const px = (p.x + 5 - cam.x) * S + sx, py = (p.y + 7 - cam.y) * S + sy;
  const r = (150 - 85 * v + (typeof om === 'function' && om('koori') ? 25 : 0)) * S;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  const gr = ctx.createRadialGradient(px, py, r * .25, px, py, r * 1.6);
  const pulso = .92 + .08 * Math.sin(t * 1.3);
  gr.addColorStop(0, 'rgba(205,220,235,0)');
  gr.addColorStop(.45, `rgba(205,220,235,${.45 * v * pulso})`);
  gr.addColorStop(1, `rgba(215,228,240,${.82 * v})`);
  ctx.fillStyle = gr; ctx.fillRect(0, 0, cw, ch);
  // rachas horizontales de nieve
  ctx.strokeStyle = `rgba(240,246,255,${.35 * v})`; ctx.lineWidth = Math.max(1, S * .7);
  ctx.beginPath();
  for (let i = 0; i < 26; i++) {
    const k = i * 97.13, y = ((k * 53) % ch), x = (((k * 31 + t * (380 + i * 14)) % (cw + 120)) - 60);
    ctx.moveTo(x, y); ctx.lineTo(x + 26 * S * (.6 + v), y + 2 * S);
  }
  ctx.stroke();
};
