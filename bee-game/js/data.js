/* Humdinger: all the game's content and numbers. No logic, no drawing. */
const DATA = {};

/* What a tile is good and bad for. fill = hive speed, value = honey price, speed = machine speed, range = arm reach.
   g = [ground, side] colours per season (spring, summer, fall, winter) or one pair for all. deco = what grows there. */
DATA.biomes = {
  meadow:  { name: 'Meadow', honey: 'Wildflower honey', fill: 1, value: 1, g: [['#86c257', '#b98a52'], ['#6bb04a', '#a87a45'], ['#cfa245', '#a87a45'], ['#eef4fa', '#b9a48e']], deco: 'flower', pro: 'Easy ground', con: 'Nothing special' },
  bloom:   { name: 'Lavender hills', honey: 'Lavender honey', fill: .9, value: 1.6, g: [['#a48bd8', '#8a6a4e'], ['#9674d4', '#7d5f45'], ['#b493bd', '#8a6a4e'], ['#e6e2f4', '#a08c84']], deco: 'lavender', pro: 'Honey worth 60% more', con: 'Hives 10% slower' },
  maple:   { name: 'Maple woods', honey: 'Goldenrod honey', fill: .75, value: 2, g: [['#c48a3e', '#8a5a34'], ['#c9833a', '#8a5a34'], ['#d9702a', '#8a4a2a'], ['#e9d9cc', '#8a6a54']], deco: 'maple', home: 2, pro: 'Honey worth double, and doubles again in fall', con: 'Hives 25% slower' },
  forest:  { name: 'Pine forest', honey: 'Honeydew honey', fill: 1.2, value: 1.1, g: [['#4f9a58', '#7a5a3e'], ['#3f8a4c', '#7a5a3e'], ['#6f8a44', '#7a5a3e'], ['#dfeaf0', '#8a7868']], deco: 'pine', pro: 'Hives 20% faster', con: 'Machines 15% slower', speed: .85 },
  snow:    { name: 'Tundra', honey: 'Winter heather honey', fill: .5, value: 1.8, speed: 1.35, g: [['#f4f8fd', '#b7cfe4']], deco: 'snowpine', pro: 'Cold runs machines 35% faster, honey worth 80% more', con: 'Hives half as fast' },
  desert:  { name: 'Desert', honey: 'Cactus honey', fill: .6, value: 1.5, speed: 1.2, g: [['#ecc77e', '#cf9750']], deco: 'cactus', pro: 'Solar power: machines 20% faster, honey worth 50% more', con: 'Hives 40% slower' },
  swamp:   { name: 'Swamp', honey: 'Tupelo honey', fill: 1.6, value: .75, g: [['#6f8f5a', '#5a5340'], ['#5f8450', '#5a5340'], ['#8a8448', '#5a5340'], ['#c4cfc4', '#6a6354']], deco: 'reed', pro: 'Hives 60% faster', con: 'Honey worth 25% less' },
  rock:    { name: 'Mountain', honey: '', nohive: 1, range: 1, value: 1, g: [['#a59fae', '#7f788a']], deco: 'rock', pro: 'High ground: arms reach 1 tile further', con: 'No hives' },
  ocean:   { name: 'Offshore', honey: 'Seaweed honey', nohive: 1, water: 1, speed: 1, sell: 1.5, g: [['#3d9fd6', '#2a7fb8']], deco: '', pro: 'Sales docks earn 50% more. Tax reasons', con: 'Needs Offshore accounts to build on. No hives' },
  dust:    { name: 'Moon dust', honey: 'Lunar honey', fill: .9, value: 1, range: 1, g: [['#d3d0da', '#a7a3b2']], deco: 'moonrock', pro: 'Low gravity: arms reach 1 tile further', con: 'Hives 10% slower' },
  mare:    { name: 'Sea of Liquidity', honey: 'Basalt honey', fill: .7, value: 1.6, speed: 1.3, g: [['#8f8ca0', '#6f6c82']], deco: 'moonrock', pro: 'Machines 30% faster, honey worth 60% more', con: 'Hives 30% slower' },
  cheese:  { name: 'Cheese flats', honey: 'Truffle honey', fill: 1.4, value: 1.5, g: [['#ffd766', '#e0a83a']], deco: 'cheese', pro: 'Hives 40% faster, honey worth 50% more', con: 'Rare, and people will ask questions' },
  rust:    { name: 'Rust dunes', honey: 'Iron honey', fill: .8, value: 1.1, speed: 1.1, g: [['#d9713f', '#a8482a']], deco: 'marsrock', pro: 'Machines 10% faster', con: 'Hives 20% slower' },
  canyon:  { name: 'Canyon', honey: '', nohive: 1, range: 1, speed: 1.25, value: 1, g: [['#a8482a', '#7a2f1c']], deco: 'mesa', pro: 'Arms reach further, machines 25% faster', con: 'No hives' },
  polar:   { name: 'Dry ice', honey: 'Sparkling honey', fill: .6, value: 2.4, speed: 1.3, g: [['#f6e6e0', '#d9b8ac']], deco: 'ice', pro: 'Honey worth 2.4x, machines 30% faster', con: 'Hives 40% slower' },
  oasis:   { name: 'Terraformed oasis', honey: 'Rust blossom honey', fill: 1.7, value: 1.4, g: [['#6fc08a', '#4a8a68']], deco: 'alien', pro: 'Hives 70% faster, honey worth 40% more', con: 'Rare' },
  gold:    { name: 'Gilded clouds', honey: 'Ringside honey', fill: 1, value: 1.1, g: [['#f2c66a', '#cf9340']], deco: 'crystal', pro: 'Somehow solid', con: 'Do not look down' },
  storm:   { name: 'Storm belt', honey: 'Static honey', fill: 1.8, value: .8, speed: .8, g: [['#c98a6a', '#9a5f4a']], deco: 'ice', pro: 'Hives 80% faster', con: 'Machines 20% slower, honey 20% cheaper' },
  prism:   { name: 'Prism fields', honey: 'Starlight honey', fill: .8, value: 2.6, range: 1, g: [['#d99ae8', '#9a5fc0']], deco: 'crystal', pro: 'Honey worth 2.6x, arms reach further', con: 'Hives 20% slower' },
};
/* Planets. v = value of one frame, open = price of the rocket, plot = first plot price and growth. */
DATA.planets = [
  { id: 'home', name: 'Planet Bee', n: 16, plots: 3, seed: 11, home: 'meadow', v: 5, open: 0, seasons: 1, sky: ['#6fc0ee', '#d8f0fb'], air: '#8fd3ff', pos: [0, 0, 0],
    blurb: 'Ninety-two plots. You own one. That feels low.', tone: ['#ffb300', '#d96a00', '#ffe08a'], wax: '#ffe9ae', wall: '#2f8f86',
    climate(e, t, m, lat, d) { if (e < .43) return ['ocean', 0]; const h = 1 + Math.floor((e - .43) * 11 + d * .6); if (e > .63) return [t < .22 ? 'snow' : 'rock', Math.min(6, h + 2)]; if (t < .2) return ['snow', h]; if (t < .36) return [m > .5 ? 'forest' : 'maple', h]; if (t > .82 && m < .52) return ['desert', h]; if (m > .60) return [e < .5 ? 'swamp' : 'forest', h]; if (m > .55) return ['maple', h]; if (m < .40) return ['bloom', h]; return ['meadow', h]; } },
  { id: 'moon', name: 'The Honeymoon', n: 8, plots: 2, seed: 23, home: 'dust', v: 260, open: 4e6, space: 1, sky: ['#17153a', '#3a3568'], air: '#b8b4e8', pos: [88, -48, 40],
    blurb: 'Low gravity, high margins. Helmets on.', tone: ['#ffe27a', '#c79a2c', '#ffffff'], wax: '#e6e6ee', wall: '#4b3f78',
    climate(e, t, m, lat, d) { if (m > .62) return ['cheese', 1 + (d > .5)]; if (e < .46) return ['mare', 0]; return [e > .64 ? 'rock' : 'dust', 1 + Math.floor((e - .46) * 13)]; } },
  { id: 'mars', name: 'The Red Plan-Bee', n: 11, plots: 2, seed: 37, home: 'rust', v: 14000, open: 3e9, space: 1, sky: ['#a85a4a', '#ffc79a'], air: '#ffb08a', pos: [185, -22, 10],
    blurb: 'Plan A was Planet Bee.', tone: ['#ff7a3c', '#a82a14', '#ffd0a0'], wax: '#ffd9c2', wall: '#8a3a4a',
    climate(e, t, m, lat, d) { if (lat > .8) return ['polar', 1 + Math.floor(e * 4)]; if (m > .61) return ['oasis', 1]; if (e > .57) return ['canyon', 2 + Math.floor((e - .57) * 26)]; return ['rust', 1 + Math.floor(e * 3 + d * .5) - 1]; } },
  { id: 'saturn', name: 'Saturnectar', n: 13, plots: 2, seed: 51, home: 'gold', v: 8e5, open: 4e12, space: 1, ring: 1, sky: ['#5a2f78', '#ffb98a'], air: '#ffd29a', pos: [298, 34, -30],
    blurb: 'If you like it, you should put a ring on it. Then bill it for the ring.', tone: ['#ff9ad8', '#a03ad0', '#ffe9fb'], wax: '#f5dcf5', wall: '#6a4a9c',
    climate(e, t, m, lat, d) { if (m > .57) return ['prism', 1 + Math.floor(e * 4)]; if (Math.sin(lat * 13 + e * 4) > .45) return ['storm', 1]; return ['gold', 1 + Math.floor(e * 2.2)]; } },
];
/* The financial year. Seasons only touch Planet Bee's hives; the other planets have no weather worth the name. */
DATA.SEASON_SECS = 150;
DATA.seasons = [
  { id: 'spring', q: 'Q1', name: 'Spring', col: '#ff7fa8', home: 0, text: 'Hiring season. Hives cost 25% less and angel investors visit twice as often.' },
  { id: 'summer', q: 'Q2', name: 'Summer', col: '#3f9d4a', home: 1, text: 'Peak pollen. Every hive fills 40% faster.' },
  { id: 'fall',   q: 'Q3', name: 'Fall',   col: '#d9601e', home: 2, text: 'Harvest premium. Honey sells for 40% more, and maple woods pay double.' },
  { id: 'winter', q: 'Q4', name: 'Winter', col: '#3f7fb8', home: 3, text: 'Hives on Planet Bee fill at half speed. Royal jelly doubles and breeding is half price.' },
];
DATA.blades = [
  { name: 'Butter knife',   w: .17 }, { name: 'Cost cutter', w: .23 }, { name: 'Hot take', w: .31 },
  { name: 'Budget slasher', w: .40 }, { name: 'Hostile takeover', w: .50 }, { name: 'Bleeding edge', w: .64 },
];

