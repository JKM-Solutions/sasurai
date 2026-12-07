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
if (/[?&]dev\b/.test(location.search)) window.dev = { resize: (w, h) => resizeCanvas(w, h), sinBanner() { banner = null; roomLabel = null; window.__sinCartel = true; }, get roomLabel() { return roomLabel; }, set roomLabel(v) { roomLabel = v; }, set fade(v) { fade = v; }, get rooms() { return rooms; }, step, sfx, audio: () => ({ ctx: actx && actx.state, suena: mus.jug.filter(r => !r.sale).map(r => r.pista + "@" + r.a.currentTime.toFixed(1) + (r.a.paused ? "(parada)" : "")).join(","), filtro: bus && Math.round(bus.musFiltro.frequency.value), tema: ambSon.tema, camas: ambSon.camas.length, rev: bus && bus.salaRev, pista: mus.pista, falta: Object.keys(mus.falta), emisores: emisores.L.map(e => e.E.cama || e.E.suceso).join(','), pisa: pisoBajoPies(), sonaron: Object.keys(ultimoSfx).join(','), log: sfxLog.slice() }), keys, pressed, get hitstop() { return hitstop; }, set hitstop(v) { hitstop = v; }, get respawnT() { return respawnT; }, camara: () => ({ x: cam.x, y: cam.y, w: VW, h: VH }), BESTIAS, drawBestia, JEFES, dibujarJefeG, get balas() { return balas; }, get jefe() { return jefe; }, get enemies() { return enemies; }, get save() { return save; }, get cur() { return cur; }, p, get escena() { return escena; }, get puertas() { return puertas; }, get monedas() { return monedas; }, get vasijas() { return vasijas; }, get npcs() { return npcs; }, get esc() { return ESC; },
  dibujar() { if (state === 'map') drawMapScreen(performance.now() / 1000); else render(performance.now() / 1000); }, get esc() { return typeof ESC !== 'undefined' ? ESC : null; },
  tileAt, isSolid, irASala, get state() { return state; }, get mapaGeo() { return mapaGeo; }, cv, dios, prefs, KEYMAP, tecla, hurtPlayer,
  ir(k, x, y) { if (escena) terminarEscena(); ESC.franjas = 0; enterRoom(k); p.x = x; p.y = y; p.vx = p.vy = 0; snapScarf(); snapCam(); } };
