/* ---------- Historia: Mil torii (F5) ----------
   · recuerdo  — las piedras de Otama (suma «Otama»): la kitsune como mujer del camino
   · lecturas  — lápida de Koharu (nombre), tablilla de cuenta, aviso de la zorra
   · perdón    — la Kitsune, si ya llevás 8 nombres: te deja contar con sus colas (cuesta 50 mon)
   · mundo vivo — la peregrina y su ofrenda: llevarla cuesta monedas y apacigua los torii; quedársela, lo contrario. */
HISTORIA_ZONAS.push(() => {
  Object.assign(LECTURAS, {
    'torii-h-lapida-koharu': { forma: 'lapida', kanji: '碑', nombre: 'koharu', lineas: [
      'Un torii pequeño, de una niña, con un nombre pintado en la viga:',
      '«Koharu. Ochocientos cuarenta.»',
      'Es el número en que se quedó. El torii siguiente no tiene nombre.'] },
    'torii-h-cuenta': { forma: 'cartel', kanji: '数', lineas: [
      'Una tablilla con marcas de cuenta, en grupos de cinco:',
      'Cada torii tiene una piedra al pie. Cada piedra, un nombre que se salvó.',
      'Sólo se cuentan los que alguien recordó dos veces.'] },
    'torii-h-zorra': { forma: 'pergamino', kanji: '狐', lineas: [
      'Un papel atado a un pilar con una cola de zorro:',
      '«Quien suba los mil torii sin ofrecer nada verá una zorra. Quien suba ofreciendo, verá a una mujer. Quien suba pidiendo no verá a nadie.»'] },
  });
  plantar('torii-00', { t: 'lectura', id: 'torii-h-lapida-koharu' }, .6);
  plantar('torii-06', { t: 'lectura', id: 'torii-h-cuenta' }, .4);
  plantar('torii-08', { t: 'lectura', id: 'torii-h-zorra' }, .8);

  recuerdoZona('torii', 'torii-04', .5, { titulo: '記憶 · 石', nombre: 'otama', lineas: [
    'Un camino de piedra, siendo niño. Una mujer te sienta a su lado.',
    '«Una piedra por cada nombre que no quieras perder. Si no las contás, las olvidás.»',
    'Contás una: «Hana». Después otra: «Mamá».',
    'Ella sonríe. Lleva una cola de zorro en el bolso, o la sombra de una.'] });

  perdon('kitsune', {
    zona: 'torii', quien: 'kitsune', si: () => nombresGanados() >= 8,
    intro: ['La zorra de nueve colas se sienta y se lame una pata. Ya no corre.', '«Me alcanzaste. Vamos con la cuenta.» Y mueve las colas, una por cada nombre que traés.'],
    pregunta: 'La kitsune espera.',
    opciones: [
      { t: 'Dejarla contar (50 mon)', dice: () => {
          const n = nombresGanados(), f = nombresNecesarios();
          return [`Cuenta con las nueve colas, una y otra vez. «${n} nombres. Hacen falta ${f}.»`, n >= f ? '«Alcanzan. La puerta de abajo se abre para quien quiera cruzarla.»' : `«Te faltan ${f - n}. Las lápidas se leen de nuevo cuantas veces quieras.»`, 'Extiende la pata. Cada torii se paga: son cincuenta monedas.'];
        }, ef: { huella: 1, mon: -50, fn: () => { mundoSet('kitsune:cuenta', true); mundoSuma('calma:torii'); }, cronica: 'La Kitsune contó tus nombres con sus colas: el Mil torii se calmó, pero cobró cincuenta monedas.' } },
      { t: 'Terminar', dice: 'La zorra te mira, ofendida. «Me hubiera gustado contarte.» Se deshace en hojas rojas.',
        ef: { huella: -2, mon: 60, fn: () => mundoSuma('amenaza:torii'), cronica: 'Acabaste con la Kitsune sin dejarla contar: el Mil torii se volvió más hostil.' } },
    ] });

  decisionNPC({ id: 'torii-peregrina', zona: 'torii', sala: 'torii-07', pref: .5, nombre: 'Peregrina', kanji: '詣', color: '#c85a4a',
    aspecto: { alto: 14, ropa: '#e6dcc8', hakama: '#9a3a2a', faja: '#c88a30', sombrero: 'kasa', colorSombrero: '#d8c8a0', piel: '#e8d4c0' },
    pregunta: ['Subo con una ofrenda de arroz y se me acabaron las fuerzas.', '¿Me la llevás hasta el altar? Pesa poco, pero la zorra pide que cada ofrenda sea cargada por manos distintas.'],
    opciones: [
      { t: 'Llevar la ofrenda', resp: ['Cargás la caja de arroz. A cada torii, pesa un poco más.', 'En el altar la dejás. La zorra no aparece, pero alguien te saca 20 mon del bolsillo.'],
        recuerda: 'Llegó la ofrenda. Gracias. Desde entonces, la senda está más tranquila.',
        ef: { huella: 2, mon: -20, fn: () => mundoSuma('calma:torii'), cronica: 'Llevaste la ofrenda de la peregrina hasta el altar: los torii se apaciguaron, aunque te costó unas monedas.' } },
      { t: 'Quedarte con el arroz', resp: ['«Es mío, entonces. Gracias por entenderlo.» Te mira como a un ladrón de poca monta.', 'El arroz vale 25 mon en el primer puesto que encuentres.'],
        recuerda: 'Cada paso que di sin ofrenda me pareció más largo. No te guardo rencor.',
        ef: { huella: -1, mon: 25, fn: () => mundoSuma('amenaza:torii'), cronica: 'Te quedaste con el arroz de la peregrina: ganaste unas monedas y los torii se volvieron hostiles.' } },
    ] });
});
