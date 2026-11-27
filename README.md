# Pitwall Engineering

**[Play Pitwall Engineering](https://langzonedev.github.io/F1/)**

**Engineer the car. Own the strategy.** An original Lang Systems browser game inspired by open-wheel Grand Prix engineering. No driving controls, accounts or backend required.

Six fictional rounds, eleven setup controls, repeatable three-lap practice, sector comparison and setup recall, qualifying, nine AI rivals, autonomous racing, live tyre/fuel/battery monitoring, driver commands, scheduled pit service, changing weather, race debriefs and a persistent championship.

## Guided / Auto and Engineer / Pro — v1.2

New players start in Guided mode. Choose Balanced, Aggressive or Conservative in Car setup; each package uses an authored baseline adapted to the circuit, with a stated benefit and cost. An optional five-step balance control trades straight speed against corner grip. Packages set actual car values and starting tyres, with fuel allowance for Push pace. They are starting experiments, not computed optima.

Engineer mode exposes all individual controls on the same car and simulation. Changing mode alone does not change the setup. Existing saves retain their tuning as Custom; selecting a package explicitly replaces it. Qualifying still locks setup in both modes. Guided packages adapt for the next circuit; manually tuned setups stay Custom.

Guided practice emphasises lap change and tyre life, with raw telemetry available on demand. Crew pit advice prepares a draft based on current water, wear and race progress; the player must still confirm the pit call. It does not predict the whole race or guarantee an optimal strategy. Neither mode changes rival strength or grants hidden performance bonuses.

## Interface / v1.1

The screen shows one task at a time. Garage: Circuit, Car setup, Practice and Race prep. Pit wall: Live race, Pit stop, Driver, Weather, Telemetry and Radio. The debrief separates the summary, lap notebook, classification and championship.

Priority warnings stay above the workspace and link to the relevant controls. Routine radio stays in its own view. The race clock, pause/speed and current position stay available across race tasks. Confirmation actions are pinned to the selected task; long content scrolls inside that task. Setup explanations and tyre pressures expand on demand.

## Play

Read the circuit brief → run a baseline stint → adjust and compare → choose race-start tyres and fuel → commit & qualify → start race → Resume → prepare pit service and manage pace → review the debrief.

New players: start on mediums, leave enough fuel for the displayed estimate plus a margin, and schedule a hard-tyre stop around halfway. At the wetter rounds, follow the forecast instead. This is a starting experiment, not an optimal setup.

## Local development

Requires Node.js 20+; no dependencies or build step.

```sh
npm run dev
npm test
```

Open http://localhost:3000. The static game also runs directly on GitHub Pages under `/F1/`; all asset paths and the PWA scope are relative. ES modules require an HTTP server rather than opening the HTML with `file://`.

`.github/workflows/pages.yml` tests then publishes only static app files to GitHub Pages. The repository must use GitHub Actions as its Pages source. No runtime credentials are used.

## Notes

- State is saved locally on this device/browser. A refresh resumes a race paused.
- A new season replaces local progress after confirmation. Export race data for an analysis record; import is not supported in v1.
- Installable PWA with offline app shell. Updates appear only when a new service worker is waiting; accepting an update saves first.
- Offline support starts after the first successful online load. Clearing site storage removes saves.
- Original fictional tracks, teams and graphics. Not an official or licensed Formula 1 product.
- The model uses physical force relationships and authored game calibrations. It is not a hyper-realistic or validated F1 simulator.

Read [research and sources](docs/RESEARCH.md), [model equations and limitations](docs/PHYSICS.md), [verification](docs/QA.md) and [future development](docs/ROADMAP.md).
