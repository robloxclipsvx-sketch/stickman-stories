# Project: Great Emu War

- **Slug:** `great-emu-war`
- **State:** approved Darija narration script; CI voice and mixed audio are generated on the GitHub runner.
- **Format:** 1080×1920, 30 fps, target about 58 s. Final duration is measured after Edge TTS and used to rebuild frame timing.
- **Voice:** `ar-MA-JamalNeural`, `+12%` rate (exact user selection).
- **Visual route:** code + included library assets only; no paid services. 2D stickman cast over an inked, 3D toon outback.
- **Timeline authority:** `TIMELINE.json`; estimated line timing in `ALIGNMENT.json`, deliberately marked unverified.
- **Render:** root GitHub Actions workflow installs dependencies, generates the voice/timing/audio, runs `sync_audio.py`, then Remotion with `--gl=angle`; uploads `final-short-mp4` and commits `renders/great-emu-war.mp4` to `main` with `[skip ci]`.

## Files

- `SCRIPT.md`, `script_darija.txt`: approved narration and source notes.
- `STYLE.md`, `CAST_SHEET.md`, `ASSET_LIST.md`: visual and asset decisions.
- `SCENE.json`, `SHOT_PLAN.json`, `ALIGNMENT.json`, `TIMELINE.json`: scene and timing records.
- `src/`: editable Remotion scene, shared rig and toon components.
- `scripts/prepare_render.py`, `scripts/sync_audio.py`: CI-only Edge TTS generation, silence trim, measured duration and provisional line timing compilation/synchronization.
- `audio/`: zero-cost procedural score, ambience and mix helpers.

## Known review limitation

This environment cannot reach Microsoft's speech endpoint, so it cannot create or inspect the actual Darija MP3. GitHub Actions will do so after merge. Estimated line timing is not verified word alignment; inspect the runner result and update if desired.
