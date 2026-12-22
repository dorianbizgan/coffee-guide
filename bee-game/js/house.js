/* Humdinger: the honey house. Scrape wax off a hanging frame, crank the drum, fill the jar.
   The wax is a real height field: a canvas is painted black where the blade has been, and that canvas
   drives displacement, bumps and cut-outs on the wax sheet. The frame in front is yours alone. The robots have
   their own line behind it, fed from the same rack, and a bionic arm can take over your blade when you let go. */
const HOUSE = (() => {
  const W = 3.98, H = 2.32, A = .1505, DX = A * 1.7321, DY = A * 1.5, MW = 896, MH = 522;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1.4, .1, 80), ray = new THREE.Raycaster();
  let F, cells = [], comb, honey, wax, mask, mctx, mtex, blade, bladeTier = -1, curl, curlR = 0, curlDist = 0, loose = [], curlGeos, crumbs, drops, runs = [], runM, coins, finds;
  let ending = false, helped = false, frameGeo, rods, rail, dropGeo, combMat, lined = null, bay = null, line = null;
  let storeG, storeW, lidW, storeM, tierNow = -1, tapG, tapKey = '', amber, hop, hopT = 9, tankN = 0, fillN = 0, latch = 0, shown = 0, rackIn = 0, rackWas = 0; const CP = V3(), tier = () => SIM.S.hx.cellar; // your containers, and the honey tap that feeds them
  let drum, basket, crankG, motor, level, stream, jar, jarHoney, jars, rackM, arms = [], drone, room, light, narrow = false, FP = V3(-1.6, 2.0, 0), DP = V3(2.35, 0, .1), JP = V3(3.0, 0, 1.45), label;
  let cur = null, state = 'empty', st = 0, press = null, last = null, dir = V3(1, 0, 0), hover = V3(.9, -.6, 0), idle = 9, combo = 0, comboT = 0, heat = 0, hot = null, hotT = 1.2, hotM = null, strokes = 0, left = 0, found = 0, speed = 0, bio = false, omega = 0, spinA = 0, flow = 0, fast = 0, wheel = null, sellPop = 0, droneT = 1, lvl = 0, jlvl = 0, key = false, keyU = 0, best = 0, foc = 'all', asp = 1.4; const cp = V3(0, 3, 14), cl = V3(0, 2, 0);
  const api = { get window() { return !lined; }, setView, scene, cam, get frame() { return F; }, onCombo: null, onDone: null, onFind: null, onNeed: null, get combo() { return combo; }, get mult() { return mult(); }, get heat() { return heat; }, get hot() { return hot; }, get robotBlade() { return line && line.tier; }, get myBlade() { return bladeTier; }, get robotWidth() { return line && line.blade ? line.blade.plate.scale.x : 0; }, get myWidth() { return SIM.M.blade * H; }, get line() { return line; }, get ending() { return ending; }, wet: () => wet(), depth: () => ({ fl, vol, vol0, FILM, NX, NY }), get bionic() { return bio; }, get arms() { return arms; }, apart: (a, b) => apart(a, b), get cur() { return cur; }, get focus() { return foc; }, get fill() { return Math.max(fillN, jlvl > .8 ? 1 : 0); }, get flowing() { return state === 'squeeze' ? 1 - vol / vol0 : 0; }, get state() { return state; }, get progress() { return cur ? 1 - left / cells.length : 0; } };
  /* the honey on the comb: a sheet of thick liquid on a grid. Each spot holds a depth. It creeps down at a speed that grows with
     depth squared, evens out sideways, clings as a thin film, and the squeegee piles up whatever it meets in front of the rubber. */
  const NX = 100, NY = 58, GX = W / NX, GY = H / NY, FILM = .0045, SP = 15; let fl = new Float32Array(NX * NY), fq = new Float32Array(NX * NY), sheet, funnel, slope = [], ropes, spout = new Float32Array(SP), rate = new Float32Array(SP), vol = 0, vol0 = 1, sqTier = -1, pushed = 0, bow = 0, hand0 = null, FY = 2.35;
  const waxTex = {}, q = new THREE.Quaternion(), O = new THREE.Object3D();

  function init() {
    light = new THREE.DirectionalLight('#fff2dc', 1.62); light.position.set(-2.4, 7.4, 10.5); /* high and in front, so shadows stay close behind things */ light.castShadow = true; light.shadow.mapSize.set(1024, 1024); Object.assign(light.shadow.camera, { left: -6, right: 6, top: 7, bottom: -3, far: 24 }); light.shadow.bias = -.0008; light.shadow.normalBias = .03; light.target.position.set(0, 1.6, 0); scene.add(light, light.target);
    scene.add(new THREE.HemisphereLight('#ffeedd', '#8a5a60', .72)); const glint = new THREE.PointLight('#ffffff', 14, 9); glint.position.set(1.6, 4.4, 3.4); scene.add(glint);

    // the frame
    F = new THREE.Group(); scene.add(F);
    const b = new Build(), wd = '#c98d4e', wl = '#dda565'; b.rbox(5.0, .27, .36, .05, wl, 0, H / 2 + .19, 0); b.rbox(.2, H + .3, .32, .04, wd, -W / 2 - .13, 0, 0); b.rbox(.2, H + .3, .32, .04, wd, W / 2 + .13, 0, 0); b.rbox(W + .46, .18, .32, .04, wd, 0, -H / 2 - .12, 0); b.box(W + .1, H + .1, .04, '#a85a10', 0, 0, -.12);
    frameGeo = b.done(); for (const k of [-1, 1]) { b.tor(.1, .028, '#77707f', k * 2.36, H / 2 + .32, 0, 0, Math.PI / 2, 0, 14); }
    F.add(b.mesh()); { const r = new Build(); for (const k of [-1, 1]) r.cyl(.028, .028, 1, 6, '#77707f', k * 2.36, .5, 0); rods = r.mesh(MAT.std, false); rods.position.y = H / 2 + .3; F.add(rods); }
    const cols = 15, rows = 10, wall = new THREE.CylinderGeometry(A * .985, A * .985, .17, 6, 1, true); wall.rotateX(Math.PI / 2); wall.rotateZ(0);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols - (r % 2); c++) cells.push({ x: (c - (cols - 1) / 2 + (r % 2) * .5) * DX, y: (r - (rows - 1) / 2) * DY, on: false, pop: 0 });
    comb = new THREE.InstancedMesh(wall, new THREE.MeshStandardMaterial({ color: '#ffcf6b', roughness: .6, side: THREE.DoubleSide, envMap: MAT.env, envMapIntensity: .5 }), cells.length); comb.receiveShadow = true;
    const drop = new THREE.SphereGeometry(A * .93, 24, 12), dp = drop.attributes.position; // a dome that fills its hexagon
    for (let i = 0; i < dp.count; i++) { const x = dp.getX(i), y = dp.getY(i), a = Math.atan2(x, y), f = Math.cos(Math.PI / 6) / Math.cos(((a % (TAU / 6)) + TAU / 6) % (TAU / 6) - Math.PI / 6), z = dp.getZ(i) / (A * .93), k = Math.hypot(x, y) / (A * .93), r = Math.pow(k, .55) * A * .93 / Math.max(k * A * .93, 1e-6); dp.setXYZ(i, x * r * f, y * r * f, z * A * .42); } drop.computeVertexNormals(); honey = new THREE.InstancedMesh(drop, MAT.honey, cells.length); honey.receiveShadow = true;
    cells.forEach((k, i) => { O.position.set(k.x, k.y, 0); O.rotation.set(0, 0, 0); O.scale.set(1, 1, 1); O.updateMatrix(); comb.setMatrixAt(i, O.matrix); }); F.add(comb, honey); finds = new THREE.Group(); F.add(finds);
    // the honey sheet, and the funnel it runs into
    { const g = new THREE.PlaneGeometry(W, H, NX - 1, NY - 1); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NX * NY * 3), 3)); const m = MAT.honey.clone(); m.vertexColors = true; m.opacity = 1; m.transparent = false; m.roughness = .1; m.emissiveIntensity = .1; m.envMapIntensity = .8; sheet = new THREE.Mesh(g, m); sheet.name = 'honeysheet'; sheet.visible = false; sheet.receiveShadow = true; sheet.frustumCulled = false; F.add(sheet); }
    { funnel = new THREE.Group(); const f = new Build(), a = Math.atan2(.3, 2.1), st = '#dfe3ec'; for (const k of [-1, 1]) { f.rbox(2.14, .05, .74, .02, st, k * 1.13, -.15, 0, 0, 0, k * a); f.rbox(2.14, .2, .05, .02, st, k * 1.13, -.07, -.36, 0, 0, k * a); f.rbox(.05, .24, .74, .02, st, k * 2.19, .06, 0); } f.cyl(.13, .085, .26, 24, st, 0, -.4, 0); f.tor(.13, .022, '#ffffff', 0, -.29, 0, Math.PI / 2); for (const k of [-1, 1]) f.box(.05, 1.1, .05, '#8b8494', k * 1.9, .42, -.34); funnel.add(f.mesh(MAT.metal)); for (const k of [-1, 1]) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, TAU, 0, Math.PI / 2), MAT.honey); h.position.set(k * 1.05, -.12, 0); h.rotation.z = k * a; h.userData.k = 0; funnel.add(h); slope.push(h); } scene.add(funnel); }
    ropes = new THREE.InstancedMesh(new THREE.CylinderGeometry(.8, 1, 1, 14, 1), MAT.honey, SP * 2); ropes.frustumCulled = false; ropes.count = 0; scene.add(ropes);
    // the wax sheet
    mask = document.createElement('canvas'); mask.width = MW; mask.height = MH; mctx = mask.getContext('2d', { willReadFrequently: false }); mtex = new THREE.CanvasTexture(mask); mtex.generateMipmaps = false; mtex.minFilter = THREE.LinearFilter;
    wax = new THREE.Mesh(new THREE.PlaneGeometry(W, H, 168, 98), new THREE.MeshStandardMaterial({ envMap: MAT.env, envMapIntensity: .45, roughness: .62, displacementMap: mtex, displacementScale: .15, displacementBias: .03, bumpMap: mtex, bumpScale: 2.2, alphaMap: mtex, alphaTest: .3, side: THREE.DoubleSide })); wax.receiveShadow = true; F.add(wax);

    curlGeos = [1.3, 2.1, 3.0, 4.0].map(curlGeo); curl = new THREE.Mesh(curlGeos[0], new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .6, envMap: MAT.env, envMapIntensity: .5 })); curl.castShadow = true; curl.visible = false; F.add(curl);
    dropGeo = drop; combMat = comb.material;
    crumbs = new Bits(scene, new THREE.IcosahedronGeometry(.04, 0), new THREE.MeshStandardMaterial({ color: '#ffeab8', roughness: .7 }), 120);
    drops = new Bits(scene, new THREE.SphereGeometry(.055, 10, 8), MAT.honey, 90);
    coins = new Bits(scene, new THREE.CylinderGeometry(.13, .13, .035, 16), new THREE.MeshStandardMaterial({ color: '#ffc42e', metalness: .7, roughness: .25, envMap: MAT.env, envMapIntensity: 1.4 }), 60);
    runM = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 10, 8), MAT.honey, 60); runM.frustumCulled = false; F.add(runM);

    // extractor: glass drum so the honey shows
    drum = new THREE.Group(); scene.add(drum); shell = new THREE.Group(); drum.add(shell); basket = new THREE.Group(); drum.add(basket);
    level = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 40), MAT.amber); drum.add(level);
    const g = new Build(); crankG = new THREE.Group(); g.cyl(.09, .09, .1, 14, '#5b5566').rbox(.95, .08, .15, .03, '#c9ccd8', .42, .04, 0).cyl(.075, .095, .36, 12, '#d9286b', .85, .24, 0).sph(.1, '#d9286b', .85, .43, 0, 1, .6, 1); crankG.add(g.mesh(MAT.gloss)); drum.add(crankG);
    motor = new Build().rbox(.62, .5, .62, .08, '#ffb81f', 0, .42, 0).cyl(.2, .2, .1, 16, '#33283f', 0, .7, 0).box(.4, .06, .64, '#33283f', 0, .35, 0).mesh(MAT.gloss); drum.add(motor);
    stream = new THREE.Mesh(new THREE.CylinderGeometry(1, .72, 1, 12), MAT.honey); scene.add(stream);

    // the jar
    jar = new THREE.Group(); scene.add(jar); const jp = [[0, 0], [.48, 0], [.54, .06], [.54, .82], [.46, .94], [.42, .96], [.42, 1.06]].map(p => new THREE.Vector2(...p)), jg = new THREE.Mesh(new THREE.LatheGeometry(jp, 32), MAT.glass); jar.add(jg); jar.add(new Build().tor(.42, .035, '#eef6fa', 0, 1.06, 0, Math.PI / 2, 0, 0, 28).mesh(MAT.gloss));
    jarHoney = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 1, 30), amber); jar.add(jarHoney); { const b = new Build(); for (const f of [.25, .5, .75, 1]) b.rbox(f % .5 ? .09 : .15, .018, .02, .005, '#2a1533', Math.sin(.66) * .545, .04 + f * .84, Math.cos(.66) * .545, 0, .66, 0); jar.add(b.mesh(MAT.std)); } label = new THREE.Mesh(new THREE.CylinderGeometry(.552, .552, .27, 24, 1, true, -.72, .98), new THREE.MeshStandardMaterial({ roughness: .8 })); label.position.y = .22; jar.add(label);
    const jb = new Build().cyl(.2, .2, .36, 14, '#ffb01f', 0, .18, 0).cyl(.18, .18, .07, 14, '#d9286b', 0, .4, 0).cyl(.203, .203, .16, 14, '#fff6e2', 0, .18, 0); jars = new THREE.InstancedMesh(jb.done(), MAT.gloss, 1); jars.count = 0; hop = jb.mesh(MAT.gloss); hop.visible = false; scene.add(hop);
    storeG = new THREE.Group(); scene.add(storeG); tapG = new THREE.Group(); scene.add(tapG); amber = MAT.amber; storeW = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 28).translate(0, .5, 0), amber, 9); storeW.frustumCulled = false; lidW = new THREE.InstancedMesh(new Build().cyl(.19, .19, .08, 20, '#d9286b', 0, 0, 0).done(), MAT.gloss, 9); lidW.frustumCulled = false; lidW.castShadow = true;
    rackM = new THREE.InstancedMesh(miniFrame(1).done(), MAT.std, 14); rackM.castShadow = true; scene.add(rackM);

    drone = new THREE.Group(); const dn = new Build().rbox(.6, .22, .42, .09, '#33283f', 0, 0, 0).rbox(.3, .1, .44, .04, '#ffb81f', 0, .1, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) { dn.box(.5, .05, .07, '#5b5566', x * .36, .05, z * .26, 0, -x * z * .6, 0); dn.cyl(.05, .05, .1, 8, '#33283f', x * .56, .1, z * .4); } dn.merge(jb, 0, -.62, 0, 0, 1); drone.add(dn.mesh(MAT.gloss)); drone.rot = [];
    for (const x of [-1, 1]) for (const z of [-1, 1]) { const r = new Build().box(.52, .015, .07, '#dfe6f2').mesh(MAT.std, false); r.position.set(x * .56, .16, z * .4); drone.add(r); drone.rot.push(r); } drone.visible = false; scene.add(drone);
    setPlace(0);
  }
  /* the spinner by level: wider, taller, room for more combs, and better metal every other level. The studs on the bowl count the levels */
  const SPIN = [['#b0713f', '#5b5566', '#7a4a2a', 1], ['#b9bfce', '#7d8296', '#e8eaf2', 0], ['#d0703c', '#8f4524', '#eba06a', 0], ['#eceef5', '#c02460', '#d9286b', 0], ['#e0a21c', '#7a2a8a', '#ffd766', 0]];
  let shell, drumL = -1, DR = 1, DH = 1.2, combM = null, drumPop = 0;
  function setDrum(l) {
    if (l === drumL) return; if (drumL >= 0 && l > drumL && scene.visible) drumPop = 1; drumL = l; const [c, c2, c3, wood] = SPIN[l >> 1], r = DR = .8 + .04 * l, h = DH = 1.0 + .045 * l, y0 = 1.0, y1 = y0 + h, cap = SIM.drum(l).cap; for (const G of [shell, basket]) while (G.children.length) { const o = G.children[0]; G.remove(o); o.geometry.dispose(); }
    const d = new Build(), gl = new Build(), n = l > 5 ? 4 : 3; for (let i = 0; i < n; i++) { const a = i / n * TAU + (n > 3 ? TAU / 8 : .52); d.cyl(.06 + l * .004, .08 + l * .005, .75, 10, wood ? c3 : c2, Math.cos(a) * r * .84, .37, Math.sin(a) * r * .84); if (l > 5) d.cyl(.13, .15, .07, 14, c2, Math.cos(a) * r * .84, .035, Math.sin(a) * r * .84); }
    d.cyl(r + .04, r * .8, .3, 40, c, 0, .85, 0).tor(r + .03, .045, c3, 0, 1.02, 0, Math.PI / 2, 0, 0, 44).tor(r + .03, .055, c3, 0, y1, 0, Math.PI / 2, 0, 0, 44).box(r * 2.04, .1, .2, c, 0, y1 + .07, 0).cyl(.13, .13, .3, 16, c2, 0, y1 + .2, 0);
    if (wood) for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU; d.rbox(.07, h, .035, .01, c, Math.sin(a) * (r + .012), y0 + h / 2, Math.cos(a) * (r + .012), 0, a, 0); } else for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + TAU / 8; d.rbox(.06, h, .035, .01, c, Math.sin(a) * (r + .012), y0 + h / 2, Math.cos(a) * (r + .012), 0, a, 0); }
    if (l & 1) d.tor(r + .015, .028, c2, 0, y0 + h * .5, 0, Math.PI / 2, 0, 0, 44); // odd levels add a hoop
    d.cyl(.1, .1, .5, 14, '#e8b23a', 0, .86, r - .02, Math.PI / 2, 0, 0).cyl(.11, .09, .2, 14, '#e8b23a', 0, .76, r + .2); if (l > 3) { d.cyl(.05, .05, .26, 10, c2, r * .72, 1.0, r * .78).cyl(.16, .16, .07, 24, c2, r * .72, 1.2, r * .8, Math.PI / 2, 0, 0); gl.cyl(.125, .125, .02, 22, '#cbbf9f', r * .72, 1.2, r * .8 + .04, Math.PI / 2, 0, 0).box(.016, .1, .01, '#d9286b', r * .72 + .02, 1.225, r * .8 + .054, 0, 0, -.6); } // a pressure gauge
    for (let i = 0; i < 8; i++) { const a = (i - 3.5) * .17 + (i > 3 ? .12 : -.12), x = Math.sin(a) * (r + .012), z = Math.cos(a) * (r + .012); (i < l ? gl : d).sph(.036, i < l ? '#ffc42e' : '#5b5566', x, .93, z, 1, 1, 1, 12); } if (l > 5) gl.tor(r + .03, .02, l > 7 ? '#fff0a0' : '#ff7fb0', 0, y1 + .055, 0, Math.PI / 2, 0, 0, 44);
    shell.add(d.mesh(wood ? MAT.gloss : MAT.metal)); if (gl.p.length) shell.add(gl.mesh(MAT.glow, false)); const g = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 44, 1, true), MAT.clear); g.position.y = y0 + h / 2; shell.add(g);
    /* two or four combs stand round the post; more than that stand out from it like spokes */
    basket.position.y = y0 + h / 2 - .02; const post = new Build().cyl(.05, .05, h, 10, '#8b8494'), R = cap > 4 ? r - .1 : r * .74; for (const y of [-1, 1]) post.tor(R, .022, '#8b8494', 0, y * h * .43, 0, Math.PI / 2, 0, 0, 36); basket.add(post.mesh(MAT.metal)); combM = new THREE.InstancedMesh(miniFrame().done(), MAT.gloss, cap); combM.count = 0; combM.castShadow = true; combM.frustumCulled = false;
    for (let i = 0; i < cap; i++) { const a = i * TAU / cap, w = cap > 4 ? R - .13 : r * .92, m = cap > 4 ? .13 + w / 2 : r * .56; O.position.set(Math.cos(a) * m, 0, -Math.sin(a) * m); O.rotation.set(0, cap > 4 ? a : a + Math.PI / 2, 0); O.scale.set(w, h * .74, cap > 10 ? .6 : .85); O.updateMatrix(); combM.setMatrixAt(i, O.matrix); } basket.add(combM);
    level.scale.x = level.scale.z = r * .985; crankG.position.y = y1 + .35; crankG.scale.set(r, 1, 1); motor.position.y = y1;
  }
  function miniFrame(capped) { const b = new Build(); b.rbox(1.0, .08, .1, .02, '#dda565', 0, .33, 0).box(.05, .6, .08, '#c98d4e', -.4, 0, 0).box(.05, .6, .08, '#c98d4e', .4, 0, 0).box(.84, .05, .08, '#c98d4e', 0, -.3, 0).box(.76, .56, .05, capped ? '#ffe9ae' : '#ffab1a', 0, 0, 0); return b; }

  let winM = null, view = null; function setView(t) { view = t; if (winM && t) { winM.map = t; winM.needsUpdate = true; } } // your own farm, out of the window
  let roomKey = ''; const railY = () => lined ? narrow ? 10.6 : 7.4 : 5.55;
  function setPlace(p) {
    const s = SIM.S.season, PLN = DATA.planets[p], hb = DATA.biomes[PLN.home].g, C = { sky: [PLN.sky[0], PLN.sky[1], PLN.sky[1]], hill: shade((hb[s] || hb[0])[0], -.14), g: hb[s] || hb[0], space: PLN.space && p !== 2 }, k = p + '-' + s + '-' + !!lined; if (k === roomKey) return; roomKey = k; honeyTone(p);
    if (room) { scene.remove(room); room.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    room = new THREE.Group(); const sp = !!PLN.space, wallC = PLN.wall, b = new Build(), gl = new Build(), top = sp ? '#dcd8e6' : '#b9774a';
    scene.background = new THREE.Color(shade(wallC, -.25));
    b.box(26, 14, .3, wallC, 0, 4, -3.2); for (let i = 0; i < 27; i++) b.box(sp ? .03 : .05, 14, .04, shade(wallC, -.16), -13 + i * 1.0, 4, -3.03); if (!sp) b.box(26, .16, .2, shade(wallC, .25), 0, 1.7, -3);
    b.rbox(22, .3, 7, .06, top, 0, -.16, .4); for (let i = 0; i < 6; i++) b.box(22, .01, .03, shade(top, -.25), 0, -.005, -2.2 + i * 1.05); b.box(22, 3, .2, shade(top, -.35), 0, -1.8, 3.6);
    b.rbox(22, .16, .2, .04, '#77707f', 0, railY(), 0); b.rbox(22, .1, .34, .03, '#5b5566', 0, railY() + .11, 0);
    // window onto the territory outside
    const wt = tex(256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); C.sky.forEach((k, i) => g.addColorStop(i / 2 * .8, k)); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = C.hill; c.beginPath(); c.arc(60, 270, 120, 0, 7); c.fill(); c.fillStyle = C.g[0]; c.beginPath(); c.arc(200, 300, 130, 0, 7); c.fill(); if (C.space) { c.fillStyle = '#fff'; const r = rng(3); for (let i = 0; i < 40; i++) c.fillRect(r() * w, r() * 140, 2, 2); } });
    if (lined && narrow) { const y0 = 5.3; b.box(5.6, .22, .05, '#ffc42e', BP.x, y0, -3); for (let i = 0; i < 12; i++) b.box(.2, .24, .06, '#2a1533', BP.x + (i - 5.5) * .46, y0, -2.995, 0, 0, -.6); }
    const wx = narrow ? 1.28 : 2.6, wy = narrow ? 7.15 : 3.75, win = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.9), winM = new THREE.MeshBasicMaterial({ map: view || wt })); win.position.set(wx, wy, -2.98); if (!lined) room.add(win); if (!lined) for (const [w, h, x, y] of [[2.6, .16, 0, 1.0], [2.8, .2, 0, -1.02], [.16, 2.1, -1.2, 0], [.16, 2.1, 1.2, 0], [.09, 1.9, 0, 0], [2.3, .09, 0, 0]]) b.rbox(w, h, .2, .03, sp ? '#dcd8e6' : '#fff3dc', wx + x, wy + y, -2.92);
    const sx = narrow ? -1.8 : -3.6; b.rbox(3.0, .12, .7, .03, shade(top, .1), sx, narrow ? 2.05 : 3.1, -2.65); const cols = ['#ffb300', '#f08a0c', '#f7d070', '#ff9ad8', '#5fe0c8']; for (let i = 0; i < 6; i++) { const y = narrow ? 2.11 : 3.16; gl.cyl(.19, .19, .42, 14, cols[(i + p) % 5], sx - 1.2 + i * .48, y + .21, -2.6); b.cyl(.17, .17, .1, 14, i % 2 ? '#fff3dc' : '#d9286b', sx - 1.2 + i * .48, y + .47, -2.6); }
    room.add(b.mesh(MAT.std, false), gl.mesh(MAT.gloss)); scene.add(room);
    label.material.map = tex(420, 160, (c, w, h) => { c.fillStyle = '#fff6e2'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9286b'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14); c.fillStyle = '#2a1533'; c.textAlign = 'center'; c.font = '800 54px ' + FONT; c.fillText('HUMDINGER', w / 2, 76, w - 40); c.font = '600 32px ' + FONT; c.fillText(DATA.biomes[PLN.home].honey, w / 2, 122, w - 40); }); label.material.needsUpdate = true;
  }

  function layout(aspect) {
    const n = aspect < 1.12; if (n !== narrow) { narrow = n; roomKey = ''; }
    FP.set(n ? 0 : -1.62, n ? 3.72 : 2.35, 0); DP.set(n ? -1.25 : 2.3, 0, n ? .75 : 0); JP.set(n ? 1.15 : 3.7, 0, n ? 1.7 : 1.5); if (n) JP.set(-1.25, 0, 2.05); else JP.set(2.3, 0, 1.38);
    hand0 = null; bench(true); drum.position.copy(DP); drum.scale.setScalar(n ? .92 : 1); jar.scale.setScalar(.78);
    if (lined !== null) placeBay();
asp = aspect; cam.aspect = aspect; cam.updateProjectionMatrix(); look(1); setPlace(cur ? cur.p : SIM.S.cur);
  }

  /* the store on the bench: the same containers that stand in the yard outside. From buckets up, honey gets there through a pipe */
  function setStore(l) {
    if (l !== tierNow) { tierNow = l; while (storeG.children.length) { const c = storeG.children[0]; storeG.remove(c); if (c !== storeW && c !== lidW) c.geometry.dispose(); } storeM = MODELS.store(l); storeG.add(storeM.std.mesh(MAT.gloss), storeW, lidW, new THREE.Mesh(storeM.glass, MAT.clear)); storeW.count = storeM.wells.length; jar.visible = !l; tapG.visible = !!l; }
    const k = [l, JP.x, JP.z, CP.x, CP.z].map(v => v.toFixed(2)).join(); if (!l || k === tapKey) return; tapKey = k; while (tapG.children.length) { const c = tapG.children[0]; tapG.remove(c); c.geometry.dispose(); }
    const b = new Build().cyl(.38, .3, .24, 26, '#d5d9e4', 0, .14, 0).tor(.38, .035, '#7d8296', 0, .27, 0, Math.PI / 2, 0, 0, 28), dx = CP.x - JP.x, dz = CP.z - JP.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz), L = d - .3 - .55, g = new THREE.CylinderGeometry(1, 1, 1, 16).rotateX(Math.PI / 2), at = f => [Math.sin(a) * (.3 + L * f), .13, Math.cos(a) * (.3 + L * f)]; for (const f of [.03, .5, .97]) b.cyl(.115, .115, .07, 16, '#7d8296', ...at(f), Math.PI / 2, 0, -a); tapG.add(b.mesh(MAT.gloss)); const disc = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .02, 26), amber); disc.position.y = .262; tapG.add(disc);
    for (const [r, m] of [[.06, amber], [.09, MAT.clear]]) { const p = new THREE.Mesh(g.clone(), m); p.position.set(...at(.5)); p.rotation.y = a; p.scale.set(r, r, L); tapG.add(p); } tapG.position.copy(JP);
  }

  /* the jar stands under the drum, or under the funnel while honey is pushed by hand */
  function bench(snap, dt = 0) {
    const h = SIM.byHand(), n = narrow; if (h !== hand0) { hand0 = h; if (h) JP.set(FP.x, 0, 0); else if (n) JP.set(-1.25, 0, 2.05); else JP.set(2.3, 0, 1.38); }
    if (!h) JP.z = DP.z + (DR + .22) * (n ? .92 : 1) + .16; FY = n ? 3.72 : h ? 2.82 : 2.35; FP.y = snap ? FY : damp(FP.y, FY, 6, dt); const T = tier(); if (h) n ? CP.set(1.42, 0, T ? .45 : 1.1) : CP.set(FP.x + (T > 2 ? 2.8 : 1.7), 0, T > 2 ? .4 : .75); else n ? CP.set(T ? .8 : .5, 0, T ? .3 : 2) : CP.set(T ? 4.4 : 4.05, 0, T ? .7 : 1.3); if (storeG) { storeG.position.copy(CP); setStore(T); } if (snap) jar.position.copy(JP); else jar.position.lerp(JP, 1 - Math.exp(-dt * 7)); drum.visible = SIM.hasDrum(); funnel.visible = h; funnel.position.set(FP.x, FP.y - H / 2 - .3, 0);
  }

  /* ---- honey by hand ---- */
  const sqW = () => W * DATA.squeegees[Math.min(SIM.S.up.sq, SIM.S.eq.sq)].w;
  function pour() { // fill the comb: a dome of honey in every cell
    fl.fill(0); ending = false; while (finds.children.length) finds.remove(finds.children[0]); vol0 = 0; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = (i + .5) * GX - W / 2, y = H / 2 - (j + .5) * GY; let d = 9; for (const k of cells) { const q = (k.x - x) ** 2 + (k.y - y) ** 2; if (q < d) d = q; } const v = d < A * A * 1.1 ? .034 + .034 * Math.max(0, 1 - d / (A * A)) + Math.random() * .004 : .012; fl[j * NX + i] = v; vol0 += v; } vol = vol0; spout.fill(0); rate.fill(0); pushed = 0; bow = 0; runs = []; sheet.material.color.copy(MAT.honey.color); sheet.material.emissive.copy(MAT.honey.emissive);
  }
  function fall(i, v) { spout[Math.min(SP - 1, Math.floor(i / NX * SP))] += v; vol -= v; }
  const PILE = .2; // the most honey one spot can hold up before it spills over
  /* The rubber really travels: it follows the hand's path in short steps, turns a little at a time, and every spot it crosses gives up its honey,
     which is laid down again in front, whichever way it is being pushed. While it touches the comb no honey can pass through it. */
  const CELL = Math.min(GX, GY), LANE = new Float32Array(NX * 2 + 8), lan2 = new Float32Array(NX * 2 + 8), dam = new Uint8Array(NX * NY); let track = [], back = 1, dammed = false;
  function lay(x, y, v) { // put v down at this spot and ahead of it, sloping away from the rubber; what finds no room runs off the bottom
    const nx = -dir.y, ny = dir.x; let I = 0; for (let d = 0; v > 1e-6 && d < 96; d++) { const a = Math.floor(d / 4), r = [0, 1, -1, 2][d % 4] * (a & 1 ? -1 : 1), i = Math.floor((x + (dir.x * a + nx * r) * CELL + W / 2) / GX), j = Math.floor((H / 2 - y - (dir.y * a + ny * r) * CELL) / GY); if (i < 0 || i >= NX || j < 0) continue; I = i; if (j >= NY) { if (!r) break; continue; } const c = j * NX + i, t = Math.min(v, Math.max(0, PILE * (1 - a / 30) - fl[c]) * .55); fl[c] += t; v -= t; }
    if (v > 1e-6) fall(I || clamp(Math.floor((x + W / 2) / GX), 0, NX - 1), v);
  }
  function sweep(x0, y0, ux, uy, x1, y1, w) { // the rubber went from one line to the next (it faces dir now, faced u before): empty every spot in between
    const e = w / 2, m = CELL * 1.5, K = Math.ceil(w / CELL) + 1; let got = 0, lo = 1e9, hi = -1e9, to = 1e9, bo = -1e9; for (const k of [-e, e]) { for (const [x, y] of [[x0 - uy * k, y0 + ux * k], [x1 - dir.y * k, y1 + dir.x * k]]) { lo = Math.min(lo, x); hi = Math.max(hi, x); to = Math.min(to, y); bo = Math.max(bo, y); } }
    const i0 = Math.max(0, Math.floor((lo - m + W / 2) / GX)), i1 = Math.min(NX - 1, Math.floor((hi + m + W / 2) / GX)), j0 = Math.max(0, Math.floor((H / 2 - bo - m) / GY)), j1 = Math.min(NY - 1, Math.floor((H / 2 - to + m) / GY)); LANE.fill(0, 0, K + 4);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const c = j * NX + i, t = fl[c] - FILM; if (t <= 0) continue; const x = (i + .5) * GX - W / 2, y = H / 2 - (j + .5) * GY, s0 = (x - x0) * ux + (y - y0) * uy, s1 = (x - x1) * dir.x + (y - y1) * dir.y; if (s0 < -m || s1 >= 0) continue; const f = clamp(s0 / Math.max(1e-6, s0 - s1)), u = lerp((y - y0) * ux - (x - x0) * uy, (y - y1) * dir.x - (x - x1) * dir.y, f); if (Math.abs(u) > e) continue; fl[c] = FILM; got += t; LANE[2 + Math.round((u + e) / w * (K - 1))] += t; }
    if (!got) return 0; for (let r = 0; r < 2; r++) { lan2.set(LANE); for (let k = 2; k < K + 2; k++) { const l = Math.max(2, k - 1), h = Math.min(K + 1, k + 1); LANE[k] = lan2[k] * .5 + (lan2[l] + lan2[h]) * .25; } }
    for (let k = 0; k < K; k++) if (LANE[k + 2] > 0) { const u = K < 2 ? 0 : (k / (K - 1) - .5) * (w - CELL); lay(x1 - dir.y * u + dir.x * CELL * 1.3, y1 + dir.x * u + dir.y * CELL * 1.3, LANE[k + 2]); }
    return got;
  }
  function wet() { let n = 0; for (let c = 0; c < fl.length; c++) if (fl[c] > FILM * 1.6) n++; return n / fl.length; } // share of the comb still to be wiped
  function wipe(a, b) { // drag the rubber from a to b
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy); if (L < .004) return 0; const w = sqW(), way = Math.atan2(dy, dx), turn = (p, q) => Math.atan2(Math.sin(p - q), Math.cos(p - q)); let at = Math.atan2(dir.y, dir.x), d = turn(way, at), got = 0;
    if (Math.abs(d) > 1.75) { back += L; if (back < .07) return 0; at += Math.PI; dir.set(-dir.x, -dir.y, 0); d = turn(way, at); } back = 0; // pulled the other way: a wobble only slides back, a real stroke flips the rubber where it stands
    const n = Math.max(1, Math.ceil(L / (CELL * 1.4)), Math.ceil(Math.abs(d) * (1 - Math.exp(-L / .16)) * Math.max(w * 4, 7))); let x = a.x, y = a.y;
    for (let s = 1; s <= n; s++) { const ux = dir.x, uy = dir.y, X = a.x + dx * s / n, Y = a.y + dy * s / n; at += turn(way, at) * (1 - Math.exp(-L / n / .16)); dir.set(Math.cos(at), Math.sin(at), 0); got += sweep(x, y, ux, uy, X, Y, w); x = X; y = Y; }
    bow = Math.max(bow, Math.min(1, got * 1.6)); pushed += got; return L;
  }
  function chase(dt) { // the hand may be ahead: follow its path, faster the further behind, so nothing is skipped and nothing lags
    if (!track.length) return; let far = 0, p = last; for (const o of track) { far += p.distanceTo(o); p = o; } let go = Math.max(5, far * 14) * dt; speed = Math.max(speed, Math.min(go, far) * 7);
    while (track.length && go > 0) { const o = track[0], L = last.distanceTo(o); if (L <= go) { wipe(last, o); last = o; track.shift(); go -= L; } else { const m = last.clone().lerp(o, go / L); wipe(last, m); last = m; go = 0; } }
  }
  function hold(on, x, y) { // where the rubber is pressed to the comb, honey cannot cross
    if (dammed) dam.fill(0); dammed = on; if (!on) return; const e = sqW() / 2, m = CELL * .8; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const px = (i + .5) * GX - W / 2 - x, py = H / 2 - (j + .5) * GY - y; if (Math.abs(px * dir.x + py * dir.y) < m && Math.abs(py * dir.x - px * dir.y) < e) dam[j * NX + i] = 1; }
  }
  function creep(dt) { // gravity and levelling, on the whole sheet
    const g = 15 * dt / GY, d = 9 * dt / (GX * GX); fq.set(fl);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const c = j * NX + i, h = fl[c], w = dam[c], low = w || j < NY - 1 && dam[c + NX]; if (h > FILM && !low) { const f = Math.min((h - FILM * .8) * .2, g * h * h * h); fq[c] -= f; if (j < NY - 1) fq[c + NX] += f; else fall(i, f); }
      if (i < NX - 1 && !w && !dam[c + 1]) { const e = fl[c + 1], a = (h + e) * .5, f = (h - e) * Math.min(.18, d * a * a * a); fq[c] -= f; fq[c + 1] += f; } if (j < NY - 1 && !low) { const e = fl[c + NX], a = (h + e) * .5, f = (h - e) * Math.min(.18, d * a * a * a); fq[c] -= f; fq[c + NX] += f; } }
    const t = fl; fl = fq; fq = t;
  }
  function skin() { // depth to surface: thin honey sits down inside the cells, thick honey covers them
    const P = sheet.geometry.attributes.position, N = sheet.geometry.attributes.normal, C = sheet.geometry.attributes.color, z = h => h < .022 ? -.045 + h * 5.4 : .062 + .24 * (1 - Math.exp((.022 - h) * 5)); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const c = j * NX + i, l = i ? fl[c - 1] : fl[c], r = i < NX - 1 ? fl[c + 1] : fl[c], u = j ? fl[c - NX] : fl[c], v = j < NY - 1 ? fl[c + NX] : fl[c], h = (fl[c] * 2 + l + r + u + v) / 6; P.array[c * 3 + 2] = z(h); const nx = (z(l) - z(r)) / (2 * GX), ny = (z(v) - z(u)) / (2 * GY), k = 1 / Math.hypot(nx, ny, 1); N.array[c * 3] = nx * k; N.array[c * 3 + 1] = ny * k; N.array[c * 3 + 2] = k; const q = clamp(h / .22); C.array[c * 3] = .86 - .3 * q; C.array[c * 3 + 1] = .7 - .46 * q; C.array[c * 3 + 2] = .5 - .46 * q; } P.needsUpdate = N.needsUpdate = C.needsUpdate = true;
  }
  function drip(dt, t) { // ropes from the frame to the funnel, then down the slopes to the spout
    let n = 0, all = 0; const y0 = FP.y - H / 2 - .2, half = [0, 0]; for (let i = 0; i < SP; i++) { const out = spout[i] * (1 - Math.exp(-dt * 9)); spout[i] -= out; rate[i] = damp(rate[i], out / Math.max(dt, .001), 9, dt); all += rate[i]; const x = ((i + .5) / SP - .5) * W; half[x < 0 ? 0 : 1] += rate[i]; if (rate[i] < .035) continue; const r = Math.min(.085, .014 + Math.sqrt(rate[i]) * .021), y1 = funnel.position.y - .27 + Math.abs(x) * .143, wob = Math.sin(t * 5 + i * 2) * .012; O.position.set(FP.x + x + wob, (y0 + y1) / 2, .1); O.rotation.set(0, 0, wob * .8); O.scale.set(r, y0 - y1 + .04, r); O.updateMatrix(); ropes.setMatrixAt(n++, O.matrix); O.position.set(FP.x + x, y1 + .02, .1); O.scale.set(r * 2.6, .03, r * 2.4); O.updateMatrix(); ropes.setMatrixAt(n++, O.matrix); }
    ropes.count = n; ropes.instanceMatrix.needsUpdate = true; slope.forEach((h, k) => { h.userData.k = damp(h.userData.k, Math.min(1, half[k] * .09), half[k] > h.userData.k ? 5 : 1.1, dt); const v = h.userData.k; h.visible = v > .01; h.scale.set(1.08, .015 + v * .1, .1 + v * .2); }); const v = Math.max(slope[0].userData.k, slope[1].userData.k); if (funnel.visible && v > .02) flow = Math.max(flow, Math.min(1.2, .2 + v * 1.4)); return all;
  }

  /* what there is to do: your frame first, then the spinner */
  const nextJob = () => cur || SIM.S.rack.n > 0 || SIM.byHand() && SIM.S.combs.n >= 1 ? 'frame' : SIM.S.combs.n >= 1 && !SIM.S.rb.spin ? 'drum' : 'all';
  /* one steady view of the lot: your frame, the spinner and the store */
  function look(k) {
    const n = narrow, hb = SIM.byHand(), [x, y, w, h] = lined ? n ? [0, 3.95, 5.3, 9.6] : [.45, 2.68, 9.9, 6.5] : hb ? n ? [0, 2.6, 4.75, 5.4] : [FP.x + .3, 1.95, 6.6, 5.2] : n ? [0, 2.42, 5.1, 6.9] : [.45, asp > 1.5 ? 1.72 : 1.93, 9.9, 5.2], t = Math.tan(17 * Math.PI / 180), d = Math.max(h / 2 / t, w / 2 / t / asp);
    cp.lerp(V3(x, y + (n ? 1.28 : 1.17) * (hb || lined ? .7 : 1), d + .4), k); cl.lerp(V3(x, y, 0), k); cam.position.copy(cp); cam.lookAt(cl); cam.updateMatrixWorld();
  }

  /* ---- a fresh frame ---- */
  function waxLook(p) { // capped comb, painted once per planet
    const T = DATA.planets[p]; if (!waxTex[p]) waxTex[p] = tex(MW, MH, (c, w, h) => { c.fillStyle = T.wax; c.fillRect(0, 0, w, h); const rr = rng(p + 2); for (const k of cells) { const x = (k.x / W + .5) * w, y = (.5 - k.y / H) * h, R = A / W * w, g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, shade(T.wax, .3 * rr())); g.addColorStop(.7, T.wax); g.addColorStop(1, shade(T.tone[0], .25)); c.globalAlpha = .55 + rr() * .4; c.fillStyle = g; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + Math.sin(i * TAU / 6) * R, y + Math.cos(i * TAU / 6) * R); c.fill(); } c.globalAlpha = 1; });
    return waxTex[p];
  }
  function capMask(c, w, h) { // white is wax, black is where a blade has been
    const r = Math.random; c.fillStyle = '#a4a4a4'; c.fillRect(0, 0, w, h);
    for (const k of cells) { const x = (k.x / W + .5) * w, y = (.5 - k.y / H) * h, R = A / W * w, g = c.createRadialGradient(x, y, 0, x, y, R), v = 215 + r() * 38 | 0; g.addColorStop(0, `rgb(${v},${v},${v})`); g.addColorStop(.6, `rgb(${v - 14},${v - 14},${v - 14})`); g.addColorStop(1, '#9a9a9a'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R * .96, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = w / 448; for (let i = 0; i < 40; i++) { let x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++) c.lineTo(x += (r() - .5) * w * .056, y += (r() - .5) * h * .077); c.stroke(); }
  }
  function newFrame(p, bare) { // bare: already scraped, only the honey is left
    cur = { p, bare }; dir.set(bare ? 0 : 1, bare ? -1 : 0, 0); wax.visible = !bare; honey.visible = !bare; sheet.visible = !!bare; setPlace(p); const r = Math.random;
    wax.material.map = waxLook(p); wax.material.needsUpdate = true;
    mctx.globalCompositeOperation = 'source-over'; capMask(mctx, MW, MH);
    mtex.needsUpdate = true; left = cells.length; found = 0; strokes = 0; best = 0; helped = false; keyU = 0; runs = [];
    while (finds.children.length) finds.remove(finds.children[0]);
    cells.forEach((k, i) => { k.on = !!bare; k.pop = 0; k.find = null; O.position.set(k.x, k.y, .02); O.rotation.set(0, 0, 0); O.scale.setScalar(.8); O.updateMatrix(); honey.setMatrixAt(i, O.matrix); }); honey.instanceMatrix.needsUpdate = true;
    if (bare) { left = 0; pour(); skin(); } else { // things hidden under the wax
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
    k.on = true; k.pop = .001; left--; combo = comboT > 0 ? combo + 1 : 1; comboT = .7; if (hand && !bio) { best = Math.max(best, combo); if (state === 'scrape') { heat += .024 * Math.pow(.23 / SIM.M.blade, .5) * Math.max(0, .56 - heat); /* scraping alone tops out near ×3 */ if (hot && Math.hypot(k.x - hot.x, k.y - hot.y) < A * 1.3) hitHot(); } }
    if (hand && !bio) SND.cell(Math.round(heat * 110) + i % 9); else if (Math.random() < .25) SND.cell(i % 40);
    const wp = F.localToWorld(V3(k.x, k.y, .16));
    if (Math.random() < .55) crumbs.add({ p: wp.clone(), v: V3(dir.x * 1.4 + (Math.random() - .5) * 1.6, 1 + Math.random() * 1.8, 1 + Math.random() * 1.6), s: .5 + Math.random() * 1.1, floor: .03, life: 2.6 });
    if (Math.random() < .16) runs.push({ x: k.x, y: k.y, v: 0, s: .7 + Math.random() * .7, max: .25 + Math.random() * .7, w: Math.random() * 6 });
    if (k.find) { if (hand) { found++; if (k.find === 'jelly') { SIM.jelly(Math.ceil(SIM.M.jelly)); SND.jelly(); } else if (k.find === 'ring') SIM.badge('s_ring'); if (api.onFind && !bio) api.onFind(k.find, wp); } k.g.userData.pop = 1; }
  }
  /* ---- the multiplier: it climbs while wax keeps coming off, falls when it stops, and pays exactly what it says ----
     Hot spots light up for a moment: reach one in time for a jump. It cools slowly between frames, so a good run carries over */
  const mult = () => Math.round((1 + heat * 4) * 10) / 10, HOT = 2.2;
  function hitHot() { const wp = F.localToWorld(V3(hot.x, hot.y, .3)); heat = Math.min(1, heat + .17); for (let i = 0; i < 9; i++) coins.add({ p: wp.clone(), v: V3((Math.random() - .5) * 4, 2 + Math.random() * 3, 1.5 + Math.random() * 2), s: .55, w: 12, floor: .03, life: 1 }); SND.coin(1); hot = null; hotT = .5 + Math.random() * .8; if (api.onHot) api.onHot(); }
  function warm(dt, touching) {
    const on = state === 'scrape' && !bio; if (state === 'scrape') heat *= Math.exp(-dt * (comboT > .3 ? .07 : .5)); else if (state === 'enter' || state === 'empty' || !cur) heat *= Math.exp(-dt * .14); if (heat < .004) heat = 0;
    if (hot && (!on || (hot.t += dt) > HOT || hot.k.on)) { hot = null; hotT = .9 + Math.random(); } if (on && !hot && touching && left > cells.length * .22 && (hotT -= dt) <= 0) { const L = cells.filter(k => !k.on && Math.hypot(k.x - blade.position.x, k.y - blade.position.y) > .75 && Math.abs(k.x) < W * .42 && Math.abs(k.y) < H * .38); if (L.length) { const k = L[Math.floor(Math.random() * L.length)]; hot = { k, x: k.x, y: k.y, t: 0 }; } else hotT = 1; }
    if (!hotM) { hotM = new THREE.Group(); const mk = (a, b, c) => { const m = new THREE.Mesh(new THREE.RingGeometry(a, b, 28), new THREE.MeshBasicMaterial({ color: c, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); m.renderOrder = 6; hotM.add(m); return m; }; mk(0, .17, '#ff4f93').material.opacity = .75; hotM.r = mk(.2, .25, '#ffffff'); F.add(hotM); } hotM.visible = !!hot; if (hot) { const u = 1 - hot.t / HOT; hotM.position.set(hot.x, hot.y, .3); hotM.r.scale.setScalar(1 + u * 1.5); hotM.children[0].scale.setScalar((REDUCED ? 1 : 1 + Math.sin(hot.t * 12) * .1) * clamp(hot.t * 8) * clamp((HOT - hot.t) * 5)); }
    if (api.onCombo) api.onCombo(cur && !cur.bare && !bio && (state === 'scrape' || state === 'finish') ? mult() : 0, heat);
  }
  function dropCurl() {
    if (curl.visible && curlR > .07) {
      const m = new THREE.Mesh(curl.geometry, curl.material); m.castShadow = true; F.updateMatrixWorld(); m.position.copy(F.localToWorld(curl.position.clone())); m.quaternion.copy(F.quaternion).multiply(curl.quaternion); m.scale.copy(curl.scale); scene.add(m);
      loose.push({ m, v: V3(dir.x * 1.4, 1.2 + dir.y, 2.0 + Math.random()), w: V3(3 + Math.random() * 4, (Math.random() - .5) * 2, (Math.random() - .5) * 2), r: curlR, t: 0 }); if (loose.length > 18) loose[0].t = 99;
      SND.plop();
    }
    curl.visible = false; curlDist = 0; curlR = 0;
  }
  function setRubber() { // the squeegee: a rubber lip in a coloured channel
    const t = Math.min(SIM.S.up.sq, SIM.S.eq.sq); if (t === sqTier) return; sqTier = t; const g = blade.rub; while (g.children.length) g.remove(g.children[0]); const b = new Build(), w = sqW(), c = DATA.squeegees[t].col; b.rbox(w, .22, .035, .012, '#33283f', 0, .11, 0); b.rbox(w * 1.01, .13, .12, .04, c, 0, .25, 0); for (const k of [-1, 1]) b.sph(.066, shade(c, -.2), k * w / 2, .25, 0); b.rbox(Math.min(.5, w * .6), .16, .1, .04, '#e4e7ee', 0, .36, 0); b.cyl(.05, .05, .36, 14, '#e4e7ee', 0, .56, 0).cyl(.095, .08, .8, 18, c, 0, 1.08, 0).sph(.1, c, 0, 1.48, 0).tor(.09, .018, '#fff6e2', 0, .74, 0).tor(.09, .018, '#fff6e2', 0, 1.36, 0); g.add(b.mesh(MAT.gloss));
  }
  function bladeMesh(t) {
    const blade = new THREE.Group(), b = new Build(), gl = new Build();
    const steel = ['#d9dde6', '#e4e7ee', '#f0c9a8', '#cfd6e6', '#ff9a4a', '#dffcff'][t], hc = ['#8a5a3c', '#d9286b', '#33283f', '#2aa5a0', '#33283f', '#f4f4f8'][t];
    b.box(1, .5, .025, steel, 0, .27, 0); b.box(1, .05, .012, '#ffffff', 0, .03, 0); b.box(1.0, .1, .07, shade(steel, -.3), 0, .53, 0); blade.plate = b.mesh(MAT.metal); if (t >= 4 || t === 2) { gl.box(1, .05, .034, t === 5 ? '#7ff7ff' : t === 4 ? '#ff5a1a' : '#ffb37a', 0, .025, 0); blade.edge = gl.mesh(MAT.glow, false); blade.plate.add(blade.edge); }
    const h = new Build(); h.cyl(.06, .05, .2, 10, '#77707f', 0, .62, 0).cyl(.085, .075, .75, 14, hc, 0, 1.06, 0).sph(.09, hc, 0, 1.44, 0).tor(.085, .018, '#ffc42e', 0, .74, 0); const hm = h.mesh(MAT.gloss); blade.handle = hm; blade.add(blade.plate, hm); blade.rub = new THREE.Group(); blade.add(blade.rub); return blade;
  }
  function setBlade() { const t = Math.min(SIM.S.up.blade, SIM.S.eq.blade); if (t === bladeTier) return; bladeTier = t; const at = blade && blade.position; if (blade) F.remove(blade); blade = bladeMesh(t); if (at) blade.position.copy(at); sqTier = -1; F.add(blade); }

  /* ---- input: x,y in -1..1 ---- */
  const plane = new THREE.Plane(), hit = V3();
  function toFrame(x, y) { F.updateMatrixWorld(); const n = V3(0, 0, 1).applyQuaternion(F.quaternion); plane.setFromNormalAndCoplanarPoint(n, F.localToWorld(V3(0, 0, .1))); ray.setFromCamera({ x, y }, cam); if (!ray.ray.intersectPlane(plane, hit)) return null; return F.worldToLocal(hit.clone()).setZ(0); }
  const scr = v => { const p = v.clone().project(cam); return { x: p.x * cam.aspect, y: p.y }; };
  const near = (x, y, v, r) => { const p = scr(v), e = scr(v.clone().add(V3(r, 0, 0))); return Math.hypot(x * cam.aspect - p.x, y - p.y) < Math.abs(e.x - p.x); };
  const drumTop = () => DP.clone().add(V3(0, 1.75 * drum.scale.y, 0));
  function down(x, y) {
    idle = 0;
    if ((near(x, y, JP.clone().add(V3(0, .4, 0)), .5) || near(x, y, CP.clone().add(V3(0, storeM.top * .45, 0)), Math.max(.8, storeM.top * .5))) && !(state === 'squeeze' && y > -.3)) { if (api.onStore) api.onStore(); return 'jar'; }
    if (SIM.hasDrum() && !SIM.byHand() && (near(x, y, drumTop(), 1.25) || foc === 'drum')) { const c = scr(drumTop()); wheel = { a: Math.atan2(y - c.y, x * cam.aspect - c.x), t: 0, moved: 0 }; if (SIM.S.combs.n < 1 && api.onNeed) api.onNeed('combs'); return 'drum'; }
    const p = toFrame(x, y); if (!p || Math.abs(p.x) > W / 2 + .9 || Math.abs(p.y) > H / 2 + .8) return null;
    if (state === 'squeeze') { press = p; last = p.clone(); track = []; back = 1; strokes++; return 'frame'; } if (!cur && !take()) { if (api.onNeed) api.onNeed('frames'); return null; }
    press = p; last = p.clone(); if (state === 'scrape') strokes++; return 'frame';
  }
  function take() { const p = SIM.takeFrame(); if (p < 0) return false; newFrame(p); return true; }
  function move(x, y, isDown) {
    if (isDown) idle = 0;
    if (wheel) { const c = scr(drumTop()), a = Math.atan2(y - c.y, x * cam.aspect - c.x); let d = a - wheel.a; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; wheel.a = a; wheel.moved += Math.abs(d); omega += clamp(d, -.9, .9) * 2.6; omega = clamp(omega, -34, 34); return; }
    const p = toFrame(x, y); if (!p) return; hover.copy(p);
    if (press && state === 'scrape' && cur) { let L = 0; const n = Math.ceil(last.distanceTo(p) / .12); for (let i = 1; i <= n; i++) { const m = last.clone().lerp(p, 1 / (n - i + 1)); L += scrape(last, m, SIM.M.blade * H, true); last = m; } speed = Math.max(speed, L * 9); }
    else if (press && state === 'squeeze') { if (p.distanceTo(track.length ? track[track.length - 1] : last) > .02) track.push(p); }
    else if (press) last = p.clone();
  }
  function up() { press = null; wheel = null; dropCurl(); }

  /* ---- serpentine strokes, top row to bottom. At the end of a row the blade moves down before it turns back ---- */
  function path(u, w) { const n = Math.ceil(H / (w * .86)), k = Math.min(n - 1, Math.floor(u * n)), f = u * n - k, row = j => H / 2 - w * .43 - j * (H - w * .86) / Math.max(1, n - 1), s = k % 2 ? -1 : 1, X = W / 2 + .12; return V3(s * lerp(-X, X, ease(clamp(f / .86))), lerp(row(k), row(Math.min(n - 1, k + 1)), ease(clamp((f - .86) / .14))), 0); }

  function update(dt, t) {
    const S = SIM.S, M = SIM.M; idle += dt; st += dt; speed *= Math.exp(-dt * 9); if (comboT > 0 && (comboT -= dt) <= 0) combo = 0;
    setBlade(); setRubber(); bench(false, dt); if (!press && !wheel) foc = nextJob(); look(REDUCED ? 1 : 1 - Math.exp(-dt * 4.2));
    if (!!S.rb.scrape !== lined) { lined = !!S.rb.scrape; placeBay(); roomKey = ''; setPlace(cur ? cur.p : S.cur); }
    if (!cur && state === 'empty') { if (SIM.byHand() && S.combs.n >= 1) newFrame(S.rack.p || 0, true); else { const p = SIM.takeFrame(); if (p >= 0) newFrame(p); } }
    bio = S.up.bionic > 0 && !!cur && (state === 'scrape' || state === 'squeeze') && !press && !wheel && !key && idle > 1.3; const drive = key || bio, pace = bio ? SIM.bionicPace() : M.blade * .9; if (bio) { strokes = 9; helped = true; } // no one-stroke badge for machines
    // frame comes and goes along the rail
    const off = narrow ? 5 : 7; let fx = FP.x, fy = FP.y, fs = 1, fz = FP.z, ry = 0;
    if (state === 'enter') { const k = clamp(st / .34); fx -= off * (1 - k) ** 3; ry = (1 - k) * .3; if (k >= 1) { state = cur.bare ? 'squeeze' : 'scrape'; st = 0; } }
    if (state === 'scrape' && left <= (bio && press === null ? 0 : cells.length * .09)) { state = 'finish'; st = 0; }
    if (state === 'finish') { const rest = cells.findIndex(c => !c.on); if (rest >= 0 && st > .035) { st = 0; const k = cells[rest]; uncap(k, rest, true); mctx.fillStyle = '#000'; mctx.beginPath(); mctx.arc((k.x / W + .5) * MW, (.5 - k.y / H) * MH, A / W * MW * 1.5, 0, 7); mctx.fill(); mtex.needsUpdate = true; } if (rest < 0 && st > .16) { mctx.fillStyle = '#000'; mctx.fillRect(0, 0, MW, MH); mtex.needsUpdate = true; dropCurl(); press = null; state = 'shine'; st = 0; { const bonus = SIM.handScraped(cur.p, helped ? 1 + (mult() - 1) * .3 : mult(), best, strokes, found); SND.done(); if (api.onDone && !helped) api.onDone(bonus, best, cur.p); } } }
    if (state === 'shine') { const k = st / .4; light.intensity = 1.9 + Math.sin(clamp(k) * Math.PI) * 2.2; ry = Math.sin(clamp(k) * Math.PI) * .16; if (k >= 1) { light.intensity = 1.9; st = 0; if (cur.done) state = 'leave'; else if (SIM.byHand() && S.combs.n >= 1) { cur.bare = true; pour(); skin(); wax.visible = honey.visible = false; sheet.visible = true; strokes = 0; dir.set(0, -1, 0); state = 'squeeze'; } else state = SIM.hasDrum() ? 'toDrum' : 'leave'; } }
    if (state === 'squeeze') { const h = Math.min(dt, .05) / 2, end = ending || (ending = wet() < .07); chase(Math.min(dt, .05)); hold(!!(press || track.length), last ? last.x : 0, last ? last.y : 0); creep(h); creep(h); if (end) { for (let c = 0; c < fl.length; c++) { const f = fl[c] * (1 - Math.exp(-dt * 3.2)); fl[c] -= f; fall(c % NX, f); } } skin(); if (end && wet() < .002) { press = null; track = []; cur.done = true; fl.fill(FILM * .5); skin(); SIM.press(); SND.done(); if (api.onPressed) api.onPressed(); state = 'shine'; st = 0; } }
    bow *= Math.exp(-dt * 5); drip(dt, t);
    if (state === 'leave') { const k = clamp(st / .4); fx -= off * k * k; ry = -k * .3; if (k >= 1) { cur = null; state = 'empty'; st = 0; } }
    if (state === 'toDrum') { const k = ease(clamp(st / .42)); fx = lerp(FP.x, DP.x, k); fy = lerp(FP.y, 2.4, k) + Math.sin(k * Math.PI) * 1.0; fz = lerp(0, DP.z, k); fs = lerp(1, .2, k); if (k >= 1) { for (let i = 0; i < 6; i++) drops.add({ p: DP.clone().add(V3((Math.random() - .5), 2.4, (Math.random() - .5))), v: V3((Math.random() - .5) * 2, 2, (Math.random() - .5) * 2), s: 1, amber: 1, floor: 0, splat: 1, life: 1.5 }); cur = null; state = 'empty'; st = 0; SND.plop(); } }
    F.position.set(fx, fy + (state === 'empty' ? 20 : 0), fz); F.scale.setScalar(fs); rods.scale.y = Math.max(.1, (railY() - F.position.y - H / 2 - .3) / fs); rods.visible = state !== 'toDrum'; F.rotation.set(-.12 + Math.sin(t * .9) * .004, ry, press ? clamp(-speed * .004 * dir.x, -.012, .012) : 0);

    const w = M.blade * H; let bp = null, touching = false;
    if (drive && cur && state === 'scrape') { const a = path(keyU, w); if (!bio || Math.hypot(blade.position.x - a.x, blade.position.y - a.y) < .3) keyU = Math.min(1, keyU + dt * pace); const b = path(keyU, w); scrape(a, b, w, true); speed = .6; bp = b; touching = true; if (keyU >= 1) keyU = 0; }
    else if (drive && state === 'squeeze') { const w = sqW(), n = Math.ceil(W / (w * .9)), at = u => { const k = Math.min(n - 1, Math.floor(u * n)), f = clamp((u * n - k) * 1.15); return V3(n < 2 ? 0 : lerp(-W / 2 + w * .48, W / 2 - w * .48, k / (n - 1)), H / 2 + .1 - ease(f) * (H + .35), 0); }, a = at(keyU); keyU = Math.min(1, keyU + dt * .9 / n * (bio ? .6 + .15 * S.up.bionic : 1)); const b = at(keyU); if (b.y < a.y) wipe(a, b); speed = .5; bp = b; touching = true; if (keyU >= 1) keyU = 0; }
    else if (key && S.combs.n >= 1 && !SIM.byHand()) omega = damp(omega, 13, 4, dt);
    if (!bp) { const on = press || state === 'squeeze' && track.length; bp = on ? (last || hover) : hover; touching = !!on && (state === 'scrape' || state === 'squeeze'); }
    warm(dt, touching); const bx = clamp(bp.x, -W / 2 - .7, W / 2 + .7), by = clamp(bp.y, -H / 2 - .6, H / 2 + .5), sqz = state === 'squeeze' || state === 'enter' && cur && cur.bare, bz = touching ? sqz ? .06 : .10 : .42; blade.plate.visible = !sqz; blade.rub.visible = sqz;
    blade.visible = sqz || state === 'scrape' || state === 'finish' || state === 'enter'; { const sw = sqz && !bio ? 240 : bio ? 30 : 60; blade.position.set(damp(blade.position.x, bx, touching ? sw : 14, dt), damp(blade.position.y, by, touching ? sw : 14, dt), damp(blade.position.z, bz, 18, dt)); }
    const X = V3(dir.y, -dir.x, 0), Yv = dir.clone(), Z = V3(0, 0, 1), mb = new THREE.Matrix4().makeBasis(X, Yv, Z); q.setFromRotationMatrix(mb); const tilt = new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), Math.PI - .85); q.multiply(tilt); blade.quaternion.slerp(q, 1 - Math.exp(-(sqz && touching ? 60 : 22) * dt)); blade.plate.scale.x = w; blade.handle.visible = !sqz;
    if (curl.visible) { curl.geometry = curlGeos[Math.min(3, Math.floor(curlR / .085))]; curl.scale.set(curl.userData.w * .97, curlR, curlR); curl.position.set(blade.position.x + dir.x * curlR * .8, blade.position.y + dir.y * curlR * .8, .13 + curlR * .95); curl.quaternion.setFromRotationMatrix(mb).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), -curl.userData.spin)); }
    SND.scrape(touching ? sqz ? Math.min(.35, speed * .3) : speed : 0);

    // fallen curls
    loose = loose.filter(c => { c.t += dt; c.v.y -= 11 * dt; c.m.position.addScaledVector(c.v, dt); c.m.rotateX(c.w.x * dt); c.m.rotateY(c.w.y * dt); const fl = c.r * .9; if (c.m.position.y < fl) { c.m.position.y = fl; c.v.y = c.v.y < -1.2 ? -c.v.y * .28 : 0; c.v.x *= .55; c.v.z *= .5; c.w.multiplyScalar(.45); const ax = V3(1, 0, 0).applyQuaternion(c.m.quaternion), fx = V3(ax.x || .1, 0, ax.z).normalize(); c.m.quaternion.premultiply(new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(ax, fx), 1 - Math.exp(-14 * dt))); } if (c.m.position.z > 2.3) { c.m.position.z = 2.3; c.v.z = 0; } if (c.t > 14) { c.m.scale.multiplyScalar(Math.exp(-dt * 7)); if (c.t > 15 && c.t < 90 || c.m.scale.y < .02) { scene.remove(c.m); return false; } } return true; });
    // cells pop up, honey runs down
    let dirty = false; cells.forEach((k, i) => { if (k.pop > 0 && k.pop < 1) { k.pop = Math.min(1, k.pop + dt * 3.4); const e = 1 + Math.sin(k.pop * Math.PI) * .42 * (1 - k.pop * .4), z = lerp(.02, .055, k.pop); O.position.set(k.x, k.y, z); O.rotation.set(0, 0, 0); O.scale.set(lerp(.8, 1, k.pop) * (1 + (e - 1) * .3), lerp(.8, 1, k.pop) * (1 + (e - 1) * .3), e); O.updateMatrix(); honey.setMatrixAt(i, O.matrix); dirty = true; } }); if (dirty) honey.instanceMatrix.needsUpdate = true;
    for (const f of finds.children) if (f.userData.pop > 0) { f.userData.pop -= dt * 1.6; f.scale.setScalar(1 + Math.max(0, Math.sin(f.userData.pop * Math.PI)) * .7); f.scale.z = f.geometry.type === 'TorusGeometry' ? 1 : .6 * f.scale.x; }
    let n = 0; runs = runs.filter(r => { r.v = Math.min(r.max, r.v + dt * .35); r.y -= r.v * dt; r.x += Math.sin(r.y * 9 + r.w) * .04 * dt; if (r.y < -H / 2 - .16) { drops.add({ p: F.localToWorld(V3(r.x, r.y, .16)), v: V3(0, -.2, 0), g: 7, s: r.s, amber: 1, floor: .012, splat: 1, life: 3.4 }); return false; } if (n < 60) { O.position.set(r.x, r.y, .12); O.rotation.set(0, 0, 0); O.scale.set(r.s, r.s * (1.2 + r.v * 2), r.s * .8); O.updateMatrix(); runM.setMatrixAt(n++, O.matrix); } return true; }); runM.count = state === 'empty' || state === 'squeeze' ? 0 : n; runM.instanceMatrix.needsUpdate = true;

    // the drum
    const hasC = S.combs.n >= 1, mr = SIM.robotRate('spin'), want = mr && hasC ? 6 + Math.min(16, mr * 6) : 0; if (wheel) { wheel.t += dt; if (wheel.t > .12 && wheel.moved < .25) omega = damp(omega, 13, 2.2, dt); } if (want) omega = damp(omega, want, 1.6, dt); else if (!wheel && !key) omega *= Math.exp(-dt * 1.1);
    if (!hasC && !wheel) omega *= Math.exp(-dt * 1.5); spinA += omega * dt; basket.rotation.y = spinA; crankG.rotation.y = spinA; motor.visible = !!S.rb.spin; crankG.visible = !S.rb.spin;
    if (hasC && Math.abs(omega) > .4) { if (!want || wheel) SIM.crank(Math.abs(omega) * dt / TAU); if (Math.random() < Math.abs(omega) * dt * 1.6) { const a = Math.random() * TAU; drops.add({ p: drum.localToWorld(V3(Math.cos(a) * DR * .7, 1.3 + Math.random() * .6, Math.sin(a) * DR * .7)), v: V3(Math.cos(a) * 1.2, .4, Math.sin(a) * 1.2), g: 3, s: .7, amber: 1, life: .32 }); } }
    if (Math.abs(omega) > 23 && wheel) { fast += dt; if (fast > 1.6) SIM.badge('s_fast'); } else fast = Math.max(0, fast - dt); SND.whirl(hasC ? Math.abs(omega) : Math.abs(omega) * .4);
    setDrum(S.up.drum); combM.count = Math.min(SIM.drum().cap, Math.floor(S.combs.n)); if (drumPop > 0) { drumPop = Math.max(0, drumPop - dt * 1.8); const k = Math.sin(drumPop * Math.PI * 3) * drumPop * .09, b = narrow ? .92 : 1; drum.scale.set(b * (1 - k), b * (1 + k), b * (1 - k)); } drum.rotation.z = Math.sin(t * 40) * Math.min(.012, Math.abs(omega) * .0005);
    const wantL = hasC ? (S.rb.spin ? .45 : clamp(SIM.crankAt) * .6) : 0; lvl = damp(lvl, wantL + (flow > .05 ? .1 : 0), 4, dt); level.scale.y = .02 + lvl * .8; level.position.y = 1.0 + level.scale.y / 2; level.visible = lvl > .01;
    flow *= Math.exp(-dt * 1.5); if (S.rb.spin && hasC) flow = Math.max(flow, .5); stream.visible = flow > .05; const hb = funnel.visible, y0 = hb ? funnel.position.y - .5 : .68 * drum.scale.y, y1 = tierNow ? .27 : .1 + jlvl * .6, sw = .035 + Math.min(1, flow) * .045; stream.scale.set(sw * (1 + Math.sin(t * 9) * .12), y0 - y1, sw * (1 + Math.cos(t * 9) * .12)); stream.position.set(JP.x + Math.sin(t * 7) * .008, (y0 + y1) / 2, hb ? 0 : DP.z + (DR + .2) * drum.scale.z);
    /* one frame of honey is one jar: it fills in front of you, gets its lid and joins the others in the store */
    const fr = fillN = state === 'squeeze' ? Math.min(1, (1 - vol / vol0) / .93) : hb || !hasC ? 0 : S.rb.spin && mr > 1.5 ? .5 + .4 * Math.sin(t * 5) : SIM.spinAt, more = S.tank.n - tankN >= .99; tankN = S.tank.n;
    if (more && (jlvl > .35 || hopT > .9)) { hopT = 0; if (jlvl > .35) jlvl = 0; latch = 0; } if (fr < .05 && jlvl > .8 && latch < .9) latch += dt; else { latch = 0; jlvl = fr < jlvl - .5 ? 0 : damp(jlvl, fr, 9, dt); } jarHoney.scale.y = Math.max(.001, jlvl * .84); jarHoney.position.y = .04 + jlvl * .42; jarHoney.visible = jlvl > .01; if (sellPop > 0) sellPop -= dt * 2.4; const sp = 1 + Math.max(0, Math.sin(sellPop * Math.PI)) * .16; jar.scale.setScalar(.78); storeG.scale.set(2 - sp, sp, 2 - sp);
    const l = tierNow, cap = SIM.storeCap(), nj = Math.floor(Math.min(cap, S.tank.n) + .01); hopT = Math.min(9, hopT + dt / .55); hop.visible = !l && hopT < 1 && nj > 0; shown = Math.abs(S.tank.n - shown) > cap ? S.tank.n : damp(shown, l ? S.tank.n + (fr < 1 ? fr : 0) : nj - (hop.visible ? 1 : 0), l ? 4 : 14, dt);
    let lids = 0; storeM.wells.forEach(([x, z, r, y, h], i) => { const f = MODELS.wellFill(l, i, shown, cap, storeM.wells.length); O.position.set(x, y, z); O.rotation.set(0, 0, 0); O.scale.set(f > .01 ? r : 0, Math.max(.0001, h * f), f > .01 ? r : 0); O.updateMatrix(); storeW.setMatrixAt(i, O.matrix); if (!l && f > .99) { O.position.y = .42; O.scale.setScalar(1); O.updateMatrix(); lidW.setMatrixAt(lids++, O.matrix); } }); lidW.count = lids; lidW.instanceMatrix.needsUpdate = true; storeW.instanceMatrix.needsUpdate = true;
    if (hop.visible) { const k = ease(clamp(hopT)), [x, z] = storeM.wells[nj - 1]; hop.position.copy(JP).lerp(V3(CP.x + x, .05, CP.z + z), k).y += Math.sin(k * Math.PI) * .7; hop.scale.setScalar(lerp(1.95, 1, k)); }
    const rn = Math.min(14, SIM.rackCount()); if (rn > rackWas) rackIn = 1; rackWas = rn; rackIn = Math.max(0, rackIn - dt * 1.6); rackM.count = rn; for (let i = 0; i < rn; i++) { O.position.set((narrow ? -2.1 + i * .3 : -4.6 + i * .3) + (i === rn - 1 ? ease(rackIn) * (narrow ? 5 : 9) : 0), narrow ? 5.75 : 4.55, narrow && lined ? -2.6 : -1.6); O.rotation.set(0, 1.25, 0); O.scale.setScalar(.8); O.updateMatrix(); rackM.setMatrixAt(i, O.matrix); } rackM.instanceMatrix.needsUpdate = true;

    if (lined) runLine(dt, t); prosthetic(dt, t);
    if (S.rb.sell) { droneT += dt * clamp(SIM.robotRate('sell') * .6, .16, .55) * (S.tank.n >= 1 || droneT < .98 ? 1 : 0); if (droneT >= 1 && S.tank.n >= 1) droneT = 0; drone.visible = droneT < 1; const k = ease(clamp(droneT)); drone.position.set(lerp(CP.x, narrow ? 3.6 : 6.4, k), 1.1 + Math.sin(k * 2.2) * 2.6, lerp(CP.z, -.6, k)); drone.rotation.z = -.22 * Math.sin(k * Math.PI); drone.rot.forEach((r, i) => r.rotation.y += dt * 40 * (i % 2 ? 1 : -1)); } else drone.visible = false;
    crumbs.tick(dt); drops.tick(dt); coins.tick(dt);
  }
  /* ---- the robots' line, behind yours: its own frame, wax, blade and arms, in its own coordinates ---- */
  const BP = V3(), BY = () => LY + 2.25, REST = V3(-W / 2 - .1, H / 2 - .4, .75); let LY = 4;
  function placeBay() { // up behind the drum on a wide screen, above your frame on a phone
    if (!bay) buildBay(); bay.visible = lined; const k = narrow ? .62 : .7; BP.set(narrow ? 0 : 2.45, 0, -2.1); LY = (narrow ? 7.15 : 3.95) / k; bay.position.copy(BP); bay.scale.setScalar(k); line.home.position.set(0, LY, 0); line.home.rotation.x = -.12; line.home.updateMatrix(); if (lined) frameUp(BY());
  }
  function buildBay() {
    bay = new THREE.Group(); scene.add(bay); const w = MW / 2, h = MH / 2, G = new THREE.Group(), m = document.createElement('canvas'); m.width = w; m.height = h; const t = new THREE.CanvasTexture(m); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; const wm = wax.material.clone(); Object.assign(wm, { displacementMap: t, bumpMap: t, alphaMap: t });
    const fr = new THREE.Mesh(frameGeo, MAT.std), cm = new THREE.InstancedMesh(comb.geometry, combMat, cells.length), hn = new THREE.InstancedMesh(dropGeo, MAT.honey, cells.length), wx = new THREE.Mesh(new THREE.PlaneGeometry(W, H, 100, 58), wm), cu = new THREE.Mesh(curlGeos[0], curl.material); cm.instanceMatrix.copy(comb.instanceMatrix); for (const o of [fr, cm, hn, wx]) { o.receiveShadow = true; o.frustumCulled = false; } fr.castShadow = true; G.add(fr, cm, hn, wx); bay.add(G);
    line = { G, home: new THREE.Object3D(), c: m.getContext('2d'), w, h, t, wm, hn, wx, cu, state: 'empty', st: 0, u: 0, n: 0, on: [], pop: [], left: 0, p: V3().copy(REST), was: V3(), dir: 1, cd: 0, spin: 0, blade: null, tier: -1 }; cu.visible = false; line.home.matrixAutoUpdate = true; bay.add(line.home); line.home.add(cu);
  }
  function lineScrape(a, b, w) { // paint where the blade really went, so wax and steel always agree
    const L = line, X = v => (v / W + .5) * L.w, Y = v => (.5 - v / H) * L.h, d = Math.hypot(b.x - a.x, b.y - a.y); if (d < .001) return; const j = () => (Math.random() - .5) * .03, x0 = Math.min(a.x, b.x) - .02, x1 = Math.max(a.x, b.x) + .02, y0 = Math.min(a.y, b.y) - w / 2, y1 = Math.max(a.y, b.y) + w / 2; L.c.fillStyle = '#000'; L.c.beginPath(); L.c.moveTo(X(x0), Y(y0 + j())); L.c.lineTo(X(x1), Y(y0 + j())); L.c.lineTo(X(x1), Y(y1 + j())); L.c.lineTo(X(x0), Y(y1 + j())); L.c.fill(); L.t.needsUpdate = true;
    let n = 0; cells.forEach((k, i) => { if (!L.on[i] && k.x > x0 - A * .3 && k.x < x1 + A * .3 && k.y > y0 - A * .2 && k.y < y1 + A * .2) { L.on[i] = 1; L.pop[i] = .001; L.left--; n++; if (Math.random() < .4) crumbs.add({ p: line.G.localToWorld(V3(k.x, k.y, .16)), v: V3(L.dir + (Math.random() - .5), .8 + Math.random(), .5 + Math.random()), s: .4 + Math.random() * .6, floor: .03, life: 2.4 }); } });
    if (n) L.cd += d * .5 + n * .02; const r = Math.min(.34, .055 + Math.sqrt(L.cd) * .105); if (L.cd > .02) { L.cu.visible = true; L.r = r; L.spin += d / r; if (r >= .335) shed(); }
  }
  function shed() { // a finished roll of wax falls behind the bench
    const L = line, k = bay.scale.x; if (L.cu.visible && L.r > .1) { const m = new THREE.Mesh(L.cu.geometry, L.cu.material); m.castShadow = true; L.cu.getWorldPosition(m.position); L.cu.getWorldQuaternion(m.quaternion); m.scale.copy(L.cu.scale).multiplyScalar(k); scene.add(m); loose.push({ m, v: V3(L.dir * .8, 1, .7), w: V3(3 + Math.random() * 3, Math.random() - .5, Math.random() - .5), r: L.r * k, t: 0 }); if (loose.length > 18) loose[0].t = 99; } L.cu.visible = false; L.cd = 0; L.r = 0;
  }
  function runLine(dt, t) {
    const S = SIM.S, L = line, G = L.G, tier = Math.min(S.up.blade, S.eq.blade), w = SIM.M.blade * H, rate = Math.min(.55, SIM.robotRate('scrape') * 1.25), go = s => { L.state = s; L.st = 0; }; L.st += dt; if (api.autoT > 0) api.autoT -= dt;
    if (tier !== L.tier) { L.tier = tier; if (L.blade) L.home.remove(L.blade); L.blade = bladeMesh(tier); L.home.add(L.blade); L.blade.quaternion.copy(aim(L.dir)); }
    if (L.state === 'empty' && (S.rack.n >= 1 || api.autoT > 0)) { const p = S.rack.p || 0; L.wm.map = waxLook(p); L.wm.needsUpdate = true; capMask(L.c, L.w, L.h); L.t.needsUpdate = true; L.on = []; L.left = cells.length; L.u = 0; cells.forEach((k, i) => { L.pop[i] = 0; O.position.set(k.x, k.y, .02); O.rotation.set(0, 0, 0); O.scale.setScalar(.8); O.updateMatrix(); L.hn.setMatrixAt(i, O.matrix); }); L.hn.instanceMatrix.needsUpdate = true; go('enter'); }
    G.position.set(0, LY, 0); G.rotation.set(-.12, 0, 0); G.scale.setScalar(1); G.visible = L.state !== 'empty';
    if (L.state === 'enter') { const k = clamp(L.st / .5); G.position.x = (narrow ? 5.5 : 6) * (1 - k) ** 3; G.rotation.y = -(1 - k) * .3; if (k >= 1) go('scrape'); }
    const cut = L.state === 'scrape', start = path(0, w), aimAt = cut ? path(L.u, w) : L.state === 'done' ? L.p.clone().setZ(.45) : V3(start.x, start.y, .5); aimAt.z = cut ? .1 : aimAt.z; L.was.copy(L.p); const sw = cut ? L.u > 0 ? 26 : 9 : 5; for (const a of 'xyz') L.p[a] = damp(L.p[a], aimAt[a], sw, dt);
    if (cut) { // reach the comb, cut every row to its end, and only then let go
      const off = L.p.distanceTo(aimAt); if (L.u > 0 || off < .08) { const n = path(Math.min(1, L.u + rate * dt), w), d = Math.sign(n.x - aimAt.x); if (Math.abs(n.x - aimAt.x) > 1e-4 && d !== L.dir) { shed(); L.dir = d; } L.u = Math.min(1, L.u + rate * dt); lineScrape(L.was, L.p, w); }
      if (L.u >= 1 && off < .02) { if (L.left > 0) lineScrape(V3(-W / 2, 0, 0), V3(W / 2, 0, 0), H * 1.1); shed(); L.n++; L.dir = 1; go('done'); }
    }
    if (L.state === 'done' && L.st > .45) go('go');
    if (L.state === 'go') { const k = ease(clamp(L.st / .6)), s = bay.scale.x; if (SIM.hasDrum()) { G.position.set(lerp(0, (DP.x - BP.x) / s, k), lerp(LY, 2.6 / s, k) + Math.sin(k * Math.PI) * .8, lerp(0, (DP.z - BP.z) / s, k)); G.scale.setScalar(lerp(1, .2 / s, k)); } else G.position.x = 6 * k * k; if (k >= 1) { if (SIM.hasDrum()) SND.plop(); G.visible = false; go('empty'); } }
    let dirty = false; cells.forEach((k, i) => { if (L.pop[i] > 0 && L.pop[i] < 1) { const v = L.pop[i] = Math.min(1, L.pop[i] + dt * 3.4), e = 1 + Math.sin(v * Math.PI) * .42 * (1 - v * .4), z = lerp(.8, 1, v) * (1 + (e - 1) * .3); O.position.set(k.x, k.y, lerp(.02, .055, v)); O.rotation.set(0, 0, 0); O.scale.set(z, z, e); O.updateMatrix(); L.hn.setMatrixAt(i, O.matrix); dirty = true; } }); if (dirty) L.hn.instanceMatrix.needsUpdate = true;
    L.blade.position.copy(L.p); L.blade.plate.scale.x = w; L.blade.quaternion.slerp(aim(L.dir), 1 - Math.exp(-9 * dt));
    if (L.cu.visible) { L.cu.geometry = curlGeos[Math.min(3, Math.floor(L.r / .085))]; L.cu.scale.set(w * .97, L.r, L.r); L.cu.position.set(L.p.x + L.dir * L.r * .8, L.p.y, .13 + L.r * .95); L.cu.quaternion.setFromAxisAngle(V3(0, 0, 1), -L.dir * Math.PI / 2).multiply(q.setFromAxisAngle(V3(1, 0, 0), -L.spin)); }
    const lv = S.rb.scrape, na = lv >= 5 ? 2 : 1; while (arms.length < na) { const a = hangArm(); a.cart = trolley(); arms.push(a); } arms.forEach((a, i) => a.g.visible = a.cart.visible = i < na); moveArms(na, cut && L.u > 0, dt, t);
  }
  const aim = d => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(0, -d, 0), V3(d, 0, 0), V3(0, 0, 1))).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), Math.PI - .85));
  /* the trolleys share one beam, so they keep their order and a gap. The first arm holds the blade the whole time, the second
     cleans up behind it and folds itself away whenever the first needs the room */
  const GAP = 1.3, CLEAR = .62, segA = V3(), segB = V3();
  function apart(A, B) { // closest approach of two arms, joint to joint
    let d = 9; for (let i = 1; i < A.length - 1; i++) for (let j = 1; j < B.length - 1; j++) for (let m = 0; m <= 6; m++) { segA.lerpVectors(A[i], A[i + 1], m / 6); for (let n = 0; n <= 6; n++) d = Math.min(d, segA.distanceTo(segB.lerpVectors(B[j], B[j + 1], n / 6))); } return d;
  }
  function moveArms(na, work, dt, t) {
    const L = line, by = BY(), end = 2.05, a = arms[0], wx = clamp(L.p.x, -W / 2 - .3, W / 2 + .3), run = na > 1 ? end - GAP : end, G = L.home.matrix;
    a.x = damp(a.x === undefined ? -.9 : a.x, clamp(wx, -end, run), 12, dt); a.pos.copy(V3(0, .5, 0).applyQuaternion(L.blade.quaternion).add(L.p).applyMatrix4(G)); a.pose(V3(a.x, by, 1.75), a.pos); a.cart.position.set(a.x, by, 1.75);
    if (na < 2) return; const c = arms[1], want = work ? clamp(wx + 1.9, .2, end) : 1; c.x = Math.min(end, Math.max(a.x + GAP, damp(c.x === undefined ? end : c.x, want, 5, dt)));
    const busyAt = work ? V3(Math.max(c.x, wx + GAP), LY + L.p.y + .25 + Math.sin(t * 6) * .08, .6) : V3(c.x, LY + .8 + Math.sin(t * 1.4 + 1) * .05, .8), away = V3(c.x + 1.3, by - 1.3, 1.3), room = busyAt.x > W / 2 + .1 ? 1 : 0, base = V3(c.x, by, 1.75), p = V3(); let k = room; for (; k < 1; k += .2) { c.pose(base, p.lerpVectors(busyAt, away, k)); if (apart(a.J, c.J) > CLEAR + .12) break; }
    c.fold = damp(c.fold === undefined ? 1 : c.fold, Math.min(1, k), k > (c.fold || 0) ? 26 : 3, dt); c.pos.lerp(p.lerpVectors(busyAt, away, c.fold), 1 - Math.exp(-22 * dt)); c.pose(base, c.pos); for (let n = 0; n < 6 && apart(a.J, c.J) < CLEAR; n++) { c.pos.lerp(away, .35); c.pose(base, c.pos); } c.cart.position.copy(base);
  }
  /* ---- your own bionic arm: it reaches in from beside you and takes the handle when you let go ---- */
  let pro = null; const UP = V3(0, 1, 0), BONE = 3.3;
  function buildPro() {
    pro = new THREE.Group(); const shell = '#a9a3b8', core = '#33283f', hot = '#ffc42e', limb = (r0, r1) => { const b = new Build(); b.cyl(r1 * .55, r0 * .6, BONE, 18, core, 0, BONE / 2, 0); for (const [y, h, a, c] of [[.28, .3, r0, shell], [.62, .56, r0 * 1.04, shell], [1.32, .72, lerp(r0, r1, .45), shell], [2.12, .74, lerp(r0, r1, .8), shell], [2.62, .12, r1, '#d9286b']]) b.cyl(a * .93, a, h, 24, c, 0, y, 0); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; b.cyl(.028, .028, BONE * .8, 8, '#c9ced8', Math.cos(a) * r1 * .9, BONE * .48, Math.sin(a) * r1 * .9); } return b.mesh(MAT.gloss); };
    pro.a = limb(.25, .19); pro.b = limb(.185, .125); const e = new Build().sph(.205, core).cyl(.14, .14, .46, 22, hot, 0, 0, 0, 0, 0, Math.PI / 2).cyl(.08, .08, .5, 6, core, 0, 0, 0, 0, 0, Math.PI / 2); pro.e = e.mesh(MAT.gloss);
    const h = new Build(); h.sph(.13, core, 0, 0, -.3).rbox(.3, .4, .17, .06, shell, 0, 0, -.18).rbox(.2, .2, .04, .02, hot, 0, 0, -.275); for (let i = 0; i < 4; i++) { const y = -.15 + i * .1; for (const [a, l] of [[.15, .1], [1.2, .11], [2.3, .11], [3.3, .1]]) h.rbox(l, .078, .055, .02, a > 2 ? shell : core, Math.cos(a - .5) * .135, y, Math.sin(a - .5) * .135, 0, -(a - .5) + Math.PI / 2, 0); } h.rbox(.07, .24, .07, .025, shell, -.15, .02, -.05, 0, 0, .3); pro.h = h.mesh(MAT.gloss);
    pro.add(pro.a, pro.b, pro.e, pro.h); pro.k = 0; for (const o of [pro.a, pro.b, pro.e, pro.h]) o.castShadow = true; scene.add(pro);
  }
  function prosthetic(dt, t) {
    const own = SIM.S.up.bionic > 0; if (!own) { if (pro) pro.visible = false; return; } if (!pro) buildPro(); pro.k = damp(pro.k, bio ? 1 : 0, bio ? 7 : 5, dt); pro.visible = pro.k > .01; if (!pro.visible) return;
    F.updateMatrixWorld(); const wq = blade.getWorldQuaternion(new THREE.Quaternion()), grip = blade.localToWorld(V3(0, 1.08, 0)), park = V3(FP.x + (narrow ? 2.6 : 3.4), .2, 5.4); pro.h.position.lerpVectors(park, grip, ease(clamp(pro.k * 1.02))); pro.h.quaternion.copy(wq);
    const wrist = V3(0, 0, -.3).applyQuaternion(wq).add(pro.h.position), sh = V3(FP.x + (narrow ? 1.7 : 2.5) + blade.position.x * .4, (narrow ? -.9 : -1.1) + blade.position.y * .35, narrow ? 5.6 : 4.8), d = wrist.clone().sub(sh), L = Math.min(d.length(), BONE * 1.99); d.normalize(); const pole = V3(1, -.5, .2); pole.addScaledVector(d, -pole.dot(d)).normalize(); const el = sh.clone().addScaledVector(d, L / 2).addScaledVector(pole, Math.sqrt(Math.max(0, BONE * BONE - L * L / 4)));
    pro.a.position.copy(sh); pro.a.quaternion.setFromUnitVectors(UP, el.clone().sub(sh).normalize()); pro.b.position.copy(el); pro.b.quaternion.setFromUnitVectors(UP, wrist.clone().sub(el).normalize()); pro.b.scale.y = wrist.distanceTo(el) / BONE; pro.e.position.copy(el); pro.e.quaternion.copy(pro.b.quaternion);
  }
  /* what carries the arm: two steel columns behind the frame, bolted down, with braced arms reaching over it to a running beam */
  let gantry = null, gKey = '';
  function frameUp(by) {
    const k = narrow + '|' + by; if (k === gKey) return; gKey = k; if (gantry) { bay.remove(gantry); gantry.geometry.dispose(); }
    const b = new Build(), S1 = '#46505f', S2 = '#343b47', Y = '#ffc42e', hx = 2.5, zb = -.75, zf = 1.75, top = by + .31;
    for (const k of [-1, 1]) { const x = k * hx; b.rbox(.62, .09, .62, .02, S2, x, .045, zb); for (const i of [-1, 1]) for (const j of [-1, 1]) b.cyl(.04, .04, .06, 6, '#c9ced8', x + i * .23, .11, zb + j * .23);
      b.rbox(.3, top + .2, .07, .02, S1, x, (top + .2) / 2, zb - .14).rbox(.3, top + .2, .07, .02, S1, x, (top + .2) / 2, zb + .14).rbox(.09, top + .2, .26, .01, S2, x, (top + .2) / 2, zb); for (let i = 0; i < 4; i++) b.rbox(.31, .1, .36, .01, i % 2 ? '#2a1533' : Y, x, .5 + i * .1, zb);
      const L = zf - zb + .5; b.rbox(.26, .3, L, .03, Y, x, top + .33, zb + L / 2 - .2); const dz = 1.05, dy = 1.05, D = Math.hypot(dz, dy); b.rbox(.14, D, .14, .02, S1, x, top + .18 - dy / 2, zb + .1 + dz / 2, Math.atan2(dz, dy)); b.rbox(.34, .34, .06, .01, S2, x, top + .33, zb + L - .2); for (const i of [-1, 1]) b.cyl(.035, .035, .3, 8, '#c9ced8', x + i * .08, top + .33, zf - .02); }
    const w = hx * 2 + .7; b.rbox(w, .06, .4, .02, S1, 0, top + .15, zf).rbox(w, .2, .09, .01, S2, 0, top + .03, zf).rbox(w, .06, .4, .02, S1, 0, top - .09, zf); for (const k of [-1, 1]) b.rbox(.08, .34, .46, .02, '#d9286b', k * w / 2, top + .03, zf); b.rbox(hx * 2, .18, .16, .02, S1, 0, top + .02, zb); // the beam, its end stops and the tie at the back
    gantry = b.mesh(MAT.gloss); gantry.castShadow = gantry.receiveShadow = true; bay.add(gantry);
  }
  function trolley() { const b = new Build(), D = '#2b313b'; b.rbox(.86, .1, .74, .03, '#ffc42e', 0, .07, 0); for (const k of [-1, 1]) { b.rbox(.8, .3, .06, .02, D, 0, .24, k * .27); for (const i of [-1, 1]) b.cyl(.085, .085, .1, 16, '#c9ced8', i * .26, .33, k * .2, Math.PI / 2); } for (const i of [-1, 1]) for (const k of [-1, 1]) b.cyl(.04, .04, .05, 6, '#e8ebf0', i * .33, .0, k * .28); const m = b.mesh(MAT.gloss); m.castShadow = true; bay.add(m); return m; }
  /* the same industrial arm as outside, hung upside down from a trolley on that beam */
  function hangArm() {
    const q = 1.42, th = 1.02, P = MODELS.armParts('#ff7a1a', q), g = new THREE.Group(), o = { g, pos: V3(0, 3, 1) }; g.rotation.x = Math.PI; g.scale.setScalar(th); bay.add(g); const m = k => { const x = new THREE.Mesh(P[k].done ? P[k].done() : P[k], MAT.gloss); x.castShadow = true; return x; }, base = m('base'), tur = new THREE.Group(), lo = m('lower'), fo = m('fore'), wr = m('wrist'), tl = MODELS.TOOLS.vac(); tur.add(m('turret'), lo, fo); wr.add(new THREE.Mesh(tl.done ? tl.done() : tl, MAT.gloss)); g.add(base, tur, wr);
    o.pose = (b, tgt) => { g.position.copy(b); const v = V3((tgt.x - b.x) / th, -(tgt.y - b.y) / th, -(tgt.z + .45 * th - b.z) / th), yaw = Math.atan2(v.x, v.z), r = Math.hypot(v.x, v.z), s = MODELS.solve(Math.max(.05, r - .06), v.y - .74, q, q); tur.rotation.y = yaw; lo.position.set(0, .74, .06); lo.rotation.x = s.lower; fo.position.set(0, .74 + s.ey, .06 + s.ex); fo.rotation.x = s.fore; const R = .06 + s.tx; wr.position.set(Math.sin(yaw) * R, .74 + s.ty, Math.cos(yaw) * R); wr.rotation.x = -Math.PI / 2; const at = (R, y) => V3(b.x + Math.sin(yaw) * R * th, b.y - y * th, b.z - Math.cos(yaw) * R * th); o.J = [b.clone(), at(.06, .74), at(.06 + s.ex, .74 + s.ey), at(R, .74 + s.ty), tgt.clone()]; };
    return o;
  }
  SIM.on('auto', () => { api.autoT = 3; }); SIM.on('spun', () => { flow = 1; }); SIM.on('sell', e => { sellPop = 1; if (!scene.visible) return; const n = e.hand ? 16 : 2; for (let i = 0; i < n; i++) coins.add({ p: CP.clone().add(V3((Math.random() - .5) * .5, .9, 0)), v: V3((Math.random() - .5) * 3, 3 + Math.random() * 3.5, Math.random() * 1.6), s: 1, w: 12, floor: .05, life: 1.6 }); });
  Object.assign(api, { init, layout, update, down, move, up, setPlace, setKey(v) { key = v; if (!v) dropCurl(); if (v) { idle = 0; if (!cur && S0()) take(); } }, jarPos: () => CP.clone().add(V3(0, storeM.top + .3, 0)), spots: () => [JP.clone().add(V3(-.52, .5, 0)), CP.clone().add(V3(0, storeM.top + .08, 0)), DP.clone().add(V3(-DR * .5, 1 + DH + .3, 0).multiplyScalar(drum.scale.y)), FP.clone().add(V3(-W / 2 + .75, H / 2 + .2, .15))].map(v => v.project(cam)), framePos: () => FP.clone(), drumPos: drumTop, reset() { cur = null; state = 'empty'; dropCurl(); if (line) { line.state = 'empty'; line.cu.visible = false; } } });
  const S0 = () => SIM.rackCount() > 0;
  return api;
})();
