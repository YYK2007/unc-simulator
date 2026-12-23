# Chapel Hill

**[Play in your browser ↗](https://yusufkusibati.com/uncsimulator/)** · [Map and asset credits](https://yusufkusibati.com/uncsimulator/credits.html) · [Report a bug](https://github.com/YYK2007/unc-simulator/issues)

Walk from Franklin Street to South Campus, play pickup in the Dean Dome or see how many people can fit in Cobb kitchen on shawarma night. Chapel Hill is an independent, open-source student game. UNC–Chapel Hill has no affiliation with it and does not sponsor or endorse it.

[![Fall view over Kenan Stadium toward the Bell Tower, rendered in the game](campus-toolkit/textures/overviewfall.webp)](https://yusufkusibati.com/uncsimulator/)

*In-game view. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Terrain and surfaces from USGS and NC OneMap. Canopy from WRI and Meta. [Full credits](https://yusufkusibati.com/uncsimulator/credits.html).*

## A first trip across campus

- Start at the Old Well. Press **E** for a sip, then open the map and follow a pin to the Pit.
- Walk into Lenoir, pick up lunch, and find a table. At Davis, pick a major and try a practice final.
- Head to Kenan for football or Woollen, Rams Head, Carmichael or the Dean Dome for basketball. Practice alone, play with computer opponents, or put friends on either team.
- Choose **Play together → Create room → Copy invite link** for up to four players. Anyone with the code can use an open seat. During a hunt the runner's map pin updates every 30 seconds. The game uses your character's position and never requests device GPS.

Use **WASD** to move, drag to look, **M** for the map, **P** for the phone and **V** to change perspective. On mobile, use the on-screen stick, drag the view and tap the prompts. You’ll need a browser with WebGL 2.

## Run locally

With Node.js 22.15 or newer and npm installed, run

```sh
git clone https://github.com/YYK2007/unc-simulator.git
cd unc-simulator/campus-toolkit
npm ci
npm start
```

Open [the local game](http://127.0.0.1:5390/uncsimulator/) in two tabs to try multiplayer. The included map, trees and textures work without API keys.

### Test and build

In a second terminal, from `campus-toolkit`, run

```sh
npm test
node test-room.mjs
npm run build
```

The room test uses the running local server and waits for a full hunt update. The build produces `dist/` with static files and a Node room module. For a self-hosted fork, configure [the room and invitation URLs](campus-toolkit/src/network.js) and [allowed origins](campus-toolkit/online.mjs) for your domain. The hosted version uses a single in-memory room server. A server restart clears rooms.

## Code and data

The game code is [MIT licensed](LICENSE). It builds on the [campus toolkit](campus-toolkit/LICENSE) by Stanford Simulator contributors and [Three.js](campus-toolkit/lib/LICENSE). The code license grants no rights to university or business trademarks. Locations are approximate, and the characters, menus, schedules and events are fictional.

- The [adapted map database](campus-toolkit/data/unc.json) is available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Ground elevations use USGS 3DEP and NC OneMap, with surface estimates from NC OneMap imagery.
- The [canopy data](campus-toolkit/data/canopy.json) is adapted from [High Resolution Canopy Height Maps v2](https://registry.opendata.aws/dataforgood-fb-forestsv2/) by Meta and WRI (2026), accessed December 12, 2026, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Source imagery for CHM © 2016 Vantor. Heights were cropped, smoothed and sampled for tree placement.
- Materials from [Poly Haven](https://polyhaven.com/license) and [ambientCG](https://docs.ambientcg.com/license/) are CC0. See [credits and data downloads](https://yusufkusibati.com/uncsimulator/credits.html) for details.
- The [input checksums](research/MapInputs.sha256) identify the original data files used by [the offline verification script](campus-toolkit/tools/verify_sources.py). Raw survey files and private research notes referenced in source comments are separate from this repository.

If a campus detail looks off, [open an issue](https://github.com/YYK2007/unc-simulator/issues) with the nearest landmark, which way you were facing and a screenshot from the game.
