import { start, vault, travelState, travelTick, follow, vaultName } from './trails.js';
import { openChest, medal, medalNames, completion, limits, suits, outfits, unlocks } from './treasure.js';
import { arena } from './aurax.js';
import { trapContact } from './heights.js';
import { initSound, soundscape, pulseSound, effect, toggle } from './audio.js';
import * as T from 'three';
import {
  V,
  PI,
  clamp,
  mix,
  resetSeed,
  shadow,
  group,
  release,
  prune,
  abs,
  min,
  max,
  sin,
  cos,
  lemon,
  gold,
  teal,
  lit,
  hoop,
} from './art.js';
import { raccoon } from './rocco.js';
import { stage, plaza, names, sunKey } from './world.js';
import { $, logo, stats, relicCount } from './ui.js';

import { particles } from './fx.js';
import { course } from './course.js';

initSound();
const canvas = $('#view');
if (!canvas.getContext('webgl2', { alpha: false, antialias: true })) $('#error').hidden = false;
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(44, 1, 0.09, 157);
const sun = new T.DirectionalLight(0xffefd0, 2.184),
  ambient = new T.HemisphereLight(0xfffaff, 0xffccb9, 1.94);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -12, right: 12, bottom: -12, top: 12, near: 1, far: 53 });
sun.shadow.mapSize.set(1536, 1536);
sun.shadow.bias = -0.00036;
sun.shadow.normalBias = 0.021;
scene.add(ambient, sun, sun.target);
const rim = new T.DirectionalLight(0xffecae, 1.344);
rim.position.set(1, 3, -5);
scene.add(rim);

let w,
  p,
  t = 0,
  records = {},
  quality = 1,
  mode = 'play',
  toastTime = 0,
  winningTime = 0,
  shake = 0;
const saveName = 'rocco-zonnesleutels-v1';
try {
  const saved = JSON.parse(localStorage.getItem(saveName));
  for (const id of [1, 2, 3, 4, 5, 6]) {
    const r = saved?.[id];
    if (r?.won === true && Number.isInteger(r.best) && Number.isInteger(r.total) && r.best >= 0 && r.best <= r.total)
      records[id] = {
        won: true,
        best: r.best,
        total: r.total,
        perfect: r.perfect === true,
        allBoxes: !!r.allBoxes,
        bonus: !!r.bonus,
        boxes: r.boxes | 0,
        trial: Number.isFinite(r.trial) && r.trial > 0 ? r.trial : null,
        version: r.version,
        legacy: r.legacy || null,
        deaths: Math.max(0, r.deaths | 0),
        relics: (r.relics | 0) & 7,
        time: Number.isFinite(r.time) ? r.time : null,
      };
  }
} catch {}
let suit = 0;
try {
  suit = Number(localStorage.getItem('rocco-suit')) || 0;
  if (!suits(records)[suit]) suit = 0;
} catch {}
let impact = 0;
const hero = raccoon(scene),
  shade = shadow(scene, 0, 0.16, 0, 1.71, 1.14);
const landing = hoop(scene, lit(0xffdf62), 0, 0, 0, 0.427, 0.022);
const keys = new Set();
let jumpBuffer = 0,
  spinBuffer = 0,
  camX = 0,
  camY = 0,
  camD = 0,
  walked = false;
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = Math.max(44, (Math.atan(0.585 / camera.aspect) * 360) / PI);
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(
    quality * Math.min(1.75, devicePixelRatio, Math.sqrt(2350000 / (innerWidth * innerHeight))),
  );
  renderer.setSize(innerWidth, innerHeight, false);
  if (w) renderer.render(scene, camera);
}
resize();
window.addEventListener('resize', resize);
function notify(message, duration = 2) {
  $('#toast').textContent = message;
  toastTime = duration;
  $('#toast').style.opacity = 1;
}
function clearKeys() {
  keys.clear();
  jumpBuffer = spinBuffer = 0;
}
let coronation = false,
  hasIntro = false;
const keysFound = () => [1, 2, 3, 4, 5].filter((id) => records[id]?.won).length;
const saveSlot = (id) => 'rocco2-flag-' + id;
function saveFlag() {
  if (!p.checkpoint || w.boss || w.trial || p.bonusRoom) return;
  try {
    const taken = w.items.flatMap((a, i) => (a.taken ? [i] : []));
    localStorage.setItem(
      saveSlot(w.id),
      JSON.stringify({
        version: 4,
        bonus: p.bonus,
        elapsed: w.elapsed,
        checkpoint: p.checkpoint,
        taken,
        deaths: p.deaths,
        damage: p.damage,
        time: w.time,
      }),
    );
  } catch {}
}
function loadFlag() {
  try {
    const r = JSON.parse(localStorage.getItem(saveSlot(w.id)));
    if (r && r.version !== 4 && Number.isInteger(r.checkpoint) && r.checkpoint > 0) r.checkpoint += 2;
    if (
      !r ||
      !w.flags[r.checkpoint - 1] ||
      !Number.isInteger(r.checkpoint) ||
      !Number.isFinite(r.time) ||
      !Array.isArray(r.taken)
    )
      return;
    p.checkpoint = r.checkpoint;
    p.damage = !!r.damage;
    p.deaths = max(0, r.deaths | 0);
    w.time = r.time;
    w.elapsed = r.elapsed || r.time;
    p.bonus = !!r.bonus;
    w.arrived = p.checkpoint > 2;
    const at = w.flags[p.checkpoint - 1];
    p.x = at.x;
    p.y = at.y;
    p.d = at.d;
    for (const f of w.flags.slice(0, p.checkpoint)) f.activate();
    for (const i of new Set(r.taken)) {
      const a = w.items[i];
      if (!a || !Number.isInteger(i) || !['coin', 'enemy', 'barrel', 'relic', 'chest'].includes(a.type)) continue;
      a.taken = true;
      if (a.type === 'chest') {
        p.boxes++;
        p.coins += a.value;
        if (a.kind === 'switch') w.revealed = true;
      }
      if (a.type === 'coin') p.coins++;
      if (a.type === 'barrel') p.coins += 3;
      if (a.number) p.relics |= 1 << (a.number - 1);
    }
    camY = p.y;
    camD = p.d;
    camX = p.x * 0.617;
    p.floor = w.floors.find((f) => under(f));
    updateCourse(0);
    notify('Verder bij vlag ' + p.checkpoint + ' · Pauzeer om opnieuw te beginnen', 2.76);
  } catch {}
}
function enter(id, restart = false, trial = false) {
  if (w) release(w.root);
  clearKeys();
  resetSeed(984 + id);
  soundscape(id);
  w = {
    scene,
    trial,
    elapsed: 0,
    camera,
    root: group(scene),
    id,
    hot: id === 2,
    boss: id === 6,
    clock: 0,
    storminess: 0,
    goal: id === 4 ? 263 : id === 5 ? 271 : 239,
    chapters: [
      [],
      ['De watervallen', 'Het apenpad', 'De zonnegrot', 'De laatste galerij'],
      ['De smelterij', 'De pershal', 'De buitenring', 'De reactorkern'],
      ['Het piratendok', 'De maanstenen', 'De smokkelkade', 'De sterrenladder'],
      ['Het molendorp', 'De hemelhaven', 'Het front', 'De laatste vlucht'],
      ['De spiegelgalerij', 'De schatkamer', 'De eclips', 'De troonzaal'],
    ][id],
    night: id === 3,
    end: id ? 245 : 5,
    flags: [],
    cores: [],
    anim: [],
    items: [],
    floors: [],
    total: 0,

    time: 0,
  };
  p = {
    x: 0,
    y: id ? 0 : 0.15,
    d: 0,
    vx: 0,
    vd: 0,
    vy: 0,
    ground: true,
    coyote: 0.12,
    spin: 0,
    cool: 0,
    squash: 0,
    hurt: 0,
    deaths: 0,
    boxes: 0,
    slide: 0,
    slam: false,
    brake: 0,
    bump: 0,
    coins: 0,
    checkpoint: 0,
    relics: 0,
    flip: 0,
    jumps: 0,
    damage: false,
    yaw: id ? PI : 0,
  };
  impact = 0;
  camX = camY = camD = shake = toastTime = 0;
  walked = false;
  $('#toast').style.opacity = 0;
  scene.background = new T.Color(0x87e1fa);
  ambient.color.set(w.hot ? 0xffdee9 : 0xe9f7ff);
  ambient.groundColor.set(w.hot ? 0xff9153 : 0xffcfb2);
  sun.color.set(w.hot ? 0xffd69f : 0xffefd0);
  rim.color.set(w.hot ? 0xff894e : 0xffefb5);
  particles(w);
  stage(w);
  if (!id) plaza(w, records);
  else if (w.boss) {
    let phase = 1;
    try {
      if (restart) localStorage.removeItem(saveSlot(id));
      const record = JSON.parse(localStorage.getItem(saveSlot(id)));
      if (record && [1, 2, 3].includes(record.phase)) {
        phase = record.phase;
        p.deaths = max(0, record.deaths | 0);
        p.damage = p.deaths > 0;
        w.time = max(0, Number(record.t) || 0);
      }
    } catch {}
    arena(w, p, phase, hit, complete, saveFight);
  } else {
    course(w);
    p.d = camD = start;
    p.floor = w.routes[0];
    if (trial) notify('Tijdrit • R voor herstart', 2.2);
    else if (restart) {
      try {
        localStorage.removeItem(saveSlot(id));
      } catch {}
    } else loadFlag();
    updateCourse(0);
  }
  prune(w.root);
  $('#runTime').hidden = !trial;
  $('#runTime').textContent = '0.00';
  $('#dress').hidden = true;
  $('#logo').classList.toggle('intro', !id && !w.finale && !hasIntro);
  w.intro = !id && !hasIntro;
  hasIntro = true;
  $('#cycle').hidden = id !== 5;
  $('#boss').hidden = $('#tactic').hidden = !w.boss;
  $('#skip').hidden = true;
  $('#track').hidden = !id || w.boss;
  $('#track').innerHTML =
    '<div id="fill"></div><span id="warning" hidden></span>' +
    w.flags.map((f) => '<i style="left:' + ((f.d - start) / (w.goal - start)) * 100 + '%"></i>').join('');
  $('#stats').classList.toggle('hub', !id);
  stats(w, p, records);
  $('#hint').style.opacity = id ? 0 : 1;
  $('#logo').classList.toggle('hide', !!id);
  $('#heading').innerHTML = id
    ? '<small>LEVEL  0' + id + '</small>' + names[id] + (w.trial ? '<small>TIJDRIT</small>' : '')
    : '';
  $('#heading').style.opacity = id && !w.boss && !p.checkpoint ? 1 : 0;
  $('#dialog').hidden = true;
  if (!id && (coronation || w.open)) {
    $('#hint').style.opacity = 0;
    if (coronation) {
      w.finale = 0;
      coronation = false;
      $('#logo').classList.add('hide');
    }
    if (w.finale === undefined) notify(records[6]?.won ? 'Aurax is verslagen!' : 'De poort van Aurax is open!', 2.5);
  }
}
function transition(id, restart = false, trial = false) {
  if (mode === 'change') return;
  mode = 'change';
  clearKeys();
  $('#dialog').hidden = true;
  $('#veil').style.opacity = 1;
  setTimeout(() => {
    enter(id, restart, trial);
    display(0);
    $('#veil').style.opacity = 0;
    mode = 'play';
    last = performance.now();
  }, 245);
}
function burst(...a) {
  w.burst(...a);
}
const yellows = [gold, lemon, 0xfffaeb],
  dust = [0xffe4ad, 0xeab072];
