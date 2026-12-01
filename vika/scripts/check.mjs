// Test complet de Chez Vika dans un vrai navigateur (3D comprise).
// Usage : npm run build && npm run build:single && (python3 -m http.server 8768 -d dist &) && npm run check -- [dossier_captures]
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
const { chromium, devices } = createRequire(import.meta.url)('playwright'); // Playwright préinstallé sur la machine

const URL = 'http://localhost:8768/';
const OUT = process.argv[2] || '.';
const errors = [];
const watch = (p, tag) => {
  p.on('pageerror', (e) => errors.push(`${tag} : ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|google\.com\/maps|ERR_|Failed to load resource/.test(m.text())) errors.push(`${tag} console : ${m.text()}`); });
};
// la toile 3D affiche bien la poupée : la zone de la poupée est riche en détails, un coin vide ne l'est pas
const drawn = async (p) => {
  await p.evaluate(() => { document.querySelector('.grain').style.display = 'none'; }); // le grain du fond fausserait la mesure
  const box = await p.locator('.story__canvas').boundingBox();
  const zone = (x, y) => p.screenshot({ clip: { x, y, width: 160, height: 160 } }).then((b) => b.length);
  let best = 0;
  for (const fx of [0.5, 0.62]) best = Math.max(best, await zone(box.x + box.width * fx - 80, box.y + box.height * 0.5 - 80));
  const ratio = best / (await zone(box.x + 4, box.y + box.height - 170));
  await p.evaluate(() => { document.querySelector('.grain').style.display = ''; });
  return ratio;
};
const panelOpacity = (p, j) => p.evaluate((i) => +getComputedStyle(document.querySelectorAll('[data-panel]')[i]).opacity, j);
// la machine de test calcule la 3D sans carte graphique (lent) : on attend que le texte attendu soit affiché
const waitPanel = (p, j, msg) => p.waitForFunction((i) => +getComputedStyle(document.querySelectorAll('[data-panel]')[i]).opacity > 0.9, j, { timeout: 15000 })
  .catch(() => assert.fail(msg));
const scrollStory = (p, frac) => p.evaluate((f) => { const s = document.querySelector('.story'); scrollTo(0, s.offsetTop + (s.offsetHeight - innerHeight) * f); }, frac);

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
await desk.waitForTimeout(2000);
assert.ok(await desk.evaluate(() => document.documentElement.matches('.motion.webgl')), '3D active');
assert.ok((await drawn(desk)) > 3, 'la poupée 3D est dessinée');
await desk.screenshot({ path: join(OUT, 'vika-desktop-hero.png') });
assert.ok((await panelOpacity(desk, 0)) > 0.95, 'texte d’accueil visible');

// défilement : la 1re poupée s'ouvre et « Épicerie salée » apparaît
await scrollStory(desk, (0.45 + 1) / 6.05);
await waitPanel(desk, 1, 'spécialité 1 visible');
assert.ok((await panelOpacity(desk, 0)) < 0.05, 'accueil masqué');
await desk.screenshot({ path: join(OUT, 'vika-desktop-poupee-1.png') });
// navigation par poupée
await desk.click('.story__nav button:has-text("Fromages")');
await waitPanel(desk, 3, 'navigation vers Fromages');
assert.ok(await desk.locator('.story__nav button.is-active:has-text("Fromages")').count() === 1, 'pastille active');

// matriochkas 2D
await desk.locator('#esprit').scrollIntoViewIfNeeded();
await desk.locator('.doll').first().click();
assert.ok(await desk.locator('.doll.is-wobbling').count() === 1, 'la matriochka se balance');

// expérience : la photo s'ouvre en plein écran
const xpP = async () => +(await desk.evaluate(() => getComputedStyle(document.querySelector('.xp__pin')).getPropertyValue('--p')));
await desk.evaluate(() => { const x = document.querySelector('.xp__pin'); scrollTo(0, x.getBoundingClientRect().top + scrollY + (x.offsetHeight - innerHeight) * 0.9); });
await desk.waitForTimeout(800);
assert.ok((await xpP()) > 0.8, 'expérience : progression du défilement');
await desk.screenshot({ path: join(OUT, 'vika-desktop-terrasse.png') });

// galerie horizontale
await desk.evaluate(() => { const g = document.querySelector('.gal__pin'); scrollTo(0, g.getBoundingClientRect().top + scrollY + (g.offsetHeight - innerHeight) * 0.6); });
await desk.waitForTimeout(1500);
const tx = await desk.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.gal__track')).transform).m41);
assert.ok(tx < -300, `la galerie glisse à l’horizontale (${tx})`);
await desk.screenshot({ path: join(OUT, 'vika-desktop-galerie.png') });
await desk.locator('.gal__item button').nth(3).click();
assert.ok(await desk.isVisible('dialog[open]'), 'visionneuse ouverte');
await desk.keyboard.press('ArrowRight');
assert.ok((await desk.textContent('dialog[open]')).includes('5 / 8'), 'photo suivante');
await desk.keyboard.press('Escape');

// infos : statut, jour courant, carte à la demande
assert.ok(await desk.isVisible('#infos [role="status"]'), 'statut ouvert / fermé');
assert.equal(await desk.locator('#infos tbody tr:has-text("Aujourd’hui")').count(), 1, 'jour courant');
assert.equal(await desk.locator('iframe[data-map]').count(), 0, 'pas de carte avant accord');
await desk.click('text=Afficher la carte');
assert.equal(await desk.locator('iframe[data-map]').count(), 1, 'carte après clic');

// formulaire
await desk.click('#contact button[type="submit"]');
assert.ok(await desk.isVisible('#err-nom') && await desk.isVisible('#err-contact') && await desk.isVisible('#err-rgpd'), 'erreurs affichées');
await desk.fill('#nom', 'Anna Test');
await desk.fill('#telephone', '06 12 34 56 78');
await desk.fill('#message', 'Bonjour, avez-vous des sprats ?');
await desk.check('input[name="rgpd"]');
await desk.click('#contact button[type="submit"]');
assert.ok(await desk.isVisible('text=Merci, votre message est bien envoyé.'), 'confirmation');

// pages légales
await desk.evaluate(() => { location.hash = '#/mentions-legales'; });
await desk.waitForSelector('main h1:has-text("Mentions légales")');
await desk.click('text=Gestion des cookies');
await desk.waitForSelector('main h1:has-text("Gestion des cookies")', { timeout: 3000 });
await desk.click('text=← Retour à l’accueil');
await desk.waitForSelector('#hero-title');

// --- iPhone 13 ---
const mob = await (await browser.newContext({ ...devices['iPhone 13'] })).newPage();
watch(mob, 'mobile');
await mob.goto(URL, { waitUntil: 'networkidle' });
await mob.waitForTimeout(2000);
await mob.screenshot({ path: join(OUT, 'vika-mobile-hero.png') });
assert.ok((await mob.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, 'pas de défilement horizontal');
await scrollStory(mob, (0.45 + 2) / 6.05);
await waitPanel(mob, 2, 'mobile : spécialité 2 visible');
await mob.screenshot({ path: join(OUT, 'vika-mobile-poupee-2.png') });
await mob.tap('button[aria-controls="menu-mobile"]');
await mob.waitForTimeout(400);
await mob.tap('#menu-mobile a[href="#infos"]');
await mob.waitForTimeout(900);
assert.equal(await mob.getAttribute('button[aria-controls="menu-mobile"]', 'aria-expanded'), 'false', 'menu refermé');
assert.equal(await mob.getAttribute('.fixed.inset-x-3 a[href^="tel:"]', 'href'), 'tel:+33628502028', 'bouton d’appel');

// --- Sans animations (accessibilité) : mise en page classique, tout le contenu visible ---
const calm = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage();
watch(calm, 'animations réduites');
await calm.goto(URL, { waitUntil: 'networkidle' });
assert.ok(!(await calm.evaluate(() => document.documentElement.classList.contains('motion'))), 'pas d’animations');
assert.ok(await calm.isVisible('text=Thés, cafés et boissons'), 'spécialités visibles sans 3D');

// --- Fichier unique ouvert en double-clic (3D incluse, sans internet) ---
const one = await browser.newPage();
watch(one, 'fichier unique');
await one.goto('file://' + resolve('dist-single/index.html'));
await one.waitForSelector('#hero-title');
await one.waitForTimeout(2000);
assert.ok((await drawn(one)) > 3, 'fichier unique : 3D dessinée');
assert.equal(await one.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth).length), 0, 'images du fichier unique');

await browser.close();
assert.deepEqual(errors, [], 'erreurs : ' + errors.join(' | '));
console.log('OK : toutes les vérifications sont passées');
