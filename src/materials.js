/* ============================================================================
   materials.js – הופך כל שורה ב-config.js לחומר תלת־ממדי, כולל התאורה העקיפה.
   ========================================================================== */
(() => {
  const MAXR = 12;
  /* נתונים משותפים לכל החומרים: "נפח תאורה" לכל חדר, מחושב ב-lighting.js */
  const gi = APT.giUniforms = {
    aptGI: { value: null }, aptDim: { value: new THREE.Vector3(1, 1, 1) }, aptN: { value: 0 },
    aptMin: { value: Array.from({ length: MAXR }, () => new THREE.Vector3()) },
    aptMax: { value: Array.from({ length: MAXR }, () => new THREE.Vector3()) },
    aptRes: { value: Array.from({ length: MAXR }, () => new THREE.Vector3(1, 1, 1)) },
    aptOff: { value: new Array(MAXR).fill(0) },
    aptEnvLum: { value: 1 },
    aptBoxMin: { value: new THREE.Vector3() }, aptBoxMax: { value: new THREE.Vector3() }, aptBoxPos: { value: new THREE.Vector3() }
  };
  const PARS = `
    uniform highp sampler3D aptGI; uniform vec3 aptDim; uniform int aptN; uniform vec3 aptMin[${MAXR}]; uniform vec3 aptMax[${MAXR}]; uniform vec3 aptRes[${MAXR}]; uniform float aptOff[${MAXR}];
    uniform float aptEnvLum; uniform vec3 aptBoxMin,aptBoxMax,aptBoxPos;
    vec3 aptIrr(vec3 p,vec3 n){
      int id=0; float best=1e9;
      for(int i=0;i<aptN;i++){ vec3 q=p+n*.03; vec3 d=max(max(aptMin[i]-q,q-aptMax[i]),0.); float l=dot(d,d); if(l<=best){best=l;id=i;} }
      vec3 res=aptRes[id],rng=aptMax[id]-aptMin[id];
      vec3 g=clamp((p-aptMin[id])/rng*res+n*.5,vec3(.5),res-.5);
      float ps=res.z+2.,z0=aptOff[id]+g.z+1.; vec2 uv=g.xy/aptDim.xy; float iz=1./aptDim.z;
      vec4 s0=textureLod(aptGI,vec3(uv,z0*iz),0.),s1=textureLod(aptGI,vec3(uv,(z0+ps)*iz),0.),s2=textureLod(aptGI,vec3(uv,(z0+2.*ps)*iz),0.),
           s3=textureLod(aptGI,vec3(uv,(z0+3.*ps)*iz),0.),s4=textureLod(aptGI,vec3(uv,(z0+4.*ps)*iz),0.),s5=textureLod(aptGI,vec3(uv,(z0+5.*ps)*iz),0.),s6=textureLod(aptGI,vec3(uv,(z0+6.*ps)*iz),0.);
      vec3 r=s0.xyz*.886227;
      r+=vec3(s0.w,s1.xy)*1.023328*n.y+vec3(s1.zw,s2.x)*1.023328*n.z+s2.yzw*1.023328*n.x;
      r+=s3.xyz*.858086*n.x*n.y+vec3(s3.w,s4.xy)*.858086*n.y*n.z+vec3(s4.zw,s5.x)*(.743125*n.z*n.z-.247708)+s5.yzw*.858086*n.x*n.z+s6.xyz*.429043*(n.x*n.x-n.y*n.y);
      return max(r,s0.xyz*.12);
    }
    vec3 aptWPos;
    vec3 aptParallax(vec3 d){
      if(any(lessThan(aptWPos,aptBoxMin-.25))||any(greaterThan(aptWPos,aptBoxMax+.25))) return d;
      vec3 a=(aptBoxMax-aptWPos)/d,b=(aptBoxMin-aptWPos)/d,m=max(a,b); float t=max(min(min(m.x,m.y),m.z),0.);
      return normalize(aptWPos+d*t-aptBoxPos);
    }
`;
  APT.patchGI = (m) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, gi);
      const env = THREE.ShaderChunk.envmap_physical_pars_fragment.replace(
        'vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );',
        'vec4 envMapColor = textureLod( envMap, envMapRotation * aptParallax( reflectVec ), roughnessToMip( roughness ) );');
      s.fragmentShader = s.fragmentShader
        .replace('#include <envmap_physical_pars_fragment>', PARS + env)
        .replace('#include <lights_fragment_begin>', `
          aptWPos=((vec4(-vViewPosition,1.)-viewMatrix[3])*viewMatrix).xyz;
          #include <lights_fragment_begin>
          vec3 aptWN=normalize((vec4(geometryNormal,0.)*viewMatrix).xyz);
          irradiance=aptIrr(aptWPos,aptWN);`)
        .replace('#include <lights_fragment_maps>', `
          vec3 aptKeep=irradiance;
          #include <lights_fragment_maps>
          irradiance=aptKeep;
          float aptSpec=clamp(dot(irradiance,vec3(.3,.59,.11))/aptEnvLum,0.,1.6);
          #if defined( RE_IndirectSpecular )
            radiance*=aptSpec;
            #ifdef USE_CLEARCOAT
              clearcoatRadiance*=aptSpec;
            #endif
          #endif`);
    };
    m.customProgramCacheKey = () => 'apt-gi';
    return m;
  };

  const mats = APT.mats = {};
  let renderer;

  APT.applyMaterial = (key) => {
    const d = APT.config.materials[key];
    const m = mats[key] || (mats[key] = APT.patchGI(new THREE.MeshStandardMaterial({ name: key, shadowSide: THREE.DoubleSide })));
    m.metalness = d.metal || 0;
    const had = !!m.map;
    if (d.pattern && d.pattern !== 'plain') {
      m.userData.rt = APT.makeTexture(renderer, d, m.userData.rt);
      const [c, n, r] = m.userData.rt.textures, s = d.size || [1, 1];
      [c, n, r].forEach(t => t.repeat.set(1 / s[0], 1 / s[1]));
      m.map = c; m.normalMap = n; m.roughnessMap = r; m.color.set('#fff'); m.roughness = 1;
    } else {
      m.map = m.normalMap = m.roughnessMap = null; m.color.set(d.color); m.roughness = d.rough ?? .6;
    }
    if (had !== !!m.map) m.needsUpdate = true;
    return m;
  };

  /* חומרים פנימיים שאינם בחלון העיצוב */
  const EXTRA = {
    chrome: { color: '#d9dbdd', roughness: .12, metalness: 1 },
    ceramic: { color: '#f6f6f4', roughness: .1 },
    whitePlastic: { color: '#f2f2f0', roughness: .35 },
    grey: { color: '#8b8d8f', roughness: .6 },
    dark: { color: '#141517', roughness: .5 },
    screen: { color: '#050608', roughness: .12 },
    blackGlass: { color: '#08090a', roughness: .06 },
    ivory: { color: '#f4efe2', roughness: .25 },
    glass: { color: '#16211f', roughness: .03, transparent: true, opacity: .07, depthWrite: false, side: 2 },
    frosted: { color: '#f3f7f7', roughness: .7, transparent: true, opacity: .82, depthWrite: false, side: 2, emissive: '#dfeaf2', emissiveIntensity: .35 },
    glassBlock: { color: '#e3f1ec', roughness: .12, transparent: true, opacity: .5, depthWrite: false },
    sheer: { color: '#fbf8f1', roughness: 1, transparent: true, opacity: .42, depthWrite: false, side: 2 },
    leaf: { color: '#4d7340', roughness: .6, side: 2 }, leaf2: { color: '#6f8f4e', roughness: .6, side: 2 },
    soil: { color: '#2f241c', roughness: 1 }, terracotta: { color: '#b9b0a2', roughness: .85 },
    lampGlow: { color: '#fff4e2', roughness: .6, emissive: '#ffd9a6', emissiveIntensity: 3 },
    lampShade: { color: '#f3e8d5', roughness: .9, emissive: '#ffcf94', emissiveIntensity: .6, side: 2 },
    paper1: { color: '#b4553d', roughness: .8 }, paper2: { color: '#2f5468', roughness: .8 }, paper3: { color: '#e0c388', roughness: .8 }, paper4: { color: '#e9e3d6', roughness: .8 }, paper5: { color: '#56715f', roughness: .8 }, paper6: { color: '#8d6f86', roughness: .8 },
    teddy: { color: '#a9784d', roughness: 1 }, teddyLight: { color: '#d9b68d', roughness: 1 },
    wicker: { color: '#b48f63', roughness: .9 }, water: { color: '#bcd3d6', roughness: .1 }
  };
  APT.initMaterials = (r) => {
    renderer = r;
    for (const k in APT.config.materials) APT.applyMaterial(k);
    for (const k in EXTRA) mats[k] = APT.patchGI(new THREE.MeshStandardMaterial({ name: k, shadowSide: THREE.DoubleSide, ...EXTRA[k] }));
  };
  APT.hasUV = k => { const d = APT.config.materials[k]; return !!d; };

  /* צבע ממוצע של חומר – משמש לחישוב האור שחוזר מהמשטחים */
  APT.albedo = (key) => {
    const d = APT.config.materials[key];
    if (!d) return (mats[key] ? mats[key].color.clone() : new THREE.Color('#888'));
    const c = new THREE.Color(d.color);
    if (d.color2 && d.pattern !== 'plain' && d.pattern !== 'photo') c.lerp(new THREE.Color(d.color2), d.pattern === 'marble' || d.pattern === 'terrazzo' ? .15 : .4);
    if (d.metal) c.multiplyScalar(.6);
    return c;
  };

  /* תמונות מצוירות: מסכים ותמונות קיר */
  APT.canvasMaterial = (w, h, draw, o = {}) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const { glow, ...rest } = o;
    const m = new THREE.MeshStandardMaterial({ map: t, roughness: .5, ...rest });
    if (glow) { m.emissiveMap = t; m.emissive.set('#fff'); m.emissiveIntensity = glow; }
    return APT.patchGI(m);
  };
})();