function saveFight(phase) {
  try {
    localStorage.setItem(saveSlot(6), JSON.stringify({ phase, t: w.time, deaths: p.deaths }));
  } catch {}
}
function respawn() {
  clearKeys();
  mode = 'play';
  $('#skip').hidden = true;
  $('#tactic').hidden = !w.boss;
  $('#toast').style.opacity = 0;
  Object.assign(p, {
    dead: null,
    slide: 0,
    slam: false,
    dive: 0,
    boost: 0,
    actionCooldown: 0,
    dived: false,
    near: 0,
    bump: 0,
    brake: 0,
    vx: 0,
    vd: 0,
    vy: 0,
    flip: 0,
    spin: 0,
    cool: 0,
    squash: 0,
    ground: true,
    coyote: 0.12,
    yaw: PI,
  });
  w.pursuit = null;
  for (const a of w.items) a.alerted = false;
  if (p.bonusRoom) {
    leaveVault(false);
    return;
  }
  if (w.boss) w.fight.reset();
  else {
    const at = w.flags[p.checkpoint - 1];
    if (w.chase) {
      w.chase.front = null;
      w.chase.next = 0;
    }
    for (const f of w.floors) {
      f.broken = false;
      f.timer = 0;
      f.g.position.y = f.homeY;
      f.y = f.homeY;
    }
    for (const c of w.cores) {
      c.spent = false;
      c.g.scale.setScalar(1);
    }
    p.x = at?.x || 0;
    p.d = at?.d ?? start;
    w.arrived = p.d >= 0;
    p.y = at?.y || 0;
    p.floor = w.floors.find((f) => under(f));
    updateCourse(0);
    notify(p.deaths % 3 === 1 ? 'Rocco  “Dat was expres!”' : at ? 'Terug bij de vlag' : 'Nog eens!', 1.14);
  }
  camX = 0.58 * p.x;
  camY = p.y;
  camD = p.d;
  shake = 0;
  soundscape(w.id);
  stats(w, p, records);
}
const seen = new Set();
function hit(type = 'enemy') {
  if (mode !== 'play') return;
  mode = 'death';
  if (!p.bonusRoom) {
    p.damage = true;
    p.deaths++;
    if (w.trial) w.elapsed += 3;
  }
  p.dead = { type, time: 0, skip: seen.has(type), x: p.x, y: Math.max(p.y, (p.floor?.y || 0) - 0.373), d: p.d };
  p.slam = false;
  p.slide = 0;
  p.dive = 0;
  p.spin = p.flip = p.vx = p.vd = 0;
  clearKeys();
  shake = 0.087;
  $('#skip').hidden = !p.dead.skip;
  $('#tactic').hidden = true;
  $('#toast').style.opacity = 0;
  effect('death-' + type);
  soundscape(8);
  if (w.boss) saveFight(w.fight.state.phase);
  else saveFlag();
  stats(w, p, records);
}
function dying(dt) {
  const a = p.dead;
  a.time += dt;
  if (a.time > 0.83 && !a.burst) {
    a.burst = true;
    burst(
      a.x,
      a.y + 1,
      a.d,
      26,
      a.type === 'magic'
        ? [0x797681, 0xbda891]
        : a.type === 'sea'
          ? [0x88faff, creamColor]
          : a.type === 'lava' || a.type === 'fire'
            ? [0x44333a, 0xff6538]
            : yellows,
      0.154,
      1.31,
    );
  }
  if (a.time >= 1.55) {
    seen.add(a.type);
    respawn();
  }
}
const creamColor = 0xffefcb;
function complete() {
  mode = 'victory';
  soundscape(7);
  $('#tactic').hidden = $('#boss').hidden = true;
  $('#toast').style.opacity = 0;
  winningTime = 0;
  clearKeys();
  p.vx = p.vd = p.vy = p.flip = p.spin = p.hurt = 0;
  p.ground = true;
  const r = records[w.id] || {};
  const old = completion(records);
  const duration = w.boss ? w.time : w.elapsed;
  records[w.id] = {
    won: true,
    best: max(r.best || 0, p.coins),
    perfect: r.perfect || !p.damage,
    deaths: min(r.deaths ?? Infinity, p.deaths),
    total: w.total,
    version: 4,
    legacy: r.legacy || (r.version !== 4 ? r.time : null),
    time: min((r.version === 4 && r.time) || Infinity, duration),
    trial: w.trial ? min(r.trial || Infinity, duration) : r.trial,
    bonus: !!(r.bonus || p.bonus),
    boxes: max(r.boxes || 0, p.boxes),
    allBoxes: !!(r.allBoxes || p.boxes === w.boxTotal),
    relics: (r.relics || 0) | p.relics,
  };
  w.mastered = old < 100 && completion(records) === 100;
  if (w.mastered) {
    w.keyOrbit = Array.from({ length: 5 }, () => {
      const k = group(w.root);
      sunKey(k);
      return k;
    });
    coronation = true;
  }
  if (
    !w.boss &&
    !r.won &&
    (keysFound() === 3 || keysFound() === 5 || (w.id >= 4 && records[4]?.won && records[5]?.won))
  )
    coronation = true;
  try {
    if (!w.trial) localStorage.removeItem(saveSlot(w.id));
    localStorage.setItem(saveName, JSON.stringify(records));
  } catch {}
  for (let i = 0; i < 3; i++) burst(p.x + i - 1, p.y + 1.6, p.d, 19, [gold, 0x1afabb, 0xff433a, lemon], 0.127, 1.54);
  stats(w, p, records);
}
function findRelic(a) {
  effect('flag');
  p.relics |= 1 << (a.number - 1);
  burst(a.x, a.y, a.d, 21, [0x57ffef, lemon, 0xffffff]);
  notify(a.type === 'barrel' ? 'Geheime schat!  ◆ + 3 munten' : 'Zonnerelict gevonden!', 1.58);
  stats(w, p, records);
}
function relocate(d, x, y) {
  Object.assign(p, {
    d,
    x,
    y,
    vx: 0,
    vd: 0,
    vy: 0,
    ground: true,
    coyote: 0.12,
    slide: 0,
    slam: false,
    brake: 0,
    bump: 0,
    spin: 0,
    flip: 0,
  });
  p.floor = w.floors.find((f) => under(f));
  camX = x * 0.61;
  camD = d;
  camY = y;
  burst(x, y + 1, d, 21, yellows);
  effect('secret');
}
function leaveVault(won) {
  p.bonusRoom = false;
  if (won) p.bonus = true;
  relocate(w.door.d, 0, 0);
  notify(won ? 'Bonusschat gevonden!' : 'Terug bij de poort • Probeer gerust opnieuw', 2);
  soundscape(w.id);
  saveFlag();
  stats(w, p, records);
}
function interact(lastY, dt) {
  if (p.bonusRoom) {
    if (p.d >= vault + 51 && p.ground) {
      leaveVault(true);
      return;
    }
  } else if (!p.bonus && Math.hypot(p.x - w.door.x, p.d - w.door.d) < 1.02 && p.ground) {
    p.bonusRoom = true;
    relocate(vault, 0, 0);
    notify('Bonus • ' + vaultName(w.id), 2.24);
    return;
  }
  if (!w.arrived && p.d >= -0.28) {
    w.arrived = true;
    p.puff = 0;
    w.time = 0;
    relocate(0, 0, 0);
    updateCourse(0);
    notify('De sleutelroute • Nog vier vlaggen', 1.45);
    return;
  }
  const flag = w.flags[p.checkpoint];
  if (flag && p.d >= flag.d - 0.41 && p.ground) {
    p.checkpoint++;
    effect('flag');
    flag.activate();
    saveFlag();
    notify('Vlag ' + p.checkpoint + ' / ' + w.flags.length + '  ·  ' + w.chapters[p.checkpoint - 1], 1.9);
    burst(flag.x, flag.y + 0.43, flag.d, 18, [teal, lemon, 0xffffff]);
  }
  for (const a of w.items) {
    if (a.taken || abs(p.d - a.d) > 9) continue;
    if (a.type === 'chest') {
      if (openChest(w, p, a, notify, hit)) {
        stats(w, p, records);
        shake = 0.076;
        impact = 0.034;
      }
      if (mode !== 'play') return;
      continue;
    }
    if (a.type === 'beam') {
      if (abs(p.d - a.d) < 0.416 && abs(p.x - a.x) < a.width + 0.125) {
        const h = p.y - a.y;
        if (a.kind === 'jump' ? h < 0.538 : !p.slide && h < 1.663) return hit(a.kind === 'jump' ? 'spike' : 'crush');
      }
      continue;
    }
    if (a.type === 'trap') {
      const danger = trapContact(a, p, dt);
      if (danger) return hit(a.kind === 'wheel' ? 'wheel' : danger);
      continue;
    }
    if (a.shot && abs(p.x - a.x) < 0.49 && abs(p.d - a.targetD) < 0.496 && p.y - a.y < 1.097 && p.y - a.y > -0.6) {
      if (a.species === 'oracle') return hit('magic');
      p.x += dt * 4.86 * (p.x < a.x ? -1 : 1);
    }
    if (abs(p.d - a.d) > (a.fire ? 3.11 : 1.73)) continue;
    const dx = p.x - a.x,
      dz = p.d - a.d,
      dist = Math.hypot(dx, dz),
      dy = p.y - a.y;
    if (a.type === 'key') {
      if (dist < 1.46 && dy > -0.43 && dy < 2.283 && p.ground) {
        a.taken = true;
        a.g.visible = false;
        complete();
        return;
      }
    } else if (a.type === 'coin') {
      if (dist < 0.923 && dy > -2.173 && dy < 0.941) {
        p.coins++;
        effect('coin');
        a.taken = true;
        burst(a.x, a.y, a.d, 6, yellows, 0.081, 0.71);
        stats(w, p, records);
      }
    } else if (a.type === 'relic') {
      if (dist < 0.872 && dy > -1.87 && dy < 1.251) {
        a.taken = true;
        findRelic(a);
      }
    } else if (a.type === 'crusher') {
      if (a.live && abs(dx) < a.width + 0.145 && abs(dz) < 1.17 && dy > -0.54 && dy < 2.187) return hit('crush');
    } else if (a.type === 'enemy' || a.type === 'barrel') {
      const foe = a.type === 'enemy',
        top = a.top ?? (foe ? 0.917 : 1.088);
      if (a.live && a.fire && dz < -0.92 && dz > -3.1 && abs(dx) < 0.452 && dy < 0.92 && dy > -0.51)
        return hit('fire');
      if (dy < (a.bottom || 0) - 0.716 || dy > top + 0.172) continue;
      const stomp = p.vy < 0 && lastY - a.y >= top - 0.24 && dist < 0.894;
      if (((p.spin > 0 || p.slide || p.slam) && dist < 1.623) || stomp) {
        a.taken = true;
        a.g.visible = false;
        burst(a.x, a.y + 0.57, a.d, 16, foe ? [0xff5523, lemon, 0xffffff] : [gold, 0xb35a34, teal], 0.16);
        shake = 0.058;
        impact = 0.039;
        effect(foe ? 'foe-' + (a.species || w.id) : 'wood');
        if (!foe) {
          p.coins += 3;
          stats(w, p, records);
          if (a.number) findRelic(a);
          else notify('+3 munten', 0.779);
        }
        if (stomp && !p.slam) {
          p.vy = 8.83;
          p.ground = false;
          p.coyote = 0;
        }
      } else if (dist < (foe ? 0.838 : 0.74)) {
        if (foe)
          return hit(
            a.species === 'bloom' ? 'plant' : a.species === 'shade' || a.species === 'ghost' ? 'magic' : 'enemy',
          );
        else {
          const r = 0.745 / max(0.001, dist);
          p.x = a.x + dx * r;
          p.d = a.d + dz * r;
        }
      }
    } else if (a.type === 'saw') {
      if (dist < 1.076 && abs(dz) < 0.482 && dy < 1.487 && dy > -0.71) return hit('saw');
    } else if (abs(dx) < a.width + 0.183 && abs(dz) < 0.703 && dy > -0.667) {
      if (a.type === 'jet' ? a.live && dy < 1.83 : dy < 0.654) return hit(a.type === 'jet' ? 'fire' : 'spike');
    }
  }
}
function updateCourse(dt) {
  // The palace clock freezes for one second every six seconds. Light gates keep their own beat.
  w.clock = w.id === 5 ? w.time - Math.floor(w.time / 6) - max(0, (w.time % 6) - 5) : w.time;
  if (w.id === 4)
    w.storminess =
      p.d < 0
        ? clamp((p.d - start - 361) / 94, 0, 1) * clamp(-p.d / 37, 0, 1)
        : clamp((p.d - 122) / 65, 0, 1) * clamp((264 - p.d) / 26, 0, 1);
  if (w.id === 5 && !w.told && p.d > 26) {
    w.told = true;
    notify('Zon en maan wisselen • Let op de vijf lichtjes', 2.52);
  }
  for (const a of w.items)
    if (a.timer && !a.taken && a.type === 'chest') {
      const before = Math.ceil(a.timer);
      a.timer -= dt;
      if (Math.ceil(a.timer) < before && a.timer > 0) effect('fuse');
      if (a.timer <= 0) {
        effect('thunder');
        openChest(w, p, a, notify, hit);
        stats(w, p, records);
        shake = 0.112;
      }
    }
  if (mode !== 'play') return;
  const chase = w.chase;
  if (chase) {
    if (chase.front === null && p.d >= chase.start) {
      chase.front = chase.start - 8;
      notify(
        w.id === 4
          ? 'Storm op komst! Rennen!'
          : w.hot
            ? 'Kettingreactie! Blijf rennen!'
            : 'De tempel stort in! Rennen!',
        1.54,
      );
    }
    if (chase.front !== null) {
      chase.front += dt * chase.speed;
      if (chase.front > p.d && p.d < w.goal - 7) {
        hit(w.id === 4 ? 'wind' : w.hot ? 'fire' : 'crush');
        return;
      }
      if (p.d < w.goal - 7 && w.time >= (chase.next || 0)) {
        chase.next = w.time + 0.193;
        const sign = sin(w.time * 16) > 0 ? 1 : -1;
        if (!w.hot) burst(sign * 4.186, 4.87, p.d + 6, 10, [0xd8965d, 0x64404a, 0xd4a785], 0.237, 0.714, -5.7);
        burst(sign * 1.987, 0.22, Math.max(chase.front, p.d - 1.771), 12, w.hot ? yellows : dust, 0.239, 1.411);
        if (p.d - chase.front < 5.4) shake = 0.078;
      }
      if (w.hot)
        for (const core of w.cores) {
          if (!core.spent && core.d < Math.max(chase.front, p.d + 4.31 + (core.s > 0 ? 1.617 : 0))) {
            core.spent = true;
            core.g.scale.setScalar(0.001);
            burst(core.g.position.x, 1.56, core.d, 31, [0xff5418, lemon, 0xff9631], 0.32, 2.2);
            shake = 0.091;
          }
        }
    }
  }
  for (const f of w.floors) {
    if (f.phase) {
      const on = w.time % 8.2 < 4.1 === (f.phase === 'sun');
      f.missing = !on;
      f.g.position.y = f.y - (on ? 0 : 15);
      f.g.scale.y = on ? 1 : 0.001;
    }
    if (f.travel) {
      const x = f.base + sin(w.clock * (f.freq || 1.04)) * f.travel;
      if (p.ground && p.floor === f) p.x += x - f.x;
      f.g.position.x = f.x = x;
    }
    if (f.rise) {
      const y = f.homeY + f.rise * sin(w.time * 1.912 + f.start);
      if (p.ground && p.floor === f) p.y += y - f.y;
      f.g.position.y = f.y = y;
    }
    if (f.fragile) {
      if (!f.timer && p.ground && p.floor === f) f.timer = w.time;
      if (f.timer) {
        const age = w.time - f.timer;
        f.broken = age > 2.36;
        f.g.position.y = f.y + (f.broken ? -min(12, 21 * (age - 2.36) ** 2) : 0.035 * sin(age * 34));
        if (age > 5.74) {
          f.broken = false;
          f.timer = 0;
          f.g.position.y = f.y;
        }
      }
    }
    if (f.kind === 'sun' || f.kind === 'moon') {
      const beat = (w.time + (f.kind === 'moon' ? 4.1 : 0)) % 8.2;
      f.missing = beat >= 4.1;
      f.g.position.y = f.y - (f.missing ? 16 : 0);
      f.g.scale.y = f.missing ? 0.001 : 1;
      f.ticks.forEach((v, i) => (v.visible = f.missing ? sin(w.time * 9) > 0 : i < (4.1 - beat) / 0.82));
    }
    if (f.kind === 'boat') {
      const y = f.homeY + 0.13 * sin(w.time * 2.35 + f.start);
      if (p.ground && p.floor === f) p.y += y - f.y;
      f.g.position.y = f.y = y;
    }
    if (f.omega) {
      f.g.rotation.y = w.clock * f.omega;
      if (p.ground && p.floor === f) {
        const dx = p.x - f.x,
          dz = p.d - (f.start + f.end) / 2,
          angle = (w.id === 5 && w.time % 6 > 5 ? 0 : dt) * f.omega;
        p.x += dx * (cos(angle) - 1) - dz * sin(angle);
        p.d += dz * (cos(angle) - 1) + dx * sin(angle);
      }
    }
    if (f.kind === 'phase') {
      const beat = (w.time + f.start * 0.337) % 5.2;
      f.missing = beat >= 4.21;
      f.g.scale.y = f.missing ? 0.001 : 1;
      f.ghost.visible = f.missing;
      f.ghost.rotation.z = 0.271 * sin(w.time * 5);
      f.g.position.y = f.y - (f.missing ? 4.1 : 0);
      if (beat > 3.32 && !f.missing) f.g.position.y += 0.028 * sin(44 * w.time);
      f.ticks.forEach((v, i) => {
        v.visible = f.missing ? sin(w.time * 12) > 0 : i < (4.21 - beat) / 0.842;
      });
    }
    if (f.kind === 'crack' || f.kind === 'blast' || f.kind === 'escape') {
      const depth = chase.front === null ? -100 : Math.max(chase.front, p.d - 3.68) - f.end;
      if (depth > -2 && !f.broken) {
        f.g.position.y = f.y + 0.048 * sin(w.time * 47);
      }
      if (depth > 0) {
        if (!f.broken) {
          burst(f.x, f.y, f.end, 26, w.hot ? yellows : dust, 0.31, 1.78);
          shake = 0.107;
        }
        f.broken = true;
        f.g.position.y = f.y - min(14, depth * depth * 0.625);
      }
    }
  }
  for (const a of w.items)
    if (!a.taken && abs(a.d - p.d) < 38) {
      if (a.d - p.d < 7.8 && a.d > p.d && !a.alerted && ['beam', 'saw', 'trap', 'crusher', 'jet'].includes(a.type)) {
        effect('warning');
        a.alerted = true;
      }
      const before = a.live;
      if (a.update) a.update(a.type === 'trap' && a.kind !== 'bolt' ? w.clock : w.time);
      if (!before && a.live && abs(p.d - a.d) < 9) effect(a.kind === 'bolt' ? 'thunder' : 'gear');
      if (a.ride) a.x = a.ride.x;
    }
}
function under(f, margin = 0) {
  if (f.missing || f.broken) return false;
  if (f.radius) return Math.hypot(p.x - f.x, p.d - (f.start + f.end) / 2) <= f.radius + margin;
  return abs(p.x - f.x) <= f.width / 2 + margin && p.d >= f.start - margin && p.d <= f.end + margin;
}
const pressed = (...a) => Number(a.some((k) => keys.has(k)));
function physics(dt) {
  if (w.trial && !walked && !keys.size && !jumpBuffer && !spinBuffer && !p.slide) return;
  w.time += dt;
  w.elapsed += dt;
  const travel = w.routes ? travelState(w, p) : {};
  if (w.routes && p.d < 0) travelTick(w, p, dt, hit, notify);
  if (mode !== 'play') return;
  if (w.id && !w.boss) updateCourse(dt);
  if (mode !== 'play') return;
  if (w.night && !w.moonHint && p.d >= 69 && p.d < 72) {
    notify('De lichtjes tellen af tot het platform verdwijnt', 2.4);
    w.moonHint = true;
  }
  p.rebound = max(0, (p.rebound || 0) - dt);
  p.flip = max(0, p.flip - dt);
  p.hurt = max(0, p.hurt - dt);
  p.cool = max(0, p.cool - dt);
  p.spin = max(0, p.spin - dt);
  p.squash = max(0, p.squash - 6 * dt);
  shake = max(0, shake - 0.71 * dt);
  let x = pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft'),
    d = pressed('KeyW', 'ArrowUp') - pressed('KeyS', 'ArrowDown');
  if (travel.side) {
    d = d || x;
    x = 0;
  }
  if (travel.reverse) x = -x;
  if (travel.ride) d = 1;
  for (const k of ['slide', 'dive', 'brake', 'bump', 'near', 'actionCooldown', 'land', 'boost'])
    p[k] = max(0, (p[k] || 0) - dt);
  if (p.vd * d < -4 || p.vx * x < -4) p.brake = 0.28;
  if (p.slide && !x && !d) {
    x = sin(p.yaw);
    d = -cos(p.yaw);
  }
  if (p.slam) {
    x = 0;
    d = 0;
  }
  const speed = (p.slide ? 9.12 : pressed('KeyV') ? 3.06 : w.id ? 6.96 : 5.12) / max(1, Math.hypot(x, d));
  if (!walked && (x || d || jumpBuffer || spinBuffer || p.slide)) {
    walked = true;
    $('#logo').classList.add('hide');
    $('#hint').style.opacity = 0;
    if (!w.id) notify('Loop door een poort om te beginnen', 2.3);
  }
  const accel = 1 - Math.exp(-dt * (p.ground ? 22 : 14));
  p.vx = mix(p.vx, x * speed, accel);
  p.vd = mix(p.vd, travel.ride ? 10.3 : d * speed, accel);
  if (x || d) {
    const a = Math.atan2(x, -d) - p.yaw;
    p.yaw += Math.atan2(sin(a), cos(a)) * (1 - Math.exp(-dt * 21));
  }
  if (p.ground) p.coyote = 0.119;
  else p.coyote = max(0, p.coyote - dt);
  if (jumpBuffer > 0 && p.coyote > 0) {
    p.vy = p.slide ? 11.98 : 10.26;
    if (p.slide) {
      p.boost = 0.72;
      effect('leap');
      p.slide = 0;
    }
    effect(p.floor?.updraft ? 'gust' : 'jump');
    if (++p.jumps % 3 === 0 && Math.hypot(p.vx, p.vd) > 2.6) p.flip = 0.669;
    p.ground = false;
    p.coyote = jumpBuffer = 0;
    burst(p.x, p.y + 0.049, p.d, 5, dust, 0.07, 0.45);
  }
  if (spinBuffer > 0 && p.cool <= 0) {
    p.spin = 0.42;
    effect('spin');
    p.cool = 0.543;
    spinBuffer = 0;
    burst(p.x, p.y + 0.75, p.d, 7, yellows, 0.064, 0.94);
  }
  jumpBuffer = max(0, jumpBuffer - dt);
  spinBuffer = max(0, spinBuffer - dt);
  p.x += dt * p.vx;
  p.d += dt * (p.vd + (p.ground ? p.floor?.belt || 0 : 0));
  const lastY = p.y,
    wasOn = p.ground;
  p.vy -= dt * 25.4;
  if (p.floor?.updraft && !p.slam && p.vy < 0.45 && pressed('Space') && p.d < p.floor.end + 2)
    p.vy = max(p.vy, -0.642);
  p.y += p.vy * dt;
  p.ground = false;
  if (w.boss) {
    const y = w.fight.floor(p.x, p.d);
    if (y !== null && p.vy <= 0 && lastY >= y - 0.03 && p.y <= y) {
      p.y = y;
      p.ground = true;
      p.floor.y = y;
    }
    if (p.y < -1.32) return hit('pit');
    w.fight.tick(dt);
    if (mode !== 'play') return;
  } else if (w.id) {
    for (const f of w.floors)
      if (under(f, 0.152) && lastY >= f.y - 0.004 && p.y <= f.y && p.vy <= 0) {
        p.y = f.y;
        p.ground = true;
        p.floor = f;
        break;
      }
    if (p.y < max(-1.61, (p.floor?.y || 0) - 3.36)) {
      return hit(p.slam ? 'plunge' : w.hot ? 'lava' : w.night ? 'sea' : w.id === 4 && p.d > 147 ? 'wind' : 'pit');
    }
    if (p.ground && p.floor.kind === 'bridge')
      p.x = clamp(p.x, p.floor.x - p.floor.width / 2 + 0.24, p.floor.x + p.floor.width / 2 - 0.24);
  } else {
    p.x = clamp(p.x, -11.43, 11.43);
    p.d = clamp(p.d, -0.59, 10.48);
    if (abs(p.x) >= 11.42 && x * p.x > 0) p.bump = 0.32;
    const gate = w.gates.find(([id, x, d]) => Math.hypot(p.x - x, p.d - d) < 1.531);
    const limit = 10.21 - 0.049 * p.x * p.x;
    p.d = min(p.d, limit);
    const y = Math.hypot(p.x, p.d) < 1.852 ? 0.15 : 0.045;
    if (p.y <= y) {
      p.y = y;
      p.ground = true;
    }
    // A solid pedestal keeps Rocco outside the guardian while leaving the portal paths free.
    if (abs(abs(p.x) - 5.24) < 0.86 && abs(p.d - 1.66) < 0.937 && p.y < 1.38) {
      if (abs(abs(p.x) - 5.24) > abs(p.d - 1.66) + 0.083)
        p.x = Math.sign(p.x) * (5.24 + Math.sign(abs(p.x) - 5.24) * 0.86);
      else p.d = p.d > 1.66 ? 2.597 : 0.723;
      p.bump = 0.217;
    }
    const shrine = abs(abs(p.x) - 5.24) < 1.36 && p.d < 2.1 ? Math.sign(p.x) : 0;
    if (shrine && shrine !== w.shrine) notify(shrine < 0 ? 'E • Kleedkamer' : 'E • Trofeeën', 2.24);
    w.shrine = shrine;
    if (gate) transition(gate[0]);
    else if (!w.open && p.d > 8.6 && abs(p.x - 2.445) < 1.27 && toastTime <= 0)
      notify('Haal de sleutels van Stormtoppen en het Eclipspaleis', 2.3);
  }
  if (p.ground) {
    p.flip = 0;
    if (!wasOn && p.vy < -3.5) {
      p.squash = 1;
      if (
        p.floor?.start != null &&
        max(abs(p.x - p.floor.x) - p.floor.width / 2, p.floor.start - p.d, p.d - p.floor.end) > -0.22
      )
        p.near = 1.09;
      p.land = min(0.38, -p.vy * 0.024);
      if (p.slam) {
        impact = 0.067;
        shake = 0.167;
        effect('slam');
        burst(p.x, p.y + 0.244, p.d, 27, [gold, creamColor, 0x243049], 0.18, 1.22);
      } else effect('land');
      burst(p.x, p.y + 0.036, p.d, 6, dust, 0.086, 0.491);
    }
    p.vy = 0;
  }
  if (w.id && !w.boss) interact(lastY, dt);
  if (mode !== 'play') return;
  if (p.ground) {
    p.slam = false;
    p.dived = false;
    p.dive = 0;
  }
  if (p.ground && (x || d) && w.time > (p.puff || 0)) {
    p.puff = w.time + 0.168;
    const floor = p.floor;
    const material = w.hot
      ? 'metal'
      : w.night || ['root', 'ship', 'plank', 'bridge', 'log'].includes(floor?.kind)
        ? 'woodstep'
        : w.id === 1
          ? 'grass'
          : 'stone';
    const flakes =
      travel.ride && w.night
        ? [0x55ffff, creamColor]
        : w.hot
          ? yellows
          : material === 'grass'
            ? [0x6ab331, 0xc0e444]
            : dust;
    effect(travel.ride && w.night ? 'splash' : material);
    burst(
      p.x,
      p.y + 0.034,
      p.d - 0.08,
      p.slide || travel.ride ? 6 : 2,
      flakes,
      p.slide ? 0.097 : 0.054,
      p.slide ? 0.66 : 0.291,
    );
  }
}
const dawn = new T.Color(0xab4162),
  daylight = new T.Color(0xfff5ec),
  sand = new T.Color(0xffcc9a),
  blueSky = new T.Color(0xade9ff);
