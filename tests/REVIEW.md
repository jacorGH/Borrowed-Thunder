# The Mill Road review · v0.3.0 · December 29, 2026

## First minute with sound

The touch script walked both trails at 390 × 844. The browser
stepped the game clock and recorded two frames per second with Web
Audio scheduled against the recording. We reviewed the following
moments in sequence. This checks events and layout. A physical phone
is still needed to judge frame rate, latency and speaker volume.

| Time | What happened | What to check on a phone |
| --- | --- | --- |
| 0–20 s | Unsnare Bucket, reach the fork and hear the hill's request. | Can you spot Dara beside Bucket and choose a trail without a prompt? |
| 20–30 s | Ring the dinner bell, return to Old Shoulder and borrow Stone. | Does helping a spirit make you curious about the other path? |
| 30–40 s | Find the keeper, pin it and strike with the crook. | Can you read the windup while aiming? |
| 40–50 s | Unchain Linn. Both powers appear on the way back. | Is it clear that you can go back to explore? |
| 50–60 s | Choose between crossing methods and approach Hesper. | Does the map help you remember what you passed? |

The opening now separates Bucket and Dara. Health stays with the
current goal. There is no countdown. The Reader's echo has a ring
and the officer stands farther away from the player.

The loudest 50 ms of footsteps measured −29.3 dBFS, a hit −29.1,
the bell −22 and Wind −17.9. The quiet selection cue measured −36.
Individual cues peaked below 0 dBFS.

## Repeatable checks

- The idle opening stays safe. Waiting alone at the mill cannot
  finish the rescue. A bot won with the mill crew, river crew and
  both crews in 33.4, 30.75 and 46.8 seconds of simulated movement
  and combat. It skips reading and knows the routes. Human pacing
  and the appeal of replaying the story are still open questions.
- Touch tests covered the secret, orders, the last strike, defeat,
  returning with both powers and the pledge, offline continuation,
  victory and the field guide. Two fingers could steer and roll at
  the same time. Changing difficulty preserved progress.
- Checked portrait 390 × 844 and 375 × 667 and landscape 667 × 331
  and 844 × 390. Also checked mirrored controls and enlarged text.
- Tested an update from v0.2.0 with a save in progress. A partial
  update failed safely. After accepting the complete update, the
  save and offline launch worked. Previous trials still passed.
- In disposable copies, removing protection on the final page
  failed the idle test and omitting a map failed the cache test.
- Still to test on hardware are GitMobile import, Safari and the
  installed Home Screen app. No live site was changed.

# The Split Ford review · v0.2.0 · December 29, 2026

## What to watch for during the phone test

- At the opening, does tapping a creature feel like exploring, or
  should earning a friendship involve a task in the valley?
- Can a player tell that a number on a flag is the surviving troop
  count, the + is Dara's support and the arrow means high ground?
- Does the second hand have enough room to move a flag and dodge?
- At the end, would you replay to protect more troops, test a
  different pair of powers or try a new formation?

## First minute with sound

A 390 × 844 touch browser rendered 60 seconds of battle at four
sampled frames per second. The recording used the game's Web Audio
nodes on the simulation clock. These sparse recordings check events,
sound balance and layout. They cannot measure live device speed.

| Time | What a new player could miss | Change or open issue |
| --- | --- | --- |
| 0–5 s | A power can target either bank. The east group is faster. | Show a drag hint, highlight the selected crossing and use brighter headbands for Runners. |
| 5–10 s | The wall is temporary and Flood can break it. | Draw a gold life bar under the wall and prompt a combo when there is a crowd. |
| 10–20 s | A red circle threatens troops too. | Display the target area and a moving stone with a shrinking ring. Gust gets a timed return prompt. |
| 20–30 s | A group on a spirit circle can hide a refill. The wagon may pass under the controls. | Tapping the empty power now sends Dara back. The wagon count stays above the clock. |
| 30–40 s | Dodge was poor advice when Shields were already in position. | Tell the player to keep clear of a braced shield group. Explain the + when Dara is close. |
| 40–50 s | Repeated shot sounds masked softer cues. Dam effects obscured the line. | Reduced how often the volley cue plays, added filtered noise for elemental surges and lowered the wash opacity. |
| 50–60 s | The last charge could restart a ready spring's timer. The first layout could cover the Slings on a short screen. | Start the timer on the first charge only. Place powers to each side of the upper wheel flag on shorter portrait screens. |

