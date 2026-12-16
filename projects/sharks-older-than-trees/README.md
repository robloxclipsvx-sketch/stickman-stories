# sharks-older-than-trees

`/tt` vertical Darija short (1080x1920, 30 fps): **sharks are older than trees** — a fact-checked
paradox hook → `شوف سيدي` explanation → ironic "shark is the landlord" payoff, in clean Moroccan Darija.

- Script: [`script_darija.txt`](script_darija.txt) · contract: [`SCRIPT.md`](SCRIPT.md), [`STYLE.md`](STYLE.md), [`CAST_SHEET.md`](CAST_SHEET.md)
- Timing authority: `TIMELINE.json` (rebuilt by [`scripts/sync_audio.py`](scripts/sync_audio.py) from the CI narration)
- Audio: `edge-tts` voice + deterministic `audio/` bed mixed to `public/film-audio.mp3`
- Render: `.github/workflows/render.yml` on push to `main` (project default set here), auto-merged from `arena/*`

## Local QA (no MP4 render in sandbox)

```bash
npm install
npm run validate && npm run check
npx tsc --noEmit
python3 scripts/short_qa.py
npx remotion bundle src/index.ts --out-dir /tmp/bundle
rm -rf node_modules /tmp/bundle   # never commit node_modules
```
