/* Humdinger: the rules. No DOM and no three.js, so tools/balance.cjs can play it headlessly. */
const SIM = (() => {
  const bus = {}, on = (e, f) => (bus[e] = bus[e] || []).push(f), emit = (e, d) => (bus[e] || []).forEach(f => f(d));
  const PL = DATA.planets, K = DATA.kinds, BIO = DATA.biomes, BEE = Object.fromEntries(DATA.bees.map(b => [b.id, b])), TOOL = Object.fromEntries(DATA.tools.map(b => [b.id, b]));
  const FILL_SECS = 20, geo = [];
  const G = i => geo[i] || (geo[i] = GEO.make(PL[i], i)), pool = () => ({ n: 0, v: 0 });

  function fresh() {
    return {
      ver: 2, t: 0, saved: Date.now(), cash: 0, wax: 0, jelly: 0, cur: 0, nid: 1, rate: 0,
      pl: PL.map(() => ({ open: false, own: [], b: [], est: {}, terra: [] })),
      sci: 0, form: 'raw', forms: {}, crave: 0, hx: Object.fromEntries(DATA.rooms.map(r => [r.id, 0])), rack: { n: 0, v: 0, p: 0 }, held: null, combs: pool(), tank: pool(),
      up: Object.fromEntries(DATA.tools.map(t => [t.id, 0])), rb: { scrape: 0, spin: 0, sell: 0 },
      bees: { honey: 1 }, team: ['honey'], deals: {}, tried: {}, buffs: {}, badges: {}, goal: 0, comb: 0, art: 0, artT: 0,
      cel: { n: 0, v: 0, hold: false },
      eq: { blade: 0, sq: 0, hand: false },
      mk: { push: 0, heat: 0, spring: 0, halt: 0, pos: null, n: 0, raids: 0, won: 0 },
      season: 0, seasonT: 0, year: 0, order: { need: 6, have: 0, done: false },
      st: { pulled: 0, hand: 0, spun: 0, sales: 0, smoked: 0, candles: 0, danced: 0, danceRow: 0, danceBest: 0, gold: 0, bred: 0, bear: 0, bearFed: 0, stung: 0, frames: 0, earned: 0,
        combo: 0, purist: 0, cat: 0, boop: 0, orb: 0, orders: 0, snow: 0, moved: 0, machined: 0, auto: 0, cells: 0, green: 0, heard: 0, pressed: 0, aged: 0, leaf: 0 },
      set: { sound: true, music: true, agent: true },
    };
  }
  let S = fresh(), M = {}, slow = 0, jellyCool = 0, agentT = 0, cafeT = 0, crankAt = 0, acc = { scrape: 0, spin: 0, sell: 0, bio: 0 };
  const T = { gold: 60, dance: 80, bear: 240, hear: 150 }, FORM = Object.fromEntries(DATA.formulas.map(f => [f.id, f])), R = { hear: null, gold: null, dance: null, bear: null, rate: 0 };
  const buff = id => (S.buffs[id] || 0) > S.t, inSeason = id => DATA.seasons[S.season].id === id;
  const at = (p, t) => S.pl[p]._at && S.pl[p]._at[t], byId = (p, id) => S.pl[p]._id && S.pl[p]._id[id];
  /* ---- terraforming: which tiles are alive, and how much air that makes ---- */
  const GREEN = {}; for (const k in BIO) { const B = BIO[k]; GREEN[k] = { ...B, green: 1, name: 'Living ' + B.name.toLowerCase(), honey: B.honey || 'Pioneer honey', fill: Math.max(1, B.fill || 0) * DATA.GREEN.fill, value: (B.value || 1) * DATA.GREEN.value, nohive: 0, ice: 0, pro: DATA.GREEN.pro, con: '' }; }
  const alive = (p, t) => { const q = S.pl[p]; return !!(q._t || (q._t = new Set(q.terra))).has(t); }, bio = (p, t) => { const k = G(p).tiles[t].b; return PL[p].space && alive(p, t) ? GREEN[k] : BIO[k]; };
  const green = p => PL[p].space && S.pl[p].terra.length ? S.pl[p].terra.length / G(p).tiles.length : 0, greenest = () => Math.max(...PL.map((_, p) => green(p)));
  const AIR0 = { air: DATA.NO_AIR }, AIRHOME = { air: 1 }, air = p => { if (!PL[p].space) return AIRHOME; const g = green(p); let a = AIR0; for (const x of DATA.air) if (g >= x.at) a = x; return a; };
  function terraform(p, t) { const q = S.pl[p]; if (alive(p, t)) return false; const a = air(p), b = q._at && q._at[t]; q.terra.push(t); q._t.add(t); S.st.green++; if (b) delete b._s; const n = air(p); if (n !== a) { q.b.forEach(x => delete x._s); emit('air', { p, a: n }); } emit('terra', { p, t }); return true; }
  const rooms = () => Object.values(S.hx).reduce((a, v) => a + v, 0), stage = (n = rooms()) => { let i = 0; DATA.stages.forEach((s, j) => { if (n >= s[0]) i = j; }); return i; }, rackMax = () => 40 + 40 * S.hx.loft;
  const SINK = { cash: 1, land: 1 };
  let counts = {}; // buildings of each kind, all planets
  const count = k => counts[k] || 0, plotsOwned = p => p === undefined ? S.pl.reduce((a, q) => a + q.own.length, 0) : S.pl[p].own.length;
  const estates = () => S.pl.reduce((a, q) => a + Object.keys(q.est).length, 0);
  const biomesUsed = () => { const s = new Set(); S.pl.forEach((q, p) => { if (!q.open) return; q.b.forEach(b => b.k === 'hive' && s.add(G(p).tiles[b.t].b)); for (const e in q.est) s.add(G(p).plots[e].main); }); return s.size; };
  const points = b => b.up ? Object.values(b.up).reduce((a, v) => a + v, 0) : 0;
  const bestTree = () => { let m = 0; S.pl.forEach(q => q.b.forEach(b => { if (K[b.k].moves || K[b.k].range) m = Math.max(m, points(b)); })); return m; };
  const spaceOpen = () => S.pl[1].open, placesOpen = () => S.pl.filter(p => p.open).length;
  const teamSize = () => 2 + (plotsOwned() >= 5 ? 1 : 0) + (plotsOwned() >= 20 ? 1 : 0) + (S.pl[1].open ? 1 : 0) + (S.pl[3].open ? 1 : 0);
  const effOf = (id, l = S.bees[id] || 1) => BEE[id].eff * (1 + .5 * (l - 1));

  function calc() {
    const b = {}; for (const id of S.team) b[BEE[id].stat] = (b[BEE[id].stat] || 0) + effOf(id);
    const fx = FORM[S.form].fx || {}, fl = S.forms[S.form] || 0, F = k => 1 + (fx[k] || 0) * fl, g = k => (1 + (b[k] || 0)) * F(k); let bd = 0; for (const d of DATA.badges) if (S.badges[d.id]) bd += d.secret ? .04 : .02;
    M = {
      fill: Math.pow(1.08, S.up.flowers) * g('fill') * (buff('rush') ? 4 : 1) * (buff('flow') ? 3 : 1) * (buff('c_fill') ? 2 : 1) * (inSeason('summer') ? 1.4 : 1),
      value: Math.pow(1.15, S.up.comb) * g('value'), robot: g('robot') * Math.pow(1.1, S.up.servo) * (buff('turbo') ? 3 : 1) * (buff('c_robot') ? 2 : 1),
      blade: Math.min(.95, DATA.blades[Math.min(S.up.blade, S.eq.blade)].w * g('blade') * (buff('slick') ? 1.7 : 1)), badge: 1 + bd,
      price: g('price') * (1 + bd) * (1 + S.art * .02) * (1 + count('sign') * .05) * (1 + .06 * S.hx.silo) * (1 + DATA.CRAVE_X * S.crave) * (buff('c_price') ? 1.6 : 1) * (inSeason('fall') ? 1.4 : 1) * g('all') * Math.pow(1.5, S.comb) * Math.pow(1.2, Object.keys(S.deals).length),
      cost: (1 - Math.min(.5, b.cost || 0)) * (inSeason('spring') ? .75 : 1), jelly: g('jelly') * (inSeason('winter') ? 2 : 1), gold: g('gold') * (inSeason('spring') ? 2 : 1), away: Math.min(1.5, .5 * g('away')), twice: b.twice || 0, calm: S.team.includes('sting'),
    };
    return M;
  }
  const wave = () => 1 + .33 * Math.sin(S.t / 19) + .14 * Math.sin(S.t / 6.1 + 1), demand = () => Math.max(.2, wave() + S.mk.push);
  /* the honey exchange: bet on the price, then help it along, until someone notices */
  const MK = DATA.MARKET, marketOpen = () => S.st.earned >= MK.open, income = s => Math.max(20, R.rate * s), schemeCost = id => Math.ceil(income(DATA.schemes.find(x => x.id === id).secs)), bribeCost = () => Math.ceil(income(MK.bribe)), stake = () => Math.floor(Math.min(S.cash * .25, income(MK.stake)));
  function betWorth() { const o = S.mk.pos; return o ? o.s * Math.max(0, 1 + o.d * (demand() - o.e)) : 0; }
  function bet(d) { const m = S.mk; if (!marketOpen() || m.halt > 0) return null; if (m.pos) { const v = betWorth(), r = { v, gain: v - m.pos.s }; if (v >= m.pos.s * 2) badge('s_inside'); if (r.gain > 0) m.won++; S.cash += v; m.pos = null; emit('bet', r); return r; } const s = stake(); if (!d || s < 1) return null; S.cash -= s; m.pos = { d, e: demand(), s }; return { s }; }
  function scheme(id) { const m = S.mk, x = DATA.schemes.find(y => y.id === id), c = schemeCost(id); if (!marketOpen() || m.halt > 0 || S.cash < c || x.id === 'hoard' && m.spring > 0) return false; S.cash -= c; m.push = Math.max(-2, Math.min(2, m.push + x.push)); m.heat += x.heat; m.n++; if (id === 'hoard') m.spring = MK.wait; emit('scheme', x); if (m.heat >= 100) raid(); return true; }
  function bribe() { const m = S.mk, c = bribeCost(); if (m.halt > 0 || m.heat < 15 || S.cash < c) return false; S.cash -= c; m.heat *= .4; return true; }
  function raid() { const m = S.mk, f = Math.min(S.cash * .1, income(60)), lost = m.pos ? m.pos.s : 0; S.cash -= f; Object.assign(m, { pos: null, push: 0, spring: 0, heat: 0, halt: MK.halt }); m.raids++; m.took = Math.floor(S.cel.n * .25); S.cel.n -= S.cel.n * .25; S.cel.v *= .75; emit('raid', f + lost); }
  function market(dt) { const m = S.mk; m.push *= Math.exp(-dt / MK.fade); m.heat = Math.max(0, m.heat - dt * MK.cool); m.halt = Math.max(0, m.halt - dt); if (m.spring > 0 && (m.spring -= dt) <= 0) { m.spring = 0; m.push = Math.min(2, m.push + MK.spring); emit('spring'); } }

  /* ---- one building's numbers: biome, its own tree, nearby helpers. Cached until something changes ---- */
  const NODE = {}; for (const k in DATA.trees) { NODE[k] = {}; DATA.trees[k].node.forEach(n => NODE[k][n.id] = n); (DATA.trees[k].cap || []).forEach(n => NODE[k][n.id] = { ...n, cap: 1, max: 1 }); }
  function stat(p, b) {
    if (b._s) return b._s; const k = K[b.k], B = b.t === undefined ? {} : bio(p, b.t), u = b.up || {}, s = { speed: B.speed || 1, range: k.range ? k.range + (B.range || 0) : 0, carry: k.carry || 0, value: k.mul || 1, cap: b.k === 'hive' ? 2 : k.tray || 8, pot: 1, yield: 1 };
    for (const id in u) { const n = NODE[b.k][id]; if (!n || !u[id]) continue; if (n.cap) { for (const q of ['speed', 'carry', 'value', 'pot', 'yield']) if (n[q]) s[q] *= n[q]; if (n.tray) s.cap *= n.tray; if (n.range) s.range += n.range; if (n.world) s.world = 1; } else if (id === 'range' || id === 'cap' || id === 'carry') s[id] += n.x * u[id]; else s[id] *= 1 + n.x * u[id]; }
    if (b.k === 'hive') { s.speed = s.speed === undefined ? 1 : s.speed / (B.speed || 1); s.heat = S.pl[p].b.some(h => h.k === 'heat' && covers(p, h, stat(p, h).range, b)); s.fill = s.heat ? Math.max(1, B.fill) : B.fill; s.bv = B.value; s.season = B.home;
      const hq = S.hx.glass && S.pl[p].b.find(h => h.k === 'hq'); if (hq && covers(p, hq, 2, b)) s.speed *= 1 + .3 * S.hx.glass;
      if (PL[p].space) { const a = air(p); let gl = 0; for (const h of S.pl[p].b) if (h.k === 'glass' && covers(p, h, stat(p, h).range, b)) gl = Math.max(gl, stat(p, h).pot); s.dome = gl; s.air = Math.max(gl ? gl + (B.green ? .3 : 0) : 0, B.green ? 1 : a.air); s.fill *= s.air * (a.fill || 1); s.bv *= a.value || 1; } }
    if (b.k === 'solar') s.pot *= B.sun || 1; else if (k.moves || k.makes || b.k === 'smoke' || b.k === 'push') { let sun = 0; for (const h of S.pl[p].b) if (h.k === 'solar' && covers(p, h, stat(p, h).range, b)) sun = Math.max(sun, stat(p, h).pot); s.sun = sun; s.speed *= 1 + .25 * sun; }
    if (b.k === 'dock') s.value *= B.sell || 1; return b._s = s;
  }
  const seasonFill = (p, s) => !PL[p].seasons || s.heat ? 1 : inSeason('winter') ? .5 : 1;
  const frameValue = (p, b) => { const s = stat(p, b); return PL[p].v * s.bv * (s.season === S.season ? 2 : 1) * s.value * M.value; };
  const hiveRate = (p, b) => { const s = stat(p, b); return M.fill * s.fill * s.speed * seasonFill(p, s) * (b.c > 0 ? 1 + .3 * (b.cp || 1) : 1) * (b.d > 0 ? 1 + .6 * (b.dp || 1) : 1) / FILL_SECS; };
  const makeRate = (p, b) => stat(p, b).speed * M.robot * (b.k === 'evader' ? 1 + .15 * S.up.blade : b.k === 'spin' ? 1 + .1 * S.up.drum : 1) * (b.k === 'terra' ? 1 + .3 * S.up.seed : b.k === 'ice' ? bio(p, b.t).ice || 1 : 1) / K[b.k].secs;
  const armSecs = (p, b) => K[b.k].secs / (stat(p, b).speed * M.robot);

  /* ---- topology: who can reach whom ---- */
  function rewire(p) {
    const q = S.pl[p], g = G(p); q._at = {}; q._id = {}; for (const b of q.b) { delete b._s; delete b._done; if (b.t !== undefined) for (const c of cells(b)) q._at[c] = b; q._id[b.id] = b; }
    q._own = new Set(q.own); q._hives = q.b.filter(b => b.k === 'hive'); q._make = q.b.filter(b => K[b.k].makes); q._arms = q.b.filter(b => K[b.k].moves || b.k === 'smoke' || b.k === 'push'); q._labs = q.b.filter(b => b.k === 'lab'); q._lines = q.b.filter(b => b.k === 'line'); q._t = new Set(q.terra);
    const hq = q.b.find(b => b.k === 'hq'), N = q._nest = q._nest || []; N.length = Math.min(N.length, S.hx.nest); while (N.length < S.hx.nest) N.push({ id: 'n' + N.length, k: 'nest', job: null, p: 0 }); if (hq) for (const a of N) { delete a._s; a.t = hq.t; a.x = hq.x; q._arms.push(a); } // the house's own drones
    for (const a of q._arms) { const near = [...new Set(reach(p, a, stat(p, a).range).map(t => q._at[t]).filter(Boolean))]; if (a.k === 'nest') near.unshift(hq); a._src = near.filter(b => b.k === 'hive' || K[b.k].makes && !SINK[K[b.k].makes[1]]); a._dst = near.filter(b => b.k === 'hq' || K[b.k].makes); a._hv = near.filter(b => b.k === 'hive'); if (a.job && (!q._id[a.job.a] || a.job.b && !q._id[a.job.b])) { a.job = null; } }
    q.b = q.b.filter(b => b.k !== 'line' || q._id[b.a] && q._id[b.b]); q._lines = q.b.filter(b => b.k === 'line');
    counts = {}; S.pl.forEach(r => r.b.forEach(b => counts[b.k] = (counts[b.k] || 0) + 1)); q._est = null; q._ver = (q._ver || 0) + 1; calc(); emit('wire', p);
  }
  const outType = b => b.k === 'hive' ? 'frame' : K[b.k].makes && !SINK[K[b.k].makes[1]] ? K[b.k].makes[1] : null, outN = b => b.k === 'hive' ? b.r : b.o ? b.o.n : 0;
  function room(p, b, ty) { if (b.k === 'hq') return ty === 'ice' ? 0 : ty === 'frame' ? rackMax() - S.rack.n : 400; return K[b.k].makes && K[b.k].makes[0] === ty ? stat(p, b).cap - b.i.n - (b._inc || 0) : 0; }
  function take(p, b, n) { if (b.k === 'hive') { n = Math.min(n, b.r); b.r -= n; let v = 0; for (let i = 0; i < n; i++) v += frameValue(p, b); if (b.up && b.up.royal && jellyCool <= 0 && Math.random() < .05) { jellyCool = 20; jelly(Math.ceil(M.jelly)); } S.st.pulled += n; return { n, v }; } n = Math.min(n, Math.floor(b.o.n)); const v = b.o.n ? b.o.v * n / b.o.n : 0; b.o.n -= n; b.o.v -= v; return { n, v }; }
  function give(p, b, ty, it) { if (b.k === 'hq') { const d = ty === 'frame' ? S.rack : ty === 'comb' ? S.combs : S.tank; d.n += it.n; d.v += it.v; if (ty === 'frame') S.rack.p = p; } else { b.i.n += it.n; b.i.v += it.v; } }

  function tickArm(p, a, dt) {
    const secs = armSecs(p, a); if (K[a.k].moves) {
      let left = dt; for (let g = 0; g < 6 && left > 0; g++) {
        if (!a.job) { a._cd = (a._cd || 0) - left; if (a._cd > 0) return; const j = pickJob(p, a); if (!j) { a._cd = .25 + Math.random() * .1; return; } a.job = j; a.p = 0; }
        const need = (1 - a.p) * secs, d = Math.min(left, need); a.p += d / secs; left -= d; const j = a.job, A = S.pl[p]._id[j.a], B = S.pl[p]._id[j.b];
        if (!j.n && a.p >= .4) { const it = A ? take(p, A, j.w) : { n: 0, v: 0 }; if (A) A._out = 0; if (!it.n) { if (B) B._inc = Math.max(0, (B._inc || 0) - j.w); a.job = null; continue; } if (B) B._inc = Math.max(0, (B._inc || 0) - (j.w - it.n)); j.n = it.n; j.v = it.v; emit('grab', { p, a, A, ty: j.ty }); }
        if (a.p >= .999) { if (B) { give(p, B, j.ty, j); B._inc = Math.max(0, (B._inc || 0) - j.n); } S.st.moved += j.n; a.last = [j.a, j.b]; a.job = null; }
      }
    } else { // smoker and pollinator do the rounds
      if (!a._hv.length) return; a.p = (a.p || 0) + dt / secs; if (a.p >= 1) { a.p = 0; const h = a._hv[(a.vi || 0) % a._hv.length], st = stat(p, a); if (a.k === 'smoke') { h.c = 30; h.m = 0; h.cp = st.pot; } else { h.d = 40; h.dp = st.pot; } a.vi = ((a.vi || 0) + 1) % a._hv.length; emit('serve', { p, a, h }); }
    }
  }
  function pickJob(p, a) { // downstream first, so nothing backs up; the Honey House only gets what no machine wants
    const cap = stat(p, a).carry; for (const ty of ['ice', 'jar', 'comb', 'frame']) {
      let A = null, best = 0; for (const s of a._src) if (outType(s) === ty) { const n = outN(s) - (s._out || 0); if (n >= 1 && n > best) { best = n; A = s; } } if (!A) continue;
      let B = null, br = 0; for (const d of a._dst) if (d.k !== 'hq' && d !== A) { const r = room(p, d, ty); if (r >= 1 && r > br) { br = r; B = d; } } if (!B) { const machine = a._dst.some(d => d.k !== 'hq' && K[d.k].makes[0] === ty), h = a._dst.find(d => d.k === 'hq'); if (h && !machine && room(p, h, ty) >= 1) { B = h; br = room(p, h, ty); } } if (!B) continue;
      const w = Math.min(cap, Math.floor(best), Math.floor(br)); B._inc = (B._inc || 0) + w; A._out = (A._out || 0) + w; return { a: A.id, b: B.id, ty, w, n: 0, v: 0 };
    } return null;
  }
  function tickLine(p, l, dt) {
    const q = S.pl[p], A = q._id[l.a], B = q._id[l.b]; if (!A || !B) return; const sp = (1.5 * (1 + .6 * ((l.up && l.up.speed) || 0))) * Math.sqrt(M.robot) * dt; l.q = l.q || [];
    for (const it of l.q) it.x += sp / l.len; while (l.q.length && l.q[0].x >= 1) { if (room(p, B, l.q[0].ty) + (B.k === 'hq' ? 0 : l.q[0].n) < l.q[0].n) { l.q[0].x = 1; break; } const it = l.q.shift(); B._inc = Math.max(0, (B._inc || 0) - it.n); give(p, B, it.ty, it); S.st.moved += it.n; }
    for (let i = 1; i < l.q.length; i++) l.q[i].x = Math.min(l.q[i].x, l.q[i - 1].x - .55 / l.len); const ty = outType(A), last = l.q[l.q.length - 1]; if (ty && ty !== 'cash' && outN(A) >= 1 && (!last || last.x > .6 / l.len) && room(p, B, ty) >= 1) { const it = take(p, A, 1 + Math.floor(M.robot / 4)); if (it.n) { B._inc = (B._inc || 0) + it.n; l.q.push({ ty, n: it.n, v: it.v, x: 0 }); } }
  }
  let got = 0, kept = 0, keepR = 0;
  /* ---- the cellar: jars wait here for a better price ---- */
  const cellCap = (l = S.hx.cellar) => l ? DATA.CELLAR * Math.pow(4, l - 1) : 0, cellFull = () => S.cel.n >= cellCap() - .01;
  function stow(n, v, byHand) { const c = S.cel; if (!byHand && !c.hold || n <= 0) return 0; const k = clamp01((cellCap() - c.n) / n); if (k <= 0) return 0; c.n += n * k; c.v += v * k; if (!byHand) kept += v * k * M.price; return k; } // the share that fitted
  const clamp01 = x => Math.max(0, Math.min(1, x)), cellWorth = (part = 1) => S.cel.v * part * M.price * demand();
  function store() { const t = S.tank, n = Math.floor(t.n), k = n < 1 ? 0 : stow(t.n, t.v, true), put = t.n * k; if (!k) return 0; t.n -= put; t.v *= 1 - k; if (t.n < 1) { t.n = 0; t.v = 0; } emit('store', put); return put; }
  function uncork(part = 1) { // a big sale moves the market against you
    const c = S.cel; if (c.n < 1) return 0; const n = c.n * part, d = demand(), v = cellWorth(part); c.n -= n; c.v *= 1 - part; if (c.n < 1) { c.n = 0; c.v = 0; } earn(v); S.st.sales++; if (d >= 1.5 && n >= 50) S.st.aged++; if (wave() > 1.4) badge('s_peak'); S.mk.push -= Math.min(.35, .35 * n / cellCap()); emit('uncork', { n, v, d }); return v;
  }
  function tickMake(p, b, dt) {
    const s = stat(p, b), k = K[b.k];
    if (b.k === 'ice') { if (b.o.n >= s.cap) { b.a = 0; return; } b.a = 1; b.w = (b.w || 0) + makeRate(p, b) * dt; if (b.w >= 1) { const n = Math.floor(b.w); b.w -= n; b.o.n = Math.min(s.cap, b.o.n + n); } return; }
    if (b.k === 'terra' && b._done === S.pl[p].terra.length) { b.a = 0; return; }
    if (b.i.n < 1) { b.a = 0; return; } if (b.o && b.o.n >= s.cap) return; b.w = (b.w || 0) + makeRate(p, b) * dt; b.a = 1; if (b.w < 1) return; let n = Math.min(Math.floor(b.w), Math.floor(b.i.n)); b.w = Math.min(1, b.w - n); const v = b.i.v * n / b.i.n * s.value; b.i.v -= b.i.v * n / b.i.n; b.i.n -= n; if (b.k === 'terra') { for (let i = 0; i < n * s.yield; i++) { const t = dead(p, b, s); if (t < 0) { b._done = S.pl[p].terra.length; break; } b._to = t; terraform(p, t); } return; } S.st.machined += n;
    if (k.makes[1] === 'cash') { const kp = stow(n, v), c = v * (1 - kp) * M.price * Math.max(1, demand()); earn(c); got += c; S.st.auto += n; S.st.sales++; b._sold = S.t; emit('dock', { p, b, c, kept: n * kp }); } else { let m = n; if (k.makes[1] === 'comb') { if (M.twice) for (let i = 0; i < n; i++) if (Math.random() < M.twice) m++; frames(n); S.wax += .3 * n; } b.o.n += n; b.o.v += v * m / n; }
  }
  function dead(p, b, s = stat(p, b)) { // the nearest tile this terraformer can still bring to life
    const g = G(p), near = [...cells(b), ...reach(p, b, s.range)].find(t => !alive(p, t)); if (near !== undefined) return near; if (!s.world) return -1;
    const o = g.tiles[b.t].p; let best = -1, bd = -2; for (const T of g.tiles) { const d = T.p[0] * o[0] + T.p[1] * o[1] + T.p[2] * o[2]; if (d > bd && !alive(p, T.i)) { bd = d; best = T.i; } } return best;
  }
  function estatesGrow(p, dt) { // tall Combglomerates green their own plot
    const q = S.pl[p], g = G(p), L = Object.keys(q.est).filter(i => q.est[i] >= 3 && g.plots[i].tiles.some(t => !alive(p, t))); if (!L.length) return; q._gr = (q._gr || 0) + dt * L.length * (1 + .3 * S.up.seed) / 16; while (q._gr >= 1) { q._gr--; const i = L[Math.floor(Math.random() * L.length)], t = g.plots[i].tiles.find(t => !alive(p, t)); if (t !== undefined) terraform(p, t); }
  }
  function frames(n) { S.st.frames += n; const o = S.order; o.have += n; if (!o.done && o.have >= o.need) { o.done = true; S.st.orders++; const j = 2 + placesOpen() + Math.floor(plotsOwned() / 10); S.jelly += j; emit('order', j); } }

  /* ---- a Combglomerate is worth what its tiles would earn, run well ---- */
  function estateBase(p, i, raw) { const g = G(p), A = raw ? AIRHOME : air(p); return (A.fill || 1) * (A.value || 1) * g.plots[i].tiles.reduce((a, t) => { const B = raw ? BIO[g.tiles[t].b] : bio(p, t); return a + (B.nohive ? B.water ? .35 : .5 : B.fill * B.value * (B.speed || 1)); }, 0) * PL[p].v / FILL_SECS * .8; }
  const estateRate = (p, i, l = S.pl[p].est[i]) => estateBase(p, i) * Math.pow(1.6, l - 1) * M.fill * M.value * Math.sqrt(M.robot) * M.price * (PL[p].seasons && inSeason('winter') ? .8 : 1);
  const estateCost = (p, i) => { const l = S.pl[p].est[i] || 0; return Math.ceil(estateBase(p, i, 1) * (l ? 420 * Math.pow(2.5, l) : 1900 * Math.pow(1.13, estates())) * M.cost); };

  /* ---- prices ---- */
  const scale = p => PL[p].gear || 1, onPlanet = (p, k) => S.pl[p].b.reduce((a, b) => a + (b.k === k), 0);
  const kindCost = (k, p = S.cur, extra = 0) => Math.ceil(K[k].base * Math.pow(K[k].g, Math.max(0, onPlanet(p, k) + extra - (k === 'hive' ? 1 : 0))) * scale(p) * (k === 'hive' ? M.cost : 1));
  const nodeCost = (p, b, id) => { const n = NODE[b.k][id], l = (b.up && b.up[id]) || 0; if (b.k === 'hq') return Math.ceil(n.base * Math.pow(3.1, S.rb[id])); return Math.ceil(Math.max(40, K[b.k].base * 1.6) * n.k * Math.pow(2.3, l) * scale(p)); };
  const plotCost = (p, i) => { const g = G(p), q = g.plots[i]; return Math.ceil((PL[p].plot || PL[p].v * 26) * Math.pow(p ? 1.13 : 1.135, S.pl[p].own.length - 1) * (.8 + q.far * .1) * (q.main === 'ocean' ? .6 : 1)); };
  const toolCost = id => Math.ceil(TOOL[id].base * Math.pow(TOOL[id].k, S.up[id]) * (1 - .07 * S.hx.office)), ROOM = Object.fromEntries(DATA.rooms.map(r => [r.id, r])), roomCost = id => Math.ceil(ROOM[id].base * Math.pow(ROOM[id].k, S.hx[id])), candleCost = () => Math.round(18 * Math.pow(1.18, Math.min(30, plotsOwned() - 1)));
  const combCost = () => DATA.comb.base * Math.pow(DATA.comb.k, S.comb), beeCost = id => BEE[id].buy !== undefined ? BEE[id].buy : 0, beeLevelCost = id => Math.round(BEE[id].tier * 3 * Math.pow(1.9, S.bees[id] - 1));
  const forSale = p => { const g = G(p), q = S.pl[p], s = new Set(); q.own.forEach(i => g.plots[i].nb.forEach(j => { if (!q._own.has(j)) s.add(j); })); return [...s]; };
  const unlocked = k => plotsOwned() >= (K[k].plots || 0), bulkOpen = k => plotsOwned() >= DATA.bulk[k].plots;

  const ownsAll = p => S.pl[p].open && S.pl[p].own.length >= G(p).plots.length;
  function pay(c) { if (S.cash < c) return false; S.cash -= c; return true; }
  function earn(v) { S.cash += v; S.st.earned += v; }
  function jelly(n) { S.jelly += n; emit('jelly', n); }
  function badge(id) { if (S.badges[id]) return; S.badges[id] = Date.now(); S.jelly += 3; calc(); emit('badge', DATA.badges.find(b => b.id === id)); }
  function addBuff(id, secs) { S.buffs[id] = Math.max(S.t, S.buffs[id] || 0) + secs; calc(); emit('buff', id); }

  /* ---- building ---- */
  /* ---- footprints: some buildings stand on 2, 3 or 7 hexagons. t is the tile you tapped, x the others ---- */
  const cells = b => b.x ? [b.t, ...b.x] : [b.t], sizeOf = k => K[k].size || 1;
  function ring(g, t) { // neighbours in order round the tile
    g._ring = g._ring || {}; if (g._ring[t]) return g._ring[t]; const u = g.tiles[t].p, e = GEO.tangent(u), f = GEO.cross(u, e); return g._ring[t] = g.nb[t].map(j => [Math.atan2(GEO.dot(g.tiles[j].p, f), GEO.dot(g.tiles[j].p, e)), j]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  }
  function foot(k, t, p = S.cur, moving, rot = 0, n = sizeOf(k)) { // the tiles it would take, or null. rot picks between the ways it fits
    if (n === 1) return [t]; const g = G(p), R = ring(g, t), ok = j => !whyTile(k, j, p, moving), L = []; if (!ok(t)) return null; if (n === 7) return R.every(ok) ? [t, ...R] : null;
    R.forEach((j, i) => { const c = n === 2 ? [t, j] : [t, j, R[(i + 1) % R.length]]; if (c.every(ok)) { const h = c.map(x => g.tiles[x].h); L.push([Math.max(...h) - Math.min(...h), c]); } }); if (!L.length) return null; L.sort((a, b) => a[0] - b[0]); return L[rot % L.length][1]; // level ground first
  }
  function reach(p, b, r) { const g = G(p); if (!b.x) return GEO.within(g, b.t, r); const own = new Set(cells(b)), out = new Set(); cells(b).forEach(c => GEO.within(g, c, r).forEach(t => own.has(t) || out.add(t))); return [...out]; }
  const covers = (p, h, r, b) => cells(h).some(c => cells(b).some(d => c === d || GEO.within(G(p), c, r).includes(d))), apart = (p, a, b) => Math.min(...cells(a).flatMap(c => cells(b).map(d => GEO.steps(G(p), c, d, 12))));
  function growHouse(p, n) { const q = S.pl[p], b = q.b.find(x => x.k === 'hq'); if (!b || cells(b).length >= n) return; for (const t of cells(b)) { const f = foot('hq', t, p, b, 0, n); if (f && cells(b).every(c => f.includes(c))) { b.t = t; b.x = f.filter(x => x !== t); return rewire(p); } } }
  function why(k, t, p = S.cur, moving) { return whyTile(k, t, p, moving) || (foot(k, t, p, moving) ? '' : `Needs ${sizeOf(k)} free tiles together`); }
  function whyTile(k, t, p = S.cur, moving) { // a reason you cannot, or ''
    const g = G(p), q = S.pl[p], T = g.tiles[t], B = bio(p, t); if (K[k].space && !PL[p].space) return 'Only works in space'; if (!q._own.has(T.plot)) return 'Not your land yet'; if (q.est[T.plot]) return 'That is a Combglomerate'; if (q._at[t] && q._at[t] !== moving) return 'Taken'; if (B.water && !S.up.offshore) return 'Needs Offshore accounts, in the Office'; if (k === 'hive' && B.nohive) return `No hives in ${B.name.toLowerCase()}`; return '';
  }
  function add(p, k, t) { const b = { id: S.nid++, k, t }; if (k === 'hive') Object.assign(b, { f: .2, r: 0, m: 0, c: 0 }); if (K[k].makes) { b.i = pool(); b.o = SINK[K[k].makes[1]] ? null : pool(); } S.pl[p].b.push(b); return b; }
  const idle = p => [...S.pl[p].b, ...S.pl[p]._nest || []].forEach(x => { x._inc = x._out = 0; if (x.job) x.job = null; }); // every arm drops what it was doing
  const grant = () => S.pl.some(q => (q._labs || []).some(b => b.up && b.up.grant)) ? .8 : 1, formCost = (id, l = S.forms[id] || 0) => Math.ceil(FORM[id].cost * Math.pow(2, l) * grant()), craveCost = () => S.crave < 6 ? Math.ceil(DATA.crave[S.crave + 1].cost * grant()) : 0;
  const labRate = (p, b) => stat(p, b).speed / K.lab.secs, sciRate = () => S.pl.reduce((a, q, p) => q.open ? q._labs.reduce((x, b) => x + labRate(p, b), a) : a, 0);
  const fine = () => Math.min(S.cash * .08, Math.max(20, R.rate * 60));
  function answer(id) { // the hearing: blame, pay or leaf
    if (!R.hear) return null; const f = fine(); if (id === 'leaf' && S.jelly < 6) return null; R.hear = null; S.st.heard++; T.hear = (200 + Math.random() * 120) / Math.max(1, S.crave * .5); let r;
    if (id === 'leaf') { S.jelly -= 6; S.st.leaf++; T.hear = 700; r = { ok: 1, text: 'The leaf tested very well' }; } else if (id === 'pay') { S.cash -= f; r = { fine: f, text: 'Filed under marketing' }; } else if (Math.random() < .5) r = { ok: 1, text: 'The bees declined to comment' }; else { S.cash -= f * 2; r = { fine: f * 2, text: 'A bee testified' }; } emit('heard', r); return r;
  }
  const build = {
    form(id) { const f = FORM[id], l = S.forms[id] || 0, c = formCost(id); if (!f.cost || l >= DATA.FORM_MAX || f.space && !spaceOpen() || S.sci < c) return false; S.sci -= c; S.forms[id] = l + 1; if (!l) S.form = id; calc(); emit('form', { id, l: l + 1 }); return true; },
    pour(id) { if (id !== 'raw' && !S.forms[id]) return false; S.form = id; calc(); return true; },
    craveUp() { const c = craveCost(); if (S.crave >= 6 || S.sci < c) return false; S.sci -= c; S.crave++; calc(); emit('crave', S.crave); return true; },
    craveDown() { if (!S.crave) return false; S.crave--; calc(); return true; },
    room(id) { if (S.hx[id] >= ROOM[id].max || !pay(roomCost(id))) return false; const a = stage(); S.hx[id]++; S.pl.forEach((q, p) => { if (!q.open) return; growHouse(p, stage() > 3 ? 7 : 3); rewire(p); }); emit('room', { id, stage: stage(), up: stage() > a }); return true; },
    place(k, t, rot) { const p = S.cur; if (!unlocked(k)) return 'Own more land first'; const w = why(k, t); if (w) return w; if (!pay(kindCost(k))) return 'Not enough cash'; const f = foot(k, t, p, null, rot), b = add(p, k, t); if (f.length > 1) b.x = f.slice(1); rewire(p); emit('built', { p, b }); return b; },
    line(a, b) { const p = S.cur, A = byId(p, a), B = byId(p, b); if (!A || !B || A === B) return 'Pick two different buildings'; const ty = outType(A); if (!ty) return 'Nothing comes out of that one'; if (!(B.k === 'hq' && ty !== 'ice' || K[B.k].makes && K[B.k].makes[0] === ty)) return `${K[B.k].name} does not take ${DATA.items[ty]}`; const len = apart(p, A, B); if (len > DATA.LINE_MAX) return 'Too far: 6 tiles max'; if (S.pl[p]._lines.some(l => l.a === a && l.b === b)) return 'Already connected'; if (!pay(kindCost('line') * len)) return 'Not enough cash'; const l = { id: S.nid++, k: 'line', a, b, len, q: [] }; S.pl[p].b.push(l); rewire(p); emit('built', { p, b: l }); return l; },
    move(id, t, rot) { const p = S.cur, b = byId(p, id); if (!b) return 'Gone'; const w = why(b.k, t, p, b); if (w) return w; const f = foot(b.k, t, p, b, rot, cells(b).length) || foot(b.k, t, p, b, rot); b.t = t; if (f.length > 1) b.x = f.slice(1); else delete b.x; b.job = null; idle(p); S.pl[p].b = S.pl[p].b.filter(l => { if (l.k !== 'line' || l.a !== id && l.b !== id) return true; l.len = apart(p, byId(p, l.a), byId(p, l.b)); return l.len <= DATA.LINE_MAX; }); rewire(p); emit('built', { p, b }); return b; },
    refund(p, b) { let v = b.k === 'line' ? kindCost('line', p, -1) * b.len : kindCost(b.k, p, -1); if (b.up) for (const id in b.up) { const l = b.up[id]; for (let i = 0; i < l; i++) v += nodeCost(p, { ...b, up: { [id]: i } }, id); } return Math.floor(v * .7); },
    remove(id, p = S.cur) { const b = byId(p, id); if (!b || b.k === 'hq') return false; const v = build.refund(p, b); S.cash += v; S.pl[p].b = S.pl[p].b.filter(x => x !== b); idle(p); rewire(p); emit('sold', v); return true; },
    up(id, node, all) { const p = S.cur, b = byId(p, id); if (!b) return false; if (b.k === 'hq') { if (S.rb[node] >= 8 || !pay(nodeCost(p, b, node))) return false; S.rb[node]++; emit('up', { p, b }); return true; }
      const list = all ? S.pl[p].b.filter(x => x.k === b.k && (((x.up || {})[node]) || 0) <= (((b.up || {})[node]) || 0)).sort((x, y) => (x === b ? -1 : y === b ? 1 : 0)) : [b]; let n = 0; for (const x of list) if (canUp(p, x, node) && pay(nodeCost(p, x, node))) { x.up = x.up || {}; x.up[node] = (x.up[node] || 0) + 1; n++; } if (n) { rewire(p); emit('up', { p, b, n }); } return n > 0; },
    cellPlan(t) { // an arm in the middle, six useful neighbours round it. Without air one hive makes way for a greenhouse
      const p = S.cur, g = G(p), dome = air(p).air < 1; if (why('grab', t)) return null; const free = g.nb[t].filter(j => !why('dock', j)); const hv = free.filter(j => !bio(p, j).nohive).sort((a, b) => { const s = x => { const B = bio(p, x); return B.fill * B.value; }; return s(b) - s(a); }).slice(0, dome ? 2 : 3), rest = free.filter(j => !hv.includes(j)); if (hv.length < 2 || rest.length < (dome ? 4 : 3)) return null; return [['grab', t], ...hv.map(j => ['hive', j]), ['evader', rest[0]], ['spin', rest[1]], ['dock', rest[2]], ...(dome ? [['glass', rest[3]]] : [])];
    },
    cellKinds: () => air(S.cur).air < 1 ? ['grab', 'hive', 'hive', 'evader', 'spin', 'dock', 'glass'] : ['grab', 'hive', 'hive', 'hive', 'evader', 'spin', 'dock'],
    cellCost(plan) { const n = {}; return plan.reduce((a, [k]) => { n[k] = (n[k] || 0) + 1; return a + kindCost(k, S.cur, n[k] - 1); }, 0); },
    cell(t) { const plan = build.cellPlan(t); if (!plan) return 'Needs 6 free tiles round it'; if (!pay(build.cellCost(plan))) return 'Not enough cash'; plan.forEach(([k, j]) => add(S.cur, k, j)); S.st.cells++; rewire(S.cur); emit('cell', { t, plan }); return true; },
    plot(i, p = S.cur) { if (S.pl[p]._own.has(i) || !forSale(p).includes(i) || !pay(plotCost(p, i))) return false; S.pl[p].own.push(i); rewire(p); emit('plot', { p, i }); return true; },
    plots(list, p = S.cur) { let n = 0; for (const i of list) if (build.plot(i, p)) n++; return n; }, // buy a swath of land in one go
    estates(budget = S.cash) { const p = S.cur, q = S.pl[p]; let n = 0; for (let k = 0; k < 400; k++) { let b = null; for (const i of q.own) { if (i === G(p).home || (q.est[i] || 0) >= DATA.ESTATE_MAX) continue; const has = q.b.some(x => x.t !== undefined && cells(x).some(c => G(p).tiles[c].plot === i)); if (!q.est[i] && has) continue; const c = estateCost(p, i); if (!b || c < b[0]) b = [c, i]; } if (!b || b[0] > budget || b[0] > S.cash) break; budget -= b[0]; if (!build.estate(b[1])) break; n++; } return n; }, // cheapest first, never over a plot you built on by hand
    cells(i) { let n = 0; const p = S.cur; for (const t of G(p).plots[i].tiles) { const pl = build.cellPlan(t); if (pl && S.cash >= build.cellCost(pl)) { if (build.cell(t) === true) n++; } } return n; },
    estate(i) { const p = S.cur, q = S.pl[p]; if (!q._own.has(i) || i === G(p).home || (q.est[i] || 0) >= DATA.ESTATE_MAX || !bulkOpen('estate')) return false; const c = estateCost(p, i); if (!pay(c)) return false; if (!q.est[i]) { const inside = q.b.filter(b => b.t !== undefined && cells(b).some(c => G(p).tiles[c].plot === i)); inside.forEach(b => build.remove(b.id, p)); q.est[i] = 1; } else q.est[i]++; rewire(p); emit('estate', { p, i }); return true; },
    planet(i) { if (S.pl[i].open || i && !ownsAll(i - 1) || !pay(PL[i].open)) return false; openPlanet(i); S.cur = i; calc(); emit('planet', i); return true; },
    tool(id) { if (S.up[id] >= TOOL[id].max || !pay(toolCost(id))) return false; S.up[id]++; if (id in S.eq) S.eq[id] = S.up[id]; calc(); emit('tool', id); return true; },
    deal(id) { const i = DATA.deals.findIndex(d => d.id === id), d = DATA.deals[i]; if (S.deals[id] || (i && !S.deals[DATA.deals[i - 1].id]) || !pay(d.cost)) return false; S.deals[id] = 1; calc(); emit('deal', d); return true; },
    ring() { if (!S.pl[3].open || S.comb >= DATA.comb.rings || !pay(combCost())) return false; S.comb++; calc(); emit('ring', S.comb); return true; },
    candle(id) { const c = candleCost(); if (S.wax < c) return false; S.wax -= c; S.st.candles++; addBuff(id, 90); if (DATA.candles.every(k => buff(k.id))) badge('s_mood'); emit('candle', id); return true; },
    bee(id) { const c = beeCost(id); if (S.bees[id] || S.jelly < c) return false; S.jelly -= c; learn(id); return true; },
    beeLevel(id) { const c = beeLevelCost(id); if (S.bees[id] >= DATA.BEE_MAX || S.jelly < c) return false; S.jelly -= c; S.bees[id]++; calc(); emit('team'); return true; },
  };
  function canUp(p, b, id) { const n = NODE[b.k][id], l = (b.up && b.up[id]) || 0; if (!n || l >= n.max) return false; if (n.cap) return points(b) >= DATA.CAP_POINTS && !DATA.trees[b.k].cap.some(c => b.up && b.up[c.id]); return true; }
  function openPlanet(i) { const q = S.pl[i], g = G(i); q.open = true; q.own = [g.home]; q.b = []; q.est = {}; q.terra = []; q._t = null; q._own = new Set(q.own); q._at = {}; const H = add(i, 'hq', g.hq), f = foot('hq', g.hq, i); if (f) H.x = f.slice(1); const hc = cells(H), near = reach(i, H, 2).filter(t => !BIO[g.tiles[t].b].nohive && g.tiles[t].plot === g.home), h = near.find(t => !hc.some(c => g.nb[c].includes(t))) || near[0]; const b = add(i, 'hive', h); b.r = 1; b.f = .5; if (PL[i].space) { const t = g.nb[h].find(t => !hc.includes(t) && g.tiles[t].plot === g.home && !hc.some(c => g.nb[c].includes(t))) || g.nb[h].find(t => !hc.includes(t)); add(i, 'glass', t); } rewire(i); }

  /* ---- hands ---- */
  function pull(id) { const p = S.cur, h = byId(p, id); if (!h || h.r < 1) return false; if (S.rack.n >= rackMax()) { emit('full'); return false; } if (h.m >= 1 && !M.calm && !(h.c > 0)) { S.st.stung++; h.m = .7; S.art = Math.max(0, S.art - 1); calc(); emit('sting', h); return false; } const it = take(p, h, 1); S.rack.n++; S.rack.v += it.v; S.rack.p = p; if (!M.calm && !(h.c > 0)) h.m = Math.min(1, h.m + .34 * (G(p).tiles[h.t].b === 'swamp' ? 1.5 : 1)); if (inSeason('winter')) S.st.snow++; emit('pull', h); return true; }
  function smoke(id, dt) { const h = byId(S.cur, id); if (!h) return; h.m = Math.max(0, h.m - dt * 1.6); if (h.m === 0 && !(h.c > 20)) { if (!(h.c > 1)) { S.st.smoked++; emit('calm', h); } h.c = 30; h.cp = 1; } }
  function takeFrame() { const r = S.rack; if (r.n < 1) return -1; const v = r.v / r.n; r.n--; r.v -= v; if (!r.n) r.v = 0; S.held = { p: r.p, v }; return r.p; }
  function handScraped(p, combo, cells, strokes, finds) { S.st.hand++; S.st.combo = Math.max(S.st.combo, combo); if (S.st.auto > 0) S.st.purist++; S.art = Math.min(25, S.art + 1); S.artT = 90; calc(); const bonus = Math.min(1, combo / cells) * .6 + (finds || 0) * .05; S.combs.n++; S.combs.v += (S.held ? S.held.v : PL[p].v) * (1 + bonus); S.held = null; frames(1); S.wax += 3; if (strokes === 1) badge('s_stroke'); return bonus; }
  const drum = () => ({ turns: Math.max(1.2, 3.4 - .32 * S.up.drum), cap: 2 + S.up.drum * 2 });
  function spun(n) { const c = S.combs; n = Math.min(n, Math.floor(c.n)); if (n < 1) return; const v = c.v * n / c.n; c.n -= n; c.v -= v; if (c.n < 1) { c.n = 0; c.v = 0; } S.tank.n += n; S.tank.v += v; S.st.spun += n; emit('spun', n); }
  /* before the spinner, honey is pushed off the comb by hand. It is slower, and worth more */
  const hasDrum = () => !!(S.up.spinner || S.rb.spin), byHand = () => !hasDrum() || S.eq.hand && !S.rb.spin;
  function press() { const c = S.combs; if (c.n < 1) return false; c.v += c.v / c.n * DATA.PRESSED; S.st.pressed++; spun(1); return true; }
  function crank(t) { if (S.combs.n < 1 || !hasDrum()) return; const d = drum(); crankAt += t / d.turns; if (crankAt >= 1) { crankAt = 0; spun(d.cap); } }
  const tankWorth = () => S.tank.v * M.price * demand();
  function sell(n, hand) { const t = S.tank; n = Math.min(n, t.n); if (n < 1) return 0; const part = t.v * n / t.n, dm = hand ? demand() : Math.max(1, demand()), kp = hand ? 0 : stow(n, part), v = part * (1 - kp) * M.price * dm; t.n -= n; t.v -= part; if (t.n < 1) { t.n = 0; t.v = 0; } earn(v); S.st.sales++; if (!hand) got += v; if (hand && wave() > 1.4) badge('s_peak'); emit('sell', { v, n, hand }); return v; }
  /* the bionic arm: strokes a second while you watch, frames a second while you are out */
  const bionicPace = (l = S.up.bionic) => l ? M.blade * .9 * (.35 + .17 * l) : 0, bionicRate = (l = S.up.bionic) => l ? 1 / (1 / bionicPace(l) + 1.3) : 0; let inside = false;
  const robotRate = (id, l = S.rb[id]) => l ? .07 * Math.pow(1.55, l - 1) * M.robot : 0;

  /* ---- bees and visitors ---- */
  function learn(id) { S.bees[id] = 1; if (S.team.length < teamSize()) S.team.push(id); calc(); emit('bee', id); }
  function toggleTeam(id) { const i = S.team.indexOf(id); if (i >= 0) S.team.splice(i, 1); else { if (S.team.length >= teamSize()) return false; S.team.push(id); } calc(); emit('team'); return true; }
  const pairKey = (a, b) => [a, b].sort().join('+'), childOf = (a, b) => DATA.bees.find(k => k.from && pairKey(...k.from) === pairKey(a, b)), BREED = [0, 0, 10, 24, 50, 100, 180, 300]; // priced by the elder parent, so it gives nothing away
  const breedCost = (a, b) => Math.ceil(BREED[Math.min(7, Math.max(BEE[a].tier, BEE[b].tier) + 1)] * (inSeason('winter') ? .5 : 1));
  function breed(a, b) { const c = breedCost(a, b); if (a === b || S.jelly < c) return null; const kid = childOf(a, b); if (kid && S.bees[kid.id]) return null; if (kid && kid.space && !spaceOpen()) { S.tried[pairKey(a, b)] = 2; return { fail: 'space' }; } S.jelly -= c; if (!kid) { S.tried[pairKey(a, b)] = 1; const back = Math.floor(c / 2); S.jelly += back; return { fail: 'none', back }; } S.st.bred++; learn(kid.id); return { ok: kid.id }; }
  const bestValue = () => { let v = PL[0].v * M.value; S.pl.forEach((q, p) => q.open && (v = Math.max(v, PL[p].v * M.value))); return v; };
  function goldCatch() {
    if (!R.gold) return; R.gold = null; S.st.gold++; T.gold = (80 + Math.random() * 70) / M.gold; const k = Math.random(); let msg;
    if (k < .22) { addBuff('rush', 25); msg = 'Bull run!'; } else if (k < .38) { addBuff('slick', 45); msg = 'Slippery slope!'; } else if (k < .58 && count('grab')) { addBuff('turbo', 30); msg = 'Sugar high!'; } else if (k < .72) { const j = Math.ceil((2 + Math.random() * 3) * M.jelly); jelly(j); msg = `${j} royal jelly`; }
    else if (k < .86) { emit('rain', bestValue() * M.price * 3 + R.rate * 20); msg = 'Cash flow!'; } else { const v = Math.max(bestValue() * M.price * 8, R.rate * 45); earn(v); msg = '$' + fmt(v); } emit('gold', msg);
  }
  function danceDone(ok) { R.dance = null; T.dance = 90 + Math.random() * 60; if (ok) { S.st.danced++; S.st.danceRow++; S.st.danceBest = Math.max(S.st.danceBest, S.st.danceRow); addBuff('flow', 35 + Math.min(40, S.st.danceRow * 5)); jelly(Math.ceil(M.jelly)); } else S.st.danceRow = 0; }
  function bearHit() { const b = R.bear; if (!b || b.gone) return; if (--b.hp <= 0) { b.gone = 'shoo'; S.st.bear++; S.wax += 12; T.bear = 240 + Math.random() * 160; emit('bearGone', 'shoo'); } }
  function bearEats() { const b = R.bear; if (!b || b.gone) return; if (S.up.picnic) { b.gone = 'gift'; jelly(Math.ceil(2 * M.jelly)); emit('bearGone', 'gift'); } else { b.gone = 'fed'; S.st.bearFed++; const h = byId(b.p, b.id); if (h) { h.r = 0; h.f = 0; } emit('bearGone', 'fed'); } T.bear = 240 + Math.random() * 160; }
  function visitors(dt) {
    const hv = S.pl[S.cur]._hives || [], any = () => hv[Math.floor(Math.random() * hv.length)].id;
    if (S.st.sales >= 2) { if (R.gold) { R.gold.t += dt; if (R.gold.t > 14) { if (S.up.net) goldCatch(); else { R.gold = null; T.gold = (80 + Math.random() * 70) / M.gold; } } } else if ((T.gold -= dt) <= 0) { R.gold = { t: 0, seed: Math.random() }; emit('goldHere'); } }
    if (hv.length && count('hive') >= 3) { if (R.dance) { R.dance.t += dt; if (R.dance.p !== S.cur && !R.dance.open) R.dance = null; else if (S.up.ears && R.dance.t > 12 && !R.dance.open) { danceDone(true); emit('danceAuto'); } } else if ((T.dance -= dt) <= 0) { R.dance = { t: 0, p: S.cur, id: any() }; emit('danceHere'); } }
    if (hv.length && count('hive') >= 5) { if (R.bear) { if (R.bear.p !== S.cur) R.bear = null; else if (R.bear.gone && (R.bear.out = (R.bear.out || 0) + dt) > 5) R.bear = null; } else if ((T.bear -= dt) <= 0) { R.bear = { p: S.cur, id: any(), hp: 5, gone: null }; emit('bearHere'); } }
  }

  /* ---- time ---- */
  function tick(dt) {
    S.t += dt; S.seasonT += dt; got = kept = 0;
    if (S.seasonT >= DATA.SEASON_SECS) { S.seasonT = 0; S.season = (S.season + 1) % 4; if (!S.season) S.year++; S.order = { need: Math.max(6, Math.ceil(S.order.have * 1.1)), have: 0, done: false }; calc(); emit('season', S.season); }
    if (jellyCool > 0) jellyCool -= dt;
    S.pl.forEach((q, p) => { if (!q.open) return;
      for (const h of q._hives) { if (h.c > 0) h.c -= dt; if (h.d > 0) h.d -= dt; h.m = Math.max(0, (h.m || 0) - dt * .035); const max = stat(p, h).cap; if (h.r < max) { h.f += hiveRate(p, h) * dt; if (h.f >= 1) { const n = Math.min(max - h.r, Math.floor(h.f)); h.r += n; h.f = h.r >= max ? 0 : h.f - n; } } }
      for (const b of q._make) tickMake(p, b, dt); for (const a of q._arms) tickArm(p, a, dt); for (const l of q._lines) tickLine(p, l, dt); for (const b of q._labs) S.sci += labRate(p, b) * dt;
      if (!q._est || slow === 0) q._est = Object.keys(q.est).reduce((a, i) => a + estateRate(p, i), 0); if (q._est) { earn(q._est * dt); got += q._est * dt; q._ef = (q._ef || 0) + dt * Object.keys(q.est).length * .8; if (q._ef > 1) { const n = Math.floor(q._ef); q._ef -= n; frames(n); S.wax += n * .1; } if (PL[p].space) estatesGrow(p, dt); }
    });
    if (S.hx.cafe && (cafeT += dt) >= 60) { cafeT = 0; jelly(1); }
    if (S.rb.scrape && S.rack.n >= 1) { acc.scrape += robotRate('scrape') * dt; if (acc.scrape >= 1) { acc.scrape--; const h = S.held, p = takeFrame(); S.combs.n++; S.combs.v += S.held.v; S.held = h; frames(1); S.wax += .4; emit('auto', p); } }
    if (S.up.bionic && !inside && S.rack.n >= 1) { acc.bio += bionicRate() * dt; if (acc.bio >= 1) { acc.bio--; const h = S.held; takeFrame(); S.combs.n++; S.combs.v += S.held.v; S.held = h; frames(1); S.wax += 1; } }
    if (S.rb.spin && S.combs.n >= 1) { acc.spin += robotRate('spin') * dt; if (acc.spin >= 1) { const n = Math.floor(acc.spin); acc.spin -= n; spun(n); } }
    if (S.rb.sell && S.tank.n >= 1) { acc.sell += robotRate('sell') * dt; if (acc.sell >= 1) { const n = Math.floor(acc.sell); acc.sell -= n; sell(n, false); } }
    market(dt); R.rate += (got / dt - R.rate) * Math.min(1, dt / 15); if (R.rate < .001) R.rate = 0; keepR += (kept / dt - keepR) * Math.min(1, dt / 15); S.rate = R.rate + keepR; /* while you are away the crew sells what it would have stored */
    if (S.art > 0) { S.artT -= dt; if (S.artT <= 0) { S.art--; S.artT = 8; calc(); } }
    slow += dt; if (slow > .3) { slow = 0; calc(); for (const b of DATA.badges) if (b.ok && !S.badges[b.id] && b.ok(S)) badge(b.id); const g = DATA.goals[S.goal]; if (g) { const [a, n] = g.p(S); if (a >= n) goalDone(g); } }
    if (S.up.agent && S.set.agent && (agentT += dt) > 2) { agentT = 0; const c = forSale(S.cur).map(i => [plotCost(S.cur, i), i]).sort((a, b) => a[0] - b[0])[0]; if (c && S.cash > c[0] * 10) build.plot(c[1]); }
    if (R.hear) { if ((R.hear.t += dt) > 45) answer('pay'); } else if (S.crave >= 2 && (T.hear -= dt) <= 0) { R.hear = { t: 0, q: S.st.heard % DATA.hearing.ask.length }; emit('hearing'); }
    visitors(dt);
  }
  function goalDone(g) { S.goal++; const r = g.r; if (r.cash) earn(r.cash); if (r.wax) S.wax += r.wax; if (r.jelly) S.jelly += r.jelly; if (g.gift && g.gift.jelly && S.jelly < g.gift.jelly) S.jelly = g.gift.jelly; emit('goal', { g, r }); }
  function away(secs) { const real = Math.min(secs, 8 * 3600), v = (S.rate || 0) * real * (real < 90 ? 1 : M.away); earn(v); S.pl.forEach((q, p) => q.open && q._hives.forEach(h => { h.r = Math.min(stat(p, h).cap, h.r + Math.floor(hiveRate(p, h) * real)); h.m = 0; })); return { secs, cash: v }; }
  function load(o) {
    const old = o && o.ver === 2 && !o.eq; S = Object.assign(fresh(), o && o.ver === 2 ? o : {}); if (old) { S.eq.blade = (o.up || {}).blade || 0; if (o.st && o.st.spun > 0) S.up = Object.assign({}, S.up, { spinner: 1 }); } for (const k of ['cel', 'eq', 'up', 'rb', 'mk', 'st', 'set', 'order', 'deals', 'hx', 'forms']) S[k] = Object.assign(fresh()[k], S[k]); while (S.pl.length < PL.length) S.pl.push({ open: false, own: [], b: [], est: {}, terra: [] }); S.pl.forEach(q => { q.terra = q.terra || []; });
    if (S.held) { S.rack.n++; S.rack.v += S.held.v; S.held = null; } if (!S.pl[0].open) openPlanet(0); S.pl.forEach((q, p) => { if (q.open) { q.b.forEach(b => { b.job = null; if (b.q) b.q = []; }); rewire(p); growHouse(p, 3); } }); R.gold = R.dance = R.bear = R.hear = null; R.rate = S.rate || 0; acc = { scrape: 0, spin: 0, sell: 0, bio: 0 }; crankAt = 0; calc(); return S;
  }
  const save = () => JSON.stringify(S, (k, v) => k[0] === '_' ? undefined : v);
  load();
  return { get S() { return S; }, get M() { return M; }, G, R, T, on, emit, BEE, TOOL, NODE, fresh, load, save, tick, away, calc, buff, inSeason, count, plotsOwned, estates, biomesUsed, bestTree, points, placesOpen, cellCap, cellFull, cellWorth, store, uncork, hasDrum, byHand, press, spaceOpen, teamSize, effOf, demand, marketOpen, schemeCost, bribeCost, stake, betWorth, bet, scheme, bribe, at, byId,
    stat, frameValue, hiveRate, makeRate, armSecs, room, outType, estateRate, estateCost, kindCost, nodeCost, plotCost, toolCost, candleCost, combCost, beeCost, beeLevelCost, breedCost, forSale, ownsAll, unlocked, bulkOpen, why, foot, cells, reach, covers, sizeOf, canUp, build, pull, smoke, takeFrame, handScraped, drum, crank, get crankAt() { return crankAt; },
    rackCount: () => S.rack.n, rackMax, FORM, formCost, craveCost, sciRate, labRate, fine, answer, rooms, stage, roomCost, bio, alive, green, greenest, air, terraform, dead, sell, tankWorth, robotRate, bionicPace, bionicRate, set inside(v) { inside = v; }, toggleTeam, breed, pairKey, childOf, badge, jelly, earn, goldCatch, danceDone, bearHit, bearEats };
})();
function fmt(n) {
  if (!isFinite(n)) return '0'; if (n < 1000) return n < 10 && n % 1 ? n.toFixed(1) : String(Math.floor(n));
  const u = ['', 'k', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp']; let i = 0; while (n >= 999.5 && i < u.length - 1) { n /= 1000; i++; } if (n >= 999.5) return n.toExponential(1).replace('+', '') + u[i]; return n.toFixed(n < 10 ? 2 : n < 100 ? 1 : 0) + u[i];
}
