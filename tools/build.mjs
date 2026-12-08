import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const out = join(root, 'dist', 'tg-wrapped.html');

const read = (path) => readFileSync(join(src, path), 'utf8');

const safeScript = (code) => code.replace(/<\/script/gi, '<\\/script');

let html = read('index.html');

html = html.replace(/<link rel="stylesheet" href="(?!https?:)([^"]+)">/g,
  (_, path) => `<style>\n${read(path)}</style>`);

html = html.replace(/<script src="(?!https?:)([^"]+)"><\/script>/g,
  (_, path) => `<script>\n${safeScript(read(path))}</script>`);

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
console.log(`built ${out} (${Math.round(html.length / 1024)} KB)`);
