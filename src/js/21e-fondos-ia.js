/* ---------- Fondos pintados (IA, art-lab/workflows/fondos.py) ----------
   Por tema hay dos capas en escala de grises en fondos/<tema>-far.png (opaca: paisaje lejano con cielo) y
   fondos/<tema>-mid.png (siluetas con alfa). Se colorean acá con la paleta del tema (TH) usando un mapa de
   degradé, así quedan del mismo color que el resto del escenario; se repiten a lo ancho sin costura y
   después pasan por el mismo pixelado que las capas procedurales. Si la imagen falta o no cargó todavía,
   queda el dibujo procedural de siempre. */
const FONDOS_IA = {};   // `${tema}-${capa}` → { img, ok, col: { [paleta]: canvas coloreado } }
function fondoImg(tema, capa) {
  if (capa !== 'far' || /^casa/.test(tema)) return null;   // interiores: sin pintura IA   // por ahora sólo hay capa lejana (fondos/*-far.png): no se piden las que no existen
  const k = tema + '-' + capa;
  let f = FONDOS_IA[k];
  if (!f) {
    f = FONDOS_IA[k] = { img: new Image(), ok: false, col: {} };
    f.img.onload = () => { f.ok = true; artGen++; };   // rehace las capas de la sala con la pintura
    f.img.onerror = () => { f.falta = true; };
    f.img.src = 'fondos/' + k + '.png';
  }
  return f.ok ? f : null;
}
const rgbDe = h => /^#/.test(h) ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : h.split(',').map(Number);
const mezclaRgb = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function degradeLut(paradas) {   // paradas: [[0..1, [r,g,b]], …] ordenadas
  const lut = new Uint8ClampedArray(256 * 3);
  for (let v = 0; v < 256; v++) {
    const t = v / 255; let i = 0;
    while (i < paradas.length - 2 && t > paradas[i + 1][0]) i++;
    const [t0, c0] = paradas[i], [t1, c1] = paradas[i + 1], c = mezclaRgb(c0, c1, Math.max(0, Math.min(1, (t - t0) / (t1 - t0 || 1))));
    lut[v * 3] = c[0]; lut[v * 3 + 1] = c[1]; lut[v * 3 + 2] = c[2];
  }
  return lut;
}
// zonas oscuras (bajo tierra o bajo el agua): la pintura se aclara hacia la niebla del tema para que se lea
const FONDO_LUZ = { minas: 1, sumergida: 1, cueva: .5 };
function colorearFondo(f, capa, T, tema) {
  const clave = tema + T.sky.join() + T.far + T.mid + T.fog;
  if (f.col[clave]) return f.col[clave];
  // r8 ítem 3: la pintura se baja a ~208 px de alto, se cuantiza a 8 niveles con dither ordenado (Bayer 4×4) y se dibuja sin suavizar:
  // cielos y pagodas dejan de verse casi fotográficos al lado de los sprites pixelados
  const PIXH = 208, im = f.img, c = mk(Math.round(PIXH * im.naturalWidth / im.naturalHeight), PIXH), g = c.getContext('2d');
  g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height), px = d.data;
  const cielo = T.sky.map(rgbDe), fog = rgbDe(T.fog), luz = FONDO_LUZ[tema] || 0;
  const lut = capa === 'far'
    ? degradeLut([[0, mezclaRgb(rgbDe(T.far2 || T.far), cielo[0], .3)], [.45, mezclaRgb(rgbDe(T.far), fog, .12 + luz * .2)], [.75, mezclaRgb(cielo[2], fog, .18 + luz * .35)], [1, mezclaRgb(cielo[2], fog, .42 + luz * .45)]])
    : degradeLut([[0, rgbDe(T.mid)], [.6, rgbDe(T.far2 || T.far)], [1, rgbDe(T.far)]]);
  const NIV = 8, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let i = 0, n = 0; i < px.length; i += 4, n++) {
    const x = n % c.width, y = (n / c.width) | 0, u0 = (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16, u = px[i] < 85 ? .5 + (u0 - .5) * .35 : u0;   // r9 ítem 4: en tonos oscuros homogéneos el dither casi no se nota (sin rejilla)
    const v = Math.max(0, Math.min(255, Math.round(Math.floor(px[i] / 255 * (NIV - 1) + u) * 255 / (NIV - 1))));
    px[i] = lut[v * 3]; px[i + 1] = lut[v * 3 + 1]; px[i + 2] = lut[v * 3 + 2];
  }
  g.putImageData(d, 0, 0);
  return (f.col[clave] = c);
}
// dibuja la capa pintada repitiéndola a lo ancho; devuelve false si no hay pintura para este tema
function fondoIA(room, capa, T, g, w, h) {
  if (prefs.fondosIA === false) return false;
  const tema = room.fondo || room.theme;   // propiedad «fondo» de la sala: otra pintura del mismo color (p. ej. templo, arrozal)
  const f = fondoImg(tema, capa); if (!f) return false;
  const c = colorearFondo(f, capa, T, tema);
  const alto = capa === 'far' ? h : h * .62, s = alto / c.height, ancho = c.width * s, y = h - alto;
  const x0 = -((Math.abs(room.seed | 0) % 97) / 97) * ancho;   // cada sala arranca en otro punto del paisaje
  if (capa === 'far') { g.fillStyle = T.sky[0]; g.fillRect(0, 0, w, y + 1); }
  g.save(); g.imageSmoothingEnabled = false;
  for (let x = x0; x < w; x += ancho - .5) g.drawImage(c, x, y, ancho, alto);
  g.restore();
  return true;
}
const fondoListo = (tema, capa) => !!fondoImg(tema, capa);
