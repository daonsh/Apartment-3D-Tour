/* ============================================================================
   lighting.js – שמש, צללים, ותאורה עקיפה (האור שקופץ מהרצפה והקירות).
   התאורה העקיפה מחושבת פעם אחת בטעינה, ולכן הסיור עצמו נשאר מהיר.
   ========================================================================== */
(() => {
  const T = THREE, C = s => new T.Color(s);
  /* מצבי אור. sun – כיוון השמש [ימינה, למעלה, לתוך הבית], lamps – עוצמת הנורות */
  const TIMES = APT.times = {
    day:    { name: 'יום',   sun: [-.52, .60, -.80], sunCol: '#fff3e2', sunI: 9,   sky: ['#4c8fd8', '#cfe3f0'], skyView: 2.0, skyBake: 5.2, amb: '#b4c8dc', ambI: 1.15, lamps: 1.0, exposure: 1.0, out: .8, night: 0 },
    sunset: { name: 'שקיעה', sun: [-.50, .24, -.84], sunCol: '#ffa45e', sunI: 7.5, sky: ['#4a6c9e', '#f2b383'], skyView: .85, skyBake: 1.7, amb: '#b99aa0', ambI: .42, lamps: 1.0, exposure: .95, out: .75, night: .25 },
    night:  { name: 'לילה',  sun: [-.42, .62, -.70], sunCol: '#9fb8e6', sunI: .22, sky: ['#0a1430', '#23345a'], skyView: .5,  skyBake: .16, amb: '#40557f', ambI: .2, lamps: 1.7, exposure: 1.0, out: 1.1, night: 1 }
  };
  const sun = new T.DirectionalLight('#fff', 5), bakeSun = new T.DirectionalLight('#fff', 5);
  let renderer, scene, bakeScene, grids = [], atlas, sky2, lampMat, pmrem, envRT, token = 0;
  const center = new T.Vector3(9, 1.2, 2.2);

  APT.initLighting = (r, s) => {
    renderer = r; scene = s; pmrem = new T.PMREMGenerator(r);
    for (const [l, sz] of [[sun, 4096], [bakeSun, 2048]]) {
      l.castShadow = true; l.shadow.mapSize.set(sz, sz); l.shadow.bias = -.00025; l.shadow.normalBias = .018; l.shadow.radius = 2.2;
      const c = l.shadow.camera; c.left = -11; c.right = 11; c.top = 8.5; c.bottom = -8.5; c.near = 1; c.far = 60; l.target.position.copy(center);
    }
    s.add(sun, sun.target);
    envRT = pmrem.fromCubemap(new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType, generateMipmaps: false }).texture); s.environment = envRT.texture;
  };

  /* סצנה פשוטה לחישוב האור: אותם גופים, בצבע אחיד */
  const sums = {};            // סכום ביקורת לכל אזור, כדי לזהות תאורה שכבר חושבה
  APT.buildBake = () => {
    bakeScene = new T.Scene(); for (const t of ['base', ...APT.versions.map(v => v.id)]) addBake(t);
    sky2 = new T.Mesh(new T.SphereGeometry(80, 24, 12), new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: { value: C('#fff') }, b: { value: C('#fff') }, g: { value: C('#fff') } }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 a,b,g; varying vec3 d; void main(){ float y=normalize(d).y; gl_FragColor=vec4(y<0.?g:mix(b,a,pow(y,.6)),1.); }' })); bakeScene.add(sky2);
    bakeScene.add(bakeSun, bakeSun.target);
    if (!grids.length) for (const r of APT.plan.rooms) {
      if (r.id === 'niche') continue;
      const xs = r.poly.map(p => p[0] / 100), zs = r.poly.map(p => p[1] / 100), x0 = Math.min(...xs) - .03, x1 = Math.max(...xs) + .03, z0 = Math.min(...zs) - .03, z1 = Math.max(...zs) + .03, h = r.h / 100, st = r.id === 'open' ? .7 : .62;
      const g = new T.LightProbeGridWebGL(x1 - x0, h, z1 - z0, Math.max(3, Math.round((x1 - x0) / st)), 4, Math.max(3, Math.round((z1 - z0) / st)));
      g.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); g.priority = r.id === 'open' ? 0 : 1; g.userData.room = r;
      const base = g.getProbePosition.bind(g), mid = r.poly.reduce((a, p) => [a[0] + p[0] / r.poly.length, a[1] + p[1] / r.poly.length], [0, 0]);
      g.getProbePosition = (i, j, k, t) => {
        base(i, j, k, t); let x = t.x * 100, z = t.z * 100;
        if (r.areas) { let best = 1e9, q; for (const a of r.areas) { const cx = Math.min(Math.max(x, a[0] + 16), a[2] - 16), cz = Math.min(Math.max(z, a[1] + 16), a[3] - 16), d = (cx - x) ** 2 + (cz - z) ** 2; if (d < best) { best = d; q = [cx, cz, a]; } } x = q[0]; z = q[1]; if (q[2] !== r.areas[0]) t.y = Math.min(t.y, 2.3); }
        else for (let n = 0; n < 12 && ![[12, 0], [-12, 0], [0, 12], [0, -12]].every(o => APT.inside(r.poly, x + o[0], z + o[1])); n++) { x += (mid[0] - x) * .12; z += (mid[1] - z) * .12; }
        t.x = x / 100; t.z = z / 100; return t;
      };
      g._ensureTextures(); renderer.initRenderTarget(g._renderTarget); grids.push(g);
    }
    grids.forEach(g => bakeScene.add(g));
  };

  /* הגופים והנורות של אזור אחד (base = כל מה שאין לו גרסאות) */
  let bakeMat;
  function addBake(tag) {
    const by = {}; let sum = 0; bakeMat = bakeMat || new T.MeshLambertMaterial({ vertexColors: true, shadowSide: T.DoubleSide });
    for (const p of APT.store.parts) { if (!p.bake || p.tag !== tag) continue; const c = APT.albedo(p.mat), n = p.lite.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); const g = new T.BufferGeometry(); g.setAttribute('position', p.lite.attributes.position); g.setAttribute('normal', p.lite.attributes.normal); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.userData.mat = p.mat; (by[p.room] || (by[p.room] = [])).push(g); }
    for (const k in by) { const q = new T.Mesh(T.mergeGeometries(by[k]), bakeMat); q.userData.runs = by[k].map(g => [g.userData.mat, g.attributes.position.count]); q.userData.tag = tag; q.castShadow = q.receiveShadow = true; bakeScene.add(q); const a = q.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 7) sum = (sum * 1.0001 + a[i] * (i % 97 + 1)) % 1e6; }
    const L = []; for (const l of APT.store.lights) { if (l.tag !== tag) continue; sum = (sum * 1.01 + l.p.x * 3 + l.p.y * 5 + l.p.z * 7 + l.power) % 1e6; const g = new T.CircleGeometry(l.r, 12).rotateX(Math.PI / 2), n = g.attributes.position.count, a = new Float32Array(n * 3).fill(l.power / (Math.PI * l.r * l.r)); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); const h = g.clone().rotateX(Math.PI); g.translate(l.p.x, l.p.y, l.p.z); L.push(g); if (l.up || l.p.y < 2.3) { h.translate(l.p.x, l.p.y + .02, l.p.z); L.push(h); } }
    lampMat = lampMat || new T.MeshBasicMaterial({ vertexColors: true }); if (L.length) { const q = new T.Mesh(T.mergeGeometries(L), lampMat); q.userData.tag = tag; bakeScene.add(q); }
    sums[tag] = sum;
  }
  /* החלפת גרסה: מוציאים את הגופים הישנים של האזור ומכניסים את החדשים */
  APT.swapBake = tag => { for (const o of bakeScene.children.filter(o => o.userData.tag === tag)) { bakeScene.remove(o); o.geometry.dispose(); } addBake(tag); };

  /* אחרי שינוי צבע: עדכון הצבעים שמהם קופץ האור */
  APT.recolorBake = () => bakeScene.traverse(o => { if (!o.userData.runs) return; const a = o.geometry.attributes.color; let i = 0; for (const [mat, n] of o.userData.runs) { const c = APT.albedo(mat); for (const e = i + n; i < e; i++) a.setXYZ(i, c.r, c.g, c.b); } a.needsUpdate = true; });

  APT.setTime = (name) => {
    const t = TIMES[name] || TIMES.day; APT.time = name; APT.timeDef = t; const U = APT.outU, d = new T.Vector3(...t.sun).normalize();
    for (const l of [sun, bakeSun]) { l.position.copy(center).addScaledVector(d, 28); l.color.set(t.sunCol); l.intensity = t.sunI; }
    U.sunDir.value.copy(d); U.sunCol.value.set(t.sunCol).multiplyScalar(t.night === 1 ? .12 : t.sunI * .22); U.skyTop.value.set(t.sky[0]).multiplyScalar(t.skyView); U.skyHor.value.set(t.sky[1]).multiplyScalar(t.skyView); U.amb.value.set(t.amb).multiplyScalar(t.ambI); U.night.value = t.night;
    const s = sky2.material.uniforms; s.a.value.set(t.sky[0]).multiplyScalar(t.skyBake); s.b.value.set(t.sky[1]).multiplyScalar(t.skyBake); s.g.value.set('#6f7a58').multiplyScalar(t.skyBake * .32);
    lampMat.color.set(name === 'day' ? '#fff0e0' : '#ffe3c4').multiplyScalar(t.lamps * 3.1);
    APT.mats.lampGlow.emissiveIntensity = 1.2 + t.lamps * 2.6; if (APT.mats.skylight) APT.mats.skylight.color.setScalar(t.night === 1 ? .22 : 1), APT.mats.skylight.emissiveIntensity = t.night === 1 ? .16 : name === 'day' ? 1 : .6; APT.mats.lampShade.emissiveIntensity = .12 + t.lamps * .75; APT.mats.frosted.emissiveIntensity = t.night === 1 ? .02 : .4;
    sun.shadow.needsUpdate = true; renderer.shadowMap.needsUpdate = true;
  };

  /* חישוב התאורה בכל החדרים. מתקדם במנות קטנות כדי לא לתקוע את הדפדפן */
  let whole = false; // האם לכל החדרים יש כרגע אור מחושב; אם כן, החלפת גרסה מחשבת רק את החדרים שלה
  APT.bake = async (progress = () => {}, chunk = 40, rooms) => {
    const my = ++token, key = cacheKey(), hit = await cacheGet(key); if (my !== token) return false;
    if (hit) { whole = false; pack(hit); captureEnv(); return true; }
    const todo = whole && rooms ? grids.filter(g => rooms.includes(g.userData.room.id)) : grids; whole = false;
    const passes = 3, total = passes * todo.reduce((a, g) => a + g.resolution.x * g.resolution.y * g.resolution.z, 0); let done = 0, first = true;
    for (let pass = 0; pass < passes; pass++) for (const g of todo) {
      const n = g.resolution.x * g.resolution.y * g.resolution.z;
      for (let s = 0; s < n; s += chunk) {
        const c = Math.min(chunk, n - s);
        g.bake(renderer, bakeScene, { cubemapSize: 16, near: .04, far: 100, bounces: 0, pass, start: s, count: c }); done += c;
        if (done % (chunk * 3) < chunk) { progress(done / total); await APT.nextFrame(); if (my !== token) return false; }
      }
    }
    whole = true; pack(); captureEnv(); cachePut(key, readAtlas()); return true;
  };
  APT.nextFrame = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; document.hidden ? c.port2.postMessage(0) : requestAnimationFrame(() => c.port2.postMessage(0)); });

  /* איחוד כל החדרים לטקסטורה תלת־ממדית אחת */
  let dataTex;
  function pack(data) {
    const U = APT.giUniforms, nx = Math.max(...grids.map(g => g.resolution.x)), ny = 4, depth = grids.reduce((a, g) => a + 7 * (g.resolution.z + 2), 0);
    if (!atlas) { atlas = new T.WebGL3DRenderTarget(nx, ny, depth, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false, depthBuffer: false }); renderer.initRenderTarget(atlas); }
    if (data) { if (dataTex) dataTex.dispose(); dataTex = new T.Data3DTexture(data, nx, ny, depth); Object.assign(dataTex, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, needsUpdate: true }); }
    let z = 0; grids.forEach((g, i) => { const r = g.resolution, d = 7 * (r.z + 2); if (!data) renderer.copyTextureToTexture(g._renderTarget.texture, atlas.texture, new T.Box3(new T.Vector3(0, 0, 0), new T.Vector3(r.x, r.y, d)), new T.Vector3(0, 0, z)); g.updateBoundingBox(); U.aptMin.value[i].copy(g.boundingBox.min); U.aptMax.value[i].copy(g.boundingBox.max); U.aptRes.value[i].copy(r); U.aptOff.value[i] = z; z += d; });
    U.aptGI.value = data ? dataTex : atlas.texture; U.aptDim.value.set(nx, ny, depth); U.aptN.value = grids.length;
  }
  /* שמירת התאורה המחושבת בדפדפן: טעינות הבאות מהירות, וכל שינוי בצבע או בריהוט מחשב מחדש */
  const cacheKey = () => { const M = APT.config.materials, t = APT.timeDef; let h = 5381; const s = JSON.stringify([8, sums, t, Object.keys(M).map(k => APT.albedo(k).getHexString())]); for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return 'gi' + h.toString(36) + s.length; };
  const db = () => new Promise((ok, no) => { const q = indexedDB.open('apt-light', 1); q.onupgradeneeded = () => q.result.createObjectStore('gi'); q.onsuccess = () => ok(q.result); q.onerror = no; });
  const cacheGet = async k => { try { const d = await db(); return await new Promise(ok => { const q = d.transaction('gi').objectStore('gi').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); }); } catch (_) { return null; } };
  const cachePut = async (k, v) => { if (!v) return; try { const d = await db(), s = d.transaction('gi', 'readwrite').objectStore('gi'), n = s.count(); n.onsuccess = () => { if (n.result > 24) s.clear(); s.put(v, k); }; } catch (_) {} };
  function readAtlas() {
    const gl = renderer.getContext(), tex = renderer.properties.get(atlas.texture).__webglTexture, { width: w, height: h, depth: d } = atlas, fb = gl.createFramebuffer(), f = new Float32Array(w * h * 4), out = new Uint16Array(w * h * d * 4); let bad = false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); for (let z = 0; z < d; z++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, tex, 0, z); if (!z && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { bad = true; break; } gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, f); for (let i = 0; i < f.length; i++) out[z * f.length + i] = T.DataUtils.toHalfFloat(Math.max(-65000, Math.min(65000, f[i]))); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); renderer.resetState(); return bad ? null : out;
  }
  /* תמונת השתקפות מתוך הסלון, לברק של פרקט, שיש וזכוכית */
  function captureEnv() {
    const pos = new T.Vector3(13.2, 1.45, 3.2), U = APT.giUniforms, rt = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType, generateMipmaps: false }), cam = new T.CubeCamera(.05, 1500, rt); cam.position.copy(pos);
    const vis = APT.store.live.map(o => o.visible); APT.store.live.forEach(o => { if (o.isReflector) o.visible = false; });
    U.aptEnvLum.value = 1e9; renderer.shadowMap.needsUpdate = true; cam.update(renderer, scene);
    const next = pmrem.fromCubemap(rt.texture); scene.environment = next.texture; if (envRT) envRT.dispose(); envRT = next; APT.store.live.forEach((o, i) => o.visible = vis[i]);
    const small = new T.WebGLCubeRenderTarget(8, { type: T.FloatType, generateMipmaps: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter }), c2 = new T.CubeCamera(.05, 1500, small), b = new Float32Array(256); c2.position.copy(pos); c2.update(renderer, scene);
    let l = 0; for (let f = 0; f < 6; f++) { renderer.readRenderTargetPixels(small, 0, 0, 8, 8, b, f); for (let i = 0; i < 64; i++) l += Math.min(6, b[i * 4] * .3 + b[i * 4 + 1] * .59 + b[i * 4 + 2] * .11) / 384; }
    U.aptEnvLum.value = Math.max(.02, l * Math.PI); APT.envLum = l; U.aptBoxPos.value.copy(pos); U.aptBoxMin.value.set(11.12, 0, 0); U.aptBoxMax.value.set(17.73, 2.9, 5.43); rt.dispose(); small.dispose();
  }
  APT.refreshEnv = captureEnv;
})();
