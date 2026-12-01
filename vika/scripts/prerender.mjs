// Insère le HTML de l'accueil (rendu React côté serveur) dans dist/index.html, pour le référencement.
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const out = process.argv[2] || 'dist';
const file = resolve(out, 'index.html');
const { render } = await import(pathToFileURL(resolve('dist-ssr/entry-server.js')).href);
const html = readFileSync(file, 'utf8');
if (!html.includes('<!--app-->')) throw new Error('marqueur <!--app--> introuvable');
writeFileSync(file, html.replace('<!--app-->', render()));
rmSync('dist-ssr', { recursive: true, force: true });
console.log(`pré-rendu inséré dans ${out}/index.html`);
