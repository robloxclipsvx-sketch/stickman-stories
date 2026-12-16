# 3D Stickman Studio — Autonomous Arena AI + GitHub Actions Workflow (`/tt` & `/yt`)

- **Reference Tutorial & Style Anchor:** `https://youtu.be/gFsTR2Ok7ro` (*How To Make Viral 3D Stickman Shorts with Claude (Full Guide)*) — match its exact 3D stickman look, snappy camera cuts, 5-beat viral storytelling formula, and Remotion scene architecture, while replacing Claude Desktop and Higgsfield MCP with 100% free Arena AI + GitHub Actions tools.

You are operating in **Arena AI Agent Mode** connected to this GitHub repository. Execute everything **100% autonomously from start to finish without pausing for user approvals**, unless the user explicitly asks to review a script first.

---

## 1. Command Modes (`/tt` vs. `/yt`)
Detect the user's slash command at the start of their prompt (default to `/tt` if omitted):

| Command | Format & Aspect Ratio | Resolution & FPS | Target Duration | Pacing & Structure |
| :--- | :--- | :--- | :--- | :--- |
| **`/tt [topic]`** | Vertical Short (TikTok / Reels / Shorts) — **9:16** | `720x1280`, `24fps` | **60 to 70 seconds** (~160–200 words) | Fast 5-beat viral loop from `https://youtu.be/gFsTR2Ok7ro`: Hook (0–5s) -> Escalation -> Mystery Question -> `\"انظر يا صديقي...\"` Explanation -> Ironic Twist. Cut camera every 2.5–3.5s. |
| **`/yt [topic]`** | Horizontal Long-Form YouTube — **16:9** | `1280x720`, `24fps` | **10 to 12 minutes** (~1,600–2,000 words) | Deep-dive documentary storytelling split into **6–8 structured chapters** (Cold Open Hook -> Historical Context -> Rising Complications -> Turning Point -> Investigation/Why It Happened -> Aftermath & Ironic Epilogue). Cut camera every 4–7s with chapter title cards and varied environments. |

*(If the user types `/tt` or `/yt` without a topic, immediately pick a high-retention, fact-checked viral story on your own and proceed.)*

> **Why 720x1280 / 24fps (post-mortem):** CI renders on CPU SwiftShader (`--gl=swangle`). The previous 1080x1920@30fps format took **67 minutes**; 720x1280@24fps cuts the frame count by ~36% and the per-frame pixel work by ~56%, targeting **8–12 minutes** while staying sharp on mobile. Never regress to 1080x1920/30fps for `/tt`.

---

## 2. Strict Zero-Cost & Tool Overrides
Read `3d-stickman/SKILL.md` and `3d-stickman/references/` for 3D stickman rigging, lighting, toon shaders, and Remotion scene rules, and enforce these mandatory overrides:
- **Zero Paid APIs / Zero Claude / Zero Higgsfield:** Never use `/3d-stickman` slash commands, Claude Desktop, Higgsfield MCP, or paid APIs.
- **Dramatic Fusha Arabic Voice (`ar-SA-HamedNeural`):**
  - Write the entire narration in gripping, crystal-clear Modern Standard Arabic (العربية الفصحى المشوّقة) — no profanity, no vulgar slang, no paragraph breaks, no `...` in the TTS text.
  - Save the plain narration text to `projects/<slug>/script_arabic.txt` (one phrase per line).
  - Voiceover is generated online during GitHub Actions using free `edge-tts` (`ar-SA-HamedNeural`, `--rate="+10%"` for `/tt` or `--rate="+6%"` for `/yt`) via `scripts/generate_narration.py`.
  - `generate_narration.py` captures every edge-tts **WordBoundary** event and writes exact word timestamps to `projects/<slug>/SUBTITLES.json` (`{"source": "edge-tts", "words": [{"w", "s", "e"}...]}`), then clamps `/tt` narration into the 60–70 s window with a gentle single `atempo` (scaling word times by the same factor).
- **Word-by-word yellow captions (mandatory for `/tt`):**
  - Render a transparent `<CaptionsOverlay />` on top of the video — **no blue box, no background card, nothing behind the words**.
  - Position: `bottom: 22%`, horizontally centered, RTL Arabic typography (`dir="rtl"`), font `Cairo` weight 900 with `Tajawal` ExtraBold as fallback.
  - Text style: hard black outline `-webkit-text-stroke: 6px #000000` with `paint-order: stroke fill`, plus a hard black drop shadow (`drop-shadow(0 6px 0 #000)`).
  - Show **2–4 words at a time**: inactive words `#FFFFFF`, and **only the exact word currently spoken lights up in `#FFD700` with a `1.08x` pop and a few small yellow accent sparks**.
  - Word timing comes exclusively from `SUBTITLES.json` (never from line estimates); the overlay reads `useCurrentFrame() / fps` to pick the active word.
