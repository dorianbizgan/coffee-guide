/* Humdinger: the finishing pass. The scene is drawn in high range with smoothed edges, then gets contact shadows
   in the creases, a glow round bright things and a gentle film curve. level 2 = all, 1 = no contact shadows, 0 = off. */
const POST = (() => {
  let R, main, half, half2, blooms = [], W = 0, H = 0, level = 2, ok = true; const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false; qs.add(quad);
  const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', mat = (fs, u) => { const m = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 v;\n' + fs, uniforms: {}, depthTest: false, depthWrite: false, toneMapped: false }); for (const k in u) m.uniforms[k] = { value: u[k] }; return m; };
  const DEP = 'uniform sampler2D d;uniform vec2 px;uniform mat4 ip;uniform float near;uniform float far;float lin(float z){return near*far/(far-z*(far-near));}vec3 pos(vec2 u){float z=texture2D(d,u).x;vec4 p=ip*vec4(u*2.-1.,z*2.-1.,1.);return p.xyz/p.w;}\n';
  const M = {
    ao: mat(DEP + `uniform float rad;uniform float sc;
      void main(){float z=texture2D(d,v).x;if(z>.99999){gl_FragColor=vec4(1.);return;}vec3 p=pos(v);
      vec3 r=pos(v+vec2(px.x,0.))-p,l=p-pos(v-vec2(px.x,0.)),t=pos(v+vec2(0.,px.y))-p,b=p-pos(v-vec2(0.,px.y));
      vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
      float R=min(rad*sc/-p.z,.14),a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,o=0.;
      for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,g=a+float(i)*2.4;vec2 u=v+vec2(cos(g)*px.x/px.y,sin(g))*R*f;vec3 q=pos(u)-p;float k=dot(q,q);o+=max(0.,dot(q,n)-.012*-p.z*.12-.01)/(k+.02*rad)*smoothstep(rad*rad*2.2,0.,k);}
      gl_FragColor=vec4(vec3(clamp(1.-o*rad*.23,0.,1.)),1.);}`, { d: null, px: new THREE.Vector2(), ip: new THREE.Matrix4(), near: 1, far: 100, rad: .6, sc: 1 }),
    blur: mat(DEP + 'uniform sampler2D t;void main(){float z=lin(texture2D(d,v).x),s=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 u=v+(vec2(float(i),float(j))+.5)*px;float k=max(.001,1.-abs(lin(texture2D(d,u).x)-z)/(z*.03));s+=texture2D(t,u).x*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}', { d: null, t: null, px: new THREE.Vector2(), ip: new THREE.Matrix4(), near: 1, far: 100 }),
    bright: mat('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);vec3 x=min(texture2D(t,v+o*px).rgb,vec3(6.));float l=max(x.r,max(x.g,x.b));c+=x*smoothstep(1.,1.6,l)/(1.+l*.3);}gl_FragColor=vec4(c*.25,1.);}', { t: null, px: new THREE.Vector2() }),
    gauss: mat('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+px*1.385).rgb+texture2D(t,v-px*1.385).rgb)*.316;c+=(texture2D(t,v+px*3.231).rgb+texture2D(t,v-px*3.231).rgb)*.0702;gl_FragColor=vec4(c,1.);}', { t: null, px: new THREE.Vector2() }),
    out: mat(`uniform sampler2D t;uniform sampler2D a;uniform sampler2D b0;uniform sampler2D b1;uniform sampler2D b2;uniform float useA;uniform float asp;
      vec3 film(vec3 x){vec3 k=vec3(.62);return mix(x,k+(1.-k)*(1.-exp(-(x-k)/(1.-k))),step(k,x));}
      void main(){vec3 c=texture2D(t,v).rgb;float o=mix(1.,texture2D(a,v).x,useA);c*=mix(vec3(.30,.20,.36),vec3(1.),o);c+=(texture2D(b0,v).rgb+texture2D(b1,v).rgb+texture2D(b2,v).rgb*1.2)*.42;
      float l=dot(c,vec3(.2126,.7152,.0722));c=max(vec3(0.),mix(vec3(l),c,1.1));c=film(c*1.03);vec2 q=(v-.5)*vec2(min(asp,1.3),1.);c*=1.-smoothstep(.35,1.05,length(q))*.2;
      c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));c=mix(c,c*c*(3.-2.*c),.12);c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(c,1.);}`, { t: null, a: null, b0: null, b1: null, b2: null, useA: 1, asp: 1 }),
  };
  const rt = (w, h, o) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o });
  function free() { [main, half, half2, ...blooms.flat()].forEach(x => { if (x) { if (x.depthTexture) x.depthTexture.dispose(); x.dispose(); } }); main = null; blooms = []; }
  function size() { const s = R.getDrawingBufferSize(new THREE.Vector2()); if (main && s.x === W && s.y === H) return; free(); W = s.x; H = s.y; main = rt(W, H, { samples: 4, depthBuffer: true }); main.depthTexture = new THREE.DepthTexture(W, H); half = rt(W / 2, H / 2); half2 = rt(W / 2, H / 2); blooms = [4, 8, 16].map(k => [rt(W / k, H / k), rt(W / k, H / k)]); }
  function pass(m, to) { quad.material = m; R.setRenderTarget(to); R.render(qs, qc); }
  function render(scene, cam, rad, ao = .9) {
    const labels = () => { cam.layers.set(1); const bg = scene.background, sh = R.shadowMap.autoUpdate, ac = R.autoClear; scene.background = null; R.autoClear = false; R.shadowMap.autoUpdate = false; R.render(scene, cam); scene.background = bg; R.autoClear = ac; R.shadowMap.autoUpdate = sh; cam.layers.set(0); };
    if (!level || !ok) { MAT.glow.color.setScalar(1); R.setRenderTarget(null); R.render(scene, cam); return labels(); }
    size(); MAT.glow.color.setScalar(1.55); R.setRenderTarget(main); R.render(scene, cam); const ac = R.autoClear; R.autoClear = false;
    if (level > 1) { for (const m of [M.ao, M.blur]) { const u = m.uniforms; u.d.value = main.depthTexture; u.px.value.set(2 / W, 2 / H); u.ip.value.copy(cam.projectionMatrixInverse); u.near.value = cam.near; u.far.value = cam.far; } M.ao.uniforms.rad.value = rad; M.ao.uniforms.sc.value = cam.projectionMatrix.elements[5] * .5; pass(M.ao, half); M.blur.uniforms.t.value = half.texture; pass(M.blur, half2); }
    M.bright.uniforms.t.value = main.texture; M.bright.uniforms.px.value.set(1 / W, 1 / H); pass(M.bright, blooms[0][0]);
    blooms.forEach(([a, b], i) => { const u = M.gauss.uniforms; if (i) { u.t.value = blooms[i - 1][0].texture; u.px.value.set(0, 0); pass(M.gauss, a); } u.t.value = a.texture; u.px.value.set(1 / a.width, 0); pass(M.gauss, b); u.t.value = b.texture; u.px.value.set(0, 1 / a.height); pass(M.gauss, a); });
    const u = M.out.uniforms; u.t.value = main.texture; u.a.value = half2.texture; u.useA.value = level > 1 ? ao : 0; u.b0.value = blooms[0][0].texture; u.b1.value = blooms[1][0].texture; u.b2.value = blooms[2][0].texture; u.asp.value = W / H; pass(M.out, null); R.autoClear = ac; labels();
  }
  return { init(r) { R = r; const gl = r.getContext(); ok = !!(r.capabilities.isWebGL2 && gl.getExtension('EXT_color_buffer_float')); }, render, get level() { return level; }, set level(n) { level = n; if (!n && main) free(); } };
})();
