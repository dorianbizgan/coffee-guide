/* Humdinger: 3D building blocks. Everything in the game is modelled here from primitives, merged into
   vertex-coloured meshes so a whole hive or house is one draw call. */
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t), damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* FINE.on: smooth curves and bevelled edges. Far-off copies of the same model are built with it off. */
const FINE = { on: true };
function tubeGeo(a, b, h, seg, flat) { // a cylinder or cone with chamfered rims; flat = crisp sides, for hexagons
  const pos = [], nor = [], idx = [], c = Math.min(.022, h * .22, Math.max(a, b) * .18), H = h / 2, sl = Math.atan2(b - a, h), ny = Math.sin(sl), nr = Math.cos(sl), R = [];
  const ta = a > c * 1.5, tb = b > c * 1.5, sq = Math.SQRT1_2; if (ta) R.push([0, H, 0, 1], [a - c, H, 0, 1], [a - c, H, .25, .97], [a, H - c, .97, .25]); if (tb && ta) R.push([a, H - c, nr, ny], [b, -H + c, nr, ny]); else if (ta) R.push([a, H - c, nr, ny], [b, -H, nr, ny]); else R.push([a, H, nr, ny], [b, tb ? -H + c : -H, nr, ny]); if (tb) R.push([b, -H + c, .97, -.25], [b - c, -H, .25, -.97], [b - c, -H, 0, -1], [0, -H, 0, -1]);
  const bands = []; let i = 0; if (ta) bands.push([0, 1], [2, 3], [4, 5]), i = 6; else bands.push([0, 1]), i = 2; if (tb) bands.push([i, i + 1], [i + 2, i + 3]);
  for (const [p, q] of bands) for (let k = 0; k < seg; k++) { const t0 = k / seg * TAU, t1 = (k + 1) / seg * TAU, m = (t0 + t1) / 2, P = R[p], Q = R[q], v = (r, t) => { pos.push(Math.sin(t) * r[0], r[1], Math.cos(t) * r[0]); const n = flat ? m : t; nor.push(Math.sin(n) * r[2], r[3], Math.cos(n) * r[2]); }; if (Q[0] > 1e-6) { v(P, t0); v(Q, t0); v(Q, t1); } if (P[0] > 1e-6) { v(P, t0); v(Q, t1); v(P, t1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g;
}
const segs = (n, r) => !FINE.on ? n : n <= 6 && r > .13 ? n : r < .03 ? Math.max(n, 8) : r < .1 ? Math.max(14, n) : Math.min(48, Math.max(24, Math.round(n * 1.8)));

class Build {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = new THREE.Matrix4(); }
  geo(g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    if (g.index) g = g.toNonIndexed();
    const m = new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V3(sx, sy, sz));
    const nm = new THREE.Matrix3().getNormalMatrix(m), P = g.attributes.position, N = g.attributes.normal, v = V3(), c = new THREE.Color(), raw = V3();
    if (typeof col !== 'function') c.set(col);
    for (let i = 0; i < P.count; i++) {
      raw.fromBufferAttribute(P, i); v.copy(raw).applyMatrix4(m); this.p.push(v.x, v.y, v.z);
      if (typeof col === 'function') c.set(col(raw, v));
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
      this.c.push(c.r, c.g, c.b);
    }
    return this;
  }
  box(w, h, d, col, x, y, z, rx, ry, rz) { const m = Math.min(w, h, d); return this.geo(FINE.on && m > .035 ? rboxGeo(w, h, d, Math.min(.02, m * .22), 3) : new THREE.BoxGeometry(w, h, d), col, x, y, z, rx, ry, rz); }
  rbox(w, h, d, r, col, x, y, z, rx, ry, rz) { return this.geo(rboxGeo(w, h, d, r, FINE.on && r > .015 ? 7 : 3), col, x, y, z, rx, ry, rz); }
  cyl(a, b, h, seg, col, x, y, z, rx, ry, rz) { return this.geo(FINE.on ? tubeGeo(a, b, h, segs(seg, Math.max(a, b)), segs(seg, Math.max(a, b)) < 9 && Math.max(a, b) > .1) : new THREE.CylinderGeometry(a, b, h, seg), col, x, y, z, rx, ry, rz); }
  cone(r, h, seg, col, x, y, z, rx, ry, rz) { return this.geo(FINE.on ? tubeGeo(.0001, r, h, segs(seg, r), segs(seg, r) < 9 && r > .1) : new THREE.ConeGeometry(r, h, seg), col, x, y, z, rx, ry, rz); }
  sph(r, col, x, y, z, sx = 1, sy = 1, sz = 1, seg = 12) { const w = Math.max(sx, sy, sz) * r; if (FINE.on) seg = w < .04 ? Math.max(seg, 8) : w < .12 ? Math.max(seg, 16) : Math.min(40, Math.max(26, seg * 2)); return this.geo(new THREE.SphereGeometry(r, seg, Math.ceil(seg * .7)), col, x, y, z, 0, 0, 0, sx, sy, sz); }
  ico(r, det, col, x, y, z, sx, sy, sz, ry = 0) { return this.geo(new THREE.IcosahedronGeometry(r, FINE.on && det ? det + 2 : det), col, x, y, z, 0, ry, 0, sx, sy, sz); }
  tor(R, r, col, x, y, z, rx = Math.PI / 2, ry = 0, rz = 0, seg = 24, arc = TAU) { return this.geo(new THREE.TorusGeometry(R, r, FINE.on ? r > .03 ? 14 : 10 : 8, FINE.on && seg > 6 ? Math.min(64, Math.round(seg * 1.7)) : seg, arc), col, x, y, z, rx, ry, rz); }
  merge(b, x = 0, y = 0, z = 0, ry = 0, s = 1) {
    const c = Math.cos(ry), t = Math.sin(ry);
    for (let i = 0; i < b.p.length; i += 3) {
      const X = b.p[i] * s, Z = b.p[i + 2] * s, a = b.n[i], d = b.n[i + 2];
      this.p.push(X * c + Z * t + x, b.p[i + 1] * s + y, -X * t + Z * c + z); this.n.push(a * c + d * t, b.n[i + 1], -a * t + d * c);
    }
    for (const v of b.c) this.c.push(v); return this;
  }
  done() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere(); return g;
  }
  mesh(mat = MAT.std, cast = true) { const m = new THREE.Mesh(this.done(), mat); m.castShadow = cast; m.receiveShadow = true; return m; }
}
function rboxGeo(w, h, d, r, S = 3) { // a box with a soft bevel, S strips across each side
  const g = new THREE.BoxGeometry(1, 1, 1, S, S, S), P = g.attributes.position, N = g.attributes.normal, H = [w / 2, h / 2, d / 2], q = [0, 0, 0], n = V3();
  r = Math.min(r, H[0], H[1], H[2]);
  for (let i = 0; i < P.count; i++) {
    const a = [P.getX(i), P.getY(i), P.getZ(i)], o = V3();
    a.forEach((v, k) => { const s = Math.sign(v) || 1, inner = H[k] - r, m = (S - 1) / 2; q[k] = s * inner; o.setComponent(k, S === 3 ? Math.abs(v) > .4 ? s : 0 : s * Math.tan(clamp((Math.abs(v) * S - .5) / m) * Math.PI / 4)); });
    n.copy(o).normalize(); P.setXYZ(i, q[0] + n.x * r, q[1] + n.y * r, q[2] + n.z * r); N.setXYZ(i, n.x, n.y, n.z);
  }
  return g;
}
const shade = (hex, k) => { const c = new THREE.Color(hex); k < 0 ? c.lerp(new THREE.Color('#1a0f22'), -k) : c.lerp(new THREE.Color('#ffffff'), k); return '#' + c.getHexString(); };

