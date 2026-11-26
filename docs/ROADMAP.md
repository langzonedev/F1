# Development roadmap

## First playable release

The released scope is one car, six original circuits, eleven meaningful setup controls, practice comparison, qualifying, a ten-car race, pit calls and commands, changing weather, debriefs and local championship persistence. The physics engine is deliberately independent from rendering for calibration and future clients.

## Next increments, in order

1. **Playtest with the engineers.** Observe whether they can predict a setup trade-off, understand the radio and explain why a pit call helped. Ask them to compare a straight-heavy track against the street circuit. Collect lap JSON and their reasoning, not just whether they won.
2. **Calibration.** Acquire legally usable telemetry/vehicle benchmarks before claiming increased realism. Add unit-aware parameter tables and fit longitudinal acceleration/braking and tyre load sensitivity against known data.
3. **Front/rear axle model.** Separate load transfer, tyre temperatures, brake heating, brake cooling, suspension and balance feedback. Represent bottoming from dynamic aero load rather than a static clearance proxy.
4. **Traffic.** Introduce actual following, passes, blue flags and believable pit rejoin gaps. Only then consider safety cars, with reproducible scenarios and useful radio.
5. **Weather scenarios.** Seeded forecasts with uncertainty, surface drying and user-shareable challenge IDs. Preserve deterministic practice comparison within a scenario.
6. **Strategy workbench.** Compare stint curves, target lap windows and fuel/energy projections. Let users name setup packages and compare telemetry against their own ghosts.
7. **Accessible depth.** Beginner, engineering and experimental modes; advanced controls should add measurable behaviour, not decorative sliders. Keep FIA-style race restrictions distinct from unrestricted garage experiments.
8. **Presentation.** A dedicated pit-stop animation, optional audio/radio and trackside views, without hiding the engineering information or degrading phone performance.

Do not imply a current official F1 regulation set without implementing and validating the relevant rules. Do not add licensed team/driver assets or real circuit claims without appropriate sourcing and rights.
