/* ---------- Tintes del Paso nevado (propiedad «tinte» de la sala): la subida, de abajo hacia la cumbre ----------
   pie del paso y primeras cornisas → crepúsculo violeta · Collado/Nevero/ladera → ceniza blanca · glaciar → verde de hielo ·
   cumbre y pinos → azul profundo con estrellas bajas · alba en la cresta · bajo el hielo (cuevas) → cian oscuro. */
Object.assign(TINTES, {
  'paso-crepusculo': { sky: ['#0c1024', '#2a3050', '#8a6a88'], fog: '235,205,225', far: '#2e2c4a', far2: '#222038', mid: '#141228', grade: ['#3a2a58', '#ffc8b8'] },
  'paso-ceniza': { sky: ['#10141c', '#3a4252', '#9098a8'], fog: '200,212,228', far: '#343e50', far2: '#262e3c', mid: '#161c28', grade: ['#3a4458', '#b8c4d8'] },
  'paso-glaciar': { sky: ['#06141c', '#123242', '#3a7080'], fog: '170,240,240', far: '#1c4050', far2: '#142e3c', mid: '#0c1c28', grade: ['#1c5068', '#b8f4f0'] },
  'paso-cumbre': { sky: ['#02040e', '#0a1432', '#2c3c78'], fog: '170,190,255', far: '#1a2448', far2: '#121a38', mid: '#0a1024', grade: ['#1c2a78', '#c0ccff'] },
  'paso-hielo': { sky: ['#030c14', '#0a2434', '#1a4c5c'], fog: '140,225,240', far: '#0e2c3c', far2: '#0a2230', mid: '#061620', grade: ['#104860', '#a0eaff'] },
});