/* Everything you can put on a tile. Costs are for Planet Bee and scale up with each planet's honey price.
   moves = an arm or drone that carries things between buildings in range; makes = [what goes in, what comes out]. */
DATA.kinds = {
  hq:     { name: 'The Honey House', icon: 'hq', cat: 'hq', desc: 'Your workbench. Anything delivered here waits for you, or for the in-house crew.', base: 0, g: 1 },
  hive:   { name: 'Hive', icon: 'hive', cat: 'bees', base: 12, g: 1.17, plots: 0, desc: 'Fills frames with honey. Check the biome first.' },
  grab:   { name: 'The Visible Hand', icon: 'grab', cat: 'arms', base: 30, g: 1.16, plots: 0, range: 1, secs: 2.4, carry: 1, moves: 1, desc: 'Six-axis arm. Moves frames, combs and jars between neighbouring buildings.' },
  evader: { name: 'The Wax Evader', icon: 'evader', cat: 'machines', base: 50, g: 1.18, plots: 0, secs: 6, makes: ['frame', 'comb'], desc: 'A scraping cell. Raw frames in, clean combs out, no wax paid.' },
  spin:   { name: 'The Spin Doctor', icon: 'spin', cat: 'machines', base: 65, g: 1.18, plots: 0, secs: 4, makes: ['comb', 'jar'], desc: 'A centrifuge. Combs in, jars out, always a good story.' },
  dock:   { name: 'Sales Dock', icon: 'dock', cat: 'machines', base: 80, g: 1.18, plots: 0, secs: 3, makes: ['jar', 'cash'], desc: 'A drone pad that sells jars, never below list price.' },
  line:   { name: 'Beeline', icon: 'line', cat: 'arms', base: 30, g: 1.06, plots: 1, desc: 'A conveyor. Tap where it starts, then where it ends, up to 6 tiles apart.' },
  smoke:  { name: 'Smooth Operator', icon: 'smoke', cat: 'service', base: 700, g: 1.22, plots: 2, range: 2, secs: 3, desc: 'A smoker arm. Visits hives in range and calms them: 30% faster for a while.' },
  push:   { name: 'Pollen Pusher', icon: 'push', cat: 'service', base: 1500, g: 1.24, plots: 3, range: 2, secs: 3, desc: 'A pollinator arm with a duster. Hives it has visited fill 60% faster.' },
  long:   { name: 'Long Arm of the Lawn', icon: 'long', cat: 'arms', base: 1800, g: 1.18, plots: 4, range: 3, secs: 3.4, carry: 3, moves: 1, desc: 'A heavy industrial arm. Reaches 3 tiles and carries 3 at a time.' },
  sign:   { name: 'Buzz Marketing', icon: 'sign', cat: 'service', base: 6000, g: 1.6, plots: 6, desc: 'A billboard. Every sale everywhere is worth 5% more.' },
  drone:  { name: 'Drone Capitalism', icon: 'drone', cat: 'arms', base: 9000, g: 1.22, plots: 8, range: 8, secs: 5, carry: 6, moves: 1, desc: 'A drone port. Hauls between any buildings within 8 tiles.' },
  heat:   { name: 'Climate Denier', icon: 'heat', cat: 'service', base: 16000, g: 1.3, plots: 10, range: 2, desc: 'A weather machine. Hives in range ignore winter and bad biomes.' },
};
DATA.items = { frame: 'frames', comb: 'combs', jar: 'jars' };
DATA.LINE_MAX = 6;
/* Upgrade trees: three branches, then one of two capstones (needs 5 points). x = effect per level.
   Every placed building has its own. */
