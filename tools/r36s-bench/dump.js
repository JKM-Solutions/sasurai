(() => {
  const R = __r36, ops = R.ops.slice(), cv = new Map(), src = new Map();
  const mainId = R.idOf(dev.cv);
  for (const o of ops) { if (o.c) { const c = R.objs[o.c - 1]; if (!cv.has(o.c)) cv.set(o.c, [c.width, c.height]); }
    if (o.op === 'drawImage' && o.a[0] && o.a[0].s) src.set(o.a[0].s, 1); }
  const srcs = {};
  for (const id of src.keys()) {
    const o = R.objs[id - 1]; let w = o.width || o.naturalWidth, h = o.height || o.naturalHeight, url;
    if (o instanceof HTMLCanvasElement) url = o.toDataURL('image/png');
    else { const t = document.createElement('canvas'); t.width = w; t.height = h; t.getContext('2d').drawImage(o, 0, 0); url = t.toDataURL('image/png'); }
    srcs[id] = { w, h, png: url.split(',')[1] };
  }
  return JSON.stringify({ main: mainId, ctxs: Object.fromEntries(cv), srcs, ops });
})()
