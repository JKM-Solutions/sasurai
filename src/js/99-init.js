/* ---------- Inicio ---------- */
migrateOldSave();
fit();
setupWorld(false);
refreshTitle(); show('title');
if (document.fonts) {
  Promise.all([document.fonts.ready, document.fonts.load(`700 20px ${SERIF}`, '鶴居刀浪Sasurai'), document.fonts.load(`400 12px ${SANS}`, 'Pulsá')]).then(() => { invalidateArt(); }).catch(() => {});
}
requestAnimationFrame(frame);
// ?dev: acceso al estado para pruebas automáticas (no cambia nada del juego)
if (/[?&]dev\b/.test(location.search)) window.dev = { rooms, step, keys, pressed, get hitstop() { return hitstop; }, set hitstop(v) { hitstop = v; }, get respawnT() { return respawnT; }, BESTIAS, drawBestia, JEFES, dibujarJefeG, get balas() { return balas; }, get jefe() { return jefe; }, get enemies() { return enemies; }, get save() { return save; }, get cur() { return cur; }, p, get escena() { return escena; }, get puertas() { return puertas; }, get monedas() { return monedas; }, get vasijas() { return vasijas; }, get npcs() { return npcs; }, get esc() { return ESC; },
  ir(k, x, y) { enterRoom(k); p.x = x; p.y = y; p.vx = p.vy = 0; snapScarf(); snapCam(); } };
