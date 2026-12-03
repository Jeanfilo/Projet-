// Rendu image par image avec Playwright.
//   node render.js 1 stills 0,5.2,20        -> images de contrôle (out/stills)
//   node render.js 1 video [debut] [fin]     -> segment MP4 sans son (out/seg-1-debut.mp4)
//   node render.js 1 sfx                     -> liste des bruitages (timing-1-sfx.json)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const [, , vid, mode, a, b] = process.argv;
const FPS = 30;
const dir = __dirname;
const out = path.join(dir, '..', 'out');
fs.mkdirSync(path.join(out, 'stills'), { recursive: true });

(async () => {
  const timing = JSON.parse(fs.readFileSync(path.join(dir, `timing-${vid}.json`), 'utf8'));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('file://' + path.join(dir, 'engine.html'));
  await page.addScriptTag({ path: path.join(dir, `v${vid}.js`) });
  const info = await page.evaluate(t => window.start(t), timing);
  if (errors.length) { console.error('ERREURS', errors); }

  if (mode === 'sfx') {
    const list = await page.evaluate(() => window.SFX_LIST);
    fs.writeFileSync(path.join(dir, `timing-${vid}-sfx.json`), JSON.stringify(list));
    console.log(list.length, 'bruitages');
  } else if (mode === 'stills') {
    for (const t of a.split(',').map(Number)) {
      await page.evaluate(t => window.seek(t), t);
      await page.screenshot({ path: path.join(out, 'stills', `v${vid}-${t.toFixed(1).padStart(5, '0')}.png`) });
    }
    console.log('ok', a);
  } else if (mode === 'video') {
    const t0 = +(a || 0), t1 = +(b || info.duration);
    const f0 = Math.round(t0 * FPS), f1 = Math.round(t1 * FPS);
    const file = path.join(out, `seg-${vid}-${String(f0).padStart(5, '0')}.mp4`);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), file], { stdio: ['pipe', 'inherit', 'inherit'] });
    const started = Date.now();
    for (let f = f0; f < f1; f++) {
      await page.evaluate(t => window.seek(t), f / FPS);
      const buf = await page.screenshot({ type: 'png' });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - f0) % 300 === 0) console.log(`v${vid} image ${f}/${f1} (${((Date.now() - started) / 1000).toFixed(0)} s)`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
    console.log('segment', file);
  }
  if (errors.length) console.error('ERREURS', errors);
  await browser.close();
})();
