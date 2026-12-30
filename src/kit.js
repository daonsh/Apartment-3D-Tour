/* ============================================================================
   kit.js – ארגז כלים לבניית צורות: קופסה, גליל, כרית, צינור... מידות במטרים.
   כל חלק נאסף לפי חדר וחומר, ובסוף מאוחד לגוש אחד כדי שהסיור ירוץ חלק.
   ========================================================================== */
(() => {
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const store = APT.store = { parts: [], lights: [], live: [], colliders: [], tag: 'base' }; APT.doorsOpen = true; // tag = האזור שאליו שייך מה שנבנה כרגע

  /* מיפוי מרקם במטרים אמיתיים לפי כיוון הפאה, כך שלוח פרקט תמיד באותו גודל */
  function boxUV(g, vertical, ox = 0, oy = 0) {
    const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
      let u, v;
      if (ay >= ax && ay >= az) { u = p.getX(i); v = p.getZ(i); } else if (ax >= az) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
      if (vertical) [u, v] = [v, u];
      uv[i * 2] = u + ox; uv[i * 2 + 1] = v + oy;
    }
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  }
  APT.boxUV = boxUV;

  APT.addPart = (geo, mat, room, matrix, o = {}) => {
    let g = geo.index ? geo.toNonIndexed() : geo;
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!o.keepUV) boxUV(g, o.vertical, o.uo || 0, o.vo || 0);
    if (matrix) g.applyMatrix4(matrix);
    let lite = g; if (o.lite && o.bake !== false) { lite = new T.BoxGeometry(...o.lite).toNonIndexed(); if (matrix) lite.applyMatrix4(matrix); }
    store.parts.push({ geo: g, lite, mat, room, cast: o.cast !== false, bake: o.bake !== false, tag: store.tag });
  };

  class Kit {
    /* cx,cz מרכז בס"מ; rot במעלות (0 = החזית כלפי מטה בתוכנית) */
    constructor(room, cx, cz, rot = 0, y = 0) {
      this.room = room;
      this.m = new T.Matrix4().compose(V(cx / 100, y / 100, cz / 100), new T.Quaternion().setFromEuler(new T.Euler(0, rot * Math.PI / 180, 0)), V(1, 1, 1));
      this.rnd = APT.rng(Math.round(cx * 7 + cz * 13));
    }
    geo(g, x, y, z, mat, o = {}) {
      o = { ...o };
      const e = new T.Euler((o.rx || 0) * Math.PI / 180, (o.ry || 0) * Math.PI / 180, (o.rz || 0) * Math.PI / 180, 'YXZ');
      const l = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(e), V(o.sx || 1, o.sy || 1, o.sz || 1));
      if (o.uo === undefined) { o.uo = this.rnd() * 3; o.vo = this.rnd() * 3; }
      if (o.exact) o.uo = o.vo = 0;
      APT.addPart(g, mat, this.room, l.premultiply(this.m), o);
      return this;
    }
    /* קופסה: רוחב, גובה, עומק; x,z מרכז; y תחתית; o.r = עיגול פינות */
    box(w, h, d, x, y, z, mat, o = {}) {
      const r = Math.min(o.r === undefined ? .003 : o.r, w / 2.01, h / 2.01, d / 2.01);
      const g = r > .0005 && Math.max(w, h, d) < 6 ? new T.RoundedBoxGeometry(w, h, d, o.seg || (r > .012 ? 3 : 1), r) : new T.BoxGeometry(w, h, d);
      return this.geo(g, x, y + h / 2, z, mat, { ...o, lite: [w, h, d] });
    }
    cyl(r1, r2, h, x, y, z, mat, o = {}) { return this.geo(new T.CylinderGeometry(r1, r2, h, o.seg || 24, 1, !!o.open), x, y + (o.mid ? 0 : h / 2), z, mat, o); }
    sph(r, x, y, z, mat, o = {}) { return this.geo(new T.SphereGeometry(r, o.seg || 20, (o.seg || 20) / 2 | 0), x, y, z, mat, o); }
    lathe(pts, x, y, z, mat, o = {}) { return this.geo(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), o.seg || 36), x, y, z, mat, o); }
    tube(pts, r, mat, o = {}) { const c = new T.CatmullRomCurve3(pts.map(p => V(...p)), !!o.closed, 'catmullrom', o.t ?? .3); return this.geo(new T.TubeGeometry(c, o.seg || pts.length * 6, r, 8, !!o.closed), 0, 0, 0, mat, o); }
    /* כרית נפוחה: עבה במרכז ודקה בקצוות */
    cushion(w, h, d, x, y, z, mat, o = {}) {
      const n = 12, g = new T.RoundedBoxGeometry(w, h, d, 5, Math.min(h * .48, .09)), p = g.attributes.position, puff = o.puff ?? .5;
      for (let i = 0; i < p.count; i++) {
        const a = Math.abs(p.getX(i)) / (w / 2), b = Math.abs(p.getZ(i)) / (d / 2);
        const k = 1 - puff * Math.max(Math.pow(a, 4), Math.pow(b, 4));
        p.setY(i, p.getY(i) * k); if (o.pinch) { p.setX(i, p.getX(i) * (1 - o.pinch * (1 - b * b) * a)); p.setZ(i, p.getZ(i) * (1 - o.pinch * (1 - a * a) * b)); }
      }
      g.computeVertexNormals(); return this.geo(g, x, y + h / 2, z, mat, { ...o, lite: [w * .96, h * .9, d * .96] });
    }
    /* כרית נוי מרובעת עומדת */
    pillow(s, x, y, z, mat, o = {}) {
      const g = new T.SphereGeometry(1, 24, 16), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        let a = p.getX(i), b = p.getY(i), c = p.getZ(i); const e = .42;
        const sx = Math.sign(a) * Math.pow(Math.abs(a), e), sy = Math.sign(b) * Math.pow(Math.abs(b), e), k = (1 - Math.pow(Math.abs(sx), 3.2) * .9) * (1 - Math.pow(Math.abs(sy), 3.2) * .9);
        p.setXYZ(i, sx * s / 2, sy * (o.h || s) / 2, Math.sign(c) * Math.pow(Math.abs(c), .8) * (o.t || .075) * (.25 + .75 * Math.sqrt(k)));
      }
      g.computeVertexNormals(); return this.geo(g, x, y, z, mat, o);
    }
    /* בד מונח: משטח עם קפלים עדינים שנופל בצדדים */
    drape(w, d, x, y, z, mat, o = {}) {
      const nx = 40, nz = 40, drop = o.drop ?? .22, g = new T.PlaneGeometry(1, 1, nx, nz), p = g.attributes.position, R = this.rnd() * 20;
      const W = w + drop * 2, D = d + (o.foot === false ? 0 : drop);
      for (let i = 0; i < p.count; i++) {
        let u = p.getX(i) * W, v = (p.getY(i) + .5) * D, yy = 0;
        const n = Math.sin(u * 7 + R + v * 3) * .004 + Math.sin(v * 9 - u * 4 + R * 2) * .004 + Math.sin(u * 17 + v * 13) * .0015;
        yy = n + (o.loft || .02) * (1 - Math.pow(Math.min(1, Math.abs(u) / (w / 2)), 6));
        const ox = Math.abs(u) - w / 2; let zz = v;
        if (ox > 0) { yy -= ox * .97; u = Math.sign(u) * (w / 2 + .012 + Math.sin(v * 14 + R) * .007 * Math.min(1, ox * 8)); }
        const oz = v - d; if (oz > 0 && o.foot !== false) { yy = Math.min(yy, -oz * .97 + n); zz = d + .012 + Math.sin(u * 14 + R) * .007 * Math.min(1, oz * 8); }
        p.setXYZ(i, u, yy, zz);
      }
      const idx = g.index.array; for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; }
      g.computeVertexNormals(); return this.geo(g, x, y, z, mat, o);
    }
    /* גוף תאורה: עיגול זוהר קטן + מקור אור לחישוב */
    glow(x, y, z, power, o = {}) { const p = V(x, y, z).applyMatrix4(this.m); store.lights.push({ p, power, room: this.room, r: o.r || .16, up: !!o.up, tag: store.tag }); return this; }
    /* אובייקט חי (מראה, מאוורר) */
    live(obj, x, y, z, ry = 0) { obj.position.set(x, y, z); obj.rotation.y = ry; obj.updateMatrix(); obj.applyMatrix4(this.m); obj.userData.room = this.room; obj.userData.tag = store.tag; store.live.push(obj); return obj; }
    mirror(w, h, x, y, z, round) { this.live(APT.makeMirror(w, h, round), x, y, z); return this; }
    picture(w, h, x, y, z, mat, o = {}) { return this.geo(new T.PlaneGeometry(w, h), x, y, z, mat, { keepUV: true, cast: false, bake: false, ...o }); }
  }
  APT.Kit = Kit;
  APT.rng = s => { let a = (s * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

  APT.makeMirror = (w, h, round) => {
    const arch = () => { const s = new T.Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); s.closePath(); return new T.ShapeGeometry(s, 40); };
    const g = round === 'arch' ? arch() : round ? new T.CircleGeometry(w / 2, 48) : new T.PlaneGeometry(w, h);
    const m = new T.Reflector(g, { textureWidth: 900, textureHeight: Math.round(900 * h / w), color: 0xbabbbb, multisample: 0, clipBias: .003 });
    m.material.uniforms && (m.userData.mirror = true); return m;
  };
})();
