/* Humdinger: all the game's content and numbers. No logic, no drawing. */
const DATA = {};

/* What a tile is good and bad for. fill = hive speed, value = honey price, speed = machine speed, range = arm reach.
   g = [ground, side] colours per season (spring, summer, fall, winter) or one pair for all. deco = what grows there. */
DATA.biomes = {
  meadow:  { name: 'Meadow', honey: 'Wildflower honey', fill: 1, value: 1, g: [['#86c257', '#b98a52'], ['#6bb04a', '#a87a45'], ['#cfa245', '#a87a45'], ['#eef4fa', '#b9a48e']], deco: 'flower', pro: 'Easy ground', con: '' },
  bloom:   { name: 'Lavender hills', honey: 'Lavender honey', fill: .9, value: 1.6, g: [['#a48bd8', '#8a6a4e'], ['#9674d4', '#7d5f45'], ['#b493bd', '#8a6a4e'], ['#e6e2f4', '#a08c84']], deco: 'lavender', pro: 'Honey +60%', con: 'hives −10%' },
  maple:   { name: 'Maple woods', honey: 'Goldenrod honey', fill: .75, value: 2, g: [['#c48a3e', '#8a5a34'], ['#c9833a', '#8a5a34'], ['#d9702a', '#8a4a2a'], ['#e9d9cc', '#8a6a54']], deco: 'maple', home: 2, pro: 'Honey ×2, ×4 in fall', con: 'hives −25%' },
  forest:  { name: 'Pine forest', honey: 'Honeydew honey', fill: 1.2, value: 1.1, g: [['#4f9a58', '#7a5a3e'], ['#3f8a4c', '#7a5a3e'], ['#6f8a44', '#7a5a3e'], ['#dfeaf0', '#8a7868']], deco: 'pine', pro: 'Hives +20%', con: 'machines −15%', speed: .85 },
  snow:    { name: 'Tundra', honey: 'Winter heather honey', fill: .5, value: 1.8, speed: 1.35, g: [['#f4f8fd', '#b7cfe4']], deco: 'snowpine', pro: 'Honey +80%, machines +35%', con: 'hives −50%' },
  desert:  { name: 'Desert', honey: 'Cactus honey', fill: .6, value: 1.5, speed: 1.2, g: [['#ecc77e', '#cf9750']], deco: 'cactus', sun: 2, pro: 'Honey +50%, machines +20%, solar ×2', con: 'hives −40%' },
  swamp:   { name: 'Swamp', honey: 'Tupelo honey', fill: 1.6, value: .75, g: [['#6f8f5a', '#5a5340'], ['#5f8450', '#5a5340'], ['#8a8448', '#5a5340'], ['#c4cfc4', '#6a6354']], deco: 'reed', pro: 'Hives +60%', con: 'honey −25%' },
  rock:    { name: 'Mountain', honey: '', nohive: 1, range: 1, value: 1, g: [['#a59fae', '#7f788a']], deco: 'rock', pro: 'Arms reach +1', con: 'no hives' },
  ocean:   { name: 'Offshore', honey: 'Seaweed honey', water: 1, fill: .9, value: 1.7, speed: 1, sell: 1.5, g: [['#3d9fd6', '#2a7fb8']], deco: '', pro: 'Honey +70%, docks earn +50%', con: 'needs Offshore accounts' },
  dust:    { name: 'Moon dust', honey: 'Lunar honey', fill: .9, value: 1, range: 1, g: [['#d3d0da', '#a7a3b2']], deco: 'moonrock', sun: 1.5, pro: 'Arms reach +1, solar ×1.5', con: 'hives −10%' },
  mare:    { ice: 2, name: 'Sea of Liquidity', honey: 'Basalt honey', fill: .7, value: 1.6, speed: 1.3, g: [['#8f8ca0', '#6f6c82']], deco: 'moonrock', pro: 'Honey +60%, machines +30%, ice ×2', con: 'hives −30%' },
  cheese:  { name: 'Cheese flats', honey: 'Truffle honey', fill: 1.4, value: 1.5, g: [['#ffd766', '#e0a83a']], deco: 'cheese', pro: 'Hives +40%, honey +50%', con: 'raises questions' },
  rust:    { name: 'Rust dunes', honey: 'Iron honey', fill: .8, value: 1.1, speed: 1.1, g: [['#d9713f', '#a8482a']], deco: 'marsrock', pro: 'Machines +10%', con: 'hives −20%' },
  canyon:  { name: 'Canyon', honey: '', nohive: 1, range: 1, speed: 1.25, value: 1, g: [['#a8482a', '#7a2f1c']], deco: 'mesa', pro: 'Arms reach +1, machines +25%', con: 'no hives' },
  polar:   { ice: 3, name: 'Dry ice', honey: 'Sparkling honey', fill: .6, value: 2.4, speed: 1.3, g: [['#f6e6e0', '#d9b8ac']], deco: 'ice', pro: 'Honey ×2.4, machines +30%, ice ×3', con: 'hives −40%' },
  oasis:   { name: 'Oasis', honey: 'Rust blossom honey', fill: 1.7, value: 1.4, g: [['#6fc08a', '#4a8a68']], deco: 'alien', pro: 'Hives +70%, honey +40%', con: 'rare' },
  gold:    { name: 'Gilded clouds', honey: 'Ringside honey', fill: 1, value: 1.1, g: [['#f2c66a', '#cf9340']], deco: 'crystal', pro: 'Somehow solid', con: 'do not look down' },
  storm:   { ice: 2, name: 'Storm belt', honey: 'Static honey', fill: 1.8, value: .8, speed: .8, g: [['#c98a6a', '#9a5f4a']], deco: 'ice', pro: 'Hives +80%, ice ×2', con: 'machines −20%, honey −20%' },
  prism:   { name: 'Prism fields', honey: 'Starlight honey', fill: .8, value: 2.6, range: 1, g: [['#d99ae8', '#9a5fc0']], deco: 'crystal', pro: 'Honey ×2.6, arms reach +1', con: 'hives −20%' },
};
/* What terraforming turns any tile into: hives fill at least this fast, honey is worth this much more. */
DATA.GREEN = { fill: 1.8, value: 1.25, pro: 'Hives +80%, honey +25%', g: ['#6db653', '#8a6a4e'] };
/* Planets. v = value of one frame, open = price of the rocket, plot = first plot price, gear = what shipping does to the price of hardware. */
DATA.planets = [
  { id: 'home', name: 'Planet Bee', n: 16, plots: 3, seed: 11, home: 'meadow', v: 5, open: 0, seasons: 1, sky: ['#6fc0ee', '#d8f0fb'], air: '#8fd3ff', pos: [0, 0, 0],
    blurb: 'Ninety-two plots. You own one.', tone: ['#ffb300', '#d96a00', '#ffe08a'], wax: '#ffe9ae', wall: '#2f8f86',
    climate(e, t, m, lat, d) { if (e < .43) return ['ocean', 0]; const h = 1 + Math.floor((e - .43) * 11 + d * .6); if (e > .63) return [t < .22 ? 'snow' : 'rock', Math.min(6, h + 2)]; if (t < .2) return ['snow', h]; if (t < .36) return [m > .5 ? 'forest' : 'maple', h]; if (t > .82 && m < .52) return ['desert', h]; if (m > .60) return [e < .5 ? 'swamp' : 'forest', h]; if (m > .55) return ['maple', h]; if (m < .40) return ['bloom', h]; return ['meadow', h]; } },
  { id: 'moon', name: 'The Honeymoon', n: 8, plots: 2, seed: 23, home: 'dust', v: 260, open: 4e8, gear: 1.2e5, plot: 8e6, space: 1, tree: 0, sky: ['#17153a', '#3a3568'], air: '#b8b4e8', pos: [112, -70, 30],
    blurb: 'Low gravity, high margins. Helmets on.', tone: ['#ffe27a', '#c79a2c', '#ffffff'], wax: '#e6e6ee', wall: '#4b3f78',
    climate(e, t, m, lat, d) { if (m > .62) return ['cheese', 1 + (d > .5)]; if (e < .46) return ['mare', 0]; return [e > .64 ? 'rock' : 'dust', 1 + Math.floor((e - .46) * 13)]; } },
  { id: 'mars', name: 'The Red Plan-Bee', n: 11, plots: 2, seed: 37, home: 'rust', v: 14000, open: 4e11, gear: 6e7, plot: 5e9, space: 1, tree: 1, sky: ['#a85a4a', '#ffc79a'], air: '#ffb08a', pos: [232, 52, 0],
    blurb: 'Plan A was Planet Bee.', tone: ['#ff7a3c', '#a82a14', '#ffd0a0'], wax: '#ffd9c2', wall: '#8a3a4a',
    climate(e, t, m, lat, d) { if (lat > .8) return ['polar', 1 + Math.floor(e * 4)]; if (m > .61) return ['oasis', 1]; if (e > .57) return ['canyon', 2 + Math.floor((e - .57) * 26)]; return ['rust', 1 + Math.floor(e * 3 + d * .5) - 1]; } },
  { id: 'saturn', name: 'Saturnectar', n: 13, plots: 2, seed: 51, home: 'gold', v: 8e5, open: 5e14, gear: 1e12, plot: 6e13, space: 1, tree: 2, ring: 1, sky: ['#5a2f78', '#ffb98a'], air: '#ffd29a', pos: [370, -36, -30],
    blurb: 'Put a ring on it. Then invoice it.', tone: ['#ff9ad8', '#a03ad0', '#ffe9fb'], wax: '#f5dcf5', wall: '#6a4a9c',
    climate(e, t, m, lat, d) { if (m > .57) return ['prism', 1 + Math.floor(e * 4)]; if (Math.sin(lat * 13 + e * 4) > .45) return ['storm', 1]; return ['gold', 1 + Math.floor(e * 2.2)]; } },
];
/* Space has no air. Terraforming fixes that in steps. at = share of the planet's tiles, air = speed of a hive with no greenhouse. */
DATA.NO_AIR = .4;
DATA.air = [
  { at: .1,  name: 'Thin air', text: 'Bare hives fill at 65%', air: .65 },
  { at: .25, name: 'First rain', text: 'Clouds form. Every hive here +25%', air: .65, fill: 1.25 },
  { at: .5,  name: 'Helmets off', text: 'Blue sky. No greenhouse needed', air: 1, fill: 1.25 },
  { at: 1,   name: 'Second Nature', text: 'Honey from here is worth double', air: 1, fill: 1.25, value: 2 },
];
/* The financial year. Seasons only touch Planet Bee's hives. */
DATA.SEASON_SECS = 150;
DATA.seasons = [
  { id: 'spring', q: 'Q1', name: 'Spring', col: '#ff7fa8', home: 0, text: 'Hives cost 25% less. Twice the foreign investors.' },
  { id: 'summer', q: 'Q2', name: 'Summer', col: '#3f9d4a', home: 1, text: 'Hives fill 40% faster.' },
  { id: 'fall',   q: 'Q3', name: 'Fall',   col: '#d9601e', home: 2, text: 'Honey sells for 40% more. Maple pays double.' },
  { id: 'winter', q: 'Q4', name: 'Winter', col: '#3f7fb8', home: 3, text: 'Hives at half speed. Double jelly, half-price breeding.' },
];
/* what pushes the honey: w is the share of the comb's width it covers */
DATA.PRESSED = .2; DATA.squeegees = [
  { name: 'Window wiper',    w: .24, col: '#d9286b' },
  { name: 'Shower favourite', w: .34, col: '#2aa5a0' },
  { name: 'Gas station pro', w: .47, col: '#2a7fb8' },
  { name: 'Floor manager',   w: .66, col: '#6a4bc4' },
  { name: 'The Zamboney',    w: .98, col: '#ff7a1a' },
];
DATA.blades = [
  { name: 'Butter knife',   w: .17 }, { name: 'Cost cutter', w: .23 }, { name: 'Hot take', w: .31 },
  { name: 'Budget slasher', w: .40 }, { name: 'Hostile takeover', w: .50 }, { name: 'Bleeding edge', w: .64 },
];

