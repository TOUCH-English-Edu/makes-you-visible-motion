// Writes index.html (a small loader page) and skin.js, the 3D look that sits on top of the published deck.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const skin = (await build({ entryPoints: ['src/skin.js'], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022', charset: 'ascii',
  loader: { '.css': 'text' }, legalComments: 'none' })).outputFiles[0].text;
writeFileSync('skin.js', skin);
writeFileSync('index.html', readFileSync('src/loader.html', 'utf8').replace('SKIN_HASH', createHash('sha256').update(skin).digest('hex').slice(0, 10)));
console.log('skin.js', Math.round(skin.length / 1024) + ' KB');
