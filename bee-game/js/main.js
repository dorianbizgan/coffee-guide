/* Humdinger: boot, the frame loop, input and saving. */
(() => {
  const $ = id => document.getElementById(id), app = $('app'), gl = $('gl'), KEY = 'humdinger2', hot = window.claude && window.claude.hot;
  let R, T = 0, last = 0, started = false, px = 1, cloud = null, cloudT = 0, cloudBusy = false, cloudReady = false, saveT = 0, idle = 0, had = false, back = null, ready = false;
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }, newer = (a, b) => (a.run || 0) !== (b.run || 0) ? (a.run || 0) > (b.run || 0) : a.t > b.t;

  /* ---- saving: this browser always, the person's own private cloud copy when there is one ---- */
  function save() { SIM.S.saved = Date.now(); const j = SIM.save(); try { localStorage.setItem(KEY, j); had = true; } catch { } return j; }
  async function push(force) { if (!cloud || !cloudReady || cloudBusy || !started) return; cloudBusy = true; try { await cloud.set({ json: SIM.save(), t: SIM.S.t, run: SIM.S.run || 0 }); cloudT = 0; UI.saveNote = 'Saved in this browser and to your account'; } catch { } cloudBusy = false; }
  async function connect() {
    try { if (!window.claude || !window.claude.use) return; const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return; const doc = db.doc('data/users/' + id + '/save'); let s = await doc.get(); for (let i = 0; i < 5 && s.metadata && s.metadata.fromCache; i++) { await new Promise(r => setTimeout(r, 1500)); s = await doc.get(); } if (s.metadata && s.metadata.fromCache) return; // never write before the server has answered
      if (s.exists) { const o = JSON.parse(s.data().json); if (o && o.ver === 2 && newer(o, SIM.S)) { load(o); if (started) UI.toast('Picked up where you left off', 'Loaded from your account'); else welcome(); } } cloud = doc; cloudReady = true; UI.saveNote = 'Saved in this browser and to your account';
    } catch { }
  }
  function load(o) { if (o && o.ver === 2 && !o.pv) try { localStorage.setItem(KEY + '-before', JSON.stringify(o)); } catch { } /* the farm as it was before the new building rules */ const secs = o && o.saved ? Math.max(0, (Date.now() - o.saved) / 1000) : 0; SIM.load(o); back = secs > 30 ? SIM.away(secs) : null; if (ready) { DATA.planets.forEach((_, i) => VIEW.paint(i)); VIEW.focus(SIM.S.cur, false); UI.refresh(); HOUSE.reset(); } }
  UI.onImport = o => { o.run = Math.max(o.run || 0, SIM.S.run || 0) + 1; o.saved = Date.now(); load(o); save(); push(); UI.open(null); };
  UI.onEnter = () => HOUSE.setView(VIEW.peek(R, 620, 512));
  UI.onInside = () => VIEW.peek(R, 620, 512); const ROOM = () => UI.mode === 'house' ? HOUSE : UI.mode === 'inside' ? INSIDE : null;
  UI.onReset = () => { const run = (SIM.S.run || 0) + 1; load(null); SIM.S.run = run; save(); push(); UI.open(null); UI.house(false); VIEW.setDist(15); UI.toast('A fresh start', 'One hive. One butter knife.'); };

  /* ---- drawing ---- */
  function size() { const w = app.clientWidth, h = app.clientHeight; if (!w || !h) return; R.setPixelRatio(px); R.setSize(w, h, false); VIEW.layout(w / h, w < 820 ? .075 : .055); if (ready && !started) VIEW.title(true); HOUSE.layout(w / h); INSIDE.layout(w / h); }
  /* sharpest first; if frames come slowly, give up one thing at a time */
  let slowN = 0, q = 0, full = 1; const STEPS = [() => { px = full; POST.level = 2; VIEW.setQuality(1); R.shadowMap.enabled = true; }, () => { px = Math.min(full, 1.75); }, () => { POST.level = 1; }, () => { px = Math.min(full, 1.35); }, () => { VIEW.setQuality(0); }, () => { POST.level = 0; px = 1; }, () => { px = .8; }];
  function fullRes() { const d = window.devicePixelRatio || 1, a = Math.max(1, app.clientWidth * app.clientHeight); return Math.min(d, 3, Math.max(1, Math.sqrt((matchMedia('(pointer:coarse)').matches ? 3.2e6 : 6.5e6) / a))); }
  function pace(dt) { if (document.hidden || T < 3 || SIM.S.set.best) return; if (dt > .028) slowN += dt > .09 ? 6 : 1; else slowN = Math.max(0, slowN - 1.5); if (slowN > 45 && q < STEPS.length - 1) { slowN = 0; STEPS[++q](); size(); } }
  UI.onBest = () => { q = 0; slowN = 0; full = fullRes(); STEPS[0](); size(); };
  function loop(now) {
    requestAnimationFrame(loop); const raw = (now - last) / 1000, dt = Math.min(.1, raw); last = now; if (document.hidden || dt <= 0) return; T += dt; pace(raw);
    if (started) { if (raw > 5) SIM.away(raw); for (let left = dt; left > 0; left -= .05) SIM.tick(Math.min(.05, left)); UI.update(dt); saveT += dt; cloudT += dt; if (saveT > 8) { saveT = 0; save(); } if (cloudT > 60) push(); if (UI.mode === 'land' && VIEW.dist < 40) { idle += dt; if (idle > 45) SIM.badge('s_hum'); } } 
    keys(dt); if (UI.mode === 'house') { HOUSE.update(dt, T); POST.render(HOUSE.scene, HOUSE.cam, .3); } else if (UI.mode === 'inside') { INSIDE.update(dt, T); POST.render(INSIDE.scene, INSIDE.cam, .3); } else { VIEW.update(dt, T); POST.render(VIEW.scene, VIEW.cam, VIEW.aoRadius); } SND.music();
  }

  /* ---- mouse and touch ---- */
  const pts = new Map(); let pinch = null; const at = e => { const r = gl.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; };
  gl.addEventListener('pointerdown', e => { SND.start(); if (!started) return; idle = 0; gl.setPointerCapture(e.pointerId); UI.touch = e.pointerType !== 'mouse'; const [x, y] = at(e); pts.set(e.pointerId, [x, y]); if (UI.mode === 'house') return void HOUSE.down(x, y); if (UI.mode === 'inside' && pts.size < 2) return void INSIDE.down(x, y); if (pts.size === 2) { VIEW.cancel(); const [a, b] = [...pts.values()]; pinch = grip(a, b); return; } VIEW.down(x, y); if (e.button === 2 || e.button === 1 || e.shiftKey) VIEW.orbit(true); });
  const grip = (a, b) => { const k = innerWidth / innerHeight, dx = (b[0] - a[0]) * k, dy = b[1] - a[1]; return { d: Math.hypot(dx, dy), a: Math.atan2(dy, dx), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; };
  gl.addEventListener('pointermove', e => { if (!started) return; const [x, y] = at(e), isDown = pts.has(e.pointerId); if (e.pointerType === 'mouse') idle = Math.min(idle, 1e9); if (isDown) { pts.set(e.pointerId, [x, y]); idle = 0; } if (UI.mode === 'house') return HOUSE.move(x, y, isDown); if (pinch && pts.size === 2) { const [a, b] = [...pts.values()], g = grip(a, b); if (UI.mode === 'inside') { INSIDE.zoomBy(pinch.d / Math.max(.05, g.d)); pinch = g; return; } VIEW.zoomBy(pinch.d / Math.max(.05, g.d)); let da = g.a - pinch.a; da = Math.atan2(Math.sin(da), Math.cos(da)); VIEW.spinBy(da); VIEW.pan(g.x - pinch.x, g.y - pinch.y); pinch = g; return; } if (UI.mode === 'inside') return INSIDE.move(x, y, isDown); VIEW.move(x, y, isDown); });
  const lift = e => { if (!pts.delete(e.pointerId)) return; if (UI.mode === 'house') return HOUSE.up(); if (pinch) { if (!pts.size) pinch = null; return; } if (UI.mode === 'inside') return void INSIDE.up(); if (e.type === 'pointerup') VIEW.up(); else VIEW.cancel(); }; gl.addEventListener('pointerup', lift); gl.addEventListener('pointercancel', lift); gl.addEventListener('contextmenu', e => { e.preventDefault(); });
  gl.addEventListener('wheel', e => { e.preventDefault(); if (!started || UI.mode === 'house') return; idle = 0; (ROOM() || VIEW).zoomBy(Math.exp(clamp(e.deltaY * (e.deltaMode ? 24 : 1), -160, 160) * (e.ctrlKey ? .01 : .0016))); }, { passive: false });
  gl.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !pts.size) VIEW.hover = null; });
  let curT = 0; setInterval(() => { if (!started || ROOM() || pts.size || !VIEW.hover || UI.touch) { if (started) UI.over(null); gl.className = UI.mode !== 'house' && pts.size ? 'drag' : UI.mode === 'inside' ? 'point' : ''; return; } const h = VIEW.pick(VIEW.hover.x, VIEW.hover.y); UI.over(h); gl.className = VIEW.ghost || h.t !== 'space' && h.t !== 'tile' || h.sale ? 'point' : ''; }, 140);

  /* ---- keyboard ---- */
  const held = new Set(); function keys(dt) { if (!started || ROOM() || !held.size) return; const h = k => held.has(k), k = dt * .9; const x = (h('d') || h('arrowright') ? 1 : 0) - (h('a') || h('arrowleft') ? 1 : 0), y = (h('w') || h('arrowup') ? 1 : 0) - (h('s') || h('arrowdown') ? 1 : 0); if (x || y) VIEW.pan(-x * k, -y * k); if (h('q')) VIEW.spinBy(-dt * 1.6); if (h('e')) VIEW.spinBy(dt * 1.6); if (h('=') || h('+')) VIEW.zoomBy(1 - dt * 1.6); if (h('-')) VIEW.zoomBy(1 + dt * 1.6); }
  addEventListener('keydown', e => { if (e.target.matches('textarea,input') || !started || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(), btn = e.target.closest('button'); idle = 0; if (k === 'escape') { if (!$('modal').hidden) UI.closeModal(); else if (VIEW.ghost) UI.cancel(); else if (UI.panel) UI.open(null); else if (UI.mode === 'house') UI.house(false); else UI.outside(); return; } if (!$('modal').hidden) return; if (btn && (k === ' ' || k === 'enter')) return; if (k === ' ' && UI.mode === 'house') { e.preventDefault(); if (!e.repeat) HOUSE.setKey(true); return; } if (k === 'r' && VIEW.ghost) { VIEW.ghost.rot = (VIEW.ghost.rot || 0) + 1; return; } if (k === 'h') return UI.mode === 'inside' ? UI.outside() : UI.house(UI.mode !== 'house'); if (k === 'enter' && UI.mode === 'land' && VIEW.ghost && VIEW.ghost.t >= 0) return UI.build(VIEW.ghost.t); if (k === 'f' && UI.mode === 'land') { const hv = SIM.S.pl[SIM.S.cur]._hives.filter(h => h.r), n = hv.sort((a, b) => dist(a) - dist(b))[0]; if (n) SIM.pull(n.id); return; } if (/^[1-9]$/.test(k) && UI.mode === 'land') { const b = $('shelf').children[+k - 1]; if (b) b.click(); return; } if (k.startsWith('arrow')) e.preventDefault(); held.add(k); });
  const dist = h => { const p = VIEW.project(VIEW.at(h.t, .5)); return (p.x - .5) ** 2 + (p.y - .5) ** 2 + (p.ok ? 0 : 9); };
  addEventListener('keyup', e => { const k = e.key.toLowerCase(); held.delete(k); if (k === ' ') HOUSE.setKey(false); }); addEventListener('blur', () => { held.clear(); HOUSE.setKey(false); }); addEventListener('resize', () => R && size());
  document.addEventListener('visibilitychange', () => { if (document.hidden) { SND.scrape(0); SND.whirl(0); if (started) { save(); push(); } } else last = performance.now(); if (!document.hidden && started && Date.now() - SIM.S.saved > 60e3) { const a = SIM.away((Date.now() - SIM.S.saved) / 1000); if (a.cash > 1) UI.toast('While you were gone', `The bees made $${fmt(a.cash)}`); } });

  /* ---- start ---- */
  function welcome() { const b = $('play'); b.disabled = false; b.textContent = 'Start a Buzzness'; $('last').textContent = back && back.cash > 1 ? `The bees made $${fmt(back.cash)} while you were gone` : ''; }
  function begin(quick) { if (started) return; started = true; VIEW.title(false); size(); app.classList.remove('intro'); app.classList.add('live'); VIEW.focus(SIM.S.cur, true); const q = SIM.S.pl[SIM.S.cur], hq = q.b.find(b => b.k === 'hq'); if (hq) VIEW.goto(hq.t); VIEW.home(); if (quick || REDUCED) VIEW.setDist(VIEW.cosy(), true); else VIEW.swoop(VIEW.dist, VIEW.cosy()); UI.refresh(); UI.newBadges = 0; gl.focus({ preventScroll: true }); setTimeout(() => { if (!SIM.S.st.pulled) UI.toast('Welcome to Planet Bee', 'That hive with the 1 on it is ready. Tap it', '', 6); }, 1800); }
  $('play').onclick = () => { SND.start(); begin(); };
  function boot(d) {
    const local = d && d.save ? JSON.parse(d.save) : read(); had = !!local; if (local && local.ver === 2) load(local);
    try { R = new THREE.WebGLRenderer({ canvas: gl, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { $('play').textContent = 'This game needs WebGL, which this browser has switched off'; return; }
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; px = full = fullRes(); initKit(R); POST.init(R); const go = () => { UI.portraits(R); VIEW.init(); HOUSE.init(); INSIDE.init(); VIEW.onTap = UI.tap; size(); VIEW.setDist(VIEW.planet.R * 3.4 * VIEW.fit, true); ready = true; VIEW.title(true); UI.tick(); last = performance.now(); requestAnimationFrame(loop); welcome(); if (d && d.on) begin(true); connect(); };
    (document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load('800 20px Grandstander'), document.fonts.load('800 20px Figtree')]), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).catch(() => { }).then(() => setTimeout(go, 30));
  }
  if (hot && hot.snapshot) hot.snapshot(() => ({ save: SIM.save(), on: started })); if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
  window.addEventListener('claude:export', () => save());
})();
