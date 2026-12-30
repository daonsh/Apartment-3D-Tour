/* post.js – עיבוד תמונה סופי: הצללות מגע בפינות, זוהר עדין, ומיפוי צבע */
(() => {
  const T = THREE; let r, main, ao, ao2, b1, b2, scene, cam, mesh, M = {}; const S = { ao: true, bloom: true, samples: 4 };
  const VS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const sm = (fs, u) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
  APT.post = {
    S, exposure: 1,
    init(renderer) {
      r = renderer; scene = new T.Scene(); cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); mesh = new T.Mesh(new T.PlaneGeometry(2, 2)); mesh.frustumCulled = false; scene.add(mesh);
      const h = (o = {}) => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false, ...o });
      main = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: S.samples, depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType) }); ao = h({ type: T.UnsignedByteType }); ao2 = h({ type: T.UnsignedByteType }); b1 = h(); b2 = h();
      M.ao = sm(`varying vec2 v; uniform highp sampler2D d; uniform mat4 iP; uniform vec2 px; uniform float P11;
        vec3 vp(vec2 u){ float z=texture2D(d,u).r; vec4 p=iP*vec4(vec3(u,z)*2.-1.,1.); return p.xyz/p.w; }
        void main(){ vec3 p=vp(v); if(-p.z>18.){ gl_FragColor=vec4(1.); return; }
          vec3 a=vp(v+vec2(px.x,0.))-p,b=p-vp(v-vec2(px.x,0.)),c=vp(v+vec2(0.,px.y))-p,e=p-vp(v-vec2(0.,px.y)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
          float R=.42, rs=R*P11/-p.z*.5; rs=min(rs,.22); float ph=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831; float o=0.;
          for(int i=0;i<12;i++){ float t=(float(i)+.5)/12.; float an=ph+float(i)*2.39996; vec2 u=v+vec2(cos(an)*px.x/px.y,sin(an))*rs*t; vec3 q=vp(u)-p; float l=length(q); o+=max(dot(q,n)/max(l,1e-3)-.09,0.)*smoothstep(R*1.3,R*.35,l); }
          gl_FragColor=vec4(vec3(clamp(1.-o/12.*2.1,0.,1.)),1.); }`, { d: { value: null }, iP: { value: new T.Matrix4() }, px: { value: new T.Vector2() }, P11: { value: 1 } });
      M.blur = sm(`varying vec2 v; uniform sampler2D t; uniform highp sampler2D d; uniform vec2 px; uniform float n,f; float lz(vec2 u){ float z=texture2D(d,u).r*2.-1.; return 2.*n*f/(f+n-z*(f-n)); }
        void main(){ float z=lz(v),s=0.,w=0.; for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){ vec2 u=v+(vec2(float(x),float(y))+.5)*px; float k=max(0.,1.-abs(lz(u)-z)/(.03*z+.02))+.0005; s+=texture2D(t,u).r*k; w+=k; } gl_FragColor=vec4(vec3(s/w),1.); }`, { t: { value: null }, d: { value: null }, px: { value: new T.Vector2() }, n: { value: .05 }, f: { value: 1 } });
      M.down = sm('varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform float e; void main(){ vec3 s=vec3(0.); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++) s+=min(texture2D(t,v+vec2(float(x),float(y))*px).rgb,vec3(8.)); s/=9.; float l=max(s.r,max(s.g,s.b))*e; gl_FragColor=vec4(s*smoothstep(1.,2.6,l),1.); }', { t: { value: null }, px: { value: new T.Vector2() }, e: { value: 1 } });
      M.gb = sm('varying vec2 v; uniform sampler2D t; uniform vec2 px; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-7;i<=7;i++){ float k=exp(-float(i*i)/22.); s+=texture2D(t,v+px*float(i)*1.6).rgb*k; w+=k; } gl_FragColor=vec4(s/w,1.); }', { t: { value: null }, px: { value: new T.Vector2() } });
      M.out = sm(`varying vec2 v; uniform sampler2D t,a,b; uniform float e,ua,ub;
        vec3 agx(vec3 c){ const mat3 i=mat3(.856627153315983,.137318972929847,.11189821299995,.0951212405381588,.761241990602591,.0767994186031903,.0482516061458583,.101439036467562,.811302368396859); const mat3 o=mat3(1.1271005818144368,-.1413297634984383,-.14132976349843826,-.11060664309660323,1.157823702216272,-.11060664309660294,-.016493938717834573,-.016493938717834257,1.2519364065950405);
          c=mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956)*c; c=i*c; c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.); vec3 x2=c*c,x4=x2*x2; c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232; 
          float l=dot(c,vec3(.2126,.7152,.0722)); c=pow(max(c,0.),vec3(1.3)); c=l+(c-l)*1.0; c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.17); c=o*c; c=pow(max(c,0.),vec3(2.2)); return clamp(mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187)*c,0.,1.); }
        void main(){ vec3 c=texture2D(t,v).rgb; if(ua>.5){ float o=texture2D(a,v).r; float l=dot(c,vec3(.3,.59,.11))*e; c*=mix(o,1.,smoothstep(1.2,4.,l)*.6); } if(ub>.5) c+=texture2D(b,v).rgb*.13;
          c=agx(c*e*1.55); vec2 q=v-.5; c*=1.-.22*dot(q,q)*1.6; c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); c+=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, a: { value: null }, b: { value: null }, e: { value: 1 }, ua: { value: 1 }, ub: { value: 1 } });
    },
    resize(w, h) { main.setSize(w, h); const c = v => Math.max(1, v | 0); ao.setSize(c(w / 2), c(h / 2)); ao2.setSize(c(w / 2), c(h / 2)); b1.setSize(c(w / 5), c(h / 5)); b2.setSize(c(w / 5), c(h / 5)); },
    pass(m, t) { mesh.material = m; r.setRenderTarget(t); r.render(scene, cam); },
    render(s, c) {
      r.setRenderTarget(main); r.render(s, c); const e = this.exposure;
      if (S.ao) { let u = M.ao.uniforms; u.d.value = main.depthTexture; u.iP.value.copy(c.projectionMatrixInverse); u.px.value.set(1 / ao.width, 1 / ao.height); u.P11.value = c.projectionMatrix.elements[5]; this.pass(M.ao, ao); u = M.blur.uniforms; u.t.value = ao.texture; u.d.value = main.depthTexture; u.px.value.set(1 / ao.width, 1 / ao.height); u.n.value = c.near; u.f.value = c.far; this.pass(M.blur, ao2); }
      if (S.bloom) { let u = M.down.uniforms; u.t.value = main.texture; u.px.value.set(1.6 / main.width, 1.6 / main.height); u.e.value = e; this.pass(M.down, b1); u = M.gb.uniforms; u.t.value = b1.texture; u.px.value.set(1 / b1.width, 0); this.pass(M.gb, b2); u.t.value = b2.texture; u.px.value.set(0, 1 / b1.height); this.pass(M.gb, b1); }
      const u = M.out.uniforms; u.t.value = main.texture; u.a.value = ao2.texture; u.b.value = b1.texture; u.e.value = e; u.ua.value = +S.ao; u.ub.value = +S.bloom; this.pass(M.out, null);
    }
  };
})();