- **No Local MP4 Render in Sandbox:** Never run `npx remotion render` inside Arena's sandbox. Validate code statically only; **GitHub Actions** runs `edge-tts` and renders the `.mp4` in the cloud.

---

## 3. Autonomous Build Pipeline (`projects/<slug>/`)
1. **Scaffold Project:**
   - Copy `3d-stickman/templates/remotion-starter/` into `projects/<slug>/` and wire in shared 3D components from `3d-stickman/templates/3d-stickman/src/shared/`.
   - Configure `src/Root.tsx` dimensions strictly from the mode (`720x1280` for `/tt`, `1280x720` for `/yt`) at `24fps`, and record `"mode": "tt"` or `"mode": "yt"` inside `SCENE.json`. The first `id="..."` in `src/Root.tsx` must be the Composition id (the render step extracts it with `grep`).
   - Use `dpr={[1, 1]}` on the `<Canvas>`/`<ThreeCanvas>` so SwiftShader never supersamples.
2. **Assets & Audio:**
   - Reuse matching `.glb` models from `3d-stickman/templates/3d-stickman/public/models/`.
   - Generate stylized backgrounds with Arena's built-in image tool into `public/bg/`.
   - Build any custom 3D props procedurally in React Three Fiber / Three.js matching `Toon3D.tsx`.
   - Synthesize subtle background music and SFX using `3d-stickman/templates/audio/` (`sfx_gen.py`, `music.py`, `mix.py`).
   - Create a valid silent placeholder `public/narration.mp3` (via `ffmpeg`) and an estimated `SUBTITLES.json` so local validation passes, plus `scripts/sync_audio.py` to measure the real `public/narration.mp3` on GitHub Actions and scale `TIMELINE.json`, `ALIGNMENT.json`, `SUBTITLES.json`, and `Root.tsx` total frames at `24fps`.
   - Add `src/components/CaptionsOverlay.tsx` reading `SUBTITLES.json`, and mount it above the `Shell` in the scene component.
3. **Validate & Clean:**
   - Run `npm install`, `npm run validate`, `npm run check`, `npx tsc --noEmit`, `python3 scripts/short_qa.py`, and `npx remotion bundle src/index.ts --out-dir /tmp/bundle` inside `projects/<slug>/` until zero errors remain.
   - Delete `node_modules/`, `out/`, `render.log`, and `/tmp/bundle` before committing.
4. **Configure Render & Open Auto-Merge PR (zero-conflict rules):**
   - Update `default: 'projects/<slug>'` in `.github/workflows/render.yml` (keep it byte-identical to the YAML block in this file modulo the slug).
   - **Create a fresh timestamped branch from the latest main: `git fetch origin main && git checkout -b arena/<slug>-$(date +%s) origin/main`** — never reuse a stale branch, so auto-merge fires cleanly on the first try with no conflicts.
   - Open the Pull Request with `--body-file` (never `--body` with inline quotes), e.g. `gh pr create --base main --head arena/<slug>-$(date +%s) --title "..." --body-file /tmp/pr-body.md` (`.github/workflows/auto-merge.yml` merges it automatically).
   - After auto-merge, the squash push uses `GITHUB_TOKEN`, which GitHub does **not** propagate to `push` events — start the render explicitly: `gh workflow run "Cloud Video Render" -f project_dir=projects/<slug>` and monitor `gh run watch`.
   - End your final message with the story summary, runtime target (`/tt` or `/yt`), and both the direct repo MP4 URL (`https://github.com/<owner>/<repo>/blob/main/renders/<slug>.mp4` for `<95MB` shorts) and the GitHub Actions link (`https://github.com/<owner>/<repo>/actions`).

---

## 4. Post-Mortem Speed & Reliability Rules (permanent)
Every lesson from the failed renders is encoded here and in the YAML below — do not regress any of them:

