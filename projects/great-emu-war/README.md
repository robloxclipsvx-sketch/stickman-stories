# Great Emu War — Remotion short

Editable 9:16, 1080×1920, 30 fps Remotion project. The approved Moroccan Darija copy is in `SCRIPT.md` and `narration.txt`.

## Local validation (no MP4 render)

```bash
npm install
npm run validate
npm run check
npx tsc --noEmit
python3 scripts/short_qa.py
```

The local sandbox cannot reach Microsoft Edge TTS. The GitHub Actions workflow generates `public/narration.mp3` using `ar-MA-JamalNeural` at `+12%`, trims leading/trailing silence, records measured duration, creates provisional line timing, and synthesizes/mixes the original quiet score and ambience. Then it renders Remotion with headless `--gl=angle` and uploads `final-short-mp4`.

No full Remotion MP4 render is run in this sandbox. Estimated phrase/line timing is not verified word alignment. The workflow's audio-dependent duration, timeline and full-frame review need to be checked in the cloud run.
