/* Humdinger: planets. A sphere of hexagons (and the twelve pentagons it cannot avoid), with generated height,
   climate and biomes. Pure maths, no drawing, so tools/balance.cjs can use it too. */
const GEO = (() => {
  const TILE = 2.2; // distance between neighbouring tile centres, near enough
  function sphere(n) { // vertices of an icosahedron subdivided n times, with neighbours and the hexagon round each
    const g = (1 + Math.sqrt(5)) / 2, V = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(norm);
    const F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    const pts = [], map = new Map(), tris = [];
    const id = p => { p = norm(p); const k = p.map(v => Math.round(v * 1e4)).join(); let i = map.get(k); if (i === undefined) { i = pts.length; pts.push(p); map.set(k, i); } return i; };
    for (const [a, b, c] of F) {
      const A = V[a], B = V[b], C = V[c], at = (i, j) => id([0, 1, 2].map(k => A[k] * (n - i - j) / n + B[k] * i / n + C[k] * j / n));
      for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { tris.push([at(i, j), at(i + 1, j), at(i, j + 1)]); if (i + j < n - 1) tris.push([at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]); }
    }
    const nb = pts.map(() => new Set()), cor = pts.map(() => []);
    for (const [a, b, c] of tris) { const m = norm([0, 1, 2].map(k => pts[a][k] + pts[b][k] + pts[c][k])); for (const [x, y, z] of [[a, b, c], [b, c, a], [c, a, b]]) { nb[x].add(y); nb[x].add(z); cor[x].push(m); } }
    return { pts, nb: nb.map(s => [...s]), cor: cor.map((l, i) => { const u = pts[i], e = tangent(u), f = cross(u, e); return l.map(p => [Math.atan2(dot(p, f), dot(p, e)), p]).sort((a, b) => a[0] - b[0]).map(q => q[1]); }) };
  }
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function norm(p) { const l = Math.hypot(...p); return p.map(v => v / l); }
  function tangent(u) { return norm(cross(Math.abs(u[1]) < .95 ? [0, 1, 0] : [1, 0, 0], u)); }
  function noise(seed) { // smooth value noise in 3D, four octaves
    const h = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1274126177); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }, s = t => t * t * (3 - 2 * t), L = (a, b, t) => a + (b - a) * t;
    const one = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = s(x - X), v = s(y - Y), w = s(z - Z); return L(L(L(h(X, Y, Z), h(X + 1, Y, Z), u), L(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), u), v), L(L(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), u), L(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), u), v), w); };
    return (p, f) => { let a = 0, k = .5; for (let o = 0; o < 4; o++) { a += k * one(p[0] * f + 31.7 * o, p[1] * f + 11.3 * o, p[2] * f + 7.9 * o); f *= 2.1; k *= .5; } return a / .9375; };
  }

  function make(def, idx) {
    const G = sphere(def.n), N = G.pts.length, R = Math.sqrt(N * TILE * TILE * .866 / (4 * Math.PI)), n1 = noise(def.seed), n2 = noise(def.seed + 7), n3 = noise(def.seed + 19), tiles = [];
    // plots: every tile belongs to its nearest coarse vertex, with a wobble so borders are not straight
    const P = sphere(def.plots), plotOf = G.pts.map(p => { const q = norm([p[0] + (n1(p, 5) - .5) * .16, p[1] + (n2(p, 5) - .5) * .16, p[2] + (n3(p, 5) - .5) * .16]); let b = 0, bd = -2; P.pts.forEach((c, i) => { const d = dot(c, q); if (d > bd) { bd = d; b = i; } }); return b; });
    const home = P.pts.reduce((b, p, i) => { const s = Math.abs(p[1] - .28) + Math.abs(p[0]) * .5 - p[2]; return s < b[1] ? [i, s] : b; }, [0, 9])[0], hc = P.pts[home];
    for (let i = 0; i < N; i++) {
      const p = G.pts[i], near = Math.max(0, Math.min(1, (dot(p, hc) - Math.cos(5.2 / R)) / (1 - Math.cos(5.2 / R)) * 1.6)), e = n1(p, 1.7), lat = Math.abs(p[1]), t = 1.06 - lat * 1.25 + (n2(p, 2.4) - .5) * .75, m = n3(p, 2.1);
      let [b, h] = def.climate(e, t, m, lat, n2(p, 5)); if (near > 0 && !def.rough) { b = near > .16 ? def.home : b; h = near > .5 ? 1 : Math.max(b === 'ocean' ? 0 : 1, Math.round(h * (1 - near) + near)); }
      tiles.push({ i, p, b, h, plot: plotOf[i] });
    }
    // a lone odd tile inside another biome looks like a mistake: let the neighbours overrule it
    for (const T of tiles) { const c = {}; G.nb[T.i].forEach(j => c[tiles[j].b] = (c[tiles[j].b] || 0) + 1); if (!c[T.b]) { const w = Object.entries(c).sort((a, b) => b[1] - a[1])[0][0], o = G.nb[T.i].find(j => tiles[j].b === w); T.b = w; T.h = tiles[o].h; } }
    const plots = P.pts.map((c, i) => ({ i, c, tiles: [], nb: new Set(), mix: {} })); tiles.forEach(T => { const q = plots[T.plot]; q.tiles.push(T.i); q.mix[T.b] = (q.mix[T.b] || 0) + 1; G.nb[T.i].forEach(j => { if (tiles[j].plot !== T.plot) q.nb.add(tiles[j].plot); }); });
    plots.forEach(q => { q.nb = [...q.nb]; q.main = Object.entries(q.mix).sort((a, b) => b[1] - a[1])[0][0]; }); // steps from home, for pricing
    plots.forEach(q => q.far = 99); plots[home].far = 0; const Q = [home]; while (Q.length) { const a = Q.shift(); for (const b of plots[a].nb) if (plots[b].far > plots[a].far + 1) { plots[b].far = plots[a].far + 1; Q.push(b); } }
    const hq = plots[home].tiles.reduce((b, i) => dot(G.pts[i], hc) > dot(G.pts[b], hc) ? i : b, plots[home].tiles[0]);
    return { def, idx, R, N, nb: G.nb, cor: G.cor, tiles, plots, home, hq, STEP: .55, top: i => R + tiles[i].h * .55 };
  }
  const ringCache = new WeakMap();
  function within(P, t, r) { // tiles up to r steps away, nearest first, without t itself
    let c = ringCache.get(P); if (!c) ringCache.set(P, c = new Map()); const k = t * 16 + r; if (c.has(k)) return c.get(k);
    const seen = new Set([t]), out = []; let edge = [t]; for (let s = 0; s < r; s++) { const nx = []; for (const a of edge) for (const b of P.nb[a]) if (!seen.has(b)) { seen.add(b); nx.push(b); out.push(b); } edge = nx; } c.set(k, out); return out;
  }
  function steps(P, a, b, max = 40) { if (a === b) return 0; const seen = new Set([a]); let edge = [a]; for (let s = 1; s <= max; s++) { const nx = []; for (const x of edge) for (const y of P.nb[x]) { if (y === b) return s; if (!seen.has(y)) { seen.add(y); nx.push(y); } } edge = nx; } return 99; }
  function nearest(P, d, from) { let c = from, bd = dot(P.tiles[c].p, d); for (;;) { let m = -1; for (const j of P.nb[c]) { const v = dot(P.tiles[j].p, d); if (v > bd) { bd = v; m = j; } } if (m < 0) return c; c = m; } }
  return { make, within, steps, nearest, dot, cross, norm, tangent, TILE };
})();