const MOVE_TREE = [
  { id: 'speed', name: 'Servo motors', max: 4, k: 1.2, x: .35, say: n => `Moves ${n}% faster` },
  { id: 'range', name: 'Longer reach', max: 2, k: 3, x: 1, say: n => `Reaches ${n} more tile${n > 1 ? 's' : ''}` },
  { id: 'carry', name: 'Bigger grip', max: 3, k: 1.8, x: 1, say: n => `Carries ${n} more at a time` }];
const MAKE = (a, b) => [
  { id: 'speed', name: 'Overclocking', max: 4, k: 1.2, x: .4, say: n => `Works ${n}% faster` },
  { id: 'value', name: a, max: 3, k: 1.6, x: .12, say: n => `${b} ${n}% more` },
  { id: 'cap', name: 'Bigger trays', max: 3, k: .6, x: 6, say: n => `Holds ${n} more` }];
const SERVICE = [
  { id: 'speed', name: 'Faster rounds', max: 4, k: 1, x: .4, say: n => `Makes its rounds ${n}% faster` },
  { id: 'range', name: 'Longer reach', max: 2, k: 2.5, x: 1, say: n => `Reaches ${n} more tile${n > 1 ? 's' : ''}` },
  { id: 'pot', name: 'Stronger mix', max: 3, k: 1.6, x: .25, say: n => `Effect ${n}% stronger` }];
