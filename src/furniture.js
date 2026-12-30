/* ============================================================================
   furniture.js – הרהיטים. כל פונקציה מקבלת (k, w, d, o):
     k = ארגז הכלים, w = רוחב החזית, d = עומק (במטרים), o = השורה מ-plan.js
   הצירים: x לרוחב, y למעלה, ‎+z לכיוון החזית, ‎-z לכיוון הקיר. y=0 רצפה.
   ========================================================================== */
(() => {
  const F = APT.furniture = {}, PI = Math.PI;
  const PAPERS = ['paper1', 'paper2', 'paper3', 'paper4', 'paper5', 'paper6'];
  const small = { bake: false };

  /* ---------- עזרים ---------- */
  function books(k, x0, x1, y, z, h, R) {
    let x = x0; while (x < x1 - .02) {
      const t = .016 + R() * .026, bh = h * (.62 + R() * .3), d = .13 + R() * .04; if (x + t > x1) break;
      if (R() < .9) k.box(t * .94, bh, d, x + t / 2, y, z, PAPERS[R() * 6 | 0], { r: .002, bake: false, rz: R() < .06 ? 5 : 0 }); x += t;
    }
  }
  function deco(k, x, y, z, R) {
    const p = R();
    if (p < .35) k.lathe([[0, 0], [.035, 0], [.05, .03], [.055, .08], [.03, .13], [.022, .16], [.028, .175]], x, y, z, R() < .5 ? 'terracotta' : 'cushionB', small);
    else if (p < .65) { k.cyl(.045, .035, .07, x, y, z, 'terracotta', small); leaves(k, x, y + .07, z, .12, 14, R); }
    else if (p < .85) { k.box(.13, .17, .012, x, y, z, 'oak', { rx: -8, bake: false }); k.box(.1, .14, .004, x, y + .016, z + .008, 'paper4', { rx: -8, bake: false }); }
    else k.sph(.045, x, y + .045, z, 'brass', small);
  }
  /* צרור עלים קמורים */
  function leafGeo(l, w, bend) {
    const g = new THREE.PlaneGeometry(1, 1, 4, 6), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = p.getY(i) + .5, u = p.getX(i), ww = Math.sin(Math.pow(v, .8) * PI) * .5 + .02; const a = v * bend; p.setXYZ(i, u * 2 * ww * w, Math.sin(PI / 2 - a) * v * l, Math.sin(a) * v * l * .8 + Math.abs(u) * .15 * w); }
    g.computeVertexNormals(); return g;
  }
  function leaves(k, x, y, z, s, n, R, wide = .35) {
    for (let i = 0; i < n; i++) k.geo(leafGeo(s * (.7 + R() * .6), s * wide, .5 + R() * 1.3), x, y, z, R() < .5 ? 'leaf' : 'leaf2', { ry: i * 137.5 + R() * 30, rx: 5 + R() * 25, bake: false });
  }
  function handle(k, x, y, z, h) { k.box(.012, h, .02, x, y, z, 'brass', { r: .003, bake: false }); }
  const legs = (k, w, d, h, r, mat, inset = .05) => { for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl(r, r * .7, h, a * (w / 2 - inset), 0, b * (d / 2 - inset), mat, { seg: 12 }); };

  /* ---------- סלון ---------- */
  F.sofaL = (k, w, d) => {
    // לפי התוכנית: גב לאורך הקיר העליון ולאורך צד ימין, שזלונג בקצה התחתון
    const x0 = -w / 2, x1 = w / 2, z0 = -d / 2, z1 = d / 2, H = .4, m = 'sofa';
    const topD = .98, colW = .98;
    k.box(w - .02, .2, topD - .02, 0, .09, z0 + topD / 2, m, { r: .04 }).box(colW - .02, .2, d - topD, x1 - colW / 2, .09, z1 - (d - topD) / 2, m, { r: .04 });
    k.box(w, .52, .2, 0, .1, z0 + .1, m, { r: .07 }).box(.2, .52, d, x1 - .1, .1, 0, m, { r: .07 });
    k.box(.2, .42, topD, x0 + .1, .1, z0 + topD / 2, m, { r: .07 }).box(colW, .42, .2, x1 - colW / 2, .1, z1 - .1, m, { r: .07 });
    k.cushion(w - .42 - .02, .19, topD - .2, x0 + .2 + (w - .4) / 2 , .27, z0 + .2 + (topD - .2) / 2, m, { puff: .25 });
    const cl = d - topD - .2; for (let i = 0; i < 2; i++) k.cushion(colW - .21, .19, cl / 2 - .01, x1 - .2 - (colW - .2) / 2, .27, z0 + topD + cl * (i + .5) / 2, m, { puff: .25 });
    for (let i = 0; i < 2; i++) k.pillow(.6, x0 + .5 + i * .62, .64, z0 + .29, m, { rx: -14, t: .1, h: .46 });
    for (let i = 0; i < 3; i++) k.pillow(.62, x1 - .3, .64, z0 + .62 + i * .62, m, { ry: -90, rx: -14, t: .1, h: .46 });
    k.pillow(.45, x0 + .48, .66, z0 + .46, 'sofaPillow', { rx: -20, ry: 12, t: .08 }).pillow(.42, x1 - .46, .65, z1 - .45, 'sofaPillow', { ry: -105, rx: -20, t: .08 }).pillow(.45, x1 - .5, .67, z0 + .5, 'sofaPillow', { ry: -45, rx: -18, t: .08 });
    k.drape(.42, .75, x1 - .55, .468, z1 - 1.0, 'sofaPillow', { drop: .02, loft: .012, foot: false });
    for (const [a, b] of [[x0 + .1, z0 + .1], [x1 - .1, z0 + .1], [x0 + .1, z0 + topD - .1], [x1 - .1, z1 - .1], [x1 - colW + .1, z1 - .1]]) k.cyl(.012, .01, .1, a, 0, b, 'metalBlack', small);
  };
  F.coffeeTable = (k, w, d) => {
    k.box(w, .03, d, 0, .36, 0, 'stoneTop', { r: .004 }); const m = 'metalBlack';
    for (const a of [-1, 1]) { for (const b of [-1, 1]) k.box(.018, .36, .018, a * (w / 2 - .02), 0, b * (d / 2 - .02), m); k.box(.018, .018, d - .04, a * (w / 2 - .02), .342, 0, m); k.box(w - .04, .018, .018, 0, .342, a * (d / 2 - .02), m); }
    k.box(.21, .025, .28, -.1, .39, .18, 'paper4', { ry: 8, bake: false }).box(.18, .02, .24, -.1, .415, .18, 'paper3', { ry: 3, bake: false });
    k.lathe([[0, 0], [.05, 0], [.07, .05], [.075, .1], [.05, .17], [.035, .2]], .1, .39, -.24, 'terracotta', small); leaves(k, .1, .57, -.24, .24, 18, k.rnd, .25);
    k.lathe([[0, 0], [.05, 0], [.11, .025], [.115, .03], [.05, .01], [0, .01]], .14, .39, .08, 'ceramic', small); for (let i = 0; i < 4; i++) k.sph(.022, .14 + Math.cos(i * 1.6) * .035, .415, .08 + Math.sin(i * 1.6) * .035, 'walnut', small);
  };
  /* ספה ישרה וקלה: גב נמוך, משענות צרות, רגליים דקות שמשאירות את הרצפה גלויה */
  F.sofaSlim = (k, w, d) => {
    const m = 'sofa', a = .11, iw = w - a * 2, z0 = -d / 2, n = w > 2.3 ? 3 : 2;
    k.box(w - .02, .13, d - .04, 0, .15, 0, m, { r: .035 }); k.box(w, .5, .15, 0, .17, z0 + .075, m, { r: .055 }); for (const s of [-1, 1]) k.box(a, .4, d, s * (w / 2 - a / 2), .16, 0, m, { r: .045 });
    for (let i = 0; i < n; i++) { const x = -iw / 2 + iw / n * (i + .5); k.cushion(iw / n - .008, .17, d - .17, x, .27, .07, m, { puff: .22 }); k.pillow(iw / n - .03, x, .6, z0 + .25, m, { rx: -13, t: .095, h: .4 }); }
    k.pillow(.44, -iw / 2 + .25, .61, z0 + .42, 'sofaPillow', { rx: -20, ry: 14, t: .08 }).pillow(.4, iw / 2 - .24, .6, z0 + .42, 'sofaPillow', { rx: -20, ry: -12, t: .08 });
    for (const s of [-1, 1]) for (const b of [-1, 1]) leg(k, [s * (w / 2 - .14), .16, b * (d / 2 - .12)], [s * (w / 2 - .1), 0, b * (d / 2 - .08)], .014, .009, 'oak');
  };
  F.armchair = (k, w, d) => {
    const m = 'sofaPillow', o = 'oak'; k.cushion(.56, .12, .56, 0, .31, .03, m, { puff: .25 }); k.pillow(.56, 0, .62, -.24, m, { rx: -18, h: .46, t: .075 });
    for (const s of [-1, 1]) { const x = s * .315; leg(k, [x, .56, .24], [x, 0, .3], .015, .01, o); leg(k, [x, .8, -.32], [x, 0, -.2], .015, .01, o); k.box(.045, .022, .58, x, .545, -.02, o, { r: .01 }); k.box(.02, .035, .52, x, .28, .02, o); }
    k.box(.63, .03, .022, 0, .285, .27, o); k.box(.63, .03, .022, 0, .285, -.22, o); k.box(.63, .035, .02, 0, .76, -.31, o, { r: .008 });
  };
  /* שני שולחנות עגולים, אחד נכנס מעל השני */
  F.coffeeRound = (k, w, d) => {
    const one = (r, h, x, z, m) => { k.cyl(r, r - .008, .022, x, h - .022, z, m, { seg: 56 }); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; leg(k, [x + Math.cos(a) * r * .6, h - .02, z + Math.sin(a) * r * .6], [x + Math.cos(a) * r * .82, 0, z + Math.sin(a) * r * .82], .013, .009, 'oak'); } };
    const zb = -d / 2 + w / 2, zs = d / 2 - .2; one(w / 2, .35, 0, zb, 'stoneTop'); one(.2, .44, .04, zs, 'oak');
    k.box(.24, .022, .17, -.1, .35, zb + .1, 'paper4', { ry: 12, bake: false }).box(.2, .018, .14, -.1, .372, zb + .1, 'paper5', { ry: 4, bake: false });
    k.lathe([[0, 0], [.04, 0], [.06, .05], [.055, .12], [.03, .17], [.026, .2]], .12, .35, zb - .1, 'terracotta', small); leaves(k, .12, .53, zb - .1, .2, 14, k.rnd, .22);
    k.lathe([[0, 0], [.03, 0], [.04, .05], [.042, .08], [.037, .08], [.034, .01], [0, .008]], .04, .44, zs, 'ceramic', small);
  };
  /* מזנון צר ומרחף */
  F.sideboard = (k, w, d) => {
    const n = Math.round(w / .58), W = w / n, R = k.rnd; k.box(w, .5, d - .02, 0, .24, -.01, 'oak', { r: .005 }); for (let i = 0; i < n; i++) k.box(W - .008, .48, .018, -w / 2 + W * (i + .5), .25, d / 2 - .008, 'oak', { r: .003, uo: i * .7, vo: .4, cast: false });
    k.lathe([[0, 0], [.06, 0], [.09, .08], [.085, .18], [.04, .27], [.045, .3]], -w / 2 + .28, .74, -.02, 'terracotta', small); leaves(k, -w / 2 + .28, 1.0, -.02, .3, 18, R, .2); k.box(.26, .025, .19, w / 2 - .4, .74, 0, 'paper4', { ry: 8, bake: false }).box(.22, .022, .16, w / 2 - .4, .765, 0, 'paper5', { ry: 2, bake: false }); k.sph(.05, w / 2 - .4, .837, 0, 'brass', small);
  };
  F.rug = (k, w, d, o) => k.box(w, .018, d, 0, .001, 0, o.mat || 'rug', { r: .008, cast: false });
  F.floorLamp = (k) => {
    k.cyl(.14, .14, .02, 0, 0, 0, 'metalBlack').cyl(.011, .011, 1.5, 0, .02, 0, 'brass', { seg: 12 });
    k.cyl(.15, .2, .3, 0, 1.38, 0, 'lampShade', { open: true, seg: 40, cast: false, bake: false }); k.glow(0, 1.4, 0, 1.6, { r: .15 });
  };
  F.plant = (k, w, d, o) => {
    const h = (o.h || 160) / 100, R = APT.rng(o.seed || 5);
    k.lathe([[0, 0], [.15, 0], [.19, .1], [.2, .3], [.185, .36], [.165, .36], [.16, .33], [0, .33]], 0, 0, 0, 'terracotta'); k.cyl(.16, .16, .01, 0, .325, 0, 'soil', small);
    for (let s = 0; s < 4; s++) {
      const a = s * 1.7 + R(), t = h * (.6 + R() * .28), dx = Math.cos(a) * .12, dz = Math.sin(a) * .1;
      k.tube([[dx * .3, .33, dz * .3], [dx * .8, t * .6, dz * .8], [dx * 1.4, t, dz * 1.4]], .009, 'walnut', small);
      for (let i = 0; i < 13; i++) { const f = .42 + i / 13 * .6; k.geo(leafGeo(.24 + R() * .1, .13, .9 + R() * .7), dx * (.4 + f), .33 + (t - .33) * f, dz * (.4 + f), R() < .55 ? 'leaf' : 'leaf2', { ry: i * 137 + s * 40, rx: 22 + R() * 38, bake: false }); }
    }
  };
  F.tv = (k, w, d, o) => {
    const h = w * .565, y = (o.y || 110) / 100;
    k.box(w, h, .035, 0, y, 0, 'dark', { r: .006 }); k.box(w * .5, h * .4, .05, 0, y + h * .3, -.03, 'dark', small);
    k.picture(w - .016, h - .018, 0, y + h / 2 + .002, .0185, 'screen');
  };
  /* טלוויזיה על שלוש רגליים דקות, אפשר להזיז ולסובב */
  F.tvStand = (k) => {
    F.tv(k, 1.4, .05, { y: 78 }); k.box(.05, .5, .03, 0, .7, -.045, 'oak', { r: .008 });
    for (const s of [-1, 1]) leg(k, [s * .06, .95, -.05], [s * .48, 0, .14], .016, .011, 'oak'); leg(k, [0, .95, -.06], [0, 0, -.3], .016, .011, 'oak'); k.box(.5, .02, .025, 0, .52, .01, 'oak', { r: .008 });
  };
  F.tvConsole = (k, w, d, o) => {
    const m = o.mat || 'walnut'; k.box(w, .3, d, 0, .16, 0, m, { r: .005 }); const n = 3, W = w / n;
    for (let i = 0; i < n; i++) k.box(W - .008, .28, .018, -w / 2 + W * (i + .5), .17, d / 2 + .004, m, { r: .003, uo: i * .7, vo: .3 });
    k.box(.7, .06, .09, 0, .46, .06, 'dark', { r: .02, bake: false }); const R = k.rnd; deco(k, -w / 2 + .2, .46, 0, R); deco(k, w / 2 - .25, .46, 0, R); k.box(.22, .03, .16, w / 2 - .5, .46, 0, 'paper5', { ry: 9, bake: false });
  };
  F.piano = (k, w, d) => {
    const m = 'piano', H = 1.17;
    k.box(w, H - .04, d * .55, 0, 0, -d / 2 + d * .275, m, { r: .008 }).box(w + .02, .035, d * .6, 0, H - .035, -d / 2 + d * .3, m, { r: .01 });
    for (const s of [-1, 1]) { k.box(.06, .74, .34, s * (w / 2 - .03), 0, d / 2 - .19, m, { r: .008 }); k.box(.06, .16, .33, s * (w / 2 - .03), .6, d / 2 - .19, m, { r: .02 }); }
    k.box(w - .12, .09, .32, 0, .59, d / 2 - .19, m, { r: .006 });
    const n = 52, kw = (w - .16) / n, z = d / 2 - .125; // 52 קלידים לבנים ו-36 שחורים
    for (let i = 0; i < n; i++) k.box(kw - .0012, .018, .145, -(w - .16) / 2 + kw * (i + .5), .682, z, 'ivory', { r: .001, bake: false, cast: false });
    for (let i = 0; i < n - 1; i++) if (![1, 4].includes(i % 7)) k.box(kw * .55, .014, .09, -(w - .16) / 2 + kw * (i + 1), .7, z - .027, m, { r: .002, bake: false, cast: false });
    k.box(w - .14, .3, .012, 0, .78, d / 2 - .29, m, { rx: -12, r: .004 });
    k.box(.42, .29, .004, 0, .84, d / 2 - .272, 'paper4', { rx: -12, bake: false });
    for (const x of [-.09, 0, .09]) k.box(.03, .012, .1, x, .06, -d / 2 + d * .55 + .04, 'brass', small);
    deco(k, -w / 2 + .22, H, -d / 4, () => .1); k.box(.18, .23, .015, w / 2 - .25, H, -d / 4, 'oak', { rx: -8, bake: false });
  };
  F.pianoBench = (k, w, d) => { k.box(w, .06, d, 0, .4, 0, 'piano', { r: .006 }); k.cushion(w - .03, .07, d - .03, 0, .45, 0, 'dark', { puff: .3 }); legs(k, w, d, .4, .022, 'piano', .04); };
  F.art = (k, w, d, o) => {
    const h = (o.h || 80) / 100, y = (o.y || 120) / 100, R = APT.rng(o.seed || 1);
    k.box(w, h, .025, 0, y, .012, 'oak', { r: .003, bake: false });
    const m = APT.mats[['art', o.seed || 1, w, h].join('_')] || APT.canvasMaterial(512, Math.round(512 * h / w), (c, W, H) => {
      const pal = [['#efe7da', '#b96b47', '#2f4b52', '#dcb27a', '#7e9180'], ['#f0ebe2', '#30526b', '#c98d5e', '#a8b7ad', '#23292e'], ['#ece4d6', '#d08a78', '#5d7767', '#e3c48f', '#394b57']][R() * 3 | 0];
      c.fillStyle = pal[0]; c.fillRect(0, 0, W, H);
      const hz = H * (.45 + R() * .15); c.fillStyle = pal[3]; c.beginPath(); c.arc(W * (.3 + R() * .4), hz - H * .08, W * .17, 0, 7); c.fill();
      for (let i = 0; i < 4; i++) { c.fillStyle = pal[1 + (i + (R() * 2 | 0)) % 4]; c.globalAlpha = .88; c.beginPath(); let y0 = hz + i * H * .12; c.moveTo(0, y0 + R() * 40); for (let x = 0; x <= W; x += W / 5) c.quadraticCurveTo(x - W / 10, y0 - R() * H * .13, x, y0 + (R() - .5) * H * .09); c.lineTo(W, H); c.lineTo(0, H); c.fill(); }
      c.globalAlpha = .05; for (let i = 0; i < 5000; i++) { c.fillStyle = R() < .5 ? '#000' : '#fff'; c.fillRect(R() * W, R() * H, 2, 2); } c.globalAlpha = 1;
      c.strokeStyle = '#f7f3ea'; c.lineWidth = W * .1; c.strokeRect(0, 0, W, H);
    }, { roughness: .55 });
    const key = ['art', o.seed || 1, w, h].join('_'); APT.mats[key] = m; k.picture(w - .03, h - .03, 0, y + h / 2, .026, key);
  };
  F.curtain = (k, w, d, o) => {
    const h = (o.h || 260) / 100, n = 90, g = new THREE.PlaneGeometry(w, h - .04, n, 6), p = g.attributes.position, fold = Math.max(3, Math.round(w / .085));
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + .5, v = p.getY(i) / h + .5; p.setZ(i, Math.sin(u * fold * 2 * PI) * d * .38 * (.75 + .25 * (1 - v)) + Math.sin(u * 23 + v * 2) * .004); }
    g.computeVertexNormals(); APT.mats.curtain.side = 2; k.geo(g, 0, h / 2 + .01, 0, o.mat || 'curtain', { bake: !o.mat });
  };

  /* ---------- אוכל ומטבח ---------- */
  F.diningTable = (k, w, d, o) => {
    const m = o.mat || 'walnut'; k.box(w, .026, d, 0, .724, 0, m, { r: .011, exact: true });
    for (const s of [-1, 1]) { k.box(w - .2, .045, .02, 0, .679, s * (d / 2 - .09), m); k.box(.02, .045, d - .2, s * (w / 2 - .09), .679, 0, m); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) leg(k, [a * (w / 2 - .085), .724, b * (d / 2 - .085)], [a * (w / 2 - .05), 0, b * (d / 2 - .05)], .021, .012, m);
    k.lathe([[0, 0], [.06, 0], [.13, .045], [.15, .065], [.145, .07], [.12, .05], [.05, .015], [0, .012]], .08, .75, 0, 'oak', small);
    for (let i = 0; i < 5; i++) k.sph(.034, .08 + Math.cos(i * 1.25) * .055 * (i ? 1 : 0), .8 + (i ? 0 : .03), Math.sin(i * 1.25) * .055 * (i ? 1 : 0), ['paper3', 'leaf2', 'paper1'][i % 3], small);
    k.lathe([[0, 0], [.045, 0], [.055, .06], [.045, .14], [.02, .2], [.026, .225]], -.36, .75, .02, 'terracotta', small); leaves(k, -.36, .96, .02, .26, 14, k.rnd, .18);
  };
  F.diningChair = (k, w, d, o) => {
    const m = o.mat || 'walnut'; k.geo(bent(.43, .4, .016, .9), 0, .67, -.2, m, { rx: -11 }); k.geo(bent(.39, .35, .022, .9), 0, .675, -.181, 'chairFabric', { rx: -11 });
    k.box(.44, .022, .42, 0, .425, .01, m, { r: .01 }); k.cushion(.42, .06, .4, 0, .44, .015, 'chairFabric', { puff: .25 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) leg(k, [a * .165, .43, b * .15], [a * .215, 0, b * .205], .016, .009, m);
  };
  /* משענת עץ מעוקלת */
  function bent(w, h, t, c) {
    const g = new THREE.BoxGeometry(w, h, t, 18, 12, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = p.getY(i) / h * 2, u = p.getX(i) / w * 2, s = (1 - .06 * v) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), 5) * .22), 1); const x = u * s * w / 2; p.setX(i, x); p.setY(i, p.getY(i) * (1 - .07 * Math.pow(Math.abs(u), 4))); p.setZ(i, p.getZ(i) + x * x * c); }
    g.computeVertexNormals(); return g;
  }
  /* רגל דקה שמצטמצמת כלפי מטה */
  function leg(k, a, b, r0, r1, mat) {
    const A = new THREE.Vector3(...a), D = A.clone().sub(new THREE.Vector3(...b)), L = D.length(), g = new THREE.CylinderGeometry(r0, r1, L, 14);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize())); k.geo(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, mat);
  }
  F.stool = (k) => {
    k.box(.4, .025, .37, 0, .63, 0, 'walnut', { r: .011 }); k.cushion(.38, .045, .35, 0, .648, 0, 'chairFabric', { puff: .25 }); k.geo(bent(.41, .15, .018, .8), 0, .88, -.2, 'walnut', { rx: -9 });
    for (const a of [-1, 1]) { leg(k, [a * .165, .86, -.185], [a * .19, 0, -.19], .013, .011, 'walnut'); leg(k, [a * .16, .635, .15], [a * .19, 0, .18], .014, .01, 'walnut'); k.box(.014, .02, .35, a * .182, .24, -.005, 'walnut', small); }
    k.box(.36, .02, .014, 0, .24, .167, 'brass', small);
  };
  F.stoolSlim = (k) => {
    k.cyl(.17, .165, .035, 0, .62, 0, 'oak', { seg: 40 }); k.cyl(.155, .16, .025, 0, .653, 0, 'chairFabric', { seg: 40 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) leg(k, [a * .1, .625, b * .1], [a * .165, 0, b * .165], .012, .009, 'oak');
    k.geo(new THREE.TorusGeometry(.183, .006, 8, 36), 0, .22, 0, 'brass', { rx: 90, bake: false });
  };
  F.bench = (k, w, d) => {
    k.box(w, .03, d, 0, .41, 0, 'oak', { r: .008, exact: true }); k.cushion(w - .02, .05, d - .03, 0, .44, 0, 'chairFabric', { puff: .2 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) leg(k, [a * (w / 2 - .12), .415, b * (d / 2 - .07)], [a * (w / 2 - .07), 0, b * (d / 2 - .04)], .017, .011, 'oak');
  };
  /* מראה גדולה על הקיר, במסגרת עץ דקה */
  F.mirrorWall = (k, w, d, o) => { const h = o.h / 100, y = o.y / 100; k.mirror(w - .03, h - .03, 0, y + h / 2, .028); k.box(w - .02, h - .02, .02, 0, y + .01, .012, 'chrome', { r: 0, bake: false }); for (const s of [-1, 1]) { k.box(.018, h, .035, s * (w / 2 - .009), y, .017, 'oak', { r: .003, bake: false }); k.box(w, .018, .035, 0, y + (s > 0 ? h - .018 : 0), .017, 'oak', { r: .003, bake: false }); } };
  F.pendant = (k, w, d, o) => {
    const y = o.y / 100, top = 2.9;
    if (o.style === 'track') { k.box(w, .03, .03, 0, top - .03, 0, 'trim', { r: .004, bake: false, cast: false }); const n = Math.round(w / .72); for (let i = 0; i < n; i++) { const x = -w / 2 + w * (i + .5) / n; k.cyl(.028, .028, .1, x, top - .14, 0, 'trim', { bake: false, cast: false }); k.cyl(.022, .022, .004, x, top - .143, 0, 'lampGlow', { bake: false, cast: false }); k.glow(x, top - .2, 0, 1.5, { r: .1, up: true }); } return; } // פס צילינדרים צמוד לתקרה
    if (o.style === 'line') { for (const s of [-1, 1]) k.cyl(.0025, .0025, top - y - .03, s * (w / 2 - .12), y + .03, 0, 'metalBlack', { seg: 6, bake: false, cast: false }); k.box(w, .03, .03, 0, y, 0, 'brass', { r: .006, bake: false }); k.box(w - .03, .006, .02, 0, y - .005, 0, 'lampGlow', { bake: false, cast: false }); for (const s of [-1, 1]) k.glow(s * w / 4, y - .02, 0, 1.25, { r: .12 }); return; }
    k.cyl(.05, .05, .02, 0, top - .02, 0, 'metalBlack', small); k.cyl(.003, .003, top - y - .15, 0, y + .15, 0, 'metalBlack', { seg: 6, bake: false, cast: false });
    if (o.style === 'globe') { k.sph(.1, 0, y + .1, 0, 'lampGlow', { cast: false, bake: false }); k.cyl(.03, .03, .05, 0, y + .18, 0, 'brass', small); k.glow(0, y, 0, .8, { r: .1 }); }
    else if (o.style === 'dome') { k.lathe([[.21, 0], [.205, .05], [.17, .12], [.1, .17], [.03, .19], [.03, .2]], 0, y, 0, 'metalBlack', small); k.lathe([[.0, .165], [.095, .16], [.163, .115], [.198, .05], [.204, .002]], 0, y, 0, 'brass', small); k.sph(.05, 0, y + .07, 0, 'lampGlow', { cast: false, bake: false }); k.glow(0, y + .01, 0, 1.3, { r: .14 }); }
    else { k.cyl(w / 2, w / 2, .2, 0, y, 0, 'lampShade', { open: true, seg: 48, cast: false, bake: false }); k.cyl(w / 2 - .01, w / 2 - .01, .008, 0, y + .01, 0, 'lampShade', { seg: 48, cast: false, bake: false }); k.glow(0, y - .02, 0, 1.6, { r: .2 }); }
  };
  F.island = (k, w, d) => {
    // front = צד המעבר למטבח; הצד האחורי עם מקום לברכיים
    k.box(w - .02, .84, d - .3, 0, .06, .14, 'islandBody', { r: .003, vertical: false }); k.box(w - .08, .06, d - .36, 0, 0, .14, 'dark');
    k.box(w, .04, d, 0, .9, 0, 'counter', { r: .004, exact: true }); for (const s of [-1, 1]) k.box(.04, .9, d, s * (w / 2 - .02), 0, 0, 'islandBody', { r: .003 });
    const n = 4, W = (w - .1) / n; for (let i = 0; i < n; i++) { const x = -w / 2 + .05 + W * (i + .5); for (const [y, h] of [[.08, .39], [.485, .39]]) { k.box(W - .006, h, .018, x, y, d / 2 - .008, 'kitchenFront', { r: .002 }); k.box(W * .5, .01, .018, x, y + h - .045, d / 2 + .008, 'brass', small); } }
    // כיריים: בחלק העליון של האי לפי התוכנית (z 89-149)
    const cx = w / 2 - .9; k.box(.6, .006, .51, cx, .94, .16, 'blackGlass', { r: .002, bake: false });
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.geo(new THREE.TorusGeometry(a * b > 0 ? .085 : .07, .0014, 6, 40), cx + a * .15, .9465, .16 + b * .12, 'grey', { rx: 90, bake: false, cast: false });
    k.lathe([[0, 0], [.1, 0], [.11, .01], [.11, .12], [.115, .125], [.104, .125], [.1, .015], [0, .012]], cx - .15, .947, .04, 'steel', small); k.box(.16, .014, .02, cx - .32, 1.04, .04, 'metalBlack', small);
    k.box(.4, .025, .27, -w / 2 + .75, .94, .06, 'walnut', { r: .01, ry: 12, bake: false }); for (let i = 0; i < 3; i++) k.sph(.038, -w / 2 + .66 + i * .08, 1.0, .05 + (i % 2) * .06, ['paper3', 'paper1', 'leaf2'][i], small);
    k.lathe([[0, 0], [.05, 0], [.065, .08], [.055, .2], [.04, .26], [.045, .27]], -w / 2 + .3, .94, -.12, 'glass', { cast: false, bake: false }); leaves(k, -w / 2 + .3, 1.1, -.12, .34, 22, k.rnd, .2);
  };
  F.kitchenCounter = (k, w, d, o) => { // hob = כיריים בקצה, מול הקיר שליד החלון
    const n = 4, W = w / n, f = d / 2, q = o.hob ? .62 : 0;
    k.box(w, .82, d - .06, 0, .08, -.02, 'kitchenFront', { r: 0 }); k.box(w, .08, d - .12, 0, 0, -.04, 'dark'); k.box(w, .03, d, 0, .9, 0, 'counter', { r: .003, exact: true });
    for (let i = 0; i < n; i++) { const x = -w / 2 + W * (i + .5), p = i === 0 ? [[.09, .395], [.49, .395]] : [[.09, .795]]; for (const [y, h] of p) { k.box(W - .005, h, .018, x, y, f - .04, 'kitchenFront', { r: .002 }); k.box(W * .5, .01, .018, x, y + h - .04, f - .024, 'brass', small); } }
    // ארונות עליונים מעל החלון
    k.box(w, .39, d - .02, 0, 2.505, -.01, 'kitchenTall', { r: 0 }); for (const s of [-1, 1]) k.box(w / 2 - .005, .385, .018, s * w / 4, 2.495, f - .002, 'kitchenTall', { r: .002, cast: false });
    // כיור מתחת לחלון
    const sx = w / 2 - 1.02 ; k.box(.6, .004, .42, sx, .9285, .02, 'steel', { r: .02, bake: false }); k.box(.55, .003, .37, sx, .9312, .02, 'dark', { r: .02, bake: false });
    k.tube([[sx, .93, -.24], [sx, 1.2, -.24], [sx, 1.29, -.16], [sx, 1.24, -.06], [sx, 1.18, -.05]], .012, 'brass', small); k.cyl(.022, .022, .03, sx, .93, -.24, 'brass', small); k.box(.008, .008, .07, sx + .035, 1.0, -.24, 'brass', small);
    k.box(w, .1, .012, 0, .93, -d / 2 + .006, 'counter', { r: 0 });
    const R = k.rnd; k.cyl(.035, .035, .18, sx + .42, .93, -.2, 'terracotta', small); k.box(.2, .3, .02, -w / 2 + .3 + (q && .47), .93, -.25, 'walnut', { rx: -10, bake: false }); k.box(.16, .24, .015, -w / 2 + .42 + (q && .47), .93, -.22, 'oak', { rx: -12, bake: false });
    // קומקום ומכונת קפה
    if (q) { hob(k, -w / 2 + .33, .93, .01); k.box(q - .01, .86, .34, -w / 2 + q / 2, 1.64, -f + .17, 'kitchenTall', { r: .003 }); k.box(q - .1, .012, .24, -w / 2 + q / 2, 1.63, -f + .18, 'steel', small); k.box(q, .7, .012, -w / 2 + q / 2, .93, -f + .007, 'counter', { r: 0 }); k.glow(-w / 2 + q / 2, 1.6, -f + .2, .4, { r: .06 }); }
    const ex = q ? w / 2 - .5 : -w / 2 + .75; k.box(.2, .3, .3, ex, .93, -.12, 'metalBlack', { r: .02, bake: false }).box(.16, .02, .12, ex, .94, .09, 'steel', small).box(.12, .06, .1, ex, 1.14, .07, 'steel', { r: .01, bake: false });
    for (let i = 0; i < 3; i++) { k.cyl(.04, .032, .07, w / 2 - .28 + i * .09, .93, -.2, 'terracotta', small); leaves(k, w / 2 - .28 + i * .09, 1, -.2, .13, 14, R, .22); }
  };
  /* מטבח בקו אחד: כיור, כיריים וארונות עליונים שנטמעים בקיר. corner = כמה ס"מ בקצה הימני נבלעים בפינה */
  F.kitchenLine = (k, w, d, o) => {
    const f = d / 2, c = (o.corner || 0) / 100, x0 = -w / 2 + c, x1 = w / 2, n = 4, W = (x1 - x0) / n, U = Math.round(w / .56), uw = w / U, ud = .36, uz = -f + ud / 2;
    k.box(w, .82, d - .06, 0, .08, -.02, 'kitchenFront', { r: 0 }); k.box(w, .08, d - .12, 0, 0, -.04, 'dark'); k.box(w, .03, d, 0, .9, 0, 'counter', { r: .003, exact: true }); k.box(w, .57, .012, 0, .93, -f + .006, 'counter', { r: 0 });
    for (let i = 0; i < n; i++) { const x = x0 + W * (i + .5); for (const [y, h] of i === 1 ? [[.09, .795]] : [[.09, .395], [.49, .395]]) { k.box(W - .006, h, .018, x, y, f - .04, 'kitchenFront', { r: .002, cast: false }); k.box(W * .4, .01, .018, x, y + h - .04, f - .024, 'brass', small); } }
    // ארונות עליונים עד התקרה, בגוון הקיר
    k.box(w, 1.395, ud - .02, 0, 1.5, uz - .01, 'kitchenTall', { r: 0 }); for (let i = 0; i < U; i++) k.box(uw - .008, 1.38, .018, -w / 2 + uw * (i + .5), 1.505, -f + ud - .008, 'kitchenTall', { r: .002, cast: false });
    k.box(x1 - x0 - .1, .008, .02, (x0 + x1) / 2, 1.491, -f + .2, 'lampGlow', { bake: false, cast: false }); for (const t of [.25, .75]) k.glow(x0 + (x1 - x0) * t, 1.48, -f + .22, .5, { r: .08 });
    // כיור וברז
    const sx = x0 + .52; k.box(.6, .004, .42, sx, .9285, .02, 'steel', { r: .02, bake: false }); k.box(.55, .003, .37, sx, .9312, .02, 'dark', { r: .02, bake: false });
    k.tube([[sx, .93, -.24], [sx, 1.2, -.24], [sx, 1.29, -.16], [sx, 1.24, -.06], [sx, 1.18, -.05]], .012, 'brass', small); k.cyl(.022, .022, .03, sx, .93, -.24, 'brass', small); k.box(.008, .008, .07, sx + .035, 1.0, -.24, 'brass', small);
    // כיריים וסיר
    const cx = x1 - .62; k.box(.6, .006, .51, cx, .93, .01, 'blackGlass', { r: .002, bake: false }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.geo(new THREE.TorusGeometry(a * b > 0 ? .085 : .07, .0014, 6, 40), cx + a * .15, .9365, .01 + b * .12, 'grey', { rx: 90, bake: false, cast: false });
    k.lathe([[0, 0], [.1, 0], [.11, .01], [.11, .12], [.115, .125], [.104, .125], [.1, .015], [0, .012]], cx + .15, .937, -.11, 'steel', small);
    const R = k.rnd, m = (sx + cx) / 2; k.box(.2, .3, .02, m + .1, .93, -.25, 'walnut', { rx: -10, bake: false }); k.box(.16, .24, .015, m + .22, .93, -.22, 'oak', { rx: -12, bake: false });
    for (let i = 0; i < 2; i++) { k.cyl(.04, .032, .07, m - .2 - i * .1, .93, -.2, 'terracotta', small); leaves(k, m - .2 - i * .1, 1, -.2, .13, 14, R, .22); }
    k.box(.2, .3, .28, x0 - c / 2, .93, -.12, 'metalBlack', { r: .02, bake: false }); k.box(.12, .06, .1, x0 - c / 2, 1.14, .06, 'steel', { r: .01, bake: false });
  };
  /* מחיצת צלעות עץ דקה עד התקרה */
  F.slatPanel = (k, w, d, o) => { const h = (o.h || 280) / 100, n = Math.round(d / .075); for (let i = 0; i < n; i++) k.box(w * .6, h, .028, 0, 0, -d / 2 + d * (i + .5) / n, 'oak', { r: .003, vertical: true }); };
  /* כיריים וסיר, מרכז ב-x,z על משטח בגובה y */
  function hob(k, x, y, z) {
    k.box(.58, .006, .51, x, y, z, 'blackGlass', { r: .002, bake: false }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.geo(new THREE.TorusGeometry(a * b > 0 ? .085 : .07, .0014, 6, 40), x + a * .15, y + .0065, z + b * .12, 'grey', { rx: 90, bake: false, cast: false });
    k.lathe([[0, 0], [.1, 0], [.11, .01], [.11, .12], [.115, .125], [.104, .125], [.1, .015], [0, .012]], x + .15, y + .007, z - .12, 'steel', small);
  }
  F.tallOven = (k, w, d) => {
    const f = d / 2, H = 2.895, m = 'kitchenTall'; k.box(w, H, d - .02, 0, 0, -.01, m, { r: 0 }); k.box(w, .07, .004, 0, 0, f - .009, 'dark', small);
    for (const [y0, y1] of [[.08, .7], [1.76, 2.49], [2.495, 2.88]]) k.box(w - .006, y1 - y0, .018, 0, y0, f - .002, m, { r: .002, cast: false });
    for (const [y, h] of [[.72, .59], [1.33, .4]]) { k.box(w - .02, h, .022, 0, y, f, 'blackGlass', { r: .004, bake: false }); k.box(w - .1, .014, .014, 0, y + h - .09, f + .04, 'steel', { r: .005, bake: false }); for (const s of [-1, 1]) k.box(.012, .012, .04, s * (w / 2 - .08), y + h - .089, f + .025, 'steel', small); k.picture(.1, .03, 0, y + h - .035, f + .0125, 'lampGlow'); }
  };
  /* תריס ונציאני: y תחתית, h גובה בס"מ */
  F.blind = (k, w, d, o) => { const y = o.y / 100, h = o.h / 100, n = Math.round(h / .042); k.box(w, .045, .055, 0, y + h - .045, 0, 'blind', small); for (let i = 0; i < n - 1; i++) k.box(w - .01, .003, .046, 0, y + .012 + i * .042, 0, 'blind', { rx: 24, r: 0, bake: false }); k.box(w - .01, .018, .046, 0, y - .012, 0, 'blind', small); for (const s of [-.36, 0, .36]) k.box(.012, h, .001, s * w, y, .025, 'blind', { r: 0, bake: false }); };
  function tallDoors(k, w, d, tall) {
    const H = 2.895, f = d / 2, W = w / 2, m = 'kitchenTall'; k.box(w, H, d - .02, 0, 0, -.01, m, { r: 0 }); k.box(w, .07, .004, 0, 0, f - .009, 'dark', small);
    for (const s of [-1, 1]) { for (const [y0, y1] of [[.08, .798], [.806, 2.082], [2.09, 2.486]]) k.box(W - .008, y1 - y0, .018, s * W / 2, y0, f - .002, m, { r: .002, cast: false }); handle(k, s * .035, .98, f + .018, tall); handle(k, s * .035, .5, f + .018, .26); }
    k.box(w - .008, .385, .018, 0, 2.494, f - .002, m, { r: .002, cast: false });
  }
  F.fridge = (k, w, d) => tallDoors(k, w, d, .72);
  F.tallCabinet = (k, w, d) => tallDoors(k, w, d, .32);

  /* ---------- חדרי שינה ---------- */
  F.bed = (k, w, d, o) => {
    const h = o.frame === 'oak' ? .3 : .34, z0 = -d / 2, f = o.frame, R = k.rnd;
    k.box(w, .2, d, 0, .1, 0, f, { r: f === 'oak' ? .01 : .04 }); k.box(w, o.frame === 'oak' ? .8 : .98, .08, 0, .08, z0 + .04, f, { r: f === 'oak' ? .01 : .035 });
    if (f !== 'oak') for (let i = 0; i < 4; i++) k.box(w / 4 - .008, .62, .05, -w / 2 + w / 4 * (i + .5), .42, z0 + .09, f, { r: .022 });
    legs(k, w, d, .1, .025, 'walnut', .1);
    const mw = w - .08, md = d - .14; k.box(mw, .22, md, 0, .28, .04, 'linen', { r: .06 });
    k.drape(mw + .01, md * .5, 0, .505, z0 + .11 + md * .28, 'linen', { drop: .2, loft: .045, foot: false }); k.drape(mw + .03, md * .34, 0, .535, z0 + .11 + md * .66, o.cover, { drop: .3, loft: .04 });
    const n = o.pillows || 1, pw = n === 2 ? mw / 2 - .05 : Math.min(.75, mw - .2);
    for (let i = 0; i < n; i++) { const x = n === 2 ? (i ? 1 : -1) * mw / 4 : 0; k.cushion(pw, .16, .44, x, .47, z0 + .36, 'linen', { puff: .75, rx: 14, ry: (R() - .5) * 6 }); k.pillow(.42, x * .85, .7, z0 + .37 + .12, i % 2 ? 'cushionB' : o.cover, { rx: -24, ry: (R() - .5) * 24, t: .08 }); }
    if (o.teddy) teddy(k, mw / 2 - .22, .53, z0 + .72);
  };
  function teddy(k, x, y, z) {
    const m = 'teddy', l = 'teddyLight', b = small, S = (r, a, h, c, mm, e) => k.sph(r, x + a, y + h, z + c, mm, { ...b, seg: 16, ...e });
    S(.085, 0, .09, 0, m, { sy: 1.15 }); S(.055, 0, .085, .045, l); S(.07, 0, .235, .01, m); S(.03, 0, .222, .07, l); S(.01, 0, .232, .1, 'dark');
    for (const s of [-1, 1]) { S(.026, s * .052, .295, 0, m); S(.035, s * .1, .13, .03, m, { sy: 1.6, rz: s * 40 }); S(.04, s * .06, .03, .1, m, { sz: 1.5 }); S(.008, s * .026, .25, .073, 'dark'); }
  }
  F.nightstand = (k, w, d, o) => {
    k.box(w, .32, d, 0, .14, 0, 'oak', { r: .006 }); for (const y of [.155, .31]) { k.box(w - .02, .145, .016, 0, y, d / 2 + .002, 'oak', { r: .003 }); k.sph(.012, 0, y + .07, d / 2 + .018, 'brass', small); } legs(k, w, d, .14, .015, 'walnut', .05);
    if (o.lamp) { k.lathe([[0, 0], [.055, 0], [.065, .04], [.05, .12], [.02, .16], [.015, .2]], 0, .46, -.05, 'terracotta', small); k.cyl(.08, .115, .16, 0, .64, -.05, 'lampShade', { open: true, cast: false, bake: false, seg: 32 }); k.glow(0, .7, -.05, .7, { r: .1 }); }
    k.box(.14, .02, .19, w * .18, .46, d * .2, 'paper2', { ry: 20, bake: false });
  };
  F.desk = (k, w, d, o) => {
    k.box(w, .03, d, 0, .71, 0, 'oak', { r: .004, exact: true }); const leg = 'metalBlack';
    for (const s of [-1, 1]) { k.box(.03, .71, .03, s * (w / 2 - .03), 0, -d / 2 + .04, leg).box(.03, .71, .03, s * (w / 2 - .03), 0, d / 2 - .04, leg).box(.03, .03, d - .08, s * (w / 2 - .03), .68, 0, leg); }
    if (w > .9) { const dw = .36; k.box(dw, .5, d - .1, w / 2 - dw / 2 - .06, .2, -.02, 'wardrobe', { r: .004 }); for (let i = 0; i < 3; i++) k.box(dw - .02, .155, .016, w / 2 - dw / 2 - .06, .21 + i * .163, d / 2 - .065, 'wardrobe', { r: .003 }); }
    const R = k.rnd, y = .74;
    if (o.monitor) { k.box(.56, .33, .018, -.1, y + .13, -d / 2 + .16, 'dark', { r: .005, bake: false }); k.picture(.54, .31, -.1, y + .296, -d / 2 + .1695, 'desktop'); k.box(.04, .16, .02, -.1, y, -d / 2 + .14, 'steel', small); k.box(.2, .008, .15, -.1, y, -d / 2 + .15, 'steel', small); k.box(.38, .012, .12, -.1, y, d / 2 - .2, 'whitePlastic', small); k.box(.055, .02, .09, .17, y, d / 2 - .2, 'whitePlastic', { r: .01, bake: false }); }
    if (o.laptop && !o.monitor) { k.box(.32, .012, .22, 0, y, .02, 'steel', { r: .004, bake: false }); k.box(.32, .21, .007, 0, y + .008, -.105, 'steel', { rx: -14, r: .003, bake: false }); k.picture(.3, .19, 0, y + .111, -.0995, 'desktop', { rx: -14 }); k.box(.28, .002, .1, 0, y + .0115, -.01, 'dark', small); }
    k.cyl(.035, .032, .1, -w / 2 + .12, y, -d / 2 + .12, 'terracotta', small); for (let i = 0; i < 5; i++) k.cyl(.003, .003, .15, -w / 2 + .12 + (R() - .5) * .03, y + .02, -d / 2 + .12 + (R() - .5) * .03, PAPERS[i], { rz: (R() - .5) * 20, seg: 6, bake: false });
    const lx = w / 2 - .14; k.cyl(.06, .065, .015, lx, y, -d / 2 + .12, 'metalBlack', small); k.tube([[lx, y, -d / 2 + .12], [lx, y + .3, -d / 2 + .1], [lx - .16, y + .4, -d / 2 + .2]], .006, 'metalBlack', small); k.lathe([[.055, 0], [.03, .05], [.012, .06]], lx - .17, y + .35, -d / 2 + .21, 'metalBlack', small);
    k.box(.2, .018, .14, -w / 2 + .28, y, .08, 'paper5', { ry: -14, bake: false });
  };
  F.deskChair = (k) => {
    k.cushion(.46, .09, .45, 0, .43, 0, 'deskChair', { puff: .25 }); k.box(.42, .5, .05, 0, .56, -.21, 'deskChair', { r: .024, rx: -9 });
    k.cyl(.022, .022, .3, 0, .14, 0, 'metalBlack', { seg: 14 }); for (const s of [-1, 1]) k.tube([[s * .22, .45, -.08], [s * .27, .5, -.06], [s * .27, .66, -.06], [s * .27, .67, .12]], .012, 'metalBlack', small);
    for (let i = 0; i < 5; i++) { const a = i * 1.2566; k.tube([[0, .13, 0], [Math.sin(a) * .27, .07, Math.cos(a) * .27]], .015, 'metalBlack', small); k.sph(.028, Math.sin(a) * .27, .03, Math.cos(a) * .27, 'dark', { seg: 12, bake: false }); }
  };
  F.wardrobe = (k, w, d, o) => {
    const h = (o.h || 240) / 100, n = o.doors || 3, W = w / n, f = d / 2, m = o.mat || 'wardrobe';
    k.box(w, h, d - .025, 0, 0, -.0125, m, { r: 0 });
    for (let i = 0; i < n; i++) { const x = -w / 2 + W * (i + .5); if (o.sliding) { k.box(W + .01, h - .1, .018, x, .06, f - (i % 2 ? .012 : -.004), i % 2 ? m : 'oak', { r: .002, vertical: true }); k.box(.02, h - .1, .022, x + (i % 2 ? -1 : 1) * (W / 2 - .02), .06, f + .004, 'brass', small); } else { k.box(W - .004, h - .1, .02, x, .07, f - .012, m, { r: .002 }); handle(k, x + (i % 2 ? -1 : 1) * (W / 2 - .04), h * .36, f + .008, .4); } }
    k.box(w, .06, d - .06, 0, 0, -.02, m, { r: 0 });
  };
  F.wallShelf = (k, w, d, o) => { const R = APT.rng(o.seed || 1), y = o.y / 100; for (const yy of [y, y + .36]) { k.box(w, .025, d, 0, yy, 0, 'oak', { r: .003 }); books(k, -w / 2 + .03 + R() * .2, w * .15 + R() * .1, yy + .025, 0, .27, R); deco(k, w / 2 - .18, yy + .025, 0, R); } };
  F.bookcase = (k, w, d, o) => {
    const h = (o.h || 200) / 100, R = APT.rng(o.seed || 1), n = Math.max(1, Math.round(w / .5)), W = w / n, rows = Math.round(h / .34), m = 'oak';
    k.box(w, h, .012, 0, 0, -d / 2 + .006, m, { r: 0 }); for (let i = 0; i <= n; i++) k.box(.02, h, d, -w / 2 + .01 + (w - .02) * i / n, 0, 0, m, { r: .001, vertical: true }); for (let j = 0; j <= rows; j++) k.box(w, .02, d - .004, 0, (h - .02) * j / rows, 0, m, { r: .001 });
    const rh = h / rows; for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const x0 = -w / 2 + .025 + W * i, y = (h - .02) * j / rows + .02, q = R(); if (j === 0 && d > .3) { k.box(W - .06, rh - .07, d - .08, x0 + W / 2 - .02, y, .02, 'wicker', { r: .02, bake: false }); continue; } if (q < .68) { const e = x0 + (W - .05) * (.5 + R() * .5); books(k, x0, e, y, Math.min(0, d / 2 - .1), rh - .04, R); if (e < x0 + W - .22) deco(k, e + .12, y, 0, R); } else { deco(k, x0 + W * .3, y, 0, R); if (R() < .6) deco(k, x0 + W * .72, y, 0, R); } }
  };
  F.sofaBed = (k, w, d) => {
    const m = 'sofaBed'; k.box(w, .24, d - .04, 0, .1, 0, m, { r: .04 }); for (const s of [-1, 1]) k.box(.1, .5, d - .06, s * (w / 2 - .05), .1, 0, m, { r: .045 });
    k.box(w - .18, .6, .2, 0, .22, -d / 2 + .13, m, { r: .07, rx: -8 }); k.cushion(w - .21, .18, d - .26, 0, .31, .09, m, { puff: .25 }); k.pillow(.42, .08, .68, -d / 2 + .34, 'cushionA', { rx: -20, ry: 10, t: .08 }); legs(k, w, d, .1, .018, 'walnut', .08);
  };
  F.airFilter = (k, w, d, o) => { // מערכת סינון אוויר לממ"ד
    const y = o.y / 100; k.box(w, .42, d, 0, y, 0, 'whitePlastic', { r: .02 }); for (let i = 0; i < 3; i++) { const x = (i - 1) * w * .31; k.cyl(.1, .1, .02, x, y + .21, d / 2, 'grey', { rx: 90, mid: true, bake: false }); k.geo(new THREE.TorusGeometry(.07, .009, 8, 28), x, y + .21, d / 2 + .02, 'dark', small); for (let j = 0; j < 3; j++) k.box(.13, .012, .01, x, y + .204, d / 2 + .02, 'dark', { rz: j * 60, bake: false }); }
  };

  /* ---------- חדרים רטובים ---------- */
  function faucet(k, x, y, z, m = 'brass') { k.cyl(.02, .022, .05, x, y, z, m, small); k.tube([[x, y + .03, z], [x, y + .17, z], [x, y + .2, z + .05], [x, y + .17, z + .12]], .011, m, small); k.box(.012, .01, .06, x + .03, y + .06, z + .01, m, small); }
  F.vanity = (k, w, d, o) => {
    k.box(w, .4, d - .02, 0, .42, -.01, 'oak', { r: .004 }); for (const y of [.43, .625]) { k.box(w - .012, .185, .016, 0, y, d / 2 - .012, 'oak', { r: .003, vo: y }); k.box(w * .4, .01, .016, 0, y + .15, d / 2 + .002, 'brass', small); }
    k.box(w, .03, d, 0, .82, 0, 'counter', { r: .003, exact: true });
    k.lathe([[0, .02], [.13, .025], [.19, .06], [.205, .125], [.215, .125], [.205, .05], [.14, 0], [0, 0]], 0, .85, .03, 'ceramic', { sx: 1.1, sz: .82, bake: false }); faucet(k, 0, .85, -d / 2 + .06);
    k.mirror(w * .95, .85, 0, 1.58, -d / 2 + .028); k.box(w * .95 + .02, .87, .02, 0, 1.145, -d / 2 + .014, 'chrome', { r: .003, bake: false });
    k.cyl(.03, .03, .13, w / 2 - .1, .85, -.05, 'terracotta', small); k.cyl(.035, .03, .1, -w / 2 + .1, .85, -.08, 'terracotta', small); leaves(k, -w / 2 + .1, .94, -.08, .14, 12, k.rnd, .25);
    k.box(w * .7, .03, .06, 0, 2.06, -d / 2 + .05, 'lampGlow', { bake: false, cast: false }); k.glow(0, 2.03, -d / 2 + .14, .8, { r: .12 }); k.box(.28, .1, .2, -.15, .2, 0, 'towel', { r: .03, bake: false }); k.box(w - .1, .015, d - .12, 0, .18, 0, 'oak');
  };
  F.basin = (k, w, d) => { k.box(w, .14, d, 0, .72, 0, 'ceramic', { r: .02 }); k.box(w - .06, .004, d - .1, 0, .857, .02, 'grey', { r: .02, bake: false }); faucet(k, 0, .86, -d / 2 + .03); k.live(APT.makeMirror(.56, .56, true), 0, 1.55, -d / 2 + .024); k.cyl(.27, .27, .018, 0, 1.55, -d / 2 + .0125, 'chrome', { rx: 90, mid: true, seg: 40, bake: false }).cyl(.292, .292, .016, 0, 1.55, -d / 2 + .012, 'brass', { rx: 90, mid: true, seg: 48, bake: false }); };
  F.mirrorRound = (k, w, d, o) => { const y = o.y / 100 + w / 2; k.live(APT.makeMirror(w, w, true), 0, y, d / 2 + .013); k.cyl(w / 2 - .01, w / 2 - .01, .019, 0, y, .0125, 'chrome', { rx: 90, mid: true, seg: 48, bake: false }).cyl(w / 2 + .014, w / 2 + .014, .016, 0, y, .012, 'brass', { rx: 90, mid: true, seg: 56, bake: false }); };
  F.toilet = (k, w, d) => {
    const c = 'ceramic', z = d / 2 - .245, L = (p, y) => k.lathe(p, 0, y, z, c, { sz: 1.28, bake: false });
    L([[0, .1], [.1, .1], [.15, .16], [.178, .3], [.182, .36], [.17, .37], [0, .37]], 0); L([[0, .372], [.186, .372], [.19, .385], [.182, .402], [0, .406]], 0); k.box(.33, .27, Math.max(.1, d / 2 + z - .02), 0, .11, (-d / 2 + z) / 2, c, { r: .05, bake: false }); k.box(.35, .035, .16, 0, .37, z - .2, c, { r: .015, bake: false });
    k.box(.24, .16, .012, 0, .82, -d / 2 + .008, 'chrome', { r: .004, bake: false }); k.cyl(.055, .055, .1, w / 2 + .1, .68, -d / 2 + .1, 'linen', { rz: 90, mid: true, bake: false }); k.box(.02, .02, .1, w / 2 + .1, .74, -d / 2 + .05, 'brass', small);
  };
  F.shower = (k, w, d) => {
    const f = d / 2; k.box(.8, .004, .06, 0, .005, -f + .14, 'steel', small);
    k.box(.8, 2.05, .008, w / 2 - .4, .03, f - .01, 'glass', { cast: false, bake: false, r: 0 }); for (const s of [0, .8]) k.box(.014, 2.05, .02, w / 2 - s, .03, f - .01, 'metalBlack', small); k.box(.8, .02, .02, w / 2 - .4, 2.07, f - .01, 'metalBlack', small);
    const x = -w / 2 - .14; k.tube([[x, 1.0, .02], [x + .04, 1.0, .02], [x + .05, 1.05, .02], [x + .05, 2.12, .02], [x + .08, 2.16, .02], [x + .38, 2.16, .02]], .011, 'brass', small); k.cyl(.13, .13, .012, x + .4, 2.135, .02, 'brass', small); k.box(.05, .05, .22, x + .04, 1.02, .02, 'brass', { r: .012, bake: false });
    k.tube([[x + .06, 1.02, .1], [x + .1, .7, .16], [x + .07, .9, .22], [x + .05, 1.35, .2]], .006, 'chrome', small); k.cyl(.02, .025, .16, x + .06, 1.32, .2, 'brass', { rx: 20, bake: false });
    for (let i = 0; i < 3; i++) k.cyl(.028, .028, .16 - i * .02, -w / 2 + .1 + i * .08, 1.12, -f + .1, ['terracotta', 'whitePlastic', 'cushionB'][i], small); k.box(.32, .015, .12, -w / 2 + .18, 1.1, -f + .1, 'counter', small);
  };
  F.bathtub = (k, w, d, o) => {
    const m = 'ceramic', t = .07, h = .56; if (o.front) k.box(w, h - .025, t, 0, 0, d / 2 - t / 2 + .002, o.front, { r: 0, uo: -.205, vo: (h - .025) / 2 }); k.box(w, h, t, 0, 0, d / 2 - t / 2 - (o.front ? .003 : 0), m, { r: .02 }).box(w, h, .1, 0, 0, -d / 2 + .05, m, { r: .02 }); for (const s of [-1, 1]) k.box(t, h, d, s * (w / 2 - t / 2), 0, 0, m, { r: .02 });
    k.box(w - .1, .14, d - .1, 0, 0, 0, m, { r: .01 }); for (const s of [-1, 1]) k.box(.08, .46, d - .16, s * (w / 2 - .1), .1, 0, m, { rz: s * -12, r: .03 }); k.cyl(.03, .03, .004, w / 2 - .4, .14, 0, 'chrome', small);
    k.box(.22, .05, .06, .1, .72, -d / 2 + .05, 'brass', { r: .02, bake: false }); k.cyl(.013, .013, .16, .1, .72, -d / 2 + .13, 'brass', { rx: 90, mid: true, bake: false }); k.tube([[.2, .74, -d / 2 + .08], [.3, .6, -d / 2 + .14], [.42, .75, -d / 2 + .12], [.46, 1.1, -d / 2 + .06]], .006, 'chrome', small); k.cyl(.02, .025, .18, .46, 1.05, -d / 2 + .06, 'brass', { rx: 15, bake: false });
    k.drape(.4, .2, -.3, h + .004, d / 2 - .2, 'towel', { drop: .01, loft: .01, foot: true }); k.box(.4, .32, .012, -.3, h - .32, d / 2 + .008, 'towel', { r: .005, bake: false });
    const duck = [-.5, h, -d / 2 + .05]; k.sph(.035, duck[0], duck[1] + .03, duck[2], 'paper3', small).sph(.022, duck[0] + .02, duck[1] + .075, duck[2], 'paper3', small).cyl(.0, .008, .02, duck[0] + .046, duck[1] + .073, duck[2], 'paper1', { rz: -90, mid: true, bake: false });
  };
  F.towelRail = (k, w, d, o) => { const y = o.y / 100; k.cyl(.009, .009, w, 0, y + .4, .06, 'brass', { rz: 90, mid: true, bake: false }); for (const s of [-1, 1]) k.box(.015, .015, .06, s * (w / 2 - .01), y + .393, .03, 'brass', small); const tw = w * .8; k.box(tw, .58, .02, 0, y - .17, .078, 'towel', { r: .009, bake: false }).box(tw, .4, .018, 0, y, .042, 'towel', { r: .008, bake: false }).box(tw, .022, .05, 0, y + .399, .06, 'towel', { r: .01, bake: false }); };
  F.washer = (k, w, d, o) => {
    const m = 'whitePlastic', f = d / 2, y = .02; k.box(w - .02, .83, d - .04, 0, y, -.02, m, { r: .015 }); k.box(w - .05, .1, .012, 0, .73, f - .04, m, { r: .004 }); k.box(.16, .055, .006, .1, .755, f - .032, 'blackGlass', small); k.cyl(.03, .034, .03, -.05, .78, f - .02, 'chrome', { rx: 90, mid: true, bake: false }); k.box(.14, .06, .006, -.2, .752, f - .032, m, { r: .002, bake: false });
    k.geo(new THREE.TorusGeometry(.175, .028, 14, 44), 0, .42, f - .035, o.dryer ? 'steel' : 'grey', small); k.sph(.165, 0, .42, f - .06, 'blackGlass', { sz: .35, bake: false, seg: 32 }); k.box(.05, .1, .02, .185, .37, f - .02, 'chrome', { r: .008, bake: false });
  };
  F.laundryTop = (k, w, d) => {
    k.box(w, .035, d - .1, 0, .87, .05, 'oak', { r: .004 }); const z = -d / 2 + .16, R = k.rnd;
    for (let i = 0; i < 2; i++) { const W = w / 2; k.box(W - .004, .7, .32, (i - .5) * W, 1.7, z, 'wardrobe', { r: .003 }); handle(k, (i - .5) * .1, 1.72, z + .168, .16); } k.box(w, .025, .24, 0, 1.4, z - .04, 'oak', { r: .003 });
    for (let i = 0; i < 4; i++) k.cyl(.045, .045, .16 + R() * .06, -.5 + i * .13, 1.425, z - .04, ['terracotta', 'whitePlastic', 'cushionB', 'paper3'][i], small); for (let i = 0; i < 3; i++) k.box(.3, .06, .2, .38, 1.425 + i * .06, z - .04, i % 2 ? 'towel' : 'linen', { r: .025, bake: false });
    k.box(.42, .16, .3, -.35, .905, .08, 'wicker', { r: .04, bake: false }).box(.36, .06, .24, -.35, 1.03, .08, 'towel', { r: .03, bake: false });
  };
  F.basket = (k, w, d) => { k.box(w - .02, .55, d - .02, 0, 0, 0, 'wicker', { r: .05 }); k.box(w, .03, d, 0, .55, 0, 'oak', { r: .012 }); };

  /* ---------- מרפסת ---------- */
  F.fan = (k) => {
    const T = THREE, g = new T.Group(), M = APT.mats; const add = (geo, m, x, y, z, ry = 0, rx = 0) => { const q = new T.Mesh(geo, M[m]); q.position.set(x, y, z); q.rotation.set(rx, ry, 0, 'YXZ'); g.add(q); return q; };
    k.cyl(.07, .05, .06, 0, 2.84, 0, 'metalBlack', small).cyl(.013, .013, .22, 0, 2.62, 0, 'metalBlack', small); add(new T.CylinderGeometry(.1, .085, .11, 28), 'metalBlack', 0, 0, 0);
    for (let i = 0; i < 3; i++) { const s = new T.Shape(); s.moveTo(0, -.05); s.bezierCurveTo(.25, -.12, .5, -.08, .66, -.02); s.quadraticCurveTo(.69, .03, .64, .06); s.bezierCurveTo(.4, .09, .2, .07, 0, .05); const b = new T.ExtrudeGeometry(s, { depth: .012, bevelEnabled: false }); b.rotateX(-PI / 2 + .16); APT.boxUV(b); add(b, 'walnut', 0, -.02, 0, i * 2.0944); b.translate(.06, 0, 0); }
    k.live(g, 0, 2.58, 0); g.userData.spin = 1.6;
  };
  F.loungeSet = (k, w, d) => {
    k.box(w, .06, d * .9, 0, .2, 0, 'oak', { r: .01 }); legs(k, w, d * .9, .2, .02, 'oak', .06); k.box(w, .05, .05, 0, .66, -d * .45 + .03, 'oak', { r: .01 }); for (const s of [-1, 1]) { k.box(.05, .5, .05, s * (w / 2 - .025), .2, -d * .45 + .03, 'oak', { r: .008 }).box(.06, .035, d * .9, s * (w / 2 - .03), .56, 0, 'oak', { r: .01 }).box(.05, .36, .05, s * (w / 2 - .025), .2, d * .45 - .03, 'oak', { r: .008 }); }
    for (const s of [-1, 1]) { k.cushion(w / 2 - .08, .15, d * .78, s * (w / 4 - .02), .26, .04, 'curtain', { puff: .3 }); k.pillow(w / 2 - .12, s * (w / 4 - .02), .6, -d * .3, 'curtain', { rx: -14, h: .42, t: .1 }); } k.pillow(.42, -w / 2 + .32, .6, -d * .3 + .14, 'cushionA', { rx: -18, t: .08 }).pillow(.42, w / 2 - .32, .6, -d * .3 + .14, 'cushionB', { rx: -18, t: .08 });
  };
  F.bistro = (k, w, d) => {
    k.cyl(.33, .33, .025, 0, .71, 0, 'oak', { seg: 44 }).cyl(.022, .022, .7, 0, .02, 0, 'metalBlack').cyl(.2, .21, .02, 0, 0, 0, 'metalBlack', { seg: 36 }); k.cyl(.045, .035, .08, .08, .735, .05, 'terracotta', small); leaves(k, .08, .81, .05, .15, 16, k.rnd, .25);
    for (const s of [-1, 1]) { const x = s * (w / 2 - .12), kk = (a, b, c) => [x + a * s, b, c]; k.box(.4, .03, .4, x - s * .02, .44, 0, 'oak', { r: .012 }); k.box(.03, .3, .4, x + s * .18, .6, 0, 'oak', { r: .012, rz: -s * 8 }); for (const a of [-1, 1]) { k.tube([kk(-.18, .44, a * .17), kk(-.2, 0, a * .18)], .01, 'metalBlack', small); k.tube([kk(.18, .9, a * .17), kk(.16, .45, a * .17), kk(.2, 0, a * .18)], .01, 'metalBlack', small); } }
  };
  F.planter = (k, w, d, o) => { const R = APT.rng(o.seed || 1), m = 'terracotta'; k.box(w, .42, d, 0, 0, 0, m, { r: .02 }); k.box(w - .05, .01, d - .05, 0, .415, 0, 'soil', small); const n = Math.round(Math.max(w, d) / .16); for (let i = 0; i < n; i++) { const t = (i + .5) / n - .5; leaves(k, w > d ? t * w * .85 : (R() - .5) * .1, .42, w > d ? (R() - .5) * .1 : t * d * .85, .38 + R() * .3, 20, R, .12 + R() * .1); } };
  F.boiler = (k) => { k.cyl(.23, .23, 1.2, 0, .9, 0, 'whitePlastic', { seg: 32 }); for (const s of [-1, 1]) k.cyl(.012, .012, .5, s * .08, .4, 0, 'brass', small); };

  /* ---------- צורות עגולות (גרסה 5) ---------- */
  /* חצי חתך מעוגל: רוחב, גובה, רדיוס פינה, קימור עליון */
  function half(hw, h, r, crown = 0) {
    const p = [[0, 0]]; for (let i = 0; i <= 6; i++) { const a = -PI / 2 + i / 6 * PI / 2; p.push([hw - r + Math.cos(a) * r, r + Math.sin(a) * r]); }
    for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; p.push([hw - r + Math.cos(a) * r, h - r + Math.sin(a) * r]); }
    for (let i = 1; i <= 4; i++) { const u = (hw - r) * (1 - i / 4); p.push([u, h + crown * (1 - (u / (hw - r)) ** 2)]); } return p;
  }
  /* סיבוב של חתך סביב ציר, עם מרקם במטרים אמיתיים */
  function turn(k, pts, x, y, z, mat, o = {}) {
    const len = o.len ?? PI * 2, seg = o.seg || 48, g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(Math.max(0, p[0]), p[1])), seg, o.from || 0, len), uv = g.attributes.uv, n = pts.length, R = Math.max(...pts.map(p => p[0])), L = [0];
    for (let j = 1; j < n; j++) L.push(L[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]));
    for (let i = 0; i <= seg; i++) for (let j = 0; j < n; j++) uv.setXY(i * n + j, i / seg * len * R, L[j]);
    return k.geo(g, x, y, z, mat, { ...o, keepUV: true });
  }
  /* גוף מעוקל לאורך קשת, עם קצוות עגולים. מרכז הקשת ב-(0,zc), הגב לכיוון ‎-z, a = חצי זווית */
  function band(k, R, hw, h, r, a, y, zc, mat, crown, o = {}) {
    const p = half(hw, h, r, crown), full = [...p.map(q => [R + q[0], q[1]]), ...p.slice(0, -1).reverse().map(q => [R - q[0], q[1]])];
    turn(k, full, 0, y, zc, mat, { from: PI - a, len: a * 2, seg: 56, ...o });
    for (const s of [-1, 1]) { const t = PI + s * a; turn(k, p, Math.sin(t) * R, y, zc + Math.cos(t) * R, mat, { from: s > 0 ? t : t - PI, len: PI, seg: 24, ...o }); }
  }
  const ring = (x, z, r, n = 14) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * PI * 2) * r, z + Math.sin(i / n * PI * 2) * r]);

  /* ספה מעוגלת אחת שחובקת את הסלון. הפונקציה מחזירה את קו המתאר להליכה */
  F.sofaArc = (k, w, d) => {
    const R = 1.45, hw = .46, a = .733, zc = -d / 2 + R + hw, m = 'sofa';
    band(k, R, .38, .1, .01, a, 0, zc, 'dark', 0, { cast: false }); band(k, R, hw, .33, .13, a, .09, zc, m, .03); band(k, R + .325, .135, .5, .13, a * .86, .27, zc, m, .01);
    const at = (t, r) => [Math.sin(PI + t) * r, zc + Math.cos(PI + t) * r];
    for (const [t, s, mat, ry] of [[-.5, .46, 'sofaPillow', 6], [-.2, .4, 'cushionB', -8], [.52, .46, 'sofaPillow', -6]]) { const [x, z] = at(t, R + .1); k.pillow(s, x, .43 + s / 2, z, mat, { ry: t * 180 / PI + ry, rx: -20, t: .085 }); }
    const out = [], inn = []; for (let i = -4; i <= 4; i++) { const t = i / 4 * (a + .2); out.push(at(t, R + hw)); inn.unshift(at(t, R - hw)); } return [[...out, ...inn]];
  };
  /* שתי אבנים נמוכות במקום שולחן סלון */
  F.pebbles = (k, w, d) => {
    const x = -w / 2 + .42, x2 = w / 2 - .24; turn(k, half(.42, .29, .09), x, 0, 0, 'stoneTop'); turn(k, half(.24, .4, .06), x2, 0, .16, 'oak');
    k.box(.27, .024, .2, x - .08, .29, .1, 'paper4', { ry: 18, bake: false }).box(.22, .02, .16, x - .08, .314, .1, 'paper1', { ry: 8, bake: false }); k.lathe([[0, 0], [.05, 0], [.11, .03], [.115, .04], [.05, .012], [0, .012]], x + .14, .29, -.12, 'cushionB', small);
    k.lathe([[0, 0], [.03, 0], [.04, .05], [.042, .08], [.037, .08], [.034, .01], [0, .008]], x2, .4, .16, 'ceramic', small); return [ring(x, 0, .42), ring(x2, .16, .24)];
  };
  F.rugRound = (k, w) => { k.cyl(w / 2, w / 2, .018, 0, .001, 0, 'rug', { seg: 72, cast: false }); k.cyl(w / 2 - .16, w / 2 - .16, .004, 0, .018, 0, 'sofaPillow', { seg: 72, cast: false, bake: false }); k.cyl(w / 2 - .19, w / 2 - .19, .004, 0, .0205, 0, 'rug', { seg: 72, cast: false, bake: false }); };
  /* קיר השמש: עיגול טיח מואר מאחור, הטלוויזיה בתוכו ומדף אבן מרחף */
  F.sunWall = (k, w, d, o) => {
    const y = 1.33, r = 1.12, z = -d / 2; k.cyl(r, r, .03, 0, y, z + .035, 'wall', { rx: 90, mid: true, seg: 96, cast: false }); k.geo(new THREE.TorusGeometry(r - .004, .009, 8, 120), 0, y, z + .02, 'lampGlow', { bake: false, cast: false });
    for (const t of [.6, 1.57, 2.54]) k.glow(Math.cos(t) * (r + .05), y + Math.sin(t) * r, z + .12, .35, { r: .05, up: true });
    F.tv(k, 1.4, .05, { y: 96 }); k.box(w, .15, d - .02, 0, .2, .01, 'stoneTop', { r: .07, exact: true }); k.box(.7, .06, .08, 0, .35, .02, 'metalBlack', { r: .03, bake: false });
    k.lathe([[0, 0], [.05, 0], [.075, .06], [.08, .14], [.05, .22], [.03, .26], [.035, .28]], w / 2 - .3, .35, .02, 'sofaPillow', small); k.sph(.06, w / 2 - .52, .41, .03, 'brass', small);
  };
  /* כיסא ביצה תלוי מהתקרה */
  F.swingPod = (k) => {
    APT.mats.wicker.side = 2; const A = .47, H = .62, cy = 1.0, op = .95, n = 26, P = (v, t) => [Math.sin(t) * Math.sin(v) * A, cy + Math.cos(v) * H, Math.cos(t) * Math.sin(v) * A * .92 - .02];
    for (let i = 0; i <= n; i++) { const t = op + (PI * 2 - op * 2) * i / n; k.tube(Array.from({ length: 9 }, (_, j) => P(.04 + (PI - .08) * j / 8, t)), i % n ? .006 : .014, 'wicker', { seg: 22, bake: false }); }
    for (let j = 1; j < 9; j++) { const v = PI * j / 9; k.tube(Array.from({ length: 13 }, (_, i) => P(v, op + (PI * 2 - op * 2) * i / 12)), .005, 'wicker', { seg: 36, bake: false }); }
    turn(k, half(.36, .15, .07, .02), 0, .5, 0, 'sofa'); k.pillow(.5, 0, .84, -.24, 'sofaPillow', { rx: -14, t: .09 }); k.cyl(.006, .006, 2.89 - cy - H, 0, cy + H, -.02, 'brass', { seg: 8, bake: false }); k.cyl(.05, .05, .02, 0, 2.87, -.02, 'brass', small); return [ring(0, 0, .44)];
  };
  /* טבעת אור */
  F.halo = (k, w, d, o) => {
    const r = w / 2, y = o.y / 100, n = o.n || 6; k.geo(new THREE.TorusGeometry(r, .016, 10, 110), 0, y, 0, 'brass', { rx: 90, bake: false, cast: false }); k.geo(new THREE.TorusGeometry(r, .013, 8, 110), 0, y - .008, 0, 'lampGlow', { rx: 90, bake: false, cast: false });
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + .4; k.cyl(.002, .002, 2.9 - y, Math.cos(a) * r, y, Math.sin(a) * r, 'metalBlack', { seg: 5, bake: false, cast: false }); } for (let i = 0; i < n; i++) { const a = i / n * PI * 2; k.glow(Math.cos(a) * r, y - .03, Math.sin(a) * r, (o.power || 5) / n, { r: .09, up: true }); }
  };
  /* שולחן אבן שעץ זית צומח מתוכו */
  F.treeTable = (k, w, d) => {
    const q = d / 2, L = w - d, R = APT.rng(11), m = 'stoneTop', tx = -L / 2 - .06; k.box(L, .045, d, 0, .705, 0, m, { r: 0, exact: true });
    for (const s of [-1, 1]) { k.geo(new THREE.CylinderGeometry(q, q, .045, 48, 1, false, s > 0 ? 0 : PI, PI), s * L / 2, .7275, 0, m, { exact: true }); const x = s > 0 ? L / 2 - .12 : tx; k.cyl(.25, .25, .7, x, 0, 0, m, { seg: 40 }); for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; k.cyl(.03, .03, .7, x + Math.cos(a) * .25, 0, Math.sin(a) * .25, m, { seg: 10, bake: false }); } }
    k.geo(new THREE.TorusGeometry(.17, .012, 8, 48), tx, .752, 0, 'brass', { rx: 90, bake: false }); k.cyl(.165, .165, .012, tx, .744, 0, 'soil', small);
    const tip = [], tr = (p, r) => k.tube(p, r, 'walnut', { seg: 14, bake: false }); tr([[tx, .74, 0], [tx + .05, 1.0, .02], [tx - .03, 1.28, -.02], [tx + .02, 1.52, 0]], .026); tr([[tx + .03, .74, .03], [tx - .02, 1.05, -.02], [tx + .05, 1.35, .03], [tx, 1.55, .02]], .018);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, e = .3 + R() * .22, h = 1.78 + R() * .5, p = [tx + Math.cos(a) * e, h, Math.sin(a) * e * .85]; tr([[tx + .01, 1.5, .01], [tx + Math.cos(a) * e * .45, 1.5 + (h - 1.5) * .6, Math.sin(a) * e * .4], p], .009); tip.push(p); } tip.push([tx, 2.2, 0], [tx, 1.95, 0]);
    for (const p of tip) for (let i = 0; i < 95; i++) { const g = new THREE.PlaneGeometry(.022 + R() * .012, .075 + R() * .04, 2, 2), v = g.attributes.position; for (const j of [0, 2, 6, 8]) v.setX(j, v.getX(j) * .15); const u = R() * 6.28, c = R() * 2 - 1, s = Math.sqrt(1 - c * c), r = .24 * Math.cbrt(R()); k.geo(g, p[0] + Math.cos(u) * s * r, p[1] + c * r * .8, p[2] + Math.sin(u) * s * r, R() < .6 ? 'leaf2' : 'leaf', { ry: R() * 360, rx: R() * 160 - 80, rz: R() * 60 - 30, bake: false }); }
    k.lathe([[0, 0], [.06, 0], [.14, .05], [.16, .07], [.153, .075], [.12, .055], [.05, .015], [0, .012]], .35, .75, 0, 'oak', small); for (let i = 0; i < 5; i++) k.sph(.034, .35 + Math.cos(i * 1.25) * .055 * (i ? 1 : 0), .8 + (i ? 0 : .03), Math.sin(i * 1.25) * .055 * (i ? 1 : 0), ['paper3', 'leaf2', 'paper1'][i % 3], small);
    return [[...Array.from({ length: 9 }, (_, i) => [L / 2 + Math.sin(i / 8 * PI) * q, Math.cos(i / 8 * PI) * q]), ...Array.from({ length: 9 }, (_, i) => [-L / 2 - Math.sin(i / 8 * PI) * q, -Math.cos(i / 8 * PI) * q])]];
  };
  F.tubChair = (k) => {
    turn(k, half(.25, .11, .045, .012), 0, .37, 0, 'chairFabric'); band(k, .245, .035, .34, .034, 1.75, .4, 0, 'chairFabric', 0); for (const a of [.8, 2.35, 3.93, 5.5]) leg(k, [Math.cos(a) * .17, .38, Math.sin(a) * .17], [Math.cos(a) * .23, 0, Math.sin(a) * .23], .017, .011, 'oak'); return [ring(0, 0, .27, 10)];
  };
  /* ספסל עמוק לאורך החלון, עם אחסון מתחת */
  F.windowSeat = (k, w, d) => {
    k.box(w, .32, d - .06, 0, .06, -.03, 'kitchenWood', { r: .004, exact: true }); k.box(w - .02, .06, d - .1, 0, 0, -.05, 'dark'); k.box(w, .03, d, 0, .38, 0, 'oak', { r: .012 }); const n = 3; for (let i = 0; i < n; i++) k.cushion(w / n - .01, .1, d - .03, -w / 2 + w / n * (i + .5), .41, 0, 'sofa', { puff: .18 });
    for (const [x, s, m] of [[-w / 2 + .3, .46, 'sofaPillow'], [-w / 2 + .66, .4, 'chairFabric'], [w / 2 - 1.3, .42, 'chairFabric'], [w / 2 - .7, .4, 'cushionB'], [w / 2 - .32, .46, 'sofaPillow']]) k.pillow(s, x, .5 + s / 2, -d / 2 + .13, m, { rx: -14, t: .08 });
  };
  /* המטבח הנעלם: קיר עץ מצולע עם גומחה, ודלתות שנכנסות לתוך הקיר (מקש K). מידות הגומחה בס"מ מקצה ימין */
  F.hiddenKitchen = (k, w, d, o) => {
    const H = 2.895, f = d / 2, m = 'kitchenWood', ft = 'kitchenFront', st = 'kitchenNiche', n0 = -w / 2 + o.niche[0] / 100, n1 = -w / 2 + o.niche[1] / 100, N = n1 - n0, top = 2.3, rr = .55, e = { r: 0, exact: true }, bx = w / 2 - rr;
    k.box(n0 + w / 2, H, d, (n0 - w / 2) / 2, 0, 0, m, e); k.box(bx - n1, H, d, (n1 + bx) / 2, 0, 0, m, e); k.box(N, H - top, d, (n0 + n1) / 2, top, 0, m, e); k.box(rr, H, d - rr, bx + rr / 2, 0, -rr / 2, m, e); turn(k, [[rr, 0], [rr, H]], bx, 0, f - rr, m, { from: 0, len: PI / 2, seg: 32 });
    for (const x of [n0 - .565, n1 + .625, n1 + 1.25]) if (x > -w / 2 + .2 && x < w / 2 - .3) k.box(.005, H - .02, .004, x, .01, f - .001, 'dark', { r: 0, bake: false }); k.box(w - rr, .05, .004, -rr / 2, 0, f - .001, 'dark', small);
    // גומחה: אבן, משטח, מגירות
    const cz = f - .105, D = cz + f, c = (n0 + n1) / 2; k.box(N, top - .9, .015, c, .9, -f + .0075, st, e); k.box(N, .03, D, c, .9, cz - D / 2, st, e); k.box(N, .82, D - .05, c, .08, cz - D / 2 - .025, ft, { r: 0 }); k.box(N, .08, D - .1, c, 0, cz - D / 2 - .05, 'dark');
    const u = N / 4, hx = n0 + u * 2.5, sx = n0 + u * .75; for (let i = 0; i < 4; i++) { const x = n0 + u * (i + .5); for (const [y, h] of i === 2 ? [[.09, .15]] : i === 0 ? [[.09, .795]] : [[.09, .395], [.49, .395]]) k.box(u - .006, h, .018, x, y, cz - .012, ft, { r: .002, cast: false }); if (i !== 2) k.box(u - .04, .012, .012, x, .885, cz - .004, 'brass', small); }
    k.box(.595, .595, .02, hx, .285, cz - .012, 'blackGlass', { r: .004, bake: false }); k.box(.5, .014, .014, hx, .8, cz + .012, 'steel', small);
    k.box(.62, .004, .42, sx, .9285, .0, 'steel', { r: .02, bake: false }); k.box(.57, .003, .37, sx, .9312, .0, 'dark', { r: .02, bake: false }); k.tube([[sx, .93, -.24], [sx, 1.2, -.24], [sx, 1.29, -.16], [sx, 1.24, -.06], [sx, 1.18, -.05]], .012, 'brass', small); hob(k, hx, .93, -.03);
    // מדף אחד ותאורה נסתרת
    k.box(N - .02, .035, .24, c, 1.52, -f + .135, 'oak', { r: .004 }); k.box(N - .1, .008, .015, c, 1.511, -f + .06, 'lampGlow', { bake: false, cast: false }); k.box(N - .1, .01, .03, c, top - .012, -.05, 'lampGlow', { bake: false, cast: false }); for (const t of [.2, .5, .8]) k.glow(n0 + N * t, top - .05, -.02, .75, { r: .08 });
    const R = k.rnd; for (let i = 0; i < 9; i++) { const x = n0 + .25 + i * (N - .5) / 8; if (i % 3 === 1) { k.cyl(.05, .04, .08, x, 1.555, -f + .13, 'terracotta', small); leaves(k, x, 1.63, -f + .13, .16, 14, R, .22); } else if (i % 3) k.lathe([[0, 0], [.05, 0], [.075, .06], [.07, .13], [.03, .19], [.035, .22]], x, 1.555, -f + .13, i % 2 ? 'ceramic' : 'sofaPillow', small); else for (let j = 0; j < 4; j++) k.cyl(.075 - j * .004, .055, .02, x, 1.555 + j * .024, -f + .13, 'ceramic', small); }
    k.box(.2, .3, .02, n0 + u * 1.55, .93, -f + .06, 'walnut', { rx: -9, bake: false }); k.box(.16, .24, .015, n0 + u * 1.72, .93, -f + .09, 'oak', { rx: -11, bake: false }); k.box(.2, .3, .28, n1 - .25, .93, -.12, 'metalBlack', { r: .02, bake: false });
    // ארבע דלתות. פתוח = בתוך הקיר
    const g0 = new THREE.BoxGeometry(u, top - .01, .02), dir = new THREE.Vector3(1, 0, 0).transformDirection(k.m);
    for (let i = 0; i < 4; i++) { const g = g0.clone(), x = n0 + u * (i + .5), to = i < 2 ? n0 - u / 2 - .015 : n1 + u / 2 + .015; APT.boxUV(g, false, x, 0); const q = new THREE.Mesh(g, APT.mats[m]); q.castShadow = true; k.live(q, x, top / 2, i % 3 ? f - .066 : f - .042); const cl = q.position.clone(); q.userData.door = { shut: cl, open: cl.clone().addScaledVector(dir, to - x) }; q.position.copy(q.userData.door.open); }
    const a = []; for (let i = 0; i <= 6; i++) { const t = i / 6 * PI / 2; a.push([bx + Math.sin(t) * rr, f - rr + Math.cos(t) * rr]); } return [[[-w / 2, f], ...a, [w / 2, -f], [-w / 2, -f]]];
  };

  /* ---------- מטבח מאחורי קיר מפוסל (גרסה 6) ---------- */
  /* הקיר: פתח קשת, חלון עגול ופינה מעוגלת מלבני זכוכית. המידות כאן במטרים לפי התוכנית: X ימינה, Z כלפי מטה */
  F.podWall = (k, w, d, o) => {
    const [ax, az, bx, bz] = o.at.map(v => v / 100), cx = (ax + bx) / 2, cz = (az + bz) / 2, H = 2.897, X1 = ax + .12, Zs = az + 1.26, out = 'accentLiving', inn = 'kitchenWall';
    const A = [2.98 - cz, 3.93 - cz], ar = (A[1] - A[0]) / 2, am = (A[0] + A[1]) / 2, hs = 2.28 - ar, M = [4.67 - cz, 1.62], mr = .61;
    const slab = (s, t, x, mat, q = {}) => { const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 48 }); g.rotateY(-PI / 2); k.geo(g, x - cx + t, 0, 0, mat, { exact: true, ...q }); };
    const face = () => { const s = new THREE.Shape(); s.moveTo(Zs - cz, 0); s.lineTo(A[0], 0); s.lineTo(A[0], hs); s.absarc(am, hs, ar, PI, 0, true); s.lineTo(A[1], 0); s.lineTo(bz - cz, 0); s.lineTo(bz - cz, H); s.lineTo(Zs - cz, H); s.closePath(); const h = new THREE.Path(); h.absarc(M[0], M[1], mr, 0, PI * 2, false); s.holes.push(h); return s; };
    slab(face(), .08, ax, out); slab(face(), .04, ax + .08, inn);
    // מסגרות עץ בפתחים
    const ringS = new THREE.Shape(), rh = new THREE.Path(); ringS.absarc(M[0], M[1], mr, 0, PI * 2, false); rh.absarc(M[0], M[1], mr - .022, 0, PI * 2, false); ringS.holes.push(rh); slab(ringS, .15, ax - .015, 'oak', { bake: false });
    const tr = new THREE.Shape(), q = .022; tr.moveTo(A[0], 0); tr.lineTo(A[0], hs); tr.absarc(am, hs, ar, PI, 0, true); tr.lineTo(A[1], 0); tr.lineTo(A[1] - q, 0); tr.lineTo(A[1] - q, hs); tr.absarc(am, hs, ar - q, 0, PI, false); tr.lineTo(A[0] + q, 0); tr.closePath(); slab(tr, .15, ax - .015, 'oak', { bake: false });
    // לבני זכוכית: רבע עיגול ואז קטע ישר עד הקיר
    const r = 1.2, C = [ax + .06 + r, Zs], cols = [], n = 9, m = 5, sw = (bx - C[0]) / m, rows = 14, rh2 = H / rows; for (let i = 0; i < n; i++) { const t = PI + (i + .5) / n * PI / 2; cols.push([C[0] + Math.cos(t) * r, C[1] + Math.sin(t) * r, 90 - (i + .5) / n * 90, r * PI / 2 / n]); } for (let i = 0; i < m; i++) cols.push([C[0] + sw * (i + .5), C[1] - r, 0, sw]);
    for (const [x, z, ry, cw] of cols) { for (let j = 0; j < rows; j++) { k.box(cw - .012, rh2 - .012, .075, x - cx, j * rh2 + .006, z - cz, 'glassBlock', { r: .012, ry, bake: false, cast: false }); k.box(cw + .004, .011, .05, x - cx, j * rh2 - .0055, z - cz, 'trim', { r: 0, ry, bake: false, cast: false }); } }
    for (let i = 0; i <= n + m; i++) { const t = PI + i / n * PI / 2, p = i <= n ? [C[0] + Math.cos(t) * r, C[1] + Math.sin(t) * r, 90 - i / n * 90] : [C[0] + sw * (i - n), C[1] - r, 0]; k.box(.011, H, .05, p[0] - cx, 0, p[1] - cz, 'trim', { r: 0, ry: p[2], bake: false, cast: false }); }
    // המטבח כולו באותו צבע: ציפוי הקיר האחורי ומעל החלון
    k.box(bx - X1, H, .012, (X1 + bx) / 2 - cx, 0, bz - .006 - cz, inn, { r: 0, exact: true }); k.box(.012, H - 2.36, bz - az - .1, bx - .006 - cx, 2.36, (az + .1 + bz) / 2 - cz, inn, { r: 0, exact: true });
    // מדף אבן בפינה שמאחורי הספסל העגול
    if (o.nook) { const [nx, nz, nr] = o.nook.map(v => v / 100), s = new THREE.Shape(), a0 = Math.acos(Math.min(1, (bz - nz) / nr)), a1 = Math.acos(Math.min(1, (ax - nx) / nr)); s.moveTo(ax - cx, -(bz - cz)); for (let i = 0; i <= 20; i++) { const t = a1 + (PI / 2 - a0 - a1) * i / 20; s.lineTo(nx + Math.cos(t) * nr - cx, -(nz + Math.sin(t) * nr - cz)); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: .8, bevelEnabled: false }); g.rotateX(-PI / 2); k.geo(g, 0, 0, 0, 'stoneTop', { exact: true });
      const lx = ax - .15 - cx, lz = bz - .15 - cz; k.cyl(.05, .06, .03, lx, .8, lz, 'brass', small); k.sph(.1, lx, .92, lz, 'lampGlow', { bake: false, cast: false }); k.glow(lx, 1.05, lz, .9, { r: .08, up: true }); }
    const L = (x0, z0, x1, z1) => [[x0 - cx, z0 - cz], [x1 - cx, z0 - cz], [x1 - cx, z1 - cz], [x0 - cx, z1 - cz]], arc = []; for (let i = 0; i <= 9; i++) { const t = PI + i / 9 * PI / 2; arc.push([C[0] + Math.cos(t) * (r + .05) - cx, C[1] + Math.sin(t) * (r + .05) - cz]); } arc.push([bx - cx, C[1] - r - .05 - cz], [bx - cx, C[1] - r + .05 - cz]); for (let i = 9; i >= 0; i--) { const t = PI + i / 9 * PI / 2; arc.push([C[0] + Math.cos(t) * (r - .05) - cx, C[1] + Math.sin(t) * (r - .05) - cz]); }
    return [L(ax, Zs, X1, A[0] + cz), L(ax, A[1] + cz, X1, bz), arc];
  };
  /* קו עבודה מתחת לחלון: כיור מול הנוף, כיריים ותנור בקצה. sink, hob = מרחק בס"מ מהקצה השמאלי */
  F.galley = (k, w, d, o) => {
    const f = d / 2, x0 = -w / 2, sx = x0 + o.sink / 100, hx = x0 + o.hob / 100, ft = 'kitchenFront', a = hx - .3, n = 4, W = (a - x0) / n;
    k.box(w, .82, d - .05, 0, .08, -.025, ft, { r: 0 }); k.box(w, .08, d - .1, 0, 0, -.05, 'dark'); k.box(w, .03, d, 0, .9, 0, 'counter', { r: .003, exact: true }); k.box(w, .1, .014, 0, .93, -f + .007, 'counter', { r: 0, exact: true });
    for (let i = 0; i < n; i++) for (const [y, h] of i % 3 ? [[.09, .795]] : [[.09, .395], [.49, .395]]) { const x = x0 + W * (i + .5); k.box(W - .006, h, .018, x, y, f - .032, ft, { r: .002, cast: false }); k.cyl(.013, .013, .022, x, y + h - .07, f - .012, 'brass', { rx: 90, mid: true, bake: false }); }
    k.box(.594, .595, .02, hx, .285, f - .032, 'blackGlass', { r: .004, bake: false }); k.box(.5, .014, .014, hx, .8, f + .002, 'steel', small); k.box(.594, .17, .018, hx, .09, f - .032, ft, { r: .002, cast: false });
    k.box(.66, 1.97, .012, hx, .93, -f + .013, 'kitchenNiche', { r: 0, exact: true }); hob(k, hx, .93, .01); k.cyl(.17, .17, 1.2, hx, 1.7, -f + .2, ft, { seg: 48 }); k.cyl(.172, .172, .02, hx, 1.69, -f + .2, 'brass', { seg: 48, bake: false }); k.glow(hx, 1.66, -f + .2, .5, { r: .08 });
    k.box(.68, .004, .42, sx, .9285, .02, 'steel', { r: .02, bake: false }); k.box(.63, .003, .37, sx, .9312, .02, 'dark', { r: .02, bake: false }); k.tube([[sx, .93, -.24], [sx, 1.2, -.24], [sx, 1.29, -.16], [sx, 1.24, -.06], [sx, 1.18, -.05]], .012, 'brass', small);
    k.box(.2, .3, .02, a - .3, .93, -f + .1, 'walnut', { rx: -12, bake: false }); k.box(.16, .24, .015, a - .17, .93, -f + .13, 'oak', { rx: -14, bake: false }); for (let i = 0; i < 3; i++) { k.cyl(.045, .036, .08, x0 + .16 + i * .13, .93, -f + .12, 'terracotta', small); leaves(k, x0 + .16 + i * .13, 1.01, -f + .12, .16, 16, k.rnd, .22); }
  };
  /* דלפק צר מתחת לחלון העגול, להגשה ולהכנה */
  F.passCounter = (k, w, d) => {
    const f = d / 2, n = 3, W = w / n; k.box(w, .82, d - .03, 0, .08, -.015, 'kitchenFront', { r: 0 }); k.box(w, .08, d - .08, 0, 0, -.04, 'dark'); k.box(w, .03, d, 0, .9, 0, 'counter', { r: .003, exact: true }); for (let i = 0; i < n; i++) { const x = -w / 2 + W * (i + .5); k.box(W - .006, .795, .018, x, .09, f - .022, 'kitchenFront', { r: .002, cast: false }); k.cyl(.013, .013, .022, x, .815, f - .002, 'brass', { rx: 90, mid: true, bake: false }); }
    k.lathe([[0, 0], [.06, 0], [.13, .045], [.15, .065], [.145, .07], [.12, .05], [.05, .015], [0, .012]], .28, .93, 0, 'oak', small); for (let i = 0; i < 5; i++) k.sph(.034, .28 + Math.cos(i * 1.25) * .055 * (i ? 1 : 0), .98 + (i ? 0 : .03), Math.sin(i * 1.25) * .055 * (i ? 1 : 0), ['paper3', 'leaf2', 'paper1'][i % 3], small);
  };
  /* ספה נמוכה ועמוקה: קצה אחד פתוח כמו מיטת יום, כדי לא לחסום את המבט */
  F.sofaLow = (k, w, d) => {
    const m = 'sofa', z0 = -d / 2, n = 2, W = w / n; k.box(w - .16, .09, d - .16, 0, 0, 0, 'dark', { cast: false }); k.box(w, .17, d, 0, .08, 0, m, { r: .075 }); for (let i = 0; i < n; i++) k.cushion(W - .006, .2, d - .02, -w / 2 + W * (i + .5), .22, 0, m, { puff: .2 });
    const bw = w * .76, x = -w / 2 + bw / 2; k.box(bw, .4, .26, x, .33, z0 + .14, m, { r: .12 }); k.box(.24, .26, d * .72, -w / 2 + .13, .36, z0 + d * .36, m, { r: .11 }); for (let i = 0; i < 2; i++) k.pillow(bw / 2 - .2, x + .08 + (i - .5) * (bw / 2 - .1), .6, z0 + .36, m, { rx: -16, h: .42, t: .11 });
    k.pillow(.46, -w / 2 + .5, .62, z0 + .52, 'sofaPillow', { rx: -22, ry: 14, t: .085 }).pillow(.4, x + bw / 2 - .22, .6, z0 + .52, 'cushionB', { rx: -22, ry: -10, t: .08 }); k.drape(.5, .8, w / 2 - .42, .425, z0 + .12, 'sofaPillow', { drop: .02, loft: .012, foot: false });
  };
  /* ספסל אוכל עגול. הריבוע ב-at הוא סביב מרכז השולחן */
  F.arcBench = (k, w) => {
    const hw = .23, R = w / 2 - hw, a = .8; band(k, R, hw - .05, .1, .01, a, 0, 0, 'dark', 0, { cast: false }); band(k, R, hw, .36, .09, a, .09, 0, 'chairFabric', .02); band(k, R + hw - .07, .07, .42, .068, a * .97, .4, 0, 'chairFabric', 0);
    const at = (t, r) => [Math.sin(PI + t) * r, Math.cos(PI + t) * r], o = [], i2 = []; for (let i = -4; i <= 4; i++) { const t = i / 4 * (a + .2); o.push(at(t, R + hw)); i2.unshift(at(t, R - hw)); } for (const [t, s, m] of [[-.55, .4, 'sofaPillow'], [.5, .42, 'cushionB']]) { const [x, z] = at(t, R + .04); k.pillow(s, x, .45 + s / 2, z, m, { ry: t * 180 / PI, rx: -14, t: .075 }); } return [[...o, ...i2]];
  };
  F.roundTable = (k, w) => {
    const r = w / 2; k.cyl(r, r - .02, .035, 0, .715, 0, 'oak', { seg: 72, exact: true }); turn(k, [[0, 0], [.26, 0], [.27, .02], [.2, .1], [.11, .28], [.09, .45], [.13, .62], [.2, .7], [.2, .715]], 0, 0, 0, 'oak'); k.lathe([[0, 0], [.05, 0], [.075, .06], [.08, .14], [.05, .22], [.03, .26], [.035, .28]], .05, .75, -.04, 'cushionB', small); leaves(k, .05, 1.0, -.04, .3, 16, k.rnd, .18); return [ring(0, 0, r)];
  };
  /* פנס נייר ענק */
  F.lantern = (k, w, d, o) => { const r = w / 2, y = o.y / 100 + r; k.sph(r, 0, y, 0, 'lampShade', { seg: 40, sy: .86, cast: false, bake: false }); for (let i = 1; i < 12; i++) { const v = PI * i / 12; k.geo(new THREE.TorusGeometry(Math.sin(v) * r + .001, .0022, 5, 60), 0, y + Math.cos(v) * r * .86, 0, 'trim', { rx: 90, bake: false, cast: false }); } k.cyl(.003, .003, 2.9 - y - r * .8, 0, y + r * .8, 0, 'metalBlack', { seg: 6, bake: false, cast: false }); k.glow(0, y - r * .7, 0, 1.7, { r: .2, up: true }); };
  /* צוהר שמיים: גוף תאורה עגול שנראה כמו פתח לשמיים */
  F.skylight = (k, w) => { const r = w / 2, y = 2.862; k.geo(new THREE.CircleGeometry(r, 80), 0, y, 0, 'skylight', { rx: 90, keepUV: true, cast: false, bake: false }); turn(k, [[r - .01, .0], [r + .05, .0], [r + .06, .035]], 0, y - .01, 0, 'trim', { seg: 96, bake: false, cast: false }); k.geo(new THREE.TorusGeometry(r - .004, .008, 8, 110), 0, y - .004, 0, 'lampGlow', { rx: 90, bake: false, cast: false }); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; k.glow(Math.cos(a) * r * .55, y - .05, Math.sin(a) * r * .55, 1.5, { r: .22 }); } };
  /* מראה בצורת פתח קשת, מהרצפה */
  F.mirrorArch = (k, w, d, o) => { const h = o.h / 100, r = w / 2; k.live(APT.makeMirror(w - .05, h - .025, 'arch'), 0, .02, .03); const s = new THREE.Shape(), q = .025; s.moveTo(-r, 0); s.lineTo(-r, h - r); s.absarc(0, h - r, r, PI, 0, true); s.lineTo(r, 0); s.lineTo(r - q, 0); s.lineTo(r - q, h - r); s.absarc(0, h - r, r - q, 0, PI, false); s.lineTo(-r + q, 0); s.closePath(); k.geo(new THREE.ExtrudeGeometry(s, { depth: .04, bevelEnabled: false, curveSegments: 48 }), 0, 0, 0, 'oak', { bake: false, exact: true }); };

  /* ---------- הצבת כל הרהיטים מתוך התוכנית ---------- */
  const ROT = { down: 0, right: 90, up: 180, left: -90 };
  APT.placeItems = (P) => {
    APT.mats.desktop = APT.canvasMaterial(512, 320, (c, W, H) => { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#274b66'); g.addColorStop(.6, '#7fa3a8'); g.addColorStop(1, '#e3b98d'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(60, 46, 250, 190); c.fillStyle = '#d9dee2'; c.fillRect(60, 46, 250, 18); c.fillStyle = '#9aa6ad'; for (let i = 0; i < 9; i++) c.fillRect(78, 82 + i * 16, 90 + (i * 53) % 120, 5); }, { roughness: .2, glow: .55 });
    APT.mats.skylight = APT.canvasMaterial(512, 512, (c, W, H) => { const g = c.createLinearGradient(0, 0, W, H), R = APT.rng(4); g.addColorStop(0, '#5f9fd2'); g.addColorStop(1, '#b9dcf0'); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { const t = R(), x = W * (.1 + t * .8), y = H * (.3 + t * .35 + (R() - .5) * .22), r = 18 + R() * 46, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.2)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); } }, { roughness: .9, glow: 1 });
    place(P.items);
    for (const a of APT.versions) APT.placeArea(a);
  };
  function place(items) {
    for (const it of items) {
      const f = APT.furniture[it.type]; if (!f) { console.warn('סוג רהיט לא מוכר:', it.type); continue; }
      const [x0, z0, x1, z1] = it.at, rot = ROT[it.face || 'down'] ?? it.face, side = it.face === 'left' || it.face === 'right';
      const w = (side ? z1 - z0 : x1 - x0) / 100, d = (side ? x1 - x0 : z1 - z0) / 100;
      const k = new APT.Kit(it.room, (x0 + x1) / 2, (z0 + z1) / 2, rot, it.base || 0), out = f(k, w, d, it);
      if (!it.walk && !(it.y > 100)) { // פונקציה שמחזירה קווי מתאר (במטרים) מקבלת התנגשות לפי הצורה האמיתית
        const V = new THREE.Vector3(), L = Array.isArray(out) ? out.map(p => p.map(q => { V.set(q[0], 0, q[1]).applyMatrix4(k.m); return [V.x * 100, V.z * 100]; })) : [APT.rectPoly(it.at)]; it.outline = L;
        for (const c of L) { c.tag = APT.store.tag; APT.store.colliders.push(c); } }
    }
  }
  /* הרהיטים של אזור אחד, לפי הגרסה שנבחרה */
  APT.placeArea = a => { APT.store.tag = a.id; place(APT.option(a).items); APT.store.tag = 'base'; };
})();
