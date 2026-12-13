/* ---------- Aldea sumergida legible: ambient ligero + halo mayor ----------
   Las 14 salas de la Aldea sumergida están marcadas «oscuro» (casi negro sin el Farol de alma) y en las capturas no se
   leía nada. Acá se envuelve drawLighting: en esa zona la oscuridad baja a una penumbra azul-verdosa (sigue oscura, el
   agua profunda se siente) y se suma un halo cian grande y suave alrededor del Sasurai, con pulso lento de marea.
   Sin Farol el halo es algo menor que con él. No toca 25-light.js ni 22-terrain.js; el resto de luces (santuarios,
   faroles, enemigos con luz) siguen saliendo del drawLighting original. */
const LUZ_SUM = { ambientCiego: .66, ambientFarol: .5, radio: 118, radioFarol: 150 };
{
  const _drawLightingSum = drawLighting;
  drawLighting = function (t, sx, sy) {
    if (!cur || cur.theme !== 'sumergida' || !cur.oscuro) return _drawLightingSum.apply(this, arguments);
    const farol = !!(save && save.abilities && save.abilities.farol), T = TH.sumergida, oscuroOrig = cur.oscuro, darkOrig = T.dark;
    // el original, pero como sala «normal» con ambient propio (ni el .94 sin Farol ni el .62 con él)
    cur.oscuro = false; T.dark = farol ? LUZ_SUM.ambientFarol : LUZ_SUM.ambientCiego;
    try { _drawLightingSum.apply(this, arguments); } finally { cur.oscuro = oscuroOrig; T.dark = darkOrig; }
    // halo cian aditivo: la luz del Sasurai se abre en el agua
    const marea = 1 + .05 * Math.sin(t * 1.4), r = (farol ? LUZ_SUM.radioFarol : LUZ_SUM.radio) * marea * S;
    const px = (p.x + 5 - cam.x) * S + sx, py = (p.y + 7 - cam.y) * S + sy;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createRadialGradient(px, py, 0, px, py, r);
    gr.addColorStop(0, 'rgba(70,170,200,.20)'); gr.addColorStop(.45, 'rgba(40,120,160,.10)'); gr.addColorStop(1, 'rgba(20,80,130,0)');
    ctx.fillStyle = gr; ctx.fillRect(px - r, py - r, r * 2, r * 2);
    ctx.restore();
  };
}