1. **Fast render settings** — `/tt` = `720x1280@24fps`, `/yt` = `1280x720@24fps`, rendered with `--gl=swangle --concurrency=2 --crf=22 --jpeg-quality=85 --log=error` and `dpr={[1, 1]}` on the Canvas. Expected CI time: **8–12 minutes** (was 67).
2. **Caching** — `actions/cache@v4` caches `~/.npm` (before `npm ci`) and Remotion's browser cache (`~/.cache/remotion` + `**/node_modules/.remotion`, after install) keyed on `package-lock.json`.
3. **Safe `COMP_ID` extraction** — `grep -m1 -o 'id="[^"]*"' src/Root.tsx | cut -d'"' -f2`: zero shell-quote collisions (the old `node -e "..."` line died with a bash syntax error / exit 2 before Remotion ever ran).
4. **Visible failures** — on render failure the step appends the last 120 log lines to `$GITHUB_STEP_SUMMARY` and emits the last 6 as `::error::` annotations, both readable without login (Actions step logs are not reachable from the sandbox).
5. **Automatic retry** — `npx remotion render` runs inside a 2-attempt loop (`render_once`); transient SwiftShader/browser flakes self-heal.
6. **Zero branch conflicts** — fresh `arena/<slug>-$(date +%s)` branch created *from `origin/main`*, PR bodies passed via `--body-file`, and this file uses `~~~yaml` fences so workflow snippets can never break the document structure.
7. **Dispatch, don't wait** — merges made with `GITHUB_TOKEN` never trigger the `push` workflow; always `gh workflow run "Cloud Video Render" -f project_dir=projects/<slug>` after the PR merges.

---

## 5. Required GitHub Actions Workflows

### `.github/workflows/auto-merge.yml`
~~~yaml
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
~~~

### `.github/workflows/render.yml`
~~~yaml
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

      - name: Cache npm downloads
        uses: actions/cache@v4
        with:
          path: ~/.npm
          key: ${{ runner.os }}-npm-${{ hashFiles('**/package-lock.json') }}
          restore-keys: |
            ${{ runner.os }}-npm-

      - name: Install Edge-TTS & FFmpeg
        run: |
          pip install -q edge-tts
          sudo apt-get update && sudo apt-get install -y ffmpeg

      - name: Generate Arabic Narration (HamedNeural) & Sync Timings
        working-directory: ${{ github.event.inputs.project_dir || 'projects/<slug>' }}
        run: |
          set -o pipefail
          RATE="+10%"
          if grep -q '"mode": "yt"' SCENE.json 2>/dev/null; then RATE="+6%"; fi
          narrate() {
            if [ -f script_arabic.txt ] && [ -f scripts/generate_narration.py ]; then
              python3 scripts/generate_narration.py --rate "$RATE"
            fi
            if [ -f scripts/sync_audio.py ]; then python3 scripts/sync_audio.py; fi
          }
          if ! narrate 2>&1 | tee narr.log; then
            {
              echo "### Narration failure - last 40 log lines"
              echo '~~~'
              tail -n 40 narr.log
              echo '~~~'
            } >> "$GITHUB_STEP_SUMMARY" 2>/dev/null || true
            echo "Narration step failed; last log lines follow as annotations:"
            tail -n 6 narr.log | sed 's/^/::error:: /'
            exit 1
          fi

      - name: Install Remotion Dependencies
        working-directory: ${{ github.event.inputs.project_dir || 'projects/<slug>' }}
        run: npm ci || npm install

      - name: Cache Remotion browser
        uses: actions/cache@v4
        with:
          path: |
            ~/.cache/remotion
            **/node_modules/.remotion
          key: ${{ runner.os }}-remotion-${{ hashFiles('**/package-lock.json') }}
          restore-keys: |
            ${{ runner.os }}-remotion-

      - name: Ensure Remotion browser
        working-directory: ${{ github.event.inputs.project_dir || 'projects/<slug>' }}
        run: npx remotion browser ensure

      - name: Validate & Render MP4
        working-directory: ${{ github.event.inputs.project_dir || 'projects/<slug>' }}
        run: |
          npm run validate || true
          COMP_ID=$(grep -m1 -o 'id="[^"]*"' src/Root.tsx | cut -d'"' -f2)
          if [ -z "$COMP_ID" ]; then COMP_ID="MainShort"; fi
          echo "Rendering composition: $COMP_ID"
          set -o pipefail
          render_once() {
            npx remotion render src/index.ts "$COMP_ID" out/video.mp4 --gl=swangle --concurrency=2 --crf=22 --jpeg-quality=85 --log=error 2>&1 | tee render.log
          }
          if ! render_once && ! render_once; then
            {
              echo "### Render failure - last 120 log lines"
              echo '~~~'
              tail -n 120 render.log
              echo '~~~'
            } >> "$GITHUB_STEP_SUMMARY" 2>/dev/null || true
            echo "Render failed after 2 attempts; last log lines follow as annotations:"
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
~~~
