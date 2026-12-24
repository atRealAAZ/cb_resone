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
page.on('pageerror', (err) => {
  console.error(err);
  errors.push(err.message);
});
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

page.setDefaultTimeout(90000);
await page.addInitScript(() => {
  // Listen to the real output with an analyser. Distinguish the fixed score buffers
  // from the shared noise buffer used for ambient sound and effects.
  const info = (window.soundTest = { notes: 0, effects: 0 });
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (node, ...args) {
    if (node === this.context.destination) {
      if (!info.meter) info.meter = this.context.createAnalyser();
      connect.call(this, info.meter);
    }
    return connect.call(this, node, ...args);
  };
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...args) {
    if (this.buffer.duration === 1.6) info.notes++;
    if (this.buffer.duration === 3 && !this.loop) info.effects++;
    return start.apply(this, args);
  };
  info.peak = () => {
    if (!info.meter) return 0;
    const signal = new Float32Array(info.meter.fftSize);
    info.meter.getFloatTimeDomainData(signal);
    return Math.max(...signal.map(Math.abs));
  };
});
try {
  await page.context().setOffline(true);
  await page.goto(url);
  await page.waitForSelector('#stats .pill');
  assert.equal(await page.locator('#error').isVisible(), false);
  assert.equal(await page.evaluate(() => soundTest.notes), 0);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#dialog');
  assert.equal(await page.locator('h1').innerText(), 'Pauze');
  const volume = async (id, v) =>
    page.locator('#' + id + 'Vol').evaluate((e, v) => {
      e.value = v;
      e.dispatchEvent(new Event('input', { bubbles: true }));
    }, v);
  await volume('music', 58);
  await volume('effects', 0);
  await page.waitForFunction(() => soundTest.notes > 1 && soundTest.peak() > 0.002);
  await page.keyboard.press('m');
  assert.equal(await page.locator('#music').getAttribute('aria-pressed'), 'false');
  await page.waitForTimeout(510);
  assert.ok(await page.evaluate(() => soundTest.peak() < 0.0001));
  await page.reload();
  await page.waitForSelector('#stats .pill');
  assert.equal(await page.locator('#music').getAttribute('aria-pressed'), 'false');
  assert.equal(await page.locator('#musicVol').inputValue(), '58');
  assert.equal(await page.locator('#effectsVol').inputValue(), '0');
  await page.locator('#music').click();
  assert.equal(await page.locator('#music').getAttribute('aria-pressed'), 'true');
  await page.keyboard.press('Escape');
  await volume('effects', 72);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Space');
  await page.waitForFunction(() => soundTest.effects > 0);
  console.log('Offline HTML, actual audio signal, mute, audio settings, effects and pause passed');

  // Instrument only this second in-memory build. No driver or state access in the release.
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
      window.state=()=>({mode,id:w.id,open:!!w.open,phase:w.fight?.state.phase,damage:p.damage,deaths:p.deaths,cause:p.dead?.type,
        trial:w.trial,d:p.d,elapsed:w.elapsed,coins:p.coins,checkpoint:p.checkpoint,keys:keysFound(),finale:w.finale!==undefined,
        memory:{...renderer.info.memory},records});
      window.tick=count=>{for(let i=0;i<count&&mode==='play';i++)physics(1/120)};
      window.finish=()=>{winningTime=w.boss?7.51:3.72;frame(last+47)};
      window.showWin=n=>{winningTime=n;display(.04)};
      window.reveal=()=>{if(w.finale!==undefined){w.finale=2;display(.01);w.finale=4.4;frame(last+47)}};
      window.runTrail=${runTrail.toString()};
      window.checkBonus=${checkBonus.toString()};
      window.checkChests=${checkChests.toString()};
      window.playCourse=${drive.toString()};
      window.checkOpponents=${checkOpponents.toString()};
      window.checkCollection=${checkCollection.toString()};
      window.checkSpurs=${checkSecrets.toString()};
      window.duel=${duel.toString()};
      window.checkSpawns=${checkSpawns.toString()};
      window.checkHazards=${checkHazards.toString()};
      window.fatal=type=>hit(type);
      window.die=dt=>{dying(dt);display(.016)};
      window.checkAudio=async()=>{
        for(const n of [1,2,3,4,5,6,7,8,0]){
          const before=soundTest.notes;
          soundscape(n);
          const until=performance.now()+3000;
          while(soundTest.notes<=before&&performance.now()<until)await new Promise(resolve=>setTimeout(resolve,50));
          if(soundTest.notes<=before)throw Error('Missing score '+n)
        }
        soundscape(0)
      };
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
  const boot = async () => {
    await page.goto(url);
    await page.waitForFunction(() => window.ready);
  };
  const state = () => page.evaluate(() => state());
  async function portal(id) {
    // Walk into the physical gate with the browser keyboard.
    const x = [0, -10.48, -6.989, -2.445, 6.989, 10.48, 2.445][id];
    const side = x < 0 ? 'KeyA' : 'KeyD';
    await page.keyboard.down(side);
    await page.evaluate((n) => tick(n), Math.round((120 * Math.abs(x)) / 5.12));
    await page.keyboard.up(side);
    await page.keyboard.down('KeyW');
    await page.evaluate(() => tick(290));
    await page.keyboard.up('KeyW');
    await page.waitForFunction((n) => state().id === n && state().mode === 'play', id);
  }
  async function restart() {
    await page.keyboard.press('Escape');
    await page.locator('#again').click();
    await page.waitForFunction(() => state().mode === 'play' && !state().deaths && !state().checkpoint);
  }
  async function returnHome() {
    await page.evaluate(() => finish());
    await page.locator('#primary').click();
    await page.waitForFunction(() => state().id === 0 && state().mode === 'play');
    const onPlaza = await state();
    await page.evaluate(() => reveal());
    return onPlaza;
  }
  await boot();
  await page.keyboard.press('Escape');
  await volume('effects', 0); // Keep the accelerated runs from queuing hundreds of concurrent sounds.
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => soundTest.notes > 0);
  await page.evaluate(() => checkAudio());
  console.log('All seven music tracks and both short cues produced notes');
  const memory = [],
    species = new Set();
  await page.keyboard.press('F3');
  assert.equal(await page.locator('#perf').isVisible(), true);
  await page.keyboard.press('F3');
  for (const id of [1, 2, 3, 4, 5]) {
    await portal(id);
    if (id === 1) {
      await page.keyboard.down('ArrowLeft');
      await page.evaluate(() => tick(240));
      await page.keyboard.up('ArrowLeft');
      const s = await state();
      assert.equal(s.cause, 'pit');
      assert.equal(s.deaths, 1);
      await page.keyboard.press('Space');
      assert.equal((await state()).mode, 'death');
      await page.evaluate(() => die(1.6));
      assert.equal((await state()).d, -552);
      for (const type of [
        'pit',
        'wind',
        'crush',
        'sea',
        'electric',
        'spike',
        'fire',
        'lava',
        'magic',
        'enemy',
        'explosion',
        'plant',
        'aurax',
        'wheel',
        'saw',
        'plunge',
      ]) {
        await page.evaluate((t) => {
          fatal(t);
          die(0.68);
        }, type);
        assert.equal((await state()).cause, type);
        if (type === 'pit') await page.keyboard.press('Space');
        else await page.evaluate(() => die(0.93));
        assert.equal((await state()).mode, 'play');
      }
      await restart();
      const checkpoint = await page.evaluate(() => {
        runTrail();
        return playCourse(4);
      });
      assert.equal(checkpoint.checkpoint, 4);
      await page.evaluate(() => {
        fatal('enemy');
        die(1.6);
      });
      await boot();
      await portal(1);
      const continued = await state();
      assert.equal(continued.checkpoint, 4);
      assert.equal(continued.d, 65);
      assert.equal(continued.deaths, 1);
      assert.equal(continued.coins, checkpoint.coins);
      assert.ok(continued.damage);
      await restart();
      console.log('Sixteen death sequences, skip gate, reload and restart passed');
    }
    const room = await page.evaluate(() => checkBonus());
    assert.ok(room.ok, JSON.stringify(room));
    const boxes = await page.evaluate(() => checkChests());
    assert.ok(boxes.ok, JSON.stringify(boxes));
    await restart();
    const spurs = await page.evaluate(() => checkSpurs());
    assert.equal(spurs.length, 3);
    for (const a of spurs) assert.ok(a.taken && a.reached && a.returned, JSON.stringify(a));
    for (const name of await page.evaluate(() => checkOpponents())) species.add(name);
    const spawns = await page.evaluate(() => checkSpawns());
    assert.deepEqual(spawns, [true, true, true, true, true, true]);
    assert.ok(await page.evaluate(() => checkHazards()), 'hazard ' + id);
    await restart();
    const intro = await page.evaluate(() => runTrail());
    assert.ok(
      intro.ok && intro.flag === 2 && intro.moves.includes('slide') && intro.moves.includes('side'),
      JSON.stringify(intro),
    );
    if (id === 1) assert.ok(intro.moves.includes('reverse'));
    if (id === 2 || id === 3) assert.ok(intro.moves.includes('ride'));
    const result = await page.evaluate(() => playCourse());
    assert.equal(result.mode, 'victory', JSON.stringify(result));
    assert.equal(result.deaths, 0);
    assert.ok(result.coins >= 40 && result.foes >= 3 && result.d >= [0, 237, 237, 237, 261, 269][id]);
    assert.equal(result.checkpoint, 6);
    for (const k of [
      [],
      ['turn', 'bridge', 'raft', 'crack'],
      ['lift', 'belt', 'blast'],
      ['boat', 'phase', 'orbit'],
      ['liftAir', 'ship', 'escape'],
      ['sun', 'moon', 'dial', 'belt'],
    ][id])
      assert.ok(result.visited.includes(k), k);
    await page.evaluate(() => finish());
    await page.keyboard.press('t');
    await page.waitForFunction(() => state().trial && state().mode === 'play');
    await page.keyboard.down('w');
    await page.evaluate(() => tick(95));
    await page.keyboard.up('w');
    await page.keyboard.press('r');
    await page.waitForFunction(() => state().trial && state().mode === 'play' && state().elapsed === 0);
    const trial = await page.evaluate(() => {
      const a = runTrail();
      return a.ok ? playCourse() : a;
    });
    assert.equal(trial.mode, 'victory', JSON.stringify(trial));
    const hub = await returnHome();
    assert.ok(hub.records[id].trial <= [0, 125, 120, 122, 133, 158][id]);
    console.log('Trial', id, hub.records[id].trial.toFixed(2));
    assert.equal(hub.keys, id);
    assert.equal(hub.open, id === 5);
    assert.equal(hub.finale, id === 3 || id === 5);
    assert.ok(hub.records[id].perfect);
    memory.push(hub.memory);
    console.log('World', id, 'complete, all flags, relic routes, hazards and reset passed', hub.memory);
  }
  console.log('Enemy contacts', Array.from(species).join(', '));
  assert.equal(species.size, 16);
  await boot();
  assert.equal((await state()).keys, 5);
  await portal(6);
  for (const phase of [1, 2]) {
    const round = await page.evaluate((n) => duel(n + 1), phase);
    assert.equal(round.phase, phase + 1, JSON.stringify(round));
    // No dodge means a fatal hit. Respawn at this phase and reload the saved fight.
    await page.evaluate(() => tick(420));
    assert.equal((await state()).cause, 'crush');
    await page.evaluate(() => die(1.6));
    assert.equal((await state()).phase, phase + 1);
    await boot();
    await portal(6);
    assert.equal((await state()).phase, phase + 1);
  }
  await restart();
  assert.equal((await state()).phase, 1);
  const win = await page.evaluate(() => duel());
  assert.equal(win.mode, 'victory', JSON.stringify(win));
  assert.ok(win.time >= 180 && win.time <= 300);
  assert.equal(win.deaths, 0);
  assert.equal(win.log.length, 13);
  for (const n of [0.2, 1.52, 2.6, 4.05, 6.6]) await page.evaluate((t) => showWin(t), n);
  const end = await returnHome();
  assert.ok(end.records[6]?.perfect);
  await boot();
  assert.equal((await state()).keys, 5);
  assert.ok((await state()).records[6]?.won);
  assert.ok(memory.every((m) => m.textures < 80 && m.geometries < memory[0].geometries + 75));
  assert.equal(await page.evaluate(() => checkCollection()), 4);
  console.log('Medal boundaries, all suits and 100% ending passed');
  // Simulate an existing 3.0 profile. Reload through the same save loader as the offline file.
  await page.evaluate(() => {
    localStorage.setItem(
      'rocco-zonnesleutels-v1',
      JSON.stringify({ 1: { best: 62, total: 78, won: true, perfect: true, time: 41.5, relics: 5 } }),
    );
    localStorage.setItem(
      'rocco2-flag-1',
      JSON.stringify({ checkpoint: 2, deaths: 1, damage: true, time: 14.2, taken: [] }),
    );
  });
  await boot();
  await portal(1);
  const old = await state();
  assert.equal(old.checkpoint, 4);
  assert.equal(old.d, 65);
  assert.equal(old.records[1].relics, 5);
  assert.equal(old.records[1].time, 41.5);
  assert.equal(old.keys, 1);
  assert.deepEqual(errors, []);
  assert.deepEqual(requests, []);
  console.log('Aurax, saved phases, restart, ending and persistent records passed', win.time.toFixed(2) + 's');
} finally {
  await browser.close();
}

