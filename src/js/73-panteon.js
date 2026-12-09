/* ---------- Panteón (F6): arena de jefes en orden ----------
   Modo opcional. Desde el menú de pausa: «Panteón» → arranca una tirada que te lleva al primer
   jefe del orden PANTEON_JEFES. Al vencerlo, el updatePlayer detecta el flag «jefe:<id>» y te
   teletransporta a la sala del siguiente. Si caés, se termina la tirada. Si llegás al final:
   banner + omamori único «panteon-ganador».
   save.panteon = { active, idx, intento, deaths, record (mejor idx), gano } */

const PANTEON_JEFES = [
  'capitan', 'gran-tanuki', 'kappa-dique', 'hermanos-ninja', 'tsuchigumo',
  'madre-onibi', 'capitan-arcabuces', 'halconero', 'yuki-onna', 'gran-tengu',
  'daimyo', 'tetsu2', 'oni-fragua', 'maestro-armas', 'sargento',
  'umibozu', 'kitsune', 'tetsu3', 'sellado', 'maestro',
];
const PANTEON_SALAS = {
  capitan: 'aldea-quemada', 'kappa-dique': 'arrozales-09', 'hermanos-ninja': 'ciudad-05',
  'capitan-arcabuces': 'ciudad-21', 'gran-tanuki': 'bosque-06', tsuchigumo: 'cuevas-05',
  'madre-onibi': 'cuevas-12', 'yuki-onna': 'paso-06', 'gran-tengu': 'paso-11',
  daimyo: 'muralla-12', halconero: 'muralla-07', 'maestro-armas': 'arena-01',
  sellado: 'abismo-04', tetsu2: 'bosque-19', tetsu3: 'santuario-04',
  umibozu: 'sumergida-12', sargento: 'aldea-guardia', 'oni-fragua': 'forja-09',
  kitsune: 'torii-11', maestro: 'santuario-14',
};

/* Agregar el omamori único del Panteón */
if (typeof OMAMORI !== 'undefined') {
  OMAMORI['panteon-ganador'] = { nombre: 'Corona de duelos', kanji: '冠', color: '#ffd04a', ranuras: 1, desc: 'La prueba de haber ganado el Panteón. El máximo de HP sube en 1.' };
}
/* El efecto maxHp +1 vive en 50-objetos.js: cuando la línea calcula `vida`, suma 1 si tenés
   equipado 'panteon-ganador'. Hookeamos esa calcular vida con un wrapper de om por nombre. */

function _panteonSala(idx) { return PANTEON_SALAS[PANTEON_JEFES[idx]]; }

function iniciarPanteon() {
  if (!save.panteon) save.panteon = { active: false, idx: 0, deaths: 0, record: 0, gano: false };
  save.panteon.active = true; save.panteon.idx = 0;
  // asegurar que el jefe no esté marcado como vencido para el intento
  for (const j of PANTEON_JEFES) { delete save.flags['jefe:' + j]; delete save.flags['intento:' + j]; }
  save.p_bolsa = save.bolsa; save.bolsa = null;   // guardar bolsa, en el panteon no se pierde
  const destino = _panteonSala(0); const r = rooms[destino];
  if (!r) { save.panteon.active = false; showBanner('?', 'Panteón', 'Sala inicial no encontrada.', 3); return; }
  enterRoom(destino);
  p.x = r.w / 2; p.y = r.h - 4 * TILE; p.vx = p.vy = 0; snapScarf(); snapCam();
  p.hp = p.maxHp; fade = .8; sfx('kago:vuela');
  state = 'play'; show(null);
  showBanner('冠', 'Panteón', '21 duelos seguidos. Si caés, recomenzás.', 3.6);
}

function terminarPanteon(gano) {
  save.panteon.active = false; save.panteon.record = Math.max(save.panteon.record || 0, save.panteon.idx);
  if (gano) {
    save.panteon.gano = true;
    if (typeof darOmamori === 'function') darOmamori('panteon-ganador');
    showBanner('冠', 'Panteón vencido', 'Los 21 duelos están ganados.', 4);
  } else {
    save.panteon.deaths = (save.panteon.deaths || 0) + 1;
    showBanner('敗', 'Panteón', `Caíste en el duelo ${save.panteon.idx + 1}. Record: ${save.panteon.record}.`, 3.6);
  }
  save.bolsa = save.p_bolsa || null; save.p_bolsa = null;
  writeSave();
}

/* hook en updatePlayer para avanzar el panteón */
const _updPanteon = updatePlayer;
updatePlayer = function (dt) {
  _updPanteon(dt);
  if (!save.panteon || !save.panteon.active || state !== 'play' || escena) return;
  const jefe = PANTEON_JEFES[save.panteon.idx];
  if (save.flags['jefe:' + jefe]) {
    save.panteon.idx++;
    if (save.panteon.idx >= PANTEON_JEFES.length) { terminarPanteon(true); return; }
    const sig = _panteonSala(save.panteon.idx), r = rooms[sig];
    if (!r) { terminarPanteon(false); return; }
    delete save.flags['intento:' + PANTEON_JEFES[save.panteon.idx]];
    enterRoom(sig);
    p.x = r.w / 2; p.y = r.h - 4 * TILE; p.vx = p.vy = 0; snapScarf(); snapCam();
    p.hp = Math.min(p.maxHp, p.hp + 2); fade = .8; sfx('kago:vuela');
    showBanner('次', 'Panteón', `Duelo ${save.panteon.idx + 1} de ${PANTEON_JEFES.length}: ${jefe}.`, 2.4);
  }
};

/* hook en die(): si está activo el panteón, terminar */
const _diePanteon = die;
die = function () {
  if (save.panteon && save.panteon.active) { terminarPanteon(false); _diePanteon(); return; }
  _diePanteon();
};

/* Botón «Panteón» en el menú de pausa */
(function () {
  const pausaMenu = document.querySelector('#pausaMenu .menu'); if (!pausaMenu) return;
  const btn = document.createElement('button'); btn.className = 'menu-item'; btn.id = 'btnPanteon';
  btn.textContent = '冠 Panteón';
  const antes = document.getElementById('btnTablon') || document.getElementById('btnLibreta') || document.getElementById('btnControles');
  pausaMenu.insertBefore(btn, antes || null);
  btn.onclick = () => {
    const rec = (save.panteon && save.panteon.record) || 0, g = save.panteon && save.panteon.gano;
    const msg = g ? `Ya ganaste el Panteón. Record: ${PANTEON_JEFES.length}. ¿Empezar otro?` :
                     rec > 0 ? `Tu record son ${rec} duelos. ¿Empezar el Panteón?` :
                     'El Panteón son 21 duelos seguidos. Si caés, recomenzás. ¿Empezar?';
    if (confirm(msg)) iniciarPanteon();
  };
})();

/* HUD del Panteón */
function drawPanteonHUD(g) {
  if (!save.panteon || !save.panteon.active) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.font = (9 * S) + 'px ' + SERIF; g.fillStyle = '#ffd04a';
  g.textAlign = 'right'; g.textBaseline = 'top';
  g.fillText(`冠 ${save.panteon.idx + 1}/${PANTEON_JEFES.length}`, cv.width - 4 * S, 18 * S);
  g.restore();
}
