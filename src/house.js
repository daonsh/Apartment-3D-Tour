/* ============================================================================
   house.js – בונה את המבנה מתוך plan.js: קירות, תקרות, רצפות, חלונות, דלתות.
   ========================================================================== */
(() => {
  const T = THREE, cm = v => v / 100;
  const S = () => APT.store;

  /* עמוד מצולע: רצפה/קיר/תקרה */
  function prism(poly, y0, y1, mat, room, o = {}) {
    const sh = new T.Shape(poly.map(p => new T.Vector2(cm(p[0]), -cm(p[1]))));
    const g = new T.ExtrudeGeometry(sh, { depth: cm(y1 - y0), bevelEnabled: false });
    g.rotateX(-Math.PI / 2); g.translate(0, cm(y0), 0);
    APT.addPart(g, mat, room, null, o);
  }
  /* תיבה לאורך קו מ-a ל-b בעובי t */
  function bar(a, b, t, y0, y1, mat, room, o = {}) {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < .2 || y1 - y0 < .05) return;
    const g = o.r ? new T.RoundedBoxGeometry(cm(L), cm(y1 - y0), cm(t), 1, o.r) : new T.BoxGeometry(cm(L), cm(y1 - y0), cm(t));
    const m = new T.Matrix4().makeRotationY(-Math.atan2(dz, dx)).setPosition(cm((a[0] + b[0]) / 2 + (o.ox || 0)), cm((y0 + y1) / 2), cm((a[1] + b[1]) / 2 + (o.oz || 0)));
    APT.addPart(g, mat, room, m, { uo: cm(a[0] + a[1]), ...o });
  }
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const rectPoly = r => [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]];
  const quad = (o, extra = 0) => { const dx = o.b[0] - o.a[0], dz = o.b[1] - o.a[1], L = Math.hypot(dx, dz), n = [-dz / L * (o.t / 2 + extra), dx / L * (o.t / 2 + extra)]; return [[o.a[0] + n[0], o.a[1] + n[1]], [o.b[0] + n[0], o.b[1] + n[1]], [o.b[0] - n[0], o.b[1] - n[1]], [o.a[0] - n[0], o.a[1] - n[1]]]; };
  APT.openingQuad = quad; APT.rectPoly = rectPoly;
  const collide = poly => S().colliders.push(poly);

  /* חלקי קיר רציפים לאורך צלע של חדר, תוך דילוג על פתחים */
  function strips(p, q, h, P) {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, cuts = [];
    for (const o of P.openings) {
      const c = quad(o).map(v => [(v[0] - p[0]) * ux + (v[1] - p[1]) * uz, Math.abs(-(v[0] - p[0]) * uz + (v[1] - p[1]) * ux)]);
      if (Math.min(...c.map(v => v[1])) > 6) continue;
      const dir = Math.abs((o.b[0] - o.a[0]) * ux + (o.b[1] - o.a[1]) * uz) / Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]); if (dir < .9) continue;
      const s0 = Math.max(0, Math.min(...c.map(v => v[0]))), s1 = Math.min(L, Math.max(...c.map(v => v[0])));
      if (s1 - s0 > 2) cuts.push([s0, s1, o.sill, o.head]);
    }
    cuts.sort((a, b) => a[0] - b[0]);
    const out = []; let s = 0;
    for (const c of cuts) { if (c[0] > s) out.push([s, c[0], 0, h]); if (c[2] > 0) out.push([c[0], c[1], 0, Math.min(h, c[2])]); if (c[3] < h) out.push([c[0], c[1], c[3], h]); s = c[1]; }
    if (s < L) out.push([s, L, 0, h]);
    return out.map(v => ({ a: [p[0] + ux * v[0], p[1] + uz * v[0]], b: [p[0] + ux * v[1], p[1] + uz * v[1]], y0: v[2], y1: v[3], u: cm((v[0] + v[1]) / 2), v: cm((v[2] + v[3]) / 2) }));
  }

  APT.buildHouse = (P) => {
    const H = P.H;
    /* --- קירות --- */
    for (const w of P.walls) { const e = .15, poly = w.poly || rectPoly(w); prism(w.poly || rectPoly([w[0] - e, w[1] - e, w[2] + e, w[3] + e]), 0, H, 'wall', 'shell'); collide(poly); }
    for (const l of P.ledges) { prism(rectPoly(l.r), 0, l.h, l.mat, 'shell', { uo: -cm(l.x0 ?? l.r[0]) }); prism(rectPoly(l.r).map(p => p), l.h, l.h + 2, 'counter', 'shell'); collide(rectPoly(l.r)); }

    /* --- רצפה: פרקט רציף + אריחים בחדרים הרטובים --- */
    prism([[25, 33], [220, 20], [460, 18], [565, -20], [1066, -26], [1773, -26], [1773, 571], [1130, 571], [1130, 680], [975, 680], [975, 646], [102, 646], [102, 335], [25, 335]], -6, 0, 'parquet', 'shell');
    for (const r of P.rooms) if (r.floor) prism(r.poly, -8, r.outside ? -1.5 : .5, r.floor, r.outside ? 'outside' : 'shell', r.outside ? {} : { uo: -cm(Math.min(...r.poly.map(p => p[0]))), vo: -cm(Math.min(...r.poly.map(p => p[1]))) });

    /* --- תקרות ובניין --- */
    prism([[0, 33], [181, 5], [536, 5], [536, -32], [1066, -49], [1066, -216], [1771, -238], [1800, -78], [1800, 571], [1130, 571], [1130, 680], [975, 680], [975, 646], [0, 646]], H, H + 25, 'ceiling', 'shell');
    prism([[1063, -49], [1063, -216], [1771, -238], [1771, -30], [1066, -30]], -30, -8, 'facade', 'outside');
    for (const r of P.rooms) if (r.h < H) prism(r.poly, r.h, H, 'ceiling', 'shell');
    for (const r of [[460, 326, 1112, 441], [938.5, 441, 1112, 543], [938.5, 543, 1103, 660]]) prism(rectPoly(r), P.lowH, H, 'ceiling', 'shell');
    /* גוף הבניין מתחת ומעל, כפי שנראה מהמרפסת */
    prism([[0, 33], [181, 5], [536, 5], [536, -32], [1066, -45], [1800, -74], [1800, 646], [0, 646]], -990, -8, 'facade', 'outside', { bake: false });
    prism([[0, 33], [181, 5], [536, 5], [536, -32], [1066, -45], [1800, -74], [1800, 646], [0, 646]], H + 26, H + 330, 'facade', 'outside', { bake: false });
    prism([[1063, -40], [1063, -216], [1771, -238], [1771, -40]], H + .5, H + 28, 'facade', 'outside');
    for (const y of [-330, -650]) { prism([[1063, -40], [1063, -216], [1771, -238], [1771, -40]], y - 22, y, 'facade', 'outside', { bake: false }); }

    /* --- חיפויים, קירות צבע ופנלים --- */
    for (const r of P.rooms) {
      if (r.outside) continue;
      const poly = r.poly; let area = 0;
      for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const sgn = area > 0 ? 1 : -1;
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const nx = -(q[1] - p[1]) / L * sgn, nz = (q[0] - p[0]) / L * sgn;
        const acc = (r.accent || []).find(a => a.edge === i), mat = acc ? acc.mat : r.clad;
        if (mat) { const t = r.clad ? 1 : .4; for (const s of strips(p, q, r.h, P)) bar(s.a, s.b, t, s.y0, s.y1, mat, 'shell', { ox: nx * t / 2, oz: nz * t / 2, cast: false, vertical: false, uo: s.u, vo: s.v }); }
        if (r.base && !(r.noBase || []).includes(i)) for (const s of strips(p, q, 8, P)) if (s.y0 === 0) bar(s.a, s.b, 1.4, 0, 8, 'trim', 'shell', { ox: nx * .7, oz: nz * .7, cast: false, bake: false });
      }
    }

    /* --- פתחים --- */
    for (const o of P.openings) {
      const q = quad(o);
      if (o.sill > 0) prism(q, 0, o.sill, 'wall', 'shell');
      if (o.head < H) prism(q, o.head, H, 'wall', 'shell');
      if (o.kind === 'door') door(o); else { windowUnit(o); if (o.kind !== 'slider') collide(q); }
    }
    railing();
    /* --- נורות שקועות בתקרה --- */
    const spots = [[520,384],[640,384],[760,384],[880,384],[1046,384],[1046,500],[1046,600],
      [110,95],[110,175],[110,262],[520,495],[600,495],[560,580],[733,500],[733,575],[870,490],[870,565],
      [1200,60],[1200,220],[1200,400],[1200,510],[1330,60],[1330,220],[1465,510],[1640,60],[1640,170],[1640,290],[1640,420],[1330,510],
      [240,60],[240,270],[440,270],[610,20],[610,285],[800,240],[1060,150],[910,270],[150,470],[380,380],[380,590],[230,380]];
    for (const [x, z] of spots) {
      const r = P.rooms.find(r => !r.outside && inside(r.poly, x, z)); if (!r) continue;
      const low = r.h < H || (x < 1112 && z > 326 && r.id === 'open');
      const k = new APT.Kit(r.id, x, z, 0, low ? P.lowH : H);
      k.cyl(.045, .045, .012, 0, -.012, 0, 'whitePlastic', { cast: false, bake: false }).cyl(.034, .034, .004, 0, -.0145, 0, 'lampGlow', { cast: false, bake: false });
      k.glow(0, -.03, 0, r.h < H || low ? 1 : 1.15);
    }
  };
  const inside = APT.inside = (poly, x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

  /* חלון: מסגרת אלומיניום, כנפיים וזכוכית */
  function windowUnit(o) {
    const { a, b, sill, head } = o, f = 5, L = Math.hypot(b[0] - a[0], b[1] - a[1]), room = 'shell', fm = 'metalBlack';
    const at = s => lerp(a, b, s / L), nz = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
    const off = (p, d) => [p[0] + nz[0] * d, p[1] + nz[1] * d];
    if (o.kind === 'louvre') { for (let y = sill + 8; y < head; y += 13) bar(off(at(0), 0), off(at(L), 0), 6, y, y + 2, 'trim', 'outside', { bake: false }); return; }
    if (o.kind === 'glass') { bar(at(0), at(L), 5, 0, 5, fm, room); bar(at(0), at(L), 5, head - 5, head, fm, room); bar(at(0), at(4), 5, 5, head - 5, fm, room); bar(at(L - 4), at(L), 5, 5, head - 5, fm, room); bar(at(4), at(L - 4), 1, 5, head - 5, 'glass', room, { cast: false, bake: false }); return; }
    const fw = o.kind === 'slider' ? 14 : 9;
    bar(at(0), at(L), fw, head - f, head, fm, room); bar(at(0), at(f), fw, sill, head - f, fm, room); bar(at(L - f), at(L), fw, sill, head - f, fm, room);
    bar(at(f), at(L - f), fw, sill, sill + (sill ? f : 1.2), fm, room);
    if (sill > 0) bar(at(-2), at(L + 2), o.t + 4, sill - 2.5, sill, o.steel ? 'trim' : 'counter', room, { bake: false, r: .004 });
    const n = o.panes, W = (L - 2 * f) / n, y0 = sill + (sill ? f : 1.2), y1 = head - f;
    for (let i = 0; i < n; i++) {
      let s = f + i * W, track = (i % 2 ? 1 : -1) * 2.4;
      if (o.open && o.open.includes(i)) { s = f + (i - o.open.length) * W + 3; track = i % 2 ? 6 : 1.5; if (o.kind === 'slider') track = -track; }
      const A = off(at(s), track), B = off(at(s + W), track), ln = (u, v) => [lerp(A, B, u / W), lerp(A, B, v / W)], e = 4.5;
      const go = (u, v, yy0, yy1, m, t, ex) => { const [p, q] = ln(u, v); bar(p, q, t, yy0, yy1, m, room, ex); };
      go(0, W, y0, y0 + 5, fm, 3.6); go(0, W, y1 - 5, y1, fm, 3.6); go(0, e, y0 + 5, y1 - 5, fm, 3.6); go(W - e, W, y0 + 5, y1 - 5, fm, 3.6);
      go(e, W - e, y0 + 5, y1 - 5, o.frosted ? 'frosted' : 'glass', .8, { cast: false, bake: false });
      if (o.kind === 'slider' && !(o.open && o.open.includes(i))) { const [p, q] = ln(0, W); const m = [-(q[1] - p[1]) / W * 6, (q[0] - p[0]) / W * 6]; collide([[p[0] + m[0], p[1] + m[1]], [q[0] + m[0], q[1] + m[1]], [q[0] - m[0], q[1] - m[1]], [p[0] - m[0], p[1] - m[1]]]); }
    }
    if (o.rail) { const d = -o.t / 2 - 3, A = off(at(0), d), B = off(at(L), d); bar(A, B, 1.2, 4, 106, 'glass', 'outside', { cast: false, bake: false }); bar(A, B, 4, 106, 109, fm, 'outside', { bake: false }); }
  }

  /* דלת: משקוף, כנף, ידית */
  function door(o) {
    const { a, b, head } = o, L = Math.hypot(b[0] - a[0], b[1] - a[1]), at = s => lerp(a, b, s / L), t = o.t + 3, room = 'shell', m = o.steel ? 'grey' : 'trim';
    bar(at(-5), at(2.5), t, 0, head + 5, m, room, { r: .003 }); bar(at(L - 2.5), at(L + 5), t, 0, head + 5, m, room, { r: .003 }); bar(at(2.5), at(L - 2.5), t, head - 2, head + 5, m, room, { r: .003 });
    const leafMat = o.front ? 'frontDoor' : 'door';
    let A, B, th = o.steel ? 6 : 4;
    if (o.closed) { A = at(2.5); B = at(L - 2.5); collide(quad(o)); } else { A = [o.leaf[0], o.leaf[1]]; B = [o.leaf[2], o.leaf[3]]; }
    bar(A, B, th, .8, head - 2.4, leafMat, room, { r: .004, vertical: !o.front ? false : true });
    const l = Math.hypot(B[0] - A[0], B[1] - A[1]), P = lerp(A, B, 1 - 7 / l), n = [-(B[1] - A[1]) / l, (B[0] - A[0]) / l], hm = o.steel ? 'metalBlack' : 'brass';
    for (const s of [1, -1]) {
      const h0 = [P[0] + n[0] * s * (th / 2 + 4), P[1] + n[1] * s * (th / 2 + 4)], h1 = lerp(h0, [h0[0] + A[0] - B[0], h0[1] + A[1] - B[1]], 12 / l);
      bar([P[0] + n[0] * s * th / 2, P[1] + n[1] * s * th / 2], h0, 1.8, 101, 102.8, hm, room, { bake: false }); bar(h0, h1, 1.6, 101, 102.8, hm, room, { bake: false, r: .006 });
    }
    if (o.front) { bar(lerp(A, B, .48), lerp(A, B, .52), 5.4, 150, 154, 'chrome', room, { bake: false }); }
  }

  /* מעקה המרפסת: זכוכית ומאחז יד, גובה 110 */
  function railing() {
    const p = [[1068, -46], [1068, -212], [1766, -234], [1766, -80]];
    for (let i = 0; i < 3; i++) {
      const a = p[i], b = p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 118));
      bar(a, b, 12, -10, 8, 'facade', 'outside'); bar(a, b, 1.6, 8, 106, 'glass', 'outside', { cast: false, bake: false }); bar(a, b, 5, 106, 110, 'metalBlack', 'outside', { bake: false, r: .006 });
      for (let k = 0; k <= n; k++) bar(lerp(a, b, Math.max(0, k / n - .8 / L)), lerp(a, b, Math.min(1, k / n + .8 / L)), 4, 8, 106, 'metalBlack', 'outside', { bake: false });
      collide([a, b, lerp(b, a, .001)]);
    }
  }
})();
