# Simulation model and fidelity boundaries

This is an original, deterministic, reduced-order game model. It has not been validated against measured F1 telemetry. Numerical coefficients, component mass and power, temperature windows, tyre prescriptions, weather and track geometry are authored game data. It is not CFD, a multibody vehicle simulator, a tyre test rig or a complete FIA rules implementation.

## Racing line and lap solver

Each circuit is an original closed Catmull–Rom path sampled into 180 segments. Segment arc lengths are scaled to the declared fictional circuit length in metres. Three-point curvature estimates supply local corner radius. Drawn maps are schematics; the physical distance is shared by timing and animation.

For each lap:

1. Calculate aerodynamic effective areas, tyre friction, thermal state and mass.
2. Estimate corner-speed ceilings from lateral force equilibrium.
3. Run five closed-loop forward acceleration and backward braking passes.
4. Integrate segment time using `dt = 2 ds / (v_start + v_end)`.
5. Sum three sectors; evolve tyres, fuel, battery, engine temperature and component health.

Mass `m = 770kg + remaining fuel`. The fixed chassis mass includes the car/driver abstraction. The weight-distribution slider relocates fixed ballast; it cannot remove mass.

Aerodynamic relationships are `F_down = 0.5 ρ (ClA) v²` and `F_drag = 0.5 ρ (CdA) v²`. The code variables `cl` and `cd` are **effective areas**, in m², not measured dimensionless F1 coefficients. Wing angles raise both effective areas. Floor clearance changes downforce; an overly low floor carries a bump-related grip and damage cost. Air density varies inversely with absolute air temperature. Cooling aperture raises drag while lowering the engine's thermal target. Wind is informational in this release and does not enter the force calculation.

A simplified lateral ceiling follows `m v² κ ≤ μ (mg + F_down)`. Straight sections have a global numerical speed cap, plus a curvature-dependent 18% drag reduction representing automatic aero relief. The forward pass uses the smaller of available power / speed and residual tyre traction. Combined lateral and longitudinal demand is approximated with a friction circle. Braking is friction/load limited with an efficiency penalty from inappropriate brake bias. This is a lumped model: there is no four-wheel load transfer, differential, gearbox, transient yaw, individual wheel slip or separate front/rear suspension geometry.

## Setup and tyres

Effective friction combines compound/surface suitability, a lumped tyre temperature, pressure, camber, wear, aero/ballast balance and a suspension/bump factor. The pressure response and camber response have bounded useful regions; they are not global slider perfection targets. Their results interact with thermal evolution, surface and stint length. Front/rear pressure and weight distribution are simplified proxies, not four-wheel contact patch solutions.

Slicks lose substantial grip on a wet surface. Intermediates favour damp conditions; wets retain grip in heavier water but sacrifice dry pace. Tyres start at a blanket-temperature approximation of 70°C, then approach a thermal target affected by the track, compound environment, load, pressure, camber, pace and water. The thermal state is one equivalent tyre, not four independent carcass/surface models.

Wear accumulates with compound, track severity, distance, thermal stress, camber, pressure and pace. Beyond 65% wear there is a stronger grip decline. Rates are deliberately accelerated for short races. Tyre fatigue is not the same as thermal degradation in real life; both are compressed into this game's wear/friction treatment. No puncture lottery or tyre-set inventory is modelled.

## Power, energy, fuel and reliability

A generic hybrid combines a 480kW baseline power term and up to 150kW of electrical contribution. Battery is an abstract bounded 0–100 resource, not a calibrated MJ accumulator. Deploy consumes 24 points per lap; harvest adds 20; balanced adds one. Available electrical assistance depends on state of charge. The game does not implement the complete 2026 recharge, boost or overtake rulebook.

Fuel burn is distance based: 0.285kg/km at balanced pace. Push raises burn 8%; Save reduces it 8%. Harvest provides a small saving. Fuel mass falls after each lap. Fuel shortage retires the car at the lap boundary; it is not simulated at sub-lap granularity. No refuelling is available.

