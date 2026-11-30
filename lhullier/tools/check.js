// Vérification automatique du site (Playwright). Usage :
//   python3 -m http.server 8765 -d site &   puis   node tools/check.js [dossier_captures]
const { chromium, devices } = require('playwright');
const assert = require('assert');
const path = require('path');

const URL = 'http://localhost:8765/';
const OUT = process.argv[2] || '.';
const PHOTO = path.join(__dirname, '..', 'site', 'assets', 'img', 'real-5.webp');

async function revealAll(page) {
  await page.evaluate(() => document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in')));
}

(async () => {
  const browser = await chromium.launch();
  const errors = [];

  // --- Ordinateur ---
  const desk = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  desk.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  desk.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await desk.goto(URL, { waitUntil: 'networkidle' });
  await desk.screenshot({ path: path.join(OUT, 'desktop-hero.png') });
  const visibleText = await desk.evaluate(() => document.body.innerText + [...document.images].map((i) => i.alt).join(' '));
  assert.ok(!/confirmer|compl[ée]ter|renseigner|illustration|maquette/i.test(visibleText), 'aucune mention provisoire visible');

  // filtres
  await desk.click('[data-filter="renovation"]');
  assert.strictEqual(await desk.locator('.project:visible').count(), 2, 'filtre Rénovation');
  await desk.click('[data-filter="all"]');
  assert.strictEqual(await desk.locator('.project:visible').count(), 7, 'filtre Tout');
  assert.ok(await desk.isHidden('[data-prev]') && await desk.isHidden('[data-submit]'), 'étape 1 : seul Continuer est visible');

  // agrandissement
  await desk.locator('.project__btn').first().click();
  assert.ok(await desk.locator('[data-lightbox][open]').isVisible(), 'lightbox ouverte');
  await desk.keyboard.press('Escape');

  // comparateur : glisser à la souris
  const ba = desk.locator('[data-compare]');
  await ba.scrollIntoViewIfNeeded();
  const box = await ba.boundingBox();
  await desk.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await desk.mouse.down();
  await desk.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2, { steps: 5 });
  await desk.mouse.up();
  const pos = await ba.evaluate((el) => parseFloat(el.style.getPropertyValue('--pos')));
  assert.ok(Math.abs(pos - 20) < 2, 'curseur à 20 % (obtenu ' + pos + ')');
  // clavier
  await desk.focus('[data-ba-range]');
  await desk.keyboard.press('ArrowRight');
  assert.strictEqual(await desk.inputValue('[data-ba-range]'), '21', 'curseur au clavier');
  // onglets
  await desk.click('[data-ba="extension"]');
  await desk.waitForFunction(() => document.querySelector('[data-ba-before]').src.includes('extension'));

  // formulaire
  await desk.click('.service [data-type="Rénovation"]');
  assert.ok(await desk.isChecked('input[name="type"][value="Rénovation"]'), 'présélection depuis la prestation');
  await desk.uncheck('input[name="type"][value="Rénovation"]').catch(() => {});
  await desk.evaluate(() => document.querySelectorAll('input[name="type"]').forEach((r) => { r.checked = false; }));
  await desk.click('[data-next]');
  assert.ok((await desk.textContent('#err-type')).length > 0, 'erreur étape 1');
  await desk.click('.choice:has(input[value="Extension"])');
  await desk.click('[data-next]');
  await desk.click('[data-next]');
  assert.ok((await desk.textContent('#err-commune')).length > 0, 'erreur commune');
  await desk.fill('#commune', 'Deauville');
  await desk.selectOption('#surface', { index: 3 });
  await desk.selectOption('#delai', { index: 2 });
  await desk.click('[data-next]');
  await desk.fill('#description', 'Trop court');
  await desk.click('[data-next]');
  assert.ok((await desk.textContent('#err-description')).length > 0, 'erreur description');
  await desk.fill('#description', "Extension d'environ 25 m² côté jardin, avec baie vitrée.");
  await desk.setInputFiles('[data-photo-picker]', PHOTO);
  await desk.waitForSelector('[data-thumbs] li');
  await desk.click('[data-next]');
  await desk.fill('#nom', 'Jean Test');
  await desk.fill('#telephone', '06 12 34 56 78');
  await desk.fill('#email', 'pas-un-email');
  await desk.click('[data-submit]');
  assert.ok((await desk.textContent('#err-email')).length > 0, 'erreur e-mail');
  assert.ok((await desk.textContent('#err-consentement')).length > 0, 'erreur consentement');
  await desk.fill('#email', 'jean@exemple.fr');
  await desk.check('input[name="consentement"]');
  await revealAll(desk);
  await desk.locator('#devis').screenshot({ path: path.join(OUT, 'desktop-devis-etape4.png') });
  await desk.click('[data-submit]');
  await desk.waitForSelector('.success');
  assert.ok(await desk.isVisible('.success'), 'confirmation affichée');
  await desk.locator('#devis').screenshot({ path: path.join(OUT, 'desktop-devis-merci.png') });
  await desk.click('.success button');
  assert.ok(await desk.isVisible('[data-step="1"]'), 'nouvelle demande');

  await desk.evaluate(() => window.scrollTo(0, 0));
  await revealAll(desk);
  await desk.screenshot({ path: path.join(OUT, 'desktop-full.png'), fullPage: true });

  // --- iPhone 13 ---
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  const mob = await ctx.newPage();
  mob.on('pageerror', (e) => errors.push('mobile pageerror: ' + e.message));
  await mob.goto(URL, { waitUntil: 'networkidle' });
  await mob.screenshot({ path: path.join(OUT, 'mobile-hero.png') });
  const overflow = await mob.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const formOverflow = await mob.evaluate(() => document.querySelector('.quote__form').getBoundingClientRect().width - document.querySelector('.quote').getBoundingClientRect().width);
  assert.ok(formOverflow <= 0.5, 'formulaire contenu dans son cadre (' + formOverflow + ' px)');
  assert.ok(overflow <= 0, 'pas de défilement horizontal (' + overflow + ' px)');
  await mob.tap('[data-burger]');
  await mob.waitForTimeout(400);
  assert.ok(await mob.isVisible('.nav__list a[href="#contact"]'), 'menu mobile ouvert');
  await mob.screenshot({ path: path.join(OUT, 'mobile-menu.png') });
  await mob.tap('.nav__list a[href="#realisations"]');
  await mob.waitForTimeout(800);
  assert.strictEqual(await mob.getAttribute('[data-burger]', 'aria-expanded'), 'false', 'menu refermé');
  assert.ok(await mob.isVisible('[data-mobile-bar].is-visible'), 'barre d\'appel visible');
  await revealAll(mob);
  await mob.screenshot({ path: path.join(OUT, 'mobile-full.png'), fullPage: true });

  // --- iPhone SE (petit écran) ---
  const se = await (await browser.newContext({ ...devices['iPhone SE'] })).newPage();
  await se.goto(URL, { waitUntil: 'networkidle' });
  const overflowSE = await se.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(overflowSE <= 0, 'iPhone SE : pas de défilement horizontal (' + overflowSE + ' px)');
  await se.screenshot({ path: path.join(OUT, 'iphone-se-hero.png') });

  await browser.close();
  assert.deepStrictEqual(errors, [], 'erreurs JavaScript : ' + errors.join(' | '));
  console.log('OK : toutes les vérifications sont passées');
})().catch((e) => { console.error('ÉCHEC :', e.message); process.exit(1); });
