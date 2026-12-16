# ASSET LIST — sharks-older-than-trees

Zero-cost: everything below is reused from the included template library or generated with free built-in tools.

| item | purpose | source | cost |
| --- | --- | --- | --- |
| `public/bg/primordial-sea.jpg` | far backdrop: ancient ocean + volcanic horizon (hook/escalation) | Arena built-in image tool (free) | 0 |
| `public/bg/barren-coast.jpg` | far backdrop: hot rocky shore, no plants (setting) | Arena built-in image tool (free) | 0 |
| `public/bg/ancient-forest.jpg` | far backdrop: dense toon forest (finale + garden) | Arena built-in image tool (free) | 0 |
| `public/models/pine.glb` | near prop: first/ancient trees | reused `3d-stickman/templates/3d-stickman/public/models/` | 0 |
| `public/models/gumtree.glb` | near prop: forest dressing | reused template model | 0 |
| `public/models/bench.glb` | near prop: pool-side garden analogy set | reused template model | 0 |
| `public/models/umbrella.glb` | near prop: pool-side garden analogy set | reused template model | 0 |
| shark + water + rocks + meteors | moving/custom parts | procedural (Toon3D primitives + SVG rig) | 0 |
| `public/music.wav`, `public/sfx.wav`, `public/film-audio.mp3` | score, sea ambience, final bed | `audio/music.py`, `audio/sfx_gen.py`, `audio/mix.py` (stdlib + ffmpeg) | 0 |
| `public/narration.mp3` | Darija voiceover | `edge-tts ar-MA-JamalNeural +12%` on GitHub Actions (placeholder silent file committed for local QA) | 0 |

**Paid generation used: none.** No Meshy/Higgsfield/claude/paid APIs, per `ARENA_WORKFLOW.md` overrides.