/* Everything you can put on a tile. Costs are for Planet Bee and scale up with each planet's honey price.
   moves = an arm or drone that carries things between buildings in range; makes = [what goes in, what comes out]. */
/* size = how many hexagons it stands on: 1, 2 side by side, 3 in a clump or 7 in a flower */
DATA.kinds = {
  hq:     { name: 'The Honey House', size: 3, icon: 'hq', cat: 'hq', desc: 'Your workbench, and the crew’s.', base: 0, g: 1 },
  hive:   { name: 'Hive', icon: 'hive', cat: 'bees', base: 12, g: 1.13, desc: 'Fills frames with honey.' },
  grab:   { name: 'The Visible Hand', icon: 'grab', cat: 'arms', base: 30, g: 1.11, range: 1, secs: 2.4, carry: 1, moves: 1, desc: 'Carries things between its neighbours, so you can stop walking.' },
  evader: { name: 'The Wax Evader', icon: 'evader', cat: 'machines', base: 50, g: 1.12, secs: 6, makes: ['frame', 'comb'], desc: 'Scrapes frames for you. Your own clean work still pays more.' },
  spin:   { name: 'The Spin Doctor', icon: 'spin', cat: 'machines', base: 65, g: 1.12, secs: 4, makes: ['comb', 'jar'], desc: 'Spins combs into jars for you. Always a good story.' },
  dock:   { name: 'Sales Dock', icon: 'dock', cat: 'machines', base: 80, g: 1.12, secs: 3, makes: ['jar', 'cash'], desc: 'Sells jars the moment they arrive.' },
  line:   { name: 'Beeline', icon: 'line', cat: 'arms', base: 30, g: 1.06, desc: 'Lays itself from a hive to the house. Never walks, never gets stung.' },
  /* plants: they need certain buildings touching them, and then run everything those make. dig = the big ones wear out plantings close by */
  cabin:  { name: 'The Honey Cabin', icon: 'cabin', cat: 'plants', plant: 1, base: 70, g: 1.35, secs: 8, makes: ['frame', 'cash'], needs: { hive: 1 }, desc: 'Quaint. Takes frames from the hives it touches and does everything by hand, slowly.' },
  works:  { name: 'Honeyworks', size: 3, icon: 'works', cat: 'plants', plant: 1, base: 420, g: 1.2, secs: 2.4, makes: ['jar', 'cash'], mul: 1.15, boost: .25, needs: { hive: 2, evader: 1, spin: 1 }, desc: 'Runs the hives and machines around it and sells the jars. They all work 25% faster.' },
  mill:   { name: 'The Combinat', size: 7, icon: 'mill', cat: 'plants', plant: 1, dig: 1, base: 52000, g: 1.3, secs: .7, makes: ['jar', 'cash'], mul: 2.2, boost: 1.5, tray: 30, needs: { hive: 4, evader: 2, spin: 2, solar: 1 }, desc: 'Chimneys. Everything around it works 2.5 times as fast, and jars sell for ×2.2.' },
  ware:   { name: 'Fulfilment Hive', size: 19, icon: 'ware', cat: 'plants', plant: 1, dig: 1, base: 4e6, g: 1.4, secs: .15, makes: ['jar', 'cash'], mul: 5, boost: 6, tray: 120, needs: { hive: 4, evader: 3, spin: 3, solar: 1, drone: 1, lab: 1 }, desc: 'No windows. Nobody asks what it fulfils. Everything around it works seven times as fast, and jars sell for ×5.' },
  taste:  { name: 'The Tasting Room', size: 3, icon: 'taste', cat: 'plants', plant: 1, base: 900, g: 1.25, secs: 4, makes: ['frame', 'cash'], mul: 1.6, needs: { hive: 2, clover: 1, lavend: 1 }, desc: 'Small jars, big adjectives. Honey sells for 60% more.' },
  sanct:  { name: 'The Bee & Bee', size: 7, icon: 'sanct', cat: 'plants', plant: 1, base: 90000, g: 1.3, secs: 1.6, makes: ['frame', 'cash'], mul: 2.8, tray: 20, needs: { hive: 3, clover: 1, linden: 1, orchard: 1 }, desc: 'Breakfast included. Guests pay ×2.8 to meet the bees.' },
  park:   { name: 'Hundred Acre Would', size: 19, icon: 'park', cat: 'plants', plant: 1, base: 6e6, g: 1.4, secs: .5, makes: ['frame', 'cash'], mul: 7, tray: 60, needs: { hive: 5, lavend: 1, linden: 1, orchard: 1, manuka: 1 }, desc: 'A nature reserve, if you would. Honey sells for ×7 at the gift shop.' },
  /* plantings: hives in reach make their honey */
  clover: { name: 'Clover Clause', icon: 'clover', cat: 'nature', flora: 'Clover honey', gain: .25, base: 60, g: 1.16, range: 1, desc: 'A clover field. Hives in reach make clover honey, worth 25% more.' },
  lavend: { name: 'Purple Reign', icon: 'lavend', cat: 'nature', flora: 'Lavender honey', gain: .4, base: 260, g: 1.18, range: 1, desc: 'A lavender field. Hives in reach make lavender honey, worth 40% more.' },
  linden: { name: 'Linden Loan', icon: 'linden', cat: 'nature', flora: 'Linden honey', gain: .6, base: 3200, g: 1.2, range: 2, desc: 'A linden grove. Hives in reach make linden honey, worth 60% more.' },
  orchard: { name: 'Fruit of the Loan', icon: 'orchard', cat: 'nature', flora: 'Orchard honey', gain: .8, base: 11000, g: 1.2, range: 2, desc: 'An orchard. Hives in reach make blossom honey, worth 80% more.' },
  manuka: { name: 'Manuka Money', icon: 'manuka', cat: 'nature', flora: 'Manuka honey', gain: 1.6, base: 150000, g: 1.25, range: 2, desc: 'Manuka scrub. Hives in reach make manuka honey, worth 160% more. The label does the rest.' },
  buoy:   { name: 'Offshore hive', icon: 'buoy', cat: 'bees', as: 'hive', base: 0, g: 1, water: 1, desc: 'A hive on a raft, for water only. Seaweed honey, sold in no particular country.' },
  bearm:  { name: 'Bear Arms', icon: 'bearm', cat: 'service', base: 900, g: 1.4, range: 3, desc: 'A robot arm with paws. Hugs bears until they leave.' },
  smoke:  { name: 'Smooth Operator', icon: 'smoke', cat: 'service', base: 700, g: 1.22, range: 2, secs: 3, desc: 'Smokes the hives in reach for you. Calm hives are 30% faster.' },
  push:   { name: 'Pollen Pusher', icon: 'push', cat: 'service', base: 1500, g: 1.24, range: 2, secs: 3, desc: 'Dusts hives in reach: 60% faster.' },
  long:   { name: 'Long Arm of the Lawn', icon: 'long', cat: 'arms', base: 1800, g: 1.18, range: 3, secs: 3.4, carry: 3, moves: 1, desc: 'One arm for a whole neighbourhood. Reaches 3 tiles, carries 3.' },
  sign:   { name: 'Buzz Marketing', size: 2, icon: 'sign', cat: 'service', base: 6000, g: 1.6, desc: 'Every sale everywhere +5%.' },
  drone:  { name: 'Drone Capitalism', size: 3, icon: 'drone', cat: 'arms', base: 9000, g: 1.22, range: 8, secs: 5, carry: 6, moves: 1, fly: 1, desc: 'Flies frames home, and anything else where it is needed, within 8 tiles. Stops to charge. Arms never do.' },
  heat:   { name: 'Climate Denier', icon: 'heat', cat: 'service', base: 16000, g: 1.3, range: 2, desc: 'Hives in reach ignore winter and bad ground.' },
  solar:  { name: 'Sunny Disposition', size: 2, icon: 'solar', cat: 'service', base: 420, g: 1.2, range: 2, desc: 'Solar panels. Machines and arms in reach +25%.' },
  lab:    { name: 'The Nectar Institute', size: 3, icon: 'lab', cat: 'service', base: 1100, g: 1.55, secs: 12, desc: 'Bee scientists. They make science, science makes formulas.' },
  /* space only */
  glass:  { name: 'The Glass Ceiling', icon: 'glass', cat: 'space', space: 1, base: 200, g: 1.17, range: 2, desc: 'Greenhouse. Hives in reach get air.' },
  ice:    { name: 'Ice Breaker', icon: 'ice', cat: 'space', space: 1, base: 320, g: 1.2, secs: 5, makes: [null, 'ice'], desc: 'Drills ice, for terraformers.' },
  terra:  { name: 'Terra Firm', size: 3, icon: 'terra', cat: 'space', space: 1, base: 1200, g: 1.22, range: 3, secs: 6, makes: ['ice', 'land'], desc: 'Terraformer. Turns ice into living land.' },
  lift:   { name: 'Upward Mobility', size: 7, icon: 'lift', cat: 'space', space: 1, base: 12000, g: 1.6, secs: 2.5, makes: ['jar', 'cash'], mul: 2.5, tray: 24, desc: 'Space elevator. Jars sell for ×2.5.' },
  nest:   { name: 'Drone nest', hidden: 1, base: 0, g: 1, range: 3, secs: 4, carry: 2, moves: 1, fly: 1, desc: '' },
};
/* The ladder: each permit is paid for once and opens the buildings in gives. need = the one before it.
   path: '' for everyone, dig = Extraction, grow = Nature. You can climb both */
