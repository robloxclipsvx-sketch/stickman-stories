import fs from 'node:fs';
import path from 'node:path';
import {validateProject} from './validate.mjs';

const root = process.cwd();
const errors = validateProject(root);
const expectedAssets = [
  'public/bg/outback-panorama.jpg',
  'public/models/farmhouse_au.glb', 'public/models/truck.glb',
  'public/models/haybale.glb', 'public/models/gumtree.glb', 'public/models/windmill.glb',
];
for (const asset of expectedAssets) if (!fs.existsSync(path.join(root, asset))) errors.push(`Missing bundled asset: ${asset}`);
const source = fs.readFileSync(path.join(root, 'src/scenes/GreatEmuWar.tsx'), 'utf8');
for (const marker of ['GreatEmuWar', 'film-audio.mp3', 'shotCamAt', 'farmhouse_au.glb']) {
  if (!source.includes(marker)) errors.push(`Scene is missing expected hook: ${marker}`);
}
if (errors.length) {
  console.error(errors.map((e) => `ERROR: ${e}`).join('\n'));
  process.exit(1);
}
console.log('Static project check passed: imports are present, bundled asset paths resolve, and shot timing validates.');
console.log('Note: no local Remotion render was run; final audio-dependent QA runs on GitHub Actions.');
