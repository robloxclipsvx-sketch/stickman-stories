# Arena AI 3D Stickman Shorts — Autonomous Cloud Workflow

This repository creates editable 9:16 stickman shorts and renders them on GitHub Actions. The repository's active project is `projects/great-emu-war/`.

## Operating rules

- Work from `3d-stickman/SKILL.md`, `3d-stickman/references/STYLE_BIBLE.md`, `visual-direction.md`, `story-and-timing.md`, `production.md`, and the relevant starter, asset, and review references. Keep the 2D bean-shaped stickman cast in the 3D toon world style.
- Do not use Claude Desktop commands, paid image/voice/model APIs, Higgsfield MCP, API keys, or credits. Use the bundled assets, procedural Three.js/R3F props, Arena's built-in image generation for needed backgrounds, and free code-generated audio.
- No local MP4 render in Arena. Validate and bundle project code in the sandbox; full MP4 rendering happens on GitHub Actions.
- For new shorts, act autonomously unless the user explicitly requests a script review. Use a supplied story topic or choose and fact-check a high-retention true story. Write clean family-friendly Moroccan Darija in the five-beat form: paradox hook, buildup, mystery question, `شوف سيدي...` explanation, ironic twist. Save only spoken lines to `script_darija.txt`.
- The sole voice is free Microsoft Edge TTS `ar-MA-JamalNeural` at `--rate=+12%`, generated on the GitHub runner. Do not substitute an offline voice. Do not claim the audio was generated or verified before the Actions run.

## Project production

1. Create `projects/<short-slug>/` from `3d-stickman/templates/remotion-starter/`; wire in shared 2D rigs, toon 3D helpers, camera, shell, and backdrop from `3d-stickman/templates/3d-stickman/src/shared/`.
2. Reuse matching models and panoramas from `3d-stickman/templates/3d-stickman/public/`. Generate any additional stylized distant panorama with Arena's built-in image tool, and make close/mid props procedurally in React Three Fiber/Three.js. Never introduce a paid asset dependency.
3. Adapt the free Python score/SFX/mix helpers in `3d-stickman/templates/audio/` (or equivalent project-specific generators). Keep narration clear and deliver at 1080×1920, 30 fps, H.264.
4. Populate `SCENE.json`, `SHOT_PLAN.json`, `ALIGNMENT.json`, and `TIMELINE.json`. The GitHub runner measures the trimmed narration with `ffprobe` and `scripts/sync_audio.py` (when present) scales the estimated line cues and integer frames to match. Label proportional line timing as provisional/unverified; never claim word-level alignment without it.
5. Run `npm install`, `npm run validate`, `npm run check`, `npx tsc --noEmit`, `python scripts/short_qa.py`, and a Remotion bundle check. Never run a full `npx remotion render` MP4 job inside Arena.

## Pull requests and auto-merge

- Keep work on the current `arena/` branch and open a PR to `main`; do not create or push another branch.
- `.github/workflows/auto-merge.yml` squash-merges PRs whose head branch starts with `arena/` and deletes the head branch. GitHub only runs a newly introduced workflow after it exists on the base branch, so the first installation of this workflow requires a one-time merge. Afterward Arena PRs auto-merge when repository settings permit it.
- In GitHub repository settings, allow auto-merge, permit Actions read/write workflow permissions, and permit Actions to push to the default branch. A manual `workflow_dispatch` is also available for the render workflow.

## Cloud rendering and publication

`.github/workflows/render.yml` defaults to `projects/great-emu-war` and runs on pushes to `projects/**` on `main` or via `workflow_dispatch`:

1. Checkout `main`, install FFmpeg (`sudo apt-get update && sudo apt-get install -y ffmpeg`), Node 20, Python 3.11, project dependencies, and free `edge-tts`.
2. Generate `public/narration.mp3` from `script_darija.txt` using `ar-MA-JamalNeural` at `+12%`; trim leading/trailing silence; measure duration; regenerate provisional alignment/timeline; create and mix the quiet score and SFX.
3. Run project validation and `npx remotion browser ensure` on the runner.
4. Detect the composition ID in `src/Root.tsx`; render with `--gl=angle` to `out/final-short.mp4`.
5. Upload the `final-short-mp4` Actions artifact, then commit the finished file to `renders/<short-slug>.mp4` on `main` using `[skip ci]` so the render does not loop.

The direct file link is `https://github.com/robloxclipsvx-sketch/stickman-stories/blob/main/renders/<short-slug>.mp4`. It becomes available after the merged change's cloud render succeeds and commits the MP4. The Actions artifact is an additional download route.

## Current short

- Project: [`projects/great-emu-war/`](projects/great-emu-war/)
- Voice source: `script_darija.txt`
- Cloud MP4 target: [`renders/great-emu-war.mp4`](https://github.com/robloxclipsvx-sketch/stickman-stories/blob/main/renders/great-emu-war.mp4)
