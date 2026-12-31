// Bundles everything into ONE index.html that also opens offline by double-click.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const b64 = (p, t) => `data:${t};base64,` + readFileSync(p).toString('base64');
const js = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, write: false, format: 'iife', target: 'es2020',
  loader: { '.webp': 'dataurl' }, legalComments: 'none' });
const map = {
  '/*CSS*/': readFileSync('src/style.css', 'utf8')
    .replace('SORA_URL', b64('art/sora.woff2', 'font/woff2')).replace('INTER_URL', b64('art/inter.woff2', 'font/woff2')),
  'LOGO_URL': b64('art/logo.webp', 'image/webp'),
  '/*JS*/': js.outputFiles[0].text.replace(/<\/script/g, '<\\/script'),
};
let html = readFileSync('src/index.html', 'utf8');
for (const [k, v] of Object.entries(map)) html = html.split(k).join(v);
writeFileSync('index.html', html);
console.log('index.html', Math.round(html.length / 1024) + ' KB');
