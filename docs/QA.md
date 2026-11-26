# Release verification — 1.0.0

Date: 26 November 2026. Authorship and checks: one implementation agent; not an independent review or a user acceptance study.

## Automated checks

`npm test`: **17 passed, 0 failed** on Node 24 locally. CI uses Node 22.

Coverage:

- Declared track distance, finite speeds, plausible time bounds and sector sums on all six circuits.
- Wing downforce/drag/top-speed trade-off; fuel mass lap-time effect.
- A measurable physical consequence for every exposed setup slider.
- Wear grip loss and wet-tyre advantage in standing water.
- Pace/fuel/wear trade-off; finite battery deployment/harvesting.
- Fuel retirement; floor/cooling health consequences.
- Allowed pit changes, preserved fuel and service/transit accounting.
- Scheduled stop executes once; omitted dry-compound rule produces the labelled game penalty.
- Saved JSON checkpoint resumes deterministically with a pending stop.
- All six rounds complete; wet-round opponents change weather tyres.
- All slider extrema remain finite in dry/wet conditions.
- Qualifying grid order before the first tick and monotonic race progress.
- Service-worker asset existence, controlled activation, cache ownership and offline responses using a simulated network/cache harness.
- Manifest relative scope and actual PNG dimensions, including the maskable icon.

Syntax checks: `app.js`, `sim.js`, `sw.js`, `server.mjs`.

## Browser checks

Chrome, managed local preview:

- Desktop: rendered garage, circuit map, setup controls and practice notebook inspected visually.
- Ran baseline practice, increased front wing by one degree and ran a comparison stint. The second run showed a changed lap time, top speed and sector deltas.
- Committed qualifying; setup and practice buttons became disabled.
- Completed an 18-lap race at 32× with a scheduled stop after lap 9. The new tyre appeared on lap 10; the notebook showed exactly one 23.4-second pit loss.
- Debrief showed grid P4, finish P5, 10 awarded points, tyre/fuel notes and race classification.
- Advanced to round 2, retaining points and opening the next garage.
- A 390px-wide, 844px-high embedded viewport exercised the real responsive CSS. Inspected garage and race controls, changed suspension, qualified, called a stop and set Save/Harvest commands.
- Reload retained round, score, locked setup, race-start state, driver commands and pending stop; race returned paused.
- Handbook opened/closed; race remained paused.
- A real waiting-worker update displayed “Update available”. Accepting it reloaded the app, removed the prompt and preserved the pending stop and race state.
- Visual defects found during checks: long round names overlapping, wrapping timing-tower names, compressed mobile footer and unsupported diagonal-arrow glyphs. Corrected with bounded labels, single-line team cells, stacked footer and simpler symbols.

The phone check is viewport-based, not a physical Android/iOS installation test. Actual offline network isolation was not exercised in the browser; offline request behaviour and cached assets were checked in the test harness. PWA install prompts and OS icon rendering still need a real device check. No quantitative real-car validation or specialist F1 playtest has been performed.

## Publication

GitHub Actions tests and deploys the static app on pushes to main. Deployment outcome is reported in the delivery response; a pushed commit alone must not be described as a verified live site.

## Rollback

Revert the implementation commit on main to restore the repository state. For future updates, increment the service-worker cache name. Keep the save schema compatible or provide an explicit migration; do not silently reset a running championship.
