import fs from 'node:fs';
import path from 'node:path';
import {validateProject} from './validate.mjs';

const root = process.cwd();
const errors = validateProject(root);
const expectedAssets = [
  'public/bg/primordial-sea.jpg',
  'public/bg/barren-coast.jpg',
  'public/bg/ancient-forest.jpg',
  'public/models/pine.glb', 'public/models/gumtree.glb',
  'public/models/bench.glb', 'public/models/umbrella.glb',
];
for (const asset of expectedAssets) if (!fs.existsSync(path.join(root, asset))) errors.push(`Missing bundled asset: ${asset}`);
const source = fs.readFileSync(path.join(root, 'src/scenes/SharksTrees.tsx'), 'utf8');
for (const marker of ['SharksTrees', 'film-audio.mp3', 'shotCamAt', 'pine.glb', 'primordial-sea.jpg']) {
  if (!source.includes(marker)) errors.push(`Scene is missing expected hook: ${marker}`);
}
if (errors.length) {
  console.error(errors.map((e) => `ERROR: ${e}`).join('\n'));
  process.exit(1);
}
console.log('Static project check passed: imports are present, bundled asset paths resolve, and shot timing validates.');
console.log('Note: no local Remotion render was run; final audio-dependent QA runs on GitHub Actions.');
