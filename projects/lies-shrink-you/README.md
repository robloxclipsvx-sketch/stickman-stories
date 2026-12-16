# lies-shrink-you — ليو وكل كذبة

60-70 s vertical `/tt` short (720x1280 @ 24fps): every lie shrinks Leo until the truth brings his size back — but not the trophy.

## Run locally (static QA only — never render MP4 in the sandbox)

```bash
npm install
npm run validate
npm run check
npx tsc --noEmit
python3 scripts/short_qa.py
npx remotion bundle src/index.ts --out-dir /tmp/bundle
```

Optional full local regeneration (needs network for edge-tts, not available in the Arena sandbox):

```bash
python3 scripts/generate_narration.py --rate "+10%"
python3 scripts/sync_audio.py
```

## Pipeline

1. `scripts/generate_narration.py` — edge-tts `ar-SA-HamedNeural` + WordBoundary → `public/narration.mp3` + `SUBTITLES.json`, clamped to 60-70 s.
2. `scripts/sync_audio.py` — measures the take, compiles `ALIGNMENT/TIMELINE/SHOT_PLAN` at 24 fps (cuts 2.5-3.5 s), keeps exact subtitles, rebuilds `audio/*` → `public/film-audio.mp3`.
3. GitHub Actions renders with `--gl=swangle --concurrency=2 --crf=22 --jpeg-quality=85 --log=error` and publishes `renders/lies-shrink-you.mp4`.

## Backdrop regeneration prompts (Arena image tool)

- `bg/city-day.jpg`: "Toon-style hand-painted wide panorama of a sunny city neighbourhood seen from an apartment window: rounded chunky buildings in cream, terracotta and teal, thin near-black ink outlines, warm midday light with soft blue-violet shadows, distant trees, pale blue sky with fluffy clouds, horizon at 35% from bottom, only far-away scenery, nothing in the foreground, no people, no text, 21:9"
- `bg/city-dusk.jpg`: same view at dusk — peach-orange sky, violet-blue shadows, warm lit windows, horizon at 35%, no foreground, no people, no text, 21:9

## Layout

- `src/scenes/LiesShrink.tsx` — 7 worlds, shrink timeline, cameras, cast
- `src/components/CaptionsOverlay.tsx` — yellow word-by-word captions (no box)
- `src/shared/` — reused house components (Person, Shell, Toon3D, cam, Critters, GLB, Backdrop, Toys)
- `script_arabic.txt` — Fusha narration (13 phrase lines)
- `scripts/`, `audio/` — timing + score tooling
