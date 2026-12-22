#!/usr/bin/env python3
"""Humdinger's music: an original slow waltz in C for a small orchestra, written out here as notes.

  apt-get install fluidsynth musescore-general-soundfont ffmpeg ; pip install numpy
  python3 tools/score.py            -> audio/waltz.mp3

Each instrument is rendered on its own, placed in a made-up concert hall, and mixed. The file holds one
exact turn of the loop plus a little extra at both ends, so the game can loop it without a seam
(LOOP_IN and the length printed at the end go in js/audio.js).
"""
import math, os, random, struct, subprocess, sys, tempfile, wave
from concurrent.futures import ThreadPoolExecutor
import numpy as np

SR, BPM, BARS, LOOP_IN = 48000, 76, 40, .5
SF = '/usr/share/sounds/sf3/MuseScore_General.sf3'
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
N = {n: i for i, n in enumerate('C C# D D# E F F# G G# A A# B'.split())}
def p(s): return N[s[:-1]] + 12 * (int(s[-1]) + 1)            # 'C4' -> 60

# ---- time: a steady waltz that leans back at the end of each phrase
def bar_len(b): return 3 * 60 / BPM * {7: 1.05, 15: 1.05, 23: 1.07, 31: 1.07, 39: 1.12}.get(b, 1)
START = [0]
for b in range(BARS): START.append(START[-1] + bar_len(b))
L = round(START[-1] * SR / 64) * 64 / SR; START = [t * L / START[-1] for t in START]
def at(bar, beat): return START[bar] + (START[bar + 1] - START[bar]) * beat / 3

# ---- harmony: bass note, then chord tones
CH = {'C': ('C', 'C E G'), 'C/E': ('E', 'C E G'), 'C/G': ('G', 'C E G'), 'C9': ('C', 'C D E G'), 'Em/B': ('B', 'E G B'), 'Em': ('E', 'E G B D'), 'Am': ('A', 'A C E G'), 'Am/G': ('G', 'A C E'),
      'F': ('F', 'F A C E'), 'Dm': ('D', 'D F A C'), 'G4': ('G', 'G C D'), 'G': ('G', 'G B D')}
SONG = ('C Em/B Am Am/G F C/E Dm G4,G ' 'C Em/B Am C/G F G C C9 ' 'Am Em F C/E Dm Am F G4,G ' 'C Em/B Am C/G F Dm,G C C9 ' 'F C/E Dm C F C/E Dm G4').split()
assert len(SONG) == BARS
def chords(b): a = SONG[b].split(','); return [(a[0], 0, 3)] if len(a) == 1 else [(a[0], 0, 2 if a[0] == 'G4' else 1.5), (a[1], 2 if a[0] == 'G4' else 1.5, 3)]

# ---- tunes: bar:note/beats, a dash is a rest
A1 = 'E5/2 G5/1|D5/3|C5/2 E5/1|C5/1 B4/1 G4/1|A4/2 C5/1|G4/2 E5/1|D5/2 F5/.5 E5/.5|D5/3'
A2 = 'E5/2 G5/1|D5/2 E5/1|A5/2 G5/1|E5/3|C5/2 A4/1|B4/1 C5/1 D5/1|C5/3|-/3'
B1 = 'A4/1 C5/1 E5/1|G5/2 E5/1|A5/2 G5/.5 F5/.5|E5/3|F5/1 E5/1 D5/1|C5/2 E5/1|D5/1 C5/1 A4/1|D5/3'
A3 = 'E5/2 G5/1|B5/2 G5/1|A5/2 E5/1|G5/3|F5/1 E5/1 C5/1|D5/2 B4/1|C5/3|-/3'
C1 = 'A4/3|G4/2 E4/1|F4/2 A4/1|G4/3|A4/2 C5/1|G4/2 C5/1|A4/2 F4/1|G4/3'
def tune(txt, bar0, shift=0, vel=70):
    out = []
    for i, bar in enumerate(txt.split('|')):
        t = 0
        for q in bar.split():
            n, d = q.split('/'); d = float(d)
            if n != '-': out.append((bar0 + i, t, d, p(n) + shift, vel + (4 if t == 0 else 0)))
            t += d
        assert abs(t - 3) < 1e-6, bar
    return out

PART = {}                                                       # name -> [(bar, beat, beats, pitch, velocity)]
def add(name, notes): PART.setdefault(name, []).extend(notes)
add('flute', tune(A1, 0, 0, 72)); add('flute', tune(A3, 24, 0, 74))
add('violins', tune(A2, 8, 0, 66)); add('violins', tune(A3, 24, -12, 62))
add('oboe', tune(B1, 16, 0, 66)); add('clarinet', tune(C1, 32, 0, 66))
# horn: long notes under the oboe, and a farewell in the interlude
add('horn', tune('E4/3|D4/3|C4/3|G4/3|A4/3|G4/3|F4/3|G4/2 F4/1', 16, 0, 52)); add('horn', tune('C4/3|C4/3|A3/3|C4/3', 28, 0, 48))

