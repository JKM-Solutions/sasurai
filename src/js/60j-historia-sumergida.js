/* ---------- Historia: Aldea sumergida (F5) ----------
   · recuerdo  — la cuerda del primer monje (suma «Daigo»): el voto de hace cien años, dado SIN engaño
   · lecturas  — lápida de Seibei (nombre), la soga hundida, la tablilla del agua
   · perdón    — Umibōzu, si viste el recuerdo de Daigo: tocarle su nombre con la flauta
   · mundo vivo — el barquero de los ahogados: pagarles el pasaje calma el fondo, pero cuesta; dejarlos hace que vuelvan. */
HISTORIA_ZONAS.push(() => {
  Object.assign(LECTURAS, {
    'sumergida-h-lapida-seibei': { forma: 'lapida', kanji: '碑', nombre: 'seibei', lineas: [
      'Una lápida de madera hinchada, bajo el agua baja:',
      '«Seibei, molinero. Abrió la compuerta de noche para que el agua cubriera la entrada del pozo y los demás se salvaran en la montaña.»',
      'Los salvó. A él no. El pueblo entero se quedó bajo el agua para que algo siguiera dormido.'] },
    'sumergida-h-cuerda': { forma: 'pergamino', kanji: '縄', lineas: [
      'Una soga gruesa, atada a una viga hundida, baja hasta el fondo.',
      'El nudo no se parece a ninguno del pueblo: es de monje.',
      'Alguien la sostuvo hasta el final desde acá arriba.'] },
    'sumergida-h-tablilla': { forma: 'cartel', kanji: '誓', lineas: [
      'Una tablilla bajo el agua, legible sólo si te agachás:',
      '«El agua sube porque alguien tiene que quedarse abajo. Mientras haya agua sobre el pozo, el pozo no habla.»',
      '«Cuando el agua baje, que alguien lo recuerde.»'] },
  });
  plantar('sumergida-06', { t: 'lectura', id: 'sumergida-h-lapida-seibei' }, .5);
  plantar('sumergida-09', { t: 'lectura', id: 'sumergida-h-cuerda' }, .3);
  plantar('sumergida-04', { t: 'lectura', id: 'sumergida-h-tablilla' }, .7);

  recuerdoZona('sumergida', 'sumergida-07', .5, { titulo: '記憶 · 縄', nombre: 'daigo', lineas: [
    'No es tuyo. Es de alguien que estuvo antes que vos.',
    'Un monje baja con una cuerda atada a la cintura. Sabe lo que va a pasar.',
    'Abajo, una voz le pide su nombre. Se lo da sin miedo, a propósito.',
    '«Daigo», dice. Y el pozo se cierra por cien años.'] });

  perdon('umibozu', {
    zona: 'sumergida', quien: null, si: () => recuerdoVisto('sumergida'),
    intro: ['El monje gigante se hunde de rodillas. Ya no ataca. Del agua sube un sonido que no es voz.', 'Lo reconocés: es el de alguien diciendo su propio nombre, muy bajo.'],
    pregunta: 'El monje espera.',
    opciones: [
      { t: 'Tocar su nombre en la flauta', dice: ['Tocás cuatro notas, una por cada sílaba que no pronunciás.', 'El monje levanta la cabeza. Por primera vez en cien años, alguien lo llama.', 'Se deshace en burbujas, y en cada una se ve una cara distinta.'],
        ef: { huella: 3, fn: () => { mundoSuma('calma:sumergida'); mundoSuma('amenaza:abismo'); }, cronica: 'Le tocaste su nombre a Umibōzu: la aldea sumergida se calmó, pero sin su guardián lo de abajo se asoma más.' } },
      { t: 'Terminar', dice: 'El monje se hunde sin ruido. Del fondo sube una sombra que se te pega a los pies.',
        ef: { huella: -1, fn: () => mundoSuma('amenaza:sumergida'), cronica: 'Acabaste con Umibōzu: el fondo de la aldea sumergida se llenó de sombras.' } },
    ] });

  decisionNPC({ id: 'sumergida-barquero', zona: 'sumergida', sala: 'sumergida-08', pref: .8, nombre: 'Isaburō', kanji: '渡', color: '#4a8a8a',
    aspecto: { alto: 15, ropa: '#3a5a5a', hakama: '#1c2c2c', faja: '#6a9a9a', sombrero: 'jingasa', piel: '#b8c0b0', encorvada: true },
    pregunta: ['Soy barquero. Llevo a los ahogados al otro lado, uno por noche. Cada pasaje cuesta, y yo no cobro: lo paga quien me pide.', 'Hay seis esperando. ¿Pagás el pasaje de todos? Son 40 mon.'],
    opciones: [
      { t: 'Pagar el pasaje (40 mon)', resp: ['Los seis suben a la barca, uno detrás de otro, sin hacer ruido.', 'El fondo se afloja. Alguien murmura un nombre, y después otro.'],
        recuerda: 'Se fueron los seis. La barca vuelve vacía. El fondo está más tranquilo; mi bolsillo, también.',
        ef: { huella: 2, mon: -40, fn: () => mundoSuma('calma:sumergida'), cronica: 'Pagaste el pasaje de los ahogados: el fondo de la aldea sumergida está más tranquilo.' } },
      { t: 'Que esperen', resp: ['«Entonces esperarán.» Mira el agua sin enojo. «Siempre esperan.»', 'Abajo, algo se agita con más ganas.'],
        recuerda: 'Siguen ahí. Esta noche otros dos más se unieron a la fila.',
        ef: { huella: -1, fn: () => mundoSuma('amenaza:sumergida'), cronica: 'No pagaste el pasaje de los ahogados: el fondo de la aldea sumergida se agita.' } },
    ] });
});
