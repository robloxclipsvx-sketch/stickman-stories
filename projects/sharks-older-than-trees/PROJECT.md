# PROJECT — sharks-older-than-trees (`/tt`)

- **Mode:** `/tt` vertical short — 1080x1920, 30 fps, target 60–80 s
- **Language/voice:** clean Moroccan Darija, `ar-MA-JamalNeural`, `+12%` rate (generated on GitHub Actions by `edge-tts`)
- **Style:** RicksClips house style (2D bean-head stickmen in 3D toon worlds) per `3d-stickman/SKILL.md`, `STYLE_BIBLE.md`, `visual-direction.md`
- **Command source:** `ARENA_WORKFLOW.md` autonomous pipeline; zero paid APIs, zero Claude/Higgsfield, no local MP4 render
- **Narration:** `script_darija.txt` (13 lines, approved-by-command autonomous run)
- **Timing authority:** `TIMELINE.json` (line-level provisional alignment from `ALIGNMENT.json`, measured by `scripts/sync_audio.py`)
- **Audio:** `public/narration.mp3` (edge-tts in CI), `public/music.wav` + `public/sfx.wav` (deterministic stdlib synthesis), final bed `public/film-audio.mp3`
- **Render:** `.github/workflows/render.yml` (default project set to `projects/sharks-older-than-trees`), merged by `auto-merge.yml`
- **QA status:** static validation only in sandbox (`validate`, `check`, `tsc --noEmit`, `short_qa.py`, `remotion bundle`); rendered frames/audio reviewed in CI

## Fact base (verified, not part of narration)

- Sharks (chondrichthyes lineage) first appear in the fossil record ~450 million years ago (Silurian).
- The earliest trees (archaeopteris-type forests) appear ~350–385 million years ago (Late Devonian–Carboniferous).
- Therefore trees are ~100 million years younger than sharks — the central claim of the hook is fact-checked.
- Sharks have survived five major mass extinctions to the present day.
- Mechanism: complex marine life predates terrestrial plants; trees require soil and land colonization, which came later.
- Sources: standard paleontology references (Silurian shark fossils; Devonian `Archaeopteris`; Carboniferous coal forests; end-Extinction events list).

## Beats (13 lines)

hook → setup ×2 → escalation ×3 → mystery → explanation ×4 → twist ×2
