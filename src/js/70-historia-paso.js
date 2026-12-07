/* ---------- Paso nevado: historia y decisiones (PILOTO) ----------
   Usa el motor de 67-mundo.js. Decisiones de la zona (todas con efecto visible y una cara buena y una mala):
     · 'yuki'  — Yuki-onna: devolverle el nombre de su marido (calma el paso), acabar con ella (se llena de espíritus y arrecia el viento) o dejarla ir.
     · 'tengu' — el Gran tengu ofrece una pluma: aceptarla amansa el viento; rechazarla ofende a los karasu.
     · 'taro'  — el pastor Tarō pide monedas: ayudarlo cuesta mon y da un nombre y una pista; negarse lo deja morir en el invierno.
   Efectos globales que lee 68-terreno.js: mundo('vientoMult') multiplica la fuerza del viento del paso. calma:paso / amenaza:paso: 67-mundo.js. */
registrarNombre('paso-gen', 'Paso nevado', 'Gen', 'El marido de Yuki-onna, pastor del paso. Se perdió en la ventisca hace doce inviernos.');
registrarNombre('paso-sogen', 'Paso nevado', 'Sōgen', 'Un monje que subió a rezar por la aldea y se durmió en la nieve.');
registrarNombre('paso-ume', 'Paso nevado', 'Ume', 'Una niña que siguió a su perro por el sendero y no volvió.');
registrarNombre('paso-taro', 'Paso nevado', 'Tarō', 'El último pastor del paso.');