function checkSpawns() {
  const root = w.root;
  return w.flags.map((f, i) => {
    p.checkpoint = i + 1;
    const count = p.deaths;
    hit('pit');
    dying(1.6);
    const standing = p.x === f.x && p.d === f.d && p.y === f.y && p.floor && under(p.floor);
    tick(18);
    return !!(w.root === root && standing && mode === 'play' && p.ground && p.deaths === count + 1);
  });
}
function checkHazards() {
  if (w.night || w.id === 5) {
    const floor = w.floors.find((f) => f.kind === (w.night ? 'phase' : 'sun'));
    const check = (beat) => {
      w.time = w.night ? 6 * 5.2 + beat - floor.start * 0.337 : beat;
      updateCourse(0);
      p.x = floor.x;
      p.d = floor.start + 1;
      return under(floor);
    };
    return check(3.92) && !check(4.5) && check(0.1);
  }
  const a = w.items.find((a) => a.type === 'crusher' || a.kind === 'bolt');
  Object.assign(p, { x: a.x, d: a.d, y: a.y, spin: 0, vy: 0 });
  for (let i = 0; i < 480 && !a.live; i++) {
    w.time += 1 / 120;
    a.update(w.time);
  }
  interact(p.y, 0);
  if (mode !== 'death') return false;
  dying(1.6);
  p.d = w.chase.start;
  for (let i = 0; i < 265 && mode === 'play'; i++) updateCourse(1 / 120);
  if (mode !== 'death') return false;
  dying(1.6);
  return w.chase.front === null && p.d === w.flags[5].d;
}

