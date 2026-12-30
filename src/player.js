/* player.js – הליכה: W קדימה, S אחורה, A שמאלה, D ימינה. עובד גם כשהמקלדת בעברית */
(() => {
  const keys = {}, R = .19, P = APT.player = { x: 11.6, z: 4.4, yaw: 0, pitch: -.03, vx: 0, vz: 0, room: null, keys, locked: false };
  const segs = [];
  APT.buildColliders = () => { segs.length = 0; for (const c of APT.store.colliders) { const n = c.length; let a = 1e9, b = -1e9, d = 1e9, e = -1e9; for (const p of c) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); d = Math.min(d, p[1]); e = Math.max(e, p[1]); } segs.push({ poly: c.map(p => [p[0] / 100, p[1] / 100]), box: [a / 100 - R, d / 100 - R, b / 100 + R, e / 100 + R] }); } };
  APT.initPlayer = (canvas, cam) => {
    APT.buildColliders();
    const typing = e => /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'color';
    addEventListener('keydown', e => { if (typing(e) || e.ctrlKey || e.metaKey) return; keys[e.code] = true; if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); if (!e.repeat) APT.onKey && APT.onKey(e.code); });
    addEventListener('keyup', e => keys[e.code] = false); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
    const look = (dx, dy) => { const s = APT.config.player.mouse; P.yaw -= dx * s; P.pitch = Math.max(-1.35, Math.min(1.35, P.pitch - dy * s)); };
    let drag = null;
    canvas.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, 0]; document.activeElement && document.activeElement.blur(); });
    addEventListener('pointermove', e => { if (P.locked) { if (Math.abs(e.movementX) < 300) look(e.movementX, e.movementY); } else if (drag) { const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag[2] += Math.abs(dx) + Math.abs(dy); look(-dx * 1.5, -dy * 1.5); drag[0] = e.clientX; drag[1] = e.clientY; } });
    addEventListener('pointerup', e => { if (drag && drag[2] < 5 && e.pointerType === 'mouse' && !P.locked && canvas.requestPointerLock) { try { const q = canvas.requestPointerLock(); q && q.catch && q.catch(() => {}); } catch (_) {} } drag = null; });
    document.addEventListener('pointerlockchange', () => { P.locked = document.pointerLockElement === canvas; document.body.classList.toggle('locked', P.locked); });
  };
  /* דחיפה החוצה מקירות ומרהיטים – מאפשר להחליק לאורך הקיר */
  function resolve(x, z) {
    for (let it = 0; it < 3; it++) for (const s of segs) {
      const b = s.box; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue;
      const q = s.poly, n = q.length, ins = APT.inside(q, x, z); let best = 1e9, bx = 0, bz = 0;
      for (let i = 0; i < n; i++) { const a = q[i], c = q[(i + 1) % n], dx = c[0] - a[0], dz = c[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), px = a[0] + dx * t, pz = a[1] + dz * t, d = Math.hypot(x - px, z - pz); if (d < best) { best = d; bx = px; bz = pz; } }
      if (ins) { const l = best || 1; x = bx + (bx - x) / l * R; z = bz + (bz - z) / l * R; } else if (best < R) { const l = best || 1; x = bx + (x - bx) / l * R; z = bz + (z - bz) / l * R; }
    }
    return [x, z];
  }
  APT.resolve = resolve;
  APT.roomAt = (x, z) => APT.plan.rooms.find(r => APT.inside(r.poly, x * 100, z * 100));
  APT.teleport = (s) => { const [x, z] = resolve(s[0] / 100, s[1] / 100); P.x = x; P.z = z; P.vx = P.vz = 0; if (s[2] !== undefined) { P.yaw = s[2] * Math.PI / 180; P.pitch = (s[3] ?? -4) * Math.PI / 180; } };
  APT.movePlayer = (dt) => {
    const c = APT.config.player, k = keys, f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0), s = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0), t = (k.ArrowLeft || k.KeyQ ? 1 : 0) - (k.ArrowRight || k.KeyE ? 1 : 0);
    P.yaw += t * 1.9 * dt; const sp = (k.ShiftLeft || k.ShiftRight ? c.runSpeed : c.walkSpeed) / (Math.hypot(f, s) || 1), sn = Math.sin(P.yaw), cs = Math.cos(P.yaw), tx = (-sn * f + cs * s) * sp, tz = (-cs * f - sn * s) * sp, a = 1 - Math.exp(-dt * 11);
    P.vx += (tx - P.vx) * a; P.vz += (tz - P.vz) * a;
    const n = Math.ceil(Math.hypot(P.vx, P.vz) * dt / .06) || 1; for (let i = 0; i < n; i++) { const [x, z] = resolve(P.x + P.vx * dt / n, P.z + P.vz * dt / n); P.x = x; P.z = z; }
    P.moving = Math.hypot(P.vx, P.vz) > .02 || t !== 0;
  };
})();