## Repeatable checks

- The idle line failed at 77.15 seconds. A simple Flood-only script
  lost at 73.45. A hill placement with Wall and Flood won at 90.
  Wall and Gust also won, turning three stones and stopping two
  charges. The moving commander made nine dam breaks. These are
  separate deterministic examples. Human difficulty is still open.
- The first three trials still lose at 145.70 seconds without orders
  and win with the same seven Floods. Their three save slots survive.
- The browser checks cover a live joystick and second touch, the
  elementals, changing powers, flag drags, aimed spells, victory and
  defeat, left-handed play, map, save copy and offline continuation.
  Layout checks include 390 × 844, 375 × 667, 667 × 331 and 844 × 390
  with mirrored controls at the maximum size and simulated safe areas.
- The update rehearsal used the archived v0.1.0 client, a partially
  deployed update, user acceptance and an offline reload. The old
  trial was still at tick 225 and the neighboring cache survived.
- An early battle frame took 14 WebGL draws and about 31,600
  triangles. The minute capture ended at 16 draws. Canvas overlays
  are separate. At 65% effects, the loudest 50 ms of individual
  cues ranged from about −36 to −18 dBFS. Peaks stayed below zero.
- On disposable copies, removing the range advantage made the test
  fail at 21 versus 34 m. Removing the baked map failed the offline
  inventory check. The app needs both files present before packaging.

## New checks and maintenance

| Test | Role |
| --- | --- |
| crossing.mjs | Scout, swap, restore, refill, bracing, flanks, reflected impacts and five strategy runs. Included in npm test. |
| ford.py | Tap through the new encounter with the test clock. Check victory, defeat, discovery retention and offline saves. |
| live_ford.py | Exercise the new mode with normal animation timing, real touch events and audio enabled. |
| ground.mjs | Produce the baked ground map. Run after changing terrain, then refresh the cache. |
| update.py | Set TRIAL_PREVIOUS to a local v0.1.0 repository for the upgrade rehearsal. With it absent the test uses an alternate worker. |
| record.py | The current recording target is The Split Ford. The older review below covers the original trials. |
| package.py | Build the GitMobile ZIP and run three checks in an extracted temporary directory. |

Use the setup notes below for local testing. Device and distribution
limits from the previous delivery still apply.

---

# Delivery 1 review · December 29, 2026

## One-minute playback with sound

Recorded two 60-second Command on Foot runs using a stepped
390 × 844 touch browser at five sampled frames per second.
The recording schedules the game's actual Web Audio nodes on
the same simulation clock. Reviewed frames every five seconds
and audio across the full minute. The videos are temporary QA
artifacts. The recording recipe is included here.

| Moment | What a newcomer could miss | Change or remaining question |
| --- | --- | --- |
| Opening | The first version let Dara stand still and win with Flood alone. The two sets of company icons also looked interchangeable. | Start four metres short of range and mark a destination. Drag a wheel flag to plant. Tap a side badge to recall. Test whether players discover recall. |
| 5–10 s | The teal channel is much wider than the crossing. A player could spend Flood on an empty river. | The shallow strip has paired lights, a flashing outline and a prompt when occupied. Casting slightly early can still catch arrivals. |
| 10–15 s | A white group pushed out of frame looks destroyed. | Count the individual bodies swept away. Survivors return from downstream. The second playback showed five, then ten swept in one cast. Check whether the return is obvious enough. |
| 15–25 s | The road label could sit behind the wheel. A count could hide Dara. | Center the road label with clearance. Move conflicting counts off the hero and draw Dara above the ranks. |
| 25–40 s | It was hard to tell active water from cooldown. Repeated bright sling clicks dominated the impacts. | Show an active countdown and sweep count, then seconds until ready. Vary projectile noise and sound every other volley. Use a longer wash and a short horn for orders. |
| 40–60 s | The timer and the two defeat limits compete for attention. | Keep the wagon clock, road tally and falls visible. Check whether a player understands that reaching zero on the clock is a win. |

