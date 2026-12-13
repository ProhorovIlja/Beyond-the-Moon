# Beyond the Moon — design quality contract

Original implementation, not a clone. References below are comparative design inputs, never a license to reuse game art, audio, code, characters, names or level designs.

## Gameplay design matrix

| Reference | Adopt the principle | Beyond the Moon target |
| --- | --- | --- |
| Arcane Legends | Short social co-op sessions, easy-to-read action | Quick dungeon matchmaking, earned companions, shared hubs |
| Monster Hunter / Souls games | Weapon-specific commitment, readable tells, positioning | Anticipation, active frames, recovery, dodge/parry, weak points and meaningful openings |
| Guild Wars 2 | Active defense, combo interaction, break bars | Interrupt windows, stagger resistance, cooperative elemental resonance |
| Diablo / Path of Exile | Build-changing items, crafting, endgame variety | Bounded affixes, skill modifiers, deterministic upgrades, encounter modifiers, no mandatory seasonal reset |
| Warframe | Modular build configuration and visual freedom | Earned mod-style runes, loadouts, separate transmog and dye channels |
| Hades / action games | Responsive impact and clear feedback | Hitstop, directional animation, attack sound layers, readable silhouettes |

References: https://wiki.guildwars2.com/wiki/Combat ; https://wiki.guildwars2.com/wiki/Combo ; https://wiki.guildwars2.com/wiki/Defiance_bar ; https://news.blizzard.com/en-us/article/24243142/sanctuary-ignites-with-itemization-systems-changes ; https://www.warframe.com/en/game/quickstart ; https://blog.playstation.com/2024/06/13/monster-hunter-wilds-interview-how-capcom-is-evolving-its-apex-franchise/ ; https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API

## Quality acceptance gates (targets, not claims)

- Combat: buffered input, animation events drive actual contact windows, consistent telegraph geometry, cancel rules, damage math, explicit defensive windows, aim settings. One weapon must feel excellent before adding more. Test input latency, encounter readability and build diversity with players; no animation locks that make mobile input unfair.
- Progression: meaningful specialization, equipment sidegrades, transparent odds, deterministic crafting, salvage value, free respecs, no mandatory dailies, no purchase of power or convenience, no exclusive gameplay behind payments.
- Art: consistent stylized lunar fantasy silhouettes, authored humanoid skeleton and retargeted clips, blend trees and additive reactions, hand/foot IK where justified, PBR materials, texture compression, mesh LODs and scalable shadows. Asset provenance and redistribution rights recorded before importing.
- Animation: locomotion, starts/stops, directional dodge, weapon-specific combo chains, anticipation/contact/follow-through, parry, stagger, death and recovery, boss animation events. No claim that procedural limb motion is production animation.
- Audio: original or properly licensed adaptive score, real weapon impact and Foley libraries, ambient loops, spatial attenuation, variation and mix buses, accessibility settings and loudness tests. Prototype synthesis is temporary.
- Customization: modular meshes, dyes, earned cosmetics, appearance independent of stats, presets, loadouts, no gameplay advantages from spending.
- Cross-platform: keyboard/mouse, touchscreen and standard browser gamepad, remapping, accessible menus, safe-area layouts, tested mobile landscape/portrait choices, low graphics tier and adaptive render scale. Native console releases are separate products and not assumed.
- Multiplayer: authoritative shared simulation, input sequence validation, prediction/reconciliation, reconnect, durable transaction rewards, abuse tests and latency measurements. Local save data cannot be trusted for multiplayer.

## v0.3 implemented scope

Three-hit finishers for all three classes, 240ms parry window and riposte, directional enemy melee telegraph, enemy stagger and resistance, mark/burst resonance, boss health-based attack cadence, hitstop and layered synthesized impacts, ambient synthesized drone. Equipment slots (weapon/armor/relic), deterministic tempering, salvage, free mastery respec, legacy item migration; standard gamepad movement/actions (in-game only). Existing 3D procedural renderer remains unchanged. This is a systems preview; full animation, audio, art, networking, class-specific skill trees and additional content remain incomplete.

