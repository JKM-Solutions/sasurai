/* ---------- Historia: Del otro lado / Abismo (F5) — el final ----------
   · recuerdo  — la noche del pozo (suma «Mumei»): lo que ofreció la Nada y lo que se llevó
   · lecturas  — lápida de Kiyo (nombre), el eco que repite lo no dicho, la tinta del hambre
   · perdón    — NINGUNO a propósito: acá el «perdón» es el final de los nombres entero (40b-finales.js, FINAL_ESC.nombres)
   · mundo vivo — el niño sin cara: darle un nombre calma el abismo pero el abismo se queda con uno de tus nombres de lápida
                  (se recupera releyendo la lápida); no dárselo lo vuelve hostil. */
HISTORIA_ZONAS.push(() => {
  Object.assign(LECTURAS, {
    'abismo-h-lapida-kiyo': { forma: 'lapida', kanji: '碑', nombre: 'kiyo', lineas: [
      'Una lápida sin cincel, escrita con el dedo en tinta seca:',
      '«Kiyo. Llegó, miró, se acordó de su nombre y subió.»',
      'Es la única lápida que no está en el suelo: está de pie, mirando hacia arriba.'] },
    'abismo-h-eco': { forma: 'lapida', kanji: '響', lineas: [
      'Donde terminan las palabras, el eco ya no repite lo que decís: repite lo que no dijiste.',
      'Si lo escuchás un rato, se parece a alguien.'] },
    'abismo-h-hambre': { forma: 'pergamino', kanji: '飢', lineas: [
      'Un papel que no es papel: es tinta que se acomoda sola cada vez que la mirás.',
      '«La Nada no es mala. Tiene hambre. Lo único que se le ofrece es lo único que quiere.»',
      '«Si no queda nada para ofrecer, tiene que irse.»'] },
  });
  plantar('abismo-00', { t: 'lectura', id: 'abismo-h-lapida-kiyo' }, .7);
  plantar('abismo-07', { t: 'lectura', id: 'abismo-h-eco' }, .8);
  plantar('abismo-02', { t: 'lectura', id: 'abismo-h-hambre' }, .25);

  recuerdoZona('abismo', 'abismo-02', .8, { titulo: '記憶 · 夜', nombre: 'mumei', lineas: [
    'La noche del pozo. Bajaste con una lámpara.',
    'Abajo no había nada, y la nada te miró.',
    '«Dame lo que tenés y te la devuelvo», dijo. No tenía voz: usó la tuya.',
    'Diste tu nombre. Lo sin nombre se quedó con él. Los antiguos le decían Mumei: «sin nombre».'] });

  const LAPIDAS = ['takeo', 'genta', 'osei', 'hisa', 'heiji', 'shinobu', 'tokuji', 'koharu', 'seibei', 'kiyo', 'ryota'];
  decisionNPC({ id: 'abismo-nino', zona: 'abismo', sala: 'abismo-07', pref: .35, nombre: 'Niño sin cara', kanji: '無', color: '#5a4a78',
    aspecto: { alto: 12, ropa: '#2a2438', hakama: '#16121e', faja: '#5a4a78', sombrero: 'moño', pelo: '#1a1620', piel: '#3a3446' },
    pregunta: ['No tengo cara porque no tengo nombre. Me dijeron que acá, al que tiene uno, se lo pueden llevar.', '¿Me prestás uno? Uno solo, de los que traés. Te lo devuelvo cuando puedas… si puedo.'],
    opciones: [
      { t: 'Prestarle un nombre', resp: () => {
          const p = LAPIDAS.filter(id => (save.nombres || []).includes(id)), id = p[p.length - 1];
          if (!id) return ['No tenés ningún nombre de lápida para prestar.', 'El niño espera, igual de quieto. «Entonces me quedo sin cara.»'];
          save.nombres = save.nombres.filter(x => x !== id); mundoSet('abismo:prestado', id);
          return [`Le prestás «${_nombreDe(id)}». El niño sonríe: ahora tiene una boca.`, `En el libro, ese nombre queda en blanco. Releé su lápida para recuperarlo.`];
        },
        recuerda: 'Uso tu nombre prestado con cuidado. El abismo está más quieto desde que tengo cara.',
        ef: { huella: 2, fn: () => mundoSuma('calma:abismo'), cronica: 'Le prestaste un nombre al niño sin cara: el abismo se calmó, pero ese nombre quedó en blanco hasta que releas su lápida.' } },
      { t: 'Seguir de largo', resp: ['El niño no insiste. Se queda mirando por dónde te vas.', 'Detrás tuyo, la oscuridad se vuelve un poco más espesa.'],
        recuerda: 'Sigo sin cara. No te lo reprocho. El abismo, sí.',
        ef: { huella: -1, fn: () => mundoSuma('amenaza:abismo'), cronica: 'No le prestaste un nombre al niño sin cara: el abismo se volvió hostil.' } },
    ] });
});