DATA.paths = { '': 'The trunk', dig: 'Extraction', grow: 'Nature' };
DATA.permits = [
  { id: 'craft', path: '', cost: 30, name: 'Cottage industry', why: 'Tell the council it is still a hobby', gives: ['cabin', 'grab', 'evader', 'spin', 'dock'] },
  { id: 'pipes', path: '', need: 'craft', cost: 150, name: 'Plumbing licence', why: 'Have honey reclassified as water', say: 'Buildings lay their own pipes, up to 6 tiles', gives: [] },
  { id: 'works', path: '', need: 'craft', cost: 400, name: 'Light industry', why: 'Start calling the shed “premises”', gives: ['works', 'cell', 'solar'] },
  { id: 'bears', path: '', need: 'works', cost: 1400, name: 'The right to bear arms', why: 'Misread the constitution, on purpose', gives: ['bearm', 'long'] },
  { id: 'study', path: '', need: 'works', cost: 1600, name: 'Independent science', why: 'Fund it until it agrees with you', gives: ['lab'] },
  { id: 'sea', path: '', need: 'works', cost: 9000, tool: 'offshore', name: 'Offshore accounts', why: 'Lobby for offshore hives. The sea had no lawyer', say: 'Build on water', gives: ['buoy'] },
  { id: 'smoke', path: 'dig', need: 'works', cost: 800, name: 'Clean air exemption', why: 'Have the smoke listed as ambience', gives: ['smoke', 'push'] },
  { id: 'fleet', path: 'dig', need: 'smoke', cost: 12000, name: 'Airspace', why: 'Buy the sky a very nice lunch', gives: ['drone', 'sign'] },
  { id: 'mill', path: 'dig', need: 'fleet', cost: 60000, name: 'Heavy industry', why: 'Take the zoning board fishing. On your yacht', gives: ['mill', 'heat'] },
  { id: 'ware', path: 'dig', need: 'mill', cost: 5e6, name: 'Too big to fail', why: 'Get the county to sign for a parcel', gives: ['ware'] },
  { id: 'seeds', path: 'grow', need: 'works', cost: 500, name: 'Seed capital', why: 'Put the flower bed up as collateral', gives: ['clover', 'lavend', 'taste'] },
  { id: 'trees', path: 'grow', need: 'seeds', cost: 8000, name: 'Branch banking', why: 'Open an account at every tree', gives: ['linden', 'orchard'] },
  { id: 'wild', path: 'grow', need: 'trees', cost: 70000, name: 'Rewilding grant', why: 'Get paid to stop mowing', gives: ['sanct', 'manuka'] },
  { id: 'park', path: 'grow', need: 'wild', cost: 5e6, name: 'National park status', why: 'Name it after a senator', gives: ['park'] },
];
DATA.HONEY_X = .03; // every honey you have jarred adds this much to every sale
DATA.WEAR = .5;     // what a big plant leaves of the plantings within 2 tiles
DATA.items = { frame: 'frames', comb: 'combs', jar: 'jars', ice: 'ice' };
DATA.FLY = { trips: 8, rest: .5 }; // a drone's battery: trips on one charge, and how long it charges against how long those trips took
DATA.LINE_MAX = 6; DATA.LINE_SPEED = 1.5; DATA.LINE_GAP = 1.1; // tiles a second, and tiles between two trays: together, how much one belt can take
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
  drone: { node: [...MOVE_TREE, { id: 'bat', name: 'Bigger battery', max: 3, k: 1.4, x: 4, say: n => `Flies ${n} more trips on a charge` }], cap: [{ id: 'swarm', name: 'Swarm logic', k: 7, say: 'Carries triple', carry: 3 }, { id: 'hyper', name: 'Hyperlane', k: 7, say: 'Flies three times as fast', speed: 3 }] },
  evader: { node: MAKE('Cleaner cuts', 'Combs are worth'), cap: [{ id: 'laser', name: 'Laser scraper', k: 9, say: 'Works twice as fast', speed: 2 }, { id: 'craft', name: 'Artisan firmware', k: 9, say: 'Combs are worth 40% more', value: 1.4 }] },
  spin: { node: MAKE('Tighter spin', 'Jars are worth'), cap: [{ id: 'turbo', name: 'Turbofuge', k: 9, say: 'Works twice as fast', speed: 2 }, { id: 'double', name: 'Double dip', k: 9, say: 'Jars are worth 40% more', value: 1.4 }] },
  dock: { node: MAKE('Nicer labels', 'Jars sell for'), cap: [{ id: 'prime', name: 'Same-day delivery', k: 9, say: 'Sells twice as fast', speed: 2 }, { id: 'lux', name: 'Luxury brand', k: 9, say: 'Jars sell for 40% more', value: 1.4 }] },
  smoke: { node: SERVICE, cap: [{ id: 'fog', name: 'Fog machine', k: 6, say: 'Works twice as fast', speed: 2 }, { id: 'zen', name: 'Mindfulness app', k: 6, say: 'Effect 50% stronger', pot: 1.5 }] },
  push: { node: SERVICE, cap: [{ id: 'blow', name: 'Leaf blower', k: 6, say: 'Works twice as fast', speed: 2 }, { id: 'gmo', name: 'Designer pollen', k: 6, say: 'Effect 50% stronger', pot: 1.5 }] },
  solar: { node: [SERVICE[1], { id: 'pot', name: 'Shinier cells', max: 4, k: 1.6, x: .3, say: n => `Output ${n}% higher` }], cap: [{ id: 'track', name: 'Sunflower mounts', k: 6, say: 'Output ×1.6', pot: 1.6 }, { id: 'farm', name: 'Solar farm', k: 6, say: 'Reaches 2 more tiles', range: 2 }] },
  lab: { node: [{ id: 'speed', name: 'More interns', max: 5, k: 1.2, x: .4, say: n => `Science ${n}% faster` }], cap: [{ id: 'peer', name: 'Peer review', k: 5, say: 'Science ×2. The peers are also you', speed: 2 }, { id: 'grant', name: 'Grant money', k: 5, say: 'Science ×1.5, formulas 20% cheaper', speed: 1.5, grant: 1 }] },
  glass: { node: [SERVICE[1], { id: 'pot', name: 'Grow lamps', max: 4, k: 1.6, x: .25, say: n => `Hives in reach ${n}% faster` }], cap: [{ id: 'farm', name: 'Vertical farm', k: 6, say: 'Effect ×1.6', pot: 1.6 }, { id: 'biome', name: 'Biodome', k: 6, say: 'Reaches 2 more tiles', range: 2 }] },
  ice: { node: [{ id: 'speed', name: 'Hotter drill', max: 4, k: 1.2, x: .4, say: n => `Drills ${n}% faster` }, { id: 'cap', name: 'Bigger freezer', max: 3, k: .6, x: 6, say: n => `Holds ${n} more` }], cap: [{ id: 'core', name: 'Core values', k: 7, say: 'Drills ×2.5', speed: 2.5 }, { id: 'comet', name: 'Comet catcher', k: 7, say: 'Drills ×1.5, holds double', speed: 1.5, tray: 2 }] },
  terra: { node: [{ id: 'speed', name: 'Growth mindset', max: 4, k: 1.2, x: .5, say: n => `Terraforms ${n}% faster` }, { id: 'range', name: 'Longer hose', max: 3, k: 1.8, x: 1, say: n => `Reaches ${n} more tile${n > 1 ? 's' : ''}` }], cap: [{ id: 'twin', name: 'Double nature', k: 6, say: 'Two tiles per ice', yield: 2 }, { id: 'world', name: 'Global warming', k: 6, say: 'Reaches the whole planet', world: 1 }] },
  lift: { node: MAKE('First-class cabin', 'Jars sell for'), cap: [{ id: 'express', name: 'Express car', k: 7, say: 'Twice as fast', speed: 2 }, { id: 'exit', name: 'Exit strategy', k: 7, say: 'Jars sell for 60% more', value: 1.6 }] },
  heat: { node: [SERVICE[1]] }, bearm: { node: [SERVICE[1]] }, line: { node: [{ id: 'speed', name: 'Faster belt', max: 4, k: 1.5, x: .6, say: n => `Runs ${n}% faster` }, { id: 'carry', name: 'Taller trays', max: 3, k: 2.4, x: 1, say: n => `Every tray holds ${n} more` }] }, sign: { node: [] },
};
const PLANT = (a, b, x, y) => ({ node: [{ id: 'speed', name: a, max: 4, k: .9, x: .35, say: n => `Works ${n}% faster` }, { id: 'value', name: b, max: 4, k: 1.2, x: .15, say: n => `Honey sells for ${n}% more` }], cap: [{ id: 'fast', name: x[0], k: 6, say: x[1], speed: 2 }, { id: 'dear', name: y[0], k: 6, say: y[1], value: 1.5 }] });
for (const [k, ...a] of [['cabin', 'Another aunt', 'Gingham lids'], ['works', 'Extra shifts', 'Nicer labels'], ['mill', 'No lunch', 'Bigger claims'], ['ware', 'No doors', 'Prime honey'], ['taste', 'Longer pours', 'Longer words'], ['sanct', 'More beds', 'Linen napkins'], ['park', 'More trails', 'Gift shop']]) DATA.trees[k] = PLANT(...a, ['Night shift', 'Works twice as fast'], ['Heritage brand', 'Honey sells for 50% more']);
for (const k of ['clover', 'lavend', 'linden', 'orchard', 'manuka']) DATA.trees[k] = { node: [{ id: 'pot', name: 'Greener thumbs', max: 4, k: 1.4, x: .3, say: n => `Its honey is worth ${n}% more extra` }, { id: 'range', name: 'Longer roots', max: 2, k: 2.5, x: 1, say: n => `Reaches ${n} more tile${n > 1 ? 's' : ''}` }] };
DATA.CAP_POINTS = 5;

