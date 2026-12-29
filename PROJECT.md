# Borrowed Thunder · Development handoff

## This project

- **Repository** — borrowed-thunder. Jacob Cooper, JustForFunGames.
- **Build** — 0.1.0, Delivery 1 of Hold the Ford. Solo. No multiplayer.
- **App ID** — com.jacobcooper.borrowedthunder.
- **Premise** — Dara is a mule driver who borrows power from
  spirits and leads soldiers against an enemy that copies what it sees.
- **Purpose** — Choose the control scheme before spending more
  time on the full vertical slice. Stop after this delivery for Jacob's test.
- **Look** — Grey block scenery and simple pixel stand-ins in Three.js.
  The eventual direction is pixel figures in a lit 3D world.
- **Feel** — Four compass slots from the skirmish reference,
  slow orders from the island defense reference, and one tool
  used in the right place from the adventure reference.
  See tests/targets.md for the pre-build numbers and references.
- **Device** — Portrait iPhone, also playable sideways. GitHub Pages
  at the repository root. The store starter folder structure is here.
  Native packaging and publication come later.

**Naming check, December 29, 2026.** A racing game already uses
[Borrowed Thunder](https://makeplay.ai/p/5gs9fr68pj). Keep the working
title and folder for this private test. Revisit the public name and
check store listings and trademarks before release. No clearance
or store submission has been made.

## The question for this build

Try From Above, On Your Own and Command on Foot twice each.
Notice the first one you restart without a prompt. Record what you
wanted to do, which gesture you tried, and what the game did.
The prototype remembers the last unfinished fight in each view.
It collects no analytics.

The three trials share an army, clock, attack and Flood. On Your
Own locks orders. From Above routes Dara with taps and has a free
camera. Command on Foot uses direct movement and formation orders.
Dara fights automatically in all three. There is no progression to lose.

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
  use. This build resolves front damage only. The runner, Heart,
  Supply, side damage, Riders and the other enemy forms are later work.
- The time limit is game time. A full attempt lasts 180 seconds of
  simulation, with additional wall time for slow orders and pauses.
  A road breach by 20 bodies or the third fall ends it early.
- Small phone features such as save copies and offline loading are
  present to make trial comparisons practical. The campaign,
  final animations, score, difficulty levels and full tutorial wait.
  There is no empty notebook, ring for unused actions, or daily mode.

## Where to work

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

### Tune a fight or add a field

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
   Keep the repository directory intact in the ZIP.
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

## Next decision and path to the full game

1. Wait for Jacob's choice. Preserve this comparison as a baseline.
   Carry the preferred control model into the next fight.
2. Implement the nine-minute defense, Heart, side attacks, return
   to camp, refills and three waves. Validate the duel table in
   the design before using the full robot win-rate targets.
3. Add Readers and lessons. Test deliberate misdirection in the
   Teaching Ground. Resolve any fun or readability issues here first.
4. Add Stone, River and the dam interaction. Then add the road,
   mill, cellar and notebook under web/js/valley.
5. Connect promises, camp, reckoning and endings. Complete the
   slice with final art, music, difficulty, tips, saves and Today's Ford.
6. Expand Act 1 to four chapters, check the name, test the native
   wrappers and validate store text. Continue to Acts 2–5 and
   the Long Watch once the first act works on the target phone.
