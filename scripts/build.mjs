import { cp, mkdir, rm } from 'node:fs/promises';
import { build } from 'esbuild';

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('extension', 'dist/extension', { recursive: true });
await cp('LICENSE', 'dist/extension/LICENSE');
await build({
  entryPoints: ['src/background.ts', 'src/content.ts', 'src/workspace.ts'],
  outdir: 'dist/extension',
  bundle: true,
  minify: true,
  format: 'iife',
  legalComments: 'inline',
  target: 'chrome114',
  loader: { '.css': 'text' },
});
await cp('site', 'dist/site', { recursive: true });
await build({
  entryPoints: ['src/web-tool.ts'],
  outfile: 'dist/site/tool.js',
  bundle: true,
  minify: true,
  target: 'es2022',
});