const caveColor = new T.Color(0x4d3852),
  torchColor = new T.Color(0xff732c);
function display(dt) {
  t += dt;
  const camSpeed = 1 - Math.exp(-dt * 8.9),
    hub = !w.id;
  const distance = hub
    ? Math.hypot(abs(p.x) - 8.98, 10.628 - p.d)
    : w.boss
      ? Math.hypot(p.x, p.d - 4.85)
      : w.items.reduce(
          (r, a) =>
            a.taken || !['jet', 'trap', 'crusher', 'beam', 'saw'].includes(a.type) ? r : min(r, abs(a.d - p.d)),
          w.night ? abs(p.y) + 1.4 : w.id === 1 ? abs(((p.d - start + 15) % 30) - 15) : 10,
        );
  pulseSound(
    w.time,
    w.hunter?.visible ||
      w.chase?.front != null ||
      (w.boss && w.fight.state.phase === 3) ||
      (w.id === 5 && p.d > 203),
    distance,
  );
  camX = mix(camX, p.x * (hub ? 0.742 : 0.617), camSpeed);
  camY = mix(camY, hub ? 0 : (p.floor?.y || 0) + clamp((p.y - p.floor?.y) * 0.156, 0, 0.391), camSpeed);
  camD = mix(camD, p.d * (hub ? 0.721 : 1), 1 - Math.exp(-dt * 14));
  const win = mode === 'victory' || mode === 'won',
    reveal = win ? clamp(winningTime / 0.872, 0, 1) : 0;
  const final = w.finale !== undefined ? sin((w.finale * PI) / 4.42) : 0;
  const chase = w.chase?.front != null ? clamp((p.d - 190) / 8, 0, 1) * clamp((w.goal - 4 - p.d) / 7, 0, 1) : 0;
  const climb = w.night ? clamp((p.d - 182) / 15, 0, 1) : 0;
  const z = hub
      ? 15.812 + final * 0.68 - min(4.111, Math.hypot(camX, camD) * 0.47)
      : 8.61 + chase * 0.716 - reveal * 3.13,
    y = hub ? 6.37 + final * 0.373 : 6.44 + 0.418 * chase - 0.276 * climb - reveal * 3.485;
  const dark =
    w.id === 1 ? (p.bonusRoom ? 0.88 : clamp((p.d - 112) / 14, 0, 1) * clamp((w.goal - 4 - p.d) / 14, 0, 1)) : 0;
  ambient.intensity = w.night ? 1.31 : 1.94 - 0.753 * dark;
  sun.intensity = w.night ? 1.73 : 2.184 - dark * 0.976;
  rim.intensity = w.night ? 1.92 : 1.344;
  if (w.night) {
    ambient.color.set(0xd0ceff);
    ambient.groundColor.set(0x9356c2);
    sun.color.set(0xffebcb);
    rim.color.set(0x6bbaff);
  } else if (w.id === 1) {
    w.scene.fog.color.set(0x9de8e9).lerp(caveColor, dark);
    rim.color.set(0xffefb5).lerp(torchColor, dark);
  }
  if (!hub && !w.boss) {
    $('#fill').style.transform =
      'scaleX(' + clamp(((p.bonusRoom ? w.door.d : p.d) - start) / (w.goal - start), 0, 1) + ')';
    const front = w.chase?.front;
    const warning = $('#warning');
    warning.hidden = front == null || p.d >= w.goal - 7 || (toastTime > 0 && p.d - front > 5.4);
    if (!warning.hidden) {
      const label =
        (w.id === 4 ? 'Storm' : w.hot ? 'Oververhitting' : 'Instorting') +
        ' op ' +
        Math.ceil(max(0, p.d - front)) +
        ' m';
      if (label !== warning.textContent) warning.textContent = label;
      warning.classList.toggle('danger', p.d - front < 5.4);
    }
  }
  if (final) {
    w.orrery.rotation.z = w.finale * ((4 * PI) / 4.42);
    w.orrery.scale.setScalar(0.85 + final * 0.132);
    if (w.finale > (w.flare || 0)) {
      w.flare = w.finale + 0.244;
      burst(
        sin(10 * w.finale) * 4.628,
        2.4 + sin(w.finale * 4) * 1.336,
        4.52,
        20,
        [lemon, gold, 0x3aeaea],
        0.141,
        1.416,
      );
    }
  } else if (hub) {
    w.orrery.rotation.z = 0;
    w.orrery.scale.setScalar(0.85);
  }
  const sweep = final * sin((w.finale || 0) * 1.42) * 2.34;
  camera.rotation.order = 'YXZ';
  camera.rotation.y = Math.atan2(sweep, z + 4.19);
  camera.position.set(camX + sweep + shake * sin(t * 99), camY + y + shake * cos(t * 131), z - camD);
  camera.rotation.x = hub
    ? -0.168 - camD * 0.031 + final * 0.008
    : mix(w.night || w.hot ? -0.362 : -0.404, -0.235, reveal) + climb * 0.029 + chase * 0.019;
  camera.rotation.z = chase * sin(w.time * 3) * 0.008;
  if (hub) camera.rotation.x = -0.214 - camD * 0.019;
  if (w.id >= 4) {
    const light = w.id === 4 ? 1 - w.storminess : w.sunrise || 0;
    ambient.color.set(0xddcdff).lerp(daylight, light);
    ambient.groundColor.set(0x935ca3).lerp(sand, light);
    ambient.intensity = 1.53 + light * 0.43;
    sun.color.set(0xffb98a).lerp(daylight, light);
    rim.color.set(0xff4169).lerp(daylight, light);
    w.scene.fog.color.set(w.id === 4 ? 0x665989 : 0x923458).lerp(blueSky, light);
    if (w.id === 5) {
      const cycle = $('#cycle'),
        moon = w.time % 8.2 >= 4.1,
        frozen = w.time % 6 > 5;
      cycle.hidden = win;
      cycle.classList.toggle('moon', moon);
      cycle.querySelector('b').style.transform = 'scaleX(' + (1 - (w.time % 4.1) / 4.1) + ')';
      const label = frozen ? 'Tijdstop' : moon ? 'Maan' : 'Zon';
      const span = cycle.querySelector('span');
      if (span.textContent !== label) span.textContent = label;
      const lightPhase = clamp(0.5 + sin((w.time * PI) / 4.1) * 1.69, 0, 1);
      ambient.intensity = 1.168 + 0.602 * lightPhase;
      sun.intensity = 1.711 + 0.613 * lightPhase;
      sun.color.set(0xa6b9ff).lerp(sand, lightPhase);
      rim.color.set(0x54faff).lerp(torchColor, lightPhase);
      w.scene.fog.color.set(0x3e3063).lerp(dawn, lightPhase);
    }
    if (w.boss) {
      if (!win) {
        const { phase, change } = w.fight.state;
        const flash = max(0, 1 - (w.time - change) / 1.69);
        ambient.intensity = 1.72 - 0.11 * phase + flash;
        rim.color.set([0, 0xffd758, 0x44faff, 0xff2263][phase]);
        rim.intensity = 1.58 + 0.42 * phase + flash;
        w.scene.fog.color.set([0, 0x923458, 0x32527c, 0x561d54][phase]);
      }
      const end = win ? clamp(winningTime / 1.76, 0, 1) : 0;
      camera.position.set(camX * 0.477 * (1 - end), mix(12.991, 3.519, end), mix(15.68, 6.661 - camD, end));
      camera.rotation.set(mix(-0.668, -0.291, end), 0, 0, 'YXZ');
      if (win) {
        const arc = sin(end * PI) * 2.71;
        camera.position.x += arc;
        camera.rotation.y = (0.264 * arc) / 2.71;
      }
    }
  }
  if (!hub && !w.boss && !win) {
    const depth = [0, 93, 142, 40, 65, 112][w.id],
      pan = clamp(1 - abs(camD - depth) / 11, 0, 1);
    camera.position.x += pan * 4.21;
    camera.rotation.y += pan * 0.381;
  }
  if (w.routes && !win) follow(w, p, camD, camY, camX);
  if (w.intro && !walked && mode === 'play') {
    const close = 1 - clamp((w.time - 1) / 1.44, 0, 1);
    camera.position.set(1.33 * close, 6.37 - 4 * close, 15.812 - 9.17 * close);
    camera.rotation.x = -0.214 + 0.14 * close;
  }
  w.focus = p.d;
  sun.target.position.set(0, 0, -Math.round((camD + (hub ? 3 : 6)) * 16) / 16);
  sun.position.copy(sun.target.position).add(V(-9, 15, 7));

  if (win && w.keyOrbit) {
    const u = clamp(winningTime / 2.63, 0, 1);
    w.keyOrbit.forEach((k, i) => {
      const a = i * PI * 0.4 + u * PI * 2 + winningTime * 0.37;
      k.scale.setScalar(0.451 * u);
      k.position.set(p.x + sin(a) * (4.1 - 2.37 * u), p.y + 2.42 + cos(a) * 1.13, p.d * -1 - 0.89);
      k.rotation.y = sin(a) * 0.482;
      k.rotation.z = -a;
    });
  }
  if (win && w.mastered && winningTime >= (w.confetti || 0)) {
    w.confetti = winningTime + 0.129;
    const a = winningTime * 6;
    burst(
      p.x + sin(a) * 2.22,
      p.y + 2.416 + cos(a * 3),
      p.d + cos(a) * 1.6,
      14,
      [gold, lemon, 0x3cfff2, 0xff5d7a],
      0.172,
      1.9,
    );
  }
  if (win) {
    const a = -p.yaw;
    p.yaw += Math.atan2(sin(a), cos(a)) * (1 - Math.exp(-dt * 9));
  }
  if (w.boss && win) {
    w.fight.ending(winningTime);
    p.floor.y = 0;
    p.x = 0;
    p.y = 0;
    p.d = 1.9 - max(0, winningTime - 4.113) * 1.823;
  }
  hero.actor.position.set(
    p.x,
    p.y +
      (win && w.id === 1 ? abs(sin(winningTime * 6)) * 0.591 : win && w.hot ? 0.113 * abs(sin(winningTime * 5)) : 0),
    -p.d,
  );
  hero.actor.rotation.set(0, p.yaw, 0);
  hero.actor.scale.setScalar(1);
  const target = w.items.find(
    (a) =>
      !a.taken && (a.type === 'chest' || a.type === 'enemy' || a.type === 'relic') && a.d > p.d && a.d - p.d < 5,
  );
  hero.pose(t, dt, min(1, Math.hypot(p.vx, p.vd) / 6), p.vy, p.ground, p.spin, p.squash, p.hurt, win || !!final, {
    id: w.id,
    player: p,
    suit,
    mastered: w.mastered,
    focus: target ? (p.x - target.x) * 0.5 : 0,
    intro: w.intro && !walked ? w.time : 99,
    dead: p.dead,
    alert:
      win || p.dead
        ? 0
        : w.boss
          ? w.fight.state.lock
            ? 1
            : 0
          : w.items.reduce(
              (v, a) => (a.type === 'enemy' && !a.taken && a.d > p.d ? max(v, clamp((5 - a.d + p.d) / 3, 0, 1)) : v),
              0,
            ),
    perfect: records[w.id]?.perfect,
    flip: p.flip,
    wind: w.id === 4 ? true : w.hot ? p.d > 134 && p.d < 181 : !hub && p.d > 67 && p.d < 119,
    stumble: p.rebound || 0,
    falling: !win && p.y < (p.floor?.y || 0) - 0.396,
    celebrate: winningTime,
  });
  const floor = w.boss
    ? w.fight.floor(p.x, p.d)
    : hub
      ? Math.hypot(p.x, p.d) < 1.9
        ? 0.158
        : 0.044
      : w.floors.find((f) => under(f) && p.y >= f.y - 0.19)?.y;
  shade.visible = floor != null && !p.dead;
  landing.visible = !hub && !p.ground && shade.visible;
  shade.position.set(p.x, (floor || 0) + 0.039, -p.d);
  landing.position.copy(shade.position);
  for (const fn of w.anim) fn(t, dt);

  if (w.id && w.time > 1.527) $('#heading').style.opacity = 0;
  if (toastTime > 0 && (toastTime -= dt) <= 0) {
    $('#toast').style.opacity = 0;
    if (!walked && !w.id) $('#hint').style.opacity = 1;
  }
  if (!hub) {
    // Avoid submitting distant set pieces hidden by the atmospheric fog.
    const backward = w.id === 1 && p.d >= start + 364 && p.d < start + 471;
    for (const obj of w.root.children) {
      if (obj.userData.range !== undefined) {
        const ahead = obj.userData.range - camD;
        obj.visible = ahead >= (backward ? -42 : (obj.userData.near ?? -13)) && ahead <= (obj.userData.far ?? 34);
      }
    }
    for (const a of w.items) {
      if (a.g) a.g.visible = !a.taken && a.d - camD < 32 && a.d - camD > (a.type === 'crusher' ? -1.35 : -6);
    }
  }
  if (w.trial) $('#runTime').textContent = w.elapsed.toFixed(2) + ' s';
  renderer.render(scene, camera);
  performanceHud(frameInterval || dt);
}

