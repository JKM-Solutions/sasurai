/* ---------- Efectos extra del personaje (F7 pulido) ----------
   - Polvo al aterrizar: cuando p.onGround transiciona de false a true, estalla polvo.
   - Onda de salto: al presionar jump (p.vy < 0 después de estar en piso), anillo breve a los pies.
   - Trail de carrera: cuando vx es alto y hay piso, chispitas de pasto detrás.
   Todo via updatePlayer wrap, usando `particles` para que el sistema de render los junte. */

const _updEfPj = updatePlayer;
updatePlayer = function (dt) {
  const wasGround = p.onGround, wasVy = p.vy;
  _updEfPj(dt);
  // aterrizaje
  if (!wasGround && p.onGround && wasVy > 180) {
    const n = Math.min(12, 4 + Math.floor(wasVy / 60));
    for (let k = 0; k < n; k++) {
      const s = k < n / 2 ? -1 : 1, a = s * (.3 + Math.random() * .8);
      particles.push({ x: p.x + p.w / 2 + s * (2 + Math.random() * 4), y: p.y + p.h - 1, vx: a * 50, vy: -20 - Math.random() * 30, life: .4, max: .4, c: '#c8c0b0', s: .8, g: 200, a: 0 });
    }
    sfx('step');
  }
  // salto: p.vy negativo justo después de haber estado en piso
  if (wasGround && !p.onGround && p.vy < -200) {
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8;
      particles.push({ x: p.x + p.w / 2 + Math.cos(a) * 3, y: p.y + p.h - 1, vx: Math.cos(a) * 30, vy: Math.sin(a) * 20 + 10, life: .3, max: .3, c: '#a8a098', s: .7, g: 100, a: 0 });
    }
  }
  // trail de carrera (polvillo pequeño)
  if (p.onGround && Math.abs(p.vx) > 70 && Math.random() < .25) {
    particles.push({ x: p.x + p.w / 2 - Math.sign(p.vx) * 3, y: p.y + p.h - 1, vx: -Math.sign(p.vx) * 15 + (Math.random() - .5) * 10, vy: -8 - Math.random() * 6, life: .35, max: .35, c: 'rgba(200,190,170,.8)', s: .6, g: 80, a: 0 });
  }
};
