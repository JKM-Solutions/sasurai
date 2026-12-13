/* ---------- Historia: Arena de los kenshi (F5) — los kenshi muertos ----------
   Lore: el dōjō de Sōzen lleva la cuenta de todos los que perdieron el «cuarto golpe». No murieron en la arena: se quedaron
   en el registro, sin filo y con una cruz al lado. Jūzō (el Maestro de armas) es su mejor alumno.
   · recuerdo  — el duelo de práctica (suma «Jūzō»)
   · lecturas  — lápida de Ryōta (nombre), el registro de duelos, las armas de los vencidos
   · perdón    — el Maestro de armas, si viste el recuerdo del dōjō: bajar la espada en el cuarto golpe
   · mundo vivo — el cobrador de apuestas: apostar por vos paga el triple si ganás; no apostar es lo que haría un kenshi. */
HISTORIA_ZONAS.push(() => {
  Object.assign(LECTURAS, {
    'arena-h-lapida-ryota': { forma: 'lapida', kanji: '碑', nombre: 'ryota', lineas: [
      'Una lápida en el borde de las gradas, con un golpe grabado en lugar de la fecha:',
      '«Ryōta. Tres golpes aguantó. El cuarto lo vio venir.»',
      'Debajo, marcas de tiza: alguien cuenta cuántos lo intentaron. Van noventa y uno.'] },
    'arena-h-registro': { forma: 'pergamino', kanji: '帳', lineas: [
      'El registro de duelos del dōjō. Páginas y páginas de nombres con una sola cruz al lado.',
      '«Los kenshi que perdieron no mueren en la arena. Se quedan: el dōjō los recuerda así.»',
      'Las últimas cruces son recientes.'] },
    'arena-h-armas': { forma: 'cartel', kanji: '武', lineas: [
      'Las armas de los vencidos, colgadas de la pared por orden de llegada.',
      'Ninguna tiene filo. Todas fueron afiladas por alguien que sabía que no iban a usarse.',
      'Una, más corta que las otras, lleva una cinta roja.'] },
  });
  plantar('arena-02', { t: 'lectura', id: 'arena-h-lapida-ryota' }, .15);
  plantar('arena-00', { t: 'lectura', id: 'arena-h-registro' }, .8);
  plantar('arena-03', { t: 'lectura', id: 'arena-h-armas' }, .5);

  recuerdoZona('arena', 'arena-00', .3, { titulo: '記憶 · 道場', nombre: 'juzo', lineas: [
    'El dōjō de Sōzen, a la hora del té. Tu maestro y Sōzen juegan un duelo de práctica.',
    'Kōgetsu pierde a propósito. Sōzen lo sabe. Los dos fingen.',
    'Un alumno joven, Jūzō, anota el resultado y no dice nada.',
    'Después, en el camino, el maestro te dice: «Aprendé a perder cuando hace falta ganar otra cosa.»'] });

  const pagar = perdon('maestro-armas', {
    zona: 'arena', quien: 'maestro-armas', si: () => recuerdoVisto('arena'),
    intro: ['El Maestro de armas deja caer las tres armas. Respira como quien terminó una carrera larga.', 'Podrías darle el cuarto golpe, el que él nunca dio. O podrías no darlo.'],
    pregunta: 'El Maestro de armas espera.',
    opciones: [
      { t: 'Bajar la espada', dice: ['Bajás la espada a medio camino. Él lo ve. Los dos fingen que no.', '«Kōgetsu te enseñó eso.» Se ríe, cansado. «Nunca me ganó. Siempre me dejó ganar. Hacé lo mismo con quien te siga.»'],
        ef: { huella: 2, mon: -40, fn: () => mundoSuma('calma:arena'), cronica: 'Bajaste la espada en el cuarto golpe: la Arena se calmó, y pagaste una apuesta que nadie te pidió.' } },
      { t: 'Terminar', dice: 'El cuarto golpe cae. En el registro, alguien agrega una cruz más.',
        ef: { huella: -1, mon: 70, fn: () => mundoSuma('amenaza:arena'), cronica: 'Diste el cuarto golpe al Maestro de armas: la Arena se volvió más dura y sumaste una cruz al registro.' } },
    ] });
  // la apuesta se cobra al ganarle al Maestro de armas (haya o no perdón)
  PERDONES['maestro-armas'] = function* (E, j) {
    if (save.flags['arena:apuesta'] && !save.flags['arena:cobrada']) {
      save.flags['arena:cobrada'] = true; save.mon = (save.mon || 0) + 75; sfx('bolsa');
      yield E.aviso('金', 'La apuesta se cobra', 'El cobrador te paga 75 mon: ganaste.', 3);
    }
    yield* pagar(E, j);
  };

  decisionNPC({ id: 'arena-apuesta', zona: 'arena', sala: 'arena-02', pref: .75, nombre: 'Cobrador', kanji: '賭', color: '#a8903a',
    aspecto: { alto: 14, ancho: 1.1, ropa: '#6a5a2a', hakama: '#2a2412', faja: '#c8a030', sombrero: 'jingasa', piel: '#d0b080' },
    pregunta: ['Recibo apuestas sobre el duelo del Maestro de armas. Por vos pagan tres a uno: nadie cree que le ganes.', 'Entrás con 25 mon. Si ganás, te devuelvo 75. Si no, ya sabés.'],
    opciones: [
      { t: 'Apostar 25 mon por mí', resp: ['«Registrado.» Anota tu nombre… o la ausencia de uno. «Un rōnin sin nombre. Eso paga el doble en el cartel.»', 'Te mira con respeto, o con hambre.'],
        recuerda: 'Tu apuesta está anotada. Ganá, así me quedo tranquilo.',
        ef: { huella: 0, mon: -25, flags: { 'arena:apuesta': 1 }, fn: () => mundoSuma('amenaza:arena'), cronica: 'Apostaste 25 mon por vos en la Arena: si le ganás al Maestro de armas cobrás 75, pero los apostadores te vigilan y la Arena se puso más tensa.' } },
      { t: 'No apostar', resp: ['«Un kenshi de verdad no apuesta.» Parece decepcionado. «Eso dicen.»', 'Guarda el cuaderno.'],
        recuerda: 'No apostaste. A veces me pregunto si no es lo más inteligente.',
        ef: { huella: 1, cronica: 'Rechazaste apostar en la Arena: un kenshi de verdad no apuesta.' } },
    ] });
});
