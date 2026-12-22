/* Humdinger: the sounds are synthesised here, but for two files: the music, audio/waltz.mp3, written out in tools/score.py, and a real cat, audio/cat.wav. */
const SND = (() => {
  let ac, out, mus, scr, scrG, scrF, whr, whrG, noise, tune = null, tries = 0;
  const PENT = [0, 2, 4, 7, 9];
  const on = () => SIM.S.set.sound && ac;
  function start() { // must be called from a tap or key press
    if (ac) { if (ac.state !== 'running' && !document.hidden) ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = 0; mus.connect(out); document.addEventListener('visibilitychange', () => { if (document.hidden) ac.suspend(); else ac.resume(); });
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noise.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l = (l + .12 * w) / 1.12; d[i] = l * 4 + w * .25; }
    scr = ac.createBufferSource(); scr.buffer = noise; scr.loop = true;
    scrF = ac.createBiquadFilter(); scrF.type = 'bandpass'; scrF.frequency.value = 900; scrF.Q.value = .8;
    scrG = ac.createGain(); scrG.gain.value = 0; scr.connect(scrF).connect(scrG).connect(out); scr.start();
    whr = ac.createOscillator(); whr.type = 'triangle'; whr.frequency.value = 60; whrG = ac.createGain(); whrG.gain.value = 0; whr.connect(whrG).connect(out); whr.start(); setTimeout(fetchVoice, 1500);
  }
  function tone(f, t, len, vol, type = 'sine', to = out, slide) {
    if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + len);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .006); g.gain.exponentialRampToValueAtTime(.0001, t0 + len);
    o.connect(g).connect(to); o.start(t0); o.stop(t0 + len + .02);
  }
  function hiss(len, f, vol, q = 1) {
    const s = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
    g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + len);
    s.connect(b).connect(g).connect(out); s.start(0, Math.random()); s.stop(ac.currentTime + len);
  }
  /* Biscuit's voice: three recordings in one file, each [start, length] in seconds, played a little higher or lower every time */
  const SAY = { mew: [.0181, .5907], meow: [.6587, .84], yowl: [1.5486, .4079] }; let voice = null;
  function fetchVoice() { voice = fetch('audio/cat.wav').then(f => { if (!f.ok) throw 0; return f.arrayBuffer(); }).then(raw => new Promise((ok, no) => { const p = ac.decodeAudioData(raw, ok, no); if (p && p.catch) p.catch(no); })).catch(() => { voice = null; }); }
  function say(kind, rate, vol, t = 0) { const was = performance.now(); if (!voice) fetchVoice(); voice.then(b => { if (!b || !on() || performance.now() - was > 700) return; const s = ac.createBufferSource(), g = ac.createGain(), [at, len] = SAY[kind]; s.buffer = b; s.playbackRate.value = rate * (.96 + Math.random() * .08); g.gain.value = vol; s.connect(g).connect(out); s.start(ac.currentTime + t, at, len); }); }
  /* each planet plays the waltz a shade slower or faster, so lower or higher; the notes you scrape follow, and stay in tune with it */
  const key = () => Math.pow(2, [0, -2, -1, -3, 1, -2, -4, 0][SIM.S.cur] / 12);
  const LOOP = [.5, 95.589333]; // seconds: where the turn starts in the file, and how long it is
  async function fetchTune() {
    tune = 'loading';
    try {
      const f = await fetch('audio/waltz.mp3'); if (!f.ok) throw 0; const raw = await f.arrayBuffer(), O = window.OfflineAudioContext || window.webkitOfflineAudioContext; let c = ac; try { c = new O(2, 1, 32000); } catch (e) { } /* a lower rate takes a third less memory */
      const buf = await new Promise((ok, no) => { const p = c.decodeAudioData(raw, ok, no); if (p && p.catch) p.catch(no); });
      const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = LOOP[0]; s.loopEnd = LOOP[0] + LOOP[1]; s.playbackRate.value = key(); s.connect(mus); s.start(0, LOOP[0]); tune = s;
    } catch (e) { if (++tries < 4) setTimeout(() => { tune = null; }, 8000 * tries); }
  }
  const note = n => 261.6 * key() * Math.pow(2, (PENT[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);
  let lastCell = 0;
  return {
    start,
    cell(n) { if (!on() || ac.currentTime - lastCell < .028) return; lastCell = ac.currentTime; tone(note(Math.min(17, n / 7 | 0)) * (1 + Math.random() * .004), 0, .16, .10, 'triangle'); hiss(.04, 2600, .12); },
    scrape(v) { if (ac) { scrG.gain.setTargetAtTime(on() ? Math.min(.5, v * .5) : 0, ac.currentTime, .03); scrF.frequency.setTargetAtTime(500 + Math.min(1, v) * 1500, ac.currentTime, .05); } },
    whirl(v) { if (ac) { whrG.gain.setTargetAtTime(on() ? Math.min(.10, v * .012) : 0, ac.currentTime, .08); whr.frequency.setTargetAtTime(50 + v * 14, ac.currentTime, .1); } },
    done() { if (on()) [0, 2, 4, 7].forEach((n, i) => tone(note(n + 5), i * .07, .5, .12, 'triangle')); },
    pull() { if (on()) { tone(180, 0, .14, .18, 'sine', out, 420); hiss(.12, 700, .15); } },
    plop() { if (on()) tone(320, 0, .12, .16, 'sine', out, 120); },
    coin(n = 3) { if (on()) for (let i = 0; i < n; i++) { tone(988, i * .06, .08, .06, 'square'); tone(1319, i * .06 + .05, .2, .05, 'square'); } },
    buy() { if (on()) { tone(note(3), 0, .15, .14, 'triangle'); tone(note(6), .07, .25, .14, 'triangle'); } },
    big() { if (on()) [0, 2, 4, 5, 7, 9].forEach((n, i) => tone(note(n), i * .09, .8, .13, 'triangle')); },
    badge() { if (on()) [5, 7, 9, 12].forEach((n, i) => tone(note(n), i * .1, .6, .10, 'sine')); },
    jelly() { if (on()) { tone(note(8), 0, .4, .1); tone(note(11), .08, .5, .1); } },
    sting() { if (on()) { tone(240, 0, .28, .14, 'sawtooth', out, 90); } },
    puff() { if (on()) hiss(.35, 420, .3, .6); },
    clank() { if (on()) { tone(95, 0, .12, .18, 'square', out, 60); hiss(.06, 3200, .1, 3); } },
    ufo() { if (on()) { const a = note(7), b = note(11); tone(a, 0, .5, .05, 'sine', out, b); tone(b, .42, .45, .05, 'sine', out, a * 1.122); tone(a * 1.122, .8, .9, .05, 'sine', out, b * 1.122); } },
    cat(act) { if (!on()) return; if (act === 'spin') { say('mew', 1.18, .5); say('mew', 1.08, .4, 1.9); } else if (act === 'bob') say('meow', .96, .4); else if (act === 'roll') say('meow', .88, .55); else if (act === 'stretch') say('yowl', .85, .5, .35); else if (act === 'hop') say('mew', 1.24, .6); else say('mew', 1, .4); },
    bad() { if (on()) { tone(220, 0, .2, .1, 'triangle'); tone(165, .15, .3, .1, 'triangle'); } },
    music() { // called every frame: fetch the waltz once it is wanted, then fade it in and out
      if (!ac) return; const want = SIM.S.set.music && SIM.S.set.sound; if (want && !tune) fetchTune(); if (!tune || !tune.playbackRate) return;
      if (want !== tune.want) { tune.want = want; mus.gain.setTargetAtTime(want ? .62 : 0, ac.currentTime, want ? 1.2 : .25); }
      const k = key(); if (k !== tune.key) { if (tune.key) tune.playbackRate.setTargetAtTime(k, ac.currentTime, 1.5); tune.key = k; }
    },
    get tune() { return { ac, mus, out, src: tune }; },
  };
})();