Engine temperature approaches a load/cooling target. Severe overheating reduces power and health. Floor bottoming also damages health. No random mechanical failures or scripted crashes are used.

## Race, strategy and opponents

Qualifying is a single soft-tyre lap at 5kg fuel. Practice is three medium-tyre laps starting at 12kg; identical inputs produce identical outputs. Displayed practice results use the best lap and final stint tyre state. Practice does not consume race tyres/fuel or component health. Starting race fuel is read from setup, not from qualifying.

After qualifying only front-wing trim and new-set tyre pressures/compound can change at a stop. Service time is `2.4s + 0.22s × absolute front-wing angle change`. Transit is circuit specific and added separately. Pressure selection adds no standalone service delay because the new wheels are prepared before arrival. All these timings are game calibrations. Stops happen at a start/finish boundary: after lap N, before lap N+1. Calls made during lap N can service after that lap; no mid-corner teleport is implied.

Opponents use the same lap model, circuit-dependent authored setups and small deterministic pace variation. Their fuel covers the race; they pit for wear, a planned stint break, tyre-weather mismatch and dry-compound compliance. They are rule-based competitors, not a numerical setup optimiser, and do not have access to a secretly computed perfect setup. There is no single precomputed optimum shown or used for player scoring.

Overtaking and dirty air are abstracted through a proximity time cost, larger at the street circuit. Classification follows simulated lap progress and completed elapsed time; the model does not enforce physical blocking, collision avoidance or real-world overtake legality. There are no safety cars, red flags or crashes. Rendering follows the same distance-indexed line for each car. Cars can visually overlap; the display represents timing positions rather than a collision simulation.

A finisher that uses neither two different slick compounds nor an intermediate/wet receives an explicitly labelled **30-second game penalty**. This is a teaching mechanic, not a claim about the FIA's exact sanction. All ten finishing positions score game points (25–18–15–12–10–8–6–4–2–1) to keep a ten-car field rewarding. DNF cars score zero. Championship scoring runs once and persists.

## Conditions and persistence

Track air temperature, surface water and forecasts are deterministic per venue and lap. Weather is held constant during a lap and changes at the boundary. The forest and desert circuits are dry; two rounds include a substantial wet spell and one a light shower. The same season is replayable for controlled learning; procedural weather is deferred.

Autosave stores configuration, practice runs, qualifying, pending stop, in-flight lap and season scores. Refresh resumes a race paused. Hidden tabs pause rather than simulate an unattended race. Export produces analysis JSON, not a supported import/restore contract. Storage-denied contexts show a notice and retain in-memory play. PWA releases wait for the Update available action; the coherent versioned app shell works offline after the initial installation. Fonts are bundled locally.

## Validation

`npm test` exercises circuit distances/sector sums, physical sensitivity, fuel mass, wear/wet grip, pace and battery trade-offs, retirement, allowed pit changes and service accounting, dry-tyre penalty, deterministic save/resume, grid ordering, all six rounds and extreme setups. Browser QA is recorded separately in [QA.md](QA.md).

Passing these tests establishes internal consistency and playable consequences. It does not validate the model as predictive of any real car or circuit.

## Guided controls (v1.2)

`profiles.js` maps circuit demands and a chosen package into the existing bounded engineering controls. These are authored circuit baselines, not optimiser outputs. All package/trim combinations are rounded to the real control increments. The five-step balance trim moves both wings together in 2-degree steps, with the same downforce/drag relationships used in Pro mode. Fuel includes a Push-pace allowance and a small reserve.

Aggressive selects soft race-start tyres and sharper geometry; Conservative selects hard tyres, more cooling, a higher floor and slightly more fuel. Practice deliberately uses medium tyres in all modes to compare chassis tuning fairly; it does not pretend to measure the package's different race-start compound. The selected race-start tyre is applied at race creation. Changing mode does not itself apply a profile, modify the physics, or make rivals easier.

Guided pit advice uses current surface water, wear, compound history and remaining laps. Preparing the advice only edits the draft. Schedule/Box remains a separate, explicit action. This advice has no knowledge of a hidden optimal setup and is not a race strategy optimiser.
