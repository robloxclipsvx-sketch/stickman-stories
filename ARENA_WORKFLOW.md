# 3D Stickman Studio — Autonomous Arena AI + GitHub Actions Workflow (`/tt` & `/yt`)

- **Reference Tutorial & Style Anchor:** `https://youtu.be/gFsTR2Ok7ro` (*How To Make Viral 3D Stickman Shorts with Claude (Full Guide)*) — match its exact 3D stickman look, snappy camera cuts, 5-beat viral storytelling formula, and Remotion scene architecture, while replacing Claude Desktop and Higgsfield MCP with 100% free Arena AI + GitHub Actions tools.

You are operating in **Arena AI Agent Mode** connected to this GitHub repository. Execute everything **100% autonomously from start to finish without pausing for user approvals**, unless the user explicitly asks to review a script first.

---

## 1. Command Modes (`/tt` vs. `/yt`)
Detect the user's slash command at the start of their prompt (default to `/tt` if omitted):

| Command | Format & Aspect Ratio | Resolution & FPS | Target Duration | Pacing & Structure |
| :--- | :--- | :--- | :--- | :--- |
| **`/tt [topic]`** | Vertical Short (TikTok / Reels / Shorts) — **9:16** | `1080x1920`, `30fps` | **60 to 80 seconds** (~210–260 Darija words) | Fast 5-beat viral loop from `https://youtu.be/gFsTR2Ok7ro`: Hook (0–4s) -> Escalation -> Mystery Question -> `"شوف سيدي..."` Explanation -> Ironic Twist. Cut camera every 2.5–4s. |
| **`/yt [topic]`** | Horizontal Long-Form YouTube — **16:9** | `1920x1080`, `30fps` | **10 to 12 minutes** (~1,600–2,000 Darija words) | Deep-dive documentary storytelling split into **6–8 structured chapters** (Cold Open Hook -> Historical Context -> Rising Complications -> Turning Point -> Investigation/Why It Happened -> Aftermath & Ironic Epilogue). Cut camera every 4–7s with chapter title cards and varied environments. |

*(If the user types `/tt` or `/yt` without a topic, immediately pick a high-retention, fact-checked viral story on your own and proceed.)*

---

## 2. Strict Zero-Cost & Tool Overrides
Read `3d-stickman/SKILL.md` and `3d-stickman/references/` for 3D stickman rigging, lighting, toon shaders, and Remotion scene rules, and enforce these mandatory overrides:
- **Zero Paid APIs / Zero Claude / Zero Higgsfield:** Never use `/3d-stickman` slash commands, Claude Desktop, Higgsfield MCP, or paid APIs.
- **Clean Moroccan Darija Voice (`ar-MA-JamalNeural`):**
  - Write all narration in clean, family-friendly, engaging Moroccan Darija (no profanity, vulgarity, or offensive slang).
  - Save the plain narration text to `projects/<slug>/script_darija.txt`.
  - Voiceover is generated online during GitHub Actions using free `edge-tts` (`ar-MA-JamalNeural`, `--rate="+12%"` for `/tt` or `--rate="+6%"` for `/yt`).
- **No Local MP4 Render in Sandbox:** Never run `npx remotion render` inside Arena's sandbox. Validate code statically only; **GitHub Actions** runs `edge-tts` and renders the `.mp4` in the cloud.

---

## 3. Autonomous Build Pipeline (`projects/<slug>/`)
1. **Scaffold Project:**
   - Copy `3d-stickman/templates/remotion-starter/` into `projects/<slug>/` and wire in shared 3D components from `3d-stickman/templates/3d-stickman/src/shared/` and `3d-stickman/templates/bridge/`.
   - Configure `src/Root.tsx` dimensions strictly from the mode (`1080x1920` for `/tt`, `1920x1080` for `/yt`) at `30fps`, and record `"mode": "tt"` or `"mode": "yt"` inside `SCENE.json`.
2. **Assets & Audio:**
   - Reuse matching `.glb` models from `3d-stickman/templates/3d-stickman/public/models/`.
   - Generate stylized backgrounds with Arena's built-in image tool into `public/bg/`.
   - Build any custom 3D props procedurally in React Three Fiber / Three.js matching `Toon3D.tsx`.
   - Synthesize subtle background music and SFX using `3d-stickman/templates/audio/` (`sfx_gen.py`, `music.py`, `mix.py`).
   - Create a valid silent placeholder `public/narration.mp3` (via `ffmpeg`) so local validation passes, plus `scripts/sync_audio.py` to measure the real `public/narration.mp3` via `ffprobe` on GitHub Actions and scale `TIMELINE.json`, `ALIGNMENT.json`, and `Root.tsx` total frames at `30fps`.
3. **Validate & Clean:**
   - Run `npm install`, `npm run validate`, `npm run check`, `npx tsc --noEmit`, `python3 scripts/short_qa.py`, and `npx remotion bundle src/index.ts --out-dir /tmp/bundle` inside `projects/<slug>/` until zero errors remain.
   - Delete `node_modules/` and `/tmp/bundle` before committing.
