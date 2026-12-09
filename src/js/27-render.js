/* ---------- Composición ---------- */
const GRADE = { aldea: ['#3a4a8c', '#ff7a3c'], bambu: ['#245c70', '#d8e490'], castillo: ['#3a4aa0', '#e8b4d4'], cueva: ['#1c4c60', '#5ee0c0'], templo: ['#5a1820', '#ffb060'], casa: ['#4a2a18', '#ffc070'], arrozal: ['#24503c', '#e8e080'], ciudad: ['#3a2450', '#ff9a5c'], dojo: ['#4a2a18', '#ffcf8a'], minas: ['#3a0c08', '#ff8a3a'], nieve: ['#3a5a90', '#e8f0ff'], sumergida: ['#0c3a50', '#70e0e0'], tinta: ['#101018', '#d8d0c0'], torii: ['#5a1018', '#ffb070'] };
let quality = 1, perfAvg = 1 / 60, perfT = 0, bl1 = null, bl2 = null, washiPat = null;
function buildWashi() {
  const c = mk(320, 320), g = c.getContext('2d'), r = seeded(42);
  for (let i = 0; i < 520; i++) {
    const x = r() * 320, y = r() * 320, l = 3 + r() * 14, a = r() * TAU;
    g.strokeStyle = r() < .5 ? `rgba(255,255,255,${.05 + r() * .1})` : `rgba(0,0,0,${.05 + r() * .1})`; g.lineWidth = .4 + r() * .8;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 1) * l * .5, y + Math.sin(a + 1) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.1)'; g.fillRect(r() * 320, r() * 320, 1 + r(), 1 + r()); }
  washiPat = ctx.createPattern(c, 'repeat');
}
function bloom() {
  const w1 = Math.ceil(cv.width / 4), h1 = Math.ceil(cv.height / 4), w2 = Math.ceil(cv.width / 12), h2 = Math.ceil(cv.height / 12);
  if (!bl1 || bl1.width !== w1 || bl1.height !== h1) { bl1 = mk(w1, h1); bl2 = mk(w2, h2); }
  const g1 = bl1.getContext('2d'), g2 = bl2.getContext('2d');
  g1.globalCompositeOperation = 'copy'; g1.drawImage(cv, 0, 0, w1, h1);
  g2.globalCompositeOperation = 'copy'; g2.drawImage(bl1, 0, 0, w2, h2);
  g1.globalCompositeOperation = 'multiply'; g1.drawImage(bl1, 0, 0); g1.drawImage(bl1, 0, 0);   // solo sobreviven los brillos
  g2.globalCompositeOperation = 'multiply'; g2.drawImage(bl2, 0, 0); g2.drawImage(bl2, 0, 0);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = .7; ctx.drawImage(bl2, 0, 0, cv.width, cv.height);
  ctx.globalAlpha = .35; ctx.drawImage(bl1, 0, 0, cv.width, cv.height);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
let shimBuf = null;
function heatShimmer(t) {
  // Una sola copia de la franja inferior por cuadro y las tiras se dibujan desde ahí.
  // (Antes cada tira copiaba el lienzo sobre sí mismo: ~70 copias completas por cuadro, mortal en celulares.)
  const y0 = Math.floor(cv.height * .58), hh = cv.height - y0, st = Math.max(3, Math.round(cv.height / 140)), amp = cv.height / 540 * 1.5;
  if (!shimBuf || shimBuf.width !== cv.width || shimBuf.height !== hh) shimBuf = mk(cv.width, hh);
  const sg = shimBuf.getContext('2d');
  sg.globalCompositeOperation = 'copy'; sg.drawImage(cv, 0, y0, cv.width, hh, 0, 0, cv.width, hh);
  for (let y = y0; y < cv.height; y += st) {
    const off = Math.sin(t * 5 + y * .06) * amp * ((y - y0) / hh);
    ctx.drawImage(shimBuf, 0, y - y0, cv.width, st, off, y, cv.width, st);
  }
}
function drawLayer(L, ox, oy) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const x = Math.round(-cam.x * L.f * S + ox), y = Math.round(-cam.y * L.f * S + oy);
  if (L.R && L.R !== S) {   // capa pixelada: se agranda sin suavizar
    ctx.imageSmoothingEnabled = false; ctx.drawImage(L.c, x, y, L.c.width * S / L.R, L.c.height * S / L.R); ctx.imageSmoothingEnabled = true;
  } else ctx.drawImage(L.c, x, y);
}
// puntas de las estacas por encima de la oscuridad: el peligro se lee aunque la sala esté a oscuras
function drawPuntas(g) {
  const P = cur.puntas; if (!P || !P.length) return;
  g.fillStyle = '#efe6d2'; g.globalAlpha = .7; g.beginPath();
  for (let i = 0; i < P.length; i += 3) {
    const bx = P[i], ty = P[i + 1], ln = P[i + 2]; if (!inView(bx)) continue;
    const tx = bx + ln, k = .3;
    g.moveTo(tx, ty); g.lineTo(bx + ln * (1 - k) + 1.1, ty + 4.2); g.lineTo(bx + ln * (1 - k) - 1.1, ty + 4.2); g.closePath();
  }
  g.fill();
  g.fillStyle = '#a8322a'; g.globalAlpha = .55; g.beginPath();
  for (let i = 0; i < P.length; i += 3) { const bx = P[i], ty = P[i + 1], ln = P[i + 2]; if (!inView(bx)) continue; g.rect(bx + ln * .65 - 1, ty + 4.2, 2, 1.4); }
  g.fill(); g.globalAlpha = 1;
}
function ordenEnemigos() {
  const L = enemies.filter(e => e.alive), cx = p.x + p.w / 2, dd = e => Math.abs(e.x + e.w / 2 - cx);
  for (const e of L) e.atras = false;
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j];
    if (a.kind === 'jefe' || b.kind === 'jefe' || a.x > b.x + b.w || b.x > a.x + a.w || a.y > b.y + b.h || b.y > a.y + a.h) continue;
    (dd(a) > dd(b) ? a : b).atras = true;
  }
  return L.length > 1 ? L.sort((a, b) => dd(b) - dd(a)) : L;
}
function render(t) {
  if (!cur) return;
  ensureArt(cur);
  const A = cur.art, T = TH[cur.theme], pw = cv.width, ph = cv.height;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = A.sky; ctx.fillRect(0, 0, pw, ph);
  let sx = 0, sy = 0;
  if (shake > 0 && !REDUCED) { const m = Math.min(1, shake * 4) * 2.2 * S; sx = (Math.random() - .5) * m; sy = (Math.random() - .5) * m; }
  drawLayer(A.far, sx * .3, sy * .3);
  ctx.globalAlpha = .75 + .25 * Math.sin(t * .4); ctx.fillStyle = A.fog; ctx.fillRect(0, 0, pw, ph); ctx.globalAlpha = 1;
  if (A.back) drawLayer(A.back, sx * .45, sy * .45);
  drawLayer(A.mid, sx * .6, sy * .6);
  drawRays(t);

  // mundo
  ctx.setTransform(S, 0, 0, S, -cam.x * S + sx, -cam.y * S + sy);
  drawHitos(ctx, t, 'detras');   // lo que se mueve de los hitos (rueda, campana, soga): detrás de la roca
  if (A.terrain.pix) ctx.imageSmoothingEnabled = false;
  ctx.drawImage(A.terrain, 0, 0, W, H);
  ctx.imageSmoothingEnabled = true;
  drawHitos(ctx, t, 'encima');
  drawAgua(ctx, t);   // 22-terrain.js
  drawSplats(ctx);
  drawBanners(ctx, t);
  for (const s of shrines) drawToro(ctx, s.tx * TILE + 8, (s.ty + 1) * TILE, isLit(s), t);
  for (const k of pickups) if (!inPocket(cur, k.x + 6, k.y + 6)) drawPickup(ctx, k, t);
  for (const lv of levers) drawLever(ctx, lv, t);
  drawPuertas(ctx, t);
  drawNPCs(ctx, t);
  drawMoneda(ctx, t);   // vasijas, bolsa y monedas sueltas (43-moneda.js)
  drawOmamoriSala(ctx, t);
  drawHierro(ctx, t);   // vetas de hierro de estrella (50-objetos.js)   // amuletos tirados y brillo de la campanita (45-omamori.js)
  drawTufts(ctx, t);   // el pasto detrás de los cuerpos: no tapa las piernas del ronin ni de los enemigos
  for (const e of ordenEnemigos()) if (e.alive) { if (e.kind === 'ashi') drawAshigaru(ctx, e, t); else if (e.kind === 'jefe') JEFES[e.id].draw(ctx, e, t); else if (e.kind === 'bestia') drawBestia(ctx, e, t); else drawOnibi(ctx, e, t); }
  drawBalas(ctx, t);
  drawKiai(ctx); drawCura(ctx, t);   // 08c-ki.js
  drawCorpses(ctx, t);
  drawGhosts(ctx);
  drawScarf(ctx);
  drawPlayer(ctx, t);
  drawHabilidades(ctx, t);   // garfio y abanico (64-habilidades.js)
  drawHangs(ctx, t);
  if (typeof drawFantasmasActivas === 'function') drawFantasmasActivas(ctx);   // pisos que aparecen con la flauta (68d-flauta.js)
  if (typeof drawBrasasActivas === 'function') drawBrasasActivas(ctx, t);      // chispas de brasas (68e-fuego.js)
  if (typeof drawFragilesActivas === 'function') drawFragilesActivas(ctx);     // tablas que crujen (68g-plataformas.js)
  if (typeof drawSierras === 'function') drawSierras(ctx, t);                   // sierras oscilantes (68h-sierras.js)
  if (typeof drawAlarmas === 'function') drawAlarmas(ctx, t);                   // gong-centinelas (68i-alarma.js)
  drawParticles(ctx);
  drawStrokes(ctx);
  drawRain(ctx);
  drawPocketCover(ctx);

  drawLighting(t, sx, sy);

  // brillos aditivos sobre la oscuridad
  ctx.setTransform(S, 0, 0, S, -cam.x * S + sx, -cam.y * S + sy);
  ctx.globalCompositeOperation = 'lighter';
  for (const s of shrines) if (isLit(s)) softGlow(ctx, s.tx * TILE + 8, (s.ty + 1) * TILE - 14, 34 + Math.sin(t * 9) * 1.5, '255,180,90', .55);
  for (const hg of cur.deco.hangs) if (hg.lit && inView(hg.x)) softGlow(ctx, hg.x + Math.sin(hg.ang) * hg.len, hg.y + Math.cos(hg.ang) * hg.len, 26, '255,140,70', .45);
  for (const l of cur.deco.lights) if (inView(l.x)) softGlow(ctx, l.x, l.y, l.r * .55 * (l.flick ? .9 + Math.sin(t * 11 + l.x) * .1 : 1), l.rgb, .4);
  softGlow(ctx, p.x + 5, p.y + 6, 26, '255,220,180', .07);
  ctx.globalCompositeOperation = 'source-over';
  drawPuntas(ctx);
  drawFlies(ctx, t);
  drawAmb(ctx);

  drawLayer(A.fg, sx * 1.3, sy * 1.3);

  // etalonaje y postproceso
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = .5; ctx.fillStyle = A.grade; ctx.fillRect(0, 0, pw, ph);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (quality) { bloom(); if (cur.theme === 'aldea' && !REDUCED) heatShimmer(t); }
  ctx.drawImage(vignette, 0, 0);
  if (washiPat) { ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .55; ctx.fillStyle = washiPat; ctx.fillRect(0, 0, pw, ph); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  if (p.danoT > 0) {   // golpe recibido: la escena pierde el color un instante y la tinta negra se cierra (la música se tapa: 07b)
    const k = p.danoT / .45;
    if (k > .82 && !REDUCED) { ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.globalAlpha = .9; ctx.fillRect(0, 0, pw, ph); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.globalAlpha = .1; ctx.fillRect(0, 0, pw, ph); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    // todo se oscurece salvo un círculo alrededor del ronin (el borde queda bien por debajo de un cuadro normal)
    const rx = (p.x + p.w / 2 - cam.x) * S + sx, ry = (p.y + p.h / 2 - cam.y) * S + sy, r0 = Math.min(pw, ph) * (.1 + .12 * (1 - k));
    const gr = ctx.createRadialGradient(rx, ry, r0, rx, ry, r0 + Math.min(pw, ph) * .32);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, `rgba(4,2,8,${.5 * k})`); gr.addColorStop(1, `rgba(0,0,0,${.82 * k})`);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, pw, ph);
    ctx.fillStyle = `rgba(200,56,42,${.5 * k})`; ctx.fillRect(0, 0, pw, ph * .012); ctx.fillRect(0, ph * .988, pw, ph * .012);   // filo rojo arriba y abajo
  }
  if (flashT > 0 && !REDUCED) { ctx.fillStyle = `rgba(255,248,230,${flashT * 1.6})`; ctx.fillRect(0, 0, pw, ph); }

  if ((state === 'play' || state === 'pause') && ESC.franjas < .02 && !ESC.recuerdo && !window.__cine) (window.__lite ? drawHUDLite : drawHUD)(t);   // __cine: grabación del tráiler (?dev)
  if (typeof drawFlautaHUD === 'function' && state === 'play' && !ESC.recuerdo && !window.__cine) drawFlautaHUD(ctx);
  if (typeof drawKagoHUD === 'function' && state === 'kago') drawKagoHUD(ctx);
  if (typeof drawArteCirculo === 'function') drawArteCirculo(ctx);
  if (typeof drawKunais === 'function') drawKunais(ctx);
  if (typeof drawTrampas === 'function') drawTrampas(ctx, t);
  if (typeof drawLuzOfuda === 'function') drawLuzOfuda(ctx);
  if (typeof drawHiloHUD === 'function' && state === 'play' && !window.__cine) drawHiloHUD(ctx);
  if (typeof drawModoHUD === 'function') drawModoHUD(ctx);
  if (typeof drawCuervoAlerta === 'function' && state === 'play') drawCuervoAlerta(ctx);
  if (typeof drawOmamoriEquipadosHUD === 'function' && state === 'play') drawOmamoriEquipadosHUD(ctx);
  if (typeof drawPanteonHUD === 'function' && state === 'play') drawPanteonHUD(ctx);
  if (typeof drawHitfeelOverlay === 'function') drawHitfeelOverlay(ctx);
  if (typeof drawEspadaNivelHUD === 'function' && state === 'play') drawEspadaNivelHUD(ctx);
  if (state === 'play' || state === 'pause') drawEscenaUI(t);
  if (state === 'map') drawMapScreen(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (fade > 0 && state !== 'title') { ctx.fillStyle = `rgba(2,2,8,${Math.min(1, fade)})`; ctx.fillRect(0, 0, pw, ph); }
  if (window.__lite && state !== 'play' && state !== 'map' && !window.__cine) drawOverlayLite(t);   // runtime r36s: el DOM es inerte; dibujamos título/pausa/final en el canvas
}
function drawOverlayLite(t) {   // title, pause, win: fondo oscuro, título y una pista; el input ya está mapeado a los mismos botones del DOM
  const pw = cv.width, ph = cv.height; ctx.fillStyle = 'rgba(2,2,8,' + (state === 'title' ? .94 : .66) + ')'; ctx.fillRect(0, 0, pw, ph);
  const cx = pw / 2; let cy = ph * .38; const kanji = state === 'title' ? '浪' : state === 'pause' ? '間' : '果';
  ctx.fillStyle = 'rgba(232,224,208,.92)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(ph * .18)}px ${SERIF}`; ctx.fillText(kanji, cx, cy); cy += ph * .14;
  ctx.font = `700 ${Math.round(ph * .06)}px ${SERIF}`; ctx.fillText(state === 'title' ? 'Sasurai' : state === 'pause' ? 'Pausa' : 'Fin de camino', cx, cy); cy += ph * .07;
  ctx.fillStyle = 'rgba(200,192,176,.85)'; ctx.font = `400 ${Math.round(ph * .035)}px ${SERIF}`;
  const pistas = state === 'title' ? ['A: empezar / seguir', 'Start: pausa en el juego'] :
                 state === 'pause' ? ['Start: seguir', 'R: mapa', 'Select+Start: volver al título'] :
                 ['A: una partida nueva', 'Select+Start: volver al título'];
  for (const l of pistas) { ctx.fillText(l, cx, cy); cy += ph * .048; }
}
