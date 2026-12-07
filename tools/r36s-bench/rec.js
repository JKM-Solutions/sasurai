(() => {
  const P = CanvasRenderingContext2D.prototype, GP = CanvasGradient.prototype;
  const ids = new WeakMap(); let nid = 1; const objs = [];
  const idOf = o => { if (!ids.has(o)) { ids.set(o, nid++); objs.push(o); } return ids.get(o); };
  const ops = []; let rec = false;
  const ser = a => (a && typeof a === 'object') ? (a instanceof CanvasGradient ? { g: idOf(a) } : (a instanceof CanvasPattern ? { pat: 1 } : { s: idOf(a) })) : a;
  const orig = {}; const saved = [];
  for (const k of Object.getOwnPropertyNames(P)) {
    const d = Object.getOwnPropertyDescriptor(P, k);
    if (d && typeof d.value === 'function' && k !== 'constructor') {
      const f = d.value; saved.push([P, k, d]);
      Object.defineProperty(P, k, { ...d, value: function (...a) {
        const r = f.apply(this, a);
        if (rec) { const o = { c: idOf(this.canvas), op: k, a: a.map(ser) }; if (r && typeof r === 'object') o.r = idOf(r); ops.push(o); }
        return r; } });
    } else if (d && d.set && k !== 'canvas') {
      saved.push([P, k, d]);
      Object.defineProperty(P, k, { ...d, set: function (v) { d.set.call(this, v); if (rec) ops.push({ c: idOf(this.canvas), op: '=' + k, a: [ser(v)] }); } });
    }
  }
  { const d = Object.getOwnPropertyDescriptor(GP, 'addColorStop'); saved.push([GP, 'addColorStop', d]);
    Object.defineProperty(GP, 'addColorStop', { ...d, value: function (o, c) { d.value.call(this, o, c); if (rec) ops.push({ c: 0, op: 'gstop', a: [idOf(this), o, c] }); } }); }
  // contextos que existían antes de grabar: anotar tamaño de su canvas
  const frames = [];
  const cap = (n) => {
    ops.length = 0; rec = true; for (let i = 0; i < n; i++) dev.dibujar(); rec = false;
    const per = ops.length / n; return per;
  };
  window.__r36 = { cap, ops, objs, idOf, restore() { for (const [o, k, d] of saved) Object.defineProperty(o, k, d); } };
})()
