import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { build } from 'esbuild';

const pageHtml = readFileSync('index.html', 'utf8');
const errors = [],
  requests = [];
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 720, height: 450 } });
page.on('pageerror', (err) => errors.push(err.message));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
let html = pageHtml;
const url = 'https://rocco.test/';
await page.route('**/*', (route) => {
  if (route.request().url() === url) return route.fulfill({ contentType: 'text/html', body: html });
  requests.push(route.request().url());
  return route.abort();
});

try {
  // Boot the actual release in an isolated origin with no other network requests.
  await page.goto(url);
  await page.waitForSelector('#stats .pill');
  assert.equal(await page.locator('#error').isVisible(), false);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#dialog');
  assert.equal(await page.locator('h1').innerText(), 'Pauze');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#dialog').isVisible(), false);
  console.log('Offline boot and pause passed');

  // Run real keyboard handlers and simulation with a deterministic clock.
  // The driver and state accessors are only present in this in-memory build.
  const source = readFileSync('src/game.js', 'utf8').replace(
    /renderer\.setAnimationLoop\(frame\)/,
    'window.ready=true',
  );
  const js = (
    await build({
      stdin: {
        resolveDir: process.cwd() + '/src',
        contents:
          source +
          `
    window.state=()=>({mode,id:w.id,x:p.x,d:p.d,hp:p.hp,coins:p.coins,checkpoint:p.checkpoint});
    window.tick=count=>{for(let i=0;i<count&&mode==='play';i++)physics(1/120)};
    window.victoryScreen=()=>{if(mode==='victory')dialog(true)};
    window.playCourse=${drive.toString()};
  `,
      },
      bundle: true,
      format: 'iife',
      write: false,
    })
  ).outputFiles[0].text;
  html = pageHtml.replace(
    /<script>[\s\S]*<\/script>/,
    () => '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script>',
  );
  await page.reload();
  await page.waitForFunction(() => window.ready);
  for (const id of [1, 2]) {
    await page.keyboard.down('KeyW');
    await page.keyboard.down(id === 1 ? 'KeyA' : 'KeyD');
    await page.evaluate(() => tick(171));
    await page.keyboard.up('KeyW');
    await page.keyboard.up(id === 1 ? 'KeyA' : 'KeyD');
    await page.waitForFunction((n) => state().id === n && state().mode === 'play', id);
    if (id === 1) {
      await page.keyboard.down('ArrowUp');
      await page.evaluate(() => tick(220));
      await page.keyboard.up('ArrowUp');
      const s = await page.evaluate(() => state());
      assert.equal(s.hp, 2);
      assert.ok(s.d < 1.6);
      await page.keyboard.press('Escape');
      await page.locator('#again').click();
      await page.waitForFunction(() => state().mode === 'play' && state().hp === 3);
    }
    const result = await page.evaluate(() => playCourse());
    assert.equal(result.mode, 'victory');
    assert.equal(result.hp, 3);
    assert.ok(result.checkpoint && result.coins > 10);
    await page.evaluate(() => victoryScreen());
    await page.locator('#primary').click();
    await page.waitForFunction(() => state().id === 0 && state().mode === 'play');
    console.log('Portal ' + id + ', jumps, enemies, checkpoint and key passed');
  }
  html = pageHtml;
  await page.reload();
  await page.waitForSelector('#stats .pill');
  assert.match(await page.locator('#stats').innerText(), /2\s*\/\s*2/);
  assert.deepEqual(errors, []);
  assert.deepEqual(requests, []);
  console.log('Both keys persisted, no external requests or browser errors');
} finally {
  await browser.close();
}

function drive() {
  function press(code, on) {
    window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }));
  }
  const first = w.id === 1;
  const jumps = first
    ? [7.2, 19.84, 32.28, 40.46, 47.26, 53.01, 58.74]
    : [3.67, 9.43, 18.3, 30.676, 37.61, 42.92, 48.678, 59.52];
  const attacks = first ? [14.4, 37.67] : [14.91, 56.99];
  const lanes = first
    ? [
        [26, -1],
        [39.4, 1.26],
        [41, 0.85],
        [47, -0.82],
        [57, -0.991],
      ]
    : [
        [17, 1.3],
        [21, -1],
        [27, -2.68],
        [38, -1.17],
        [53, 0.64],
        [57, 1.45],
      ];
  press('KeyW', true);
  for (let f = 0; f < 900 && mode === 'play'; f++) {
    const target = lanes.find(([end]) => p.d < end)?.[1] || 0;
    const dx = target - p.x - p.vx * 0.052;
    press('KeyA', dx < -0.102);
    press('KeyD', dx > 0.102);
    for (const [list, code] of [
      [jumps, 'Space'],
      [attacks, 'KeyX'],
    ]) {
      if (p.d >= list[0]) {
        list.shift();
        press(code, true);
        press(code, false);
      }
    }
    tick(2);
  }
  return state();
}