/* Developing land in bulk. */
DATA.bulk = {
  cell: { name: 'Cookie cutter', desc: 'Stamps a Honeyworks with everything it needs, in one tap.' },
  estate: { name: 'Combglomerate', plots: 9, desc: 'One factory the size of a plot. Does everything.' },
};
DATA.ESTATE_MAX = 10;

/* Lab work. One formula is in the jar at a time; each level strengthens it. Effects multiply: up to x per level. */
DATA.formulas = [
  { id: 'raw',    name: 'Raw and Honest', cost: 0,  desc: 'Just honey. Ingredients: honey' },
  { id: 'lite',   name: 'Honey Lite',     cost: 6,  fx: { fill: .3 }, desc: 'Half the honey, same jar', say: n => `Hives +${n}%` },
  { id: 'inst',   name: 'Instant Honey',  cost: 10, fx: { robot: .2 }, desc: 'Just add honey', say: n => `Machines +${n}%` },
  { id: 'hot',    name: 'Hot Honey',      cost: 18, fx: { price: .3 }, desc: 'Goes on pizza. Goes on everything', say: n => `Sales +${n}%` },
  { id: 'royal',  name: 'Placebo Royale', cost: 40, fx: { jelly: .5, price: .15 }, desc: 'Works if you believe the label', say: n => `Royal jelly +${n}%, sales +${Math.round(n * .3)}%` },
  { id: 'dark',   name: 'Dark Matter Honey', cost: 120, space: 1, fx: { price: .3, fill: .2, robot: .1 }, desc: 'Weighs more than the spoon', say: n => `Sales +${n}%, hives +${Math.round(n * .67)}%` },
];
DATA.FORM_MAX = 6;
/* How moreish the honey is. Each step sells more, and brings the inspector sooner. */
DATA.crave = [
  { name: 'Food',            text: 'People eat it, then stop' },
  { name: 'Moreish',         text: 'One spoon becomes three', cost: 5 },
  { name: 'Hard to put down', text: 'The jar no longer has a lid', cost: 14 },
  { name: 'Habit-forming',   text: 'Now with a streak counter', cost: 35 },
  { name: 'Endless Scroll',  text: 'The jar refills itself while you look away', cost: 80 },
  { name: 'Terms apply',     text: 'Quitting requires a phone call', cost: 180 },
  { name: 'Load-bearing',    text: 'Society cannot function without it', cost: 400 },
];
DATA.CRAVE_X = .22;
DATA.hearing = { title: 'The inspector has questions', ask: ['“Is this honey addictive?”', '“Why does the jar vibrate?”', '“What is a ‘retention spoon’?”', '“Why did my nephew sell his bike?”', '“Is ‘more’ a flavour?”'],
  opts: [{ id: 'blame', name: 'Blame the bees', text: 'Even odds' }, { id: 'pay', name: 'Pay the fine', text: 'Safe and dull' }, { id: 'leaf', name: 'Put a leaf on the label', text: 'Looks natural. No visits for a while' }] };

