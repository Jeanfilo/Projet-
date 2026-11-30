// Test du site ÉCUME dans un vrai navigateur. Usage :
//   python3 -m http.server 8766 -d site &   puis   node tools/check.js [dossier_captures]
const { chromium, devices } = require('playwright');
const assert = require('assert');
const path = require('path');

const fs = require('fs');
const URL = 'http://localhost:8766/';
// Three.js vient du CDN jsDelivr ; pendant les tests on sert la même version depuis node_modules (npm install)
const THREE_DIR = path.join(__dirname, '..', 'node_modules', 'three');
const withLocalThree = async (ctx) => {
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', (route) => {
    const file = path.join(THREE_DIR, route.request().url().split('three@0.160.0/')[1]);
    route.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(file) });
  });
  return ctx;
};
const OUT = process.argv[2] || '.';
const reveal = (p) => p.evaluate(() => document.querySelectorAll('.reveal').forEach((e) => { e.style.transition = 'none'; e.classList.add('is-in'); }));

(async () => {
  const browser = await chromium.launch();
  const errors = [];

  // --- Ordinateur ---
  const desk = await (await withLocalThree(await browser.newContext({ viewport: { width: 1440, height: 900 } }))).newPage();
  desk.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  desk.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errors.push('console: ' + m.text()); });
  await desk.goto(URL, { waitUntil: 'networkidle' });
  await desk.waitForSelector('[data-scene][data-ready="true"]', { timeout: 15000 });
  await desk.waitForTimeout(1800); // fin de l'animation d'entrée
  const stagePng = await desk.locator('[data-scene]').screenshot();
  assert.ok(stagePng.length > 30000, 'le fauteuil 3D est dessiné (' + stagePng.length + ' octets)');
  assert.ok(await desk.evaluate(() => document.documentElement.classList.contains('has-cursor')), 'curseur personnalisé actif');
  await desk.screenshot({ path: path.join(OUT, 'ecume-desktop-hero.png') });

  // configurateur
  await desk.click('[data-name="Velours terracotta"]');
  await desk.click('[data-wood="#1f1f1f"]');
  assert.strictEqual(await desk.textContent('[data-fabric-name]'), 'Velours terracotta · pieds noir', 'nom du tissu mis à jour');
  await desk.waitForTimeout(900);
  await desk.locator('[data-scene]').screenshot({ path: path.join(OUT, 'ecume-terracotta.png') });

  // glisser pour tourner
  const st = await desk.locator('[data-scene]').boundingBox();
  await desk.mouse.move(st.x + st.width * 0.7, st.y + st.height / 2);
  await desk.mouse.down();
  await desk.mouse.move(st.x + st.width * 0.2, st.y + st.height / 2, { steps: 8 });
  await desk.mouse.up();

  // sélection (cœurs) mémorisée
  await desk.click('[data-wish="soleil"]');
  await desk.click('[data-wish="phare"]');
  assert.strictEqual(await desk.textContent('[data-wish-count]'), '2', 'compteur de sélection');
  await desk.reload({ waitUntil: 'networkidle' });
  assert.strictEqual(await desk.textContent('[data-wish-count]'), '2', 'sélection mémorisée après rechargement');
  assert.ok((await desk.textContent('[data-form-wish]')).includes('Fauteuil Soleil'), 'sélection rappelée dans le formulaire');

  // galerie : glisser à la souris
  const g = desk.locator('[data-drag-scroll]');
  await g.scrollIntoViewIfNeeded();
  const gb = await g.boundingBox();
  const before = await g.evaluate((el) => el.scrollLeft);
  await desk.mouse.move(gb.x + gb.width * 0.8, gb.y + gb.height / 2);
  await desk.mouse.down();
  await desk.mouse.move(gb.x + gb.width * 0.3, gb.y + gb.height / 2, { steps: 10 });
  await desk.mouse.up();
  await desk.waitForTimeout(600);
  assert.ok((await g.evaluate((el) => el.scrollLeft)) > before + 200, 'la galerie défile au glisser');

  // formulaire
  await desk.click('[data-form] button[type="submit"]');
  assert.ok(await desk.isVisible('.form-msg.is-error'), 'erreur si champs vides');
  await desk.fill('#f-nom', 'Camille Test');
  await desk.fill('#f-email', 'camille@exemple.fr');
  await desk.fill('#f-date', new Date(Date.now() + 864e5 * 3).toISOString().slice(0, 10));
  await desk.click('[data-form] button[type="submit"]');
  assert.ok((await desk.textContent('[data-form-msg]')).startsWith('Merci Camille'), 'confirmation du rendez-vous');

  await desk.evaluate(() => window.scrollTo(0, 0));
  await reveal(desk);
  await desk.screenshot({ path: path.join(OUT, 'ecume-desktop-full.png'), fullPage: true });

  // --- iPhone 13 ---
  const mob = await (await withLocalThree(await browser.newContext({ ...devices['iPhone 13'] }))).newPage();
  mob.on('pageerror', (e) => errors.push('mobile: ' + e.message));
  await mob.goto(URL, { waitUntil: 'networkidle' });
  await mob.waitForSelector('[data-scene][data-ready="true"]', { timeout: 15000 });
  await mob.waitForTimeout(1800);
  assert.ok(!(await mob.evaluate(() => document.documentElement.classList.contains('has-cursor'))), 'pas de curseur personnalisé au doigt');
  const overflow = await mob.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(overflow <= 0, 'pas de défilement horizontal (' + overflow + ' px)');
  await mob.screenshot({ path: path.join(OUT, 'ecume-mobile-hero.png') });
  await mob.tap('[data-burger]');
  await mob.waitForTimeout(700);
  assert.ok(await mob.isVisible('.nav__list a[href="#showroom"]'), 'menu mobile ouvert');
  await mob.screenshot({ path: path.join(OUT, 'ecume-mobile-menu.png') });
  await mob.tap('.nav__list a[href="#selection"]');
  assert.strictEqual(await mob.getAttribute('[data-burger]', 'aria-expanded'), 'false', 'menu refermé');
  await mob.tap('[data-wish="planches"]');
  assert.strictEqual(await mob.textContent('[data-wish-count]'), '1', 'cœur au toucher');
  await reveal(mob);
  await mob.screenshot({ path: path.join(OUT, 'ecume-mobile-full.png'), fullPage: true });

  // --- Ouverture en double-clic (file://) ---
  const loc = await (await withLocalThree(await browser.newContext())).newPage();
  loc.on('pageerror', (e) => errors.push('file:// ' + e.message));
  await loc.goto('file://' + path.join(__dirname, '..', 'site', 'index.html'));
  await loc.waitForSelector('[data-scene][data-ready="true"]', { timeout: 15000 });

  await browser.close();
  assert.deepStrictEqual(errors, [], 'erreurs JavaScript : ' + errors.join(' | '));
  console.log('OK : toutes les vérifications sont passées');
})().catch((e) => { console.error('ÉCHEC :', e.message); process.exit(1); });
