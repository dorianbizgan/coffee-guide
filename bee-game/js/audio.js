/* Humdinger: every sound is synthesised, there are no audio files. */
const SND = (() => {
  let ac, out, mus, scr, scrG, scrF, whr, whrG, noise, nextBeat = 0, beat = 0;
  const PENT = [0, 2, 4, 7, 9];
  const on = () => SIM.S.set.sound && ac;
  function start() { // must be called from a tap or key press
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = .16; mus.connect(out);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noise.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l = (l + .12 * w) / 1.12; d[i] = l * 4 + w * .25; }
    scr = ac.createBufferSource(); scr.buffer = noise; scr.loop = true;
    scrF = ac.createBiquadFilter(); scrF.type = 'bandpass'; scrF.frequency.value = 900; scrF.Q.value = .8;
    scrG = ac.createGain(); scrG.gain.value = 0; scr.connect(scrF).connect(scrG).connect(out); scr.start();
    whr = ac.createOscillator(); whr.type = 'triangle'; whr.frequency.value = 60; whrG = ac.createGain(); whrG.gain.value = 0; whr.connect(whrG).connect(out); whr.start();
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
  const note = n => 261.6 * Math.pow(2, (PENT[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);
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
    meow() { if (on()) { tone(520, 0, .18, .10, 'sawtooth', out, 760); tone(760, .16, .3, .08, 'sawtooth', out, 430); } },
    bad() { if (on()) { tone(220, 0, .2, .1, 'triangle'); tone(165, .15, .3, .1, 'triangle'); } },
    music() { // a slow kalimba that wanders, a different key in every territory
      if (!ac || !SIM.S.set.music || !SIM.S.set.sound || document.hidden) return;
      if (nextBeat < ac.currentTime) nextBeat = ac.currentTime + .1;
      while (nextBeat < ac.currentTime + .4) {
        const key = [0, 3, -2, 5, -4, 2, -5, 7][SIM.S.cur], bar = beat >> 3, r = Math.random(), t = nextBeat - ac.currentTime, up = Math.pow(2, key / 12);
        if (beat % 8 === 0) tone(note([0, 3, 1, 4][bar % 4]) * up / 2, t, 2.4, .5, 'sine', mus);
        if (r < .52) tone(note(3 + Math.floor(Math.random() * 6)) * up, t, 1.1, .32, 'triangle', mus);
        nextBeat += .31; beat++;
      }
    },
  };
})();