DATA.trees = {
  hq: { node: [
    { id: 'scrape', name: 'In-house scraper', max: 8, k: 0, x: 0, say: n => `Scrapes a frame every ${n} s`, base: 160 },
    { id: 'spin', name: 'Drum motor', max: 8, k: 0, x: 0, say: n => `Spins a comb every ${n} s`, base: 130 },
    { id: 'sell', name: 'Shop assistant', max: 8, k: 0, x: 0, say: n => `Sells a jar every ${n} s`, base: 210 }] },
  hive: { node: [
    { id: 'speed', name: 'Busier bees', max: 4, k: 2, x: .3, say: n => `Fills ${n}% faster` },
    { id: 'value', name: 'Deeper frames', max: 4, k: 2.2, x: .3, say: n => `Frames hold ${n}% more` },
    { id: 'cap', name: 'More storeys', max: 3, k: 1.2, x: 2, say: n => `Stores ${n} more frames` }],
    cap: [{ id: 'royal', name: 'Royal line', k: 12, say: 'Now and then a frame hides royal jelly' }, { id: 'mega', name: 'High-rise hive', k: 14, say: 'Fills twice as fast', speed: 2 }] },
  grab: { node: MOVE_TREE, cap: [{ id: 'twin', name: 'Twin turbo', k: 9, say: 'Moves twice as fast', speed: 2 }, { id: 'octo', name: 'Octo-grip', k: 9, say: 'Carries double', carry: 2 }] },
  long: { node: MOVE_TREE, cap: [{ id: 'rail', name: 'Mag-lev joints', k: 8, say: 'Moves twice as fast', speed: 2 }, { id: 'tele', name: 'Telescopic boom', k: 8, say: 'Reaches 2 more tiles', range: 2 }] },
  drone: { node: MOVE_TREE, cap: [{ id: 'swarm', name: 'Swarm logic', k: 7, say: 'Carries triple', carry: 3 }, { id: 'hyper', name: 'Hyperlane', k: 7, say: 'Flies three times as fast', speed: 3 }] },
  evader: { node: MAKE('Cleaner cuts', 'Combs are worth'), cap: [{ id: 'laser', name: 'Laser scraper', k: 9, say: 'Works twice as fast', speed: 2 }, { id: 'craft', name: 'Artisan firmware', k: 9, say: 'Combs are worth 40% more', value: 1.4 }] },
  spin: { node: MAKE('Tighter spin', 'Jars are worth'), cap: [{ id: 'turbo', name: 'Turbofuge', k: 9, say: 'Works twice as fast', speed: 2 }, { id: 'double', name: 'Double dip', k: 9, say: 'Jars are worth 40% more', value: 1.4 }] },
  dock: { node: MAKE('Nicer labels', 'Jars sell for'), cap: [{ id: 'prime', name: 'Same-day delivery', k: 9, say: 'Sells twice as fast', speed: 2 }, { id: 'lux', name: 'Luxury brand', k: 9, say: 'Jars sell for 40% more', value: 1.4 }] },
  smoke: { node: SERVICE, cap: [{ id: 'fog', name: 'Fog machine', k: 6, say: 'Works twice as fast', speed: 2 }, { id: 'zen', name: 'Mindfulness app', k: 6, say: 'Effect 50% stronger', pot: 1.5 }] },
  push: { node: SERVICE, cap: [{ id: 'blow', name: 'Leaf blower', k: 6, say: 'Works twice as fast', speed: 2 }, { id: 'gmo', name: 'Designer pollen', k: 6, say: 'Effect 50% stronger', pot: 1.5 }] },
  heat: { node: [SERVICE[1]] }, line: { node: [{ id: 'speed', name: 'Faster belt', max: 4, k: 1.5, x: .6, say: n => `Runs ${n}% faster` }] }, sign: { node: [] },
};
DATA.CAP_POINTS = 5;

/* Developing land in bulk. */
DATA.bulk = {
  cell: { name: 'Cookie cutter', plots: 5, desc: 'Stamps a complete cell in one go: an arm ringed by 3 hives, a Wax Evader, a Spin Doctor and a Sales Dock.' },
  estate: { name: 'Combglomerate', plots: 9, desc: 'Paves a whole plot into one mega-factory that grows, scrapes, spins and sells on its own.' },
};
DATA.ESTATE_MAX = 10;

/* Head-office research. max 1 = one-off. */
DATA.tools = [
  { id: 'blade',   icon: 'blade',  name: 'Cutting edge',   max: 5,  base: 35,   k: 13,   desc: 'A wider hand scraper. Every Wax Evader works 15% faster too.' },
  { id: 'drum',    icon: 'drum',   name: 'Extraction economy', max: 8, base: 70, k: 6,   desc: 'Fewer turns of the crank, more combs per load. Spin Doctors 10% faster.' },
  { id: 'flowers', icon: 'flower', name: 'Growth stocks',  max: 60, base: 40,   k: 2.6,  desc: 'More flowers. Every hive everywhere fills 8% faster.' },
  { id: 'comb',    icon: 'comb',   name: 'Deep pockets',   max: 60, base: 70,   k: 2.7,  desc: 'Deeper comb. Every frame everywhere holds 15% more honey.' },
  { id: 'servo',   icon: 'grab',   name: 'Arms race',      max: 30, base: 400,  k: 3.4,  desc: 'Better motors. Every arm, drone and machine works 10% faster.' },
  { id: 'offshore', icon: 'wave',  name: 'Offshore accounts', max: 1, base: 9000, k: 1,  desc: 'Build on water. Sales Docks out there earn 50% more.' },
  { id: 'picnic',  icon: 'bear',   name: 'Bear market hedge', max: 1, base: 30000, k: 1, desc: 'A picnic on retainer. The bear brings royal jelly instead of stealing.' },
  { id: 'net',     icon: 'net',    name: 'Safety net',     max: 1,  base: 2e6,  k: 1,    desc: 'Signs any angel investor you miss.' },
  { id: 'agent',   icon: 'land',   name: 'Manifest Nectarny', max: 1, base: 5e6, k: 1,   desc: 'An estate agent-bee. Buys the cheapest plot next door whenever you can afford it ten times over.' },
  { id: 'ears',    icon: 'dance',  name: 'Insider trading', max: 1, base: 3e7,  k: 1,    desc: 'Reads any waggle dance you leave waiting. Perfectly legal for bees.' },
];

/* Acquisitions: one-offs, in order. Each multiplies every sale by 1.2. */
DATA.deals = [
  { id: 'llc',    cost: 1500,  name: 'Incorporate as a Limited Lia-bee-lity Company', desc: 'Nobody can sue you. You are bees.' },
  { id: 'ipo',    cost: 26000, name: 'Launch the Bee-PO', desc: 'An initial pollen offering. Ticker symbol: HNY.' },
  { id: 'lobby',  cost: 3e5,   name: 'Hire a lobby-beeist', desc: 'Ketchup is no longer legally a condiment.' },
  { id: 'maple',  cost: 2.5e6, name: 'Buy out Big Maple', desc: 'It was a sticky negotiation.' },
  { id: 'sub',    cost: 3e7,   name: 'Launch Honey+', desc: 'Customers now rent their honey. Lids are premium.' },
  { id: 'hex',    cost: 1.5e9,   name: 'Trademark the hexagon', desc: 'Snowflakes have been sent an invoice.' },
  { id: 'break',  cost: 8e10,   name: 'Acquire breakfast', desc: 'The meal. All of it.' },
  { id: 'day',    cost: 5e12,  name: 'Buy the word “be”', desc: 'To bee, or to pay a licensing fee.' },
  { id: 'grav',   cost: 8e13,  name: 'Privatise gravity', desc: 'Premium users fall slower.' },
  { id: 'time',   cost: 9e14,  name: 'Merge with time', desc: 'Time is money. Paperwork is done.' },
];

