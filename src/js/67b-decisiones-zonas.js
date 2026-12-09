/* ---------- Decisiones del mundo vivo por zona (F5) ----------
   3 decisiones por zona (11 zonas ≈ 33 decisiones nuevas), entregables como NPCS que te paran
   con una pregunta, o como objetos «escena» en los mapas. Para no tocar los .tmj, las registramos
   como NPCs generados por lookup en salas específicas vía el motor de objetos ya existente.

   Cada decisión usa decidir() de 67-mundo.js: afecta huella, mundo y crónica. Al volver a hablarles,
   recuerdan tu elección.

   Formato DECISIONES[id] = {
     sala, x, y, npc: {nombre, kanji, aspecto?},
     pregunta, opciones: [{t, ef}, {t, ef}],
   } — hookeamos NPCS y objetos al cargar la sala. */

const DECISIONES = [
  // === Bosque de bambú ===
  { id: 'bosque-lenyador', sala: 'bosque-03', npc: { id: 'd-lenyador', nombre: 'Leñador viejo', kanji: '樵', color: '#7a5a3a' },
    pregunta: 'El viejo leñador señala el claro del tanuki: «Si te cruzás con el Gran, dejale una piedra. No te comerá.»',
    opciones: [
      { t: 'Prometerle la piedra', ef: { huella: 1, mundo: { tanuki: 'tregua' }, cronica: 'Prometiste al leñador no pelear con el tanuki.', zona: 'bosque' } },
      { t: 'Decir que no', ef: { huella: -1, mundo: { tanuki: 'reto' }, cronica: 'Le dijiste al leñador que al tanuki lo vas a enfrentar.', zona: 'bosque' } },
    ] },
  { id: 'bosque-kodama', sala: 'bosque-11', npc: { id: 'd-kodama-viejo', nombre: 'Kodama viejo', kanji: '古', color: '#6a8040' },
    pregunta: 'El kodama más viejo susurra: «Cerrá la rendija del bambú al este, por favor. Soñamos cosas feas.»',
    opciones: [
      { t: 'Cerrar la rendija', ef: { huella: 2, flags: { 'bosque:calma': 1 }, cronica: 'Cerraste la rendija del bambú. Los kodama duermen.', zona: 'bosque' } },
      { t: 'Que sueñen', ef: { huella: -1, mundo: { bosque: 'inquieto' }, cronica: 'Dejaste la rendija abierta. Los kodama andan nerviosos.', zona: 'bosque' } },
    ] },
  { id: 'bosque-sombra', sala: 'bosque-15', npc: { id: 'd-shinobi-huido', nombre: 'Shinobi huido', kanji: '影', color: '#3a3038' },
    pregunta: 'Un shinobi herido se descubre: «Dejame ir. No pelearé más. Si querés mi espada, es tuya.»',
    opciones: [
      { t: 'Dejarlo ir', ef: { huella: 1, mon: -20, cronica: 'Dejaste ir al shinobi huido.', zona: 'bosque' } },
      { t: 'Tomar la espada', ef: { huella: -1, mon: 40, cronica: 'Tomaste la espada del shinobi y lo dejaste sin nada.', zona: 'bosque' } },
    ] },

  // === Cuevas del pozo ===
  { id: 'cuevas-minero', sala: 'cuevas-04', npc: { id: 'd-minero', nombre: 'Minero perdido', kanji: '鉱', color: '#5a4030' },
    pregunta: 'Un minero sin lámpara pide un farol prestado: «Yo salgo, juro que vuelvo con mon de sobra.»',
    opciones: [
      { t: 'Darle el farol', ef: { huella: 1, mundo: { 'cuevas:minero': 'prestado' }, cronica: 'Prestaste el farol al minero.', zona: 'cuevas' } },
      { t: 'Quedarte el farol', ef: { huella: -1, cronica: 'Le negaste el farol al minero. Se quedó en la oscuridad.', zona: 'cuevas' } },
    ] },
  { id: 'cuevas-arana', sala: 'cuevas-06', npc: { id: 'd-madre-arana', nombre: 'Hilos de araña', kanji: '蜘', color: '#6a4848' },
    pregunta: 'Oís una voz desde la grieta: «Soy madre. Si me dejás una tela, mi camada no te saldrá a buscar.»',
    opciones: [
      { t: 'Dejar una tela', ef: { huella: 1, mundo: { 'cuevas:aranas': 'calma' }, cronica: 'Ofreciste una tela a la madre araña.', zona: 'cuevas' } },
      { t: 'Cortar el hilo', ef: { huella: -2, mundo: { 'cuevas:aranas': 'rabia' }, cronica: 'Cortaste el hilo. La camada sale.', zona: 'cuevas' } },
    ] },
  { id: 'cuevas-onibi', sala: 'cuevas-10', npc: { id: 'd-onibi-hija', nombre: 'Onibi solita', kanji: '炎', color: '#f0a858' },
    pregunta: 'Un onibi chico flota al lado tuyo: «¿Me llevás arriba? Quiero ver a mi mamá.»',
    opciones: [
      { t: 'Llevarla', ef: { huella: 2, nombres: ['hana'], cronica: 'Llevaste al onibi chico a buscar a su madre.', zona: 'cuevas' } },
      { t: 'No podés', ef: { huella: 0, cronica: 'Le dijiste al onibi que no podías ayudarlo.', zona: 'cuevas' } },
    ] },

  // === Arrozales anegados ===
  { id: 'arrozal-campesina', sala: 'arrozales-03', npc: { id: 'd-campesina', nombre: 'Campesina', kanji: '農', color: '#8aa050' },
    pregunta: 'Una campesina te pide: «No abras la compuerta del molino hasta octubre. Si lo hacés, se nos van las aguas.»',
    opciones: [
      { t: 'Esperaré', ef: { huella: 1, flags: { 'arrozal:cuidado': 1 }, cronica: 'Prometiste no abrir la compuerta del molino antes de tiempo.', zona: 'arrozal' } },
      { t: 'No prometo nada', ef: { huella: -1, cronica: 'Le dijiste a la campesina que harás lo que quieras con la compuerta.', zona: 'arrozal' } },
    ] },
  { id: 'arrozal-kappa-chico', sala: 'arrozales-05', npc: { id: 'd-kappa-chico', nombre: 'Kappa chico', kanji: '童', color: '#70b088' },
    pregunta: 'Un kappa chico, con poca agua en el plato, te mira: «¿Me compartís un trago?»',
    opciones: [
      { t: 'Darle agua', ef: { huella: 2, mon: -10, cronica: 'Compartiste agua con un kappa chico.', zona: 'arrozal' } },
      { t: 'Decir que no', ef: { huella: -1, cronica: 'Le negaste el agua al kappa chico.', zona: 'arrozal' } },
    ] },
  { id: 'arrozal-garza', sala: 'arrozales-07', npc: { id: 'd-pescador', nombre: 'Pescador', kanji: '漁', color: '#5a6a80' },
    pregunta: 'Un pescador discute con una garza: «O vos o yo del arroz. Decidí.»',
    opciones: [
      { t: 'Espantar la garza', ef: { huella: 0, mundo: { arrozal: 'pescador' }, cronica: 'Espantaste la garza por el pescador.', zona: 'arrozal' } },
      { t: 'Dejar que coma', ef: { huella: 1, mundo: { arrozal: 'garza' }, cronica: 'Dejaste que la garza comiera. El pescador se enojó.', zona: 'arrozal' } },
    ] },

  // === Ciudad del castillo ===
  { id: 'ciudad-geisha', sala: 'ciudad-05', npc: { id: 'd-geisha', nombre: 'Geisha', kanji: '舞', color: '#d87090' },
    pregunta: 'Una geisha deja caer su abanico frente a vos: «Si lo guardás, no diga una palabra, por favor.»',
    opciones: [
      { t: 'Guardar y callar', ef: { huella: 1, nombres: ['sora'], cronica: 'Guardaste el abanico de la geisha y callaste.', zona: 'ciudad' } },
      { t: 'Entregárselo', ef: { huella: 2, cronica: 'Le devolviste el abanico. Ella bajó los ojos.', zona: 'ciudad' } },
    ] },
  { id: 'ciudad-mendigo', sala: 'ciudad-10', npc: { id: 'd-mendigo', nombre: 'Mendigo del puente', kanji: '乞', color: '#8a7a60' },
    pregunta: 'Un mendigo acurrucado te pide 30 mon: «Es para el baño público. Hace tres días.»',
    opciones: [
      { t: 'Darle 30 mon', ef: { huella: 2, mon: -30, cronica: 'Diste 30 mon al mendigo del puente.', zona: 'ciudad' } },
      { t: 'Pasar de largo', ef: { huella: -1, cronica: 'Pasaste de largo frente al mendigo.', zona: 'ciudad' } },
    ] },
  { id: 'ciudad-samurai', sala: 'ciudad-15', npc: { id: 'd-samurai-caido', nombre: 'Samurái caído', kanji: '侍', color: '#5a5a7a' },
    pregunta: 'Un samurái del clan Kuroda, herido y sin katana, te pide clemencia: «Si me matás, mi hijo es huérfano.»',
    opciones: [
      { t: 'Dejarlo ir', ef: { huella: 2, mundo: { 'ciudad:kuroda': 'piedad' }, cronica: 'Perdonaste al samurái caído. Él te lo paga adentro.', zona: 'ciudad' } },
      { t: 'Terminarlo', ef: { huella: -3, mon: 50, cronica: 'Terminaste al samurái caído. Su hijo lo recordará.', zona: 'ciudad' } },
    ] },

  // === Muralla y torre ===
  { id: 'muralla-centinela', sala: 'muralla-04', npc: { id: 'd-centinela', nombre: 'Centinela viejo', kanji: '守', color: '#5a6080' },
    pregunta: 'Un centinela viejo baja la lanza: «No quiero pelear más. Dejame cruzar al Paso si querés ganar la puerta.»',
    opciones: [
      { t: 'Dejarlo pasar', ef: { huella: 1, mundo: { 'muralla:centinela': 'cruzo' }, cronica: 'Dejaste cruzar al centinela viejo hacia el Paso.', zona: 'muralla' } },
      { t: 'Que vuelva', ef: { huella: 0, mundo: { 'muralla:centinela': 'vuelto' }, cronica: 'El centinela viejo tuvo que volver atrás.', zona: 'muralla' } },
    ] },
  { id: 'muralla-tronera', sala: 'muralla-08', npc: { id: 'd-arquero', nombre: 'Arquero perdido', kanji: '弓', color: '#7a5030' },
    pregunta: 'Un arquero te muestra una ofuda: «Ponela en la tronera siete. La gente que ve el filo pasa menos miedo.»',
    opciones: [
      { t: 'Ponerla', ef: { huella: 1, flags: { 'muralla:ofuda': 1 }, cronica: 'Clavaste la ofuda en la tronera siete.', zona: 'muralla' } },
      { t: 'Negarse', ef: { huella: 0, cronica: 'Le negaste al arquero el favor de la ofuda.', zona: 'muralla' } },
    ] },
  { id: 'muralla-halconero', sala: 'muralla-07', npc: { id: 'd-halconero-pre', nombre: 'Halconero', kanji: '鷹', color: '#7a5030' },
    pregunta: 'El Halconero te mira desde lo alto: «Tu maestro era mi hermano de armas. ¿Vas a vencerme o a hablarme?»',
    opciones: [
      { t: 'Hablarle primero', ef: { huella: 2, flags: { 'halconero:conversado': 1 }, cronica: 'Le hablaste al Halconero antes de pelear.', zona: 'muralla' } },
      { t: 'En guardia', ef: { huella: 0, cronica: 'Te pusiste en guardia sin hablar con el Halconero.', zona: 'muralla' } },
    ] },

  // === Paso nevado ===
  { id: 'paso-ermitanio', sala: 'paso-14', npc: { id: 'd-ermitanio', nombre: 'Ermitaño', kanji: '仙', color: '#a0b0c8' },
    pregunta: 'El ermitaño tras el cristal te pide: «Rezá al jizō del altar si llegás. Por mi hija. Yo ya no puedo salir.»',
    opciones: [
      { t: 'Prometer rezar', ef: { huella: 2, flags: { 'paso:ermita': 1 }, cronica: 'Prometiste rezar al jizō por la hija del ermitaño.', zona: 'paso' } },
      { t: 'No prometer', ef: { huella: 0, cronica: 'No prometiste nada al ermitaño.', zona: 'paso' } },
    ] },
  { id: 'paso-nina-copo', sala: 'paso-16', npc: { id: 'd-nina-copo', nombre: 'Niña del copo', kanji: '雪', color: '#e0e8f8' },
    pregunta: 'Una niña con un copo de nieve que no se derrite: «¿Me lo cuidás hasta la cumbre?»',
    opciones: [
      { t: 'Cuidarlo', ef: { huella: 2, nombres: ['ume'], flags: { 'paso:copo': 1 }, cronica: 'Cuidaste el copo de nieve que no se derrite.', zona: 'paso' } },
      { t: 'No podés', ef: { huella: -1, cronica: 'Le dijiste a la niña que no podías cuidar el copo.', zona: 'paso' } },
    ] },
  { id: 'paso-oso', sala: 'paso-18', npc: { id: 'd-cazador-oso', nombre: 'Cazador', kanji: '猟', color: '#5a4030' },
    pregunta: 'Un cazador te ofrece: «Traeme el pelaje del oso blanco y partimos mon.»',
    opciones: [
      { t: 'Traerlo', ef: { huella: -1, flags: { 'paso:oso': 'cazado' }, cronica: 'Prometiste traer el pelaje del oso blanco.', zona: 'paso' } },
      { t: 'No cazar al oso', ef: { huella: 1, cronica: 'Le negaste al cazador la caza del oso blanco.', zona: 'paso' } },
    ] },

  // === Santuario del maestro ===
  { id: 'santuario-discipulo', sala: 'santuario-03', npc: { id: 'd-discipulo', nombre: 'Discípulo sellado', kanji: '弟', color: '#6a5a80' },
    pregunta: 'Un discípulo de sombra, atado al sello, pide: «Cantale una nota a la flauta. Una sola. Y descanso.»',
    opciones: [
      { t: 'Tocar la nota', ef: { huella: 2, cronica: 'Le tocaste una nota al discípulo sellado. Descansó.', zona: 'santuario' } },
      { t: 'Negarse', ef: { huella: -1, cronica: 'Le negaste la nota al discípulo sellado.', zona: 'santuario' } },
    ] },
  { id: 'santuario-maestro-sello', sala: 'santuario-06', npc: { id: 'd-eco-maestro', nombre: 'Eco del Maestro', kanji: '師', color: '#c8a870' },
    pregunta: 'Oís la voz del Maestro muy lejos: «¿Vas a desenvainar la espada o a dejarla? Decilo ahora.»',
    opciones: [
      { t: 'Voy a dejarla', ef: { huella: 2, flags: { 'maestro:dejar': 1 }, cronica: 'Le prometiste al eco del Maestro dejar la espada.', zona: 'santuario' } },
      { t: 'Voy a desenvainar', ef: { huella: -1, flags: { 'maestro:desenvainar': 1 }, cronica: 'Le dijiste al eco del Maestro que vas a desenvainar.', zona: 'santuario' } },
    ] },
  { id: 'santuario-ofrenda', sala: 'santuario-11', npc: { id: 'd-jizo', nombre: 'Jizō', color: '#8a8070', kanji: '地' },
    pregunta: 'El jizō del santuario brilla apenas. ¿Dejás una ofrenda?',
    opciones: [
      { t: 'Dejar 50 mon', ef: { huella: 1, mon: -50, nombres: ['sogen'], cronica: 'Dejaste 50 mon de ofrenda en el jizō del santuario.', zona: 'santuario' } },
      { t: 'Seguir sin dejar', ef: { huella: 0, cronica: 'Pasaste por el jizō sin ofrenda.', zona: 'santuario' } },
    ] },

  // === Mil torii ===
  { id: 'torii-peregrino', sala: 'torii-03', npc: { id: 'd-peregrino', nombre: 'Peregrino', kanji: '巡', color: '#b8a068' },
    pregunta: 'Un peregrino avanza de rodillas: «Ayudame a contar hasta mil. Si me equivoco, empiezo de nuevo.»',
    opciones: [
      { t: 'Contar con él', ef: { huella: 2, cronica: 'Contaste los torii con el peregrino.', zona: 'torii' } },
      { t: 'Seguir solo', ef: { huella: 0, cronica: 'Dejaste al peregrino contando solo.', zona: 'torii' } },
    ] },
  { id: 'torii-kitsune-chico', sala: 'torii-07', npc: { id: 'd-kitsune-chico', nombre: 'Kitsune chico', kanji: '狐', color: '#d8803a' },
    pregunta: 'Un kitsune chico te muestra un acertijo: «Si mentís, me caigo. Si digo la verdad, no.»',
    opciones: [
      { t: 'Decile que miente', ef: { huella: 1, cronica: 'Le dijiste al kitsune chico que su acertijo mentía.', zona: 'torii' } },
      { t: 'Decile que es cierto', ef: { huella: -1, cronica: 'Le dijiste al kitsune chico que su acertijo era cierto. Se cayó.', zona: 'torii' } },
    ] },
  { id: 'torii-vela', sala: 'torii-10', npc: { id: 'd-mujer-vela', nombre: 'Mujer de la vela', kanji: '燭', color: '#efc868' },
    pregunta: 'Una mujer sostiene una vela que no se apaga con el viento: «¿Te la dejo para el Abismo?»',
    opciones: [
      { t: 'Aceptar la vela', ef: { huella: 1, flags: { 'torii:vela': 1 }, cronica: 'Aceptaste la vela que no se apaga para el Abismo.', zona: 'torii' } },
      { t: 'No necesitarla', ef: { huella: 0, cronica: 'Le dijiste a la mujer que no necesitabas la vela.', zona: 'torii' } },
    ] },

  // === Forja de Kanemori ===
  { id: 'forja-aprendiz', sala: 'forja-03', npc: { id: 'd-aprendiz', nombre: 'Aprendiz de Kanemori', kanji: '弟', color: '#b86040' },
    pregunta: 'El aprendiz te pide: «No le digas al maestro que uso el fuelle sin él. Me echa.»',
    opciones: [
      { t: 'Callar', ef: { huella: 1, cronica: 'Callaste lo del aprendiz y el fuelle.', zona: 'forja' } },
      { t: 'Contarle a Kanemori', ef: { huella: -1, cronica: 'Le contaste a Kanemori del aprendiz. El aprendiz fue echado.', zona: 'forja' } },
    ] },
  { id: 'forja-salamandra', sala: 'forja-06', npc: { id: 'd-salamandra', nombre: 'Salamandra vieja', kanji: '火', color: '#d85028' },
    pregunta: 'Una salamandra enorme te pide: «Dejame la última brasa. La paso a mi camada.»',
    opciones: [
      { t: 'Dejar la brasa', ef: { huella: 2, flags: { 'forja:brasa-viva': 1 }, cronica: 'Dejaste la última brasa a la salamandra vieja.', zona: 'forja' } },
      { t: 'Quedarse con la brasa', ef: { huella: -1, mon: 30, cronica: 'Te llevaste la última brasa de la forja.', zona: 'forja' } },
    ] },
  { id: 'forja-kanemori-nombre', sala: 'forja-09', npc: { id: 'd-kanemori-fin', nombre: 'Kanemori', kanji: '兼', color: '#8ab0d8' },
    pregunta: 'Kanemori te mira como si fuera la última vez: «Nombrame la espada antes de que me vaya. Un nombre. Uno solo.»',
    opciones: [
      { t: '«Nombre blanco»', ef: { huella: 1, mundo: { 'espada:nombre': 'blanco' }, cronica: 'Nombraste a la espada «nombre blanco».', zona: 'forja' } },
      { t: '«Sin nombre»', ef: { huella: 2, mundo: { 'espada:nombre': 'sin' }, cronica: 'Le dijiste a Kanemori que la espada no tiene nombre.', zona: 'forja' } },
    ] },

  // === Aldea sumergida ===
  { id: 'sumergida-ahogado', sala: 'sumergida-03', npc: { id: 'd-ahogado', nombre: 'Aldeano ahogado', kanji: '溺', color: '#4a7a7a' },
    pregunta: 'Un aldeano ahogado te pide: «Avisale a mi hija arriba que no me esté esperando. Se llama Ume.»',
    opciones: [
      { t: 'Prometer avisar', ef: { huella: 2, nombres: ['ume'], flags: { 'sumergida:aviso': 1 }, cronica: 'Prometiste avisar a Ume que su padre está abajo.', zona: 'sumergida' } },
      { t: 'No prometer', ef: { huella: -1, cronica: 'No prometiste avisar a la hija.', zona: 'sumergida' } },
    ] },
  { id: 'sumergida-anguila', sala: 'sumergida-07', npc: { id: 'd-anguila', nombre: 'Anguila vieja', kanji: '鰻', color: '#5a4848' },
    pregunta: 'Una anguila vieja habla: «Dejame en paz y te muestro el camino al umibōzu.»',
    opciones: [
      { t: 'Dejarla', ef: { huella: 1, mundo: { 'sumergida:anguila': 'libre' }, cronica: 'Dejaste a la anguila vieja. Te mostró el camino.', zona: 'sumergida' } },
      { t: 'Cortarla', ef: { huella: -1, mon: 20, cronica: 'Cortaste a la anguila vieja.', zona: 'sumergida' } },
    ] },
  { id: 'sumergida-nino-coral', sala: 'sumergida-10', npc: { id: 'd-nino-coral', nombre: 'Niño del coral', kanji: '珊', color: '#f0a0a0' },
    pregunta: 'Un niño coral pide: «Enseñame una canción. Acá no hay viento y no sé.»',
    opciones: [
      { t: 'Tocarle una nota', ef: { huella: 2, cronica: 'Le tocaste una nota al niño del coral.', zona: 'sumergida' } },
      { t: 'No sabés ninguna', ef: { huella: 0, cronica: 'Le dijiste al niño del coral que no sabías canciones.', zona: 'sumergida' } },
    ] },

  // === Abismo ===
  { id: 'abismo-eco', sala: 'abismo-02', npc: { id: 'd-eco-abismo', nombre: 'Eco sin cara', kanji: '空', color: '#5a3a70' },
    pregunta: 'El eco te habla con tu propia voz: «Si me nombrás, te disuelvo. ¿Me nombrás?»',
    opciones: [
      { t: 'Nombrarte', ef: { huella: 3, flags: { 'abismo:eco-nombrado': 1 }, cronica: 'Nombraste al eco del Abismo. Se disolvió.', zona: 'abismo' } },
      { t: 'Callar', ef: { huella: 0, cronica: 'No nombraste al eco del Abismo.', zona: 'abismo' } },
    ] },
  { id: 'abismo-hana', sala: 'abismo-03', npc: { id: 'd-hana', nombre: 'Hana', kanji: '花', color: '#efa0b8' },
    pregunta: 'Oís su voz chica: «Hermano. ¿Te quedás acá conmigo? Si te vas, me olvido otra vez.»',
    opciones: [
      { t: 'Te la llevás', ef: { huella: 2, nombres: ['hana'], flags: { 'abismo:hana': 'rescate' }, cronica: 'Te llevaste a Hana del Abismo.', zona: 'abismo' } },
      { t: 'Dejarla descansar', ef: { huella: 1, flags: { 'abismo:hana': 'descanso' }, cronica: 'Dejaste a Hana descansar en el Abismo.', zona: 'abismo' } },
    ] },

  // === Arena de los kenshi ===
  { id: 'arena-rival', sala: 'arena-01', npc: { id: 'd-kenshi-rival', nombre: 'Kenshi rival', kanji: '敵', color: '#a85060' },
    pregunta: 'Un kenshi extranjero te reta antes del Maestro: «Un duelo, sin armas filosas. Palo contra palo.»',
    opciones: [
      { t: 'Aceptar', ef: { huella: 1, mon: 80, cronica: 'Peleaste al kenshi rival con palos.', zona: 'arena' } },
      { t: 'No es momento', ef: { huella: 0, cronica: 'Dejaste al kenshi rival sin duelo.', zona: 'arena' } },
    ] },
];

