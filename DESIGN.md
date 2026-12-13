# Beyond the Moon — production design and delivery gates

Working title, original lunar dark-fantasy setting. The world of Asterveil is threatened by a fractured moon and living shadows. Players return to an observatory hub, explore regions and descend into rifts. Combat should be easy to start, hard to master, readable on phones and satisfying on mouse/keyboard.

## Non-negotiable fairness

- All combat power, equipment, skills, classes, pets with gameplay effects, crafting and competitive access are obtainable through play. No paid XP, stat boosts, drop boosters, extra attempts, loot boxes, currency exchange from money, auction advantages or paid inventory pressure. No premium gameplay-affecting convenience.
- If monetization is ever needed: optional voluntary support or visual-only extras, only if explicitly approved; no gameplay or content paywall. No purchases are implemented in v0.1. No forced daily logins, expiring progression or stamina gates.
- Server validates every consequential action, inventories and reward transaction. Client never decides authoritative damage or loot. Normalized ranked PvP with cosmetic rewards and a fair matchmaking system. No claim that authoritative architecture alone defeats cheating.

## Combat and progression targets (not implemented unless noted in README)

- Five launch archetypes: Warden, Ranger, Arcanist, Shade, Luminary. Each with distinctive resource, animation language, weapons and branching masteries; viable solo, cooperative and endgame builds.
- Readable action combat: input buffering, configurable aim assist, attack anticipation and recovery, dodge invulnerability, positional damage, interrupt windows, stagger, status interactions and class synergies. Avoid unavoidable spikes, excessive stun locks, clutter and animation cancel exploits. Optional screen shake and reduced flashes.
- Modular skills, talents, equipment slots, affix budgets, deterministic crafting and pity safeguards; inspectable damage math and a training dummy. Endgame includes horizontal build exploration, difficulty tiers, modifiers, boss mechanics, raids and cosmetics. Earned pets and mounts have unique roles but no required paid advantage.
- Customization: face/body presets, armor silhouettes, hair, dye channels, weapon styles, transmog, emotes, housing and earned titles. Asset variation should preserve a coherent lunar-fantasy style and legibility.
- Cooperative dungeons 1–4 players, hub shards, parties, reconnection, friends and guilds, opt-in PvP, trade with audit ledger, reporting and moderation. Start with one region, one dungeon and one boss before growing the world.

## Proposed production architecture

- Client: TypeScript + Vite + Babylon.js (WebGPU when available, WebGL2 fallback). glTF/GLB with skeletal clips, animation blending, particle VFX, baked lighting, optimized shadows, KTX2 textures, mesh compression, asset streaming and graphics tiers. Accessible HTML UI over engine canvas. Target 60 fps mid-range desktop/phone at adaptive resolution; measure rather than promise.
- Shared package: versioned data definitions, combat rules, ability state machines, progression tables, input validation, simulation tests. Fixed 60 Hz gameplay/server simulation target; lower-frequency network snapshot delivery may be profiled separately. Render interpolation and local prediction/reconciliation. No trust in client timestamps or hit results.
- Server: Node.js/TypeScript + Colyseus room model, authoritative PvE, then secure PvP. Separate authentication, HTTPS/WSS, PostgreSQL transactions for progression and item ownership, Redis optional for scaling. Signed session tokens, rate limits, idempotent rewards, telemetry with privacy controls, moderation, backups and recovery.
- Deployment: static client on Pages for preview; real backend on a separately provisioned host; object storage/CDN for licensed optimized assets. GitHub for source and review; Drive only for design references and asset originals where appropriate, not as a real-time database or CDN.
- Suggested monorepo: `apps/client`, `apps/server`, `packages/simulation`, `packages/content`, `assets/source-manifest`, `tests`, `docs`. Pin dependencies after installation and security review. No scheduled tasks are needed or included.

## Delivery gates

1. v0.1 prototype (current): offline/local combat loop, local progression, deterministic functional smoke tests. Known limitations: flat procedural visuals, basic balance, limited content, no real network/account, no real storage test in this environment.
2. v0.2 production 3D vertical slice: import licensed meshes and rigs, animations, quality lighting, sound and original UI; implement collision/pathing, camera occlusion, combat timing, rebinding, mobile performance and real browser tests. Gate: one complete polished dungeon with all three initial classes and a boss, repeatable 60 fps measurements on target hardware.
3. v0.3 cooperative alpha: authoritative room, reconnect, four-player boss encounter, rollback/reconciliation, reward transaction integrity. Gate: latency and abuse testing, server restart recovery and no item duplication in tested cases.
4. v0.4 persistent RPG: accounts, inventory slots, crafting, class mastery, pets, quests, social hub and moderation. Gate: security review, reproducible deployment, recovery test and progression balance review.
5. v0.5 public beta: multi-region content, raids, normalized PvP, accessibility, localization, account deletion, reporting, load tests and player feedback. Production release only after objective quality checks.

## v0.2 preview implementation status

A dependency-free WebGL2 rendering experiment was added alongside the existing Canvas fallback. This is an interim technical slice, not a decision to abandon the Babylon.js production architecture. Real GPU validation, imported licensed rigged assets, animation blending, pathing/collision, premium sound, multiplayer and performance gates remain open.

## v0.3 systems increment

The dependency-free combat-rules module provides deterministic inputs for damage, stagger/resonance, equipment migration, crafting and controller deadzones. It is not a full server-authoritative simulation. See QUALITY.md for cross-platform design research and production quality gates. Version numbers describe preview increments, not completion of the original multiplayer delivery gate.
