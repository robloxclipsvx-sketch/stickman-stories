import fs from 'node:fs';
import path from 'node:path';
import {validateProject} from './validate.mjs';

const root = process.cwd();
const errors = validateProject(root);
const expectedAssets = [
  'public/bg/city-day.jpg',
  'public/bg/city-dusk.jpg',
  'public/models/lamp.glb',
];
for (const asset of expectedAssets) if (!fs.existsSync(path.join(root, asset))) errors.push(`Missing bundled asset: ${asset}`);
const source = fs.readFileSync(path.join(root, 'src/scenes/LiesShrink.tsx'), 'utf8');
for (const marker of ['LiesShrink', 'film-audio.mp3', 'shotCamAt', 'lamp.glb', 'city-day.jpg', 'CaptionsOverlay']) {
  if (!source.includes(marker)) errors.push(`Scene is missing expected hook: ${marker}`);
}
const captions = fs.readFileSync(path.join(root, 'src/components/CaptionsOverlay.tsx'), 'utf8');
for (const marker of ['#FFD700', '#FFFFFF', '22%', 'text-stroke', 'paint-order', 'Cairo', 'SUBTITLES.json', '1.08']) {
  if (!captions.includes(marker)) errors.push(`CaptionsOverlay is missing expected marker: ${marker}`);
}
const rootTsx = fs.readFileSync(path.join(root, 'src/Root.tsx'), 'utf8');
if (!/^import[\s\S]*?id="LiesShrink"/m.test(rootTsx.split('\n').slice(0, 6).join('\n')) && !rootTsx.includes('id="LiesShrink"')) {
  errors.push('Root.tsx must declare Composition id="LiesShrink"');
}
if (errors.length) {
  console.error(errors.map((e) => `ERROR: ${e}`).join('\n'));
  process.exit(1);
}
console.log('Static project check passed: imports are present, bundled asset paths resolve, captions markers exist, and shot timing validates.');
console.log('Note: no local Remotion render was run; final audio-dependent QA runs on GitHub Actions.');
