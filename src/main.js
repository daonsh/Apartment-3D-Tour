/* main.js – מרכיב את הכול ומפעיל את לולאת הציור */
(async () => {
  const T = THREE, bar = document.querySelector('#load i'), msg = document.querySelector('#load p');
  const fail = t => { document.querySelector('#load').classList.add('err'); msg.textContent = t; };
  addEventListener('error', e => { if (!APT.ready) fail('שגיאה בטעינה: ' + e.message); });
  const step = async (t, p) => { msg.textContent = t; bar.style.width = p * 100 + '%'; await APT.nextFrame(); await APT.nextFrame(); };
  let renderer; const canvas = document.querySelector('#view');
  try { renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); } catch (e) { return fail('הדפדפן לא מצליח להפעיל תלת־ממד. כדאי לפתוח ב-Chrome או Edge מעודכן ולוודא שהאצת חומרה פעילה.'); }
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = T.NoToneMapping; renderer.outputColorSpace = T.LinearSRGBColorSpace;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(APT.config.player.fov, 1, .05, 1600); cam.rotation.order = 'YXZ';
  Object.assign(APT, { renderer, scene, camera: cam });
  const q = new URLSearchParams(location.search), quality = q.get('quality') || APT.config.quality;

  APT.loadVersions(q.get('v')); APT.loadDesign();
  await step('מכינים חומרים ומרקמים', .05); await APT.loadPhotos(); APT.initMaterials(renderer); APT.initLighting(renderer, scene);
  await step('בונים קירות, חלונות ודלתות', .15); APT.buildHouse(APT.plan);
  await step('מכניסים את הרהיטים', .25); APT.placeItems(APT.plan);
  await step('שותלים עצים בנוף', .35); APT.buildOutside(scene); APT.buildBake();

  /* איחוד כל החלקים לפי אזור, חדר וחומר */
  const assemble = () => {
    const by = {}; for (const p of APT.store.parts) { const k = [p.tag, p.room, p.mat, p.cast].join('|'); (by[k] || (by[k] = [])).push(p.geo); }
    for (const k in by) { const [tag, , mat, cast] = k.split('|'), m = APT.mats[mat]; if (!m) { console.warn('חומר חסר:', mat); continue; } const mesh = new T.Mesh(T.mergeGeometries(by[k]), m); mesh.name = k; mesh.userData.tag = tag; mesh.castShadow = cast === 'true' && !m.transparent; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; if (m.transparent) mesh.renderOrder = 5; scene.add(mesh); }
    APT.store.live.forEach(o => { if (o.parent) return; o.traverse(c => { if (c.isMesh && !c.isReflector) c.receiveShadow = true; }); scene.add(o); });
    APT.store.parts.length = 0;
  };
  assemble();

  APT.initPlayer(canvas, cam); APT.initUI();
  APT.post.S.samples = quality === 'low' ? 0 : quality === 'medium' ? 2 : 4; APT.post.S.ao = quality !== 'low'; APT.post.init(renderer);
  APT.setTime(q.get('time') || APT.config.timeOfDay); APT.setTimeLabel();
  await step('מחשבים אור וצל', .4); const warm = renderer.compileAsync(scene, cam).catch(() => {});
  await APT.bake(p => { bar.style.width = 40 + p * 58 + '%'; });
  await warm;

  let busy = false; APT.relight = async rooms => { APT.setTimeLabel(); APT.recolorBake(); APT.setBusy(true); busy = true; const ok = await APT.bake(() => {}, 12, rooms); if (ok) { busy = false; APT.setBusy(false); APT.dirty = true; } };

  /* מעבר לגרסה אחרת של אזור: מחליפים רק את הרהיטים, הצבעים והאור שלו. נשארים באותה נקודת מבט */
  APT.setVersion = (area, id) => {
    if (APT.picked[area.id] === id) return; const st = APT.store, t = area.id; APT.pick(area.id, id);
    for (const o of scene.children.filter(o => o.userData.tag === t)) { scene.remove(o); o.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.isReflector) c.dispose(); }); }
    for (const k of ['live', 'lights', 'colliders']) { const keep = st[k].filter(o => (o.userData ? o.userData.tag : o.tag) !== t); st[k].length = 0; st[k].push(...keep); }
    APT.applyVersionMaterials(area); APT.placeArea(area); APT.swapBake(t); assemble(); APT.buildColliders(); APT.drawMapBase(); APT.drawVersions();
    const home = () => APT.teleport(APT.spawnOf('סלון', APT.plan.rooms[0].spawn)), p = APT.player; if (p.room && !area.rooms.includes(p.room.id)) home(); else { const [x, z] = APT.resolve(p.x, p.z), [a, b] = APT.resolve(x, z); if (Math.hypot(a - x, b - z) > .02 || Math.hypot(x - p.x, z - p.z) > 1.2) home(); else { p.x = x; p.z = z; } }
    renderer.shadowMap.needsUpdate = true; APT.relight(area.rooms);
  };

  let scale = quality === 'high' ? Math.min(devicePixelRatio, 2) : quality === 'low' ? .75 : Math.min(devicePixelRatio, 1.25);
  const resize = () => { const w = innerWidth, h = innerHeight; if (!w || !h) return; renderer.setPixelRatio(scale); renderer.setSize(w, h, false); APT.post.resize(Math.round(w * scale), Math.round(h * scale)); cam.aspect = w / h; cam.fov = w < h ? 82 : APT.config.player.fov; cam.updateProjectionMatrix(); APT.dirty = true; };
  addEventListener('resize', resize); resize();
  const s0 = q.get('at'); APT.teleport(s0 ? s0.split(',').map(Number) : APT.spawnOf('סלון', APT.plan.rooms[0].spawn));

  const P = APT.player, D = APT.store.live, wp = new T.Vector3(); let last = performance.now(), slow = 0, acc = 0, n = 0, exp = 0, bob = 0;
  APT.stats = { ms: 0 }; let doors = 1; // 1 = מטבח פתוח
  APT.frame = (dt, force) => {
    APT.movePlayer(dt); P.room = APT.roomAt(P.x, P.z) || P.room;
    bob += Math.hypot(P.vx, P.vz) * dt; cam.position.set(P.x, APT.config.player.eyeHeight + Math.sin(bob * 5.2) * .008 * Math.min(1, Math.hypot(P.vx, P.vz)), P.z); cam.rotation.set(P.pitch, P.yaw, 0);
    /* דלתות המטבח הנעלם: גלישה רכה בין פתוח לסגור */
    if (doors !== +APT.doorsOpen) { const s = Math.sign(APT.doorsOpen - doors); doors = Math.max(0, Math.min(1, doors + s * dt / 1.6)); renderer.shadowMap.needsUpdate = true; } const de = doors * doors * (3 - 2 * doors);
    for (const o of D) { if (o.userData.door) o.position.lerpVectors(o.userData.door.shut, o.userData.door.open, de); if (o.userData.spin) o.rotation.y += o.userData.spin * dt; if (o.isReflector) { o.getWorldPosition(wp); const d = Math.hypot(wp.x - P.x, wp.z - P.z); o.visible = d < 6 && P.room && P.room.id === o.userData.room || d < 2.6; } }
    APT.outU.time.value += dt; const t = APT.timeDef, e = t.exposure * (P.room && P.room.outside ? t.out : 1); exp = exp ? exp + (e - exp) * (1 - Math.exp(-dt * 2.5)) : e; APT.post.exposure = exp;
    APT.post.render(scene, cam); APT.updateHUD(); APT.drawMap();
  };
  const loop = now => {
    requestAnimationFrame(loop); const ms = now - last; last = now; const dt = Math.min(.05, ms / 1000); APT.frame(dt);
    if (ms < 400) { acc += ms; n++; } if (n >= 40) { const a = acc / n; APT.stats.ms = a; acc = n = 0; if (quality === 'auto' && !busy) { if (a > 21.5 && scale > .6) { slow = 0; scale = Math.max(.6, scale * .88); resize(); } else if (a < 17.5 && scale < Math.min(devicePixelRatio, 1.5) && ++slow > 6) { slow = 0; scale = Math.min(scale * 1.1, devicePixelRatio, 1.5); resize(); } } }
  };
  APT.frame(.016); APT.ready = true; bar.style.width = '100%'; document.querySelector('#load').classList.add('done'); setTimeout(() => document.querySelector('#load').remove(), 900);
  if (q.has('at')) document.querySelector('#help').hidden = true;
  requestAnimationFrame(loop);
})();
