import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const manifest = JSON.parse(await readFile('dist/extension/manifest.json', 'utf8'));
if (manifest.manifest_version !== 3) throw new Error('Expected a Manifest V3 extension');
if (manifest.description.length > 132) throw new Error('The Store summary exceeds 132 characters');
await mkdir('release', { recursive: true });
const destination = resolve('release', `jsonrevive-${manifest.version}.zip`);
await rm(destination, { force: true });
execFileSync('zip', ['-q', '-r', '-X', destination, '.'], { cwd: 'dist/extension' });
execFileSync('unzip', ['-tq', destination], { stdio: 'inherit' });
const entries = execFileSync('unzip', ['-Z1', destination], { encoding: 'utf8' }).trim().split('\n');
const required = [
  'manifest.json', 'workspace.html', 'workspace.js', 'LICENSE',
  manifest.background.service_worker,
  ...manifest.content_scripts.flatMap((script) => script.js),
  ...Object.values(manifest.icons),
];
for (const file of required) {
  if (!entries.includes(file)) throw new Error(`Missing ZIP entry: ${file}`);
}
console.log(destination);