voices, r = [55, 60, 64, 67], random.Random(4)
for b in range(BARS):
    for name, t0, t1 in chords(b):
        bass, tones = CH[name][0], [N[x] for x in CH[name][1].split()]
        # strings: four parts that each move as little as they can
        best = None
        pool = [q for q in range(52, 77) if q % 12 in tones]
        for a in pool:
            for c in (x for x in pool if a < x <= a + 9):
                for d in (x for x in pool if c < x <= c + 9):
                    for e in (x for x in pool if d < x <= d + 9):
                        v = [a, c, d, e]; missing = len({x for x in tones[:3]} - {x % 12 for x in v}); rub = sum(y - x == 1 for x, y in zip(v, v[1:])); cost = sum(abs(x - y) for x, y in zip(v, voices)) + 9 * missing + 8 * rub + .15 * abs(sum(v) / 4 - 62)
                        if best is None or cost < best[0]: best = (cost, v)
        voices = best[1]; quiet = 32 <= b < 40
        add('strings', [(b, t0, t1 - t0 + .12, q, 46 if quiet else 52) for q in voices])
        low = p(bass + '2'); low = low if low >= p('E2') else low + 12 if bass in 'CD' and quiet else low
        add('cellos', [(b, t0, t1 - t0 + .08, low if low >= 36 else low + 12, 50)])
        if t0 == 0 and not quiet: add('basses', [(b, 0, 1.6, p(bass + '1') if bass in 'EFGAB' else p(bass + '2'), 58)])
        # harp: up and over in quavers
        root = p(bass + '3'); ladder = [root] + [q for q in range(root + 3, root + 26) if q % 12 in tones][:5]; shape = [0, 2, 3, 4, 3, 2] if b % 4 != 3 else [0, 1, 2, 3, 4, 5]
        for i in range(int(t0 * 2), int(t1 * 2)): add('harp', [(b, i / 2, 3 - i / 2 + .6, ladder[min(shape[i], len(ladder) - 1)], (62 if i == 0 else 48) + r.randint(-4, 4))])
        if not quiet and b >= 8 and b % 8 < 6 and (8 <= b < 16 or b >= 24): add('pizz', [(b, k, .5, q, 40) for k in (1, 2) for q in voices[1:3]])
# celesta: a few drops where the tune breathes
for b, txt in {7: '-/1 G5/.5 B5/.5 D6/1', 14: '-/1 E6/1 G6/1', 15: 'C7/1 G6/1 E6/1', 30: '-/1 E6/1 G6/1', 31: 'C7/1 D6/1 G5/1', 33: '-/1 G6/1 C7/1', 35: '-/1 E6/1 G6/1', 37: '-/1 G6/1 C7/1', 39: '-/1 D6/1 G6/1'}.items(): add('celesta', tune(txt, b, 0, 46))

# ---- program, place left to right (-1..1), loudness (dB), hall amount, brightness (dB above 5 kHz), attack lead (s)
DESK = {'strings': (49, -.12, -27.5, .42, -4, .07), 'violins': (48, -.4, -23, .4, -4, .05), 'cellos': (48, .35, -27.5, .34, -5, .06), 'basses': (45, .3, -28, .3, -3, 0), 'pizz': (45, -.2, -32, .4, -2, 0),
        'harp': (46, -.5, -26, .36, -1, 0), 'flute': (73, .12, -21.5, .4, -3, .02), 'oboe': (68, .25, -23.5, .42, -4, .02), 'clarinet': (71, .05, -22.5, .42, -3, .02), 'horn': (60, .5, -27.5, .5, -4, .03), 'celesta': (8, -.3, -31, .5, -2, 0)}

def vlq(n):
    b = [n & 127]
    while n > 127: n >>= 7; b.append(n & 127 | 128)
    return bytes(reversed(b))
def midi(name, path, passes=3):
    prog, _, _, _, _, lead = DESK[name]; ev = [(0, 0, bytes([0xC0, prog])), (0, 0, bytes([0xB0, 7, 110])), (0, 0, bytes([0xB0, 91, 0])), (0, 0, bytes([0xB0, 93, 0]))]
    rr = random.Random(name); held = name in ('strings', 'violins', 'cellos', 'flute', 'oboe', 'clarinet', 'horn'); wob = [(rr.gauss(0, .009), rr.randint(-3, 3)) for _ in PART[name]]
    for k in range(passes):
        off = 1 + k * L
        for (b, t, d, q, v), (j, dv) in zip(PART[name], wob):
            a = off + at(b, t) + j - lead
            if k == 2 and at(b, t) > .6: continue                 # the third turn is only there to meet the end of the second
            e = off + at(b, 0) + (t + d) * (START[b + 1] - START[b]) / 3 - (.03 if held else 0)
            ev += [(max(0, a), 2, bytes([0x90, q, max(1, min(127, v + dv))])), (max(a + .05, e), 1, bytes([0x80, q, 0]))]
        if held and k < 2:                                               # breathe: each two bars swell and settle, each phrase a little more
            for i in range(BARS * 12):
                x = i / 12; ph = (x % 8) / 8; amt = 92 + 10 * math.sin(math.pi * (x % 2) / 2) + 14 * math.sin(math.pi * ph); ev.append((off + at(int(x), (x % 1) * 3), 0, bytes([0xB0, 11, int(min(127, amt))])))
    ev.sort(key=lambda e: (e[0], e[1])); trk, last = b'\0\xff\x51\x03' + struct.pack('>I', 500000)[1:], 0   # 1 tick = 1/1920 s
    for t, _, m in ev: tick = round(t * 1920); trk += vlq(tick - last) + m; last = tick
    trk += vlq(1920 * 4) + b'\xff\x2f\0'
    open(path, 'wb').write(b'MThd' + struct.pack('>IHHH', 6, 0, 1, 960) + b'MTrk' + struct.pack('>I', len(trk)) + trk)

