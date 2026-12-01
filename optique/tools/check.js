// Test du site L'Optique des Planches dans un vrai navigateur. Usage :
//   npm install && python3 -m http.server 8767 -d site &   puis   node tools/check.js [dossier_captures]
const { chromium, devices } = require('playwright');
const assert = require('assert');
const path = require('path');
const fs = require('fs');

const URL = 'http://localhost:8767/';
const OUT = process.argv[2] || '.';
// Three.js vient du CDN jsDelivr ; pendant les tests on sert la même version depuis node_modules
const THREE_DIR = path.join(__dirname, '..', 'node_modules', 'three');
const withLocalThree = async (ctx) => {
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', (route) => {
    const file = path.join(THREE_DIR, route.request().url().split('three@0.160.0/')[1]);
    route.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(file) });
  });
  return ctx;
};
const count = async (p) => +(await p.textContent('[data-count]')).split(' ')[0];
// le compteur change après la transition animée : on attend qu'il atteigne la valeur voulue
const expectCount = async (p, n, msg) => {
  try { await p.waitForFunction((v) => document.querySelector('[data-count]').textContent.startsWith(v + ' '), n, { timeout: 3000 }); }
  catch { assert.strictEqual(await count(p), n, msg); }
};

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const watch = (p, tag) => {
    p.on('pageerror', (e) => errors.push(tag + ' : ' + e.message));
    p.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errors.push(tag + ' console : ' + m.text()); });
  };

  // --- Ordinateur ---
  const desk = await (await withLocalThree(await browser.newContext({ viewport: { width: 1440, height: 900 } }))).newPage();
  watch(desk, 'ordinateur');
  await desk.goto(URL, { waitUntil: 'networkidle' });
  await desk.waitForSelector('[data-scene][data-ready="true"]', { timeout: 15000 });
  await desk.mouse.move(1000, 400);
  await desk.waitForTimeout(1200);
  await desk.screenshot({ path: path.join(OUT, 'odp-desktop-hero.png') });
  await desk.click('[data-lens="solaire"]');
  await desk.click('[data-frame="#2f6a80"]');
  await desk.waitForTimeout(700);
  await desk.locator('[data-scene]').screenshot({ path: path.join(OUT, 'odp-solaire.png') });

  // catalogue et filtres
  await expectCount(desk, 24, '24 montures au départ');
  await desk.click('[data-genre="femme"]');
  await expectCount(desk, 13, 'Femme + mixte');
  await desk.click('[data-type="solaire"]');
  await expectCount(desk, 4, 'Femme solaires');
  await desk.click('[data-reset-inline]');
  await desk.click('[data-brand="Lafont"]');
  await expectCount(desk, 2, 'marque Lafont');
  await desk.click('[data-reset-inline]');
  await desk.fill('[data-search]', 'ray');
  await desk.waitForTimeout(300);
  await expectCount(desk, 3, 'recherche « ray »');
  await desk.click('[data-reset-inline]');
  await desk.click('[data-shape="round"]');
  await expectCount(desk, 4, 'forme ronde');
  await desk.click('[data-reset-inline]');
  await desk.selectOption('[data-sort]', 'asc');
  await desk.waitForTimeout(400);
  assert.ok((await desk.textContent('.card__price')).startsWith('79'), 'tri prix croissant');
  await desk.selectOption('[data-sort]', 'reco');

  // univers → catalogue filtré
  await desk.click('[data-go-genre="enfant"]');
  await desk.waitForTimeout(400);
  await expectCount(desk, 3, 'tuile Enfant');
  await desk.click('[data-reset-inline]');
  await desk.waitForTimeout(400);

  // coloris d'une carte, essayage, fiche rapide
  const first = desk.locator('.card').first();
  await first.locator('.sw').nth(1).click();
  assert.ok((await first.locator('.card__media svg').getAttribute('aria-label')).includes('Rouge cerise'), 'coloris changé');
  await first.locator('[data-trial]').click();
  await desk.locator('.card').nth(1).locator('[data-trial]').click();
  assert.strictEqual(await desk.textContent('[data-trial-count]'), '2', 'compteur essayage');
  assert.ok(await desk.isVisible('[data-trialbar]'), 'barre d\'essayage visible');
  await desk.locator('.card').nth(2).locator('[data-open]').click();
  assert.ok(await desk.isVisible('[data-qv][open]'), 'fiche rapide ouverte');
  await desk.locator('[data-qci]').nth(1).click();
  await desk.click('[data-qv-trial]');
  assert.strictEqual(await desk.textContent('[data-trial-count]'), '3', 'ajout depuis la fiche');
  await desk.locator('.card').nth(2).locator('[data-open]').screenshot({ path: path.join(OUT, 'odp-card.png') }).catch(() => {});
  await desk.screenshot({ path: path.join(OUT, 'odp-qv.png') });
  await desk.keyboard.press('Escape');
  await desk.reload({ waitUntil: 'networkidle' });
  assert.strictEqual(await desk.textContent('[data-trial-count]'), '3', 'essayage mémorisé');
  assert.strictEqual(await desk.locator('[data-trial-list] li').count(), 3, 'liste dans le rendez-vous');

  // formulaire
  await desk.click('[data-form] button[type="submit"]');
  assert.ok(await desk.isVisible('.form-msg.is-error'), 'erreur si vide');
  await desk.fill('#f-nom', 'Claire Test');
  await desk.fill('#f-tel', '06 12 34 56 78');
  await desk.fill('#f-date', new Date(Date.now() + 864e5 * 2).toISOString().slice(0, 10));
  await desk.click('[data-form] button[type="submit"]');
  assert.ok((await desk.textContent('[data-form-msg]')).includes('3 montures'), 'confirmation avec les montures');
  await desk.evaluate(() => document.querySelectorAll('.reveal').forEach((e) => { e.style.transition = 'none'; e.classList.add('is-in'); }));
  await desk.evaluate(() => scrollTo(0, 0));
  await desk.screenshot({ path: path.join(OUT, 'odp-desktop-full.png'), fullPage: true });

  // --- iPhone 13 ---
  const mob = await (await withLocalThree(await browser.newContext({ ...devices['iPhone 13'] }))).newPage();
  watch(mob, 'mobile');
  await mob.goto(URL, { waitUntil: 'networkidle' });
  await mob.waitForSelector('[data-scene][data-ready="true"]', { timeout: 15000 });
  await mob.waitForTimeout(900);
  const overflow = await mob.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(overflow <= 0, 'pas de défilement horizontal (' + overflow + ' px)');
  await mob.screenshot({ path: path.join(OUT, 'odp-mobile-hero.png') });
  await mob.locator('#catalogue').scrollIntoViewIfNeeded();
  await mob.tap('[data-filters-open]');
  await mob.waitForTimeout(600);
  assert.ok(await mob.isVisible('[data-filters].is-open [data-shape="cateye"]'), 'panneau de filtres ouvert');
  await mob.tap('[data-shape="cateye"]');
  await mob.screenshot({ path: path.join(OUT, 'odp-mobile-filtres.png') });
  await mob.tap('[data-see]');
  await mob.waitForTimeout(600);
  await expectCount(mob, 3, 'forme papillon');
  assert.ok(!(await mob.isVisible('[data-filters].is-open')), 'panneau refermé');
  await mob.screenshot({ path: path.join(OUT, 'odp-mobile-catalogue.png') });
  await mob.tap('[data-burger]');
  await mob.waitForTimeout(500);
  assert.ok(await mob.isVisible('.nav__list a[href="#boutique"]'), 'menu ouvert');
  await mob.tap('.nav__list a[href="#boutique"]');
  assert.strictEqual(await mob.getAttribute('[data-burger]', 'aria-expanded'), 'false', 'menu refermé');

  // --- Double-clic (file://) ---
  const loc = await (await withLocalThree(await browser.newContext())).newPage();
  watch(loc, 'file://');
  await loc.goto('file://' + path.join(__dirname, '..', 'site', 'index.html'));
  await loc.waitForSelector('[data-scene][data-ready="true"]', { timeout: 15000 });

  await browser.close();
  assert.deepStrictEqual(errors, [], 'erreurs JavaScript : ' + errors.join(' | '));
  console.log('OK : toutes les vérifications sont passées');
})().catch((e) => { console.error('ÉCHEC :', e.message); process.exit(1); });
