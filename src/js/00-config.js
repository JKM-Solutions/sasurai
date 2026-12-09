/* ---------- Constantes ---------- */
const TILE = 16;
let COLS = 30, ROWS = 17, W = COLS * TILE, H = ROWS * TILE;   // tamaño de la sala actual: cambia al entrar a cada sala
const STEP = 1 / 60;
// Ritmo «medido» (como Hollow Knight): el ronin un poco más lento y flotado que antes, pero con el mismo alcance
// (alto de salto ≈ 54 px y hueco con carrera ≈ 65 px, para que todas las salas sigan pasando)
const RUN = 108, GRAV = 1200, JUMP_V = 360, MAX_FALL = 360, DASH_V = 480, DASH_T = 0.22;
// salto del ronin (ítem 13 de la ronda 3): sube flotando un poco mientras se mantiene, baja firme (caída en 15 cuadros).
// Mismo ápice (~60 px) y casi el mismo alcance (38 cuadros en el aire contra 39). ?caida=vieja vuelve a la parábola simétrica.
// JUMP_V sigue siendo el de los otros impulsos (pogo, gancho, pared) para no cambiarles el alcance.
const CAIDA_FIRME = !/[?&]caida=vieja\b/.test(location.search);
const SALTO = CAIDA_FIRME ? { v: 250, sube: .35, subeT: .3, medio: 1, baja: 1.7, corte: .65, maxCaida: 440 }
                          : { v: JUMP_V, sube: .7, subeT: .1, medio: 1, baja: 1, corte: .45, maxCaida: MAX_FALL };
