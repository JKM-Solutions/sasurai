/* ---------- 5 niveles de espada (F4) — reescrito 2026-12-12 (agente JEFES) ----------
   save.espadaNivel va 1..5 (se conserva la clave: las partidas viejas siguen valiendo).
   Nivel  nombre        daño   alcance (px, acumulado)   cómo se gana (lo forja Kanemori, el fantasma de la Forja)
     1    hierro  鉄    ×1,00      0                      inicial
     2    hueso   骨    ×1,15     +2                      2 hierros
     3    acero   鋼    ×1,30     +4                      4 hierros + haber vencido al Capitán de los arcabuces
     4    luna    月    ×1,50     +7                      6 hierros + haber vencido al Oni de la fragua
     5    estrella 星   ×1,75    +10                      8 hierros + haber vencido al Maestro
   Hierros: las 4 vetas de la Forja (save.hierro) + los que sueltan los jefes (save.hierroExtra, ver 49c-recompensas-jefes.js)
   menos los ya gastados (save.hierroGastado). El «hierro de estrella» de Kanemori (cuatro vetas = +1 daño) no se toca.
   El daño no entero se acumula (save.espadaAcc): ×1,15 son +1 de daño cada ~7 tajos; ningún HP queda fraccionario.
   El alcance extra es una franja delante del tajo lateral (como la naginata de 71g-escuelas-espada.js). */

const NIVELES_ESPADA = [
  { id: 'hierro',  nombre: 'Hierro',  kanji: '鉄', mult: 1,    alcance: 0,  hierros: 0, jefe: null },
  { id: 'hueso',   nombre: 'Hueso',   kanji: '骨', mult: 1.15, alcance: 2,  hierros: 2, jefe: null },
  { id: 'acero',   nombre: 'Acero',   kanji: '鋼', mult: 1.3,  alcance: 4,  hierros: 4, jefe: 'capitan-arcabuces', jefeN: 'el Capitán de los arcabuces' },
  { id: 'luna',    nombre: 'Luna',    kanji: '月', mult: 1.5,  alcance: 7,  hierros: 6, jefe: 'oni-fragua', jefeN: 'el Oni de la fragua' },
  { id: 'estrella', nombre: 'Estrella', kanji: '星', mult: 1.75, alcance: 10, hierros: 8, jefe: 'maestro', jefeN: 'el Maestro' },
];
const nivelEspada = () => Math.max(1, Math.min(5, (save && save.espadaNivel) || 1));
const hierrosLibres = () => (save.hierro || 0) + (save.hierroExtra || 0) - (save.hierroGastado || 0);
if (typeof save !== 'undefined' && !save.espadaNivel) save.espadaNivel = 1;

/* Daño: lo que ya hizo damageEnemy (1, +1 por hoja pesada / hierro de estrella) × el multiplicador del nivel */
const _dmgEspada = damageEnemy;
damageEnemy = function (e, dir, aim) {
  const hpAntes = e ? e.hp : 0;
  _dmgEspada(e, dir, aim);
  if (!e || e.hp >= hpAntes || e.bloqueo || !e.alive) return;
  const N = NIVELES_ESPADA[nivelEspada() - 1];
  if (N.mult > 1) {
    save.espadaAcc = (save.espadaAcc || 0) + (hpAntes - e.hp) * (N.mult - 1);
    const extra = Math.floor(save.espadaAcc + 1e-9);
    if (extra > 0) { save.espadaAcc -= extra; e.hp -= extra; }
  }
  if (nivelEspada() >= 4) hitstop = Math.max(hitstop, .07);
  if (nivelEspada() >= 5) shake = Math.max(shake, .2);
  if (e.hp <= 0) matarEnemigo(e, dir);
};

/* Alcance: franja extra delante del tajo lateral */
const _updNivEsp = updatePlayer;
updatePlayer = function (dt) {
  _updNivEsp(dt);
  const N = NIVELES_ESPADA[nivelEspada() - 1];
  if (!N.alcance || p.atkT <= 0 || p.atkDir !== 'side' || !p.hitSet) return;
  const hb = { x: p.face > 0 ? p.x + p.w + 20 : p.x - 20 - N.alcance, y: p.y - 4, w: N.alcance, h: p.h + 7 };
  for (const e of enemies) {
    if (!e.alive || p.hitSet.has(e) || !overlap(hb, e)) continue;
    p.hitSet.add(e); damageEnemy(e, p.face, 'side');
  }
};

/* Kanemori forja el nivel siguiente (se suma a lo que ya dice 63-personajes-zonas.js) */
if (typeof NPCS !== 'undefined' && NPCS.kanemori) {
  const _hablarKane = NPCS.kanemori.hablar;
  NPCS.kanemori.hablar = function* (E, n, vez) {
    yield* _hablarKane(E, n, vez);
    const nv = nivelEspada(); if (nv >= 5) return;
    const sig = NIVELES_ESPADA[nv], libres = hierrosLibres();
    if (sig.jefe && !save.flags['jefe:' + sig.jefe]) {
      if (!save.flags['dicho:espada' + (nv + 1)]) { save.flags['dicho:espada' + (nv + 1)] = 1; yield E.decir('kanemori', [`Una hoja de ${sig.nombre.toLowerCase()} pide más que hierro: pide haber vencido a ${sig.jefeN}.`, `Cuando lo hagas, traeme ${sig.hierros} hierros.`]); }
      return;
    }
    if (libres < sig.hierros) {
      yield E.decir('kanemori', [`Para la hoja de ${sig.nombre.toLowerCase()} necesito ${sig.hierros} hierros. Tenés ${Math.max(0, libres)}.`, 'Los jefes caídos dejan hierro; las vetas de acá, también.']);
      return;
    }
    yield E.decir('kanemori', [`${sig.hierros} hierros. Alcanza.`, `Dame la espada. La hoja de ${sig.nombre.toLowerCase()}…`, '…Listo. Cortá limpio.']);
    save.hierroGastado = (save.hierroGastado || 0) + sig.hierros; save.espadaNivel = nv + 1; writeSave();
    yield E.aviso(sig.kanji, `Hoja de ${sig.nombre.toLowerCase()} · nivel ${nv + 1}`, `Daño ×${sig.mult.toString().replace('.', ',')}, alcance +${sig.alcance} px.`, 4);
  };
}

/* HUD: kanji del nivel de la hoja, debajo del selector de herramientas (71e) */
function drawEspadaNivelHUD(g) {
  if (typeof state !== 'undefined' && state !== 'play') return;
  const N = NIVELES_ESPADA[nivelEspada() - 1];
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const x = cv.width - 2 * S, y = 58 * S;
  g.fillStyle = 'rgba(14,16,30,.75)'; g.fillRect(x - 44 * S, y - 7 * S, 44 * S, 14 * S);
  g.font = (11 * S) + 'px ' + SERIF; g.fillStyle = C.kin; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText(N.kanji, x - 42 * S, y);
  g.font = (8 * S) + 'px ' + SERIF; g.fillStyle = C.steel; g.textAlign = 'right';
  g.fillText('剣 ' + nivelEspada() + '/5', x - 2 * S, y);
  g.restore();
}
