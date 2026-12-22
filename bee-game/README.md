# Humdinger

A 3D beekeeping game about capitalism taken too far. Start with one hive and a butter knife, automate it, buy the whole planet plot by plot, then expand to three more planets and the Sun.

It is separate from the coffee app in this repository and shares no code with it.

## Run it

No build step. Serve this folder and open it:

    python3 -m http.server 8000 --directory bee-game

## How it plays

- **By hand:** pull a frame, scrape off the wax, squeegee the honey down into the jar, sell it at a good price. The tool shed sells bigger scrapers and squeegees, and later a spinner.
- **Bases:** zoomed out, each group of buildings has a pin. Pink means it needs you, and the icon says what for. Bases round the back ride the planet's edge. Tap a pin to fly there.
- **The honey exchange:** bet on the price, then nudge it with rumours, leaks and lost keys. Get greedy and the honey police raid you.
- **The cellar:** keep finished jars in barrels and sell them when the price suits you. Selling a lot at once pushes the price down.
- **Your frame and theirs:** the frame in front is always yours. Honey House robots work their own line behind it. A bionic arm from the tool shed takes over your blade when you let go.
- **Automation:** hive → arm → Wax Evader → Spin Doctor → Sales Dock. Arms only reach nearby tiles; Beelines, long arms and drones cover distance. Every building has its own upgrade tree with a choice of final form.
- **Space on the ground:** hives take one hexagon; labs, billboards, drone nests and elevators take two to seven. R turns them.
- **Land:** each planet is a generated hex globe. Biomes trade off hive speed, honey price, machine speed and arm reach. Own every plot to unlock the next rocket.
- **At scale:** Cookie cutter stamps whole cells, Combglomerates pave whole plots, and one button develops everything you own.
- **Space:** no air. Greenhouses keep hives going, Ice Breakers feed terraformers, and planets turn green, then blue-skied, in four steps. Space elevators sell for more.
- **The Honey House:** grows from a garden shed to a tower: loft, drone nests, conservatory, silo, corner office, cat café.
- **The lab:** bee scientists research formulas and make the honey ever harder to put down, until the inspector calls.
- **Also:** solar panels, four seasons, 16 bees to hire and breed, waggle dances to read, candles, acquisitions, badges and secret badges.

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
| `js/dance.js` | Waggle dance mini-game |
| `js/ui.js`, `js/main.js` | Menus, input, saving |
| `tools/balance.cjs` | A bot that plays and prints the pacing: `node tools/balance.cjs 3` |

three.js r160 is bundled in `vendor/` under its MIT licence.
