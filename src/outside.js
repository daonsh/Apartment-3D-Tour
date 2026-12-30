/* ============================================================================
   outside.js – הנוף: שמיים, ים באופק, פארק, עצים, דקלים ובניינים.
   (נוף דמיוני להמחשה, לא צילום של הסביבה האמיתית)
   ========================================================================== */
(() => {
  const T = THREE, GY = -9.9;
  const U = APT.outU = { sunDir: { value: new T.Vector3(0, 1, 0) }, sunCol: { value: new T.Color() }, skyTop: { value: new T.Color() }, skyHor: { value: new T.Color() }, amb: { value: new T.Color() }, night: { value: 0 }, time: { value: 0 } };
  const COMMON = `
    uniform vec3 sunDir,sunCol,skyTop,skyHor,amb; uniform float night,time;
    float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
    float fb(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*n2(p); p=p*2.03+17.; a*=.5; } return s; }
    vec3 haze(vec3 c,float d){ return mix(c,mix(skyHor,skyTop,.12),1.-exp(-d*.0007)); }`;
  const mat = (vs, fs, o = {}) => new T.ShaderMaterial({ uniforms: { ...U, ...(o.uniforms || {}) }, vertexShader: vs, fragmentShader: COMMON + fs, ...(o.p || {}) });

  APT.buildOutside = (scene) => {
    const g = new T.Group(); scene.add(g); const R = APT.rng(42);
    /* שמיים */
    const sky = new T.Mesh(new T.SphereGeometry(1400, 40, 20), mat('varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p; }', `
      varying vec3 d; void main(){ vec3 v=normalize(d); float y=max(v.y,0.);
        vec3 c=mix(skyHor,skyTop,pow(smoothstep(0.,.75,y),.55)); float s=max(dot(v,sunDir),0.);
        c+=sunCol*(pow(s,900.)*6.*(1.-night)+pow(s,14.)*.05+pow(s,3.)*.03);
        if(v.y>.005){ vec2 p=v.xz/(v.y+.14); float n=fb(p*1.15+time*.004); float n3=fb(p*3.1+9.); float cl=smoothstep(.42,.72,n*.8+n3*.28)*smoothstep(.0,.13,v.y);
          float lit=smoothstep(.45,.9,n+.12*n3); vec3 cc=mix(skyHor*1.08+sunCol*.07,mix(skyTop,skyHor,.75)*.95+sunCol*.03,lit*.6); c=mix(c,cc,cl*.8); }
        if(night>.01){ vec2 q=v.xz/(v.y+.3)*140.; float st=step(.9965,h21(floor(q)))*smoothstep(.5,.1,length(fract(q)-.5)); c+=st*night*.5*step(.08,v.y); float m=smoothstep(.9991,.9994,dot(v,sunDir)); c+=m*vec3(1.,.96,.85)*night*2.; }
        gl_FragColor=vec4(c,1.); }`, { p: { side: T.BackSide, depthWrite: false } })); sky.renderOrder = -10; sky.frustumCulled = false; g.add(sky);
    /* קרקע + ים */
    const ground = new T.Mesh(new T.PlaneGeometry(2800, 2800).rotateX(-Math.PI / 2).translate(0, GY, 0), mat('varying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }', `
      varying vec3 w; void main(){ float d=length(w-cameraPosition); vec3 v=normalize(w-cameraPosition); vec3 L=amb+sunCol*max(sunDir.y,0.)*.32;
        float sh=-245.+14.*sin(w.x*.011)+8.*sin(w.x*.031); vec3 c; float n=n2(w.xz*.12),f=n2(w.xz*1.7),q=n2(w.xz*.02);
        if(w.z>sh){ c=mix(vec3(.13,.24,.055),vec3(.24,.33,.09),n*.6+q*.4)*(.72+.45*f);
          float p1=abs(w.z+34.+9.*sin(w.x*.05)); float p2=abs(w.x-14.-12.*sin(w.z*.035)); float path=min(p1,step(w.z,-12.)*0.+p2+step(-24.,w.z)*99.);
          c=mix(vec3(.56,.49,.39)*(.9+.2*f),c,smoothstep(1.4,1.9,path));
          float road=abs(w.x-68.); if(w.z>-228.) c=mix(mix(vec3(.13),vec3(.6),step(abs(road),.1)*step(.5,fract(w.z*.12))),c,smoothstep(4.4,4.6,road)); c=mix(vec3(.5,.48,.45),c,smoothstep(1.2,1.3,abs(road-5.6))*1.);
          float road2=abs(w.z-26.); c=mix(vec3(.14),c,smoothstep(4.4,4.6,road2));
          c=mix(vec3(.72,.6,.42),c,smoothstep(0.,26.,w.z-sh)); c*=L; }
        else { float wv=n2(w.xz*vec2(.05,.16)+time*.12)+.5*n2(w.xz*vec2(.16,.5)-time*.18); vec3 r=reflect(v,normalize(vec3((wv-.75)*.09,1.,(wv-.75)*.13))); r.y=abs(r.y); vec3 s=mix(skyHor,skyTop,pow(r.y,.6)); float fr=.04+.96*pow(1.-max(-v.y,0.),5.);
          c=mix(mix(vec3(.015,.17,.24),vec3(.06,.42,.42),smoothstep(60.,0.,sh-w.z))*L,s*.85,min(fr,.38)); c+=sunCol*pow(max(dot(r,sunDir),0.),220.)*1.4; c=mix(vec3(.9)*L,c,smoothstep(0.,2.5,abs(sh-w.z-2.-2.*sin(time*.4+w.x*.05)))); }
        gl_FragColor=vec4(haze(c,d),1.); }`)); g.add(ground);

    /* עצים: גזע + אלפי "כרטיסי" עלים */
    const leafTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); for (let i = 0; i < 95; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 98, l = 15 + R() * 13; x.save(); x.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); x.rotate(R() * 6.28); const s = 120 + R() * 135 | 0; x.fillStyle = `rgb(${s},${s},${s})`; x.beginPath(); x.ellipse(0, 0, l, l * .4, 0, 0, 7); x.fill(); x.restore(); } const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; })();
    const treeVS = `attribute vec3 tint; varying vec2 vU; varying vec3 vN,vW,vC; varying float vA; uniform float time; void main(){ vU=uv; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vA=color.r; vN=normalize(mat3(instanceMatrix)*normal); vC=tint; w.x+=sin(time*.9+w.z*.7+w.y)*.03*color.g; vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
    const treeFS = leaf => `uniform sampler2D tex; varying vec2 vU; varying vec3 vN,vW,vC; varying float vA; void main(){ ${leaf ? 'vec4 t=texture2D(tex,vU); float al=clamp((t.a-.45)/max(fwidth(t.a),.0001)+.5,0.,1.); if(al<.05) discard; vec3 b=vC*(.55+.6*t.r);' : 'float al=1.; vec3 b=vec3(.2,.145,.1)*(.7+.5*n2(vec2(vU.x*14.,vW.y*2.)));'}
      float nl=dot(normalize(vN),sunDir); vec3 c=b*(amb*(.45+.55*vA)+sunCol*(max(nl*.75+.25,0.)*.34*vA)); ${leaf ? 'c+=b*vec3(1.1,1.2,.35)*sunCol*pow(max(dot(normalize(vW-cameraPosition),sunDir),0.),3.)*.12*vA;' : ''} gl_FragColor=vec4(haze(c,length(vW-cameraPosition)),al); }`;
    const leafM = mat(treeVS, treeFS(true), { uniforms: { tex: { value: leafTex } }, p: { side: T.DoubleSide, vertexColors: true, alphaToCoverage: true } }), barkM = mat(treeVS, treeFS(false), { p: { vertexColors: true } });
    const vcol = (g, r, gg) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = r; a[i * 3 + 1] = gg; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
    const card = (p, s, nrm, ao, sw, rx, ry, rz) => { const q = new T.PlaneGeometry(s, s); q.applyMatrix4(new T.Matrix4().compose(p, new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1))); const n = q.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, nrm.x, nrm.y, nrm.z); return vcol(q, ao, sw); };
    const makeTree = (n, blobs) => { const L = [], B = [vcol(new T.CylinderGeometry(.1, .2, 3.6, 8).translate(0, 1.8, 0), .8, 0)]; for (const b of blobs) { const q = vcol(new T.CylinderGeometry(.04, .09, 1, 6).translate(0, .5, 0), .7, 0), to = new T.Vector3(b[0], b[1] - 2.6, b[2]); q.scale(1, to.length(), 1); q.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), to.normalize())); q.translate(0, 2.6, 0); B.push(q); for (let i = 0; i < n; i++) { const u = R() * 2 - 1, a = R() * 6.28, r = Math.pow(R(), .4), s = Math.sqrt(1 - u * u), nn = new T.Vector3(s * Math.cos(a), u, s * Math.sin(a)); const p = new T.Vector3(b[0] + nn.x * b[3] * r, b[1] + nn.y * b[3] * .78 * r, b[2] + nn.z * b[3] * r); L.push(card(p, .95 + R() * .5, nn, Math.min(1, (.25 + .75 * r) * (.62 + .38 * (nn.y * .5 + .5)) + .1), 1, R() * 6, R() * 6, R() * 6)); } } return [T.mergeGeometries(L), T.mergeGeometries(B)]; };
    const kinds = [makeTree(85, [[0, 5, 0, 1.7], [1.2, 4.3, .5, 1.25], [-1.1, 4.4, -.4, 1.3], [.1, 4.2, -1.3, 1.2], [-.2, 4.1, 1.25, 1.2]]), makeTree(95, [[0, 6.3, 0, 1.25], [.3, 5.1, .3, 1.45], [-.5, 4.3, -.3, 1.5], [.5, 3.7, -.5, 1.3]])];
    const spots = [[], []];
    const ok = (x, z) => Math.abs(z + 34 + 9 * Math.sin(x * .05)) > 4 && Math.abs(x - 14 - 12 * Math.sin(z * .035)) > 4 && Math.abs(x - 68) > 9 && Math.abs(z - 26) > 8 && !(x > -5 && x < 23 && z > -7 && z < 14);
    for (let i = 0; i < 230; i++) { const near = i < 80, x = near ? -45 + R() * 100 : -190 + R() * 390, z = near ? -9 - R() * 60 : -45 - R() * 165; if (ok(x, z) && !(z < -95 && x > -75 && x < 95)) spots[R() * 2 | 0].push([x, z, .85 + R() * .65]); }
    for (let i = 0; i < 46; i++) { const x = 28 + R() * 34, z = -20 + R() * 60; if (ok(x, z)) spots[R() * 2 | 0].push([x, z, .9 + R() * .5]); } for (let i = 0; i < 26; i++) { const x = -8 - R() * 34, z = -14 + R() * 34; if (ok(x, z)) spots[R() * 2 | 0].push([x, z, .9 + R() * .5]); }
    for (const [x, z, s] of [[7, -14, 1.35], [22, -11, 1.5], [1, -10, 1.3], [27.5, -4, 1.45], [28, 5, 1.4]]) spots[1].push([x, z, s]);
    const greens = ['#5c7f35', '#4a6e2c', '#6f8f3c', '#3f6330', '#7f9a48', '#56783a'];
    const instance = (geo, m, list, tint) => { const im = new T.InstancedMesh(geo, m, list.length), c = new Float32Array(list.length * 3), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), col = new T.Color(); list.forEach((s, i) => { q.setFromAxisAngle(up, s[3] ?? s[0] * 7); M.compose(new T.Vector3(s[0], GY, s[1]), q, new T.Vector3(s[2], s[2] * (s[4] || 1), s[2])); im.setMatrixAt(i, M); col.set(tint[Math.abs(Math.floor(s[0] * 13 + s[1] * 7)) % tint.length]); col.toArray(c, i * 3); }); im.geometry.setAttribute('tint', new T.InstancedBufferAttribute(c, 3)); im.frustumCulled = false; g.add(im); };
    kinds.forEach((k, i) => { instance(k[0], leafM, spots[i], greens); instance(k[1], barkM, spots[i], greens); });
    /* דקלים */
    { const L = [], B = []; for (let i = 0; i < 7; i++) B.push(vcol(new T.CylinderGeometry(.15 - i * .008, .17 - i * .008, 1.05, 8).translate(Math.sin(i * .16) * .25, .5 + i, 0), .85, 0));
      for (let i = 0; i < 26; i++) { const f = new T.PlaneGeometry(.75, 2.9, 2, 7), p = f.attributes.position, up = .25 + (i % 3) * .5; for (let j = 0; j < p.count; j++) { const v = p.getY(j) / 2.9 + .5, a = up * 1.1 - v * v * 1.7; p.setXYZ(j, p.getX(j) * Math.sin(Math.min(1, v * 1.15 + .12) * 3), Math.sin(a) * v * 2.3 - Math.abs(p.getX(j)) * .5, v * 2.5 * Math.cos(a * .55)); } f.rotateY(i * 2.4); f.translate(.2, 7.1, 0); const n = f.attributes.normal; for (let j = 0; j < n.count; j++) n.setXYZ(j, p.getX(j) * .3, .8, p.getZ(j) * .3); L.push(vcol(f, .75 + .25 * up, 1)); }
      const pts = []; for (let i = 0; i < 26; i++) pts.push([-120 + i * 10 + R() * 3, -222 - R() * 8, 1 + R() * .4]); for (const p of [[17.6, -17, 1.18], [31, -22, 1.2], [-6, -24, 1.15], [36, -30, 1.05], [10.5, -27, 1.1], [60, -14, 1.1], [60, -2, 1.05], [60, 10, 1.15]]) pts.push(p); instance(T.mergeGeometries(L), leafM, pts, ['#6d8a45', '#5f7f3c']); instance(T.mergeGeometries(B), barkM, pts, greens); }
    /* בניינים */
    { const list = [], add = (x, z, w, h, d) => list.push([x, z, w, h, d]);
      for (let i = 0; i < 9; i++) { add(92 + (i % 2) * 8, -205 + i * 28, 17 + R() * 8, 17 + R() * 13, 20 + R() * 6); add(132 + R() * 20, -215 + i * 30, 20, 24 + R() * 26, 20); add(-75 - R() * 14, -200 + i * 28, 18 + R() * 6, 15 + R() * 13, 20); add(-118 - R() * 20, -210 + i * 30, 20, 24 + R() * 30, 22); }
      for (let i = 0; i < 9; i++) add(-60 + i * 24, 46 + R() * 8, 17, 14 + R() * 12, 15); for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1; add(s * (170 + R() * 210), -40 - R() * 160, 22 + R() * 9, 45 + R() * 75, 22 + R() * 8); }
      const m = mat(`attribute vec3 sc; attribute vec3 tint; varying vec3 vL,vN,vW,vC,vS; void main(){ vL=position*sc; vS=sc; vN=normal; vC=tint; vec4 w=instanceMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`, `
        varying vec3 vL,vN,vW,vC,vS; void main(){ vec3 n=normalize(vN); float d=length(vW-cameraPosition); vec3 b=vC; float win=0.,lit=0.; vec3 rf=reflect(normalize(vW-cameraPosition),n);
          if(abs(n.y)<.5){ float u=(abs(n.x)>.5?vL.z:vL.x)+100.; float y=vL.y+vS.y*.5; vec2 cell=vec2(floor(u/3.4),floor(y/3.2)); vec2 f=vec2(fract(u/3.4)*3.4,fract(y/3.2)*3.2); float r=h21(cell+floor(vC.r*99.));
            float w0=r<.35?.4:.75, w1=r<.35?3.:2.55; win=step(w0,f.x)*step(f.x,w1)*step(r<.35?.25:1.,f.y)*step(f.y,2.55)*step(3.2,y); b*=1.-.18*step(f.y,.22); b*=1.-.25*step(2.55,f.y)*step(f.y,2.7)*step(w0-.15,f.x)*step(f.x,w1+.15); lit=step(.66,h21(cell+7.)); }
          vec3 L=amb*(1.12+.3*n.y)*vec3(1.08,1.,.92)+sunCol*max(dot(n,sunDir),0.)*.32; vec3 c=b*L; vec3 gl=mix(vec3(.05,.07,.09)*L,mix(skyHor,skyTop,clamp(rf.y+.3,0.,1.))*.55,.55); c=mix(c,gl,win); c+=win*lit*night*vec3(1.,.72,.38)*.34; gl_FragColor=vec4(haze(c,d),1.); }`);
      const geo = new T.BoxGeometry(1, 1, 1), im = new T.InstancedMesh(geo, m, list.length), sc = new Float32Array(list.length * 3), tc = new Float32Array(list.length * 3), M = new T.Matrix4(), pal = ['#d9d1c3', '#c9c3b8', '#e3dccf', '#bfb3a2', '#d3c4ae', '#c8ccca'];
      list.forEach((b, i) => { M.compose(new T.Vector3(b[0], GY + b[3] / 2, b[1]), new T.Quaternion(), new T.Vector3(b[2], b[3], b[4])); im.setMatrixAt(i, M); sc.set([b[2], b[3], b[4]], i * 3); new T.Color(pal[i % pal.length]).multiplyScalar(.8).toArray(tc, i * 3); });
      geo.setAttribute('sc', new T.InstancedBufferAttribute(sc, 3)); geo.setAttribute('tint', new T.InstancedBufferAttribute(tc, 3)); im.frustumCulled = false; g.add(im); }
    APT.outside = g; return g;
  };
})();