let frameCost = 0,
  frameCount = 0,
  frameInterval = 0;
function performanceHud(dt) {
  const out = $('#perf');
  if (out.hidden || !dt) return;
  frameCost += dt;
  frameCount++;
  if (frameCost < 0.38 && out.textContent) return;
  const info = renderer.info,
    ms = (frameCost * 1000) / frameCount;
  const heap = performance.memory ? '  ' + Math.round(performance.memory.usedJSHeapSize / 1048576) + ' MB JS' : '';
  out.textContent =
    Math.round(1000 / ms) +
    ' fps   ' +
    ms.toFixed(1) +
    ' ms   ×' +
    renderer.getPixelRatio().toFixed(2) +
    '\n' +
    info.render.calls +
    ' draws   ' +
    info.render.triangles +
    ' tris\n' +
    info.memory.geometries +
    ' geo   ' +
    info.memory.textures +
    ' tex' +
    heap;
  frameCost = frameCount = 0;
}
function cycleSuit() {
  const available = suits(records);
  do {
    suit = (suit + 1) % outfits.length;
  } while (!available[suit]);
  try {
    localStorage.setItem('rocco-suit', String(suit));
  } catch {}
  $('#dress').textContent = 'O  ·  ' + outfits[suit] + '  ›';
  if (mode === 'paused') display(0.016);
  else
    notify(available.filter(Boolean).length > 1 ? outfits[suit] : 'Win een bonuskamer voor je eerste outfit', 1.72);
}
function recordTable() {
  return (
    '<table><tr><th>Wereld</th><td>Munten</td><td>◆</td><td>Kisten</td><td>Tijdrit</td></tr>' +
    [1, 2, 3, 4, 5]
      .map((i) => {
        const r = records[i];
        return (
          '<tr><th>' +
          (r?.perfect ? '★ ' : '') +
          names[i] +
          (r?.bonus ? ' ✦' : '') +
          '</th>' +
          (r
            ? '<td>' +
              r.best +
              '/' +
              r.total +
              '</td><td>' +
              relicCount(r.relics) +
              '</td><td>' +
              (r.boxes || 0) +
              '/9</td><td>' +
              (r.trial ? r.trial.toFixed(1) + 's ' + medalNames[medal(i, r.trial)] : '—') +
              '</td>'
            : '<td colspan="4">—</td>') +
          '</tr>'
        );
      })
      .join('') +
    '</table><strong>' +
    completion(records) +
    '% · ' +
    (records[6]?.won ? 'Aurax verslagen' : w.open ? 'Aurax wacht' : 'Haal sleutel 4 en 5 voor Aurax') +
    '</strong><br>★ Foutloos · ✦ Bonus · O Outfit<br>' +
    (unlocks[suits(records).indexOf(false)]?.replace(/^/, 'Volgende outfit · ') || 'Alle outfits vrijgespeeld')
  );
}
function dialog(win) {
  clearKeys();
  mode = win ? 'won' : 'paused';
  const r = records[w.id],
    boss = w.boss;
  $('#mix').hidden = win;
  $('#trophy').hidden = !win;
  $('#badge').textContent = win ? names[w.id] + '  •  ' + completion(records) + '%' : names[w.id].toUpperCase();
  $('h1').textContent = !win
    ? 'Pauze'
    : w.mastered
      ? 'Zonnekampioen!'
      : boss
        ? 'Aurax verslagen!'
        : w.trial
          ? 'Tijdrit • ' + medalNames[medal(w.id, w.elapsed)]
          : 'Sleutel binnen!';
  const controls =
    '<b>WASD</b> lopen · <b>Spatie</b> springen · <b>X</b> draaien<br><b>C</b> glijden of grondaanval · <b>Z</b> luchttrap';
  const goals = limits[w.id];
  const targets = w.routes
    ? '<br>Goud ' + goals[0] + ' s  ·  Zilver ' + goals[1] + ' s  ·  Brons ' + goals[2] + ' s'
    : '';
  if (win) {
    $('#desc').innerHTML =
      (boss
        ? 'Het zonlicht is terug!'
        : p.coins +
          ' / ' +
          w.total +
          ' munten · ' +
          relicCount(p.relics) +
          ' / 3 relicten<br>' +
          p.boxes +
          ' / ' +
          w.boxTotal +
          ' kisten' +
          (p.bonus ? ' · ✦ Bonus' : '')) +
      '<br>' +
      (p.deaths ? p.deaths + '× gevallen' : '★ Foutloos!') +
      ' · ' +
      (boss ? w.time : w.elapsed).toFixed(2) +
      ' s<br><strong>Record ' +
      (w.trial ? r.trial : r.time).toFixed(2) +
      ' s</strong>' +
      (w.trial ? targets : '') +
      (w.mastered ? '<br><b>Alle 31 doelen behaald!</b>' : '');
  } else {
    $('#desc').innerHTML =
      controls +
      '<br>' +
      (!w.id
        ? recordTable()
        : boss
          ? 'Ontwijk Aurax en volg de aanwijzingen.'
          : w.trial
            ? 'R herstart · +3 s per dood' + targets
            : 'C + Spatie • Hoge sprong · V wandelen' + (r?.won ? targets : ''));
  }
  $('#trial').hidden = !(w.routes && r?.won && !w.trial);
  $('#dress').hidden = !!w.id;
  $('#dress').textContent = 'O  ·  ' + outfits[suit] + '  ›';
  $('#again').textContent = boss ? 'Gevecht herstarten' : w.trial ? 'Herstart tijdrit' : 'Opnieuw spelen';
  $('#primary').textContent = win ? 'Naar Zonneplein' : 'Verder spelen';
  $('#again').hidden = !w.id;
  $('#home').hidden = !w.id || win;
  $('#dialog').hidden = false;
  $('#primary').focus();
}
function resume() {
  if (mode === 'won') transition(0);
  else if (mode === 'paused') {
    $('#dialog').hidden = true;
    mode = 'play';
    last = performance.now();
  }
}
function pause() {
  if (w && mode === 'play') dialog(false);
  else resume();
}
$('#pause').onclick = pause;
$('#primary').onclick = resume;
$('#again').onclick = () => transition(w.id, true, w.trial);
$('#trial').onclick = () => transition(w.id, true, true);
$('#dress').onclick = cycleSuit;
$('#home').onclick = () => transition(0);
window.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || !w) return;
  if (
    (mode === 'won' || mode === 'paused') &&
    e.target.closest?.('#panel button') &&
    ['Space', 'Enter'].includes(e.code)
  )
    return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'F3') {
    e.preventDefault();
    $('#perf').hidden = !$('#perf').hidden;
    return;
  }
  if (w.trial && e.code === 'KeyR') {
    transition(w.id, true, true);
    return;
  }
  if (!w.id && e.code === 'KeyO' && mode !== 'change') {
    cycleSuit();
    return;
  }
  if (e.code === 'KeyT' && w.routes && records[w.id]?.won) {
    transition(w.id, true, true);
    return;
  }
  if (e.code === 'KeyM') {
    toggle();
    return;
  }
  if (mode === 'death') {
    if (p.dead.skip && ['Space', 'Enter'].includes(e.code)) respawn();
    return;
  }
  if (e.code === 'Escape' || e.code === 'KeyP') {
    pause();
    return;
  }
  if (mode !== 'play') {
    if (e.code === 'Enter' || e.code === 'Space') resume();
    return;
  }
  if (w.shrine && e.code === 'KeyE') {
    w.salute = 1;
    effect('secret');
    burst(w.shrine * 5.24, 1, 1.52, 18, yellows);
    if (w.shrine < 0) cycleSuit();
    else {
      dialog(false);
      $('h1').textContent = 'Trofeeën';
    }
    return;
  }
  if (e.code === 'KeyC' && !p.actionCooldown && !p.slam) {
    p.actionCooldown = 0.55;
    if (p.ground) {
      p.slide = 0.414;
      effect('slide');
    } else {
      p.slam = true;
      p.spin = p.flip = p.vx = p.vd = 0;
      p.vy = -18;
      effect('plunge');
    }
  }
  if (e.code === 'KeyZ' && !p.ground && !p.dived && !p.slam) {
    p.dived = true;
    p.dive = p.spin = 0.37;
    p.vy = max(1, p.vy * 0.32);
    p.flip = 0;
    effect('kick');
  }
  keys.add(e.code);
  if (e.code === 'Space') jumpBuffer = 0.166;
  if (['KeyX', 'ShiftLeft', 'ShiftRight'].includes(e.code)) spinBuffer = 0.17;
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => {
  clearKeys();
  if (w?.id && mode === 'play') dialog(false);
});
let last = 0,
  slow = 0;