/* What your business card says, by lifetime earnings. */
DATA.titles = [[0, 'Hobbyist'], [100, 'Side hustler'], [2000, 'Small buzzness owner'], [4e4, 'Honeypreneur'], [1e6, 'Bee-EO'], [5e7, 'Serial pollinator'],
  [3e9, 'Hive-net-worth individual'], [2e11, 'Multiplanetary bee-llionaire'], [1e13, 'Chair of the Solar Combglomerate'], [5e14, 'The economy']];

DATA.candles = [
  { id: 'c_fill',  name: 'Growth candle',   col: '#3f9d4a', desc: 'Hives fill twice as fast', secs: 90 },
  { id: 'c_robot', name: 'Overtime candle', col: '#2a7f9e', desc: 'Burns at both ends. Robots twice as fast', secs: 90 },
  { id: 'c_price', name: 'Hype candle',     col: '#d9286b', desc: 'Honey sells for 60% more', secs: 90 },
];

DATA.buffs = {
  rush:   { name: 'Bull run',        desc: 'Hives fill 4x faster', col: '#3f9d4a' },
  slick:  { name: 'Slippery slope',  desc: 'Blade is far wider', col: '#d9286b' },
  turbo:  { name: 'Sugar high',      desc: 'Robots work 3x faster', col: '#2a7f9e' },
  flow:   { name: 'Hot tip',         desc: 'Scouts found flowers: hives fill 3x faster', col: '#e07a00' },
  c_fill: { name: 'Growth candle',   desc: 'Hives fill 2x faster', col: '#3f9d4a' },
  c_robot:{ name: 'Overtime candle', desc: 'Robots 2x faster', col: '#2a7f9e' },
  c_price:{ name: 'Hype candle',     desc: 'Honey sells for 60% more', col: '#d9286b' },
};

/* Bees. eff = strength at level 1, each level adds half of that again.
   from = the pair that breeds it. look = [body, stripe, fuzz, wing] */
DATA.bees = [
  { id: 'honey', role: 'The intern', name: 'Honeybee',      tier: 1, eff: .15, stat: 'fill',  say: n => `Hives fill ${n}% faster`, look: ['#ffb822', '#3a1d12', '#ffd76b', '#dff4ff'], buy: 0 },
  { id: 'bumble', role: 'Middle management', name: 'Bumblebee',     tier: 1, eff: .20, stat: 'value', say: n => `Frames hold ${n}% more`, look: ['#ffd21f', '#1d1420', '#fff3c4', '#e9f2ff'], buy: 3, fat: 1.25 },
  { id: 'mason', role: 'Contractor', name: 'Mason bee',     tier: 1, eff: .10, stat: 'cost',  say: n => `Hives and Combglomerates cost ${n}% less`, look: ['#c8643a', '#5a2418', '#e8a27c', '#f4ead9'], buy: 5 },
  { id: 'carpenter', role: 'Handy-bee', name: 'Carpenter bee', tier: 1, eff: .20, stat: 'robot', say: n => `Robots work ${n}% faster`, look: ['#41506e', '#171c2b', '#8fa3c7', '#cfe0ff'], buy: 8, fat: 1.15 },
  { id: 'leaf', role: 'Cost cutter', name: 'Leafcutter',    tier: 2, eff: .25, stat: 'blade', say: n => `Blade is ${n}% wider`, look: ['#8fbf4d', '#2f4a1c', '#d5ecA5', '#eefadf'], from: ['mason', 'carpenter'], clue: 'A builder and a borer, with good scissors.' },
  { id: 'carni', role: 'Go-getter', name: 'Carniolan',     tier: 2, eff: .35, stat: 'fill',  say: n => `Hives fill ${n}% faster`, look: ['#b58a5a', '#33261f', '#e4d3b8', '#eef3f5'], from: ['honey', 'bumble'], clue: 'Everyday gold, crossed with something rounder.' },
  { id: 'sting', role: 'Hive resources', name: 'Stingless bee', tier: 2, eff: .30, stat: 'jelly', say: n => `${n}% more royal jelly, and stings never land`, look: ['#e8702a', '#4a1d0f', '#ffc79c', '#fff0e0'], from: ['honey', 'mason'], clue: 'Everyday gold that learned masonry instead of violence.' },
  { id: 'orchid', role: 'Influencer', name: 'Orchid bee',    tier: 3, eff: .30, stat: 'price', say: n => `Honey sells for ${n}% more`, look: ['#18b58a', '#0a4f55', '#7ff0c0', '#d6fff6'], from: ['bumble', 'leaf'], clue: 'Something round that fell in love with something leafy.' },
  { id: 'blue', role: 'Blue-chip stock', name: 'Blue-banded bee', tier: 3, eff: .60, stat: 'gold', say: n => `Angel investors visit ${n}% more often`, look: ['#3aa0ff', '#132a56', '#ffd98a', '#e2f0ff'], from: ['sting', 'carni'], clue: 'Harmless, mountain-born, very blue.' },
  { id: 'night', role: 'Night shift', name: 'Night bee',     tier: 3, eff: .50, stat: 'away',  say: n => `Earn ${n}% more while you are away`, look: ['#6d5bd0', '#231a4d', '#c4b8ff', '#e8e4ff'], from: ['carni', 'carpenter'], clue: 'A mountain bee that took up night work in timber.' },
  { id: 'vulture', role: 'Vulture capitalist', name: 'Vulture bee',  tier: 4, eff: .70, stat: 'jelly', say: n => `${n}% more royal jelly. Do not ask how`, look: ['#a3243b', '#2a0b12', '#e78a92', '#f7dfe0'], from: ['sting', 'night'], clue: 'No sting, no daylight, no manners.' },
  { id: 'comet', role: 'Meteoric hire', name: 'Comet bee',     tier: 5, eff: .80, stat: 'fill',  say: n => `Hives fill ${n}% faster`, look: ['#ffe9a8', '#ff7a1a', '#ffffff', '#fff2c2'], from: ['orchid', 'night'], clue: 'An emerald and the dark. Needs vacuum.', space: 1 },
  { id: 'voidb', role: 'Offshore accountant', name: 'Void bee',      tier: 5, eff: .80, stat: 'robot', say: n => `Robots work ${n}% faster`, look: ['#2b1a4a', '#b14dff', '#5b3d92', '#d9b8ff'], from: ['vulture', 'blue'], clue: 'Something grim and something blue. Needs vacuum.', space: 1 },
  { id: 'nebulab', role: 'Cloud services', name: 'Nebula bee',   tier: 6, eff: .90, stat: 'price', say: n => `Honey sells for ${n}% more`, look: ['#ff6fc8', '#5a2bd6', '#ffd0f2', '#f3dcff'], from: ['comet', 'orchid'], clue: 'A streak of light and its emerald parent.', space: 1 },
  { id: 'quantum', role: 'Schrödinger’s temp', name: 'Quantum bee',  tier: 6, eff: .25, stat: 'twice', say: n => `${n}% chance a frame counts twice`, look: ['#54f0e0', '#0f3d5c', '#e6fffb', '#c9fff7'], from: ['comet', 'voidb'], clue: 'Light and its absence, both at once.', space: 1 },
  { id: 'sunq', role: 'The Queen Bee-EO', name: 'The Sun Queen', tier: 7, eff: 1,   stat: 'all',   say: n => `Everything you sell is worth ${n}% more`, look: ['#ffcf2e', '#ff4d00', '#fff7cf', '#ffe79a'], from: ['nebulab', 'quantum'], clue: 'The two strangest bees alive. Bring candles.', space: 1, fat: 1.2 },
];
DATA.BEE_MAX = 5;