function drive(stopAtFlag) {
  const waits =
    w.id === 4
      ? [
          [48, 52],
          [148, 92],
        ]
      : w.id === 5
        ? [
            [60, 28],
            [82, 76],
            [149, 80],
          ]
        : [];
  const routes =
    w.id === 5
      ? [
          [128, 132, -0.117],
          [196, 202, -2.61],
          [237, 240.4, 2.77],
          [261, 267, -2.61],
        ]
      : [];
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
  if (w.id >= 3) {
    lanes.length = jumps.length = attacks.length = 0;
  }
  const landings = w.floors.filter((f) => f.start >= -4 && f.width > 3 && (w.id >= 3 || f.end > 64));
  for (const f of landings.slice(0, -1))
    jumps.push(f.end - (f.end === 242 ? 0.108 : w.id === 5 && !f.radius ? 0.53 : 1.24));
  if (w.id === 4) jumps.push(84.49);
  if (w.id === 1) jumps.push(115.36);
  if (w.id === 2) jumps.push(159.42, 220.3);
  jumps.sort((a, b) => a - b);
  attacks.push(
    ...w.items
      .filter((a) => ['barrel', 'enemy'].includes(a.type) && a.d >= 0 && !a.number && (a.d > 64 || w.id >= 3))
      .map((a) => a.d - 1.83)
      .sort((a, b) => a - b),
  );
  let wait = 0;
  let hits = [],
    prev = p.d,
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
    let next = landings.find((f) => f.end - 1.41 > d);
    let target = lanes.find(([end]) => d < end)?.[1] ?? (w.id >= 3 || d > 62 ? next?.base || 0 : 0);
    if (w.id === 1) {
      if (d > 123 && d < 135) target = 1;
      if (d > 166 && d < 176) target = -2.03;
      if (d > 219 && d < 229) target = -1.24;
    } else if (w.id === 2) {
      if (d > 78 && d < 84) target = -1;
      if (d > 99 && d < 103) target = -2.38;
      if (d > 105 && d < 114) target = 1.69;
      if (d > 123 && d < 131) target = 0.155;
      if (d > 131 && d < 135) target = 1.53;
      if (d > 164 && d < 170) target = -0.9;
      if (d > 193 && d < 199) target = 0.64;
      if (d > 199 && d < 205) target = -1.2;
      if (d > 209 && d < 216) target = 0.24;
    } else if (w.id === 3 && d > 50 && d < 59) target = 0.59;
    for (const [i, j, x] of routes) if (d >= i && d < j) target = x;
    if (d >= waits[0]?.[0]) wait = waits.shift()[1];
    const dx = target - p.x - p.vx * 0.052;
    const phase = landings.find(
      (f) => ['phase', 'sun', 'moon'].includes(f.kind) && f.start - d < 4.56 && f.start - d > 3.32,
    );
    let beat = phase && (w.time + phase.start * 0.337) % 5.2;
    if (phase && phase.kind !== 'phase') beat = (w.time + (phase.kind === 'moon' ? 4.1 : 0)) % 8.2;
    hold('KeyW', --wait <= 0 && !(beat > 2 && beat < (phase?.kind === 'phase' ? 4.52 : 7.52)));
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
    const hp = p.deaths;
    tick(2);
    if (p.ground) visited.add(p.floor.kind);
    if (p.deaths !== hp || p.d < d - 2) hits.push([d, p.x, p.y, p.d, w.time, jumps[0]].map((x) => x?.toFixed(2)));
    if (p.d < d - 2 || hits.length > 3) break;
    if (p.checkpoint === stopAtFlag) break;
  }
  held.forEach((k) => press(k, false));
  return {
    mode,
    d: p.d,
    deaths: p.deaths,
    cause: p.dead?.type,
    x: p.x,
    y: p.y,
    t: w.time,
    damage: p.damage,
    hits,
    visited: [...visited],
    coins: p.coins,
    checkpoint: p.checkpoint,
    foes: w.items.filter((a) => a.type === 'enemy' && a.taken).length,
  };
}
function duel(until = 4) {
  const s = w.fight.state,
    held = new Set(),
    log = [];
  function press(code, on) {
    if (on === held.has(code)) return;
    if (on) held.add(code);
    else held.delete(code);
    window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }));
  }
  for (let i = 0; i < 18000 && mode === 'play' && s.phase !== until; i++) {
    const t = s.clock,
      shield = s.phase === 2,
      hard = s.phase === 3,
      impact = hard ? 2.36 : 3.04,
      charge = hard ? 8.72 : 9.55;
    const x =
      !s.climb && ((t > impact - 1.26 && t < impact + 0.48) || (!shield && t > charge - 1.58 && t < charge + 0.992))
        ? 1.945
        : 0;
    let dx = (s.seek?.[0] ?? x) - p.x - p.vx * 0.052;
    press('KeyA', dx < -0.093);
    press('KeyD', dx > 0.093);
    const target = p.floor.y < 1.17 ? -0.491 : p.floor.y < 2.51 ? 2.504 : 5.499;
    const dz = (s.seek?.[1] ?? -2.724) - p.d - p.vd * 0.052;
    press('KeyW', s.climb ? p.d < target - 0.316 : dz > 0.092);
    press('KeyS', !s.climb && dz < -0.092);
    const jump = shield ? [7.2] : hard ? [3.701, 5.578] : [4.55];
    if (s.round % 3 || (shield && s.round)) jump.push(shield ? 10.03 : hard ? 11.98 : 6.19);
    press(
      'Space',
      s.seek || s.rest > 0
        ? p.ground && Math.hypot(dx, dz) > 2.25 && (s.seek ? Math.hypot(dx, dz) < 5.3 : true)
        : s.climb
          ? p.ground
          : jump.some((n) => t > n && t < n + 0.078),
    );
    press('KeyX', s.climb ? p.y > 3.512 : t > (shield ? 12.475 : charge + 0.963));
    const n = s.hits;
    tick(2);
    if (s.hits !== n) log.push([s.phase, s.hits, Math.round(w.time)]);
  }
  held.forEach((k) => press(k, false));
  return {
    log,
    mode,
    phase: s.phase,
    hits: s.hits,
    death: p.dead?.type,
    deaths: p.deaths,
    time: w.time,
    t: s.clock,
    x: p.x,
    d: p.d,
    y: p.y,
  };
}

