/* ---------- Omamori de las zonas centrales (tanda 2, premios) ----------
   Uno por zona que no premiaba explorar; cada uno vive en una sala secreta (maps/ciudad-24, muralla-17, paso-20, santuario-15).
     linterna-del-centinela — Ciudad: el mapa y el HUD marcan las patrullas de las salas a 4 pasos
     hielo-del-norte        — Paso: a medias el frío (ventisca y viento -50 %, empuje de Yuki-onna -50 %, 1 de cada 2 golpes helados se absorbe)
     yugo                   — Muralla: una placa que absorbe un golpe (vuelve a los 22 s sin que te peguen) a costa de saltar ~20 % menos
     enso                   — Santuario: quieto en el piso, el ki se rellena solo (4,5 por segundo tras .4 s) */

Object.assign(OMAMORI, {
  'linterna-del-centinela': { nombre: 'Linterna del centinela', kanji: '哨', color: '#e0a040', ranuras: 1, desc: 'Un farol de papel con la mecha siempre tibia. Marca en el mapa y en pantalla las patrullas de hasta cuatro salas a la redonda.' },
  'hielo-del-norte':        { nombre: 'Hielo del norte',        kanji: '氷', color: '#7fb8d8', ranuras: 1, desc: 'Una lasca de hielo que nunca moja. El frío te pega a la mitad: ventisca y viento flojos, y un golpe helado de cada dos no te toca.' },
  'yugo':                   { nombre: 'Yugo',                   kanji: '軛', color: '#8a8a96', ranuras: 2, desc: 'Una viga de hierro sobre los hombros. Absorbe un golpe (vuelve tras 22 s sin que te peguen), pero cada salto sale más bajo.' },
  'enso':                   { nombre: 'Ensō',                   kanji: '円', color: '#efe6d2', ranuras: 2, desc: 'Un círculo trazado de un solo pincelazo. Quieto en el piso, el ki se rellena solo.' },
});

/* ============ yugo: placa + salto más bajo ============ */
const YUGO_SALTO = .88, YUGO_RECARGA = 22;
const _updYugo = updatePlayer;
updatePlayer = function (dt) {
  if (state === 'play' && om('yugo')) {
    p._yugoT = Math.max(0, (p._yugoT || 0) - dt);
    const v0 = SALTO.v; SALTO.v = v0 * YUGO_SALTO;
    try { _updYugo(dt); } finally { SALTO.v = v0; }
  } else _updYugo(dt);
  _updEnso(dt);
};

/* ============ ensō: quieto, el ki sube ============ */
const ENSO_ESPERA = .4, ENSO_KI_S = 4.5;
let ensoT = 0, ensoK = 0;
function _updEnso(dt) {
  if (state !== 'play') return;
  const quieto = om('enso') && p.onGround && p.hp > 0 && !p.cura && Math.abs(p.vx) < 6 && !keys.left && !keys.right && !keys.attack && !keys.dash && !keys.ki && p.atkT <= 0 && respawnT <= 0 && !escena;
  ensoT = quieto ? ensoT + dt : 0;
  const activo = quieto && ensoT > ENSO_ESPERA && (p.ki || 0) < KI_MAX;
  if (activo) ganarKi(ENSO_KI_S * dt);
  ensoK = activo ? Math.min(1, ensoK + dt * 2.5) : Math.max(0, ensoK - dt * 3);
}

/* ============ golpes absorbidos (yugo, hielo) ============ */
function _golpeAbsorbido(fromX, c1, c2) {
  p.inv = 1.0; p.knockT = .12; p.dashT = 0; hitstop = .1; shake = Math.max(shake, .16);
  const d = Math.sign(p.x + p.w / 2 - fromX) || -p.face;
  p.vx = d * 110; p.vy = -110; sfx('hurt');
  burst(p.x + 5, p.y + 7, 10, [c1, c2, C.washi], 130);
}
const _hurtCentral = hurtPlayer;
hurtPlayer = function (fromX) {
  if (state === 'play' && p.hp > 0) {
    if (om('yugo') && !(p._yugoT > 0)) { p._yugoT = YUGO_RECARGA; _golpeAbsorbido(fromX, '#8a8a96', '#c8c8d2'); return; }
    if (om('hielo-del-norte') && cur && cur.theme === 'nieve') {
      p._friosT = !p._friosT;   // 1 de cada 2 golpes en la nieve no te toca
      if (p._friosT) { _golpeAbsorbido(fromX, '#9fd0f0', '#eaf6ff'); return; }
    }
  }
  _hurtCentral(fromX);
};

/* ============ hielo-del-norte: ventisca y viento a la mitad; el empuje de Yuki-onna también ============ */
const _mundoHielo = mundo;
mundo = function (k, def) {
  const v = _mundoHielo(k, def);
  if ((k === 'ventiscaMult' || k === 'vientoMult') && om('hielo-del-norte')) return (v == null ? 1 : v) * .5;
  return v;
};
const _empujeHielo = empujarJugador;
empujarJugador = function (dx) { _empujeHielo(om('hielo-del-norte') && cur && cur.theme === 'nieve' ? dx * .5 : dx); };