/* The last project. A Dyson swarm is a real idea. This one just has more bees in it. */
DATA.comb = { name: 'The Dyson Swarm', rings: 6, base: 2.5e14, k: 2.6 };

/* Goals: one at a time, always on screen. p = [have, need]. */
const HAS = k => SIM.count(k), OPEN = i => SIM.S.pl[i].open ? 1 : 0;
DATA.goals = [
  { t: 'Tap the hive to pull a ripe frame', p: S => [S.st.pulled, 1], r: { cash: 3 } },
  { t: 'Go to the Honey House and scrape the wax off', p: S => [S.st.hand, 1], r: { cash: 4 } },
  { t: 'Drag in circles on the drum to crank the honey out', p: S => [S.st.spun, 1], r: { wax: 5 } },
  { t: 'Tap the jar to sell it', p: S => [S.st.sales, 1], r: { cash: 14 } },
  { t: 'Expand aggressively: build two more hives next to each other', p: () => [HAS('hive'), 3], r: { wax: 10 } },
  { t: 'Press and hold a hive to calm it with smoke', p: S => [S.st.smoked, 1], r: { jelly: 1, cash: 10 } },
  { t: 'Research a better cutting edge', p: S => [S.up.blade, 1], r: { cash: 25 } },
  { t: 'Build a Visible Hand touching both a hive and the Honey House', p: S => [S.st.moved, 1], r: { cash: 60 } },
  { t: 'Light a candle from your own wax', p: S => [S.st.candles, 1], r: { jelly: 2 } },
  { t: 'Buy the plot next door', p: () => [SIM.plotsOwned(), 2], r: { cash: 120 } },
  { t: 'Build a Wax Evader within reach of an arm', p: S => [S.st.machined, 1], r: { cash: 80 }, gift: { jelly: 3 } },
  { t: 'Hire bumblebees in the Bees menu', p: S => [S.bees.bumble ? 1 : 0, 1], r: { wax: 25 } },
  { t: 'Finish the line: sell a jar without touching anything', p: S => [S.st.auto, 1], r: { jelly: 3, cash: 200 } },
  { t: 'Give any arm two upgrades', p: S => [SIM.bestTree(), 2], r: { cash: 200 } },
  { t: 'Hit a quarterly target', p: S => [S.st.orders, 1], r: { jelly: 2, wax: 15 } },
  { t: 'Run hives in three different biomes', p: () => [SIM.biomesUsed(), 3], r: { jelly: 4 } },
  { t: 'Act on a tip: read a waggle dance', p: S => [S.st.danced, 1], r: { jelly: 3 } },
  { t: 'Own five plots', p: () => [SIM.plotsOwned(), 5], r: { jelly: 4 } },
  { t: 'Stamp a whole cell with the Cookie cutter', p: S => [S.st.cells, 1], r: { jelly: 4 } },
  { t: 'Make your first acquisition', p: S => [Object.keys(S.deals).length, 1], r: { jelly: 3 } },
  { t: 'Breed a new kind of employee', p: S => [S.st.bred, 1], r: { jelly: 6 } },
  { t: 'Pave a whole plot into a Combglomerate', p: () => [SIM.estates(), 1], r: { jelly: 6 } },
  { t: 'Own a quarter of Planet Bee', p: () => [SIM.plotsOwned(0), 23], r: { jelly: 10 } },
  { t: 'Own half of Planet Bee', p: () => [SIM.plotsOwned(0), 46], r: { jelly: 14 } },
  { t: 'Sign an angel investor', p: S => [S.st.gold, 1], r: { jelly: 3 } },
  { t: 'Run five Combglomerates', p: () => [SIM.estates(), 5], r: { jelly: 15 } },
  { t: 'Own every plot on Planet Bee', p: () => [SIM.plotsOwned(0), 92], r: { jelly: 50 } },
  { t: 'Scroll all the way out and buy a rocket to the Honeymoon', p: () => [OPEN(1), 1], r: { jelly: 20 } },
  { t: 'Breed a bee that needs a helmet', p: S => [DATA.bees.some(b => b.space && S.bees[b.id]) ? 1 : 0, 1], r: { jelly: 25 } },
  { t: 'Activate the Red Plan-Bee', p: () => [OPEN(2), 1], r: { jelly: 30 } },
  { t: 'Put a ring on Saturnectar', p: () => [OPEN(3), 1], r: { jelly: 40 } },
  { t: 'Zoom out, tap the Sun and launch a Dyson Swarm', p: S => [S.comb, 1], r: { jelly: 40 } },
  { t: 'Own the Sun', p: S => [S.comb, 6], r: { jelly: 100 } },
];