/* The Honey House grows. Rooms are shared by every planet's house. x = effect per level. */
/* the store keeps finished jars until the price suits you: this many at first, four times as many per level */
/* what your honey waits in, inside on the bench and outside in the yard: [name, jars it holds] */
DATA.STORES = [['Jars', 9], ['Buckets', 50], ['Barrels', 200], ['The oak vat', 800], ['The steel vat', 3200], ['The copper kettle', 12800], ['Twin towers of honey', 51200], ['The tank farm', 204800], ['The reservoir', 819200]];
DATA.rooms = [
  { id: 'cellar', name: 'Honey store',   max: 8, base: 60,    k: 5,   x: .05, say: l => `${DATA.STORES[l][0]}: room for ${DATA.STORES[l][1].toLocaleString('en-US')} jars, every sale +${4 * l}%` },
  { id: 'loft',   name: 'Storage loft',  max: 5, base: 90,    k: 3.2, x: 40, say: l => `Room for ${40 + 40 * l} frames` },
  { id: 'nest',   name: 'Drone nest',    max: 6, base: 350,   k: 4,   x: 1,  say: l => `${l} house drone${l > 1 ? 's' : ''}, flying frames home from 3 tiles around` },
  { id: 'glass',  name: 'Conservatory',  max: 5, base: 900,   k: 4.5, x: .3, say: l => `Hives within 2 tiles +${30 * l}%` },
  { id: 'office', name: 'Corner office', max: 5, base: 5000,  k: 6,   x: .07, say: l => `Research ${7 * l}% cheaper` },
  { id: 'cafe',   name: 'Cat café',      max: 1, base: 40000, k: 1,   x: 1,  say: () => 'Biscuit earns 1 royal jelly a minute' },
];
DATA.stages = [[0, 'Garden shed'], [3, 'Cottage'], [6, 'Farmhouse'], [11, 'Manor'], [16, 'Headquarters'], [24, 'Honey Tower']]; // by rooms built

