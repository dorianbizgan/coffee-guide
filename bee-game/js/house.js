/* Humdinger: the honey house. Scrape wax off a hanging frame, crank the drum, fill the jar.
   The wax is a real height field: a canvas is painted black where the blade has been, and that canvas
   drives displacement, bumps and cut-outs on the wax sheet. Robots use exactly the same scrape(). */
const HOUSE = (() => {
  const W = 3.98, H = 2.32, A = .1505, DX = A * 1.7321, DY = A * 1.5, MW = 896, MH = 522;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1.4, .1, 80), ray = new THREE.Raycaster();
  let F, cells = [], comb, honey, wax, mask, mctx, mtex, blade, bladeTier = -1, curl, curlR = 0, curlDist = 0, loose = [], curlGeos, crumbs, drops, runs = [], runM, coins, finds;
  let drum, basket, crankG, motor, level, stream, jar, jarHoney, jars, rackM, arms = [], drone, room, light, narrow = false, FP = V3(-1.6, 2.0, 0), DP = V3(2.35, 0, .1), JP = V3(3.0, 0, 1.45), label;
  let cur = null, state = 'empty', st = 0, press = null, last = null, dir = V3(1, 0, 0), hover = V3(.9, -.6, 0), idle = 9, combo = 0, comboT = 0, strokes = 0, left = 0, found = 0, speed = 0, auto = { u: 0, rest: 1 }, omega = 0, spinA = 0, flow = 0, fast = 0, wheel = null, sellPop = 0, droneT = 1, lvl = 0, jlvl = 0, key = false, keyU = 0, best = 0, foc = 'all', held = null, wantT = 0, wantF = 'all', asp = 1.4; const cp = V3(0, 3, 14), cl = V3(0, 2, 0);
  const api = { scene, cam, onCombo: null, onDone: null, onFind: null, onNeed: null, get combo() { return combo; }, get cur() { return cur; }, get focus() { return foc; }, setFocus(k) { held = k; foc = wantF = k; }, get state() { return state; }, get progress() { return cur ? 1 - left / cells.length : 0; } };
  const waxTex = {}, q = new THREE.Quaternion(), O = new THREE.Object3D();

  function init() {
    light = new THREE.DirectionalLight('#fff2dc', 1.9); light.position.set(-4.5, 8, 7); light.castShadow = true; light.shadow.mapSize.set(1024, 1024); Object.assign(light.shadow.camera, { left: -6, right: 6, top: 7, bottom: -3, far: 24 }); light.shadow.bias = -.0008; light.shadow.normalBias = .02; light.target.position.set(0, 1.6, 0); scene.add(light, light.target);
    scene.add(new THREE.HemisphereLight('#ffeedd', '#8a5a60', .72)); const glint = new THREE.PointLight('#ffffff', 14, 9); glint.position.set(1.6, 4.4, 3.4); scene.add(glint);

    // the frame
    F = new THREE.Group(); scene.add(F);
    const b = new Build(), wd = '#c98d4e', wl = '#dda565'; b.rbox(5.0, .27, .36, .05, wl, 0, H / 2 + .19, 0); b.rbox(.2, H + .3, .32, .04, wd, -W / 2 - .13, 0, 0); b.rbox(.2, H + .3, .32, .04, wd, W / 2 + .13, 0, 0); b.rbox(W + .46, .18, .32, .04, wd, 0, -H / 2 - .12, 0); b.box(W + .1, H + .1, .04, '#a85a10', 0, 0, -.12);
    for (const k of [-1, 1]) { b.cyl(.028, .028, 3.4, 6, '#77707f', k * 2.36, H / 2 + 2.0, 0); b.tor(.1, .028, '#77707f', k * 2.36, H / 2 + .32, 0, 0, Math.PI / 2, 0, 14); }
    F.add(b.mesh());
    const cols = 15, rows = 10, wall = new THREE.CylinderGeometry(A * .985, A * .985, .17, 6, 1, true); wall.rotateX(Math.PI / 2); wall.rotateZ(0);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols - (r % 2); c++) cells.push({ x: (c - (cols - 1) / 2 + (r % 2) * .5) * DX, y: (r - (rows - 1) / 2) * DY, on: false, pop: 0 });
    comb = new THREE.InstancedMesh(wall, new THREE.MeshStandardMaterial({ color: '#ffcf6b', roughness: .6, side: THREE.DoubleSide, envMap: MAT.env, envMapIntensity: .5 }), cells.length); comb.receiveShadow = true;
    const drop = new THREE.SphereGeometry(A * .93, 24, 12), dp = drop.attributes.position; // a dome that fills its hexagon
    for (let i = 0; i < dp.count; i++) { const x = dp.getX(i), y = dp.getY(i), a = Math.atan2(x, y), f = Math.cos(Math.PI / 6) / Math.cos(((a % (TAU / 6)) + TAU / 6) % (TAU / 6) - Math.PI / 6), z = dp.getZ(i) / (A * .93), k = Math.hypot(x, y) / (A * .93), r = Math.pow(k, .55) * A * .93 / Math.max(k * A * .93, 1e-6); dp.setXYZ(i, x * r * f, y * r * f, z * A * .42); } drop.computeVertexNormals(); honey = new THREE.InstancedMesh(drop, MAT.honey, cells.length); honey.receiveShadow = true;
    cells.forEach((k, i) => { O.position.set(k.x, k.y, 0); O.rotation.set(0, 0, 0); O.scale.set(1, 1, 1); O.updateMatrix(); comb.setMatrixAt(i, O.matrix); }); F.add(comb, honey); finds = new THREE.Group(); F.add(finds);
    // the wax sheet
    mask = document.createElement('canvas'); mask.width = MW; mask.height = MH; mctx = mask.getContext('2d', { willReadFrequently: false }); mtex = new THREE.CanvasTexture(mask); mtex.generateMipmaps = false; mtex.minFilter = THREE.LinearFilter;
    wax = new THREE.Mesh(new THREE.PlaneGeometry(W, H, 168, 98), new THREE.MeshStandardMaterial({ envMap: MAT.env, envMapIntensity: .45, roughness: .62, displacementMap: mtex, displacementScale: .15, displacementBias: .03, bumpMap: mtex, bumpScale: 2.2, alphaMap: mtex, alphaTest: .3, side: THREE.DoubleSide })); wax.receiveShadow = true; F.add(wax);

    curlGeos = [1.3, 2.1, 3.0, 4.0].map(curlGeo); curl = new THREE.Mesh(curlGeos[0], new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .6, envMap: MAT.env, envMapIntensity: .5 })); curl.castShadow = true; curl.visible = false; F.add(curl);
    crumbs = new Bits(scene, new THREE.IcosahedronGeometry(.04, 0), new THREE.MeshStandardMaterial({ color: '#ffeab8', roughness: .7 }), 120);
    drops = new Bits(scene, new THREE.SphereGeometry(.055, 10, 8), MAT.honey, 90);
    coins = new Bits(scene, new THREE.CylinderGeometry(.13, .13, .035, 16), new THREE.MeshStandardMaterial({ color: '#ffc42e', metalness: .7, roughness: .25, envMap: MAT.env, envMapIntensity: 1.4 }), 60);
    runM = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 10, 8), MAT.honey, 60); runM.frustumCulled = false; F.add(runM);

    // extractor: glass drum so the honey shows
    drum = new THREE.Group(); scene.add(drum); const d = new Build(), g = new Build(); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .52; d.cyl(.06, .08, .75, 8, '#5b5566', Math.cos(a) * .85, .37, Math.sin(a) * .85); } d.cyl(1.04, .82, .3, 32, '#c9ccd8', 0, .85, 0); d.tor(1.03, .06, '#e8eaf2', 0, 2.2, 0, Math.PI / 2, 0, 0, 40); d.tor(1.03, .045, '#e8eaf2', 0, 1.02, 0, Math.PI / 2, 0, 0, 40); d.box(2.1, .1, .2, '#c9ccd8', 0, 2.27, 0); d.cyl(.13, .13, .3, 14, '#5b5566', 0, 2.4, 0);
    d.cyl(.1, .1, .5, 12, '#e8b23a', 0, .86, 1.0, Math.PI / 2, 0, 0); d.cyl(.11, .09, .2, 12, '#e8b23a', 0, .76, 1.22); drum.add(d.mesh(MAT.metal));
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 1.2, 36, 1, true), MAT.glass); gl.position.y = 1.6; drum.add(gl);
    basket = new THREE.Group(); basket.position.y = 1.58; drum.add(basket); const post = new Build(); post.cyl(.05, .05, 1.2, 8, '#8b8494'); post.tor(.72, .025, '#8b8494', 0, .52, 0).tor(.72, .025, '#8b8494', 0, -.52, 0); basket.add(post.mesh(MAT.metal)); basket.fr = [];
    for (let i = 0; i < 4; i++) { const m = miniFrame().mesh(MAT.gloss); m.scale.setScalar(.92); m.position.set(Math.cos(i * TAU / 4) * .56, 0, -Math.sin(i * TAU / 4) * .56); m.rotation.y = i * TAU / 4 + Math.PI / 2; m.visible = false; basket.add(m); basket.fr.push(m); }
    level = new THREE.Mesh(new THREE.CylinderGeometry(.985, .985, 1, 36), MAT.honey); drum.add(level);
    crankG = new THREE.Group(); crankG.position.y = 2.55; g.cyl(.09, .09, .1, 14, '#5b5566').rbox(.95, .08, .15, .03, '#c9ccd8', .42, .04, 0).cyl(.075, .095, .36, 12, '#d9286b', .85, .24, 0).sph(.1, '#d9286b', .85, .43, 0, 1, .6, 1); crankG.add(g.mesh(MAT.gloss)); drum.add(crankG);
    motor = new Build().rbox(.62, .5, .62, .08, '#ffb81f', 0, 2.62, 0).cyl(.2, .2, .1, 16, '#33283f', 0, 2.9, 0).box(.4, .06, .64, '#33283f', 0, 2.55, 0).mesh(MAT.gloss); drum.add(motor);
    stream = new THREE.Mesh(new THREE.CylinderGeometry(1, .72, 1, 12), MAT.honey); scene.add(stream);

    // the jar
    jar = new THREE.Group(); scene.add(jar); const jp = [[0, 0], [.48, 0], [.54, .06], [.54, .82], [.46, .94], [.42, .96], [.42, 1.06]].map(p => new THREE.Vector2(...p)), jg = new THREE.Mesh(new THREE.LatheGeometry(jp, 32), MAT.glass); jar.add(jg); jar.add(new Build().tor(.42, .035, '#eef6fa', 0, 1.06, 0, Math.PI / 2, 0, 0, 28).mesh(MAT.gloss));
    jarHoney = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 1, 30), MAT.honey); jar.add(jarHoney); label = new THREE.Mesh(new THREE.CylinderGeometry(.552, .552, .42, 24, 1, true, -.62, 1.24), new THREE.MeshStandardMaterial({ roughness: .8 })); label.position.y = .44; jar.add(label);
    const jb = new Build().cyl(.2, .2, .36, 14, '#ffb01f', 0, .18, 0).cyl(.18, .18, .07, 14, '#d9286b', 0, .4, 0).cyl(.203, .203, .16, 14, '#fff6e2', 0, .18, 0); jars = new THREE.InstancedMesh(jb.done(), MAT.gloss, 24); jars.castShadow = true; jars.count = 0; scene.add(jars);
    rackM = new THREE.InstancedMesh(miniFrame(1).done(), MAT.std, 14); rackM.castShadow = true; scene.add(rackM);

    drone = new THREE.Group(); const dn = new Build().rbox(.6, .22, .42, .09, '#33283f', 0, 0, 0).rbox(.3, .1, .44, .04, '#ffb81f', 0, .1, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) { dn.box(.5, .05, .07, '#5b5566', x * .36, .05, z * .26, 0, -x * z * .6, 0); dn.cyl(.05, .05, .1, 8, '#33283f', x * .56, .1, z * .4); } dn.merge(jb, 0, -.62, 0, 0, 1); drone.add(dn.mesh(MAT.gloss)); drone.rot = [];
    for (const x of [-1, 1]) for (const z of [-1, 1]) { const r = new Build().box(.52, .015, .07, '#dfe6f2').mesh(MAT.std, false); r.position.set(x * .56, .16, z * .4); drone.add(r); drone.rot.push(r); } drone.visible = false; scene.add(drone);
    setPlace(0);
  }
  function miniFrame(capped) { const b = new Build(); b.rbox(1.0, .08, .1, .02, '#dda565', 0, .33, 0).box(.05, .6, .08, '#c98d4e', -.4, 0, 0).box(.05, .6, .08, '#c98d4e', .4, 0, 0).box(.84, .05, .08, '#c98d4e', 0, -.3, 0).box(.76, .56, .05, capped ? '#ffe9ae' : '#ffab1a', 0, 0, 0); return b; }

  let roomKey = '';
  function setPlace(p) {
    const s = SIM.S.season, PLN = DATA.planets[p], hb = DATA.biomes[PLN.home].g, C = { sky: [PLN.sky[0], PLN.sky[1], PLN.sky[1]], hill: shade((hb[s] || hb[0])[0], -.14), g: hb[s] || hb[0], space: PLN.space && p !== 2 }, k = p + '-' + s; if (k === roomKey) return; roomKey = k; honeyTone(p);
    if (room) { scene.remove(room); room.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    room = new THREE.Group(); const sp = !!PLN.space, wallC = PLN.wall, b = new Build(), gl = new Build(), top = sp ? '#dcd8e6' : '#b9774a';
    scene.background = new THREE.Color(shade(wallC, -.25));
    b.box(26, 14, .3, wallC, 0, 4, -3.2); for (let i = 0; i < 27; i++) b.box(sp ? .03 : .05, 14, .04, shade(wallC, -.16), -13 + i * 1.0, 4, -3.03); if (!sp) b.box(26, .16, .2, shade(wallC, .25), 0, 1.7, -3);
    b.rbox(22, .3, 7, .06, top, 0, -.16, .4); for (let i = 0; i < 6; i++) b.box(22, .01, .03, shade(top, -.25), 0, -.005, -2.2 + i * 1.05); b.box(22, 3, .2, shade(top, -.35), 0, -1.8, 3.6);
    b.rbox(22, .16, .2, .04, '#77707f', 0, 5.55, 0); b.rbox(22, .1, .34, .03, '#5b5566', 0, 5.66, 0);
    // window onto the territory outside
    const wt = tex(256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); C.sky.forEach((k, i) => g.addColorStop(i / 2 * .8, k)); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = C.hill; c.beginPath(); c.arc(60, 270, 120, 0, 7); c.fill(); c.fillStyle = C.g[0]; c.beginPath(); c.arc(200, 300, 130, 0, 7); c.fill(); if (C.space) { c.fillStyle = '#fff'; const r = rng(3); for (let i = 0; i < 40; i++) c.fillRect(r() * w, r() * 140, 2, 2); } });
    const wx = narrow ? 1.5 : 2.6, wy = narrow ? 5.1 : 3.75, win = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.9), new THREE.MeshBasicMaterial({ map: wt })); win.position.set(wx, wy, -2.98); room.add(win); for (const [w, h, x, y] of [[2.6, .16, 0, 1.0], [2.8, .2, 0, -1.02], [.16, 2.1, -1.2, 0], [.16, 2.1, 1.2, 0], [.09, 1.9, 0, 0], [2.3, .09, 0, 0]]) b.rbox(w, h, .2, .03, sp ? '#dcd8e6' : '#fff3dc', wx + x, wy + y, -2.92);
    const sx = narrow ? -1.8 : -3.6; b.rbox(3.0, .12, .7, .03, shade(top, .1), sx, narrow ? 2.05 : 3.1, -2.65); const cols = ['#ffb300', '#f08a0c', '#f7d070', '#ff9ad8', '#5fe0c8']; for (let i = 0; i < 6; i++) { const y = narrow ? 2.11 : 3.16; gl.cyl(.19, .19, .42, 14, cols[(i + p) % 5], sx - 1.2 + i * .48, y + .21, -2.6); b.cyl(.17, .17, .1, 14, i % 2 ? '#fff3dc' : '#d9286b', sx - 1.2 + i * .48, y + .47, -2.6); }
    room.add(b.mesh(MAT.std, false), gl.mesh(MAT.gloss)); scene.add(room);
    label.material.map = tex(420, 160, (c, w, h) => { c.fillStyle = '#fff6e2'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9286b'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14); c.fillStyle = '#2a1533'; c.textAlign = 'center'; c.font = '800 54px ' + FONT; c.fillText('HUMDINGER', w / 2, 76, w - 40); c.font = '600 32px ' + FONT; c.fillText(DATA.biomes[PLN.home].honey, w / 2, 122, w - 40); }); label.material.needsUpdate = true;
  }

  function layout(aspect) {
    const n = aspect < 1.12; if (n !== narrow) { narrow = n; roomKey = ''; }
    FP.set(n ? 0 : -1.62, n ? 3.72 : 2.35, 0); DP.set(n ? -1.25 : 2.3, 0, n ? .75 : 0); JP.set(n ? 1.15 : 3.7, 0, n ? 1.7 : 1.5); if (n) JP.set(-1.25, 0, 2.05); else JP.set(2.3, 0, 1.38);
    drum.position.copy(DP); jar.position.copy(JP); drum.scale.setScalar(n ? .92 : 1); jar.scale.setScalar(.78);
asp = aspect; cam.aspect = aspect; cam.updateProjectionMatrix(); look(1); setPlace(cur ? cur.p : SIM.S.cur);
  }

  /* the camera leans in on the job at hand: the frame, then the drum, then the jar */
  const has = k => k === 'frame' ? !!(cur && !cur.auto) || SIM.S.rack.n > 0 : k === 'drum' ? SIM.S.combs.n >= 1 : k === 'jar' ? SIM.S.tank.n >= 1 : true;
  function nextJob() { const R = SIM.S.rb; if (R.scrape && R.spin) return 'all'; return cur && !cur.auto || SIM.S.rack.n > 0 && !R.scrape ? 'frame' : has('drum') && !R.spin ? 'drum' : has('jar') && !R.sell ? 'jar' : 'all'; }
  function look(k) {
    const n = narrow, [x, y, w, h] = { all: n ? [0, 2.42, 5.5, 6.9] : [.3, 1.93, 9.2, 5], frame: n ? [0, 3.35, 4.75, 4.6] : [FP.x + .2, 2.2, 6.2, 3.95], drum: n ? [DP.x + .1, 1.25, 3.5, 4.2] : [DP.x + .1, 1.35, 5, 3.9], jar: n ? [JP.x + .15, .85, 2.7, 3.4] : [JP.x + .5, .8, 4.2, 2.9] }[foc], t = Math.tan(17 * Math.PI / 180), d = Math.max(h / 2 / t, w / 2 / t / asp);
    cp.lerp(V3(x, y + (n ? 1.28 : 1.17) * (foc === 'all' ? 1 : .7), d + .4 + (foc === 'jar' ? 1.2 : foc === 'drum' ? .6 : 0)), k); cl.lerp(V3(x, y, foc === 'jar' ? 1 : 0), k); cam.position.copy(cp); cam.lookAt(cl); cam.updateMatrixWorld();
  }

  /* ---- a fresh frame ---- */
  function newFrame(p, isAuto) {
    cur = { p, auto: isAuto }; setPlace(p); const T = DATA.planets[p], r = Math.random;
    if (!waxTex[p]) waxTex[p] = tex(MW, MH, (c, w, h) => { c.fillStyle = T.wax; c.fillRect(0, 0, w, h); const rr = rng(p + 2); for (const k of cells) { const x = (k.x / W + .5) * w, y = (.5 - k.y / H) * h, R = A / W * w, g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, shade(T.wax, .3 * rr())); g.addColorStop(.7, T.wax); g.addColorStop(1, shade(T.tone[0], .25)); c.globalAlpha = .55 + rr() * .4; c.fillStyle = g; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + Math.sin(i * TAU / 6) * R, y + Math.cos(i * TAU / 6) * R); c.fill(); } c.globalAlpha = 1; });
    wax.material.map = waxTex[p]; wax.material.needsUpdate = true;
    mctx.globalCompositeOperation = 'source-over'; mctx.fillStyle = '#a4a4a4'; mctx.fillRect(0, 0, MW, MH);
    for (const k of cells) { const x = (k.x / W + .5) * MW, y = (.5 - k.y / H) * MH, R = A / W * MW, g = mctx.createRadialGradient(x, y, 0, x, y, R), v = 215 + r() * 38 | 0; g.addColorStop(0, `rgb(${v},${v},${v})`); g.addColorStop(.6, `rgb(${v - 14},${v - 14},${v - 14})`); g.addColorStop(1, '#9a9a9a'); mctx.fillStyle = g; mctx.beginPath(); mctx.arc(x, y, R * .96, 0, 7); mctx.fill(); }
    mctx.strokeStyle = 'rgba(255,255,255,.22)'; mctx.lineWidth = 2; for (let i = 0; i < 40; i++) { let x = r() * MW, y = r() * MH; mctx.beginPath(); mctx.moveTo(x, y); for (let j = 0; j < 4; j++) mctx.lineTo(x += (r() - .5) * 50, y += (r() - .5) * 40); mctx.stroke(); }
    mtex.needsUpdate = true; left = cells.length; found = 0; strokes = 0; best = 0; auto.u = 0; keyU = 0; runs = [];
    while (finds.children.length) finds.remove(finds.children[0]);
    cells.forEach((k, i) => { k.on = false; k.pop = 0; k.find = null; O.position.set(k.x, k.y, .02); O.rotation.set(0, 0, 0); O.scale.setScalar(.8); O.updateMatrix(); honey.setMatrixAt(i, O.matrix); }); honey.instanceMatrix.needsUpdate = true;
    if (!isAuto) { // things hidden under the wax
      const pick = () => cells[r() * cells.length | 0], put = (type, g) => { const k = pick(); if (k.find) return; k.find = type; g.position.set(k.x, k.y, .045); finds.add(g); k.g = g; };
      const ball = (c, s) => { const m = new THREE.Mesh(new THREE.SphereGeometry(A * s, 14, 10), new THREE.MeshPhysicalMaterial({ color: c, roughness: .15, clearcoat: 1, envMap: MAT.env, emissive: c, emissiveIntensity: .18 })); m.scale.z = .6; return m; };
      if (r() < .42 || SIM.S.st.hand === 2) put('jelly', ball('#ffffff', 1.05)); if (r() < .7) for (let i = 0; i < 1 + r() * 3; i++) put('pollen', ball(['#ff7a1a', '#c94fd8', '#5cc04a'][r() * 3 | 0], .95));
      if (!SIM.S.badges.s_ring && (r() < .03 || SIM.S.st.hand > 38)) { const m = new THREE.Mesh(new THREE.TorusGeometry(.1, .025, 10, 24), new THREE.MeshStandardMaterial({ color: '#ffd447', metalness: 1, roughness: .12, envMap: MAT.env, envMapIntensity: 2 })); put('ring', m); }
    }
    state = 'enter'; st = 0;
  }

  /* ---- scraping: from a to b (frame coordinates), blade across the direction of travel ---- */
  function scrape(a, b, w, hand) {
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy); if (L < .004) return 0;
    const turn = (dx * dir.x + dy * dir.y) / L; if (turn < -.35) { dropCurl(); dir.set(dx / L, dy / L, 0); }
    dir.x = lerp(dir.x, dx / L, Math.min(1, L * 3.2)); dir.y = lerp(dir.y, dy / L, Math.min(1, L * 3.2)); dir.normalize();
    const nx = -dir.y, ny = dir.x, h = w / 2, X = v => (v / W + .5) * MW, Y = v => (.5 - v / H) * MH, j = () => (Math.random() - .5) * .035, ax = a.x - dir.x * .03, ay = a.y - dir.y * .03;
    mctx.fillStyle = '#000'; mctx.beginPath(); const p = [[ax + nx * (h + j()), ay + ny * (h + j())], [b.x + nx * (h + j()), b.y + ny * (h + j())], [b.x - nx * (h + j()), b.y - ny * (h + j())], [ax - nx * (h + j()), ay - ny * (h + j())]]; p.forEach(([x, y]) => mctx.lineTo(X(x), Y(y))); mctx.fill(); mtex.needsUpdate = true;
    let n = 0;
    for (let i = 0; i < cells.length; i++) { const k = cells[i]; if (k.on) continue; const rx = k.x - a.x, ry = k.y - a.y, t = rx * dx / L + ry * dy / L, s = Math.abs(rx * dy / L - ry * dx / L); if (t > -A * .5 && t < L + A * .2 && s < h * 1.02) { uncap(k, i, hand); n++; } }
    // the curl feeds on wax, not on bare comb
    if (n) curlDist += L * .5 + n * .02; const r = Math.min(.34, .055 + Math.sqrt(curlDist) * .105); if (curlDist > .02) { curl.visible = true; curlR = r; curl.userData.spin = (curl.userData.spin || 0) + L / r; curl.userData.w = w; if (r >= .335) dropCurl(); }
    return L;
  }
  function uncap(k, i, hand) {
    k.on = true; k.pop = .001; left--; combo = comboT > 0 ? combo + 1 : 1; comboT = .7; if (hand) { best = Math.max(best, combo); if (api.onCombo) api.onCombo(combo); }
    if (hand) SND.cell(combo); else if (Math.random() < .12) SND.cell(i % 40);
    const wp = F.localToWorld(V3(k.x, k.y, .16));
    if (Math.random() < .55) crumbs.add({ p: wp.clone(), v: V3(dir.x * 1.4 + (Math.random() - .5) * 1.6, 1 + Math.random() * 1.8, 1 + Math.random() * 1.6), s: .5 + Math.random() * 1.1, floor: .03, life: 2.6 });
    if (Math.random() < .16) runs.push({ x: k.x, y: k.y, v: 0, s: .7 + Math.random() * .7, max: .25 + Math.random() * .7, w: Math.random() * 6 });
    if (k.find) { if (hand) { found++; if (k.find === 'jelly') { SIM.jelly(Math.ceil(SIM.M.jelly)); SND.jelly(); } else if (k.find === 'ring') SIM.badge('s_ring'); if (api.onFind) api.onFind(k.find, wp); } k.g.userData.pop = 1; }
  }
  function dropCurl() {
    if (curl.visible && curlR > .07) {
      const m = new THREE.Mesh(curl.geometry, curl.material); m.castShadow = true; F.updateMatrixWorld(); m.position.copy(F.localToWorld(curl.position.clone())); m.quaternion.copy(F.quaternion).multiply(curl.quaternion); m.scale.copy(curl.scale); scene.add(m);
      loose.push({ m, v: V3(dir.x * 1.4, 1.2 + dir.y, 2.0 + Math.random()), w: V3(3 + Math.random() * 4, (Math.random() - .5) * 2, (Math.random() - .5) * 2), r: curlR, t: 0 }); if (loose.length > 18) loose[0].t = 99;
      SND.plop();
    }
    curl.visible = false; curlDist = 0; curlR = 0;
  }
  function setBlade() {
    const t = SIM.S.up.blade; if (t === bladeTier) return; bladeTier = t; if (blade) F.remove(blade); blade = new THREE.Group(); const b = new Build(), gl = new Build();
    const steel = ['#d9dde6', '#e4e7ee', '#f0c9a8', '#cfd6e6', '#ff9a4a', '#dffcff'][t], hc = ['#8a5a3c', '#d9286b', '#33283f', '#2aa5a0', '#33283f', '#f4f4f8'][t];
    b.box(1, .5, .025, steel, 0, .27, 0); b.box(1, .05, .012, '#ffffff', 0, .03, 0); b.box(1.0, .1, .07, shade(steel, -.3), 0, .53, 0); blade.plate = b.mesh(MAT.metal); if (t >= 4 || t === 2) { gl.box(1, .05, .034, t === 5 ? '#7ff7ff' : t === 4 ? '#ff5a1a' : '#ffb37a', 0, .025, 0); blade.edge = gl.mesh(MAT.glow, false); blade.plate.add(blade.edge); }
    const h = new Build(); h.cyl(.06, .05, .2, 10, '#77707f', 0, .62, 0).cyl(.085, .075, .75, 14, hc, 0, 1.06, 0).sph(.09, hc, 0, 1.44, 0).tor(.085, .018, '#ffc42e', 0, .74, 0); const hm = h.mesh(MAT.gloss); blade.handle = hm; blade.add(blade.plate, hm); F.add(blade);
  }

  /* ---- input: x,y in -1..1 ---- */
  const plane = new THREE.Plane(), hit = V3();
  function toFrame(x, y) { F.updateMatrixWorld(); const n = V3(0, 0, 1).applyQuaternion(F.quaternion); plane.setFromNormalAndCoplanarPoint(n, F.localToWorld(V3(0, 0, .1))); ray.setFromCamera({ x, y }, cam); if (!ray.ray.intersectPlane(plane, hit)) return null; return F.worldToLocal(hit.clone()).setZ(0); }
  const scr = v => { const p = v.clone().project(cam); return { x: p.x * cam.aspect, y: p.y }; };
  const near = (x, y, v, r) => { const p = scr(v), e = scr(v.clone().add(V3(r, 0, 0))); return Math.hypot(x * cam.aspect - p.x, y - p.y) < Math.abs(e.x - p.x); };
  const drumTop = () => DP.clone().add(V3(0, 1.75 * drum.scale.y, 0));
  function down(x, y) {
    idle = 0;
    if ((near(x, y, JP.clone().add(V3(0, .4, 0)), .5) || foc === 'jar') && SIM.S.tank.n >= 1) { if (api.onSell) api.onSell(); return 'jar'; }
    if (near(x, y, drumTop(), 1.25) || foc === 'drum') { const c = scr(drumTop()); wheel = { a: Math.atan2(y - c.y, x * cam.aspect - c.x), t: 0, moved: 0 }; if (SIM.S.combs.n < 1 && api.onNeed) api.onNeed('combs'); return 'drum'; }
    const p = toFrame(x, y); if (!p || Math.abs(p.x) > W / 2 + .9 || Math.abs(p.y) > H / 2 + .8) return null;
    if ((!cur || cur.auto) && !take()) { if (api.onNeed) api.onNeed('frames'); return null; }
    press = p; last = p.clone(); if (state === 'scrape') strokes++; return 'frame';
  }
  function take() { // hands on: your frame, or the one the robot was working on
    const p = SIM.takeFrame(); if (p < 0) return false;
    if (cur && cur.auto && state === 'scrape' && left > cells.length * .4) { cur.auto = false; cur.p = p; strokes = 0; best = 0; return true; } newFrame(p, false); return true;
  }
  function move(x, y, isDown) {
    if (isDown) idle = 0;
    if (wheel) { const c = scr(drumTop()), a = Math.atan2(y - c.y, x * cam.aspect - c.x); let d = a - wheel.a; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; wheel.a = a; wheel.moved += Math.abs(d); omega += clamp(d, -.9, .9) * 2.6; omega = clamp(omega, -34, 34); return; }
    const p = toFrame(x, y); if (!p) return; hover.copy(p);
    if (press && state === 'scrape' && cur && !cur.auto) { let L = 0; const n = Math.ceil(last.distanceTo(p) / .12); for (let i = 1; i <= n; i++) { const m = last.clone().lerp(p, 1 / (n - i + 1)); L += scrape(last, m, SIM.M.blade * H, true); last = m; } speed = Math.max(speed, L * 9); }
    else if (press) last = p.clone();
  }
  function up() { press = null; wheel = null; dropCurl(); }

  /* ---- robot path: serpentine strokes from top to bottom ---- */
  function path(u, w) { const n = Math.ceil(H / (w * .86)), k = Math.min(n - 1, Math.floor(u * n)), f = clamp((u * n - k) * 1.12), y = H / 2 - w * .43 - k * (H - w * .86) / Math.max(1, n - 1), s = k % 2 ? -1 : 1; return V3(s * lerp(-W / 2 - .12, W / 2 + .12, ease(f)), y, 0); }

  function update(dt, t) {
    const S = SIM.S, M = SIM.M; idle += dt; st += dt; speed *= Math.exp(-dt * 9); if (comboT > 0 && (comboT -= dt) <= 0) { combo = 0; if (api.onCombo) api.onCombo(0); }
    setBlade(); if (held && !has(held)) held = null; { const nx = held || nextJob(); if (nx !== wantF) { wantF = nx; wantT = 0; } else if (nx !== foc && (wantT += dt) > (foc === 'all' ? .05 : .45) && !press && !wheel) foc = nx; } look(REDUCED ? 1 : 1 - Math.exp(-dt * 4.2));
    const rate = SIM.robotRate('scrape'), busy = SIM.rackCount() > 0 || (api.autoT || 0) > 0; if (api.autoT > 0) api.autoT -= dt;
    if (!cur && state === 'empty') { if (!S.rb.scrape || idle < 3 && !S.rb.scrape) { const p = SIM.takeFrame(); if (p >= 0) newFrame(p, false); } else if (busy) newFrame(bestPlace(), true); }
    // frame comes and goes along the rail
    const off = narrow ? 5 : 7; let fx = FP.x, fy = FP.y, fs = 1, fz = FP.z, ry = 0;
    if (state === 'enter') { const k = clamp(st / .34); fx -= off * (1 - k) ** 3; ry = (1 - k) * .3; if (k >= 1) { state = 'scrape'; st = 0; } }
    if (state === 'scrape' && left <= cells.length * .09) { state = 'finish'; st = 0; }
    if (state === 'finish') { const rest = cells.findIndex(c => !c.on); if (rest >= 0 && st > .035) { st = 0; const k = cells[rest]; uncap(k, rest, !cur.auto); mctx.fillStyle = '#000'; mctx.beginPath(); mctx.arc((k.x / W + .5) * MW, (.5 - k.y / H) * MH, A / W * MW * 1.5, 0, 7); mctx.fill(); mtex.needsUpdate = true; } if (rest < 0 && st > .16) { mctx.fillStyle = '#000'; mctx.fillRect(0, 0, MW, MH); mtex.needsUpdate = true; dropCurl(); press = null; state = 'shine'; st = 0; if (!cur.auto) { const bonus = SIM.handScraped(cur.p, best, cells.length, strokes, found); SND.done(); if (api.onDone) api.onDone(bonus, best, cur.p); } } }
    if (state === 'shine') { const k = st / (cur.auto ? .15 : .4); light.intensity = 1.9 + Math.sin(clamp(k) * Math.PI) * 2.2; ry = Math.sin(clamp(k) * Math.PI) * .16; if (k >= 1) { light.intensity = 1.9; state = 'toDrum'; st = 0; } }
    if (state === 'toDrum') { const k = ease(clamp(st / .42)); fx = lerp(FP.x, DP.x, k); fy = lerp(FP.y, 2.4, k) + Math.sin(k * Math.PI) * 1.0; fz = lerp(0, DP.z, k); fs = lerp(1, .2, k); if (k >= 1) { for (let i = 0; i < 6; i++) drops.add({ p: DP.clone().add(V3((Math.random() - .5), 2.4, (Math.random() - .5))), v: V3((Math.random() - .5) * 2, 2, (Math.random() - .5) * 2), s: 1, drip: 1, floor: 0, splat: 1, life: 1.5 }); cur = null; state = 'empty'; st = 0; SND.plop(); } }
    F.position.set(fx, fy + (state === 'empty' ? 20 : 0), fz); F.scale.setScalar(fs); F.rotation.set(-.12 + Math.sin(t * .9) * .004, ry, press ? clamp(-speed * .004 * dir.x, -.012, .012) : 0);

    // who holds the blade
    const w = (cur && cur.auto ? Math.max(M.blade, .36) : M.blade) * H; let bp = null, touching = false;
    if (key && cur && !cur.auto && state === 'scrape') { const a = path(keyU, w); keyU = Math.min(1, keyU + dt * M.blade * .9); const b = path(keyU, w); scrape(a, b, w, true); speed = .6; bp = b; touching = true; if (keyU >= 1) keyU = 0; }
    else if (key && S.combs.n >= 1) omega = damp(omega, 13, 4, dt);
    if (cur && cur.auto && state === 'scrape') { const du = Math.min(rate, .5) * dt * 1.25, a = path(auto.u, w); auto.u += du; const b = path(auto.u, w); if (Math.sign(b.x - a.x) !== Math.sign(dir.x) && Math.abs(b.y - a.y) > .05) dropCurl(); if (Math.abs(b.y - a.y) < .05) scrape(a, b, w, false); speed = Math.max(speed, .25); bp = b; touching = true; if (auto.u >= 1) cells.forEach((k, i) => { if (!k.on) uncap(k, i, false); }); }
    if (!bp) { bp = press ? (last || hover) : hover; touching = !!press && state === 'scrape'; }
    const bx = clamp(bp.x, -W / 2 - .7, W / 2 + .7), by = clamp(bp.y, -H / 2 - .6, H / 2 + .5), bz = touching ? .10 : .42;
    blade.visible = state === 'scrape' || state === 'finish' || state === 'enter'; blade.position.set(damp(blade.position.x, bx, touching ? 60 : 14, dt), damp(blade.position.y, by, touching ? 60 : 14, dt), damp(blade.position.z, bz, 18, dt));
    const X = V3(dir.y, -dir.x, 0), Yv = dir.clone(), Z = V3(0, 0, 1), mb = new THREE.Matrix4().makeBasis(X, Yv, Z); q.setFromRotationMatrix(mb); const tilt = new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), Math.PI - .85); q.multiply(tilt); blade.quaternion.slerp(q, 1 - Math.exp(-22 * dt)); blade.plate.scale.x = w; blade.handle.visible = !(cur && cur.auto);
    if (curl.visible) { curl.geometry = curlGeos[Math.min(3, Math.floor(curlR / .085))]; curl.scale.set(curl.userData.w * .97, curlR, curlR); curl.position.set(blade.position.x + dir.x * curlR * .8, blade.position.y + dir.y * curlR * .8, .13 + curlR * .95); curl.quaternion.setFromRotationMatrix(mb).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), -curl.userData.spin)); }
    SND.scrape(touching ? speed : 0);

    // fallen curls
    loose = loose.filter(c => { c.t += dt; c.v.y -= 11 * dt; c.m.position.addScaledVector(c.v, dt); c.m.rotateX(c.w.x * dt); c.m.rotateY(c.w.y * dt); const fl = c.r * .9; if (c.m.position.y < fl) { c.m.position.y = fl; c.v.y = c.v.y < -1.2 ? -c.v.y * .28 : 0; c.v.x *= .55; c.v.z *= .5; c.w.multiplyScalar(.45); const ax = V3(1, 0, 0).applyQuaternion(c.m.quaternion), fx = V3(ax.x || .1, 0, ax.z).normalize(); c.m.quaternion.premultiply(new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(ax, fx), 1 - Math.exp(-14 * dt))); } if (c.m.position.z > 2.3) { c.m.position.z = 2.3; c.v.z = 0; } if (c.t > 14) { c.m.scale.multiplyScalar(Math.exp(-dt * 7)); if (c.t > 15 && c.t < 90 || c.m.scale.y < .02) { scene.remove(c.m); return false; } } return true; });
    // cells pop up, honey runs down
    let dirty = false; cells.forEach((k, i) => { if (k.pop > 0 && k.pop < 1) { k.pop = Math.min(1, k.pop + dt * 3.4); const e = 1 + Math.sin(k.pop * Math.PI) * .42 * (1 - k.pop * .4), z = lerp(.02, .055, k.pop); O.position.set(k.x, k.y, z); O.rotation.set(0, 0, 0); O.scale.set(lerp(.8, 1, k.pop) * (1 + (e - 1) * .3), lerp(.8, 1, k.pop) * (1 + (e - 1) * .3), e); O.updateMatrix(); honey.setMatrixAt(i, O.matrix); dirty = true; } }); if (dirty) honey.instanceMatrix.needsUpdate = true;
    for (const f of finds.children) if (f.userData.pop > 0) { f.userData.pop -= dt * 1.6; f.scale.setScalar(1 + Math.max(0, Math.sin(f.userData.pop * Math.PI)) * .7); f.scale.z = f.geometry.type === 'TorusGeometry' ? 1 : .6 * f.scale.x; }
    let n = 0; runs = runs.filter(r => { r.v = Math.min(r.max, r.v + dt * .35); r.y -= r.v * dt; r.x += Math.sin(r.y * 9 + r.w) * .04 * dt; if (r.y < -H / 2 - .16) { drops.add({ p: F.localToWorld(V3(r.x, r.y, .16)), v: V3(0, -.2, 0), g: 7, s: r.s, drip: 1, floor: .012, splat: 1, life: 3.4 }); return false; } if (n < 60) { O.position.set(r.x, r.y, .12); O.rotation.set(0, 0, 0); O.scale.set(r.s, r.s * (1.2 + r.v * 2), r.s * .8); O.updateMatrix(); runM.setMatrixAt(n++, O.matrix); } return true; }); runM.count = state === 'empty' ? 0 : n; runM.instanceMatrix.needsUpdate = true;

    // the drum
    const hasC = S.combs.n >= 1, mr = SIM.robotRate('spin'), want = mr && hasC ? 6 + Math.min(16, mr * 6) : 0; if (wheel) { wheel.t += dt; if (wheel.t > .12 && wheel.moved < .25) omega = damp(omega, 13, 2.2, dt); } if (want) omega = damp(omega, want, 1.6, dt); else if (!wheel && !key) omega *= Math.exp(-dt * 1.1);
    if (!hasC && !wheel) omega *= Math.exp(-dt * 1.5); spinA += omega * dt; basket.rotation.y = spinA; crankG.rotation.y = spinA; motor.visible = !!S.rb.spin; crankG.visible = !S.rb.spin;
    if (hasC && Math.abs(omega) > .4) { if (!want || wheel) SIM.crank(Math.abs(omega) * dt / TAU); if (Math.random() < Math.abs(omega) * dt * 1.6) { const a = Math.random() * TAU; drops.add({ p: drum.localToWorld(V3(Math.cos(a) * .7, 1.3 + Math.random() * .6, Math.sin(a) * .7)), v: V3(Math.cos(a) * 1.2, .4, Math.sin(a) * 1.2), g: 3, s: .7, drip: 1, life: .32 }); } }
    if (Math.abs(omega) > 23 && wheel) { fast += dt; if (fast > 1.6) SIM.badge('s_fast'); } else fast = Math.max(0, fast - dt); SND.whirl(hasC ? Math.abs(omega) : Math.abs(omega) * .4);
    basket.fr.forEach((m, i) => m.visible = i < S.combs.n); drum.rotation.z = Math.sin(t * 40) * Math.min(.012, Math.abs(omega) * .0005);
    const wantL = hasC ? (S.rb.spin ? .45 : clamp(SIM.crankAt) * .6) : 0; lvl = damp(lvl, wantL + (flow > .05 ? .1 : 0), 4, dt); level.scale.y = .02 + lvl * .8; level.position.y = 1.0 + level.scale.y / 2; level.visible = lvl > .01;
    flow *= Math.exp(-dt * 1.5); if (S.rb.spin && hasC) flow = Math.max(flow, .5); stream.visible = flow > .05; const y0 = .68 * drum.scale.y, y1 = .1 + jlvl * .6, sw = .035 + Math.min(1, flow) * .045; stream.scale.set(sw * (1 + Math.sin(t * 9) * .12), y0 - y1, sw * (1 + Math.cos(t * 9) * .12)); stream.position.set(JP.x + Math.sin(t * 7) * .008, (y0 + y1) / 2, JP.z - (JP.z - DP.z - 1.22 * drum.scale.z));
    const jl = S.tank.n >= 1 ? 1 - Math.exp(-S.tank.n / 7) : 0; jlvl = damp(jlvl, jl, 5, dt); jarHoney.scale.y = Math.max(.001, jlvl * .88); jarHoney.position.y = .04 + jlvl * .44; jarHoney.visible = jlvl > .01; if (sellPop > 0) sellPop -= dt * 2.4; const sp = 1 + Math.max(0, Math.sin(sellPop * Math.PI)) * .16; jar.scale.set(.78 * (2 - sp), .78 * sp, .78 * (2 - sp));
    jars.count = Math.min(24, Math.floor(S.tank.n / 4)); for (let i = 0; i < jars.count; i++) { const c = i % 6, r = Math.floor(i / 6); O.position.set(narrow ? .55 + (c % 4) * .46 : 3.55 + (c % 3) * .46, narrow ? 0 : 0, narrow ? 2.5 - Math.floor(i / 4) * .45 : 1.9 - (Math.floor(i / 3)) * .45); O.rotation.set(0, i, 0); O.scale.setScalar(1); O.updateMatrix(); jars.setMatrixAt(i, O.matrix); } jars.instanceMatrix.needsUpdate = true;
    const rn = Math.min(14, SIM.rackCount()); rackM.count = rn; for (let i = 0; i < rn; i++) { O.position.set(narrow ? -2.1 + i * .3 : -4.6 + i * .3, narrow ? 5.75 : 4.55, -1.6); O.rotation.set(0, 1.25, 0); O.scale.setScalar(.8); O.updateMatrix(); rackM.setMatrixAt(i, O.matrix); } rackM.instanceMatrix.needsUpdate = true;

    // robot arms ride the ceiling rail
    const L = S.rb.scrape, na = L ? L >= 5 ? 2 : 1 : 0; while (arms.length < na) arms.push(hangArm());
    arms.forEach((a, i) => { const work = cur && cur.auto && state === 'scrape', s = i ? 1 : -1, by = narrow ? 5.5 : 5.35, bx0 = FP.x + s * 1.45, wx = clamp(blade.position.x, -W / 2 - .3, W / 2 + .3), bx = work && na < 2 ? lerp(FP.x, FP.x + wx, .55) : bx0; a.x = damp(a.x === undefined ? bx : a.x, bx, 5, dt); let tg; if (work && i === 0) tg = F.localToWorld(blade.position.clone().addScaledVector(dir, -.35).setZ(.34)); else if (work) tg = F.localToWorld(V3(clamp(blade.position.x + 1.6, -1.6, 2.1), blade.position.y + .2 + Math.sin(t * 6) * .08, .55)); else tg = V3(FP.x + s * (narrow ? 1.7 : 2.0), FP.y + 1.0 + Math.sin(t * 1.4 + i) * .06, 1.3); a.pos.lerp(tg, 1 - Math.exp(-(work ? 60 : 6) * dt)); a.pose(V3(a.x, by, 1.75), a.pos); });
    if (S.rb.sell) { droneT += dt * clamp(SIM.robotRate('sell') * .6, .16, .55) * (S.tank.n >= 1 || droneT < .98 ? 1 : 0); if (droneT >= 1 && S.tank.n >= 1) droneT = 0; drone.visible = droneT < 1; const k = ease(clamp(droneT)); drone.position.set(lerp(JP.x + (narrow ? 1.2 : 1.1), narrow ? 3.6 : 6.4, k), 1.1 + Math.sin(k * 2.2) * 2.6, lerp(1.7, -.6, k)); drone.rotation.z = -.22 * Math.sin(k * Math.PI); drone.rot.forEach((r, i) => r.rotation.y += dt * 40 * (i % 2 ? 1 : -1)); } else drone.visible = false;
    crumbs.tick(dt); drops.tick(dt); coins.tick(dt);
  }
  /* the same industrial arm as outside, bolted upside down to the ceiling rail */
  function hangArm() {
    const q = 1.75, th = 1.02, P = MODELS.armParts('#ff7a1a', q), g = new THREE.Group(), o = { g, pos: V3(0, 3, 1) }; g.rotation.x = Math.PI; g.scale.setScalar(th); scene.add(g); const m = k => { const x = new THREE.Mesh(P[k].done ? P[k].done() : P[k], MAT.gloss); x.castShadow = true; return x; }, base = m('base'), tur = new THREE.Group(), lo = m('lower'), fo = m('fore'), wr = m('wrist'), tl = MODELS.TOOLS.vac(); tur.add(m('turret'), lo, fo); wr.add(new THREE.Mesh(tl.done ? tl.done() : tl, MAT.gloss)); g.add(base, tur, wr);
    o.pose = (b, tgt) => { g.position.copy(b); const v = V3((tgt.x - b.x) / th, -(tgt.y - b.y) / th, -(tgt.z + .45 * th - b.z) / th), yaw = Math.atan2(v.x, v.z), r = Math.hypot(v.x, v.z), s = MODELS.solve(Math.max(.05, r - .06), v.y - .74, q, q); tur.rotation.y = yaw; lo.position.set(0, .74, .06); lo.rotation.x = s.lower; fo.position.set(0, .74 + s.ey, .06 + s.ex); fo.rotation.x = s.fore; const R = .06 + s.tx; wr.position.set(Math.sin(yaw) * R, .74 + s.ty, Math.cos(yaw) * R); wr.rotation.x = -Math.PI / 2; };
    return o;
  }
  const bestPlace = () => SIM.S.rack.p || 0;
  SIM.on('auto', () => { api.autoT = 3; }); SIM.on('spun', () => { flow = 1; }); SIM.on('sell', e => { sellPop = 1; if (!scene.visible) return; const n = e.hand ? 16 : 2; for (let i = 0; i < n; i++) coins.add({ p: JP.clone().add(V3((Math.random() - .5) * .5, .9, 0)), v: V3((Math.random() - .5) * 3, 3 + Math.random() * 3.5, Math.random() * 1.6), s: 1, w: 12, floor: .05, life: 1.6 }); });
  Object.assign(api, { init, layout, update, down, move, up, setPlace, setKey(v) { key = v; if (!v) dropCurl(); if (v) { idle = 0; if ((!cur || cur.auto) && S0()) take(); } }, jarPos: () => JP.clone().add(V3(0, 1.2, 0)), framePos: () => FP.clone(), drumPos: drumTop, reset() { held = null; cur = null; state = 'empty'; dropCurl(); } });
  const S0 = () => SIM.rackCount() > 0;
  return api;
})();
