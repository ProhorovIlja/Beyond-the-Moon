# Beyond the Moon — action RPG design direction

## Core identity

An original premium-feeling isometric action RPG, retaining Arcane Legends' accessible elevated camera, short-session accessibility and readable party combat while targeting the depth of character-action games. No purchased combat power, gameplay convenience, loot boxes, stamina gates or paid progression. No copied game assets, music, names, code or levels. The following influences are design principles, not claims that their full systems already exist here.

| Inspiration | Design target |
| --- | --- |
| Devil May Cry | Varied attack chains, weapon transitions, expressive execution and mastery scoring without making score mandatory for progression |
| Sekiro | Readable enemy intent, precise defense, posture breaks and meaningful counter windows |
| Wuthering Waves | Responsive evasions, counters and smooth action transitions |
| Phantom Blade Zero | Distinct weapon identities and fluid offensive/defensive transitions |
| Darksiders | Exploration, traversal, interconnected environments, puzzles and distinctive encounter design |
| Path of Exile | Interacting skill modifiers, passive paths, build diversity and transparent crafting |
| Diablo | Readable loot, impactful abilities and repeatable endgame with meaningful reward choices |
| Lost Ark | Isometric encounter readability, telegraphs and coordinated multi-stage raids |
| Arcane Legends | Social hubs, accessible party dungeons, touch controls and the elevated camera |

References for verified mechanics: https://blog.playstation.com/archive/2019/03/14/master-devil-may-cry-5-with-these-expert-combat-tips-for-nero-v-and-dante ; https://support.activision.com/uk/en/sekiro/articles/sekiro-shadows-die-twice-game-mechanics ; https://www.playstation.com/en-us/games/wuthering-waves/ ; https://blog.playstation.com/2026/10/28/phantom-blade-zero-how-boss-weapons-transform-combat-and-exploration/

## Production scope and quality gates (proposals, not implemented promises)

- Camera: elevated oblique/isometric perspective, stable orientation, adjustable zoom, obstruction fading, readable silhouettes and offscreen threat indicators. No forced third-person or cinematic camera that hides attacks. Same combat rules on keyboard, touch and controller.
- Combat: authored weapon-specific anticipation/contact/recovery and blend trees, buffered commands, explicit cancels, hit-confirm feedback, optional directional aim assist and reliable collision. Defensive timing must be consistent across frame rates. Reward alternating offense and defense rather than spam; no unavoidable damage from offscreen. Each attack archetype must have a counterplay test.
- Character builds: five initial archetypes remain the long-term direction. Proposed full progression: weapon mastery, freely swappable ability loadouts, branching passive graph, skill-changing runes, legendary effects, saved loadout presets. Target at least 3 viable endgame builds per archetype before adding another archetype; not a claim about the current three-class prototype. Free build changes outside encounters in production. Avoid exponential stat inflation, forced meta builds and hidden paid advantage.
- Enemies: distinct melee, ranged, controller, flanker, shield, elite and support roles. Every encounter composed to create decisions, not simply higher health. Bosses combine directional strikes, positional hazards, phase transitions, recoverable mistakes and openings. Use unique visual/audio tells; no unavoidable overlapping hazards. Solo and cooperative variants balanced independently.
- World and quests: proposed connected hub and regions, authored quest chains, optional exploration, environmental puzzles, dynamic encounters, NPC relationships, and dungeons with route choices. Avoid repetitive mandatory errands. Persistent progress and objective validation are server-owned when networking exists.
- Dungeons and raids: target solo and 1–4 player dungeons, then separately authored 4–8 player raids. Phase-based encounters with shared mechanics, clear roles but flexible compositions, recoverable failure, checkpoint/retry and fair reward allocation. No weekly pressure or purchasable entries. These are intended design targets, not implemented multiplayer.
- Endgame: opt-in difficulty modifiers, rotating content only as a game mechanic rather than an externally scheduled task, deterministic crafting, cosmetic achievements, aspirational bosses and alternate build paths. Content remains playable without calendar pressure.
- Performance: profile on real target devices; aim for sustained 60 fps on suitable devices with low-tier 30 fps option, 16.7 ms/33.3 ms frame budgets, adaptive pixel ratio, object pooling, batching, culling, compressed assets, shader warmup, and no per-frame avoidable DOM mutations. Measure p95 frame time, startup and memory, avoid unsupported universal performance claims. Server simulation will use fixed ticks and validated action sequences; client prediction/interpolation after the shared simulation is extracted.
- Presentation: original authored or licensed rigs, motion capture/hand-keyed clips, material and lighting pipeline, readable VFX hierarchy, adaptive score, recorded Foley and spatial mixing. Current procedural presentation is an interim implementation. Accessibility: remapping, scalable HUD, adjustable effects, reduced motion, controller menu navigation, color-independent telegraphs.
- Fairness: no power for money. Cosmetic-only revenue only if chosen later. Earnable alternatives, no paywalled inventory convenience, no paid loot odds, no cash-to-power trading, no mandatory seasonal resets. Score is feedback only, not a reward multiplier or progression requirement.