/* Head-office research. max 1 = one-off. */
/* the spinner, by level of Extraction economy: what stands in the house looks the part */
DATA.spinners = ['Salad spinner', 'Spin class', 'Tumble dryer', 'Merry-go-honey', 'Copper whopper', 'Swirly bird', 'G-force', 'Centri-fudge', 'The golden whirl'];
DATA.tools = [
  { id: 'blade',   icon: 'blade',  name: 'Cutting edge',   max: 5,  base: 35,   k: 13, shed: 1, desc: 'Every scraper you buy: Wax Evaders +15%.' },
  { id: 'sq',      icon: 'squeegee', name: 'Squeegee',     max: 4,  base: 25,   k: 7, shed: 1,  desc: 'Pushes more honey at once.' },
  { id: 'spinner', icon: 'drum',   name: 'Honey spinner',  max: 1,  base: 45,   k: 1, shed: 1,  desc: 'Spins combs clean, several at a time.' },
  { id: 'drum',    icon: 'drum',   name: 'Extraction economy', max: 8, base: 70, k: 6, shed: 1, desc: 'Fewer turns, bigger loads. Spin Doctors +10%.' },
  { id: 'bionic',  icon: 'bionic', name: 'Bionic arm',     max: 6,  base: 2500, k: 4.5, shed: 1, desc: 'Scrapes your own frame whenever you let go.' },
  { id: 'barrow',  icon: 'barrow', name: 'Wheelbarrow',   max: 4,  base: 60,   k: 7, shed: 1, desc: 'Carry 4 more frames on every walk home.' },
  { id: 'flowers', icon: 'flower', name: 'Growth stocks',  max: 60, base: 40,   k: 2.6,  desc: 'Every hive +8%.' },
  { id: 'comb',    icon: 'comb',   name: 'Deep pockets',   max: 60, base: 70,   k: 2.7,  desc: 'Every frame +15%.' },
  { id: 'servo',   icon: 'grab',   name: 'Arms race',      max: 30, base: 400,  k: 3.4,  desc: 'Every arm, drone and machine +10%.' },
  { id: 'seed',    icon: 'sprout', name: 'Seed funding',   max: 12, base: 3e6,  k: 6, space: 1, desc: 'Terraforming +30%.' },
  { id: 'offshore', icon: 'wave',  name: 'Offshore accounts', max: 1, base: 9000, k: 1, perm: 1, desc: 'Build on water.' },
  { id: 'picnic',  icon: 'bear',   name: 'Bear market hedge', max: 1, base: 30000, k: 1, desc: 'The bear brings jelly instead of eating frames.' },
  { id: 'net',     icon: 'net',    name: 'Safety net',     max: 1,  base: 2e6,  k: 1,    desc: 'Signs any investor you miss.' },
  { id: 'agent',   icon: 'land',   name: 'Manifest Nectarny', max: 1, base: 5e6, k: 1,   desc: 'Buys the cheapest plot when it is under a tenth of your cash.' },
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
  { id: 'c_robot', name: 'Overtime candle', col: '#2a7f9e', desc: 'Robots work twice as fast', secs: 90 },
  { id: 'c_price', name: 'Hype candle',     col: '#d9286b', desc: 'Honey sells for 60% more', secs: 90 },
];