def stem(name, tmp):
    m, w = f'{tmp}/{name}.mid', f'{tmp}/{name}.wav'; midi(name, m)
    subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '2', '-r', str(SR), '-o', 'synth.polyphony=512', '-F', w, SF, m], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    with wave.open(w) as f: x = np.frombuffer(f.readframes(f.getnframes()), '<i2').reshape(-1, 2).astype(np.float64) / 32768
    return name, x

def hall(n):                                                    # a warm hall, 2.3 s, highs fading first
    g = np.random.default_rng(8); t = np.arange(int(3.2 * SR)) / SR; out = np.zeros((len(t), 2))
    for lo, hi, rt, amp in [(90, 300, 2.3, .8), (300, 900, 2.4, 1), (900, 2500, 2.0, .8), (2500, 6000, 1.3, .45), (6000, 11000, .7, .2)]:
        s = np.fft.rfft(g.standard_normal((len(t), 2)), axis=0); f = np.fft.rfftfreq(len(t), 1 / SR); s[(f < lo) | (f > hi)] = 0; b = np.fft.irfft(s, len(t), axis=0); out += amp * b / b.std() * np.exp(-6.9 * t / rt)[:, None]
    out *= np.clip((t - .018) / .03, 0, 1)[:, None]; return out / np.sqrt((out ** 2).sum(0))

def main():
    with tempfile.TemporaryDirectory() as tmp, ThreadPoolExecutor(4) as ex: stems = dict(ex.map(lambda n: stem(n, tmp), DESK))
    total = int((2 * L + 2) * SR); size = math.ceil((total + 4 * SR) / 480000) * 480000; f = np.fft.rfftfreq(size, 1 / SR); H = np.fft.rfft(hall(0), size, axis=0); mix = np.zeros((total, 2)); f0 = np.maximum(f, 1)
    for name, x in stems.items():
        _, pan, db, wet, air, _ = DESK[name]; x = np.vstack([x, np.zeros((max(0, total - len(x)), 2))])[:total]; mono = x.mean(1)
        fr = np.sqrt((mono[:total // 4800 * 4800].reshape(-1, 4800) ** 2).mean(1)); loud = np.sqrt((fr[fr > fr.max() * .12] ** 2).mean()); mono = mono * 10 ** (db / 20) / loud
        eq = 10 ** (air / 20 / (1 + (5000 / f0) ** 2)) / np.sqrt(1 + (45 / f0) ** 6); S = np.fft.rfft(mono, size) * eq; a = (pan + 1) * math.pi / 4
        for c, g in ((0, math.cos(a) * 1.414), (1, math.sin(a) * 1.414)): mix[:, c] += np.fft.irfft(S * ((1 - wet * .5) * g + wet * (.7 + .3 * g) * H[:, c]), size)[:total]
        print(f'{name:9s} {len(PART[name]):4d} notes  raw {20 * math.log10(loud):6.1f} dB')
    n, s, fade = round(L * SR), round((1 + L) * SR), int(.12 * SR); one = mix[s:s + n].copy(); k = np.linspace(0, 1, fade)[:, None]; one[:fade] = one[:fade] * k + mix[s + n:s + n + fade] * (1 - k)   # one exact turn
    shape = np.interp(np.arange(n) / SR, [START[0], START[7], START[9], START[15], START[17], START[23], START[25], START[30], START[33], START[39], START[40]], [-2.5, -2, -1, -1, -2, -2, 0, 0, -4, -4, -2.5]); one *= 10 ** (shape / 20)[:, None]   # solo flute, strings join, oboe, everyone, a hush
    one *= .7 / np.abs(one).max(); pre, post = int(LOOP_IN * SR), int(.7 * SR); y = np.vstack([one[-pre:], one, one[:post]])
    os.makedirs(f'{HERE}/audio', exist_ok=True); wav = sys.argv[1] if len(sys.argv) > 1 else tempfile.gettempdir() + '/waltz.wav'
    with wave.open(wav, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '96k', '-joint_stereo', '1', '-map_metadata', '-1', f'{HERE}/audio/waltz.mp3'], check=True)
    print(f'loop {n / SR:.6f} s, file {os.path.getsize(f"{HERE}/audio/waltz.mp3") / 1024:.0f} KB')
main()