## v0.4 implemented scope

Procedural score with three arrangements, separate volume buses and dynamics compression, synthesized impact layers with stereo panning and footsteps; armor/trim dyes and cosmetic helmet variants with clear-count unlocks, camera shake and particle settings. No stat effects from appearance. The tests verify settings, cosmetic rules, mocked persistence and sound toggle, not listening quality or actual GPU output. The production animation/audio acceptance gates remain open.


## v0.5 action & buildcraft gate

See [COMBAT_VISION.md](COMBAT_VISION.md) for the expanded design contract. v0.5 delivers timing-driven procedural attacks, buffer/cancel rules, build variants, passive selection, combat-flow feedback, evade counter and three boss attack patterns; authored animation assets, production balance and multiplayer remain future work.

## v0.6 skill-expression gate

Implemented: confirmed-hit combo advancement, per-action style deduplication, recent-repeat diminishing returns, four cosmetic mastery titles, normalized boss trial with fixed class base level, no gear or mastery points, locked loadout and separate records. Normal character inventory, XP and currency are preserved. Controlled browser tests cover miss handling, multiple hits, feat qualification, source-aware defensive credit, trial isolation and title selection; no claim about human balance, real rendering/audio or production anti-cheat. Premium production gates remain unchanged.

## v0.11 test-environment gate

A connector-exported, byte-verified source snapshot removed the DNS checkout dependency for test execution. Real Node v22 and headless Chromium 144 ran six independent JS suites and six independent Playwright browser suites. Canvas fallback, actual keyboard/touch event delivery and browser DOM behavior were exercised. WebGL2 failed context creation even with software-rendering flags; the managed Chromium policy rejected local HTTP and file navigation, so browser tests inline the source and mock storage. Geometry assertions and CPU-side frame diagnostics are not actual GPU/physical input latency measurements. One scripted zero-damage Ranger boss run passed with actual gameplay damage; no claim of human tuning or universal no-hit proof.

## v0.12 validation gate

- Verified actual source in Node 22.16 and headless Chromium 144: seven independent Node suites (test_clock, test_combat, test_renderer, test_expression, test_practice, test_aerial, test_collision) and seven independent browser suites (test_3d, test_action, test_mastery, test_presentation, test_skill, test_precision, test_boss_routes) passed. Browser tests use actual DOM/keyboard/touch and Canvas fallback, with mocked localStorage. test_game.py is a compatibility alias, not counted.
- Nine scripted no-hit Sentinel victories: three classes × fixed seeds 11, 33, 99. Warden 368/415/391 ticks and 12/14/13 confirmed boss actions; Ranger 263/274/261 ticks and 12/13/12 actions; Arcanist 297/351/321 ticks and 10/12/11 actions. All damage taken zero; no direct damage/stat or enemy-state injection in these fights. Controller policy reads simulation state and queues actual commands, so it demonstrates reproducible viable routes, not human reaction/skill or universal balance.
- Manual CPU-only renderer benchmark: 500 measured frames per version after 80 warm-up frames, alternating 100-frame blocks, 10 actors, mock GL API with no GPU drawing/upload. Same environment: median 17.08 → 6.50 ms; p95 21.51 → 7.79 ms (~62% median reduction). Reproduce with node bench_renderer.cjs [path to v0.11 renderer3d.js]. This measures mesh build/API call overhead in Node's VM, not production GPU time, end-to-end frame rate or real display latency.
- Source accessed from v0.11 archive and all 24 original blob hashes verified against its manifest. Changes tested locally, pushed through non-force Git ref update after all nine changed/new blobs were byte/hash verified. No imported assets, third-party runtime dependency, paid systems, servers or scheduled/background tasks.

GPU context creation still fails in this managed browser. Do not equate mocked WebGL with native shader/GPU validation. Direct GitHub DNS and real-origin browser navigation remain unavailable in this environment; the connector archive bridge resolves source recovery, not network policy. Real persistent storage, hardware controller, input-to-photon, real audio and human playtest gates remain open.