The next playtest should also check whether partial circles on
the banner wheel are comfortable in both hands. Avoid picking a
control scheme based on robot wins. All three intentionally share
the same battle.

## What ran

- The rules run at 20 Hz. The untouched line broke at 145.70 s in
  every mode. The common river strategy won at 180 s after seven
  casts in each. It swept away 100 Walkers, with zero past the road.
  Those are deterministic test cases, not estimates of human win rates.
- Covered diagonal speed, command bounds, recall, rotation,
  planting, ineligible casting, distance swept, cooldown, third
  fall, time stopping at a result and identical JSON continuation.
- Headless Chromium with touch input covered 390 × 844, 375 × 667
  and 667 × 331. Inspected screenshots for title, fight, map, pause,
  left-handed play and both endings. Landscape results use two
  columns. A resize check waits for the new inner height.
- The live animation loop accepted two simultaneous touches for
  movement and Flood. Audio unlocked. Pausing held the clock.
  Blocking the audio constructor still allowed play.
- Checked all three saves, reload, a simulated background pause,
  restart, leaving, importing and exporting copies, and offline
  play. Tested the root page under a repository subfolder.
- There is no previous release. A fixture using the same save
  format exercised a waiting update. A stale file blocked installation.
  The corrected update waited for a tap, retained the trial at tick
  225 and left the sibling cache untouched.
- In throwaway copies, forcing Flood to last zero seconds failed
  the win test and removing an icon failed the asset test.
- The captured battle used nine Three.js draw calls. One early
  frame measured about 37,000 triangles. The map and labels
  use separate canvas overlays. These are workload checks only.
- At 65% effects, isolated cues had about −36 to −19 dBFS
  in the loudest 50 ms. The tap was raised from about −44 to
  −36 dBFS. The loudest peak after balancing was about −9 dBFS.
  Noise varies per run. Music belongs to the later score pass.

## Reuse for development

The app needs no build tools. Local tests use Node 22 or newer,
Python 3, Playwright for Python and a Chromium binary. FFmpeg is
needed only for the recording. Set CHROME to a local executable
when the usual Playwright browser is absent. Use a temporary
working folder for screenshots, videos and downloaded test saves.

| Test | How to use it |
| --- | --- |
| rules.mjs | Run with Node to test the simulation with no display. |
| cache.mjs | Use Node with --write to regenerate the shell and cache, then without it to check. Both rules and cache run under npm test. |
| browser.py | Shared touch browser helper. The default test URL uses the web directory of a local server on port 8765. TRIAL_URL can override it. |
| phone.py | Check real touch interactions with the test clock and draw only requested frames. |
| live.py | Check simultaneous touch events and live time. Disable the audio device in a second pass. |
| layout.py | Exercise every mode with large mirrored controls and simulated safe areas. |
| update.py | Start an isolated HTTP server, model a broken deploy, then approve a working update. |
| levels.py | Measure each effect in an offline audio context. |
| record.py | Produce a local one-minute MP4 and its intermediate tracks. |
| art.py | Re-render icon sizes and the share card from the vector and live title scene. Regenerate the cache afterwards. |

## Still needs hardware

Actual iPhone Safari and Home Screen play, Textastic preview,
system edge gestures, wake lock, vibration, speaker balance, phone
call recovery, frame pacing, order latency and device heat have
not been measured. The hosted Pages deployment, sharing previews
and native store builds were not published or tested.
