# Character assets — KayKit Adventurers 1.0
Creator: Kay Lousberg (https://kaylousberg.com/). License: CC0 1.0; original notice in LICENSE.txt.
Upstream: https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0/tree/672074b73ba276876a19e8816ecdc5241817ab47
Original path: addons/kaykit_character_pack_adventures/Characters/gltf/

| Runtime file | Source file | Source Git blob | Runtime Git blob | Bytes |
|---|---|---|---|---:|
| warden.glb | Knight.glb | 717b56ca2b5ff5392679774725201ba03a3eefab | 35aac986cbeca4e99b0db95508309947edf7798a | 700268 |
| ranger.glb | Rogue.glb | c8827661105eef7b2bfbef3bc676d41a47625733 | 31e3c4eb0ccedcb7d2688810a4fcb97e8d784ea3 | 703904 |
| arcanist.glb | Mage.glb | c89f19f6e707f6e07e4632a08876bd6d0172b082 | 2aa767069aa95caf6d6875c11704da639bb7a823 | 646868 |

Optimization: retain selected animation clips, mesh attributes/indices, morph targets if any, skins, embedded texture and node hierarchy; compact referenced accessors/bufferViews with 4-byte alignment; no lossy resampling. Verified every retained geometry/skin/image/animation accessor's backing buffer bytes against the original. No external images. This is a stylized development baseline, not bespoke final art.

Clips: all include Idle, Running_A, Dodge_Forward, Block, Hit_A, Death_A. Warden also contains 1H_Melee_Attack_Chop and 1H_Melee_Attack_Slice_Horizontal; Ranger those melee clips plus 2H_Ranged_Shoot; Arcanist Spellcast_Raise and Spellcast_Shoot. Death and Ranger melee clips are retained but are not yet wired to gameplay. Visual contact is initially mapped to 45% of attack clip duration and needs authored per-clip calibration.
