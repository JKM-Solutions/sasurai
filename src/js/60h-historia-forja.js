/* ---------- Historia: Forja de Kanemori (F5) ----------
   · recuerdo  — el martillo la noche del fuego (suma «Kanemori»)
   · lecturas  — lápida de Tokuji (nombre), libro de encargos, tablilla del temple
   · perdón    — el Oni de la fragua, si leíste el libro de encargos: el remordimiento se apaga sin matarlo
   · mundo vivo — el fundidor: fundir las armaduras de los caídos da monedas y enciende la fragua; respetarlas calma la forja. */
HISTORIA_ZONAS.push(() => {
  Object.assign(LECTURAS, {
    'forja-h-lapida-tokuji': { forma: 'lapida', kanji: '碑', nombre: 'tokuji', lineas: [
      'Una lápida junto al yunque, con una marca de hollín donde iría el año:',
      '«Tokuji, aprendiz. Usaba el fuelle sin permiso. Murió soplando.»',
      'El fuelle, a su lado, todavía respira una vez cada tanto.'] },
    'forja-h-libro': { forma: 'pergamino', kanji: '帳', lineas: [
      'El libro de encargos de Kanemori:',
      '«Una espada para el maestro. Hierro de estrella, cuatro vetas. Y un nombre en el temple: lo trae él, yo no pregunto.»',
      'Al margen, con otra tinta: «Ojalá hubiera preguntado.»'] },
    'forja-h-temple': { forma: 'cartel', kanji: '焼', lineas: [
      'Una tablilla clavada junto al agua del temple:',
      '«El hierro se templa con agua fría. El nombre, con fuego. Pero el nombre no sale: se queda adentro de la hoja para siempre.»'] },
  });
  plantar('forja-08', { t: 'lectura', id: 'forja-h-lapida-tokuji' }, .3);
  plantar('forja-11', { t: 'lectura', id: 'forja-h-libro' }, .8);
  plantar('forja-02', { t: 'lectura', id: 'forja-h-temple' }, .2);

  recuerdoZona('forja', 'forja-13', .35, { titulo: '記憶 · 槌', nombre: 'kanemori', lineas: [
    'La noche del fuego. La fragua de Kanemori arde sola.',
    'El maestro te sostiene, medio dormido, y te pone la mano sobre el yunque.',
    'Kanemori golpea. Con cada golpe algo de vos entra en el hierro, y no duele.',
    '«Hecho», dice Kanemori. Y llora sin hacer ruido.'] });

  perdon('oni-fragua', {
    zona: 'forja', quien: 'oni-fragua', si: () => !!save.flags['leido:forja-h-libro'],
    intro: ['El oni cae de rodillas sobre el yunque. Ya no es fuego: es brasa.', 'Tiene la cara de alguien que se arrepiente. Se parece a Kanemori.'],
    pregunta: 'La brasa espera.',
    opciones: [
      { t: 'Dejar que se apague solo', dice: ['«No fui yo quien robó el fuego. Fue la culpa.»', 'Se hace chico, como un niño con frío. Se acuesta sobre el yunque y se apaga de a poco, sin queja.'],
        ef: { huella: 3, fn: () => { ganarNombre('kanemori'); mundoSuma('calma:forja'); mundoSet('precio', +(mundo('precio', 1) * 1.1).toFixed(2)); }, cronica: 'Dejaste que el Oni de la fragua se apagara en paz: la forja se calmó, pero sin ese fuego el herraje sale más caro.' } },
      { t: 'Terminar', dice: 'El oni se endurece en escoria. La fragua huele a metal frío.',
        ef: { huella: -1, mon: 80, cronica: 'Acabaste con el Oni de la fragua: el hierro se enfrió.' } },
    ] });

  decisionNPC({ id: 'forja-fundidor', zona: 'forja', sala: 'forja-10', pref: .75, nombre: 'Fundidor', kanji: '溶', color: '#b05a3a',
    aspecto: { alto: 15, ancho: 1.2, ropa: '#5a3a2a', hakama: '#241812', faja: '#a04a30', sombrero: 'vincha', piel: '#c49070' },
    pregunta: ['Tengo un horno y poco hierro. En el escorial hay armaduras de soldados que no volvieron.', 'Fundiéndolas hago clavos para el pueblo. Pero son de gente. ¿Las funde o las dejo?'],
    opciones: [
      { t: 'Que las funda', resp: ['«Clavos, entonces. Muchos.» Echa la primera coraza al fuego.', 'Del horno sube un humo que huele a hierro y algo más. Las salamandras se acercan.'],
        recuerda: 'Hice clavos para todo el valle. El horno no se apaga ni de noche. Las salamandras no me dejan en paz.',
        ef: { huella: 0, mon: 40, fn: () => { mundoSuma('amenaza:forja'); mundoSuma('calma:aldea'); }, cronica: 'El fundidor fundió las armaduras de los caídos: ganaste monedas y la Aldea refuerza barricadas, pero el horno atrae salamandras a la Forja.' } },
      { t: 'Que las respete', resp: ['«Tenés razón. No son hierro: son nombres.»', 'Apaga el horno. El escorial queda en silencio, y un poco menos caliente.'],
        recuerda: 'Las dejé donde están. Hay menos fuego en la forja, y en la aldea faltan clavos.',
        ef: { huella: 2, fn: () => { mundoSuma('calma:forja'); mundoSuma('amenaza:aldea'); }, cronica: 'El fundidor respetó las armaduras de los caídos: la Forja se calmó, pero a la Aldea le faltaron clavos y las barricadas cedieron.' } },
    ] });
});
