/* Plays the game headlessly with a simple greedy player and prints when things unlock.
   node tools/balance.cjs [hours] */
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = ['data', 'geo', 'sim'].map(f => fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8')).join('\n');
const { SIM, GEO, DATA, fmt } = vm.runInNewContext(src + '\n;({SIM,GEO,DATA,fmt})', { console, Math, Date });
const log = [], mark = m => log.push([(SIM.S.t / 60).toFixed(1).padStart(6), ('$' + fmt(SIM.R.rate) + '/s').padStart(10), m]);
SIM.on('planet', p => mark('PLANET ' + DATA.planets[p].name)); SIM.on('ring', n => mark('DYSON ' + n)); SIM.on('goal', g => mark('goal: ' + g.g.t));
const marks = [2, 3, 5, 10, 20, 40, 60, 92]; SIM.on('plot', () => { const n = SIM.plotsOwned(0); if (SIM.S.cur === 0 && marks.includes(n)) mark('   plots ' + n); }); const e = {}; SIM.on('estate', () => { const n = SIM.estates(); if ([1, 5, 20, 60].includes(n) && !e[n]) { e[n] = 1; mark('   combglomerates ' + n); } });
SIM.on('air', e => mark(`   ${DATA.planets[e.p].name}: ${e.a.name}`)); SIM.on('room', e => e.up && mark('   house: ' + DATA.stages[e.stage][1]));
const dt = .25, limit = (+process.argv[2] || 5) * 3600, B = SIM.build; let hand = 0, n = 0;
while (SIM.S.t < limit && SIM.S.comb < 6) {
  const S = SIM.S, q = S.pl[S.cur], g = SIM.G(S.cur); SIM.tick(dt); n++;
  if (SIM.R.gold && SIM.R.gold.t > 2) SIM.goldCatch(); if (SIM.R.bear && !SIM.R.bear.gone) SIM.bearHit();
  const manual = SIM.R.rate < 20; hand -= dt;
  if (manual) q._hives.forEach(h => { if (h.r && Math.random() < .06) { if (h.m > (S.goal === 5 ? .2 : .7)) SIM.smoke(h.id, 1); SIM.pull(h.id); } });
  if (hand <= 0 && S.rack.n) { SIM.takeFrame(); SIM.handScraped(0, 2.6, 40, 3, 0); if (Math.random() < .4) SIM.jelly(1); hand = manual ? 8 : 45; }
  if (S.combs.n) { if (SIM.hasDrum()) SIM.crank(.2); else if (Math.random() < .03) SIM.press(); } if (S.tank.n && Math.random() < .06) SIM.sell(1e9, true);
  if (n % 4) continue;
  for (const x of DATA.permits) if (SIM.permOpen(x.id) && !S.perm[x.id] && S.goal >= 7 && S.cash > SIM.permCost(x.id) * (x.path ? 2 : 1.2)) { if (B.permit(x.id)) mark('   permit: ' + x.name); }
  if (S.wax > SIM.candleCost() * 1.2) B.candle(DATA.candles[n / 4 % 3 | 0].id);
  for (const b of DATA.bees) { if (S.bees[b.id]) continue; if (b.buy !== undefined) { B.bee(b.id); break; } if (b.from.every(f => S.bees[f]) && (!b.space || SIM.spaceOpen())) { SIM.breed(...b.from); break; } }
  S.team = Object.keys(S.bees).sort((a, b) => SIM.BEE[b].tier - SIM.BEE[a].tier).slice(0, SIM.teamSize());
  // options: [score, cost, action], smallest score first
  const O = [], add = (w, c, f) => O.push([c * w, c, f]);
  DATA.formulas.forEach(f => { if (f.id !== 'raw' && B.form(f.id)) mark('   formula: ' + f.name); }); if (S.sci > SIM.craveCost() * 1.5 && B.craveUp()) mark('   crave: ' + DATA.crave[S.crave].name); if (SIM.R.hear) SIM.answer(S.jelly > 40 ? 'leaf' : 'blame'); B.pour(S.forms.dark ? 'dark' : S.forms.hot ? 'hot' : S.forms.lite ? 'lite' : 'raw');
  for (const [k, max] of [['lab', 4], ['solar', 6]]) if (SIM.unlocked(k) && S.goal > 14 && SIM.count(k) < max && n % 16 === 0) { const t = q.own.flatMap(i => q.est[i] ? [] : g.plots[i].tiles).find(t => !SIM.why(k, t)); if (t !== undefined) add(.8, SIM.kindCost(k), () => B.place(k, t)); }
  DATA.rooms.forEach(r => { if (S.hx[r.id] < r.max && (S.goal > 14 || r.id === 'cellar' && S.tank.n > SIM.storeCap() * .6)) add(1, SIM.roomCost(r.id), () => B.room(r.id)); });
  DATA.tools.forEach(t => { if (S.up[t.id] < t.max && (!t.space || SIM.spaceOpen())) add(t.max === 1 ? .8 : 1, SIM.toolCost(t.id), () => B.tool(t.id)); });
  const dl = DATA.deals.find(d => !S.deals[d.id]); if (dl) add(.5, dl.cost, () => B.deal(dl.id));
  const np = S.pl.findIndex(p => !p.open); if (np > 0 && SIM.ownsAll(np - 1)) add(.15, DATA.planets[np].open, () => B.planet(np)); if (S.pl[3].open) add(.1, SIM.combCost(), () => B.ring());
  const sale = SIM.forSale(S.cur).map(i => [SIM.plotCost(S.cur, i), i]).sort((a, b) => a[0] - b[0])[0]; if (sale) add(1, sale[0], () => B.plot(sale[1]));
  if (SIM.bulkOpen('estate')) { let b = null; q.own.forEach(i => { if (i === g.home || (q.est[i] || 0) >= 10) return; const c = SIM.estateCost(S.cur, i); if (!b || c < b[0]) b = [c, i]; }); if (b) add(.9, b[0], () => B.estate(b[1])); }
  if (n % 16 === 0) { let best = null; for (const i of q.own) if (!q.est[i]) for (const t of g.plots[i].tiles) { const pl = B.cellPlan(t); if (pl) { const v = pl.reduce((a, [k, j]) => a + (k === 'hive' ? DATA.biomes[g.tiles[j].b].fill * DATA.biomes[g.tiles[j].b].value : 0), 0); if (!best || v > best[1]) best = [pl, v]; } } if (best && S.perm.works) add(SIM.count('works') ? .8 : .12, B.cellCost(best[0]), () => { B.cell(best[0][0][1]); }); }
  const ups = q.b[Math.floor(Math.random() * q.b.length)]; if (ups && DATA.trees[ups.k].node.length) { const nd = DATA.trees[ups.k].node[Math.floor(Math.random() * DATA.trees[ups.k].node.length)]; if (ups.k === 'hq' ? S.rb[nd.id] < 4 : SIM.canUp(S.cur, ups, nd.id)) add(2, SIM.nodeCost(S.cur, ups, nd.id), () => B.up(ups.id, nd.id)); }
  if (DATA.planets[S.cur].space && n % 16 === 0) { // an ice rig, an arm and a terraformer in a row, up to six sets, then one elevator
    const nT = q.b.filter(b => b.k === 'terra').length; if (nT < 6 && SIM.green(S.cur) < 1) for (const i of q.own) { if (q.est[i]) continue; const t = g.plots[i].tiles.find(t => !SIM.why('grab', t) && g.nb[t].filter(j => !SIM.why('ice', j)).length >= 2 && !g.nb[t].some(j => SIM.at(S.cur, j)) && g.nb[t].some(j => { const f = SIM.foot('terra', j); return f && !f.includes(t); })); if (t === undefined) continue; add(.6, B.cellCost([['grab', t], ['ice', t], ['terra', t]]), () => { B.place('grab', t); const j = g.nb[t].find(j => !SIM.why('terra', j)); if (j !== undefined) B.place('terra', j); const i = g.nb[t].find(j => !SIM.why('ice', j)); if (i !== undefined) B.place('ice', i); }); break; }
    if (!q.b.some(b => b.k === 'lift')) for (const a of q._arms) { if (a.k !== 'grab') continue; const c = GEO.within(g, a.t, 2).find(t => !SIM.why('lift', t) && SIM.foot('lift', t).some(x => g.nb[a.t].includes(x))); if (c !== undefined) { add(.5, SIM.kindCost('lift'), () => { if (typeof B.place('lift', c) === 'object') mark('lift'); }); break; } }
  }
  if (q.b.length < 6) add(.5, SIM.kindCost('hive'), () => { const t = GEO.within(g, g.hq, 3).find(t => !SIM.why('hive', t)); t && B.place('hive', t); });
  if (n % 16 === 0) for (const k of ['ware', 'park', 'mill', 'sanct', 'taste']) if (SIM.unlocked(k) && SIM.count(k) < 3) { let pl = null; for (const i of q.own) { if (q.est[i]) continue; for (const t of g.plots[i].tiles) if (pl = B.cellPlan(t, k)) break; if (pl) break; } if (pl) { const c = B.cellCost(pl); add(.8, c, () => { pl.forEach(([x, j]) => B.place(x, j)); mark('   ' + DATA.kinds[k].name); }); } }
  if (S.cur === 0 && !SIM.running('works')) { // the opening follows the goals: three hives, a spinner, a cabin, then one complete Honeyworks
    O.length = 0; const buy = (k, t) => add(1, SIM.kindCost(k), () => { if (typeof B.place(k, t) === 'object' && k !== 'hive') mark('first ' + k); });
    if (SIM.count('hive') < 3) { const t = GEO.within(g, g.hq, 2).find(t => !SIM.why('hive', t)); buy('hive', t); } else if (!SIM.hasDrum()) add(1, SIM.toolCost('spinner'), () => B.tool('spinner')); else if (!S.hx.cellar) add(1, SIM.roomCost('cellar'), () => B.room('cellar')); else if (!S.up.blade) add(1, SIM.toolCost('blade'), () => B.tool('blade'));
    else if (S.perm.craft && !SIM.count('cabin')) { const c = GEO.within(g, g.hq, 3).filter(t => !SIM.why('cabin', t)).sort((a, b) => { const f = t => g.nb[t].filter(j => SIM.at(0, j) && SIM.at(0, j).k === 'hive').length; return f(b) - f(a); })[0]; buy('cabin', c); }
    else if (S.perm.works) { const spot = GEO.within(g, g.hq, 5).find(t => B.cellPlan(t)) ?? S.pl[0].own.flatMap(i => g.plots[i].tiles).find(t => B.cellPlan(t)); if (spot !== undefined) add(1, B.cellCost(B.cellPlan(spot)), () => { B.cell(spot); mark('first Honeyworks'); }); else { const sl = SIM.forSale(0).map(i => [SIM.plotCost(0, i), i]).sort((a, b) => a[0] - b[0])[0]; add(1, sl[0], () => B.plot(sl[1])); } }
  }
  O.sort((a, b) => a[0] - b[0]); for (const o of O.slice(0, 1)) if (S.cash >= o[1]) o[2]();
}
console.log(log.map(l => l.join('  ')).join('\n')); const S = SIM.S; console.log('end', (S.t / 60).toFixed(0), 'min cash', fmt(S.cash), 'rate', fmt(SIM.R.rate), 'plots', S.pl.map(p => p.own.length).join(), 'est', SIM.estates(), 'b', S.pl.map(p => p.b.length).join(), JSON.stringify(S.up));
