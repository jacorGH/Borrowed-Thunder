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
