import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

export function validateProject(root = process.cwd()) {
  const errors = [];
  const read = (name) => JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
  const scene = read('SCENE.json');
  const timeline = read('TIMELINE.json');
  const alignment = read('ALIGNMENT.json');
  const plan = read('SHOT_PLAN.json');
  const subs = read('SUBTITLES.json');
  const need = (condition, message) => { if (!condition) errors.push(message); };
  need(scene.width === 720 && scene.height === 1280, 'Expected vertical 720x1280 scene (post-mortem fast format).');
  need(scene.mode === 'tt', 'Scene mode must be recorded as tt for this /tt short.');
  need(scene.fps === 24 && timeline.fps === 24 && alignment.fps === 24, 'FPS must be 24 across scene/alignment/timeline.');
  need(Number.isInteger(timeline.durationInFrames) && timeline.durationInFrames > 0, 'Timeline duration must be positive integer frames.');
  need(alignment.verified === false && /estimated/i.test(alignment.method), 'Estimated line timing must remain explicitly unverified.');
  need(Array.isArray(alignment.phrases) && alignment.phrases.length === 13, 'Alignment needs all 13 line-level phrases.');
  const duration = Number(alignment.duration);
  need(Number.isFinite(duration) && duration > 0, 'Alignment duration must be a positive measured/estimated duration.');
  need(Math.abs(timeline.durationInFrames - Math.ceil(duration * 24)) <= 1, 'Timeline frame count must match audio duration at 24 fps.');
  need(['edge-tts', 'estimated'].includes(subs.source), 'SUBTITLES.json must declare source edge-tts or estimated.');
  need(Array.isArray(subs.words) && subs.words.length >= 80, 'SUBTITLES.json needs word-level timings (>= 80 words).');
  let wEnd = 0;
  for (const [i, word] of (subs.words ?? []).entries()) {
    need(Number.isFinite(word.s) && Number.isFinite(word.e) && word.s >= wEnd - 0.01 && word.e > word.s && word.e <= duration + 1.5, `Invalid/non-monotonic subtitle word at ${i}.`);
    wEnd = word.e;
  }
  let end = 0;
  for (const [i, shot] of (timeline.shots ?? []).entries()) {
    need(shot.a === end && Number.isInteger(shot.b) && shot.b > shot.a, `Timeline gap/overlap at ${shot.id ?? i}.`);
    need(typeof shot.narrationCue === 'string' && shot.narrationCue.length > 0, `Missing narration cue at ${shot.id ?? i}.`);
    need(typeof shot.visual === 'string' && shot.visual.length > 0, `Missing visual plan at ${shot.id ?? i}.`);
    end = shot.b;
  }
  need(end === timeline.durationInFrames, 'Shots must cover the full timeline with no gaps.');
  let phraseEnd = 0;
  for (const phrase of alignment.phrases ?? []) {
    need(Number.isFinite(phrase.s) && Number.isFinite(phrase.e) && phrase.s >= phraseEnd - 0.01 && phrase.e > phrase.s && phrase.e <= duration + 0.05, 'Invalid/non-monotonic alignment phrase.');
    need(['hook', 'setup', 'escalation', 'mystery', 'explanation', 'twist'].includes(phrase.beat), `Unknown beat ${phrase.beat} in line cue.`);
    phraseEnd = phrase.e;
  }
  const planShots = plan.shots ?? [];
  need(planShots.length > 0, 'SHOT_PLAN.json needs shots.');
  need(planShots.length === (timeline.shots ?? []).length, 'Shot plan and compiled timeline shot counts differ.');
  const files = [
    ...(scene.assets?.backgrounds ?? []), ...(scene.assets?.models ?? []),
    'script_arabic.txt', 'SUBTITLES.json', 'SCRIPT.md', 'STYLE.md', 'CAST_SHEET.md',
    'public/narration.mp3', 'public/film-audio.mp3',
  ];
  for (const file of files) need(fs.existsSync(path.join(root, file)), `Missing project asset/file: ${file}`);
  for (const src of ['src/Root.tsx', 'src/index.ts', 'src/scenes/LiesShrink.tsx', 'src/components/CaptionsOverlay.tsx',
    'src/shared/Person.tsx', 'src/shared/Critters.tsx', 'scripts/prepare_render.py', 'scripts/sync_audio.py',
    'scripts/generate_narration.py']) {
    need(fs.existsSync(path.join(root, src)), `Missing implementation file: ${src}`);
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const errors = validateProject();
  if (errors.length) { console.error(errors.map((e) => `ERROR: ${e}`).join('\n')); process.exit(1); }
  console.log('Project validation passed: assets, 24fps frame coverage, subtitle words and estimated line alignment are consistent.');
}