/* Registrar los NPCs de decisión como NPCS y como objetos en sus salas al cargar */
function _instalarDecisiones() {
  if (typeof NPCS === 'undefined' || typeof rooms === 'undefined') return;
  for (const d of DECISIONES) {
    const npc = d.npc;
    NPCS[npc.id] = NPCS[npc.id] || {
      nombre: npc.nombre, kanji: npc.kanji, color: npc.color || C.washi, alto: 14, soloDialogo: true,
      *hablar(E) {
        if (decidido(d.id)) {
          const prev = (save.dec || {})[d.id];
          yield E.decir(npc.id, '(Ya decidiste: ' + prev + '.)');
          return;
        }
        yield E.decir(npc.id, d.pregunta);
        const i = yield E.elegir(d.opciones.map(o => o.t), '¿Qué le decís?');
        const op = d.opciones[i] || d.opciones[0];
        decidir(d.id, op.t, op.ef);
        if (op.ef.cronica) yield E.decir(null, '(' + op.ef.cronica + ')');
      },
    };
    // plantar objeto NPC en la sala si existe el room
    const r = rooms[d.sala];
    if (!r) continue;
    // buscar el piso a una columna razonable (10 del ancho)
    const w = r.nc, grid = r.grid;
    let col = Math.floor(w / 2), piso = null;
    for (let tries = 0; tries < 5; tries++) {
      const probe = col;
      for (let ry = r.nr - 1; ry > 0; ry--) {
        if ('#IQXG'.includes(grid[ry][probe]) && !('#IQXG'.includes(grid[ry - 1][probe]))) { piso = ry; break; }
      }
      if (piso !== null) { col = probe; break; }
      col = Math.min(w - 2, col + 3);
    }
    if (piso === null) continue;
    // chequear si ya está (idempotente)
    if ((r.objs || []).some(o => o.t === 'npc' && o.id === npc.id)) continue;
    (r.objs ||= []).push({ t: 'npc', id: npc.id, x: col * 16 + 8, y: piso * 16 });
  }
}
/* Correr tras buildRooms */
const _buildRoomsDec = buildRooms;
buildRooms = function () { _buildRoomsDec(); _instalarDecisiones(); };
