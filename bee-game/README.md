# Humdinger

A 3D beekeeping game about capitalism taken too far. Start with one hive and a butter knife, automate it, buy the whole planet plot by plot, then expand to three more planets and the Sun.

It is separate from the coffee app in this repository and shares no code with it.

## Run it

No build step. Serve this folder and open it:

    python3 -m http.server 8000 --directory bee-game

## How it plays

- **By hand:** pick a frame and carry it home (four at a time until you buy a wheelbarrow), scrape off the wax, squeegee the honey down, sell it.
- **Bases:** zoomed out, each group of buildings has a pin. Pink means it needs you, and the icon says what for. Bases round the back ride the planet's edge. Tap a pin to fly there.
- **The Market:** one panel for everything you do with honey. How full your store is, the live price, sell all or half, buy the next store, and tricks to push the price up. Overdo those and the honey police raid you.
- **Containers:** all processed honey goes into what you own: nine jars, then buckets, barrels, vats and tank farms. The same ones, equally full, stand on the bench and beside the house outside. What does not fit goes at half price.
- **Four buttons:** House, Market, Upgrades and Build. Badges sit at the top, next to Settings.
- **Upgrades:** one panel with tabs: the tools you hold, rooms and robots for the house, bees, the lab, and research and acquisitions for the company. The honey spinner has nine levels, and each one looks different.
- **Arms and drones:** arms are short but never stop. Drones fly further, then sit on the pad to charge; solar panels in reach charge them twice as fast.
- **Beelines:** belts from hive to house. They have a top speed, fill up, merge into each other, and give a full refund when taken up.
- **Your frame and theirs:** the frame in front is always yours. Honey House robots work their own line behind it. A bionic arm takes over your blade when you let go.
- **Automation:** hive → arm → Wax Evader → Spin Doctor → Sales Dock. Arms only reach nearby tiles; Beelines, long arms and drones cover distance. Every building has its own upgrade tree with a choice of final form.
- **Space on the ground:** hives take one hexagon; labs, billboards, drone nests and elevators take two to seven. R turns them.
- **Land:** each planet is a generated hex globe. Biomes trade off hive speed, honey price, machine speed and arm reach. Own every plot to unlock the next rocket.
- **At scale:** Cookie cutter stamps whole cells, Combglomerates pave whole plots, and one button develops everything you own.
- **Space:** no air. Greenhouses keep hives going, Ice Breakers feed terraformers, and planets turn green, then blue-skied, in four steps. Space elevators sell for more.
- **The Honey House:** grows from a garden shed to a tower: loft, drone nest, conservatory, corner office, cat café. The workshop window looks out on your own hives.
- **The lab:** bee scientists research formulas and make the honey ever harder to put down, until the inspector calls.
- **Also:** solar panels, four seasons, 16 bees to hire and breed, candles, acquisitions, badges and secret badges.

## Full screen on iPhone

iPhone Safari only allows full screen for video, so the game is set up as a Home Screen app instead: serve this folder over HTTPS, open it in Safari, then Share, Add to Home Screen. `manifest.json` and the icons are for that. Everywhere else the full-screen button works directly.

## Files

| File | What is in it |
| --- | --- |
| `js/data.js` | All content, prices and jokes |
| `js/geo.js` | Planet generation: hex sphere, biomes, plots |
| `js/sim.js` | The rules. No drawing, so it can run headlessly |
| `js/kit.js`, `js/models.js` | 3D building blocks and every model |
| `js/post.js` | Contact shadows, glow and colour finish |
| `js/view.js` | Planets, camera, arms, bees |
| `js/house.js` | The bench: wax, the flowing honey sheet, squeegee, spinner |
| `js/ui.js`, `js/main.js` | Menus, input, saving |
| `tools/balance.cjs` | A bot that plays and prints the pacing: `node tools/balance.cjs 3` |

three.js r160 is bundled in `vendor/` under its MIT licence.