// giro y frenado (ítem 7 de la ronda 4): casi sin inercia, como el Caballero (se da vuelta en 1-2 cuadros); la rampa queda
// para salir del impulso y del retroceso. ?giro=viejo vuelve a la aceleración anterior (1600 en el piso, 1000 en el aire).
const GIRO = /[?&]giro=viejo\b/.test(location.search) ? { piso: 1600, aire: 1000 } : { piso: 8000, aire: 8000 };
function gravSalto() {
  if (p.planea || p.nada) return 1;   // con el abanico abierto (corrientes) o nadando, la gravedad de siempre: si no, la corriente no te sostiene
  if (p.vy >= 0) return SALTO.baja;   // pasado el ápice: firme
  return p.jumpHeld && p.jumpT < SALTO.subeT ? SALTO.sube : SALTO.medio;
}
const GRAV_E = 1400;   // gravedad de enemigos, jefes y monedas (sus saltos ya están medidos con esta)
const SAVE_KEY = 'sasurai-save-v2', OLD_SAVE_KEY = 'sasurai-save-v1', PREF_KEY = 'sasurai-prefs', SLOTS = 3;
const SERIF = '"Shippori Mincho", "Yu Mincho", "Hiragino Mincho ProN", Georgia, serif';
const SANS = '"Zen Kaku Gothic New", "Hiragino Kaku Gothic ProN", system-ui, sans-serif';
const VIEW_H = 140;            // alto visible del mundo (≈ 8,75 tiles): zoom tipo Hollow Knight, PJ más grande
const MIN_VW = 160;            // ancho mínimo visible (pantallas verticales)
const C = {
  ink: '#16182b', washi: '#efe6d2', shu: '#c8382a', kin: '#d8a445', take: '#6f9a4c', takeHi: '#a9c27a',
  kasa: '#d6b47a', kasaLo: '#8a6a3c', kimono: '#3d4c86', kimonoHi: '#6878b4', hakama: '#232850', steel: '#e8eef5',
  oni: '#7fd6c2', oniHi: '#e4fff7', ashi: '#6a3426', ashiHi: '#a65a3e', sakura: '#efb0c0'
};
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Temas visuales por sala (paleta tipo acuarela nocturna) */
const TH = {
  aldea:    { sky: ['#07081a', '#1a1630', '#3a1f33'], fog: '214,96,64', far: '#1c1832', far2: '#141127', mid: '#0e0c1d', fg: '#030209',
              rock: '#151324', rockHi: '#25213b', edge: '#3b3456', top: '#45453a', topHi: '#5e5b4c', style: 'earth', dark: .34, rays: '255,170,120',   // pasto quemado: ceniza
              amb: { kind: 'ember', c: ['#f4a259', '#e0603e', '#ffd08a'], vx: 6, vy: -22, rate: .6, from: 'bottom' } },
  bambu:    { sky: ['#04140a', '#0c3a20', '#2a7a3c'], fog: '140,240,170', far: '#1a4830', far2: '#0d3220', mid: '#0a241a', fg: '#02100a',
              rock: '#102418', rockHi: '#1f4030', edge: '#3a6a44', top: '#4ea040', topHi: '#b4e078', style: 'earth', dark: .36, rays: '200,255,160',
              amb: { kind: 'leaf', c: ['#8fc85a', '#50a048', '#c4e68a'], vx: -10, vy: 16, rate: .55, from: 'top' } },
  castillo: { sky: ['#060818', '#151b3c', '#33396a'], fog: '196,190,232', far: '#1a1f42', far2: '#141834', mid: '#0c0e24', fg: '#03040c',
              rock: '#1a1b30', rockHi: '#2c2e4c', edge: '#4a4d7c', top: '#d9cfb6', topHi: '#f3ead3', roof: '#20233c', style: 'block', dark: .3, rays: '220,225,255',
              amb: { kind: 'petal', c: [C.sakura, '#f7cdd6'], vx: -16, vy: 15, rate: .5, from: 'top' } },
  cueva:    { sky: ['#020814', '#08203a', '#0a4870'], fog: '80,220,200', far: '#082034', far2: '#061826', mid: '#04121e', fg: '#01060a',
              rock: '#0a1a28', rockHi: '#1a3448', edge: '#2e5e74', top: '#20786c', topHi: '#64d4bc', style: 'cave', dark: .62, rays: null,
              amb: { kind: 'spore', c: ['#70dcc0', '#40b094'], vx: 3, vy: -5, rate: .4, from: 'any' } },
  templo:   { sky: ['#0a0406', '#1c0b10', '#2e1217'], fog: '230,150,90', far: '#200d12', far2: '#18090d', mid: '#110608', fg: '#040102',
              rock: '#190e0d', rockHi: '#33201a', edge: '#55332a', top: '#7a3a2a', topHi: '#c46a4a', style: 'wood', dark: .5, rays: '255,190,130',
              amb: { kind: 'petal', c: [C.sakura, C.kin], vx: -8, vy: 12, rate: .32, from: 'top' } },
  // biomas nuevos del mapa completo (paleta provisoria: el arte propio de cada uno viene después)
  arrozal:  { sky: ['#10220a', '#3a5a1a', '#7ea030'], fog: '220,240,120', far: '#245824', far2: '#184018', mid: '#0e2410', fg: '#041008',
              rock: '#1a2814', rockHi: '#304418', edge: '#4e6a22', top: '#88b038', topHi: '#dcf088', style: 'earth', dark: .28, rays: '250,240,140',
              amb: { kind: 'ember', c: ['#e0ff80', '#b0e858', '#faf8a8'], vx: 4, vy: -4, rate: .45, from: 'any' } },
  ciudad:   { sky: ['#0a0620', '#1e1050', '#5a2070'], fog: '255,170,255', far: '#2e1860', far2: '#1c0e40', mid: '#140a28', fg: '#06030e',
              rock: '#1c1428', rockHi: '#34224a', edge: '#5e3870', top: '#4a2a4a', topHi: '#c870a0', roof: '#20183a', style: 'wood', dark: .32, rays: '255,140,200',
              amb: { kind: 'leaf', c: ['#d8405a', '#f07080', '#b02838'], vx: -12, vy: 14, rate: .4, from: 'top' } },
  dojo:     { sky: ['#0c0806', '#22160e', '#4a2e18'], fog: '240,200,150', far: '#2a1c12', far2: '#20150e', mid: '#140d08', fg: '#060302',
              rock: '#22160e', rockHi: '#3a2818', edge: '#5a3e24', top: '#8a6a40', topHi: '#d0a868', style: 'wood', dark: .28, rays: '255,210,150',
              amb: { kind: 'spore', c: ['#e8c890', '#c8a070'], vx: 2, vy: -3, rate: .25, from: 'any' } },
  minas:    { sky: ['#0a0302', '#1e0806', '#3a1008'], fog: '255,120,60', far: '#1e0a08', far2: '#160706', mid: '#0e0504', fg: '#040101',
              rock: '#1a0e0c', rockHi: '#2e1a14', edge: '#5a2a18', top: '#6a2e18', topHi: '#e0602a', style: 'cave', dark: .58, rays: null,
              amb: { kind: 'ember', c: ['#ff9040', '#ff5a20', '#ffd080'], vx: 3, vy: -26, rate: .55, from: 'bottom' } },
  nieve:    { sky: ['#1a2840', '#5088b0', '#b0d8f0'], fog: '240,250,255', far: '#4a6a90', far2: '#3a5078', mid: '#20304e', fg: '#0a101c',
              rock: '#28384e', rockHi: '#4a5c78', edge: '#788aa8', top: '#eaf2fa', topHi: '#ffffff', style: 'earth', dark: .18, rays: '240,250,255',
              amb: { kind: 'petal', c: ['#ffffff', '#f0f8ff', '#d8e8fa'], vx: -14, vy: 22, rate: .8, from: 'top' } },
  sumergida:{ sky: ['#020a20', '#04304a', '#0a60a0'], fog: '60,200,255', far: '#0a2c50', far2: '#061e38', mid: '#031024', fg: '#01040a',
              rock: '#0a1c30', rockHi: '#1a3a54', edge: '#28688a', top: '#209090', topHi: '#70e8d4', style: 'cave', dark: .50, rays: '100,230,255',
              amb: { kind: 'spore', c: ['#80f0ff', '#40c0e0'], vx: 1, vy: -14, rate: .5, from: 'bottom' } },
  tinta:    { sky: ['#0a0414', '#1a0a2a', '#2e1448'], fog: '220,160,255', far: '#1a0a28', far2: '#140820', mid: '#0a0414', fg: '#000000',
              rock: '#140a1c', rockHi: '#2a1a38', edge: '#5e3a74', top: '#301a3a', topHi: '#f0d8f8', roof: '#0a0514', style: 'cave', dark: .50, rays: null,
              amb: { kind: 'spore', c: ['#e8d8ff', '#a070d8', '#d82860'], vx: 0, vy: -6, rate: .4, from: 'any' } },
  torii:    { sky: ['#12040a', '#2e0a14', '#5a1820'], fog: '255,140,110', far: '#3a0e16', far2: '#2a0a10', mid: '#18060a', fg: '#060102',
              rock: '#1e0a0c', rockHi: '#361418', edge: '#7a2a26', top: '#c8402e', topHi: '#f08a5a', style: 'wood', dark: .3, rays: '255,170,120',
              amb: { kind: 'leaf', c: ['#e8b040', '#d0503a', '#f0d080'], vx: -10, vy: 12, rate: .4, from: 'top' } }
};