function checkSecrets() {
  w.arrived = true;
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
    const trace = [p.x, p.d, p.y, p.deaths, p.relics];
    jump(back, dest.base);
    results.push({ reached, taken: a.taken, returned: p.floor === dest && p.ground, trace });
  }
  return results;
}

function runTrail(stopAtFlag) {
  const held = new Set();
  const hold = (code, on) => {
    if (held.has(code) === on) return;
    if (on) held.add(code);
    else held.delete(code);
    window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }));
  };
  const tap = (key) => {
    hold(key, true);
    hold(key, false);
  };
  const land = w.routes.filter((f) => f.start >= start - 6 && f.kind !== 'vault');
  let jumped = -1,
    log = [],
    moves = new Set();
  for (let i = 0; i < 9900 && mode === 'play' && !w.arrived; i++) {
    const { s, side, reverse, ride } = travelState(w, p);
    const j = land.findIndex((f) => f.end > p.d),
      f = land[j] || land.at(-1),
      next = j < 0 ? null : land[j + 1];
    const edge = f.end - p.d;
    const gap = next && next.start - f.end > 1;
    let target = (edge < 1.46 && next ? next : f).base;
    if (s > 539 && s < 547) target = -1.72;
    if (w.id === 3 && s >= 378 && s < 456) target = -2.21;
    if (ride) target = 0;
    const dx = (target - p.x - p.vx * 0.052) * (reverse ? -1 : 1);
    const light = next?.phase && (w.time + (next.phase === 'sun' ? 0 : 4.1)) % 8.2;
    const wait = light > 2.36 && light < 7.84 && edge < 2.1 && edge > 1.3;
    hold('KeyW', !side && !wait);
    hold('KeyD', side ? !wait : dx > 0.102);
    hold('KeyA', !side && dx < -0.102);
    const gate = w.items.find(
      (a) => a.type === 'beam' && a.d > p.d && a.d - p.d < (a.kind === 'duck' ? 1.91 : ride ? 3.92 : 2.64),
    );
    if (gate?.kind === 'duck' && !p.slide) tap('KeyC');
    if (p.ground && !wait && ((gap && edge < (f.radius ? 1.06 : 0.93) && jumped !== j) || gate?.kind === 'jump')) {
      tap('Space');
      jumped = j;
    }
    if (
      !p.cool &&
      w.items.some(
        (a) =>
          ['chest', 'enemy'].includes(a.type) &&
          !a.taken &&
          Math.abs(a.x - p.x) < 1.9 &&
          a.d - p.d < 1.82 &&
          a.d > p.d - 0.49 &&
          a.kind !== 'spring',
      )
    )
      tap('KeyX');
    if (side) moves.add('side');
    if (ride) moves.add('ride');
    if (reverse) moves.add('reverse');
    if (p.slide) moves.add('slide');
    if (i % 6 === 0) {
      log.push([s, p.x, p.y, p.vy, edge, j].map((v) => Math.round(v * 10) / 10));
      if (log.length > 6) log.shift();
    }
    tick(s > 551 ? 1 : 2);
    if (p.checkpoint === stopAtFlag) break;
  }
  held.forEach((k) => hold(k, false));
  return {
    mode,
    ok: w.arrived,
    cause: p.dead?.type,
    s: p.d - start,
    elapsed: w.elapsed,
    log: w.arrived ? null : log,
    flag: p.checkpoint,
    moves: [...moves],
  };
}
function checkBonus() {
  const key = (code, on) => window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }));
  const tap = (k) => {
    key(k, true);
    key(k, false);
  };
  const { d, x } = w.door;
  const enterRoom = () => {
    const code = x > 0 ? 'KeyD' : 'KeyA';
    key(code, true);
    tap('Space');
    tick(80);
    key(code, false);
    tick(38);
  };
  // Reach the entrance from the adjoining causeway. Fall once, then retry from the same arch.
  p.checkpoint = 1;
  relocate(d, 0, 0);
  const deaths = p.deaths;
  enterRoom();
  if (!p.bonusRoom) return { error: 'entrance', x: p.x, d: p.d, mode };
  key('KeyD', true);
  tick(197);
  key('KeyD', false);
  if (mode !== 'death') return { error: 'pit', mode, d: p.d };
  dying(1.6);
  if (p.deaths !== deaths || p.d !== d || p.checkpoint !== 1) return { error: 'exit' };
  enterRoom();
  const floors = w.routes.filter((f) => f.start < start - 20);
  for (let i = 0; i < 1370 && p.bonusRoom && mode === 'play'; i++) {
    const j = floors.findIndex((f) => f.end >= p.d),
      f = floors[j],
      next = floors[j + 1];
    const beat = next?.phase ? w.time % 8.2 : 0;
    let hold = beat > 2.42 && beat < 7.88 && f.end - p.d < 2.1 && f.end - p.d > 1.31;
    key('KeyD', !hold);
    if (p.ground && !hold && next && f.end - p.d < 1.04) tap('Space');
    if (!p.cool) tap('KeyX');
    tick(2);
  }
  key('KeyD', false);
  return { ok: p.bonus && p.d === d && !p.bonusRoom && p.deaths === deaths, mode, d: p.d, at: p.d - vault, y: p.y };
}
function checkChests() {
  const tap = (code) => {
    for (const t of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(t, { code }));
  };
  tap('KeyC');
  tick(6);
  tap('Space');
  tick(1);
  const boost = p.vy;
  tick(18);
  tap('KeyZ');
  tick(1);
  const kick = p.dive;
  tick(142);
  const boxes = w.items.filter((a) => a.type === 'chest');
  for (const a of boxes) {
    relocate(a.d, a.x, a.y);
    p.cool = p.actionCooldown = 0;
    if (a.kind === 'iron') {
      tap('KeyX');
      tick(1);
      if (a.taken) return { error: 'steel' };
      tap('Space');
      tick(24);
      tap('KeyC');
      tick(24);
    } else {
      tap('KeyX');
      tick(2);
    }
    if (a.kind === 'fuse') {
      if (!a.timer || a.taken) return { error: 'timer' };
      relocate(a.d + 3, 0, 0);
      tick(378);
    }
    if (a.kind === 'spring' && p.vy < 14) return { error: 'spring' };
    if (!a.taken) return { error: a.kind, d: p.d, x: p.x, mode };
  }
  return { ok: p.boxes === 9 && boost > 11 && kick > 0.3 && w.revealed, boost, kick, boxes: p.boxes };
}

