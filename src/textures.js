/* ============================================================================
   textures.js – יצירת המרקמים על כרטיס המסך (מלבד האריחים שצולמו, ב-tiles.js).
   כדי להוסיף מרקם חדש: מוסיפים פונקציה בתוך PATTERNS ומשתמשים בשם שלה ב-config.js.
   הפונקציה מקבלת uv (0..1) ומחזירה R(צבע, גובה, חספוס).
   ========================================================================== */
(() => {
  const PATTERNS = {
    planks: `
      float row=floor(uv.y*N.y); float fy=fract(uv.y*N.y);
      float x=uv.x*N.x+hash(vec2(row,3.7)); float col=mod(floor(x),N.x); float fx=fract(x);
      vec2 cell=vec2(S.x/N.x,S.y/N.y); vec2 q=vec2(fx,fy)*cell; vec2 id=vec2(col,row);
      return plank(q,cell,id);`,
    herringbone: `
      const float n=5.; vec2 g=uv*n*2.; vec2 i=floor(g); vec2 f=fract(g);
      float k=mod(i.x-i.y,2.*n); float w=S.x/(2.*n); vec2 q; vec2 id;
      if(k<n){ q=vec2(k+f.x,f.y)*w; id=vec2(mod(i.x-k,2.*n),i.y); }
      else { k-=n; q=vec2((n-1.-k)+f.y,f.x)*w; id=vec2(i.x+31.,mod(i.y-(n-1.-k),2.*n)); }
      return plank(q,vec2(n,1.)*w,id);`,
    wood: `
      vec2 q=uv*S; float a=pfbm(uv*vec2(3.,24.),vec2(3.,24.),4);
      float w=pn(uv*vec2(2.,5.),vec2(2.,5.));
      float ring=.5+.5*sin((uv.y*22.+w*2.4+a*1.1)*6.2831);
      float fine=pn(uv*vec2(24.,520.),vec2(24.,520.));
      float t=clamp(a*.7+ring*.28+fine*.22-.1,0.,1.);
      vec3 c=mix(c1,c2,t); c*=1.-.12*smoothstep(.72,.95,fine);
      return R(c,-.0002*fine-.0002*ring,rough+.1*t);`,
    tiles: `vec2 g=uv*N; vec2 id=mod(floor(g),N); return tile(fract(g)*S/N,S/N,id,uv);`,
    bricks: `vec2 g=uv*N; float r=floor(g.y); g.x+=.5*mod(r,2.); vec2 id=mod(floor(g),N); return tile(fract(g)*S/N,S/N,id,uv);`,
    marble: `
      vec2 w=vec2(pfbm(uv*3.,vec2(3.),5),pfbm(uv*3.+5.2,vec2(3.),5));
      float m=pfbm(uv*2.+w*1.6,vec2(2.),5);
      float v=1.-abs(2.*pfbm(uv*3.+w*2.2+1.7,vec2(3.),5)-1.);
      float vein=smoothstep(.86,.995,v); 
      float v2=1.-abs(2.*pfbm(uv*6.+w*3.+9.,vec2(6.),4)-1.);
      vec3 c=mix(c1,c3,smoothstep(.35,.75,m)*.55); c=mix(c,c2,vein*.55); c=mix(c,c2,smoothstep(.93,1.,v2)*.25);
      float h=0.; if(N.x>.5){ vec2 g=fract(uv*N)*S/N; vec2 e=min(g,S/N-g); float k=smoothstep(.0006,.0022,min(e.x,e.y)); c=mix(c3*.72,c,k); h=k*.0008; }
      return R(c,h,rough+.05*m);`,
    terrazzo: `
      vec3 c=c1*(.97+.05*pn(uv*60.,vec2(60.)));
      for(int k=0;k<3;k++){ float s=k==0?14.:k==1?30.:60.; vec2 g=uv*s; vec2 i=floor(g); float best=9.; vec2 bi=vec2(0.);
        for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 o=vec2(float(x),float(y)); vec2 id=mod(i+o,s); vec2 r=vec2(hash(id+float(k)*7.),hash(id+19.+float(k)));
          vec2 d=o+r-fract(g); float an=hash(id+3.)*6.28; d=mat2(cos(an),-sin(an),sin(an),cos(an))*d; float dd=abs(d.x)*(1.+hash(id+4.))+abs(d.y)*(1.+1.5*hash(id+8.)); if(dd<best){best=dd;bi=id;} }
        float pick=hash(bi+40.+float(k)); float on=step(.45,hash(bi+77.))*(1.-smoothstep(.3,.34,best));
        vec3 cc=pick<.35?c2:pick<.6?c3:pick<.8?c1*.72:vec3(.32,.31,.3); c=mix(c,cc,on*.9); }
      return R(c,0.,rough);`,
    /* אריח שצולם: photo ב-config.js הוא שם התמונה ב-tiles.js. כל אריח מסובב אחרת כדי שלא תיראה חזרה */
    photo: `
      vec2 g=uv*N,id=mod(floor(g),N),q=fract(g)-.5; float k=mod(id.x*3.+id.y*2.+1.,8.);
      if(mod(k,2.)>.5) q=q.yx; if(mod(floor(k*.5),2.)>.5) q.x=-q.x; if(k>3.5) q.y=-q.y;
      return slab(uv,textureLod(img,q+.5,0.).rgb*c1/c2);`,
    concrete: `
      float a=pfbm(uv*4.,vec2(4.),5); float b=pfbm(uv*40.,vec2(40.),3);
      return R(mix(c1,c2,smoothstep(.3,.7,a)),.0016*b,rough);`,
    fabric: `
      float k=floor(S.x/.0036)*.5; vec2 g=uv*k*2.; vec2 f=fract(g)-.5; float ch=mod(floor(g.x)+floor(g.y),2.);
      float h=ch<.5?(1.-4.*f.y*f.y)*(1.-1.2*f.x*f.x):(1.-4.*f.x*f.x)*(1.-1.2*f.y*f.y);
      float n=pfbm(uv*vec2(12.,60.),vec2(12.,60.),3)*.5+pfbm(uv*vec2(60.,12.),vec2(60.,12.),3)*.5;
      return R(mix(c2*.82,c1,clamp(h*.55+n*.75,0.,1.)),h*.0007,rough);`,
    boucle: `
      float a=pfbm(uv*46.,vec2(46.),3); float b=1.-abs(2.*pn(uv*90.,vec2(90.))-1.); float l=pfbm(uv*5.,vec2(5.),3);
      float h=a*.6+b*.5; return R(mix(c2*.8,c1*1.03,clamp(h*.9+l*.25-.05,0.,1.)),h*.0045,rough);`,
    leather: `
      float a=1.-abs(2.*pfbm(uv*38.,vec2(38.),3)-1.); float l=pfbm(uv*4.,vec2(4.),4);
      return R(mix(c1,c2,l*.8+.2*a),-.0008*a,rough+.1*l);`,
    slats: `
      float f=fract(uv.x*N.x); float id=floor(uv.x*N.x); float gap=.2; float w=S.x/N.x;
      float e=min(f,1.-f); float s=smoothstep(gap*.5-.03,gap*.5+.05,e);
      float g=pfbm(vec2(uv.y*3.,uv.x*N.x*10.)+id*vec2(0.,0.),vec2(3.,N.x*10.),4); float fine=pn(vec2(uv.y*16.,uv.x*N.x*26.),vec2(16.,N.x*26.));
      vec3 c=mix(c1,c2,clamp(g*.9+fine*.25-.15,0.,1.))*(.9+.2*hash(vec2(id,2.)));
      return R(mix(c3*.5,c,s),s*.006,mix(.95,rough,s));`
  };

  const HEAD = `
    precision highp float; precision highp int;
    in vec2 vUv;
    layout(location=0) out vec4 oCol; layout(location=1) out vec4 oNrm; layout(location=2) out vec4 oRgh;
    uniform vec3 c1,c2,c3,grout; uniform sampler2D img; uniform vec2 S,N,px; uniform float bump,rough,gapmm;
    struct R{vec3 c;float h;float r;};
    float hash(vec2 p){ p=fract(p*vec2(.1031,.11369)+.137); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13+p.y*3.7); }
    float vn(vec2 i,vec2 f,vec2 per){ f=f*f*(3.-2.*f); vec2 j=i+1.; i=mod(i,per); j=mod(j,per);
      return mix(mix(hash(i),hash(vec2(j.x,i.y)),f.x),mix(hash(vec2(i.x,j.y)),hash(j),f.x),f.y); }
    float pn(vec2 p,vec2 per){ return vn(floor(p),fract(p),per); }
    float pfbm(vec2 p,vec2 per,int o){ float a=.5,s=0.,t=0.; for(int i=0;i<o;i++){ s+=a*pn(p+float(i)*13.,per); t+=a; a*=.5; p*=2.; per*=2.; } return s/t; }
    float fbm(vec2 p,int o){ return pfbm(p,vec2(4096.),o); }
    /* חיתוך לאריחים עם רובה של 3 מ"מ */
    R slab(vec2 uv,vec3 c){ vec2 cell=S/N,q=fract(uv*N)*cell,e=min(q,cell-q); float d=min(e.x,e.y),k=smoothstep(.0013,.0019,d); vec2 id=mod(floor(uv*N),N); c*=.97+.06*hash(id+4.); return R(mix(grout,c,k),smoothstep(.0013,.0034,d)*.0008,mix(.85,rough,k)); }
    R plank(vec2 q,vec2 cell,vec2 id){
      vec2 e=min(q,cell-q); float d=min(e.x,e.y); float gw=gapmm*.001;
      float k=smoothstep(gw*.35,gw,d); float bev=smoothstep(gw*.5,gw*2.6,d);
      vec2 o=vec2(hash(id+1.)*50.,hash(id+2.)*50.);
      float warp=fbm(q*vec2(1.3,7.)+o,4);
      float ring=.5+.5*sin((q.y*52.+warp*7.+o.x)*3.1);
      float broad=fbm(q*vec2(1.6,34.)+o,4); float fine=fbm(q*vec2(9.,420.)+o,3);
      float kn=hash(id+9.); vec2 kp=q-vec2(cell.x*hash(id+5.),cell.y*(.3+.4*hash(id+6.))); float kd=length(kp*vec2(.55,1.)); 
      float knot=kn>.72?smoothstep(.018,.002,kd+.006*warp):0.;
      float t=clamp(broad*.62+ring*.22+fine*.3-.12+knot*.6,0.,1.);
      vec3 c=mix(c1,c2,t); c*=.88+.24*hash(id+11.); c=mix(c,c*vec3(1.05,.98,.9),hash(id+12.)); c*=1.-.35*knot;
      c=mix(c3,c,k);
      return R(c,bev*.0012-.00035*fine-.00015*ring,mix(.9,rough+.12*fine,k));
    }
    R tile(vec2 q,vec2 cell,vec2 id,vec2 uv){
      vec2 e=min(q,cell-q); float d=min(e.x,e.y); float gw=max(.0012,min(cell.x,cell.y)*.012);
      float k=smoothstep(gw*.7,gw*1.25,d); float bev=smoothstep(gw*.7,gw*2.8,d);
      float v=hash(id+4.); float cl=pfbm(uv*6.,vec2(6.),5);
      vec3 c=mix(c1,c2,clamp(v*.55+cl*.7-.2,0.,1.)); c=mix(c3,c,k);
      vec2 tilt=(vec2(hash(id+6.),hash(id+7.))-.5)*.006; float wav=pfbm(uv*N*3.,N*3.,2)*.0006*step(cell.x*cell.y,.05);
      return R(c,bev*.0016+dot(tilt,q)*step(cell.x*cell.y,.05)+wav,mix(.85,rough+.08*cl,k));
    }
    R pat(vec2 uv){`;
  const TAIL = `}
    void main(){
      R a=pat(vUv);
      #ifdef FLATTILE
        vec3 z=vec3(0.); R b=slab(vUv+vec2(px.x,0.),z),c=slab(vUv+vec2(0.,px.y),z);
      #else
        R b=pat(vUv+vec2(px.x,0.)),c=pat(vUv+vec2(0.,px.y));
      #endif
      vec3 n=normalize(vec3(-(b.h-a.h)/(px.x*S.x)*bump,-(c.h-a.h)/(px.y*S.y)*bump,1.));
      oCol=vec4(a.c,1.); oNrm=vec4(n*.5+.5,1.); oRgh=vec4(1.,clamp(a.r,.04,1.),0.,1.);
    }`;

  /* טוען את תמונות האריחים מ-tiles.js */
  APT.loadPhotos = () => Promise.all(Object.values(APT.photos).map(async p => {
    const i = new Image(); i.src = p.src; await i.decode(); const t = p.tex = new THREE.Texture(i); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  }));

  let scene, cam, mesh;
  const shaders = {};

  /* מייצר (או מעדכן) את שלוש הטקסטורות של חומר: צבע, תבליט, חספוס */
  APT.makeTexture = (renderer, def, old) => {
    const T = THREE;
    if (!PATTERNS[def.pattern]) { console.warn('מרקם לא מוכר:', def.pattern); return null; }
    if (!scene) {
      scene = new T.Scene(); cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      mesh = new T.Mesh(new T.PlaneGeometry(2, 2)); mesh.frustumCulled = false; scene.add(mesh);
    }
    const size = def.size || [1, 1];
    const big = def.res || (Math.max(size[0], size[1]) > 1 ? 1024 : 512);
    const w = big, h = size[0] / size[1] > 1.9 ? big / 2 : big;
    let rt = old;
    if (!rt || rt.width !== w || rt.height !== h) {
      if (old) old.dispose();
      rt = new T.WebGLRenderTarget(w, h, { count: 3, depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping });
      rt.textures.forEach((t, i) => { t.anisotropy = i < 2 ? 8 : 2; t.wrapS = t.wrapT = T.RepeatWrapping; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; });
      rt.textures[0].colorSpace = T.SRGBColorSpace;
    }
    const m = shaders[def.pattern] || (shaders[def.pattern] = new T.ShaderMaterial({
      defines: def.pattern === 'photo' ? { FLATTILE: 1 } : {}, glslVersion: T.GLSL3, depthTest: false, depthWrite: false,
      uniforms: { c1: { value: null }, c2: { value: null }, c3: { value: null }, grout: { value: null }, img: { value: null }, S: { value: new T.Vector2() }, N: { value: new T.Vector2() }, px: { value: new T.Vector2() }, bump: { value: 1 }, rough: { value: .5 }, gapmm: { value: 2 } },
      vertexShader: 'out vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: HEAD + PATTERNS[def.pattern] + TAIL
    }));
    const u = m.uniforms, n = def.n || [1, 1];
    u.c1.value = new T.Color(def.color); u.c2.value = new T.Color(def.color2 || def.color); u.c3.value = new T.Color(def.color3 || '#777');
    if (def.pattern === 'photo') { const p = APT.photos[def.photo] || APT.photos.azure; u.img.value = p.tex; u.c2.value = new T.Color(p.mean); u.grout.value = new T.Color(def.grout || '#bdbdb8'); }
    u.S.value.set(size[0], size[1]); u.N.value.set(n[0], n[1]); u.px.value.set(1 / w, 1 / h);
    u.bump.value = def.bump ?? 0.5; u.rough.value = def.rough ?? 0.6; u.gapmm.value = def.gap || 2.2;
    mesh.material = m;
    const prev = renderer.getRenderTarget();
    renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(prev);
    return rt;
  };
  APT.patternNames = { plain: 'צבע חלק', planks: 'פרקט לוחות', herringbone: 'פרקט אדרה', wood: 'פורניר עץ', tiles: 'אריחים', bricks: 'אריחי מטרו', marble: 'שיש', terrazzo: 'טרצו', concrete: 'טיח / בטון', fabric: 'בד ארוג', boucle: 'בוקלה', leather: 'עור', slats: 'פסי עץ', photo: 'אריח מתמונה' };
  /* ערכי ברירת מחדל כשמחליפים מרקם מתוך חלון העיצוב */
  APT.patternDefaults = {
    planks: { size: [3.6, 2.16], n: [2, 12], bump: .5 }, herringbone: { size: [1.0, 1.0], bump: .5 }, wood: { size: [2.4, 1.2], bump: .25 },
    tiles: { size: [1.2, 1.2], n: [2, 2], bump: .6 }, bricks: { size: [.8, .8], n: [4, 10], bump: 1 }, marble: { size: [2.4, 2.4], n: [0, 0], bump: .3 },
    photo: { photo: 'azure', color: '#b5b7b6', grout: '#777b7b', size: [1.2, 1.2], n: [2, 2], bump: .5, res: 2048 },
    terrazzo: { size: [1.2, 1.2], bump: .1 }, concrete: { size: [2.4, 2.4], bump: .1 }, fabric: { size: [.3, .3], bump: .8 }, boucle: { size: [.45, .45], bump: 1 },
    leather: { size: [.6, .6], bump: .8 }, slats: { size: [.48, .96], n: [12, 1], bump: 1.4 }, plain: {}
  };
})();
