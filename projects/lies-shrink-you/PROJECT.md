# PROJECT.md — lies-shrink-you

- **Story:** ماذا لو كان كل كذبة تُصغّر حجمك؟ — Leo's body shrinks with every lie until the truth restores his size but not the broken trophy.
- **Command:** `/tt` (vertical 9:16, 720x1280, 24fps, 60-70 s)
- **Language/voice:** Modern Standard Arabic (Fusha), `ar-SA-HamedNeural`, `+10%` rate
- **Branch/PR:** `arena/<slug>-$(date +%s)` from `origin/main`, PR via `--body-file`, auto-merged by `.github/workflows/auto-merge.yml`
- **Render:** GitHub Actions `Cloud Video Render` workflow, `--gl=swangle --concurrency=2 --crf=22 --jpeg-quality=85 --log=error`, target 8-12 min
- **Timing authority:** `TIMELINE.json` (24fps frames from measured narration); `ALIGNMENT.json` line-level provisional; `SUBTITLES.json` exact edge-tts words in CI
- **Captions:** `src/components/CaptionsOverlay.tsx` reading `SUBTITLES.json` — yellow active word, no box
- **QA gates:** `npm run validate`, `npm run check`, `npx tsc --noEmit`, `python3 scripts/short_qa.py` (incl. camera 5.5-8.0 unit rule), `npx remotion bundle`
- **Constraints honored:** no local MP4 render in sandbox, no paid APIs, family-friendly content, no Claude Desktop / Higgsfield MCP

## Progress
1. [x] Read ARENA_WORKFLOW.md, SKILL.md, references/
2. [x] Permanent post-mortem fixes in ARENA_WORKFLOW.md + render.yml (fast format, caching, safe COMP_ID, annotations, retry, branch rules)
3. [x] Script (13 lines Fusha), beats, visuals
4. [x] Scaffold + shared components + GLB reuse
5. [x] Scene build (7 worlds, shrink rig, cameras, captions)
6. [x] Backdrops via image tool
7. [x] Placeholder audio + sync + estimated subtitles
8. [ ] Static QA sweep green
9. [ ] Push, PR, auto-merge, dispatch render, verify MP4
