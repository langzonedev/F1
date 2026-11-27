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

# Interface overhaul — 1.1.0

27 November 2026. Goal: show the requested task clearly, keep actionable warnings at the top, and remove the long combined dashboard.

## Design changes

- A fixed app frame with compact context/session navigation. Long content scrolls within the active task instead of moving the entire interface away.
- Garage tasks: circuit, car setup, practice, race prep. Car systems have their own selection and optional explanations.
- Race tasks: live race, pit stop, driver commands, weather, telemetry and radio. All six are visible as a two-row phone navigation.
- Race lap, position, state, pause and speed remain visible while changing race tasks.
- Priority alerts derive from current game state. Critical conditions precede warnings; routine log messages do not generate alarms. Each alert routes to the corresponding task; the all-alerts dialog pauses the race.
- Fuel projection, worn tyres, high engine temperature, component health, wet/slick mismatch, low battery and missing compound deadlines have explicit routes. Resolved conditions clear automatically.
- Pit confirmation actions stay pinned. The footer summarises the proposed tyre, wing trim, loss and target lap. New-set pressures are available on demand. Drafts survive task navigation; confirmed plans retain the existing save format.
- Debrief tasks separate summary, lap data, classification and standings. Export, new season, season detail and help are in explicit secondary surfaces.
- Routine confirmation messages use the status line rather than covering buttons.

## Checks

- 25 automated checks passed: the original 17 simulation/PWA checks plus eight presentation-state tests for priority ordering, routing, resolution, retired/finished states, pre-race fuel, resource projection and compound deadlines.
- Desktop browser: existing v1 save loaded, garage/locked setup, live map, dedicated service/driver views and task navigation checked. No simulation engine changes.
- Phone viewport (390px wide, 750px high): fresh weekend, setup adjustment, practice dispatch/results, race preparation, underfuel warning and its resolution, qualifying, race start, staged wing adjustment, switching between driver/pit without losing the draft and scheduling a stop.
- Explicit test scenarios: multiple current warnings, all-alerts dialog, direct warning-to-control routing, driver Save command, completed race, lap notebook, classification, next round and game menu.
- Existing-save and update behaviour exercised in local preview. A waiting app update was accepted and the ongoing championship remained available.
- Footer summary, status-line feedback and two-row debrief navigation were added after the phone checks to address observed visibility issues. Public deployment checks are reported in the delivery response.

Limits: viewport-based phone checks, not a physical phone installation. One implementation agent performed the checks; no independent human usability study is claimed.

## Public upgrade correction — 1.1.1

The first public upgrade check exposed stale HTTP-cached app assets being copied into the new worker's cache. The worker now installs assets with `cache: reload` and serves only its named release cache instead of searching across every cache. The PWA harness asserts reload requests; all 25 checks pass. This preserves the explicit Update available action and the v1 championship save key.

# Guided packages — 1.2.0

27 November 2026. Added Guided / Auto and Engineer / Pro controls on the same physical model. Existing setup is preserved on upgrade and labelled Custom until a package is explicitly chosen. Fresh games use a Balanced circuit package. Modes and profile identity persist with the existing championship schema.

Automated checks: **30 passed**. Added coverage for all three packages and five trim steps on all six circuits, control limits and Push fuel allowance, circuit-dependent baselines, actual soft/hard tyre wear and pace trade-offs, the simplified aero trade-off, and non-mutating pit advice with current-weather/finish-window handling. Existing simulation, save/resume and PWA checks remain included.

Browser checks in desktop/390px embedded phone preview:

- Existing championship loads and survives the update.
- Aggressive package values appear in Pro mode; returning to Guided leaves the same car intact.
- Conservative applies hard race-start tyres, fuel allowance and cooling changes. The optional trim dial changes both wings through the bounded package range.
- Three profile choices are visible together on a phone; selected benefit/cost is shown below them. Tuning details are optional.
- Guided practice runs, baseline feedback and comparing a second stint; the full notebook remains available on demand.
- Guided race preparation retains the chosen hard tyre and shows prepared fuel; qualifying commits the same settings.
- Crew advice prepares a medium-tyre halfway stop as an unconfirmed draft. Scheduling is still explicit. Race running at 32× is exercised with the prepared stop.

No real F1 telemetry calibration or independent user playtest is claimed. The next useful feedback is whether a beginner can explain a package choice and see its trade-off through practice and a race.

The full guided browser race completed: grid P7 to finish P6, one confirmed stop, no compound penalty, 8 awarded points. Advancing to Port Azure retained Conservative and adapted starting fuel from 32.5kg to 25.5kg for the shorter lap. No individual setup controls were needed for that race.
