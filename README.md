# Stickman Stories

Autonomous, zero-paid-API production of vertical 3D stickman shorts with Arena AI and GitHub Actions.

## Current short: Great Emu War

- Project: [`projects/great-emu-war/`](projects/great-emu-war/)
- Spoken Darija: [`script_darija.txt`](projects/great-emu-war/script_darija.txt)
- Cloud output (published after a successful render): [`renders/great-emu-war.mp4`](https://github.com/robloxclipsvx-sketch/stickman-stories/blob/main/renders/great-emu-war.mp4)

## Hands-free pipeline

1. Use [`MASTER_PROMPT.md`](MASTER_PROMPT.md) in Arena Agent Mode to start a short.
2. Arena creates a Remotion project under `projects/<short-slug>/`, reuses included assets, builds the 3D toon scenes, and runs validation and bundle checks without rendering an MP4 in the sandbox.
3. A PR from the current `arena/` branch is auto-squash-merged by [`.github/workflows/auto-merge.yml`](.github/workflows/auto-merge.yml) once that workflow is installed on `main` and repository settings permit it.
4. [`.github/workflows/render.yml`](.github/workflows/render.yml) uses free `edge-tts` (`ar-MA-JamalNeural`, `+12%`) on GitHub Actions, trims silence, synchronizes estimated line timings, ensures the Remotion browser, and renders at 1080×1920, 30 fps with `--gl=angle`.
5. Actions uploads `final-short-mp4` and commits the finished file to `renders/<short-slug>.mp4` with `[skip ci]`.

See [`ARENA_WORKFLOW.md`](ARENA_WORKFLOW.md) for the full contract and [`SETUP_STEPS.md`](SETUP_STEPS.md) for the GitHub settings and download steps. The direct video link is valid after the cloud render job succeeds and commits the MP4.