function checkOpponents() {
  // Exercise every enemy's own update and collision handler at contact distance.
  const species = new Set();
  w.arrived = true;
  for (const a of w.items.filter((item) => item.type === 'enemy')) {
    if (species.has(a.species)) continue;
    a.update(0);
    Object.assign(p, { x: a.x, d: a.d, y: a.y + 0.381, spin: 0.3, vy: 0, vd: 0, vx: 0, ground: false });
    interact(p.y, 0);
    if (!a.taken || mode !== 'play') throw Error('Enemy contact ' + a.species + ' ' + mode + ' ' + p.dead?.type);
    species.add(a.species);
  }
  return [...species];
}
function checkCollection() {
  // Isolated fixture for the very last objective, after the unassisted game and save tests.
  for (let id = 1; id <= 5; id++) {
    Object.assign(records[id], { relics: 7, allBoxes: true, bonus: true, perfect: true, boxes: 9 });
    const [g, s, b] = limits[id];
    if (medal(id, g) !== 3 || medal(id, s) !== 2 || medal(id, b) !== 1 || medal(id, b + 0.1) !== 0)
      throw Error('medal threshold');
  }
  delete records[6];
  if (completion(records) !== 96 || !suits(records).every(Boolean)) throw Error('progress before Aurax');
  enter(6, true);
  complete();
  winningTime = 3.54;
  display(0.03);
  if (!w.mastered || w.keyOrbit?.length !== 5 || completion(records) !== 100) throw Error('Mastery');
  mode = 'play';
  enter(0);
  w.finale = undefined;
  const seen = new Set();
  for (let i = 0; i < 4; i++) {
    cycleSuit();
    display(0.016);
    seen.add(suit);
  }
  return seen.size;
}
