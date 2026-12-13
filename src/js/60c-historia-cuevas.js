/* ---------- Historia: Cuevas del pozo (F5) ----------
   · recuerdo  — la canción de cuna (suma «Sayo»)
   · lecturas  — turnos de los mineros, lápida de Genta (nombre), versos en la pared
   · perdón    — la Madre de los onibi, si ya viste el recuerdo de la canción: tocarle la canción con la flauta
   · mundo vivo — la lámpara del pozo: guiar a los mineros calma las cuevas, pero la luz se ve desde la Aldea (más soldados). */
HISTORIA_ZONAS.push(() => {
  Object.assign(LECTURAS, {
    'cuevas-h-turnos': { forma: 'cartel', kanji: '鉱', lineas: [
      'Una tabla de turnos, clavada con cuñas de mina:',
      '«Noche: Genta, Isuke, Mohei. Día: nadie.»',
      'Desde que aparecieron las luces azules, nadie baja de día. Las luces tampoco suben.'] },
    'cuevas-h-lapida-genta': { forma: 'lapida', kanji: '碑', nombre: 'genta', lineas: [
      'Un pico clavado en la roca. Debajo, una piedra:',
      '«Genta, picador. Dejó el pico y el farol. Se llevó el nombre.»',
      'El farol, a su lado, todavía está tibio.'] },
    'cuevas-h-nana': { forma: 'pergamino', kanji: '唄', lineas: [
      'Versos escritos con hollín en la pared, a la altura de una mujer:',
      '«Dormí, dormí, llamita. / Que no te apague el viento. / Yo te cuido con mi nombre / y vos, con el tuyo, a mí.»',
      'La última línea fue borrada con las uñas.'] },
  });
  plantar('cuevas-08', { t: 'lectura', id: 'cuevas-h-turnos' }, .3);
  plantar('cuevas-09', { t: 'lectura', id: 'cuevas-h-lapida-genta' }, .5);
  plantar('cuevas-16', { t: 'lectura', id: 'cuevas-h-nana' }, .2);

  recuerdoZona('cuevas', 'cuevas-11', .3, { titulo: '記憶 · 子守唄', nombre: 'sayo', lineas: [
    'Una casa de techo bajo y un brasero. Afuera, el patio con las linternas.',
    'Tu madre las enciende de a una, y a cada una le dice un nombre en voz baja.',
    'Canta con la boca casi cerrada, para no despertar a la más chica.',
    'Vos hacés como que dormís. Es la última noche que alguien te canta.'] });

  perdon('madre-onibi', {
    zona: 'cuevas', quien: null, si: () => recuerdoVisto('cuevas'),
    intro: ['La Madre de los onibi se deshace en llamas chicas. Ya no se divide.', 'No te mira como a un hijo. Te mira como a alguien que se parece a alguien.'],
    pregunta: 'La llama espera.',
    opciones: [
      { t: 'Tocarle la canción', dice: ['Sacás la flauta del maestro y tocás la canción de cuna, la que sabés sin saber de dónde.', 'Las llamas chicas se apagan una a una, sin dolor. La última se queda un rato a tu altura.', '«…Dormí.» Es la única palabra. Dejás 40 mon de ofrenda en el brasero, aunque nadie te lo pidió.'],
        ef: { huella: 3, mon: -40, fn: () => mundoSuma('calma:cuevas'), cronica: 'Le tocaste su canción de cuna a la Madre de los onibi: se apagó en paz y las cuevas se calmaron. Dejaste una ofrenda en el brasero.' } },
      { t: 'Terminar', dice: 'La llama se divide una última vez. Las chicas se esparcen por la cueva, sin madre que las llame.',
        ef: { huella: -2, fn: () => mundoSuma('amenaza:cuevas'), cronica: 'Acabaste con la Madre de los onibi: sus llamas se esparcieron por las cuevas sin nadie que las llame.' } },
    ] });

  decisionNPC({ id: 'cuevas-lampara', zona: 'cuevas', sala: 'cuevas-15', pref: .5, nombre: 'Isuke', kanji: '燈', color: '#8a6a3a',
    aspecto: { alto: 15, ropa: '#4a3a2c', hakama: '#241c16', faja: '#8a6a3a', sombrero: 'vincha', piel: '#b89878' },
    pregunta: ['Soy Isuke, del turno de noche. Me quedé abajo con el pico y sin luz.', 'Si cuelgo una lámpara en el pozo, mis compañeros encuentran la salida. Pero esa luz se ve desde arriba hasta la aldea.'],
    opciones: [
      { t: 'Que la cuelgue (30 mon de aceite)', resp: ['Cuelga la lámpara en la boca del pozo. Abajo, algo se calma.', '«Gracias. Si alguien pregunta, nunca estuve.»'],
        recuerda: 'La lámpara sigue encendida. Mis compañeros ya bajan sin miedo. Y en la aldea, dicen, hay más movimiento de soldados.',
        ef: { huella: 1, mon: -30, fn: () => { mundoSuma('calma:cuevas'); mundoSuma('amenaza:aldea'); }, cronica: 'Isuke colgó una lámpara en el pozo: las cuevas se calmaron, pero la luz se ve desde la Aldea y la guardia está más atenta.' } },
      { t: 'Que no, es peligroso', resp: ['«Tenés razón. Mejor a oscuras que a la vista.»', 'Apaga el fósforo. Arriba, la guardia no sospecha nada.'],
        recuerda: 'Sigo a oscuras. Al menos arriba nadie nos mira. Ojalá los otros me encuentren.',
        ef: { huella: -1, fn: () => mundoSuma('calma:aldea'), cronica: 'Le dijiste a Isuke que no colgara la lámpara: la guardia de la Aldea no sospecha, y Isuke sigue a oscuras.' } },
    ] });
});
