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
  // Respond with the exact bytes of index.html on an isolated origin, with networking off.
  await page.context().setOffline(true);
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
    window.state=()=>({mode,id:w.id,x:p.x,d:p.d,hp:p.hp,coins:p.coins,checkpoint:p.checkpoint,keys:keysFound(),finale:w.finale!==undefined,textures:renderer.info.memory.textures});
    window.tick=count=>{for(let i=0;i<count&&mode==='play';i++)physics(1/120)};
    window.victoryScreen=()=>{if(mode==='victory'){winningTime=2.43;frame(last+47)}};
    window.playCourse=${drive.toString()};
    window.checkSpurs=${checkSecrets.toString()};
    window.checkHazards=${checkHazards.toString()};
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
  await page.goto(url);
  await page.waitForFunction(() => window.ready);
  async function portal(id) {
    const lateral = [null, 'KeyA', null, 'KeyD'][id];
    await page.keyboard.down('KeyW');
    if (lateral) await page.keyboard.down(lateral);
    await page.evaluate(() => tick(225));
    await page.keyboard.up('KeyW');
    if (lateral) await page.keyboard.up(lateral);
    await page.waitForFunction((n) => state().id === n && state().mode === 'play', id);
  }
  async function restart() {
    await page.keyboard.press('Escape');
    await page.locator('#again').click();
    await page.waitForFunction(() => state().mode === 'play' && state().hp === 3 && !state().checkpoint);
  }
  for (const id of [1, 2, 3]) {
    await portal(id);
    if (id === 1) {
      await page.keyboard.down('ArrowUp');
      await page.evaluate(() => tick(220));
      await page.keyboard.up('ArrowUp');
      const s = await page.evaluate(() => state());
      assert.equal(s.hp, 2);
      assert.ok(s.d < 1.6);
      await restart();
      const checkpoint = await page.evaluate(() => playCourse(2));
      assert.equal(checkpoint.checkpoint, 2);
      await page.keyboard.down('KeyW');
      await page.evaluate(() => tick(155));
      await page.keyboard.up('KeyW');
      const afterFall = await page.evaluate(() => state());
      assert.equal(afterFall.hp, 2);
      assert.ok(afterFall.d >= 65 && afterFall.d < 68);
      await page.reload();
      await page.waitForFunction(() => window.ready);
      await portal(id);
      const continued = await page.evaluate(() => state());
      assert.equal(continued.checkpoint, 2);
      assert.equal(continued.d, 65);
      assert.equal(continued.coins, checkpoint.coins);
      await restart();
      console.log('Fall, checkpoint respawn, persistence and restart passed');
    }
    const spurs = await page.evaluate(() => checkSpurs());
    assert.equal(spurs.length, 3);
    for (const spur of spurs) assert.ok(spur.reached && spur.taken && spur.returned, JSON.stringify(spur));
    assert.ok(await page.evaluate(() => checkHazards()), 'Active hazards and respawn');
    // The full completion run starts at the entrance with fresh state.
    await restart();
    const result = await page.evaluate(() => playCourse());
    console.log('Level', id, result);
    assert.equal(result.mode, 'victory');
    assert.equal(result.hp, 3);
    assert.equal(result.damage, false);
    assert.ok(result.coins >= 40 && result.d > 237 && result.foes >= 3);
    assert.equal(result.checkpoint, 4);
    for (const surface of [
      [],
      ['turn', 'bridge', 'raft', 'crack'],
      ['lift', 'belt', 'blast'],
      ['boat', 'phase', 'orbit'],
    ][id]) {
      assert.ok(result.visited.includes(surface), surface);
    }
    await page.evaluate(() => victoryScreen());
    await page.locator('#primary').click();
    await page.waitForFunction(() => state().id === 0 && state().mode === 'play');
    const onPlaza = await page.evaluate(() => state());
    assert.equal(onPlaza.keys, id);
    assert.equal(onPlaza.finale, id === 3);
    assert.ok(onPlaza.textures < 80, 'released textures from previous world');
  }
  const scores = await page.evaluate(() => JSON.parse(localStorage.getItem('rocco-zonnesleutels-v1')));
  for (const n of [1, 2, 3]) {
    assert.ok(scores[n].perfect && scores[n].best >= 40 && scores[n].time > 30);
    assert.equal(await page.evaluate((id) => localStorage.getItem('rocco2-flag-' + id), n), null);
  }
  html = pageHtml;
  await page.reload();
  await page.waitForSelector('#stats .pill');
  assert.match(await page.locator('#stats').innerText(), /3\s*\/\s*3/);
  assert.deepEqual(errors, []);
  assert.deepEqual(requests, []);
  console.log('Three keys and records persisted, no external requests or browser errors');
} finally {
  await browser.close();
}