/* The news ticker. [condition, headline] */
DATA.news = [
  [S => S.st.earned < 300, 'Local bees report “cautious optimism” about new management'],
  [S => S.st.earned < 300, 'Grandma: “I just wanted some honey for my tea”'],
  [S => S.st.earned < 5e3, 'Study finds 100% of honey is made by someone else'],
  [S => S.st.stung > 2, 'Beekeeper stung again, blames “the labour market”'],
  [S => HAS('hive') > 6, 'Neighbours complain of “background growth”'],
  [S => S.season === 3, 'Bees told winter bonus will be “warmth”'],
  [S => S.season === 2, 'Pumpkin-spice honey sells out before anyone tastes it'],
  [S => S.season === 0, 'Swarm of applicants arrives. It is a literal swarm'],
  [S => S.season === 1, 'Heatwave: honey now legally a beverage'],
  [() => HAS('evader'), 'Wax Evader denies wrongdoing, continues shaving'],
  [() => HAS('spin'), 'Spin Doctor: “The honey was always going to come out”'],
  [() => HAS('grab'), 'Economists stunned as hand of the market becomes visible'],
  [() => HAS('dock'), 'Sales Dock named employee of the month by Sales Dock'],
  [() => HAS('drone'), 'Actual drone bees file identity complaint'],
  [S => S.st.bear, 'Bear market shooed from premises'],
  [S => S.st.bearFed, 'Analysts warn bear “visibly larger”'],
  [S => S.up.ears, 'Regulator probes waggle dance, gets lost'],
  [() => HAS('smoke'), 'PR department asks reporters if they smell something nice'],
  [() => SIM.biomesUsed() > 2, 'Lavender field smells of money, and lavender'],
  [S => S.season === 2, 'Markets close higher; leaves close lower'],
  [() => HAS('heat'), 'Climate Denier insists it has always been this warm'],
  [() => SIM.estates(), 'Wetland successfully redeveloped into Combglomerate'],
  [() => OPEN(1), 'Honeymoon phase going well, say all parties'],
  [() => OPEN(1), 'Moon landing real, moon honey “also real, legally”'],
  [() => OPEN(2), 'Mars colony has no oxygen, excellent toast'],
  [() => OPEN(3), 'Saturn accepts ring back, keeps deposit'],
  [S => S.deals.llc, 'Bees surprised to learn they are shareholders, not told of what'],
  [S => S.deals.ipo, 'HNY opens sticky, closes stickier'],
  [S => S.deals.maple, 'Big Maple “had it coming”, says Big Honey'],
  [S => S.deals.sub, 'Honey+ customers discover spoon tier'],
  [S => S.deals.hex, 'Area man owes thousands after drawing hexagon'],
  [S => S.deals.break, 'Breakfast closed for restructuring until lunch'],
  [S => S.deals.day, 'Hamlet reissued with licensing notes'],
  [S => S.deals.grav, 'Free-tier users report feeling heavier'],
  [S => S.deals.time, 'Tomorrow delayed pending approval'],
  [S => S.bees.vulture, 'Vulture capitalist joins firm, asks what is in the freezer'],
  [S => S.bees.sting, 'Hive Resources: “We are a family. Biologically”'],
  [S => S.comb > 0, 'Sunrise now sponsored'],
  [S => S.comb > 2, 'Plants asked to submit light requests in writing'],
  [S => S.comb > 5, 'Universe described as “addressable market”'],
  [S => S.st.cat > 3, 'Office cat promoted over bees with 40 years’ experience'],
  [S => SIM.demand() > 1.3, 'HNY soaring. Experts recommend having sold'],
  [S => SIM.demand() < .7, 'HNY dips. Experts recommend having not bought'],
  [() => SIM.plotsOwned(0) > 20, 'Planet “mostly spoken for”, say remaining squirrels'],
  [() => SIM.plotsOwned(0) > 60, 'Nation-states ask to rent'],
  [() => SIM.plotsOwned(0) > 91, 'Planet Bee now a sole tradership'],
  [S => S.up.offshore, 'Offshore accounts turn out to be actually offshore'],
  [() => true, 'Flowers demand royalties'],
  [() => true, 'Bee productivity up 12% after meeting cancelled'],
  [() => true, 'Opinion: is your honey working hard enough?'],
];