const _yuki = () => decidido('yuki'), _taro = () => decidido('taro');
Object.assign(LECTURAS, {
  'cayado-gen': { forma: 'lapida', kanji: '杖', nombre: 'paso-gen', lineas: ['Un cayado de pastor, clavado en la nieve como un aviso. Tiene un nombre tallado en el mango: «Gen».', 'Alguien lo dejó donde ella pudiera encontrarlo. Nadie vino a buscarlo.'] },
  'lapida-gen': { forma: 'lapida', kanji: '玄', nombre: 'paso-gen', lineas: () => _yuki() === 'perdonada'
    ? ['«Gen, pastor. Volvió con su mujer.»', 'Alguien pasó un dedo por la piedra: la escarcha ya no la cubre.']
    : ['«Gen, pastor del paso. Salió a buscar una oveja y la ventisca lo trajo de vuelta… en pedazos de hielo.»', 'Debajo, con otra letra, casi borrada: «Ella no deja de buscarlo.»'] },
  'lapida-sogen': { forma: 'lapida', kanji: '僧', nombre: 'paso-sogen', lineas: ['«Sōgen, monje. Subió a rezar por la aldea quemada.»', 'La nieve cubre su sombrero de paja. Tiene las manos juntas.'] },
  'lapida-ume': { forma: 'lapida', kanji: '梅', nombre: 'paso-ume', lineas: ['«Ume, ocho inviernos.»', 'Junto a la piedra, un cascabel de perro. Todavía suena si lo movés.'] },
  'tumba-taro': { forma: 'lapida', kanji: '太', lineas: () => {
    if (_taro() === 'ignorado') { ganarNombre('paso-taro'); return ['Un montón de piedras y una cruz de ramas atadas con una cuerda de pastor.', '«Tarō. El rebaño no pasó el invierno. Él tampoco.»', 'Le dijiste que no. Ahora sabés cómo se llamaba.'] }
    if (_taro() === 'ayudado') return ['Un montón de piedras sin nombre, vacío. Nadie acá.', 'Tarō y su rebaño pasaron el invierno más abajo, con tu ayuda.'];
    return ['Un montón de piedras con una cruz de ramas. No dice nada.'];
  } },
});
TEXTOS_JEFE['yuki-onna'] = {
  frase: ['Hace frío, ¿no? Quedate. Acá arriba nadie te va a echar.', 'Doce inviernos esperando a que alguien suba por mí… y vos subís por el monte.', 'No sé mi nombre. Sólo sé el de él, y se me escapa.'],
  get adios() { return _yuki() === 'perdonada' ? 'Se deshace en copos tibios. «Gen…» El viento del paso baja un tono.' : _yuki() === 'acabada' ? 'Se deshace en copos negros. El viento aúlla más fuerte.' : 'Se deshace en copos. En el aire queda un aliento tibio.'; },
};
function* _arrodillar(E, j) {   // la deja en el suelo y la cámara sobre ella: se ve a quién perdonás
  const e = (j && j.e) || j;   // OJO: en la victoria, j es el registro del jefe (j.e es la criatura)
  if (!e || !Number.isFinite(e.x) || !Number.isFinite(e.y)) return;
  try { e.vx = e.vy = 0; const pie = pisoBajo(e.x + e.w / 2, e.w); if (Number.isFinite(pie)) e.y = Math.max(TILE, pie - e.h - 34); }  /* 34 px sobre el piso: la caja de diálogo no la tapa */ catch (err) { console.error(err); }
  yield E.camara({ x: e.x + e.w / 2, y: Math.max(VH / 2, Math.min(H - VH / 2, e.y + e.h - VH * .14)) }, 1.5);
  yield E.esperar(.5);
}
PERDONES['yuki-onna'] = function* (E, j) {
  const e = (j && j.e) || j;
  yield* _arrodillar(E, j);
  if (e && Number.isFinite(e.x)) { e.alive = true; e.golpe = null; e.st = 'base'; e.vx = e.vy = 0; }   // vuelve a verse arrodillada mientras decidís
  try { yield* _perdonYuki(E); } finally { if (e) { e.alive = false; e.golpe = null; } }
};
function* _perdonYuki(E) {
  const sabe = (save.nombres || []).includes('paso-gen');
  yield E.decir(null, ['Yuki-onna cae de rodillas sobre el hielo. Ya no ataca.', 'Te mira como se mira a alguien que llega tarde.']);
  const op = sabe ? ['Decirle: «Gen»', 'Terminar con ella'] : ['Dejarla ir', 'Terminar con ella'];
  const i = yield E.elegir(op, 'La mujer de la nieve espera.');
  if (sabe && i === 0) {
    yield E.decir('yuki-onna', ['«Gen»…', 'Sí. Gen. Tenía las manos frías. Siempre las tuvo.', 'Gracias. Ya puedo dejar de buscarlo.']);
    decidido('yuki') || decidir('yuki', 'perdonada', { huella: 3, mundo: { 'calma:paso': 1, 'yuki:libre': true, vientoMult: .6 }, zona: 'paso', cronica: 'Le devolviste a Yuki-onna el nombre de su marido: el paso se calmó, hay menos criaturas y el viento amainó.' });
  } else if (i === 0) {
    decidido('yuki') || decidir('yuki', 'dejada', { huella: 1, mundo: { vientoMult: .85 }, zona: 'paso', cronica: 'Dejaste ir a Yuki-onna sin saber su historia: el viento sigue, pero ya no te ataca.' });
    yield E.decir(null, ['La dejás ir. No sabés qué buscaba.', 'Hay una lápida más arriba, con un nombre que a lo mejor la habría ayudado.']);
  } else {
    decidido('yuki') || decidir('yuki', 'acabada', { huella: -3, mon: 40, mundo: { 'amenaza:paso': 1, vientoMult: 1.35 }, zona: 'paso', cronica: 'Acabaste con Yuki-onna sin escucharla: el paso se llenó de espíritus helados y el viento arrecia.' });
    yield E.decir(null, ['No espera. No pide nada.', 'Cuando se deshace, la ventisca no se va: se queda sin dueña.']);
  }
}
TEXTOS_JEFE['gran-tengu'] = {
  frase: ['Un discípulo de ese viejo testarudo. Tenés su misma cara de terco.', 'No tenés nombre, ¿no? El viento tampoco. Por eso nos entendemos.', 'Si querés mi abanico, quitámelo.'],
  adios: '«Bien. Tomá: con esto el viento te va a llevar donde el maestro no quiso que fueras.»',
};
PERDONES['gran-tengu'] = function* (E) {
  yield E.decir('gran-tengu', ['Hacía décadas que nadie me ganaba.', '¿Querés además una pluma mía? Amansa el viento del paso. Pero la pluma tiene dueño: los karasu me siguen, y si te la quedás, te siguen a vos… y a veces con el pico.']);
  const i = yield E.elegir(['Aceptar la pluma', 'Rechazarla'], 'El Gran tengu espera.');
  if (i === 0) decidido('tengu') || decidir('tengu', 'pluma', { huella: 1, zona: 'paso', cronica: 'Aceptaste la pluma del Gran tengu: el viento del paso se amansó, pero los karasu te vigilan.', fn: () => { mundoSet('vientoMult', mundo('vientoMult', 1) * .5); mundoSet('karasu:vigilan', true); } });
  else decidido('tengu') || decidir('tengu', 'rechazada', { huella: -1, zona: 'paso', cronica: 'Rechazaste la pluma del Gran tengu: ofendió a su bandada y el paso se llenó de karasu.', fn: () => mundoSet('amenaza:paso', Math.max(1, mundo('amenaza:paso', 0))) });
  yield E.decir('gran-tengu', i === 0 ? '«Buen viaje. Que no se te caiga.»' : '«Terco. Igual que él. Que el viento te sea corto.»');
};
NPCS.taro = {
  nombre: 'Tarō', kanji: '太', color: '#a89060', alto: 15,
  aspecto: { alto: 15, ropa: '#6a5a46', hakama: '#2a2620', faja: '#a89060', sombrero: 'jingasa', piel: '#d9b48e',
    extra(g, h, t) { g.save(); g.translate(5, -h * .5); g.rotate(Math.sin(t * 1.4) * .04); g.strokeStyle = '#5a3c20'; g.lineWidth = .9; g.beginPath(); g.moveTo(0, h * .5); g.lineTo(0, -4); g.stroke(); g.restore(); } },
  esta: () => _taro() !== 'ignorado',
  *hablar(E, n, vez) {
    if (_taro() === 'ayudado') { yield E.decir('taro', ['El rebaño aguantó gracias a vos.', 'Si vas al Nevero, en el Campo de nieve hay un muro de cristal que nadie rompió: detrás vive un ermitaño que guarda un copo que no se derrite.']); return; }
    yield E.decir('taro', ['Soy Tarō. El último pastor del paso: las ovejas ya no suben, y yo tampoco puedo bajar.', 'Con 60 monedas (juntalas y volvé, acá me quedo) compro heno en el pueblo y las salvo. No te las pido regaladas: te cuento a cambio lo que sé de la montaña.']);
    const i = yield E.elegir([`Darle 60 mon (tenés ${save.mon || 0})`, 'Ahora no: volveré', 'Decirle que no (definitivo)'], 'Tarō espera.');
    if (i === 0 && (save.mon || 0) >= 60) {
      decidir('taro', 'ayudado', { mon: -60, huella: 2, nombres: ['paso-taro'], zona: 'paso', cronica: 'Le diste 60 mon al pastor Tarō: su rebaño pasó el invierno y te contó dónde buscar el copo que no se derrite.' });
      yield E.decir('taro', ['Que la nieve te sea leve. En el Campo de nieve, buscá un muro de cristal: detrás hay algo que no se derrite.']);
    } else {
      if (i === 1) { yield E.decir('taro', ['Acá me quedo. El invierno no espera, pero yo sí.']); return; }   // sin decidir nada
      if (i === 0) { yield E.decir('taro', ['No te alcanza. Está bien. Volvé cuando puedas: el heno no se va a ir a ningún lado… el invierno sí viene.']); return; }   // sin monedas NO se decide nada: el pastor espera
      decidir('taro', 'ignorado', { huella: -1, zona: 'paso', cronica: 'No pudiste o no quisiste ayudar a Tarō: se quedó sin heno y el invierno se llevó su rebaño.' });
      yield E.decir('taro', ['Entiendo. Cada uno carga con lo suyo.']);
      yield E.npcIrse('taro');
    }
  },
};