function drive(stopAtFlag) {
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
  if (w.id === 3) {
    lanes.length = jumps.length = attacks.length = 0;
  }
  const landings = w.floors.filter((f) => f.width > 3 && (w.night || f.end > 64));
  for (const f of landings.slice(0, -1)) jumps.push(f.end - 1.24);
  if (w.id === 1) jumps.push(115.36);
  if (w.id === 2) jumps.push(159.42, 220.3);
  jumps.sort((a, b) => a - b);
  attacks.push(
    ...w.items
      .filter((a) => ['barrel', 'enemy'].includes(a.type) && !a.number && (a.d > 64 || w.night))
      .map((a) => a.d - 1.83)
      .sort((a, b) => a - b),
  );
  let hits = [],
    held = new Set(),
    visited = new Set();
  function hold(code, on) {
    if (held.has(code) === on) return;
    if (on) held.add(code);
    else held.delete(code);
    press(code, on);
  }
  for (let frame = 0; frame < 3900 && mode === 'play'; frame++) {
    const d = p.d;
    const next = landings.find((f) => f.end - 1.41 > d);
    let target = lanes.find(([end]) => d < end)?.[1] ?? (w.night || d > 62 ? next?.base || 0 : 0);
    if (w.id === 1) {
      if (d > 123 && d < 135) target = 1;
      if (d > 166 && d < 176) target = -2.03;
      if (d > 219 && d < 229) target = -1.24;
    } else if (w.id === 2) {
      if (d > 78 && d < 84) target = -1;
      if (d > 99 && d < 103) target = -2.38;
      if (d > 105 && d < 114) target = 1.69;
      if (d > 123 && d < 135) target = 1.61;
      if (d > 164 && d < 170) target = -0.9;
      if (d > 193 && d < 199) target = 0.64;
      if (d > 199 && d < 205) target = -1.2;
      if (d > 209 && d < 216) target = 0.24;
    } else if (d > 50 && d < 59) target = 0.59;
    const dx = target - p.x - p.vx * 0.052;
    const phase = landings.find((f) => f.kind === 'phase' && f.start - d < 4.56 && f.start - d > 3.32);
    const beat = phase && (w.time + phase.start * 0.337) % 5.2;
    hold('KeyW', !(beat > 2 && beat < 4.52));
    hold('KeyA', dx < -0.102);
    hold('KeyD', dx > 0.102);
    for (const [list, code] of [
      [jumps, 'Space'],
      [attacks, 'KeyX'],
    ])
      if (p.d >= list[0]) {
        list.shift();
        press(code, true);
        press(code, false);
      }
    const hp = p.hp;
    tick(2);
    if (p.ground) visited.add(p.floor.kind);
    if (p.hp !== hp || p.d < d - 2) hits.push([d, p.x, p.y, p.d, w.time, jumps[0]].map((x) => x?.toFixed(2)));
    if (p.d < d - 2 || hits.length > 3) break;
    if (p.checkpoint === stopAtFlag) break;
  }
  held.forEach((k) => press(k, false));
  return {
    mode,
    d: p.d,
    hp: p.hp,
    damage: p.damage,
    hits,
    visited: [...visited],
    coins: p.coins,
    checkpoint: p.checkpoint,
    foes: w.items.filter((a) => a.type === 'enemy' && a.taken).length,
  };
}

function checkSecrets() {
  const press = (code, on) => window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }));
  const results = [];
  for (const a of w.items.filter((item) => item.number)) {
    // Start on the adjacent main-path landing and use keyboard movement for both jumps.
    const dest = w.floors.find((f) => f.width > 3 && f.start <= a.d && f.end >= a.d);
    const dir = a.x > dest.x ? 1 : -1;
    const over = dir === 1 ? 'KeyD' : 'KeyA';
    const back = dir === 1 ? 'KeyA' : 'KeyD';
    const origin = dest.base + (dest.travel ? dir * 1.14 : 0);
    Object.assign(p, { x: origin, d: a.d, y: dest.y, vx: 0, vd: 0, vy: 0, ground: true, floor: dest });
    const jump = (code, to) => {
      press(code, true);
      press('Space', true);
      press('Space', false);
      press('KeyX', true);
      press('KeyX', false);
      for (let f = 0; f < 90; f++) {
        if (Math.abs(to - p.x) < 0.45) press(code, false);
        if (f === 32) {
          press('KeyX', true);
          press('KeyX', false);
        }
        tick(2);
        if (f >= 40 && p.ground) break;
      }
      press(code, false);
    };
    jump(over, a.x);
    const reached = p.floor.width < 3 && p.ground;
    const trace = [p.x, p.d, p.y, p.hp, p.relics];
    jump(back, dest.base);
    results.push({ reached, taken: a.taken, returned: p.floor === dest && p.ground, trace });
  }
  return results;
}

// Place the actor on the hazard for isolated collision tests, independent of the clean runs.
function checkHazards() {
  if (w.night) {
    const floor = w.floors.find((f) => f.kind === 'phase');
    const onMoon = (beat) => {
      w.time = 6 * 5.2 + beat - floor.start * 0.337;
      updateCourse(0);
      p.x = floor.x;
      p.d = floor.start + 1;
      return under(floor);
    };
    return onMoon(3.92) && !onMoon(4.5) && onMoon(0.1);
  }
  const block = w.items.find((a) => a.type === 'crusher');
  Object.assign(p, { x: block.x, d: block.d, y: block.y, hp: 3, hurt: 0 });
  for (let i = 0; i < 480 && !block.live; i++) {
    w.time += 1 / 120;
    block.update(w.time);
  }
  interact(p.y);
  if (p.hp !== 2 || !p.damage) return false;
  p.checkpoint = 4;
  p.d = w.chase.start;
  updateCourse(0);
  for (let i = 0; i < 260; i++) updateCourse(1 / 120);
  return w.chase.front === null && p.d === w.flags[3].d && p.hp === 1;
}
