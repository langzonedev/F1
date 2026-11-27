# Pitwall Engineering — research and product decisions

Research date: 26 November 2026. First release: 1.0.0.

## What people enjoy about F1

There is no single fan motivation. The 2025 Global F1 Fan Survey's US section lists race excitement and speed, drivers, innovation and technology, strategy, childhood attachment, and teams among the reasons people follow. These are overlapping motivations, not a universal ranking for every country or audience. For an engineering-minded audience, the opportunity is to expose the technical contest and let players make consequential decisions.

Source: [2025 Global F1 Fan Survey](https://cdn-8.motorsport.com/static/custom/piano/2025globalf1fansurvey.pdf), US Spotlight, reasons to follow.

F1's own explanation of strategists describes repeated decisions under uncertainty, where the best available plan can still produce an imperfect result. That is a strong game loop: propose, test, commit, observe, adapt, review. The game's satisfaction should come from understanding why a decision worked, rather than memorising a perfect setup score.

Source: [The insider's guide to F1 strategists](https://www.formula1.com/en/latest/article/watch-the-insiders-guide-to-f1-strategists.6VT3445ugVd0bh85Pw5slO.6VT3445ugVd0bh85Pw5slO).

## Engineering relationships to preserve

Honda's chassis explanation identifies the trade between downforce, cornering grip and straight-line drag; suspension's job of maintaining tyre contact; and the drag cost of cooling airflow. These give the car controls physical meaning. A straight-heavy circuit and a bumpy street circuit should not ask the same question.

Source: [Honda — How F1 cars perform](https://global.honda/en/F1/features/f1-explained/10/).

Pirelli explains the relationships between pressure, contact, structural support and camber. Its current product guide distinguishes quick-warming soft tyres from durable harder compounds and distinguishes intermediate from wet-weather tyres. Our numerical pressures, wear rates, temperatures and friction coefficients are game parameters, not official operating prescriptions.

Sources: [Pirelli — The importance of tyres](https://www.pirelli.com/global/en-ww/race/racingspot/formula-1/the-importance-of-tyres-in-formula-1-53772/), [Pirelli — F1 tyre range](https://www.pirelli.com/tyres/en-au/motorsport/car/formula-1).

## What a pit stop can change

F1's pit-stop explanation describes tyre crews working in parallel and front-wing adjusters presetting tools for flap changes. It distinguishes stationary service from the rest of the stop. Its parc fermé explanation identifies suspension, rear-wing and floor changes as examples that trigger a pit-lane start when made without permission.

In this game, qualifying locks the chassis, rear wing, cooling and fuel. A race stop can fit another tyre compound with new-set pressures and adjust front-wing angle. Tyres take a fixed baseline service time; wing work may extend it. The displayed loss includes pit-lane transit. There is no race refuelling. This is a deliberately limited rules approximation, not an exhaustive sporting interpretation.

Sources: [Anatomy of a pit stop](https://www.formula1.com/en/latest/article/anatomy-of-a-pit-stop-how-do-f1-teams-service-their-cars-in-less-than-two.5p9LNdd8XJdvP4mRsXoGsB), [F1 — Pit lane starts explained](https://www.formula1.com/en/latest/article/explained-pit-lane-starts-why-drivers-start-from-the-back.6GUzecVqR4rbSwNT79OGG3.6GUzecVqR4rbSwNT79OGG3).

## Weather creates decisions

The 2024 British GP strategy account describes how changing conditions and tyre timing reshaped the race. Our weather windows deliberately create the same type of dilemma: stop early for rain, lose time on a dry surface, or stay out and struggle as slick grip disappears. Conditions are deterministic and shown as a forecast, so the first release rewards learning rather than arbitrary surprises.

Source: [F1 — Strategy in changeable races](https://www.formula1.com/en/latest/article/the-strategist-how-the-f1-pit-wall-teams-cope-with-hectic-and-changeable.7eVPR5o9tUCPNKAmLNj6io.7eVPR5o9tUCPNKAmLNj6io).

## The 2026 distinction

F1's 2026 explanation describes movable front and rear wing elements for cornering and straight-line modes. We include a simplified automatic straight-line drag reduction. The generic LS-01 is not claimed to replicate a 2026 F1 car, its energy regulations or its legality. There is no legacy DRS button presented as a current rule.

Source: [F1 — 2026 aerodynamics explained](https://www.formula1.com/en/latest/article/2026-regulations-explained-all-you-need-to-know-about-f1s-new-aerodynamics.7IAt0auc32UkCEFE5ypkTB).

## Existing games and our focus

F1 Manager is an established reference for managing a team rather than driving. Frontier's own game announcements describe practice feedback, setup changes, car familiarity, driver confidence and race strategy. We should not suggest that engineering management itself is a new genre. The narrower Lang Systems focus is an accessible browser experiment: setup controls directly alter a transparent, reduced-order physical model, with repeatable practice and no advertised percentage of setup perfection.

Source: [Frontier — F1 Manager announcements on Steam](https://store.steampowered.com/news/app/2287220). This is a focused reference check, not an exhaustive market survey or a claim about competitors' internal physics.

## Product decisions

- One car and nine fictional rivals keep attention on engineering rather than staffing, licensing or finances.
- Six original circuits evoke desert, street, airfield, low-drag, hillside and technical challenges. They are not replicas or the real F1 calendar.
- Practice uses a consistent line, weather, 12kg fuel and fresh medium tyres for each three-lap stint. Sector deltas and setup recall encourage controlled experiments.
- Qualifying uses soft tyres and 5kg fuel. Starting compound and race fuel are separate decisions.
- Shortened 16–22 lap races and accelerated tyre wear create decisions in a few minutes at accelerated speed.
- Pit calls are explicit, cancellable and visible. Pending changes do not silently apply.
- The handbook explains concepts where newcomers need them. Autosave and pause-on-hide support phone play.
- Physics limitations are disclosed in the app and [PHYSICS.md](PHYSICS.md). No licensed logos, drivers, liveries or F1 branding assets are used.

## Accessible engineering revision — 27 November 2026

The camera Auto/Pro analogy informed the v1.2 design. Beginners choose a meaningful intent; experienced players inspect and adjust the same resulting car. The objective is decision-making rather than prior knowledge of units.

Why not one ideal configuration? Teams build different cars, and the useful compromise changes with the circuit and driver. More wing loads the tyres for corners but adds drag; cooling and suspension also carry compromises. A single quick lap and a durable race stint can reward different choices. Winning includes the car, the driver, execution and development efficiency, rather than one secret slider combination.

Sources: [Honda — car performance and driver-dependent setup](https://global.honda/en/F1/features/f1-explained/10/), [McLaren — testing different Monza downforce and suspension configurations](https://www.mclaren.com/racing/formula-1/2022/italian-grand-prix/engineering-room/), [F1 — factory development and resource efficiency](https://www.formula1.com/en/latest/article/the-f1-super-weapon-how-the-development-battle-between-the-formula-1.61VptA1Jm7nJ3jF0LdDXml).

The game's profiles are original authored packages, not claims about actual team presets. Aggressive is not a guaranteed upgrade: its soft race-start tyres buy grip but spend tyre life. Conservative buys cooling, tyre duration and fuel margin at a peak-pace cost. Balanced is the suggested first experiment. The physical model remains unchanged.