/* Badges. Each adds 2% to every sale; secret ones add 4%. A test runs a few times a second. */
DATA.badges = [
  { id: 'first',   name: 'First scrape',     desc: 'Uncap a frame by hand', ok: S => S.st.hand >= 1 },
  { id: 'hand25',  name: 'Steady hand',      desc: 'Uncap 25 frames by hand', ok: S => S.st.hand >= 25 },
  { id: 'hand100', name: 'Wax whisperer',    desc: 'Uncap 100 frames by hand', ok: S => S.st.hand >= 100 },
  { id: 'combo',   name: 'Smooth operator',  desc: 'Uncap 60 cells in one unbroken combo', ok: S => S.st.combo >= 60 },
  { id: 'artisan', name: 'Artisan',          desc: 'Reach a 10-frame artisan streak', ok: S => S.art >= 10 },
  { id: 'row',     name: 'Buzzing suburb',   desc: 'Keep 12 hives', ok: () => HAS('hive') >= 12 },
  { id: 'h40',     name: 'Bee baron',        desc: 'Keep 40 hives', ok: () => HAS('hive') >= 40 },
  { id: 'h96',     name: 'Whole-planet honey',         desc: 'Own every plot on Planet Bee', ok: () => SIM.plotsOwned(0) >= 92 },
  { id: 'robots',  name: 'Redundancies',     desc: 'Sell a jar no human ever touched', ok: S => S.st.auto >= 1 },
  { id: 'robot12', name: 'Vice president of arm', desc: 'Employ 12 arms and drones', ok: () => HAS('grab') + HAS('long') + HAS('drone') + HAS('smoke') + HAS('push') >= 12 },
  { id: 'dance5',  name: 'Fluent in waggle', desc: 'Read 5 dances in a row', ok: S => S.st.danceBest >= 5 },
  { id: 'gold10',  name: 'Series Bee funding',        desc: 'Sign 10 angel investors', ok: S => S.st.gold >= 10 },
  { id: 'bear',    name: 'Bullish',          desc: 'Chase off a bear market', ok: S => S.st.bear >= 1 },
  { id: 'est10',   name: 'Urban sprawl',     desc: 'Run ten Combglomerates', ok: () => SIM.estates() >= 10 },
  { id: 'biome6',  name: 'Terroir',          desc: 'Run hives in six different biomes', ok: () => SIM.biomesUsed() >= 6 },
  { id: 'cells10', name: 'Copy, paste',      desc: 'Stamp ten Cookie cutter cells', ok: S => S.st.cells >= 10 },
  { id: 'year',    name: 'Annual report',    desc: 'Trade through a whole year', ok: S => S.year >= 1 },
  { id: 'orders',  name: 'Reliable supplier', desc: 'Hit 8 quarterly targets', ok: S => S.st.orders >= 8 },
  { id: 'space',   name: 'One small buzz',   desc: 'Open the Honeymoon', ok: () => OPEN(1) },
  { id: 'sp6',     name: 'Beekeeper’s dozen, halved', desc: 'Know 6 kinds of bee', ok: S => Object.keys(S.bees).length >= 6 },
  { id: 'sp16',    name: 'Full bee book',    desc: 'Know all 16 kinds of bee', ok: S => Object.keys(S.bees).length >= 16 },
  { id: 'f5k',     name: 'Industrial sweetness', desc: 'Process 5,000 frames', ok: S => S.st.frames >= 5000 },
  { id: 'mil',     name: 'Honey money',      desc: 'Earn $1M in total', ok: S => S.st.earned >= 1e6 },
  { id: 'bil',     name: 'Liquid gold',      desc: 'Earn $1B in total', ok: S => S.st.earned >= 1e9 },
  { id: 'sun',     name: 'Keeper of the sun', desc: 'Finish the Dyson Swarm', ok: S => S.comb >= 6 },
  { id: 'deals',   name: 'Monopollenly',     desc: 'Make every acquisition', ok: S => Object.keys(S.deals).length >= 10 },
  { id: 's_stroke', secret: 1, name: 'Without lifting a finger', desc: 'Uncapped a whole frame in one stroke', hint: 'The blade never leaves the comb.' },
  { id: 's_cat',    secret: 1, name: 'Cat burglar',     desc: 'Petted Biscuit seven times', hint: 'Someone is asleep on the job.' },
  { id: 's_catn',   secret: 1, name: 'Catstronaut',     desc: 'Found Biscuit in space', hint: 'How did you get up here?' },
  { id: 's_hum',    secret: 1, name: 'Just listening',  desc: 'Watched the hives for 45 seconds without touching a thing', hint: 'Do nothing, beautifully.' },
  { id: 's_fast',   secret: 1, name: 'Escape velocity', desc: 'Spun the drum absurdly fast', hint: 'Faster. No, faster.' },
  { id: 's_peak',   secret: 1, name: 'Top of the market', desc: 'Sold by hand at a price above 1.4x', hint: 'The market breathes. Wait for it.' },
  { id: 's_pin',    secret: 1, name: 'Pincushion',      desc: 'Got stung ten times', hint: 'Ow. Ow. Ow.', ok: S => S.st.stung >= 10 },
  { id: 's_bear',   secret: 1, name: 'Bear hug',        desc: 'Let the bear eat three times', hint: 'Be generous to a thief.', ok: S => S.st.bearFed >= 3 },
  { id: 's_vult',   secret: 1, name: 'Special reserve', desc: 'Bred the vulture bee', hint: 'Some honey is not from flowers.', ok: S => !!S.bees.vulture },
  { id: 's_ring',   secret: 1, name: 'Lost and found',  desc: 'Found a wedding ring under the wax', hint: 'Someone will want this back.' },
  { id: 's_boop',   secret: 1, name: 'Boop',            desc: 'Booped five working bees', hint: 'They are busy. Do it anyway.' },
  { id: 's_orb',    secret: 1, name: 'Do not look at it', desc: 'Poked the sun ten times', hint: 'It is very bright and very far away.' },
  { id: 's_snow',   secret: 1, name: 'Cold hands',      desc: 'Pulled ten frames by hand in winter', hint: 'Work when the bees will not.', ok: S => S.st.snow >= 10 },
  { id: 's_mood',   secret: 1, name: 'Mood lighting',   desc: 'Burned all three candles at once', hint: 'Set the mood.' },
  { id: 's_old',    secret: 1, name: 'Old hands',       desc: 'Uncapped 10 frames by hand after going fully automatic', hint: 'The robots could do it. That is not the point.', ok: S => S.st.purist >= 10 },
];
