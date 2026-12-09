/* ---------- Accesorios visuales del ronin según omamori equipados ----------
   Se pintan sobre el jugador (en coordenadas del mundo) después de drawPlayer. Es un detalle: el
   jugador «ve» lo que lleva colgado. */

const _drawPlayerAcc = drawPlayer;
drawPlayer = function (g, t) {
  _drawPlayerAcc(g, t);
  if (respawnT > 0 && respawnKind === 'shrine') return;
  if (!save.equipados || !save.equipados.length) return;
  g.save();
  g.translate(p.x + p.w / 2, p.y + p.h);
  g.scale(p.face, 1);
  const eq = save.equipados;
  // hachimaki (kiai): diadema roja en la frente con nudo que flamea
  if (eq.includes('kiai')) {
    g.fillStyle = '#c8382a'; g.fillRect(-2.6, -15.2, 5.4, 1.1);
    g.fillStyle = '#8a1a14'; g.fillRect(-2.6, -14.8, 5.4, .3);
    const fl = Math.sin(t * 6) * .4;
    g.beginPath(); g.moveTo(-2.4, -15); g.lineTo(-4.2 + fl, -13.6); g.lineTo(-3.2, -13.1); g.closePath(); g.fill();
  }
  // moneda (oro): colgando del cuello
  if (eq.includes('oro')) {
    g.strokeStyle = '#8a7030'; g.lineWidth = .4;
    g.beginPath(); g.moveTo(0, -11.8); g.lineTo(0, -10.2); g.stroke();
    g.fillStyle = '#f0c850'; g.beginPath(); g.arc(0, -9.8, 1.2, 0, TAU); g.fill();
    g.fillStyle = '#20150c'; g.fillRect(-.3, -10.1, .6, .6);
  }
  // campana (cascabel): sobre el hombro izquierdo
  if (eq.includes('campana')) {
    const sw = Math.sin(t * 3) * .4;
    g.strokeStyle = '#8a6a3a'; g.lineWidth = .35;
    g.beginPath(); g.moveTo(-1.8, -11); g.lineTo(-2.4 + sw, -9.4); g.stroke();
    g.fillStyle = '#d8b04a'; g.beginPath(); g.arc(-2.4 + sw, -8.8, 1.1, 0, TAU); g.fill();
    g.fillStyle = '#5a3a1a'; g.fillRect(-2.6 + sw, -8.5, .4, .6);
  }
  // pluma (tengu): detrás del kasa
  if (eq.includes('pluma')) {
    g.save(); g.translate(-3, -14); g.rotate(-.6 + Math.sin(t) * .1);
    g.fillStyle = '#c8a070'; g.beginPath(); g.ellipse(0, -2, .6, 3.2, 0, 0, TAU); g.fill();
    g.strokeStyle = '#8a6a40'; g.lineWidth = .3; g.beginPath(); g.moveTo(0, 1); g.lineTo(0, -5); g.stroke();
    g.restore();
  }
  // estrella (astro caído): brillando sobre el kasa
  if (eq.includes('estrella')) {
    const br = .6 + Math.sin(t * 4) * .2;
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = `rgba(200,220,255,${br})`;
    for (let k = 0; k < 4; k++) { const a = k * TAU / 4; g.beginPath(); g.moveTo(0, -17); g.lineTo(Math.cos(a) * 1.4, -17 + Math.sin(a) * 1.4); g.lineTo(Math.cos(a + .3) * .8, -17 + Math.sin(a + .3) * .8); g.closePath(); g.fill(); }
    g.globalCompositeOperation = 'source-over';
  }
  // onigiri (madre): bollo blanco colgando del obi
  if (eq.includes('onigiri')) {
    g.fillStyle = '#efe6d2'; g.beginPath(); g.moveTo(3.5, -6.6); g.lineTo(4.5, -4.6); g.lineTo(2.5, -4.6); g.closePath(); g.fill();
    g.fillStyle = '#1a1410'; g.fillRect(2.8, -5.4, 1.4, .3);
  }
  // raiz (raíz vieja): tira marrón retorcida colgando atrás
  if (eq.includes('raiz')) {
    g.strokeStyle = '#4a2a14'; g.lineWidth = .6; g.beginPath();
    g.moveTo(-3.4, -5); g.quadraticCurveTo(-4.4 + Math.sin(t * 2) * .4, -3, -3.6, -1);
    g.stroke();
  }
  // lotus: flor rosa flotando a la izquierda
  if (eq.includes('lotus')) {
    const fx = -5 + Math.sin(t * 1.8) * 1.2, fy = -11 + Math.cos(t * 1.4) * .8;
    g.fillStyle = '#e8a0c8'; g.beginPath(); g.arc(fx, fy, 1.1, 0, TAU); g.fill();
    g.fillStyle = '#c86098'; g.beginPath(); g.arc(fx, fy, .5, 0, TAU); g.fill();
  }
  // sombra-plus: aureola oscura muy sutil detrás
  if (eq.includes('sombra-plus')) {
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = 'rgba(30,20,40,.4)'; g.beginPath(); g.arc(0, -8, 5, 0, TAU); g.fill();
    g.globalCompositeOperation = 'source-over';
  }
  // panteon-ganador: corona dorada alrededor del kasa
  if (eq.includes('panteon-ganador')) {
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = `rgba(255,208,74,${.6 + Math.sin(t * 3) * .2})`; g.lineWidth = .6;
    g.beginPath(); g.arc(0, -15.4, 6, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
    for (let k = 0; k < 5; k++) { const a = -Math.PI + (k + 1) / 6 * Math.PI; g.fillStyle = `rgba(255,220,100,${.7 + Math.sin(t * 4 + k) * .2})`; g.beginPath(); g.arc(Math.cos(a) * 6, -15.4 + Math.sin(a) * 6, .4, 0, TAU); g.fill(); }
    g.globalCompositeOperation = 'source-over';
  }
  g.restore();
};
