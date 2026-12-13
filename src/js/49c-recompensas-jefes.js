/* ---------- Recompensas post-victoria para jefes sin premio (F7) ----------
   Los r1 marcaron: Daimyō, Maestro, Oni de la fragua, Umibōzu, Sellado, Halconero y
   Capitán de los arcabuces caían sin recompensa visible. Hookeamos victoriaJefeG para
   agregar mon + omamori único según el jefe.
   Idempotente: el premio se da una sola vez via save.flags. */

const PREMIOS_JEFES = {
  'daimyo':            { mon: 180, omamori: 'hoja',    msg: 'El Daimyō te suelta su katana rota: el acero sigue sirviendo.' },
  'maestro':           { mon: 300, omamori: 'estrella', msg: 'En la mano del Maestro queda un astro caído: tuyo ahora.' },
  'oni-fragua':        { mon: 150, omamori: 'raiz',    msg: 'Entre las cenizas del Oni, una raíz vieja sigue entera.' },
  'umibozu':           { mon: 200, omamori: 'olas',    msg: 'Del fondo sale un collar de olas: tuyo.' },
  'sellado':           { mon: 250, omamori: 'sombra-plus', msg: 'El Sellado te deja una tinta pesada: la noche se te pega mejor.' },
  'halconero':         { mon: 120, omamori: 'cuervo',  msg: 'Del guante del Halconero cae una pluma de cuervo.' },
  'capitan-arcabuces': { mon: 140, omamori: 'kiai',    msg: 'El Capitán te deja su grito: una hachimaki roja.' },
  'tsuchigumo':        { mon: 160, omamori: 'serpiente', msg: 'Una muda de la araña queda en el suelo: tuya.' },
  'kitsune':           { mon: 220, omamori: 'jade',    msg: 'La kitsune se va dejando una piedra verde: jade del abismo.' },
  'maestro-armas':     { mon: 90,  omamori: 'descanso', msg: 'El viejo te deja su esterilla de junco: descanso a la mano.' },
  'tetsu2':            { mon: 80,  omamori: 'monje',   msg: 'Tetsu te deja su rosario: curar cuesta menos.' },
  'tetsu3':            { mon: 180, omamori: 'viudo',   msg: 'Un lienzo blanco sobre su espada: luto.' },
  'sargento':          { mon: 100, omamori: 'roca',    msg: 'El sargento se queda quieto; en su manopla, una piedra lastre.' },
  'gran-tanuki':       { mon: 100, omamori: 'koi',     msg: 'El tanuki te deja una carpa de papel: en el agua corrés más.' },
  'hermanos-ninja':    { mon: 130, omamori: 'mano',    msg: 'En el humo queda una mano de yamori de yeso.' },
};

// hierro que suelta cada jefe (total 23; los 5 niveles de la espada piden 20 sumando las 4 vetas de la Forja)
const HIERRO_JEFES = { 'gran-tanuki': 1, tetsu2: 1, sargento: 1, tsuchigumo: 1, 'madre-onibi': 1, 'kappa-dique': 1, 'hermanos-ninja': 1, 'capitan-arcabuces': 2,
  halconero: 2, 'maestro-armas': 1, daimyo: 2, 'yuki-onna': 1, 'gran-tengu': 1, 'oni-fragua': 2, tetsu3: 1, umibozu: 1, kitsune: 1, sellado: 1 };

if (typeof victoriaJefeG === 'function') {
  const _vj = victoriaJefeG;
  victoriaJefeG = function* (E, j, d) {
    yield* _vj(E, j, d);
    const hj = HIERRO_JEFES[j.id];   // hierro para forjar los niveles de la espada (50b-niveles-espada.js)
    if (hj && !save.flags['hierroj:' + j.id]) {
      save.flags['hierroj:' + j.id] = 1; save.hierroExtra = (save.hierroExtra || 0) + hj; writeSave();
      yield E.aviso('鉄', 'Hierro', `Entre los restos hay ${hj === 1 ? 'un trozo' : hj + ' trozos'} de hierro bueno. Kanemori sabría qué hacer con él.`, 3.2);
    }
    const premio = PREMIOS_JEFES[j.id];
    if (!premio) return;
    if (save.flags['premio:' + j.id]) return;
    save.flags['premio:' + j.id] = 1;
    if (typeof ganarMon === 'function' && premio.mon) ganarMon(premio.mon);
    if (premio.omamori && typeof darOmamori === 'function') darOmamori(premio.omamori);
    yield E.aviso('賞', 'Recompensa', premio.msg + ' +' + premio.mon + ' mon.', 4.2);
  };
}

/* Pantalla de créditos al ganar el final del Abismo */
const _finalDelPozo = typeof finalDelPozo === 'function' ? finalDelPozo : null;
if (_finalDelPozo) {
  finalDelPozo = function* (E) {
    yield* _finalDelPozo(E);
    // créditos
    yield E.franjas(true);
    yield E.camara(null, 1.2);
    yield E.decir(null, [
      '— — —',
      'SASURAI',
      'Rōnin sin nombre. Espada sin dueño.',
      '',
      'Gracias por caminar hasta acá.',
    ]);
    yield E.aviso('終', 'Fin', `Tiempo: ${fmtTime(save.time)} · Caídas: ${save.deaths}`, 6);
  };
}
