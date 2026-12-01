// Test complet de Chez Vika dans un vrai navigateur.
// Usage : npm run build && npm run build:single && (python3 -m http.server 8768 -d dist &) && npm run check -- [dossier_captures]
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright'); // Playwright préinstallé sur la machine
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';

const URL = 'http://localhost:8768/';
const OUT = process.argv[2] || '.';
const errors = [];
const watch = (p, tag) => {
  p.on('pageerror', (e) => errors.push(`${tag} : ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|google\.com\/maps|ERR_|Failed to load resource/.test(m.text())) errors.push(`${tag} console : ${m.text()}`); });
};
const showAll = (p) => p.evaluate(() => document.querySelectorAll('.reveal').forEach((e) => { e.style.transition = 'none'; e.classList.add('is-in'); }));

// le HTML livré contient déjà le contenu (référencement)
const raw = readFileSync(resolve('dist/index.html'), 'utf8');
assert.ok(raw.includes('Un voyage gourmand') && raw.includes('Fromages et charcuteries'), 'accueil pré-rendu dans le HTML');
assert.ok(raw.includes('"GroceryStore"'), 'données structurées');
assert.ok(raw.includes('Site réalisé par KL STUDIO'), 'signature KL STUDIO');

const browser = await chromium.launch();

// --- Ordinateur ---
const desk = await browser.newPage({ viewport: { width: 1440, height: 900 } });
watch(desk, 'ordinateur');
await desk.goto(URL, { waitUntil: 'networkidle' });
await desk.waitForTimeout(1200);
await desk.screenshot({ path: join(OUT, 'vika-desktop-hero.png') });
assert.equal(await desk.locator('#specialites li').count(), 5, '5 spécialités');
assert.ok(await desk.isVisible('[role="status"]:has-text("Ouvert"), [role="status"]:has-text("Fermé")'), 'statut ouvert / fermé');
assert.equal(await desk.locator('#infos tbody tr').count(), 7, '7 jours');
assert.equal(await desk.locator('#infos tbody tr:has-text("Aujourd’hui")').count(), 1, 'jour courant mis en avant');

// matriochka
await desk.locator('#esprit').scrollIntoViewIfNeeded();
await desk.locator('.doll').first().click();
assert.ok(await desk.locator('.doll.is-wobbling').count() === 1, 'la matriochka se balance');

// galerie
await desk.locator('#galerie button').first().click();
assert.ok(await desk.isVisible('dialog[open]'), 'visionneuse ouverte');
await desk.keyboard.press('ArrowRight');
assert.ok((await desk.textContent('dialog[open]')).includes('2 / 8'), 'photo suivante');
await desk.keyboard.press('Escape');
assert.ok(!(await desk.isVisible('dialog[open]')), 'visionneuse fermée');

// carte à la demande
assert.equal(await desk.locator('iframe[data-map]').count(), 0, 'pas de carte avant accord');
await desk.click('text=Afficher la carte');
assert.equal(await desk.locator('iframe[data-map]').count(), 1, 'carte chargée après clic');

// formulaire
await desk.click('#contact button[type="submit"]');
assert.ok(await desk.isVisible('#err-nom') && await desk.isVisible('#err-contact') && await desk.isVisible('#err-rgpd'), 'erreurs affichées');
await desk.fill('#nom', 'Anna Test');
await desk.fill('#telephone', '06 12 34 56 78');
await desk.fill('#message', 'Bonjour, avez-vous des sprats ?');
await desk.check('input[name="rgpd"]');
await desk.click('#contact button[type="submit"]');
assert.ok(await desk.isVisible('text=Merci, votre message est bien envoyé.'), 'confirmation');

await desk.evaluate(() => scrollTo(0, 0));
await showAll(desk);
await desk.screenshot({ path: join(OUT, 'vika-desktop-full.png'), fullPage: true });

// pages légales
await desk.evaluate(() => { location.hash = '#/mentions-legales'; });
await desk.waitForSelector('main h1:has-text("Mentions légales")');
assert.equal((await desk.textContent('main h1')).trim(), 'Mentions légales', 'page mentions légales');
await desk.click('text=Gestion des cookies');
await desk.waitForSelector('main h1:has-text("Gestion des cookies")', { timeout: 3000 }); // page cookies
await desk.click('text=← Retour à l’accueil');
await desk.waitForSelector('#hero-title');

// --- iPhone 13 ---
const mob = await (await browser.newContext({ ...devices['iPhone 13'] })).newPage();
watch(mob, 'mobile');
await mob.goto(URL, { waitUntil: 'networkidle' });
await mob.waitForTimeout(1000);
await mob.screenshot({ path: join(OUT, 'vika-mobile-hero.png') });
assert.ok((await mob.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, 'pas de défilement horizontal');
await mob.tap('button[aria-controls="menu-mobile"]');
await mob.waitForTimeout(400);
assert.ok(await mob.isVisible('#menu-mobile a[href="#galerie"]'), 'menu ouvert');
await mob.screenshot({ path: join(OUT, 'vika-mobile-menu.png') });
await mob.tap('#menu-mobile a[href="#infos"]');
await mob.waitForTimeout(900);
assert.equal(await mob.getAttribute('button[aria-controls="menu-mobile"]', 'aria-expanded'), 'false', 'menu refermé');
assert.equal(await mob.getAttribute('.fixed.inset-x-3 a[href^="tel:"]', 'href'), 'tel:+33628502028', 'bouton d’appel');
await showAll(mob);
await mob.screenshot({ path: join(OUT, 'vika-mobile-full.png'), fullPage: true });

// --- Fichier unique ouvert en double-clic ---
const one = await browser.newPage();
watch(one, 'fichier unique');
await one.goto('file://' + resolve('dist-single/index.html'));
await one.waitForSelector('#hero-title');
const broken = await one.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth).length);
assert.equal(broken, 0, 'images du fichier unique');

await browser.close();
assert.deepEqual(errors, [], 'erreurs : ' + errors.join(' | '));
console.log('OK : toutes les vérifications sont passées');
