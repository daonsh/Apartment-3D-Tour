/* ui.js – תפריט חדרים, מפה, ומעצב הצבעים */
(() => {
  const $ = s => document.querySelector(s), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const KEY = 'apt-design-v1', VKEY = 'apt-versions', base = {}, orig = {};
  const read = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (_) { return {}; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };

  /* ---------- גרסאות ---------- */
  const picked = APT.picked = {};
  APT.option = a => a.options.find(o => o.id === picked[a.id]) || a.options[0];
  /* q מהכתובת, למשל ‎?v=living:2 */
  APT.loadVersions = q => { const s = read(VKEY); for (const p of (q || '').split(',')) { const [a, i] = p.split(':'); if (i) s[a] = i; } for (const a of APT.versions) { picked[a.id] = s[a.id]; picked[a.id] = APT.option(a).id; } };
  /* נקודת כניסה: הגרסה יכולה להחליף אותה */
  APT.spawnOf = (name, s) => { for (const a of APT.versions) { const q = (APT.option(a).spawns || {})[name]; if (q) return q; } return s; };
  APT.pick = (area, id) => { picked[area] = id; write(VKEY, picked); };
  /* האזור שהגרסה שלו קובעת את החומר k (אם יש), ושם השמירה של שינויי עיצוב: לכל גרסה בנפרד */
  const owner = k => APT.versions.find(a => a.options.some(o => o.materials && o.materials[k]));
  const slot = k => { const a = owner(k); return a && APT.option(a) !== a.options[0] ? k + '@' + a.id + ':' + APT.option(a).id : k; };

  /* ---------- צבעים: config.js, ואז הגרסה, ואז שינויים שנשמרו בדפדפן ---------- */
  const compute = (k, saved) => { const M = APT.config.materials, a = owner(k); base[k] = { ...orig[k], ...(a && (APT.option(a).materials || {})[k]) }; for (const p in M[k]) delete M[k][p]; Object.assign(M[k], base[k], saved[slot(k)]); };
  APT.loadDesign = () => { const M = APT.config.materials, s = read(KEY), v = APT.config.revision; if (v && localStorage.getItem(KEY + '-rev') !== String(v.id)) { v.keys.forEach(k => delete s[k]); write(KEY, s); try { localStorage.setItem(KEY + '-rev', v.id); } catch (_) {} } for (const k in M) { orig[k] = { ...M[k] }; compute(k, s); } };
  APT.applyVersionMaterials = area => { const s = read(KEY); for (const k in orig) if (owner(k) === area) { compute(k, s); APT.applyMaterial(k); } APT.drawDesign(); };
  const save = () => { const o = read(KEY), M = APT.config.materials; for (const k in M) { const d = {}; for (const p in M[k]) if (JSON.stringify(M[k][p]) !== JSON.stringify(base[k][p])) d[p] = M[k][p]; if (Object.keys(d).length) o[slot(k)] = d; else delete o[slot(k)]; } write(KEY, o); return Object.fromEntries(Object.keys(M).filter(k => o[slot(k)]).map(k => [k, o[slot(k)]])); };
  let timer; const changed = k => { APT.applyMaterial(k); save(); APT.dirty = true; clearTimeout(timer); timer = setTimeout(() => APT.relight(), 900); };

  APT.initUI = () => {
    const P = APT.plan, nav = $('#rooms');
    const go = (n, s) => { const b = el('button', '', n); b.onclick = () => { APT.teleport(APT.spawnOf(n, s)); APT.dirty = true; b.blur(); }; nav.append(b); };
    go('כניסה', P.extraSpawns[0].spawn); go('סלון', P.rooms[0].spawn); P.extraSpawns.slice(1).forEach(s => go(s.name, s.spawn)); P.rooms.slice(1).forEach(r => r.noGo || go(r.name, r.spawn));
    $('#time').onclick = () => APT.onKey('KeyT'); $('#design-btn').onclick = () => APT.onKey('KeyC'); $('#map-btn').onclick = () => APT.onKey('KeyM'); $('#help-btn').onclick = () => APT.onKey('KeyH');
    $('#help .x').onclick = $('#help .go').onclick = () => $('#help').hidden = true; $('#design .x').onclick = () => $('#design').hidden = true;
    /* כפתורי הגרסאות: שורה לכל אזור */
    APT.drawVersions = () => { const box = $('#versions'); box.textContent = ''; for (const a of APT.versions) { const g = el('div', 'vgroup'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'גרסאות ' + a.name); g.append(el('b', '', a.name)); a.options.forEach((o, i) => { const on = APT.option(a) === o, b = el('button', on ? 'on' : ''); b.append(el('i', '', String(i + 1)), el('span', '', o.name)); b.setAttribute('aria-pressed', on); b.onclick = () => { b.blur(); APT.setVersion(a, o.id); }; g.append(b); }); const t = APT.option(a).toggle; if (t) { const b = el('button', 'toggle', t[APT.doorsOpen ? 1 : 0]); b.append(el('kbd', '', 'K')); b.onclick = () => { b.blur(); APT.onKey('KeyK'); }; g.append(b); } box.append(g); } };
    APT.drawVersions();
    /* מעצב */
    const list = $('#mats'), M = APT.config.materials, groups = {}; const sel = el('select'); sel.id = 'surface'; sel.setAttribute('aria-label', 'משטח');
    for (const k in M) { const g = M[k].group; if (!groups[g]) { groups[g] = el('optgroup'); groups[g].label = g; sel.append(groups[g]); } const o = el('option', '', M[k].label); o.value = k; groups[g].append(o); } list.append(sel);
    const body = el('div', 'fields'); list.append(body);
    const row = (label, input) => { const l = el('label', 'row'); l.append(el('span', '', label), input); body.append(l); return input; };
    const draw = () => {
      body.textContent = ''; const k = sel.value, d = M[k];
      const ps = el('select'); for (const p in APT.patternNames) { const o = el('option', '', APT.patternNames[p]); o.value = p; ps.append(o); } ps.value = d.pattern || 'plain'; row('מרקם', ps); ps.onchange = () => { d.pattern = ps.value; Object.assign(d, JSON.parse(JSON.stringify(APT.patternDefaults[ps.value]))); if (!d.color2) { const c = new THREE.Color(d.color).multiplyScalar(.75); d.color2 = '#' + c.getHexString(); d.color3 = '#' + c.multiplyScalar(.45).getHexString(); } changed(k); draw(); };
      const col = (p, n) => { const i = el('input'); i.type = 'color'; i.value = d[p]; row(n, i); i.oninput = () => { d[p] = i.value; changed(k); }; };
      if (d.pattern === 'photo') { const i = el('select'); for (const [v, n] of [['azure', 'Azure'], ['nero', 'Nero Ombrato']]) { const o = el('option', '', n); o.value = v; i.append(o); } i.value = d.photo; row('אריח', i); i.onchange = () => { d.photo = i.value; d.color = APT.photos[i.value].mean; changed(k); draw(); }; col('color', 'גוון'); col('grout', 'רובה'); }
      else { col('color', 'צבע ראשי'); if (d.pattern !== 'plain') { col('color2', 'צבע משני'); if (!d.color3) d.color3 = '#777777'; if (!['fabric', 'boucle', 'wood', 'concrete', 'leather'].includes(d.pattern)) col('color3', 'רובה / מרווח'); } }
      const rng = (p, n, a, b, s, get, set) => { const i = el('input'); i.type = 'range'; i.min = a; i.max = b; i.step = s; i.value = get(); row(n, i); i.oninput = () => { set(+i.value); changed(k); }; };
      rng('rough', 'מט ← מבריק', 0, .97, .01, () => 1 - (d.rough ?? .6), v => d.rough = 1 - v);
      if (d.pattern !== 'plain') { const s0 = [...d.size]; rng('size', 'גודל הדוגמה', .4, 2.5, .05, () => 1, v => d.size = s0.map(q => +(q * v).toFixed(3))); }
    };
    sel.onchange = draw; draw(); APT.drawDesign = draw;
    $('#reset').onclick = () => { for (const k in M) { for (const p in M[k]) delete M[k][p]; Object.assign(M[k], base[k]); APT.applyMaterial(k); } save(); draw(); APT.relight(); };
    $('#copy').onclick = async () => { const o = save(), t = Object.keys(o).map(k => slot(k) !== k ? `/* versions.js, ${owner(k).name}, ${APT.option(owner(k)).name}, materials: */ ${k}: { ${Object.keys(M[k]).filter(p => JSON.stringify(M[k][p]) !== JSON.stringify(orig[k][p])).map(p => `${p}: ${JSON.stringify(M[k][p]).replace(/"/g, "'")}`).join(', ')} }` : `${k}: { ${Object.keys(M[k]).map(p => `${p}: ${JSON.stringify(M[k][p]).replace(/"/g, "'")}`).join(', ')} }`).join(',\n') + (Object.keys(o).length ? ',' : ''); $('#out').hidden = false; $('#out').value = t || 'אין שינויים'; try { await navigator.clipboard.writeText(t); $('#copy').textContent = 'הועתק'; } catch (_) { $('#out').select(); } setTimeout(() => $('#copy').textContent = 'העתקת השינויים', 1500); };
    /* מפה */
    const cv = $('#map'), W = 270, X0 = -20, Z0 = -250, S = W / 1850, H = Math.round(950 * S), dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    const bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height; const c = bg.getContext('2d'); c.scale(dpr * S, dpr * S); c.translate(-X0, -Z0);
    const poly = (p, f) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = f; c.fill(); };
    APT.drawMapBase = () => { for (const r of P.rooms) poly(r.poly, r.outside ? '#b98f6a' : r.floor ? '#c3d0cf' : '#ead9bf'); for (const i of [...P.items, ...APT.versions.flatMap(a => APT.option(a).items)]) if (!i.walk && i.at[2] - i.at[0] > 12 && i.at[3] - i.at[1] > 12) for (const q of i.outline || [APT.rectPoly(i.at)]) poly(q, 'rgba(80,62,44,.26)'); for (const w of P.walls) poly(w.poly || APT.rectPoly(w), '#2f3336'); for (const o of P.openings) if (o.kind !== 'door') poly(APT.openingQuad(o), '#7db4d0'); for (const l of P.ledges) poly(APT.rectPoly(l.r), '#8a9496'); }; APT.drawMapBase();
    const x = cv.getContext('2d'); let hot = null;
    APT.drawMap = () => { if ($('#mapbox').hidden) return; const p = APT.player; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(bg, 0, 0); x.scale(dpr, dpr); x.translate((p.x * 100 - X0) * S, (p.z * 100 - Z0) * S); x.rotate(-p.yaw); const g = x.createRadialGradient(0, 0, 0, 0, 0, 46); g.addColorStop(0, 'rgba(208,74,38,.5)'); g.addColorStop(1, 'rgba(208,74,38,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 46, -Math.PI / 2 - .6, -Math.PI / 2 + .6); x.fill(); x.fillStyle = '#d04a26'; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 5.5, 0, 7); x.fill(); x.stroke(); };
    cv.onclick = e => { const b = cv.getBoundingClientRect(), px = (e.clientX - b.left) / b.width * W / S + X0, pz = (e.clientY - b.top) / b.height * H / S + Z0, r = APT.roomAt(px / 100, pz / 100); if (r && !r.noGo) { APT.teleport([px, pz]); APT.dirty = true; } };
  };
  APT.onKey = code => {
    const t = s => { const e = $(s); e.hidden = !e.hidden; };
    if (code === 'KeyM') t('#mapbox'); if (code === 'KeyH') t('#help'); if (code === 'KeyC') { t('#design'); if (!$('#design').hidden && document.pointerLockElement) document.exitPointerLock(); }
    if (code === 'KeyK' && APT.versions.some(a => APT.option(a).toggle)) { APT.doorsOpen = !APT.doorsOpen; APT.drawVersions(); }
    if (code === 'KeyV') { const r = APT.player.room, a = APT.versions.find(a => r && a.rooms.includes(r.id)) || APT.versions[0]; if (a) APT.setVersion(a, a.options[(a.options.indexOf(APT.option(a)) + 1) % a.options.length].id); }
    if (code === 'KeyT') { const o = ['day', 'sunset', 'night']; APT.setTime(o[(o.indexOf(APT.time) + 1) % 3]); APT.relight(); }
  };
  let last; APT.updateHUD = () => { const r = APT.player.room, p = APT.player; let n = r ? r.name : last; if (r && r.id === 'open') n = p.x < 9.9 ? 'מסדרון' : p.x < 11.1 && p.z > 3.3 ? 'כניסה' : p.x > 14.8 ? 'מטבח' : p.z > 3.3 && p.x > 13 ? 'פינת אוכל' : 'סלון'; if (r) for (const a of APT.versions) if (a.rooms.includes(r.id)) { const q = (APT.option(a).zones || []).find(q => p.x * 100 >= q.at[0] && p.x * 100 <= q.at[2] && p.z * 100 >= q.at[1] && p.z * 100 <= q.at[3]); if (q) n = q.name; } if (n !== last) { $('#where').textContent = n; last = n; } };
  APT.setBusy = b => $('#busy').hidden = !b;
  APT.setTimeLabel = () => $('#time').textContent = 'שעה: ' + APT.timeDef.name;
})();