function frame(now) {
  frameInterval = (now - last) * 0.001;
  const dt = clamp(frameInterval, 0, 0.09);
  last = now;
  if (mode === 'paused' || mode === 'won' || mode === 'change') return;
  if (impact > 0 && mode === 'play' && !w.trial) {
    impact -= dt;
    return;
  }
  if (mode === 'death') {
    dying(dt);
    display(dt);
    return;
  }
  if (mode === 'play' && w.finale !== undefined) {
    w.finale += dt;
    if (w.finale > 4.42) {
      delete w.finale;
      $('#logo').classList.remove('hide');
      notify(
        completion(records) === 100
          ? '100% • De tempel van Rocco!'
          : w.open
            ? 'De poort van Aurax is open!'
            : 'Het zonnewiel ontwaakt!',
        2.58,
      );
      clearKeys();
    }
  } else if (mode === 'play') {
    const steps = Math.ceil(dt * 120);
    for (let i = 0; i < steps && mode === 'play'; i++) physics(dt / steps);
  }
  if (mode === 'victory' && (winningTime += dt) > (w.boss ? 7.51 : w.mastered ? 5.61 : 3.72)) dialog(true);
  display(dt);
  if (dt > 0.022) slow++;
  else slow = max(0, slow - 2);
  if (slow > 72 && quality > 0.72) {
    quality *= 0.85;
    resize();
    slow = 0;
  }
}
Promise.all([document.fonts.load('284px Lilita'), document.fonts.load('18px Nunito')]).then(() => {
  logo();
  enter(0);
  display(0);
  $('#veil').style.opacity = 0;
  last = performance.now();
  renderer.setAnimationLoop(frame);
});
