# Borrowed Thunder · Development handoff

## This project

- **Repository** — borrowed-thunder. Jacob Cooper, JustForFunGames.
- **Build** — 0.3.0, The Mill Road. Solo adventure.
- **App ID** — com.jacobcooper.borrowedthunder.
- **Premise** — Dara is a mule driver who borrows power from
  spirits and leads soldiers against an enemy that copies what it sees.
- **Archive** — Always `borrowed-thunder.zip` for GitMobile. Keep
  one `borrowed-thunder/` folder. Put the version inside the app.
- **Scope** — One complete rescue with three endings and four earlier tests.
- **Look** — A first HD-2D pass. Pixel figures in a lit 3D valley.
- **Feel** — Exploration first, manual strikes and rolls, then one
  company under your command. The older ford has a wheel.
  See tests/road-targets.md, tests/crossing-targets.md and
  tests/targets.md. Assets and characters are original.
- **Device** — Portrait iPhone, also playable sideways. GitHub Pages
  at the repository root. The store starter folder structure is here.
  Native packaging and publication come later.

**Naming check, December 29, 2026.** A racing game already uses
[Borrowed Thunder](https://makeplay.ai/p/5gs9fr68pj). Keep the working
title and folder for this private test. Revisit the public name and
check store listings and trademarks before release. No clearance
or store submission has been made.

## Current playtest • The Mill Road

Jacob chose adventure first, with direct action and growing command
responsibilities. Keep the link to elemental fantasy loose. Make new
characters and places for this world. The old defense had an opening
that let a robot stop giving orders after 23.7 seconds. A longer
timer would have made the wait worse.

- Start as Dara with a crook. Unsnare Bucket. Choose either route
  or follow both. There is no clock. Walking, a manual three-hit
  attack, timed rolls and directional counters come first. The hero
  runs at 5.3 m/s. The rules simulate 20 ticks per second. An ordinary
  swing recovers in 7 ticks. The dodge lasts 6 ticks at 12.2 m/s.
  A roll in the last 9 ticks of a nearby windup enables a counter.
- Old Shoulder wants peace from the goats. Ring the bell and talk
  to the hill. The other path has a keeper. Beat it to unchain Linn.
  Each friendship is recorded immediately in the field guide. The
  story has its own loans, even for players who met these spirits in
  earlier trials. A running ford keeps its two selected powers.
- Choose a crossing. Return to the bridge for three uses per loan.
  Stone roots guards and River heals and pushes. Together they make
  a dam burst. On the west bank, inspect the flooded cellar, cast
  Stone there and use River before the plug wears off. Search the
  drained cellar for the drawing. The drawing lets the player ask
  both groups for help. Both ordinary routes also have an ending.
- At the fire, keeping the dam brings two archers. Opening it brings
  two guards and stronger healing from River. The floating wheel
  unlocks four companions. Rest revives them. Order slows time to
  20%. Place a flag for the company, mark a target, or call them
  back. The ridge adds six metres of bow range and one damage.
- A local Reader echoes the first nearby cast. A third swing can
  interrupt the echo. Only the crook can take its last page.
  After defeat, retry keeps defeated enemies down and restores
  health and loans. The last action is opening the gate. Endings
  stay in settings. The earlier trials keep their own saves.
- This test compresses the first valley into one short chapter. The
  bigger campaign, lesson memory between waves, great loans and
  their returns, a persistent Word system and the score remain open.
  Sound effects only. Brush, fences and scenery fade for visibility
  and allow passage. The water limits your route. The company shares
  one destination during the rescue.

### Adventure files

The first nine files below live in web/js/road.

| File | What to edit |
| --- | --- |
| land.js | Locations, trails, ground heights, walk limits and the route over the water |
| story.js | Saved journey, dialogue, decisions, tasks, navigation and return after a fall |
| combat.js | Movement, crook, recovery windows, attacks, echoes, spells and command |
| input.js | Two pointers, ground taps, map targets and keyboard shortcuts |
| interface.js | Goals, help, plates, journal map, prompts, conversation and endings |
| pixels.js | Original pixel figures, poses, generator and saved sprite surfaces |
| scenery.js | Trees, village props, mill facade and placement |
| terrain.js | Three.js ground geometry, camera and screen projection |
| paint.js | Depth-sorted actors, effects, water, waypoints, warnings and lighting |
| web/css/road.css | Thumb regions, opacity, mirroring, menu emphasis and short-screen rules |
| tests/road-ground.mjs | Generate web/assets/road.png from the path and height functions |
| tests/road.mjs | Three journeys, loss, counter window, puzzle, save and echo cases |
| tests/road.py | Browser play, mirror layout, touch, save and ending |
| tests/live_road.py | Two simultaneous touches under the live clock |
| tests/road_record.py | One minute with audio for review |

### Add a discovery or side path

1. Add the site and its path in land.js. Place a prop in scenery.js.
   Use a stable short id. Bake changed terrain with
   `node tests/road-ground.mjs` from the repository root.
2. In story.js, add a save default, a condition in points, the nearby
   action in task, the consequence in use and the reply in story.
   Update decide for choices. Allow new optional data to be absent
   in old saves. Keep the keys for all five modes.
3. In interface.js, check the map, objective, hint and help.
   In paint.js, check the distance from a label to the hero.
   If borrowing changes, mirror new effects in combat.js and test
   travel, success, failure and retry in tests/road.mjs.
4. Refresh the cache, run the suite and inspect both layouts. A site
   tap should stop within reach and leave room to see the character.
   Never let old battle handlers process the same tap.

## Earlier playtest • The Split Ford

Jacob prefers moving as Dara while commanding the army. In v0.1.0
the army could stand still while Dara solved the fight with seven
Floods. This revision tests whether terrain, two attack routes and
return trips give movement and orders an ongoing purpose.

**The Split Ford** is a short, separate battle. It borrows a few
later mechanics to test that question early. The nine-minute defense,
campaign, Readers and full duel table remain open. Preserve all three earlier
trials and their save keys.

- A player may scout without a timer, position each banner and make
  friends by walking into a glowing circle. A tap walks to a spirit.
  Moving the stick takes over. Elementals on the title screen is the
  field guide. During scouting its shortcut reads Spirits.
- Linn at the spring lends Flood. Old Shoulder on the ridge lends
  Wall. Kite by the reeds lends Gust. The first two discoveries fill
  the two slots automatically. Tapping an equipped power in the guide
  frees a slot. Picking a third replaces the oldest. Active fights
  keep their pair. Empty slots can still fill on first discovery.
- The friendship record is stored immediately in settings. Only
  the current battle owns its charges, cooldowns and thrown stones.
  The campaign design calls for relationships with independent
  Neighbors. No capture or currency is needed for this experiment.
- Each power starts with three uses and takes five seconds to cast
  again. Return to its circle after 14 seconds for a refill. Camping
  on the circle never refills it. The Refill button sends Dara there.
- A wall holds one crossing for eight seconds. Flood sweeps that
  crossing, or breaks its wall for a deeper and stronger wave.
  Gust buys time and can return an airborne stone. Tap to auto-aim
  or drag to choose a crossing. Aiming gives one-fifth speed.
- Twelve soldiers start in each banner. Slings reach 15 m moving,
  21 m planted and 34 m on the ridge. Planted Pikes stop frontal
  charges. Planted Shields attract and blunt stones. Dara boosts
  nearby companies by 45%. A second banner can hit an engaged
  group from the side for 1.8 times the usual damage. Tap that
  group with a melee banner selected to request a flank.
- One wagon escapes every 30 seconds. Protect all three. Twelve
  enemies reaching the road or three falls end the fight. Enemy
  deployment is scripted so two power pairs can be compared fairly.
- The new scene has a baked colour map, real raised terrain, autumn
  tree planes, small original spirit sprites and moving light. The
  title uses autumn trees too. Sprite animation, deeper scenery and
  sound design still need art passes. Effects only in this build.

## Original trials

The first three trials share an army, clock, attack and Flood.
On Your Own locks orders. From Above routes Dara with taps and
has a free camera. Command on Foot uses direct movement and
formation orders. Each trial keeps its own unfinished fight.

## Decisions for the three-minute test

- A continuous column of 18 groups of 16 Walkers puts pressure
  on the same line for three minutes. Two are already on the approach.
  The next starts at 108 m, with following groups seven seconds apart.
  The real chapter's three-wave schedule belongs in Delivery 2.
- Pikes and Shields start at (37,47) and (43,47). Slings start at
  (40,36). The full battle's proposed front at y=49 caused
  a bottleneck where doing nothing could win. Moving it south
  gives the enemy room. Groups avoid earlier ranks as they advance.
- Heroes and soldiers stay on the south bank. Orders clamp to the
  playable defense area. Dara starts at (35,37), four metres short
  of River range. A gold ring points toward a usable spot.
  The crook removes one body per swing within reach. Four hits
  cause a fall, followed by eight seconds out. Red rings warn of hits.
- One tap casts an eight-second flood anywhere within 15 m of the
  river. Each group caught loses up to five and drifts 15 m downstream
  to the far bank. A group can be caught once per cast. The button
  resets 23 seconds after the cast. This lets all three views use
  the river without the later loan and return systems.
- The same 20 Hz simulation runs at 20% speed while aiming.
  Picking a flag with a tap keeps slow time on until placement or
  cancellation. The camera widens by a third. Pause also supports
  zero-time orders in both command views. The three small badges
  recall planted companies in Command on Foot. The wheel always
  retains their flags so a new destination takes a single drag.
- Only the first three banners are fielded. Facing is stored for future
  use. The original trials resolve front damage only. The runner, Heart,
  Supply, side damage, Riders and the other enemy forms are later work.
- The time limit is game time. A full attempt lasts 180 seconds of
  simulation, with additional wall time for slow orders and pauses.
  A road breach by 20 bodies or the third fall ends it early.
- Small phone features such as save copies and offline loading are
  present to make trial comparisons practical. The campaign,
  final animations, score, difficulty levels and full tutorial wait.
  There is no empty notebook, ring for unused actions, or daily mode.

## Where to work

The paths below are relative to the repository root. These files
add The Split Ford to the original trials.

| Path | Role |
| --- | --- |
| web/data/crossing.js | Terrain height, timed approaches, spirits, text and powers |
| web/js/rules/crossing.js | Scouting, sorties, flank orders, impacts and exit checks |
| web/js/rules/neighbors.js | Guide, slots, discovery, auto-aim, powers and refills |
| web/js/guide.js and sheet.js | Field guide, tactics help, original trial list and dialog layout |
| web/js/view/borrow.js | Scout readouts, power controls and situational tips |
| web/js/view/spirits.js | Original pixel masks, site rings, lights and motes |
| web/js/view/valley.js | Raised land, instanced trees and twin shallows |
| web/js/view/volleys.js | Wagon, target warning, thrown stones, dam and active waves |
| web/css/crossing.css | Short-screen changes, journal and power buttons |
| web/assets/valley.png | Baked ground map made by tests/ground.mjs |
| tests/crossing.mjs and ford.py | Rules, strategy comparisons and end-to-end touch tests |
| tests/package.py | Verify an extracted copy and produce the stable archive |

### Shared files

| Path | Role |
| --- | --- |
| web/index.html | Canonical shell, viewport, theme and share metadata |
| index.html | Generated Pages entry pointing at the same web folder |
| web/css/base.css | Fonts, title, dialogs, settings and safe areas |
| web/css/field.css | Controls, left-handed layout and landscape adjustments |
| web/data/field.js | Version, field metres, combat tuning, banners and mode labels |
| web/js/main.js | Boot, fixed step, save checkpoints, transitions and test stepping |
| web/js/rules/battle.js | Screen-free movement, ranks, damage, sweeping and results |
| web/js/input/touch.js | Pointer capture, movement, camera pan, taps and wheel drags |
| web/js/view/world.js | Camera, render sizing and prewarming |
| web/js/view/terrain.js | Static vertex lighting, banks, torches and river shader |
| web/js/view/figures.js | Programmatic pixel placeholders, instanced by kind |
| web/js/view/marks.js | Flags, order lines, hits, attack warnings and map |
| web/js/view/hud.js | Live controls, readouts and hints |
| web/js/view/icons.js | SVG controls and title crest |
| web/js/home.js and panels.js | Mode picker, help, pause, results, settings and confirmations |
| web/js/audio.js | Web Audio effects, mixer and vibration |
| web/js/phone.js | Touch guards, saves, backup, wake lock and update checks |
| web/assets | Original crest, installed icons and game-rendered share card |
| web/vendor | Three.js r160, Cinzel 800 and Barlow Condensed 500/600 with licenses |
| web/manifest.webmanifest | Install metadata and standalone start page |
| app.json and store/listing/en.json | Store starter configuration and internal English draft |
| tests/worker.js | Editable service worker logic |
| tests/cache.mjs | Writes and checks the root shell and offline file list |
| sw.js | Generated worker and content hashes |
| tests | Rules, browser controls, update rehearsal, recording and review notes |

## Common changes

### Adjust The Split Ford or add an elemental

1. Edit FORD, TYPES and MARCH in web/data/crossing.js. If the
   battle duration changes, update wagon timing in the rules,
   the progress display, the map cart, save checks and tests together.
2. If the hill or paths move, update elevation, the camera and the
   ground baker together. Rebuild the colour map with
   `node tests/ground.mjs` before refreshing the offline inventory.
   Moving lights or static cover also requires checking the shading.
3. Give a spirit a stable ID in FRIENDS. Add a loan to the crossing
   constructor and migrate existing saves in phone.js. Add its mask,
   icon, rules, cast feedback and sound. Revisit the count in Home
   and Borrow, test old saves, then test a trip to refill it.
4. Keep game time in ticks. Scouting has its own clock so it never
   shortens the fight. Saving against battle ticks alone would write
   to storage on every scout frame at tick zero.

### Tune an original trial or add a field

1. Start with FIELD and BANNERS in web/data/field.js. Metres run
   north from the south edge. The river spans y=56 to 66 and
   the crossing spans x=34 to 46. The road is at y=20.
2. For a new field, give it a permanent ID and a separate data module.
   Pass its geometry to the rules, the map, camera and terrain together.
   The first scene has some baked coordinates in the view code.
3. Update the automated trial and inspect the field before and during
   a flood. Rebuild static geometry after moving banks or light sources.
   Face lighting is baked into vertex colours at boot. No external
   lightmap is required for this greybox.

### Add a banner, item or sound

1. Add a new stable ID to the data. A banner needs a free compass
   slot, colour, speed, reach and planted stats. Keep the original IDs.
2. Add behavior to the rules first. Add a test for its effect.
   Extend save validation and migrate existing slots before shipping.
3. Add its icon, sprite, help line and a touch target. Check on the
   small landscape viewport with the largest control setting.
4. For a sound, add a short entry in audio.js. Trigger its name from
   an event in main.js. Keep all audio calls outside the rules.
   Check the loudest 50 ms in tests/levels.py.

### Ship a revision

1. Change VERSION, package.json and app.json together. Increment
   the build. Preserve app ID, mode IDs and save keys. Any changes
   to the save schema need a migration from format 1.
2. Edit the web shell and tests/worker.js at their sources.
   Format first, then run `node tests/cache.mjs --write`.
   This writes the Pages shell and inventories all shipped runtime files.
3. Run the checks in tests/REVIEW.md and inspect the new screens.
   Run `python tests/package.py` in the development environment.
   It builds the stable ZIP beside the checkout, strips temporary
   files and reruns the rule and cache checks on an extracted copy.
4. Assets are local. The installer fetches fresh files and checks
   each against the release before activation. Returning players
   accept a waiting version from the title or pause screen.
   Storage and caches use borrowed-thunder prefixes.

## Verification and limits

Shared-rule wins and losses, a live two-thumb cast, reload, backup
round trip, offline play, mirrored controls and a staged update were
checked in headless Chromium. The recording review, repeatable test
recipes and unresolved questions are in tests/REVIEW.md.
A physical iPhone, its speakers, haptics, Safari and Home Screen,
Textastic and a live Pages deployment still need device checks.

## Path from the opening to a full game

1. Play the trail on a real phone. Watch for the first voluntary
   detour, whether the player notices a counter and whether the
   arrival of a crew improves the experience. Keep the valley open
   and the ford trials available during that decision.
2. Extend the road with one more area where a borrowed ability works
   in exploration and combat. Carry the promise into the next scene.
   Give companions names and a reason to stay or go.
3. Let the Reader carry a witnessed action into the next encounter.
   Show its lesson clearly and test whether players deliberately
   mislead it. Add separate banner orders as the company grows.
4. Expand to the chapter defense if that progression is fun. Tune
   morale, promises and returns, record the score and finish the art.
5. Build the first act around the choices that survived phone tests.
   Revisit the name, native wrappers, accessibility and store copy
   before release. Test on device before expanding to later acts.