DATA.buffs = {
  rush:   { name: 'Bull run',        desc: 'Hives fill 4x faster', col: '#3f9d4a' },
  slick:  { name: 'Slippery slope',  desc: 'Blade is far wider', col: '#d9286b' },
  turbo:  { name: 'Sugar high',      desc: 'Robots work 3x faster', col: '#2a7f9e' },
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
  { id: 'blue', role: 'Blue-chip stock', name: 'Blue-banded bee', tier: 3, eff: .60, stat: 'gold', say: n => `Foreign investors visit ${n}% more often`, look: ['#3aa0ff', '#132a56', '#ffd98a', '#e2f0ff'], from: ['sting', 'carni'], clue: 'Harmless, mountain-born, very blue.' },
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
DATA.comb = { name: 'The Dyson Swarm', rings: 6, base: 5e17, k: 3 };

/* Goals: one at a time, always on screen. p = [have, need]. */
const HAS = k => SIM.count(k), OPEN = i => SIM.S.pl[i].open ? 1 : 0;
const GREEN = () => SIM.greenest();
DATA.goals = [
  { t: 'Tap the hive', go: 'hive', how: 'You pick up the frame and carry it home.', p: S => [S.st.pulled, 1], r: { cash: 3 } },
  { t: 'Go into the Honey House and scrape the wax off', go: 'house', how: 'Drag across the wax.', p: S => [S.st.hand, 1], r: { cash: 4 } },
  { t: 'Fill a jar: squeegee the honey down', go: 'house', how: 'One frame fills one jar.', p: S => [S.st.spun, 1], r: { wax: 5 } },
  { t: 'Sell your first jar', go: 'panel:market', how: 'In the Market. The price moves: ▲ is a good time.', p: S => [S.st.sales, 1], r: { cash: 14 } },
  { t: 'Build two more hives, side by side', go: 'build:hive', how: 'Close to home means a short walk.', p: () => [HAS('hive'), 3], r: { wax: 10 } },
  { t: 'Hold a hive to smoke it calm', go: 'hive', how: 'Taking frames annoys bees. Angry bees sting.', p: S => [S.st.smoked, 1], r: { jelly: 1, cash: 10 } },
  { t: 'Buy a honey spinner', go: 'up:tools', how: 'In Upgrades. Opens up machines.', p: S => [S.up.spinner || S.rb.spin ? 1 : 0, 1], r: { cash: 25 } },
  { t: 'Trade your jars for buckets', go: 'panel:market', how: 'In the Market. More room lets you wait for a good price.', p: S => [Math.min(1, S.hx.cellar), 1], r: { cash: 60 } },
  { t: 'Get your first permit: Cottage industry', go: 'up:permits', how: 'In Upgrades, under Permits. Permits open new buildings.', p: S => [S.perm.craft ? 1 : 0, 1], r: { cash: 60 } },
  { t: 'Light a candle', go: 'up:tools', how: 'In Upgrades. Costs wax, helps for 90 seconds.', p: S => [S.st.candles, 1], r: { jelly: 2 } },
  { t: 'Buy the plot next door', go: 'plot', how: 'Tap land next to yours. More plots, more buildings.', p: () => [SIM.plotsOwned(), 2], r: { cash: 120 } },
  { t: 'Build a Honey Cabin touching a hive', go: 'build:cabin', how: 'It takes the frames from hives it touches and sells the honey itself.', p: () => [Math.min(1, SIM.running('cabin') + SIM.running('works')), 1], r: { cash: 150 } },
  { t: 'Get the plumbing licence', go: 'up:permits', how: 'Then buildings lay their own pipes. No more long walks.', p: S => [S.perm.pipes ? 1 : 0, 1], r: { cash: 250 }, gift: { jelly: 3 } },
  { t: 'Hire bumblebees', go: 'up:bees', how: 'In Upgrades, under Bees. They cost royal jelly.', p: S => [S.bees.bumble ? 1 : 0, 1], r: { wax: 25 } },
  { t: 'Open a Honeyworks', go: 'build:works', how: 'It needs two hives, a Wax Evader and a Spin Doctor touching it.', p: () => [Math.min(1, SIM.running('works')), 1], r: { jelly: 3, cash: 200 } },
  { t: 'Add two rooms to the Honey House', go: 'up:house', how: 'In Upgrades.', p: S => [Math.min(2, SIM.rooms() - S.hx.cellar), 2], r: { jelly: 2, cash: 300 } },
  { t: 'Give one building two upgrades', go: 'arm', how: 'Tap a building.', p: S => [SIM.bestTree(), 2], r: { cash: 200 } },
  { t: 'Hit a quarterly target', go: 'panel:season', how: 'Process enough frames before the season ends.', p: S => [S.st.orders, 1], r: { jelly: 2, wax: 15 } },
  { t: 'Add a drone nest to the house', go: 'up:house', how: 'House drones fetch frames from 3 tiles around.', p: S => [S.hx.nest, 1], r: { jelly: 3 } },
  { t: 'Keep hives in three biomes', go: 'build:hive', how: 'Each ground makes its own honey.', p: () => [SIM.biomesUsed(), 3], r: { jelly: 4 } },
  { t: 'Own five plots', go: 'plot', how: 'Tap a sale sign on the land.', p: () => [SIM.plotsOwned(), 5], r: { jelly: 4 } },
  { t: 'Build a lab for the bee scientists', go: 'build:lab', how: 'Science makes formulas. Formulas make money.', p: () => [HAS('lab'), 1], r: { jelly: 3 } },
  { t: 'Put a new formula in the jar', go: 'up:lab', how: 'In Upgrades, under Lab.', p: S => [S.form !== 'raw' ? 1 : 0, 1], r: { jelly: 4 } },
  { t: 'Stamp a Cookie cutter cell', go: 'build:cell', how: 'A whole working line in one tap.', p: S => [S.st.cells, 1], r: { jelly: 4 } },
  { t: 'Make an acquisition', go: 'up:company', how: 'In Upgrades. Every sale ×1.2.', p: S => [Object.keys(S.deals).length, 1], r: { jelly: 3 } },
  { t: 'Breed a new bee', go: 'up:bees', how: 'In Upgrades, under Bees. Pick two bees you own.', p: S => [S.st.bred, 1], r: { jelly: 6 } },
  { t: 'Pave a plot into a Combglomerate', go: 'estate', how: 'Tap a plot of yours. It earns without any buildings.', p: () => [SIM.estates(), 1], r: { jelly: 6 } },
  { t: 'Own a quarter of Planet Bee', go: 'plot', how: 'Zoom out to buy faster.', p: () => [SIM.plotsOwned(0), 23], r: { jelly: 10 } },
  { t: 'Sign a foreign investor', go: '', how: 'Tap the UFO before it flies off.', p: S => [S.st.gold, 1], r: { jelly: 3 } },
  { t: 'Own half of Planet Bee', go: 'plot', how: 'The bees never asked who owned the first half.', p: () => [SIM.plotsOwned(0), 46], r: { jelly: 14 } },
  { t: 'Make the honey habit-forming', go: 'up:lab', how: 'Stickiness, under Lab in Upgrades. Entirely legal.', p: S => [S.crave, 3], r: { jelly: 8 } },
  { t: 'Run five Combglomerates', go: 'estate', how: 'Tap plots of yours to pave them.', p: () => [SIM.estates(), 5], r: { jelly: 15 } },
  { t: 'Own all of Planet Bee', go: 'plot', how: 'Then there is only up.', p: () => [SIM.plotsOwned(0), 92], r: { jelly: 50 } },
  { t: 'Zoom all the way out and buy a rocket', go: 'zoom', how: 'Tap Honeymoon.', p: () => [OPEN(1), 1], r: { jelly: 20 } },
  { t: 'Drill ice and feed it to a terraformer', go: 'space', how: 'Ice Breaker, arm, Terra Firm, touching.', p: S => [S.st.green, 1], r: { jelly: 15 } },
  { t: 'Build a space elevator', go: 'build:lift', how: 'Ships honey home by the crate.', p: () => [HAS('lift'), 1], r: { jelly: 15 } },
  { t: 'Terraform a quarter of a planet', go: 'air', how: 'More green, more air, faster hives.', p: () => [Math.floor(GREEN() * 100), 25], r: { jelly: 25 } },
  { t: 'Breed a bee that needs a helmet', go: 'up:bees', how: 'Some pairs only work in vacuum.', p: S => [DATA.bees.some(b => b.space && S.bees[b.id]) ? 1 : 0, 1], r: { jelly: 25 } },
  { t: 'Land on the Red Plan-Bee', go: 'zoom', how: 'Own the whole Moon first.', p: () => [OPEN(2), 1], r: { jelly: 30 } },
  { t: 'Terraform half a planet', go: 'air', how: 'More terraformers, or taller Combglomerates.', p: () => [Math.floor(GREEN() * 100), 50], r: { jelly: 35 } },
  { t: 'Put a ring on Saturnectar', go: 'zoom', how: 'Own all of Mars first.', p: () => [OPEN(3), 1], r: { jelly: 40 } },
  { t: 'Terraform a whole planet', go: 'air', how: 'Every last tile.', p: () => [Math.floor(GREEN() * 100), 100], r: { jelly: 60 } },
  { t: 'Zoom out, tap the Sun, launch a Dyson Swarm', go: 'zoom', how: 'The last customer.', p: S => [S.comb, 1], r: { jelly: 40 } },
  { t: 'Own the Sun', go: 'zoom', how: 'Six shells.', p: S => [S.comb, 6], r: { jelly: 100 } },
];

/* the plan: goals in chapters, by the number of the first goal */
DATA.chapters = [
  [0,  'By hand',             'You pick, carry, scrape, squeeze and sell.'],
  [6,  'Stop walking',        'Buildings lay their own pipes. You keep the craft.'],
  [12, 'Hands off',           'Machines scrape, spin and sell.'],
  [19, 'Think bigger',        'New ground, new honey, bee scientists.'],
  [26, 'Buy the planet',      'Why build when you can pave?'],
  [33, 'Honeymoon',           'Rockets, ice and air.'],
  [38, 'The Red Plan-Bee',    'Mars, but with a sales target.'],
  [40, 'Saturnectar',         'If you like it, put a ring on it.'],
  [42, 'The Sun',             'It was just sitting there.'],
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
  [() => HAS('smoke'), 'PR department asks reporters if they smell something nice'],
  [() => SIM.biomesUsed() > 2, 'Lavender field smells of money, and lavender'],
  [S => S.season === 2, 'Markets close higher; leaves close lower'],
  [() => HAS('heat'), 'Climate Denier insists it has always been this warm'],
  [() => SIM.estates(), 'Wetland successfully redeveloped into Combglomerate'],
  [() => OPEN(1), 'Honeymoon phase going well, say all parties'],
  [() => OPEN(1), 'Moon landing real, moon honey “also real, legally”'],
  [() => HAS('solar'), 'Sun asks for royalties, told to read the contract'],
  [() => HAS('lab'), 'Study funded by honey finds honey is good'],
  [() => HAS('lab'), 'Four out of five bee scientists “too busy to comment”'],
  [S => S.crave > 0, 'Man “just having one more spoon” since Tuesday'],
  [S => S.crave > 1, 'Toast now considered a delivery device'],
  [S => S.crave > 2, 'Honey reminds users they have not opened the jar today'],
  [S => S.crave > 3, 'Wellness app helps you quit honey, sponsored by honey'],
  [S => S.crave > 4, 'Customer on hold to cancel since spring; hold music is buzzing'],
  [S => S.crave > 5, 'Economists: removing honey now “structurally unwise”'],
  [S => S.form === 'lite', 'Honey Lite contains 50% less honey, 100% more adjective'],
  [S => S.form === 'inst', 'Instant Honey: “just add honey”, says label'],
  [() => HAS('glass'), 'Bees break Glass Ceiling, asked to pay for it'],
  [() => HAS('terra'), 'Moon rezoned as “lawn”'],
  [() => HAS('lift'), 'Space elevator stuck between floors, floors not found'],
  [() => GREEN() >= .25, 'First rain on another world; umbrellas up 900%'],
  [() => GREEN() >= .5, 'Bees remove helmets, regret smelling Biscuit'],
  [S => S.hx.nest > 2, 'House drones form union, then formation'],
  [S => S.hx.cafe, 'Cat café opens. No coffee. One cat'],
  [() => OPEN(2), 'Mars colony has no oxygen, excellent toast'],
  [() => OPEN(3), 'Saturn accepts ring back, keeps deposit'],
  [S => S.deals.llc, 'Bees surprised to learn they are shareholders, not told of what'],
  [S => S.mk.raids, 'Honey police find 400 burner phones, all buzzing'],
  [S => S.mk.n > 3, 'Honey price “acting perfectly normal”, says man sweating'],
  [S => S.mk.heat > 40, 'Honey rumours “too specific”, say rumour experts'],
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
/* moving the honey price by hand. secs: price in seconds of income, push: how far the price jumps, heat: suspicion out of 100 */
DATA.schemes = [
  { id: 'pump',  icon: 'horn', name: 'Start a rumour',       desc: 'Price up. “Doctors say honey cures Mondays.”', secs: 8, push: .6, heat: 28 },
  { id: 'hoard', icon: 'lock', name: 'Lose the warehouse key', desc: 'Dips for 15 seconds, then soars. Sell then.', secs: 15, push: -.3, heat: 42 },
];
DATA.MARKET = { open: 3000, spring: 1.2, wait: 15, cool: .7, fade: 25, bribe: 30, halt: 60 };
DATA.badges = [
  { id: 'first',   name: 'First scrape',     desc: 'Uncap a frame by hand', ok: S => S.st.hand >= 1 },
  { id: 'hand25',  name: 'Steady hand',      desc: 'Uncap 25 frames by hand', ok: S => S.st.hand >= 25 },
  { id: 'hand100', name: 'Wax whisperer',    desc: 'Uncap 100 frames by hand', ok: S => S.st.hand >= 100 },
  { id: 'hot',     name: 'Hot streak',       desc: 'Finish a frame at ×4', ok: S => S.st.mult >= 4 },
  { id: 'combo',   name: 'Smooth operator',  desc: 'Uncap 60 cells in one unbroken combo', ok: S => S.st.combo >= 60 },
  { id: 'artisan', name: 'Artisan',          desc: 'Reach a 10-frame artisan streak', ok: S => S.art >= 10 },
  { id: 'row',     name: 'Buzzing suburb',   desc: 'Keep 12 hives', ok: () => HAS('hive') >= 12 },
  { id: 'h40',     name: 'Bee baron',        desc: 'Keep 40 hives', ok: () => HAS('hive') >= 40 },
  { id: 'h96',     name: 'Whole-planet honey',         desc: 'Own every plot on Planet Bee', ok: () => SIM.plotsOwned(0) >= 92 },
  { id: 'robots',  name: 'Redundancies',     desc: 'Sell a jar no human ever touched', ok: S => S.st.auto >= 1 },
  { id: 'robot12', name: 'Vice president of arm', desc: 'Employ 12 arms and drones', ok: () => HAS('grab') + HAS('long') + HAS('drone') + HAS('smoke') + HAS('push') >= 12 },
  { id: 'gold10',  name: 'Series Bee funding',        desc: 'Sign 10 foreign investors', ok: S => S.st.gold >= 10 },
  { id: 'bear',    name: 'Bullish',          desc: 'Chase off a bear market', ok: S => S.st.bear >= 1 },
  { id: 'est10',   name: 'Urban sprawl',     desc: 'Run ten Combglomerates', ok: () => SIM.estates() >= 10 },
  { id: 'biome6',  name: 'Terroir',          desc: 'Run hives in six different biomes', ok: () => SIM.biomesUsed() >= 6 },
  { id: 'cells10', name: 'Copy, paste',      desc: 'Stamp ten Cookie cutter cells', ok: S => S.st.cells >= 10 },
  { id: 'year',    name: 'Annual report',    desc: 'Trade through a whole year', ok: S => S.year >= 1 },
  { id: 'orders',  name: 'Reliable supplier', desc: 'Hit 8 quarterly targets', ok: S => S.st.orders >= 8 },
  { id: 'home',    name: 'Home sweet comb',  desc: 'Build 15 rooms on the Honey House', ok: () => SIM.rooms() >= 15 },
  { id: 'solar5',  name: 'Bright idea',      desc: 'Keep 5 solar arrays', ok: () => HAS('solar') >= 5 },
  { id: 'form',    name: 'Nobeel Prize',     desc: 'Research every formula', ok: S => DATA.formulas.every(f => !f.cost || S.forms[f.id]) },
  { id: 'crave6',  name: 'Just one more',    desc: 'Make honey load-bearing', ok: S => S.crave >= 6 },
  { id: 'glass5',  name: 'Greenhouse gains', desc: 'Keep 6 greenhouses', ok: () => HAS('glass') >= 6 },
  { id: 'lift',    name: 'Going up',         desc: 'Build a space elevator', ok: () => HAS('lift') >= 1 },
  { id: 'air',     name: 'Helmets off',      desc: 'Terraform half a planet', ok: () => GREEN() >= .5 },
  { id: 'eden',    name: 'Second Nature',    desc: 'Terraform a whole planet', ok: () => GREEN() >= 1 },
  { id: 'space',   name: 'One small buzz',   desc: 'Open the Honeymoon', ok: () => OPEN(1) },
  { id: 'sp6',     name: 'Beekeeper’s dozen, halved', desc: 'Know 6 kinds of bee', ok: S => Object.keys(S.bees).length >= 6 },
  { id: 'sp16',    name: 'Full bee book',    desc: 'Know all 16 kinds of bee', ok: S => Object.keys(S.bees).length >= 16 },
  { id: 'f5k',     name: 'Industrial sweetness', desc: 'Process 5,000 frames', ok: S => S.st.frames >= 5000 },
  { id: 'mil',     name: 'Honey money',      desc: 'Earn $1M in total', ok: S => S.st.earned >= 1e6 },
  { id: 'bil',     name: 'Liquid gold',      desc: 'Earn $1B in total', ok: S => S.st.earned >= 1e9 },
  { id: 'sun',     name: 'Keeper of the sun', desc: 'Finish the Dyson Swarm', ok: S => S.comb >= 6 },
  { id: 'deals',   name: 'Monopollenly',     desc: 'Make every acquisition', ok: S => Object.keys(S.deals).length >= 10 },
  { id: 'press25', name: 'Under pressure',  desc: 'Squeegee 25 combs clean', ok: S => S.st.pressed >= 25 },
  { id: 'tools', name: 'All the gear',     desc: 'Own every scraper and squeegee', ok: S => S.up.blade >= 5 && S.up.sq >= 4 },
  { id: 'aged', name: 'Aged to perfection', desc: 'Sell 50 jars at once at 1.5x or better', ok: S => S.st.aged >= 1 },
  { id: 'schemes', name: 'Hidden hand',     desc: 'Nudge the honey price ten times', ok: S => S.mk.n >= 10 },
  { id: 's_inside', secret: 1, name: 'Insider trading',  desc: 'Sold a half-full store or more at twice the price', hint: 'Patience, a rumour and a very big vat.' },
  { id: 's_raid',   secret: 1, name: 'Caught sticky-handed', desc: 'Got raided by the honey police', hint: 'Someone is watching the price. Keep going.', ok: S => S.mk.raids >= 1 },
  { id: 's_stroke', secret: 1, name: 'Without lifting a finger', desc: 'Uncapped a whole frame in one stroke', hint: 'The blade never leaves the comb.' },
  { id: 's_cat',    secret: 1, name: 'Cat burglar',     desc: 'Petted Biscuit seven times', hint: 'Someone is asleep on the job.' },
  { id: 's_catn',   secret: 1, name: 'Catstronaut',     desc: 'Found Biscuit in space', hint: 'How did you get up here?' },
  { id: 's_air',    secret: 1, name: 'Breath of fresh air', desc: 'Petted Biscuit on another world, no helmet', hint: 'Biscuit would like that thing off.' },
  { id: 's_leaf',   secret: 1, name: 'All natural', desc: 'Put five leaves on the label', hint: 'Inspectors love greenery.', ok: S => S.st.leaf >= 5 },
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
