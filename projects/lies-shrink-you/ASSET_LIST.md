# ASSET_LIST.md — lies-shrink-you (zero-cost)

All items are free under the ARENA_WORKFLOW zero-cost rules: no paid APIs, no Higgsfield, no Claude Desktop, no Meshy credits.

| Item | Purpose | Source | Cost |
| :--- | :--- | :--- | :--- |
| `public/bg/city-day.jpg` | Painted city panorama through the window (day scenes) | Arena built-in image tool (toon style, 21:9, horizon 35%, no foreground/text/people) | $0 |
| `public/bg/city-dusk.jpg` | Same view at dusk/night/golden moods | Arena built-in image tool | $0 |
| `public/models/lamp.glb` | Floor lamp prop in the living room | **Reused** from `3d-stickman/templates/3d-stickman/public/models/` | $0 |
| Shared components | Person, Shell, Toon3D, cam, Critters, GLB, Backdrop, Toys | **Reused** from `3d-stickman/templates/3d-stickman/src/shared/` | $0 |
| Trophy, shards, cup, sneaker, balance, sofa, shelf, window, door | Story props | Procedural Three.js/R3F (Box/Cyl/Blob/Prism + canvas textures) | $0 |
| Stray cat | Line-4 gag | Procedural SVG rig (house ink) | $0 |
| Narration + word timings | Fusha voiceover | `edge-tts` `ar-SA-HamedNeural` on GitHub Actions + `scripts/generate_narration.py` | $0 |
| Music + SFX bed | Playful-mystery score, crash/whoosh/pop/sparkle cues | Deterministic stdlib synthesis (`audio/*.py`) | $0 |
| Captions | Yellow word-by-word overlay | `src/components/CaptionsOverlay.tsx` + `@remotion/google-fonts` (Cairo/Tajawal) | $0 |
| Silent placeholder `public/narration.mp3` | Local QA before CI regeneration | ffmpeg `anullsrc`, 66 s | $0 |

**Total paid spend: $0.**

## Regeneration notes
- Backdrops: re-run the image tool with the prompts in `README.md` if style drifts; keep horizon at 35 % and no foreground objects.
- CI regenerates `narration.mp3` + `SUBTITLES.json` on every render; the committed versions are placeholders for static QA.
