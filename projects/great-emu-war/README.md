# Great Emu War — Remotion short

Editable 9:16, 1080×1920, 30 fps Remotion project. The approved Moroccan Darija copy is in `SCRIPT.md` and `script_darija.txt`.

## Local validation (no MP4 render)

```bash
npm install
npm run validate
npm run check
npx tsc --noEmit
python3 scripts/short_qa.py
```

The GitHub Actions workflow installs free Edge TTS and generates `public/narration.mp3` from `script_darija.txt` using `ar-MA-JamalNeural` at `+12%`, trims leading/trailing silence, records measured duration, updates provisional line timing via `scripts/sync_audio.py`, and synthesizes/mixes the original quiet score and ambience. It ensures the Remotion browser, renders with headless `--gl=angle`, uploads `final-short-mp4`, and commits `renders/great-emu-war.mp4` to `main` with `[skip ci]`.

No full Remotion MP4 render is run in this sandbox. Estimated phrase/line timing is not verified word alignment. The workflow's audio-dependent duration, timeline and rendered-frame review must be checked in the cloud run.

Direct published file URL after the successful workflow commit: https://github.com/robloxclipsvx-sketch/stickman-stories/blob/main/renders/great-emu-war.mp4
