# v0.7 asset-renderer development branch
Status: experimental, not merged to main. Gameplay and save schema remain v0.6. Click Assets after starting the game to opt into the new view. Serve the repository over HTTP; file:// will not reliably load GLBs.

```sh
git clone --branch premium-renderer https://github.com/ProhorovIlja/Beyond-the-Moon.git
cd Beyond-the-Moon
python -m http.server 8000
```
Open http://localhost:8000, enter the Hollow, click Assets. By default the preview tries local vendor files first and then exact-version jsDelivr Babylon.js 9.38.1 and its glTF loader. No third-party network load occurs on initial page open; a deliberate Assets click is required. If runtime/model/GPU initialization fails, the existing renderer remains available. Click Assets again or the 3D/2D control to leave asset mode.

For local runtime installation, run `npm install --ignore-scripts` then `python tools/vendor_babylon.py` from the repository. This copies pinned runtime files and license notices and records checksums. No package install was possible in the restricted build sandbox. Generated package lock is not yet committed. For production use reviewed, locally hosted dependencies (ES modules and tree-shaking), not CDN fallbacks.

## Actually integrated
- Three self-contained GLBs from KayKit Adventurers; original rig, geometry, texture, animation data preserved for selected clips; combined model payload 2,051,040 bytes (see exact manifest).
- Opt-in Babylon WebGL renderer with orthographic projection matching existing gameplay coordinates, moonlight, fog, original textured terrain, desktop-only shadow map, reduced device pixel ratio on mobile, actor reuse, and automatic fallback.
- Real skeletal idle/run, class-specific attack clips, block/dodge and provisional hit reaction. Frame sampling follows authoritative local action state; the 45% animation contact marker is a provisional approximation, not measured per-clip synchronization. Existing gameplay hit checks remain unchanged.
- Enemies and environment still procedural; the Ranger temporarily uses a crossbow asset. Existing cosmetic stats and saves remain intact but the new model materials do not yet map cloak/armor dyes or unlockable headgear. Use previous graphics mode for those appearances.

## Sources selected for evaluation, NOT imported
| Project | Why | License/source |
|---|---|---|
| Babylon.js | Rendering, animation, future WebGPU path | Apache-2.0 https://github.com/BabylonJS/Babylon.js |
| KayKit Dungeon Remastered / Skeletons | Modular dungeon and animated hostile rigs | CC0 https://github.com/KayKit-Game-Assets |
| Quaternius | Retargeting library, alternate rigs and creature packs | Check pack license https://quaternius.com/ |
| Poly Haven | Material scans, HDRIs and environmental assets | CC0 https://polyhaven.com/license |
| Kenney RPG Audio / Impact Sounds | Foley and impacts | CC0 https://kenney.nl/assets/rpg-audio and https://kenney.nl/assets/impact-sounds |
| glTF Transform | Offline mesh/texture optimization; evaluate meshopt, KTX2 | MIT https://github.com/donmccurdy/glTF-Transform |
| Colyseus | Server-authoritative rooms and state sync | MIT https://github.com/colyseus/colyseus |

Adopt compatible upstream modules rather than blindly forking entire games. Never import unlicensed assets, code or ripped commercial games. Final premium art and original soundtrack require separate art direction, authored clips and playtesting. No asset purchases or paid hosting have been made.

## Validation
All three GLB headers, embedded buffer ranges, selected clips and byte-for-byte original referenced views were verified (6,342 compared views in total). JavaScript parsed successfully. Mocked DOM validated no network at initial load, inactive fallback and stop/reset. Integration script syntax and fallback wiring checked. Actual Babylon runtime download, WebGL drawing, animation alignment, input, framerate, shadow quality and visual appearance have NOT been tested on a real browser/GPU. New branch intentionally remains isolated until then.