## v0.5 implemented slice

Three existing classes, six selectable active skills per class (two per slot; three equipped at once), existing basic attack/dodge/parry, six shared passive choices (one slot at level 2, two at level 5), alternate active slots unlock at levels 2/3/4. Skill choices and passive loadouts saved and legacy saves migrated. Free build configuration in the gear menu; no paid unlocks. Original alternate skill behaviors include rush, piercing spread, retreat, gravity pull, control strike, and focused burst. Existing mastery, gear, crafting, cosmetic and audio systems retained.

Attacks now reserve resource and cooldown at command acceptance, deal damage or spawn projectiles once at contact, and then recover. Direction locked at acceptance. A 250 ms latest-command buffer can accept a command within 220 ms of readiness. Dodge/parry cancel pending attacks; damage interrupts them; spent costs are not refunded. Combat flow gives diminishing returns for consecutive same-tag hits and rewards defensive execution, resonance and stagger; decays after inactivity and falls on damage. Perfect evasion is awarded once per dodge when a hit would have connected during the dodge. Boss alternates cleave, nova and locked ground sigil. Both renderers use a timing-driven procedural attack pose. These are not authored skeletal clips or production combat balance.

Manual tests validate contact timing, cancellation, buffering, alternate skills, passive unlocks and caps, mocked save restore, style scoring, enemy patterns and defensive counter; previous combat/mastery/presentation/geometry tests remain. GPU context, hardware inputs, audible mix, production art, real storage, latency, full quests/dungeons/raids and networking are still unverified or unimplemented.

## Execution mastery charter (v0.6)

Skill expression is the core loop: deliberate choices, confirmed contact, defensive timing, positioning, adaptive combos, build synergies and readable enemy counterplay. Style should represent variety and execution, not sheer damage, enemy count, paid equipment or repetitive input. Basic chains advance on confirmed hits; style counts each action's hit/resonance/stagger separately at most once and penalizes recent repeats.

Ordinary progression remains available from playing, but aspirational distinctions must require execution. Four boss mastery titles now provide cosmetic-only rewards. The highest title requires a standardized Sentinel trial, which removes gear and mastery bonuses, uses fixed boss scaling, locks the saved skill/passive loadout, and never grants power or changes normal progress. Three basic feat conditions and Eclipse flow must be achieved in the same trial. Future trials should include weapon-specific sequences, boss pattern mastery, coordinated raids, practice tools, skill-earned appearances, achievement verification and difficulty choices without paid advantages. Do not equate style scoring with combat damage or mandatory loot rewards.

Premium gates remain: authored skeletal animation and exact contact synchronization, responsive cancel policy by move, visual/audio tells, original or licensed high-quality assets, real-device latency/frame-time tests, meaningful encounter and build balance, and server-owned reward validation. Local prototype accomplishments are editable and not competitive proof; tests simulate state transitions rather than demonstrate human completion.

## v0.9 practice and observability

The training grounds and Sentinel practice isolate progression and achievement records while providing real combat behavior. Practice has a temporary level-five build editor, a stationary resettable dummy, direct boss access, actual damage taken and no-hit summaries, immediate retry, frame and legal-link readouts, and optional nominal hit-area overlays. No paid access, unlock pressure or persistent rewards. The separate standardized trial still awards only earned cosmetics. Practice geometry visualizes the same melee query origin/range/arc and projectile/target radii; it is not an authoritative swept collision or full animation debugger. Future work: aerial states and jump cancellation, frame stepping, additional targets, exact attack collision tests, boss counterplay validation, and real-device profiling.

## v0.10 bounded aerial combat slice

Warden has an original launch/air attack/jump-cancel/dive sequence. Airborne state uses explicit height and vertical velocity, separate from ground-plane inertia. Lift depends on confirmed living target contact, enemy weight, immunity, and finite time/juggle budgets. Ground-to-air and air-to-ground cancel links are explicit; no universal attack cancellation or jump invulnerability. Bosses resist launch but can take grounded launcher damage. Other classes are unchanged. Both renderers depict elevation; practice HUD exposes height and jump-cancel readiness. This is a first playable rules slice with procedural poses, not production aerial choreography, complete hit volumes, multiplayer, or human-validated balance.

## v0.11 precision and counterplay

The laboratory provides real single-tick stepping with queued commands, live pause/resume, tick counts and hitstop indication. Camera and non-local presentation interpolation never mutate gameplay state, and cosmetic randomness cannot perturb combat randomness. The Sentinel's close cleave, nova, fixed sigil and medium-range projectile volley have separate committed targeting and displayed wind-up/ray indicators. Ranged pressure replaces the former melee-only chase; a controlled scripted Ranger run beat the revised boss with zero damage without direct damage injection. This establishes one feasible route, not every class's balance or a human no-hit clear. Full animation, exact swept volumes, broader enemy design and real hardware performance remain future work.
