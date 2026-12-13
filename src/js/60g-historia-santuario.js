/* ---------- Historia: Santuario del maestro (F5) — aquí vuelve el maestro en los finales ----------
   · recuerdo  — el voto de los guardianes (suma «Kōgetsu»)
   · lecturas  — lápida de Shinobu (nombre), el voto escrito, la escoba
   · perdón    — Tetsu, duelo 3: tenderle la mano o dejarlo. Esto DECIDE lo que 67-mundo lee: decidido('tetsu:3') = 'perdonado' | 'vencido'
   · mundo vivo — la campana de Shinobu: tocarla da paz al santuario, pero se oye hasta la Ciudad.
   · finales   — HIST.maestroVuelve(E, final): el maestro aparece en los tres finales (40b-finales.js). */
HISTORIA_ZONAS.push(() => {
  Object.assign(LECTURAS, {
    'santuario-h-lapida-shinobu': { forma: 'lapida', kanji: '碑', nombre: 'shinobu', lineas: [
      'Una lápida junto a la campana, con la cuerda enrollada al pie:',
      '«Shinobu, sacerdotisa. La noche del fuego tocó la campana hasta que la cuerda se cortó. Después siguió con las manos.»',
      'En el bronce quedan dos marcas de palma.'] },
    'santuario-h-voto': { forma: 'pergamino', kanji: '誓', lineas: [
      'Un rollo con el voto de los guardianes del pozo, en letras de muchas manos:',
      '«Quien guarde el pozo no lo nombrará. Quien lo abra lo nombrará. El sello se renueva con un nombre dado sin engaño. Ninguno dado por miedo cuenta.»',
      'En el margen, con la letra del maestro: «Ni por amor, tampoco.»'] },
    'santuario-h-escoba': { forma: 'cartel', kanji: '箒', lineas: [
      'Una escoba apoyada en el pilar del patio. El palo está gastado donde se agarra.',
      'Una tablilla colgada: «Primero aprendé a no romper nada. — K.»'] },
  });
  plantar('santuario-09', { t: 'lectura', id: 'santuario-h-lapida-shinobu' }, .3);
  plantar('santuario-10', { t: 'lectura', id: 'santuario-h-voto' }, .5);
  plantar('santuario-03', { t: 'lectura', id: 'santuario-h-escoba' }, .85);

  recuerdoZona('santuario', 'santuario-07', .4, { titulo: '記憶 · 誓い', nombre: 'kogetsu', lineas: [
    'Una tarde de otoño en el patio del santuario. El maestro te enseña el shakuhachi.',
    '«El pozo no tiene fondo», dice. «Tiene hambre.»',
    '«Si alguna vez lo oís llamarte, no contestes. Lo que contesta, se queda.»',
    'Tenés quince años y pensás que es un cuento. Asentís.'] });

  perdon('tetsu3', {
    zona: 'santuario', quien: 'tetsu',
    intro: ['Tetsu baja la espada. Está de rodillas sobre el puente, el mismo donde te esperó la noche del exilio.', 'No tiene con qué seguir. Tampoco te lo pide.'],
    pregunta: 'Tetsu espera.',
    opciones: [
      { t: 'Tenderle la mano', dice: ['Tetsu mira tu mano durante mucho rato.', '«No me la merezco. Pero la agarro.» Se levanta con dificultad. «Me quedo de guardia. De la puerta de abajo. Para lo que venga.»'],
        ef: { huella: 3, fn: () => { decidir('tetsu:3', 'perdonado', { zona: 'santuario', cronica: 'Tetsu se quedó de guardia en el pozo.' }); mundoSuma('amenaza:santuario'); }, cronica: 'Le tendiste la mano a Tetsu: se queda de guardia, pero herido, y el puente del santuario ya no se defiende solo.' } },
      { t: 'Dejarlo en el suelo', dice: 'Pasás a su lado. Tetsu no levanta la vista. «Andá, entonces», dice. «Yo ya perdí.»',
        ef: { huella: -1, fn: () => decidir('tetsu:3', 'vencido', { zona: 'santuario', cronica: 'Tetsu quedó vencido en el puente.' }), cronica: 'Dejaste a Tetsu vencido en el puente, sin decirle nada.' } },
    ] });

  decisionNPC({ id: 'santuario-campana', zona: 'santuario', sala: 'santuario-08', pref: .5, nombre: 'Monje barrendero', kanji: '掃', color: '#8a8aa0',
    aspecto: { alto: 15, ropa: '#6a6a7a', hakama: '#3a3a48', faja: '#8a8aa0', sombrero: 'kasa', colorSombrero: '#a0a0b0', piel: '#d0b898', encorvada: true },
    pregunta: ['Barro el patio todos los días. Nadie viene; lo barro igual.', 'Quisiera tocar la campana una vez por Shinobu. Suena hasta el castillo. ¿La toco?'],
    opciones: [
      { t: 'Que la toque', resp: ['El bronce suena una vez, grave, largo. Los sellos de papel dejan de temblar.', '«Gracias. Ahora sí.» Y sigue barriendo.'],
        recuerda: 'Tocada. Los sellos descansan. Abajo, en la ciudad, parece que alguien escuchó.',
        ef: { huella: 1, fn: () => { mundoSuma('calma:santuario'); mundoSuma('amenaza:ciudad'); }, cronica: 'El monje tocó la campana de Shinobu: el santuario se calmó, pero el sonido llegó a la Ciudad y la guardia salió a ver qué era.' } },
      { t: 'Que no, es peligroso', resp: ['«Tenés razón. Hay cosas que hay que dejar dormidas.»', 'Vuelve a barrer. Se le nota en la espalda.'],
        recuerda: 'No la toqué. A veces me quedo mirándola un rato. Barro más fuerte.',
        ef: { huella: -1, cronica: 'Le dijiste al monje que no tocara la campana de Shinobu.' } },
    ] });

  // el maestro vuelve en el final: tres tonos (40b-finales.js llama a esto si existe)
  HIST.maestroVuelve = function* (E, final) {
    if (final === 'nombres') {
      yield E.decir('maestro', ['Escucho mi nombre. Hace tiempo que nadie me lo decía.', '«Kōgetsu.» Qué bien suena dicho por alguien que ya no lo necesita.', 'Soltá la espada. Ya no tiene nada que sostener.', 'Perdoná la escoba. Era lo único que sabía darte.']);
    } else if (final === 'desenvainar') {
      yield E.decir('maestro', ['Hijo.', 'Ya no tengo manos para sostenerlo. Las tuyas son más firmes que las mías.', 'Esto sí te lo pedí. Es lo único que no quería pedirte.']);
    } else {
      yield E.decir(null, 'Por un momento sentís una mano sobre el hombro. No hay nadie. Después ya no la sentís.');
    }
  };
});
