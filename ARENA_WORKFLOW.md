# 3D Stickman Shorts — Arena AI Agent Mode + Cloud Render Workflow

You are running inside **Arena AI Agent Mode** connected to this GitHub repository. Follow the creative, pacing, camera, and Remotion architecture rules in `3d-stickman/SKILL.md` and `3d-stickman/references/`, **with the following mandatory overrides so everything runs 100% free and 100% in the cloud**:

---

## 1. Replace Claude Desktop / Claude Code Plugin System
- Do **not** wait for `/3d-stickman` slash commands or Claude Desktop UI.
- Create each new short in `projects/&lt;short-slug&gt;/` by copying `3d-stickman/templates/remotion-starter/` and importing shared components/models from `3d-stickman/templates/3d-stickman/`.
- Follow the interactive approval gates from `SKILL.md`:
  1. **Concept &amp; Script:** Pitch 5 viral ideas or refine the user's brief into the 5-beat structure (hook, buildup, mystery question, explanation, ironic twist). Wait for user approval.
  2. **Voiceover (`edge-tts`):** Never call Higgsfield. Install `edge-tts` via `pip install edge-tts` in the terminal. Offer voice options (default deep narrator: `en-US-AndrewNeural` or `en-GB-RyanNeural`), generate `public/narration.mp3`, trim dead silence with `ffmpeg`, and extract exact word/line timestamps to populate `TIMELINE.json` and `ALIGNMENT.json`.
  3. **Cast &amp; Asset Plan:** Present the cast poses, props, and background plan before generating visuals.

---

## 2. Replace Higgsfield 3D Models &amp; Backdrops (100% Free)
Never call Higgsfield MCP or ask for credits:
- **Built-in 3D Models First:** Reuse matching `.glb` models from `3d-stickman/templates/3d-stickman/public/models/` (`farmhouse_au.glb`, `pine.glb`, `car.glb`, `kiosk.glb`, `truck.glb`, `gumtree.glb`, `xmastree.glb`, `busstop.glb`, `lamp.glb`, `haybale.glb`, `cart.glb`, `bench.glb`, `mailbox.glb`, `windmill.glb`, `umbrella.glb`, `cottage.glb`) by copying them into `projects/&lt;short-slug&gt;/public/models/`.
- **Custom 3D Props via Code:** Build any additional props procedurally using React Three Fiber / Three.js inside `src/` matching the style in `Toon3D.tsx` and `Toys.tsx`.
- **Background Panoramas / Skyboxes:** Generate wide/equirectangular background images using Arena AI's built-in **image generation tool**, save them to `projects/&lt;short-slug&gt;/public/bg/`, and load them in `Backdrop.tsx` / `World.tsx`.
- **SFX &amp; Audio Mix:** Use the Python audio scripts in `3d-stickman/templates/audio/` (`sfx_gen.py`, `music.py`, `mix.py`) and `ffmpeg` to produce the final mixed audio track.

---

## 3. Scene Validation (Do NOT Render `.mp4` Inside Arena Sandbox)
- Populate `SCENE.json`, `SHOT_PLAN.json`, `TIMELINE.json`, and `ALIGNMENT.json`.
- Run the project validation scripts (`scripts/validate.mjs`, `scripts/check.mjs`, or `short_qa.py`) in Arena's terminal to verify zero broken imports, missing assets, or frame mismatches.
- **Important:** Do **not** run full `npx remotion render` inside Arena's sandbox (it can time out or run out of memory). Offload rendering to GitHub Actions below.

---

## 4. Automatic Cloud `.mp4` Rendering via GitHub Actions
Ensure `.github/workflows/render.yml` exists in the repository root and points `PROJECT_DIR` to the active `projects/&lt;short-slug&gt;` folder before committing:

```yaml
name: Cloud Video Render

on:
  push:
    branches: [main]
    paths:
      - 'projects/**'
      - '.github/workflows/render.yml'
  workflow_dispatch:
    inputs:
      project_dir:
        description: 'Project folder path (e.g., projects/my-short)'
        required: true
        default: 'projects/demo-short'

jobs:
  render-mp4:
    runs-on: ubuntu-latest
    env:
      PROJECT_DIR: ${{ github.event.inputs.project_dir || 'projects/demo-short' }}
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install Linux Chrome &amp; FFmpeg dependencies
        run: |
          sudo apt-get update
          sudo apt-get install -y ffmpeg libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libasound2

      - name: Install project dependencies
        working-directory: ${{ env.PROJECT_DIR }}
        run: npm install

      - name: Render Remotion video to MP4
        working-directory: ${{ env.PROJECT_DIR }}
        run: |
          mkdir -p out
          COMP_ID=$(node -e "const fs=require('fs'); const s=fs.readFileSync('src/Root.tsx','utf8'); const m=s.match(/id=["']([^"']+)["']/); console.log(m ? m[1] : 'MainShort');")
          npx remotion render src/index.ts "$COMP_ID" out/final-short.mp4 --gl=angle

      - name: Upload finished MP4 artifact
        uses: actions/upload-artifact@v4
        with:
          name: final-short-mp4
          path: ${{ env.PROJECT_DIR }}/out/final-short.mp4
          retention-days: 14
```

Whenever you create or update a short in `projects/&lt;short-slug&gt;/`, update the default `project_dir` in `.github/workflows/render.yml` to `projects/&lt;short-slug&gt;` so merging the PR automatically renders the new `.mp4`.