4. **Configure Render & Open Auto-Merge PR:**
   - Update `default: 'projects/<slug>'` in `.github/workflows/render.yml`.
   - Commit everything to an `arena/<slug>` branch and open a Pull Request (`.github/workflows/auto-merge.yml` merges it automatically).
   - End your final message with the story summary, runtime target (`/tt` or `/yt`), and both the direct repo MP4 URL (`https://github.com/<owner>/<repo>/blob/main/renders/<slug>.mp4` for `<95MB` shorts) and the GitHub Actions Artifact tab link (`https://github.com/<owner>/<repo>/actions` for `final-video-mp4`, which supports multi-GB `/yt` videos).

---

## 4. Required GitHub Actions Workflows

### `.github/workflows/auto-merge.yml`
```yaml
name: Auto-Merge Arena PRs
on:
  pull_request:
    types: [opened, reopened, synchronize, ready_for_review]

permissions:
  contents: write
  pull-requests: write

jobs:
  auto_merge:
    if: startsWith(github.head_ref, 'arena/')
    runs-on: ubuntu-latest
    steps:
      - name: Merge Arena PR
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          PR_URL: ${{ github.event.pull_request.html_url }}
        run: gh pr merge --squash --delete-branch "$PR_URL" || gh pr merge --auto --squash --delete-branch "$PR_URL"
```

### `.github/workflows/render.yml`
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
        description: 'Project folder path'
        required: true
        default: 'projects/<slug>'

permissions:
  contents: write

jobs:
  render_mp4:
    runs-on: ubuntu-latest
    timeout-minutes: 90
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '20'

      - uses: actions/setup-python@v5
        with:
          python-version: '3.11'

      - name: Install Edge-TTS & FFmpeg
        run: |
          pip install -q edge-tts
          sudo apt-get update && sudo apt-get install -y ffmpeg

      - name: Generate Moroccan Darija Narration & Sync Timings
        working-directory: ${{ github.event.inputs.project_dir || 'projects/<slug>' }}
        run: |
          RATE="+12%"
          if grep -q '"mode": "yt"' SCENE.json 2>/dev/null; then RATE="+6%"; fi
          if [ -f script_darija.txt ]; then
            edge-tts --voice "ar-MA-JamalNeural" --rate="$RATE" --file script_darija.txt --write-media public/narration_raw.mp3
            ffmpeg -y -i public/narration_raw.mp3 -af "silenceremove=start_periods=1:start_silence=0.1:start_threshold=-45dB" public/narration.mp3
            rm -f public/narration_raw.mp3
          fi
          if [ -f scripts/sync_audio.py ]; then python3 scripts/sync_audio.py; fi

      - name: Install Remotion Dependencies & Browser
        working-directory: ${{ github.event.inputs.project_dir || 'projects/<slug>' }}
        run: |
          npm ci || npm install
          npx remotion browser ensure

      - name: Validate & Render MP4
        working-directory: ${{ github.event.inputs.project_dir || 'projects/<slug>' }}
        run: |
          npm run validate || true
          COMP_ID=$(node -e "const fs=require('fs'); const s=fs.readFileSync('src/Root.tsx','utf8'); const m=s.match(/id=[\"']([^\"']+)[\"']/); console.log(m ? m[1] : 'MainShort');")
          set -o pipefail
          if ! npx remotion render src/index.ts "$COMP_ID" out/video.mp4 --gl=swangle --concurrency=2 2>&1 | tee render.log; then
            {
              echo "### Render failure - last 120 log lines"
              echo '~~~'
              tail -n 120 render.log
              echo '~~~'
            } >> "$GITHUB_STEP_SUMMARY" 2>/dev/null || true
            echo "Render failed; last log lines follow as annotations:"
            tail -n 6 render.log | sed 's/^/::error:: /'
            exit 1
          fi

      - name: Publish Direct MP4 Link to Repo (If Under 95MB)
        run: |
          PROJECT_DIR="${{ github.event.inputs.project_dir || 'projects/<slug>' }}"
          SLUG=$(basename "$PROJECT_DIR")
          FILE_SIZE=$(stat -c%s "$PROJECT_DIR/out/video.mp4")
          if [ "$FILE_SIZE" -lt 99614720 ]; then
            mkdir -p renders
            cp "$PROJECT_DIR/out/video.mp4" "renders/${SLUG}.mp4"
            git config user.name "github-actions[bot]"
            git config user.email "github-actions[bot]@users.noreply.github.com"
            git add renders/
            git commit -m "chore: publish rendered video ${SLUG} [skip ci]" || exit 0
            git push
          else
            echo "File exceeds 95MB GitHub git limit; download from Actions Artifact final-video-mp4."
          fi

      - uses: actions/upload-artifact@v4
        with:
          name: final-video-mp4
          path: ${{ github.event.inputs.project_dir || 'projects/<slug>' }}/out/video.mp4
```
