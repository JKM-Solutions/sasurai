// Tomas del tráiler. f = cuadros a 30 fps. pol(f, s): s = sub-paso (0 o 1) de cada cuadro; apretar sólo en s === 0.
const camina = (dir = 'right', saltoCada = 0, desde = 0) => `(f, s) => ({ k: ['${dir}'${saltoCada ? `, ...(f % ${saltoCada} < 9 && f > ${desde} ? ['jump'] : [])` : ''}], p: ${saltoCada ? `(s === 0 && f % ${saltoCada} === 0 && f > ${desde}) ? ['jump'] : []` : '[]'} })`;
const lucha = (dir) => `(f, s) => ({ lucha: true, k: ${dir ? `['${dir}']` : '[]'} })`;
const pelea = `(f, s) => ({ lucha: true })`;
export const TOMAS = [
  // --- la vuelta
  { n: '01-camino', sala: 'camino-del-exilio', f: 210, cartel: true, pol: camina('right', 34, 24) },
  { n: '02-torii', sala: 'aldea-torii-caido', tx: 3, ty: 11, f: 150, pol: camina('right', 40, 30) },
  { n: '03-cementerio', sala: 'aldea-cementerio', tx: 3, ty: 14, f: 165, pol: camina('right', 26, 20) },
  // --- la guardia
  { n: '04-calle', sala: 'calle-de-los-artesanos', tx: 24, ty: 12, f: 240, pol: lucha('right') },
  { n: '05-emboscada', sala: 'aldea-mercado', tx: 39, ty: 14, f: 330, prep: `dev.p.x = 51 * 16 + 4; dev.p.y = 15 * 16 - dev.p.h; dev.p.face = 1;`, pol: `(f, s) => (f < 18 ? { k: ['right'] } : { lucha: true, k: ['right'] })` },
  { n: '06-kiai', sala: 'bodegas-de-sake', tx: 7, ty: 14, f: 105, prep: `dev.p.ki = 99; dev.p.face = 1;`, pol: `(f, s) => (f === 25 && s === 0 ? { p: ['ki'] } : f > 50 ? { lucha: true } : {})` },
  { n: '07-cura', sala: 'aldea-entrada', tx: 14, ty: 14, f: 75, prep: `dev.p.ki = 99; dev.p.hp = 2;`, pol: `(f, s) => (f > 6 ? { k: ['ki'] } : {})` },
  { n: '08-molino', sala: 'molino-de-agua', tx: 17, ty: 28, f: 120, pol: `(f, s) => ({ k: f < 30 ? ['left', 'jump'] : f < 60 ? ['left'] : ['left', 'jump'], p: s === 0 && (f === 1 || f === 62) ? ['jump'] : [] })` },
  { n: '09-campana', sala: 'campanario', tx: 11, ty: 3, f: 90, prep: `dev.p.face = 1;`, pol: `(f, s) => ({ k: f > 6 && f < 9 ? ['right'] : [], p: s === 0 && f > 12 && f % 16 === 0 ? ['attack'] : [] })` },
  // --- los jefes de la aldea
  { n: '10-sargento', sala: 'aldea-guardia', f: 420, cartel: true, pol: pelea },
  { n: '11-capitan', sala: 'aldea-quemada', tx: 22, ty: 13, f: 480, pol: pelea },
  // --- el mundo
  { n: '12-bambu', sala: 'bosque-11', f: 90, pol: lucha('right') },
  { n: '13-arrozal', sala: 'arrozales-10', f: 90, pol: lucha('right') },
  { n: '14-ciudad', sala: 'ciudad-06', f: 90, pol: lucha('right') },
  { n: '15-muralla', sala: 'muralla-03', f: 90, pol: lucha('right') },
  { n: '16-cueva', sala: 'cuevas-04', f: 90, pol: lucha('right') },
  { n: '17-nieve', sala: 'paso-04', f: 90, pol: lucha('right') },
  { n: '18-forja', sala: 'forja-02', f: 90, pol: lucha('right') },
  { n: '19-sumergida', sala: 'sumergida-04', f: 90, pol: lucha('right') },
  { n: '20-santuario', sala: 'santuario-02', f: 90, pol: lucha('right') },
  { n: '21-torii', sala: 'torii-02', f: 90, pol: lucha('right') },
  { n: '22-abismo', sala: 'abismo-02', f: 90, pol: lucha('right') },
  // --- jefes del mundo (con su cartel)
  { n: '23-tengu', sala: 'paso-11', f: 360, pol: pelea },
  { n: '24-kitsune', sala: 'torii-11', f: 360, pol: pelea },
  { n: '25-oni', sala: 'forja-09', f: 360, pol: pelea },
  // --- final: el camino a la montaña
  { n: '26-montana', sala: 'torii-00', f: 180, pol: `(f, s) => ({ k: f < 30 ? [] : ['right'] })` },
];