/* ============ linterna-del-centinela: patrullas a 4 salas ============ */
const CENTINELA_PASOS = 4;
let _vecinas = null;
function _vecinasDe(r) {
  if (!_vecinas) {
    _vecinas = {};
    const L = Object.values(rooms).filter(q => !q.interior && !q.secreta);
    for (const a of L) _vecinas[a.key] = [];
    for (const a of L) for (const b of L) {
      if (a === b) continue;
      const lado = (a.x + a.w === b.x || b.x + b.w === a.x) && a.y < b.y + b.h && b.y < a.y + a.h
        || (a.y + a.h === b.y || b.y + b.h === a.y) && a.x < b.x + b.w && b.x < a.x + a.w;
      if (lado) _vecinas[a.key].push(b);
    }
  }
  return _vecinas[r.key] || [];
}
// {sala, pasos, n} de cada sala con patrulla a ≤ 4 pasos (sin contar la actual)
function patrullasCerca() {
  if (!cur) return [];
  const vistas = new Map([[cur.key, 0]]), cola = [cur], out = [];
  while (cola.length) {
    const r = cola.shift(), d = vistas.get(r.key);
    if (d >= CENTINELA_PASOS) continue;
    for (const q of _vecinasDe(r)) {
      if (vistas.has(q.key)) continue;
      vistas.set(q.key, d + 1); cola.push(q);
      const n = (q.objs || []).filter(o => o.t === 'enemigo').length;
      if (n) out.push({ sala: q, pasos: d + 1, n });
    }
  }
  return out;
}
const _drawMapaCent = drawMapScreen;
drawMapScreen = function (t) {
  _drawMapaCent(t);
  if (!om('linterna-del-centinela') || !mapaGeo || !cur) return;
  const g = ctx, { ox, oy, k } = mapaGeo, pulso = .65 + Math.sin(t * 3.4) * .25;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 9px ${SANS}`;
  for (const q of patrullasCerca()) {
    const cx = ox + (q.sala.x + q.sala.w / 2) * k, cy = oy + (q.sala.y + q.sala.h / 2) * k;
    g.fillStyle = `rgba(224,160,64,${.28 * pulso})`; circle(g, cx, cy, 8.5);
    g.fillStyle = '#e0a040'; circle(g, cx, cy, 6);
    g.fillStyle = '#16120a'; g.fillText(String(q.n), cx, cy + .5);
  }
  g.restore();
};
const _drawHudCent = drawHUD;
drawHUD = function (t) {
  _drawHudCent(t);
  if (!om('linterna-del-centinela') || !cur || state !== 'play') return;
  const L = patrullasCerca(); if (!L.length) return;
  const g = window.__hudG || ctx; g.setTransform(ui, 0, 0, ui, 0, 0);
  const sw = cv.width / ui, total = L.reduce((s, q) => s + q.n, 0), cerca = L.reduce((a, q) => q.pasos < a.pasos ? q : a);
  const dx = cerca.sala.x + cerca.sala.w / 2 - (cur.x + cur.w / 2), dy = cerca.sala.y + cerca.sala.h / 2 - (cur.y + cur.h / 2);
  const flecha = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? '→' : '←') : (dy > 0 ? '↓' : '↑');
  const x = 74, y = 50;
  g.save(); g.fillStyle = 'rgba(6,6,14,.6)'; g.beginPath(); g.roundRect(x - 6, y - 8, 92, 16, 8); g.fill();
  g.fillStyle = '#e0a040'; g.font = `700 11px ${SERIF}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('哨', x, y + .5);
  g.fillStyle = 'rgba(239,230,210,.9)'; g.font = `500 10px ${SANS}`; g.fillText(`${total} · ${flecha} a ${cerca.pasos}`, x + 15, y + .5);
  g.restore();
};

/* ============ dibujo en sala: placa del yugo y círculo del ensō ============ */
const _drawCent = drawOmamoriSala;
drawOmamoriSala = function (g, t) {
  _drawCent(g, t);
  if (!cur || state !== 'play') return;
  const cx = p.x + p.w / 2;
  if (om('yugo')) {
    const lista = !(p._yugoT > 0);
    g.save(); g.globalAlpha = lista ? .8 : .22 + .3 * (1 - p._yugoT / YUGO_RECARGA);
    g.strokeStyle = lista ? '#c8c8d2' : '#6a6a76'; g.lineWidth = 1.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - 5, p.y - 3); g.lineTo(cx + 5, p.y - 3); g.stroke();   // la viga sobre los hombros
    if (lista) { g.globalAlpha = .35 + Math.sin(t * 4) * .1; g.beginPath(); g.moveTo(cx - 7, p.y - 5); g.lineTo(cx + 7, p.y - 5); g.stroke(); }
    g.restore();
  }
  if (om('enso') && ensoK > 0) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    const r = 9 + ensoK * 5, ini = -1.2 + t * .6;
    g.strokeStyle = `rgba(239,230,210,${.5 * ensoK})`; g.lineWidth = 1.4;
    g.beginPath(); g.ellipse(cx, p.y + p.h + 1, r, r * .28, 0, ini, ini + TAU * .92 * ensoK); g.stroke();   // un círculo de un solo trazo, abierto
    g.restore();
  }
};