/* soft shadow edges: a wide, smooth filter in place of the stock one, which shows stair steps up close */
{ const C = THREE.ShaderChunk, k = 'shadowmap_pars_fragment', a = '#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', i = C[k].indexOf(a), j = C[k].indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', i);
  if (i > 0 && j > i) C[k] = C[k].slice(0, i + a.length) + `
      vec2 tx = vec2(1.) / shadowMapSize, uv = shadowCoord.xy * shadowMapSize, c = floor(uv) + .5, f = uv - c; float sw = 0., hits = 0.; shadow = 0.;
      for (int half_ = 0; half_ < 2; half_++) { // a chequerboard first; if every square agrees there is no edge here, and the other half is not needed
        for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { int k = i + j; if ((k - (k / 2) * 2 == 0) != (half_ == 0)) continue; vec2 o = vec2(float(i), float(j)), d = max(vec2(0.), 1. - abs(o - f) / 2.5); float w = d.x * d.y, h = texture2DCompare(shadowMap, (c + o) * tx, shadowCoord.z); hits += h; shadow += w * h; sw += w; }
        if (half_ == 0 && (hits < .5 || hits > 12.5)) break; }
      shadow /= sw;
    ` + C[k].slice(j); }
const MAT = {};
function initKit(renderer) {
  // a tiny studio for reflections: warm floor, soft boxes
  const s = new THREE.Scene(), box = (w, h, d, c, i, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); };
  box(20, 20, 20, '#8fa6b8', .55, 0, 0, 0); box(18, .1, 18, '#b98a58', .5, 0, -8, 0);
  box(7, .1, 5, '#ffffff', 9, -2, 9, 2); box(.1, 7, 4, '#fff1d6', 5, -9, 2, 3); box(3, 4, .1, '#dff1ff', 5, 6, 4, 9); box(6, .8, .1, '#ffffff', 7, -2, 5, 9.5);
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(s, .03).texture;
  MAT.env = env;
  const std = o => new THREE.MeshStandardMaterial({ envMap: env, envMapIntensity: .55, ...o });
  MAT.std = std({ vertexColors: true, roughness: .82 });
  MAT.soft = std({ vertexColors: true, roughness: .95, envMapIntensity: .35 });
  MAT.gloss = std({ vertexColors: true, roughness: .28, metalness: .05, envMapIntensity: .9 });
  MAT.metal = std({ vertexColors: true, roughness: .26, metalness: .85, envMapIntensity: 1.3 });
  MAT.glow = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  MAT.glass = new THREE.MeshPhysicalMaterial({ envMap: env, envMapIntensity: 1.5, color: '#eafaff', roughness: .04, metalness: 0, transparent: true, opacity: .22, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  MAT.amber = new THREE.MeshStandardMaterial({ color: '#f08c00', emissive: '#e07000', emissiveIntensity: .42, roughness: .35, envMap: env, envMapIntensity: .35 }); MAT.clear = new THREE.MeshPhysicalMaterial({ envMap: env, envMapIntensity: .8, color: '#ffffff', roughness: .06, transparent: true, opacity: .1, clearcoat: 1, depthWrite: false }); /* honey in a jar or a vat, indoors and out */
  MAT.honey = new THREE.MeshPhysicalMaterial({ envMap: env, envMapIntensity: 1.15, color: '#ffa000', roughness: .12, clearcoat: 1, clearcoatRoughness: .04, emissive: '#d96a00', emissiveIntensity: .30, transparent: true, opacity: .95 });
  MAT.land = landMat(); MAT.grass = grassMat();
  MAT.wing = new THREE.MeshStandardMaterial({ envMap: env, color: '#eef9ff', roughness: .2, transparent: true, opacity: .6, side: THREE.DoubleSide, depthWrite: false });
}
/* ground: grain and mottling on land, moving ripples and a line of foam on water */
const GROUND = { time: { value: 0 } };
function landMat() {
  const m = new THREE.MeshStandardMaterial({ envMap: MAT.env, envMapIntensity: .4, vertexColors: true, roughness: .93 });
  m.onBeforeCompile = s => {
    s.uniforms.uT = GROUND.time; s.vertexShader = 'attribute vec2 aw;varying vec2 vW;varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=aw;vP=position;');
    s.fragmentShader = `uniform float uT;varying vec2 vW;varying vec3 vP;
      float h3(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float wv(vec3 p){return n3(p*1.5+vec3(uT*.35,0.,uT*.2))*.6+n3(p*3.4-vec3(0.,uT*.55,uT*.25))*.4;}
      ` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float far=smoothstep(26.,70.,length(vViewPosition)),wet=step(.5,vW.x);
      if(wet<.5){float a=n3(vP*.9),b=n3(vP*3.1),c=n3(vP*15.);diffuseColor.rgb*=1.+((a-.5)*.2+(b-.5)*.16)+(c-.5)*.24*(1.-far);}
      else{float w=wv(vP),f=smoothstep(.72,.9,vW.y+(n3(vP*4.+uT*.3)-.5)*.3+sin(uT*1.1+vP.x*2.)*.03);diffuseColor.rgb*=.72+w*.62;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.95,1.),f*.75*(1.-far*.6));}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(wet>.5)roughnessFactor=mix(.16,.45,far);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {float e=.05,g0,k;vec3 q=vP,g;if(wet>.5){g0=wv(q);g=vec3(wv(q+vec3(e,0,0))-g0,wv(q+vec3(0,e,0))-g0,wv(q+vec3(0,0,e))-g0)/e;k=.2;}else{q*=5.;g0=n3(q);g=vec3(n3(q+vec3(e*3.,0,0))-g0,n3(q+vec3(0,e*3.,0))-g0,n3(q+vec3(0,0,e*3.))-g0)/(e*3.);k=.2*(1.-far);}
      normal=normalize(normal-(viewMatrix*vec4(g,0.)).xyz*k);}`);
  }; return m;
}
function grassMat() { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uT = GROUND.time; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n{vec3 o=instanceMatrix[3].xyz;transformed.x+=sin(uT*1.8+o.x*1.3+o.y)*position.y*.35;transformed.z+=cos(uT*1.4+o.z*1.1)*position.y*.25;}\n#endif'); }; return m; }
function honeyTone(p) { const t = DATA.planets[p].tone; MAT.honey.color.set(t[0]).lerp(new THREE.Color(t[1]), .22); MAT.honey.emissive.set(t[1]); MAT.amber.color.copy(MAT.honey.color).multiplyScalar(.92); }
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h, c); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const FONT = '"Grandstander","Baloo 2","Trebuchet MS",sans-serif';

/* ---- characters ---- */
function beeGeo(sp, o = {}) { // faces +z, about 1 unit long
  const [body, stripe, fuzz] = sp.look, f = sp.fat || 1, b = new Build();
  b.geo(new THREE.SphereGeometry(.34, FINE.on ? 40 : 18, FINE.on ? 48 : 16), r => Math.sin(r.z * 24 + 1.2) > .15 ? body : stripe, 0, 0, -.22, 0, 0, 0, f, f * .95, 1.25);
  b.cone(.05, .16, 6, stripe, 0, -.02, -.70, -Math.PI / 2, 0, 0);
  b.ico(.25, 2, fuzz, 0, .06, .16, f, f, 1); b.sph(.23, shade(body, -.05), 0, .06, .42, 1, .98, .9, 14);
  for (const s of [-1, 1]) {
    b.sph(.105, '#1c1024', s * .13, .10, .56, .8, 1.15, .7, 10); b.sph(.034, '#ffffff', s * .115, .15, .635, 1, 1, 1, 6);
    b.sph(.045, '#ff8fa0', s * .19, -.02, .55, 1, .7, .6, 6);
    b.cyl(.013, .013, .24, 5, '#1c1024', s * .09, .34, .50, .5, 0, -s * .35); b.sph(.035, '#1c1024', s * .13, .45, .56, 1, 1, 1, 6);
    for (let i = 0; i < 3; i++) b.cyl(.014, .014, .2, 4, '#1c1024', s * .13, -.25 * f, .16 - i * .13, 0, 0, s * .3);
  }
  if (o.scarf) { b.tor(.215, .06, '#d9286b', 0, .02, .29, 0, 0, 0, 14); b.box(.09, .24, .05, '#d9286b', .13, -.17, .34, .2, 0, .15); b.box(.095, .06, .055, '#fff', .13, -.22, .35, .2, 0, .15); }
  if (o.hat) { b.cyl(.13, .13, .2, 12, '#241630', 0, .42, .38); b.cyl(.2, .2, .025, 14, '#241630', 0, .33, .38); b.cyl(.132, .132, .05, 12, '#d9286b', 0, .36, .38); }
  return b.done();
}
const wingGeo = () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.12, .22, .62, .3, .62, .06); s.bezierCurveTo(.62, -.14, .2, -.1, 0, 0); const g = new THREE.ShapeGeometry(s, 16); g.rotateX(-Math.PI / 2); return g; };
function catBuild(o) { // Biscuit in parts, asleep, faces +x
  const b = new Build(), c = new THREE.Color('#f0a04a'), d = new THREE.Color('#cf7426'), w = new THREE.Color('#fff3df'), pk = '#f09aa4', dk = '#3a2016', soft = (v, a, e) => { const t = clamp((v - a) / (e - a)); return t * t * (3 - 2 * t); }, mixC = (a, z, k) => a.clone().lerp(z, clamp(k)), ball = (r, col, x, y, z, sx = 1, sy = 1, sz = 1, n = 40, ry = 0, rz = 0) => b.geo(new THREE.SphereGeometry(r, n, Math.round(n * .7)), col, x, y, z, 0, ry, rz, sx, sy, sz);
  if (o === 'hat') { b.sph(.2, '#d9286b', .47, .5, .12, 1, .7, 1); b.sph(.07, '#fff', .45, .66, .12); b.tor(.19, .045, '#fff', .48, .48, .12); return b; }
  // coat: tabby stripes that wrap the back and fade out down the sides, a pale belly
  const coat = (n, s = 0) => q => { const wob = Math.sin(q.z * 9 + s) * .035 + Math.sin(q.y * 13) * .02, k = soft(Math.sin((q.x + wob) * n + s), .35, .7) * soft(q.y, -.05, .13); return mixC(mixC(c, w, soft(-q.y, .16, .36)), d, k); };
  if (o === 'body') { ball(.42, coat(17), 0, .27, 0, 1.22, .68, .9, 96); ball(.27, coat(17, 1), -.27, .25, .06, 1, .86, 1.12, 64); ball(.2, coat(20, 2), .27, .22, .22, 1.15, .82, .9, 48); b.geo(new THREE.TorusGeometry(.215, .022, 12, 48), '#d9286b', .335, .29, .115, 0, Math.PI / 2 - .12, .1); return b; }
  if (o === 'leg') { ball(.085, q => mixC(c, d, soft(Math.sin(q.y * 60), .3, .7)), 0, -.5, 0, 1, 6.4, 1.05, 24); return b; }
  if (o === 'paw') { ball(.082, q => mixC(c, w, soft(q.x, -.04, .02)), .035, 0, 0, 1.35, .78, .98, 28); for (const k of [-1, 0, 1]) ball(.026, w, .125, -.012, k * .036, 1, .95, .95, 14); return b; }
  if (o === 'shut') { for (const s of [-1, 1]) b.geo(new THREE.TorusGeometry(.042, .0085, 8, 20, Math.PI * .86), dk, .727, .335, .12 + s * .098, 0, Math.PI / 2 - s * .38, Math.PI + .2); return b; } // closed, happy
  if (o === 'open') { for (const s of [-1, 1]) { ball(.047, '#a8d060', .695, .342, .12 + s * .098, .72, 1.05, .95, 28, s * -.36); ball(.03, '#1c1024', .72, .343, .12 + s * .104, .42, 1.12, .62, 20, s * -.36); ball(.0095, '#ffffff', .735, .362, .12 + s * .1 - .012, .7, 1, 1, 10); } return b; }
  if (o === 'tuck') { for (const s of [-1, 1]) { ball(.082, q => mixC(c, w, soft(q.x, -.03, .03)), .6, .075, .14 + s * .1, 1.5, .8, .95, 32); for (const k of [-1, 0, 1]) ball(.026, w, .705, .06, .14 + s * .1 + k * .036, 1, .95, .95, 14); }
    ball(.085, q => mixC(c, w, soft(q.x, -.02, .04)), .1, .07, .42, 1.5, .75, .9, 32); for (const k of [-1, 0, 1]) ball(.025, w, .212, .06, .42 + k * .034, 1, .95, .95, 14); return b; } // paws under the chin
  // head: round cheeks, pale muzzle, stripes on the brow
  ball(.25, q => { const br = soft(q.y, .08, .15) * soft(Math.cos(q.z * 48), .25, .6) * soft(q.x, -.12, .02), ck = soft(Math.sin(q.y * 46 + 1), .5, .8) * soft(Math.abs(q.z), .17, .21) * soft(.1 - q.y, 0, .06); return mixC(mixC(c, d, Math.max(br, ck)), w, soft(-q.y + q.x * .35, .1, .19)); }, .5, .3, .12, 1, .88, 1.06, 80);
  for (const s of [-1, 1]) {
    ball(.075, w, .7, .235, .12 + s * .055, .85, .72, 1, 28); // muzzle
    const ear = (r, h, col, x, y, z) => { const g = new THREE.CylinderGeometry(.012, r, h, 24, 6); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) / h + .5); p.setX(i, p.getX(i) * (.42 + .1 * Math.sin(t * 3))); p.setZ(i, p.getZ(i) * (1 + .22 * Math.sin(t * Math.PI))); } g.computeVertexNormals(); b.geo(g, col, x, y, z, s * .28, s * -.25, -.12); };
    ear(.1, .19, q => mixC(c, d, soft(q.y, .02, .08)), .47, .555, .12 + s * .145); ear(.066, .135, pk, .497, .545, .12 + s * .146);

    for (let i = 0; i < 3; i++) { const a = (i - 1) * .2; b.geo(new THREE.CylinderGeometry(.0022, .004, .21, 5), '#fffaf0', .74, .238 + (i - 1) * .017, .12 + s * .175, s * (Math.PI / 2 - a), 0, s * -.12); }
    b.geo(new THREE.TorusGeometry(.024, .0055, 6, 14, Math.PI * .9), dk, .765, .226, .12 + s * .022, 0, Math.PI / 2, Math.PI + .1); // mouth
  }
  ball(.024, '#e0657a', .772, .262, .12, .8, .8, 1.25, 18);
  return b;
}
/* Biscuit with joints. Asleep in a loaf until someone pets the cat, then one of five tricks: [seconds, what to do at u from 0 to 1, t seconds in] */
const CAT_ACTS = {
  spin: [2.7, (p, u, t, k) => { p.up = pulse(u, .1, .86); const r = smooth(.1, .72, u); p.yaw = k * r * 4 * Math.PI; p.run = pulse(u, .1, .72) * .55; p.look = k * .75 * pulse(u, .08, .72); p.tail = p.up; p.sway = 7; p.lift = .3 * arc(u, .74, .88); p.awake = 1; }],
  bob: [2.6, (p, u, t) => { const e = pulse(u, .12, .9), b = t * 2.1 * 2 * Math.PI; p.nod = -.42 * e * (.5 - .5 * Math.cos(b)) + .2 * e; p.neck = .13 * e * (.5 + .5 * Math.cos(b)); p.tilt = .24 * e * Math.sin(b / 2); p.lift = .03 * e * (.5 + .5 * Math.cos(b)); p.tail = .22 * e; p.sway = 5 * e; }],
  roll: [2.9, (p, u, t, k) => { const a = smooth(.04, .3, u), b = smooth(.72, .98, u), e = a - b; p.roll = k * Math.PI * (a + b); p.up = .55 * e; p.run = .5 * e; p.lift = .1 * Math.sin(Math.PI * a) * (1 - b) + .02 * e + .1 * Math.sin(Math.PI * b); p.nod = .3 * e; p.look = .35 * e * Math.sin(t * 6); p.wig = .16 * e * Math.sin(t * 7); p.tail = .3 * e; p.sway = 6; p.awake = e > .3 ? 1 : 0; }],
  stretch: [3, (p, u, t) => { const f = pulse(u, .16, .56, .12), b = pulse(u, .6, .9, .1); p.up = Math.max(.8 * f, .7 * b); p.pitch = -.34 * f + .16 * b; p.nod = .5 * f - .1 * b; p.reach = f; p.tail = Math.max(f, b * .8); p.sway = 3; p.awake = b > .5 ? 1 : 0; }],
  hop: [1.6, (p, u, t, k) => { p.up = pulse(u, .08, .84, .08); p.lift = .52 * arc(u, .1, .46) - .05 * arc(u, 0, .1); p.pitch = .3 * arc(u, .1, .3) - .22 * arc(u, .3, .46); p.look = .5 * k * Math.sin(t * 26) * pulse(u, .52, .76, .06); p.tail = pulse(u, .06, .84, .1); p.puff = pulse(u, .08, .6, .06); p.sway = 9; p.awake = 1; }],
};
const smooth = (a, b, u) => { const t = clamp((u - a) / (b - a)); return t * t * (3 - 2 * t); }, pulse = (u, a, b, e = .1) => smooth(a - e, a + .02, u) * (1 - smooth(b, b + e, u)), arc = (u, a, b) => u <= a || u >= b ? 0 : Math.sin(Math.PI * (u - a) / (b - a));
function catRig() {
  const g = new THREE.Group(), rig = new THREE.Group(), all = new THREE.Group(), N = V3(.36, .26, .12), C = V3(0, .27, 0); rig.rotation.order = 'YZX'; all.position.copy(C).negate(); rig.position.copy(C); rig.add(all); g.add(rig);
  const add = (part, to = all) => { const m = catBuild(part).mesh(); to.add(m); return m; }; add('body'); const tuck = add('tuck'), neck = new THREE.Group(), head = new THREE.Group(); neck.position.copy(N); neck.rotation.order = 'YZX'; head.position.copy(N).negate(); neck.add(head); all.add(neck); add('head', head); const shut = add('shut', head), open = add('open', head); g.hat = add('hat', head); g.head = head;
  const legG = catBuild('leg').done(), pawG = catBuild('paw').done(), legs = [[.27, .17], [.27, -.13], [-.27, .16], [-.27, -.16]].map(([x, z], i) => { const h = new THREE.Group(), l = new THREE.Mesh(legG, MAT.std), p = new THREE.Mesh(pawG, MAT.std); l.castShadow = p.castShadow = l.receiveShadow = true; h.position.set(x, .22, z); h.add(l, p); all.add(h); return { h, l, p, x, i }; });
  // tail: a tube whose bones are six points, between curled round the side and up in the air
  const REST = [[-.42, .16, -.1], [-.56, .11, .1], [-.5, .09, .34], [-.26, .085, .5], [-.02, .085, .53], [.16, .1, .5]], UP = [[-.42, .3, 0], [-.58, .34, 0], [-.7, .5, 0], [-.73, .72, 0], [-.66, .9, 0], [-.53, .95, 0]], pts = REST.map(p => V3(...p)), cv = new THREE.CatmullRomCurve3(pts), n = 60, m = 16, tg = new THREE.TubeGeometry(cv, n, .074, m), P = tg.attributes.position, Q = tg.attributes.normal; { const c = new THREE.Color('#f0a04a'), d = new THREE.Color('#cf7426'), w = new THREE.Color('#fff3df'), col = []; for (let i = 0; i <= n; i++) { const t = i / n, k = clamp((Math.sin(t * 46) - .25) / .45), q = t > .84 ? c.clone().lerp(w, clamp((t - .84) / .06)) : c.clone().lerp(d, k * k * (3 - 2 * k)); for (let j = 0; j <= m; j++) col.push(q.r, q.g, q.b); } tg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); }
  const tail = new THREE.Mesh(tg, MAT.std); tail.castShadow = tail.receiveShadow = true; tail.frustumCulled = false; all.add(tail);
  function bend(k, sway, puff) { pts.forEach((p, i) => { const a = REST[i], b = UP[i], f = i / 5; p.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + (1 - k) * k * f * .3, a[2] + (b[2] - a[2]) * k + sway * f * f * .26); }); const o = V3(), T = V3(), R = V3(0, 0, 1), B = V3(), v = V3(); for (let i = 0; i <= n; i++) { const t = i / n; cv.getPoint(t, o); cv.getTangent(t, T); R.addScaledVector(T, -R.dot(T)).normalize(); B.crossVectors(T, R); const r = .074 * (t > .93 ? Math.sqrt(Math.max(0, 1 - ((t - .93) / .07) ** 2)) : .86 + .16 * Math.sin(t * 2.6)) * (1 + puff * .9 * Math.sin(Math.PI * Math.min(1, t * 1.05))); for (let j = 0; j <= m; j++) { const a = j / m * TAU, q = i * (m + 1) + j; v.copy(R).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)); Q.setXYZ(q, v.x, v.y, v.z); P.setXYZ(q, o.x + v.x * r, o.y + v.y * r, o.z + v.z * r); } } P.needsUpdate = Q.needsUpdate = true; }
  let act = null, t = 0, k = 1, last = '', left = true;
  function pose(p) {
    rig.position.y = C.y + .24 * p.up + p.lift; rig.rotation.set(p.roll + p.wig, p.yaw, p.pitch); neck.rotation.set(p.tilt, p.look, p.nod); neck.position.y = N.y + p.neck; tuck.visible = p.up < .12; shut.visible = !p.awake; open.visible = !!p.awake;
    for (const o of legs) { o.h.visible = p.up >= .12; const len = Math.max(.08, .17 + .24 * p.up + o.x * Math.sin(p.pitch)); o.h.rotation.z = p.run * Math.sin(t * 17 + (o.i === 0 || o.i === 3 ? 0 : Math.PI)) + (o.x > 0 ? p.reach * .95 : 0); o.l.scale.set(1, len, 1); o.p.position.y = -len; }
    bend(p.tail, p.sway ? Math.sin(t * p.sway) * p.tail : 0, p.puff);
  }
  const still = () => ({ up: 0, lift: 0, yaw: 0, roll: 0, pitch: 0, wig: 0, nod: 0, neck: 0, look: 0, tilt: 0, run: 0, reach: 0, tail: 0, sway: 0, puff: 0, awake: 0 });
  g.pet = () => { if (act && t < CAT_ACTS[act][0] * .8) return null; const all = Object.keys(CAT_ACTS).filter(a => a !== last && (!REDUCED || a === 'bob')); act = last = all[Math.floor(Math.random() * all.length)] || 'bob'; t = 0; k = Math.random() < .5 ? 1 : -1; return act; };
  g.play = (a, at, side = 1) => { act = last = a; t = at; k = side; }; // for a picture of one moment
  g.live = dt => { if (!act) { if (left) { pose(still()); left = false; } return; } t += dt; left = true; const [len, f] = CAT_ACTS[act], p = still(); if (t >= len) { act = null; return; } f(p, t / len, t, k); pose(p); };
  Object.defineProperty(g, 'act', { get: () => act }); return g;
}
function bearBuild(space) { // a bear market: suit, tie, briefcase
  const b = new Build(), f = '#7a4a2b', l = '#c99a6a', s = '#33405e';
  b.sph(.62, s, 0, .95, 0, 1, 1.15, .9, 18); b.sph(.3, '#fff', 0, 1.22, .32, .75, 1, .8); b.cone(.09, .5, 4, '#d9286b', 0, 1.08, .57, Math.PI + .1, .78, 0); b.box(.12, .1, .06, '#a81c50', 0, 1.36, .52);
  b.sph(.46, f, 0, 1.95, .04, 1.08, 1, 1, 18); b.sph(.2, l, 0, 1.84, .42, 1.15, .85, .9); b.sph(.075, '#1c1024', 0, 1.93, .60, 1.2, .8, .8, 8);
  for (const k of [-1, 1]) {
    b.sph(.16, f, k * .36, 2.32, 0); b.sph(.09, l, k * .36, 2.33, .1, 1, 1, .6); b.sph(.055, '#1c1024', k * .17, 2.04, .43, 1, 1.2, .8, 8); b.box(.16, .035, .04, '#4a2a16', k * .18, 2.15, .43, 0, 0, k * .35);
    b.sph(.22, s, k * .62, 1.12, .12, .8, 1.5, .9); b.sph(.15, f, k * .72, .78, .2); b.cyl(.2, .2, .5, 10, shade(s, -.2), k * .26, .27, 0); b.sph(.2, '#241630', k * .26, .08, .1, 1, .5, 1.5);
  }
  b.rbox(.5, .36, .14, .04, '#6b3f22', .86, .52, .22); b.tor(.08, .02, '#e8b23a', .86, .72, .22, 0, 0, 0, 10, Math.PI);
  return b;
}

/* ---- robot arm: two bones, solved analytically ---- */
class RobotArm {
  constructor(L1, L2, o = {}) {
    this.L1 = L1; this.L2 = L2; this.g = new THREE.Group(); this.pole = o.pole || V3(0, 1, 0); this.s = o.size || 1; this.tip = V3(); this.base = V3();
    this.color = null; this.parts = {}; this.paint(o.color || '#ffb81f');
  }
  paint(col) {
    if (col === this.color) return; this.color = col; const s = this.s, dk = '#33283f', seg = (L, r) => {
      const b = new Build(); b.rbox(r * 2, r * 1.7, L * .86, r * .4, col, 0, 0, L * .5); b.box(r * 2.04, r * .5, L * .5, shade(col, -.35), 0, 0, L * .5); b.cyl(r * .22, r * .22, L * .8, 6, dk, r * .75, r * 1.0, L * .5, Math.PI / 2, 0, 0); b.cyl(r * .22, r * .22, L * .8, 6, '#d9286b', -r * .75, r * 1.0, L * .5, Math.PI / 2, 0, 0); return b.mesh(MAT.gloss); };
    const joint = r => { const b = new Build(); b.cyl(r, r, r * 2.1, 18, dk, 0, 0, 0, 0, 0, Math.PI / 2); b.cyl(r * .6, r * .6, r * 2.3, 14, '#cfd3dd', 0, 0, 0, 0, 0, Math.PI / 2); return b.mesh(MAT.gloss); };
    for (const k in this.parts) this.g.remove(this.parts[k]);
    this.parts = { a: seg(this.L1, .17 * s), b: seg(this.L2, .12 * s), j0: joint(.27 * s), j1: joint(.21 * s), j2: joint(.13 * s) };
    for (const k in this.parts) this.g.add(this.parts[k]);
  }
  solve(base, target) {
    const { L1, L2, parts: P } = this, d3 = V3().subVectors(target, base), max = (L1 + L2) * .999, d = clamp(d3.length(), Math.abs(L1 - L2) + .05, max), u = d3.normalize();
    const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const p = this.pole.clone().addScaledVector(u, -this.pole.dot(u)).normalize(), e = base.clone().addScaledVector(u, a).addScaledVector(p, h), t = base.clone().addScaledVector(u, d);
    P.a.position.copy(base); P.a.up.copy(p); P.a.lookAt(this.world(e)); P.b.position.copy(e); P.b.up.copy(p); P.b.lookAt(this.world(t));
    P.j0.position.copy(base); P.j1.position.copy(e); P.j2.position.copy(t); P.j0.quaternion.copy(P.a.quaternion); P.j1.quaternion.copy(P.a.quaternion); P.j2.quaternion.copy(P.b.quaternion);
    this.tip.copy(t); this.base.copy(base);
  }
  world(v) { return this.g.parent ? this.g.localToWorld(v.clone()) : v; }
}
const armColor = l => l >= 22 ? '#ff7ad1' : l >= 16 ? '#f4f4f8' : l >= 12 ? '#d9286b' : l >= 8 ? '#2aa5a0' : l >= 4 ? '#ff7a2f' : '#ffb81f';

/* ---- a roll of wax: a ribbon wound into a spiral, axis along x, width 1, radius 1 ---- */
function curlGeo(turns) {
  const N = Math.ceil(turns * 26), M = 7, pos = [], uv = [], idx = [], col = [];
  const top = new THREE.Color('#fff3cf'), under = new THREE.Color('#f2b13c');
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = t * turns * TAU, r = lerp(.16, 1, t);
    for (let j = 0; j <= M; j++) {
      const x = j / M - .5, wob = 1 + .05 * Math.sin(j * 2.1 + i * .8);
      pos.push(x * (1 + .05 * Math.sin(i * 1.7)), Math.sin(a) * r * wob, Math.cos(a) * r * wob); uv.push(j / M, t * turns);
      const c = top.clone().lerp(under, .18 + .16 * Math.sin(i * .9 + j)); col.push(c.r, c.g, c.b);
      if (i < N && j < M) { const q = i * (M + 1) + j; idx.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* ---- loose bits: droplets, wax crumbs, coins. One instanced mesh each, simple physics ---- */
class Bits {
  constructor(scene, geo, mat, max) {
    this.m = new THREE.InstancedMesh(geo, mat, max); this.m.frustumCulled = false; this.m.count = 0; this.max = max; this.a = []; scene.add(this.m);
    this.o = new THREE.Object3D(); this.o.rotation.order = 'YXZ';
  }
  add(o) { if (this.a.length >= this.max) this.a.shift(); this.a.push({ v: V3(), g: 9, life: 2, t: 0, s: 1, rx: Math.random() * 6, ry: Math.random() * 6, w: 4, floor: -99, ...o }); }
  tick(dt) {
    const o = this.o; let n = 0;
    this.a = this.a.filter(b => (b.t += dt) < b.life);
    for (const b of this.a) {
      b.v.y -= b.g * dt; b.p.addScaledVector(b.v, dt); if (b.drag) b.v.multiplyScalar(Math.exp(-b.drag * dt));
      if (b.p.y < b.floor) { b.p.y = b.floor; if (b.splat) { b.v.set(0, 0, 0); b.g = 0; b.flat = 1; } else { b.v.y *= -.35; b.v.x *= .6; b.v.z *= .6; b.w *= .5; } }
      b.rx += b.w * dt; b.ry += b.w * .7 * dt; o.position.copy(b.p);
      const k = b.s * Math.min(1, (b.life - b.t) * 3) * Math.min(1, b.t * 14 + .3);
      if (b.drip) { o.rotation.set(0, 0, 0); const st = clamp(1 + Math.abs(b.v.y) * .22, 1, 2.6); b.flat ? o.scale.set(k * 1.7, k * .25, k * 1.7) : o.scale.set(k / Math.sqrt(st), k * st, k / Math.sqrt(st)); }
      else { o.rotation.set(b.rx, b.ry, 0); o.scale.setScalar(k); }
      o.updateMatrix(); this.m.setMatrixAt(n++, o.matrix);
    }
    this.m.count = n; this.m.instanceMatrix.needsUpdate = true;
  }
}
