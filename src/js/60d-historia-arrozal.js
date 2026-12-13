/* ---------- Historia: Arrozales anegados (F5) ----------
   · recuerdo  — la fiebre de Hana (suma «Hana»)
   · lecturas  — reglas del riego, lápida de Osei (nombre), cuaderno del arrocero
   · perdón    — el Kappa del dique, si le prometiste a la campesina no abrir la compuerta antes de tiempo
   · mundo vivo — la cosecha: vender a la guardia da monedas y trae langostas; repartirla calma el campo y enoja a la Ciudad. */
HISTORIA_ZONAS.push(() => {
  Object.assign(LECTURAS, {
    'arrozal-h-ley-agua': { forma: 'cartel', kanji: '水', lineas: [
      'Un tablón de riego con las reglas del agua:',
      '«Un turno por familia. Primero el de arriba, después el de abajo. Quien abra la compuerta de noche responde por el pueblo.»'] },
    'arrozal-h-lapida-osei': { forma: 'lapida', kanji: '碑', nombre: 'osei', lineas: [
      'Una piedra en el borde del canal, cubierta de musgo:',
      '«Osei, campesina. Esperó la lluvia tres veranos. La lluvia vino el cuarto, sin ella.»'] },
    'arrozal-h-cuaderno': { forma: 'pergamino', kanji: '帳', lineas: [
      'El cuaderno de un arrocero, con la tinta corrida:',
      '«Cosecha del año del fuego: ninguna. El agua subió sola, de noche. Los de arriba dicen que alguien abrió algo en la montaña. Los de abajo ya no dicen nada.»'] },
  });
  plantar('arrozales-08', { t: 'lectura', id: 'arrozal-h-ley-agua' }, .7);
  plantar('arrozales-02', { t: 'lectura', id: 'arrozal-h-lapida-osei' }, .4);
  plantar('arrozales-13', { t: 'lectura', id: 'arrozal-h-cuaderno' }, .3);

  recuerdoZona('arrozal', 'arrozales-10', .45, { titulo: '記憶 · 熱', nombre: 'hana', lineas: [
    'Época de lluvias. Un cuarto con olor a hierbas.',
    'Hana tiene la frente caliente. Tu madre le cambia el paño y no te mira.',
    '«Si me duermo, ¿mañana te acordás de mí?», pregunta.',
    'Le prometés que sí. Es la promesa más fácil que hiciste.',
    'Hana. Tu hermana. Hana.'] });

  perdon('kappa-dique', {
    zona: 'arrozales', quien: 'kappa-dique', si: () => !!save.flags['arrozal:cuidado'],
    intro: ['El Kappa del dique se inclina, como al comienzo. El agua del plato tiembla en el borde.', 'Le prometiste a la campesina no abrir la compuerta antes de tiempo. Él lo sabe: el agua cuenta todo.'],
    pregunta: 'El kappa espera tu reverencia.',
    opciones: [
      { t: 'Inclinarte sin derramar', dice: ['Te inclinás hasta que el plato queda a tu altura y esperás. No derramás nada.', '«Hace años que nadie respeta el agua.» Levanta la cabeza. «El dique queda cerrado. Que la compuerta la abra quien deba.»'],
        ef: { huella: 2, fn: () => { mundoSuma('calma:arrozales'); mundoSuma('amenaza:sumergida'); }, cronica: 'Respetaste al Kappa del dique: los arrozales se calmaron, pero el agua retenida inunda más el pueblo hundido.' } },
      { t: 'Terminar', dice: 'El plato se vuelca. El agua corre cuesta abajo y el dique cruje. Alguien, lejos, se queja de la sequía.',
        ef: { huella: -1, mon: 50, fn: () => mundoSuma('amenaza:arrozales'), cronica: 'Derramaste el plato del Kappa: el dique se afloja y los arrozales se llenaron de alimañas.' } },
    ] });

  decisionNPC({ id: 'arrozal-cosecha', zona: 'arrozales', sala: 'arrozales-12', pref: .3, nombre: 'Hachirō', kanji: '穂', color: '#a89050',
    aspecto: { alto: 15, ropa: '#6a5a3a', hakama: '#3a3020', faja: '#a89050', sombrero: 'kasa', colorSombrero: '#c8b070', piel: '#c9a888', encorvada: true },
    pregunta: ['Soy Hachirō, arrocero. Una guardia del castillo me paga poco, pero me paga ahora.', 'Si vendo, tengo para el invierno. Si reparto el arroz entre los vecinos, comen todos menos yo. ¿Qué hago?'],
    opciones: [
      { t: 'Que venda a la guardia', resp: ['«Vendo, entonces.» Cuenta las monedas con cuidado, como quien mide una deuda.', '«Te dejo unas para vos. Un gusto.»'],
        recuerda: 'Vendí. Comimos. Los vecinos no me hablan, y las langostas vienen a buscar lo que ya no está.',
        ef: { huella: -1, mon: 40, fn: () => mundoSuma('amenaza:arrozales'), cronica: 'Hachirō vendió el arroz a la guardia: ganaste unas monedas y las langostas invadieron los arrozales hambrientos.' } },
      { t: 'Que lo reparta', resp: ['«Entonces reparto.» Llama de puerta en puerta, sin apuro.', '«La guardia se va a enojar.»'],
        recuerda: 'Repartí. Pasamos el invierno justos y juntos. En la ciudad dicen que la guardia anda de mal humor.',
        ef: { huella: 2, fn: () => { mundoSuma('calma:arrozales'); mundoSuma('amenaza:ciudad'); }, cronica: 'Hachirō repartió el arroz: los arrozales se calmaron, pero la guardia de la Ciudad se enojó y refuerza patrullas.' } },
    ] });
});
