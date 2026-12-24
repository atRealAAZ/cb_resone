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
import { stage, plaza, names } from './world.js';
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
        deaths: Math.max(0, r.deaths | 0),
        relics: (r.relics | 0) & 7,
        time: Number.isFinite(r.time) ? r.time : null,
      };
  }
} catch {}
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
let coronation = false;
const keysFound = () => [1, 2, 3, 4, 5].filter((id) => records[id]?.won).length;
const saveSlot = (id) => 'rocco2-flag-' + id;
function saveFlag() {
  if (!p.checkpoint || w.boss) return;
  try {
    const taken = w.items.flatMap((a, i) => (a.taken ? [i] : []));
    localStorage.setItem(
      saveSlot(w.id),
      JSON.stringify({ checkpoint: p.checkpoint, taken, deaths: p.deaths, damage: p.damage, time: w.time }),
    );
  } catch {}
}
function loadFlag() {
  try {
    const r = JSON.parse(localStorage.getItem(saveSlot(w.id)));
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
    const at = w.flags[p.checkpoint - 1];
    p.x = at.x;
    p.y = at.y;
    p.d = at.d;
    for (const f of w.flags.slice(0, p.checkpoint)) f.activate();
    for (const i of new Set(r.taken)) {
      const a = w.items[i];
      if (!a || !Number.isInteger(i) || !['coin', 'enemy', 'barrel', 'relic'].includes(a.type)) continue;
      a.taken = true;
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
function enter(id, restart = false) {
  if (w) release(w.root);
  clearKeys();
  resetSeed(984 + id);
  soundscape(id);
  w = {
    scene,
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
    coins: 0,
    checkpoint: 0,
    relics: 0,
    flip: 0,
    jumps: 0,
    damage: false,
    yaw: id ? PI : 0,
  };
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
    p.floor = w.floors[0];
    if (restart) {
      try {
        localStorage.removeItem(saveSlot(id));
      } catch {}
    } else loadFlag();
    updateCourse(0);
  }
  prune(w.root);
  $('#cycle').hidden = id !== 5;
  $('#boss').hidden = $('#tactic').hidden = !w.boss;
  $('#skip').hidden = true;
  $('#track').hidden = !id || w.boss;
  $('#track').innerHTML =
    '<div id="fill"></div><span id="warning" hidden></span>' +
    w.flags.map((f) => '<i style="left:' + (f.d / w.goal) * 100 + '%"></i>').join('');
  $('#stats').classList.toggle('hub', !id);
  stats(w, p, records);
  $('#hint').style.opacity = id ? 0 : 1;
  $('#logo').classList.toggle('hide', !!id);
  $('#heading').innerHTML = id ? '<small>LEVEL  0' + id + '</small>' + names[id] : '';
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
function transition(id, restart = false) {
  if (mode === 'change') return;
  mode = 'change';
  clearKeys();
  $('#dialog').hidden = true;
  $('#veil').style.opacity = 1;
  setTimeout(() => {
    enter(id, restart);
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
    p.d = at?.d || 0;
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
  p.damage = true;
  p.deaths++;
  p.dead = { type, time: 0, skip: seen.has(type), x: p.x, y: Math.max(p.y, (p.floor?.y || 0) - 0.373), d: p.d };
  p.spin = p.flip = p.vx = p.vd = 0;
  clearKeys();
  shake = 0.087;
  $('#skip').hidden = !p.dead.skip;
  $('#tactic').hidden = true;
  $('#toast').style.opacity = 0;
  effect(
    { sea: 'water', pit: 'fall', wind: 'fall', electric: 'thunder', fire: 'burn', lava: 'burn' }[type] || 'hit',
  );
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
  records[w.id] = {
    won: true,
    best: max(r.best || 0, p.coins),
    perfect: r.perfect || !p.damage,
    deaths: min(r.deaths ?? Infinity, p.deaths),
    total: w.total,
    time: min(r.time || Infinity, w.time),
    relics: (r.relics || 0) | p.relics,
  };
  if (
    !w.boss &&
    !r.won &&
    (keysFound() === 3 || keysFound() === 5 || (w.id >= 4 && records[4]?.won && records[5]?.won))
  )
    coronation = true;
  try {
    localStorage.removeItem(saveSlot(w.id));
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
function interact(lastY, dt) {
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
    if (a.type === 'trap') {
      const danger = trapContact(a, p, dt);
      if (danger) return hit(danger);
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
      if ((p.spin > 0 && dist < 1.623) || stomp) {
        a.taken = true;
        a.g.visible = false;
        burst(a.x, a.y + 0.57, a.d, 16, foe ? [0xff5523, lemon, 0xffffff] : [gold, 0xb35a34, teal], 0.16);
        shake = 0.058;
        effect('hit');
        if (!foe) {
          p.coins += 3;
          stats(w, p, records);
          if (a.number) findRelic(a);
          else notify('+3 munten', 0.779);
        }
        if (stomp) {
          p.vy = 8.83;
          p.ground = false;
          p.coyote = 0;
        }
      } else if (dist < (foe ? 0.838 : 0.74)) {
        if (foe) return hit(a.species === 'shade' || a.species === 'ghost' ? 'magic' : 'enemy');
        else {
          const r = 0.745 / max(0.001, dist);
          p.x = a.x + dx * r;
          p.d = a.d + dz * r;
        }
      }
    } else if (a.type === 'saw') {
      if (dist < 1.076 && abs(dz) < 0.482 && dy < 1.487 && dy > -0.71) return hit('spike');
    } else if (abs(dx) < a.width + 0.183 && abs(dz) < 0.703 && dy > -0.667) {
      if (a.type === 'jet' ? a.live && dy < 1.83 : dy < 0.654) return hit(a.type === 'jet' ? 'fire' : 'spike');
    }
  }
}
function updateCourse(dt) {
  // The palace clock freezes for one second every six seconds. Light gates keep their own beat.
  w.clock = w.id === 5 ? w.time - Math.floor(w.time / 6) - max(0, (w.time % 6) - 5) : w.time;
  if (w.id === 4) w.storminess = clamp((p.d - 122) / 65, 0, 1) * clamp((264 - p.d) / 26, 0, 1);
  if (w.id === 5 && !w.told && p.d > 26) {
    w.told = true;
    notify('Zon en maan wisselen • Let op de vijf lichtjes', 2.52);
  }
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
  w.time += dt;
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
  const x = pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft'),
    d = pressed('KeyW', 'ArrowUp') - pressed('KeyS', 'ArrowDown');
  const speed = (w.id ? 6.96 : 5.12) / max(1, Math.hypot(x, d));
  if (!walked && (x || d || jumpBuffer || spinBuffer)) {
    walked = true;
    $('#logo').classList.add('hide');
    $('#hint').style.opacity = 0;
    if (!w.id) notify('Loop door een poort om te beginnen', 2.3);
  }
  const accel = 1 - Math.exp(-dt * (p.ground ? 22 : 14));
  p.vx = mix(p.vx, x * speed, accel);
  p.vd = mix(p.vd, d * speed, accel);
  if (x || d) {
    const a = Math.atan2(x, -d) - p.yaw;
    p.yaw += Math.atan2(sin(a), cos(a)) * (1 - Math.exp(-dt * 21));
  }
  if (p.ground) p.coyote = 0.119;
  else p.coyote = max(0, p.coyote - dt);
  if (jumpBuffer > 0 && p.coyote > 0) {
    p.vy = 10.26;
    effect('jump');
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
      return hit(w.hot ? 'lava' : w.night ? 'sea' : w.id === 4 && p.d > 147 ? 'wind' : 'pit');
    }
    if (p.ground && p.floor.kind === 'bridge')
      p.x = clamp(p.x, p.floor.x - p.floor.width / 2 + 0.24, p.floor.x + p.floor.width / 2 - 0.24);
  } else {
    p.x = clamp(p.x, -11.43, 11.43);
    p.d = clamp(p.d, -0.59, 10.48);
    const gate = w.gates.find(([id, x, d]) => Math.hypot(p.x - x, p.d - d) < 1.531);
    const limit = 10.21 - 0.049 * p.x * p.x;
    p.d = min(p.d, limit);
    const y = Math.hypot(p.x, p.d) < 1.852 ? 0.15 : 0.045;
    if (p.y <= y) {
      p.y = y;
      p.ground = true;
    }
    if (gate) transition(gate[0]);
    else if (!w.open && p.d > 8.6 && abs(p.x - 2.445) < 1.27 && toastTime <= 0)
      notify('Haal de sleutels van Stormtoppen en het Eclipspaleis', 2.3);
  }
  if (p.ground) {
    p.flip = 0;
    if (!wasOn && p.vy < -3.5) {
      p.squash = 1;
      effect('land');
      burst(p.x, p.y + 0.036, p.d, 6, dust, 0.086, 0.491);
    }
    p.vy = 0;
  }
  if (w.id && !w.boss) interact(lastY, dt);
  if (p.ground && (x || d) && w.time > (p.puff || 0)) {
    p.puff = w.time + 0.168;
    burst(p.x, p.y + 0.016, p.d - 0.08, 2, dust, 0.057, 0.27);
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
  pulseSound(w.time, w.chase?.front != null || (w.boss && w.fight.state.phase === 3) || (w.id === 5 && p.d > 203));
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
  const dark = w.id === 1 ? clamp((p.d - 112) / 14, 0, 1) * clamp((w.goal - 4 - p.d) / 14, 0, 1) : 0;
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
    $('#fill').style.transform = 'scaleX(' + clamp(p.d / w.goal, 0, 1) + ')';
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
      const end = win ? clamp(winningTime / 1.76, 0, 1) : 0;
      camera.position.set(camX * 0.477 * (1 - end), mix(12.991, 3.519, end), mix(15.68, 6.661 - camD, end));
      camera.rotation.set(mix(-0.668, -0.291, end), 0, 0, 'YXZ');
    }
  }
  if (!hub && !w.boss && !win) {
    const depth = [0, 93, 142, 40, 65, 112][w.id],
      pan = clamp(1 - abs(camD - depth) / 11, 0, 1);
    camera.position.x += pan * 4.21;
    camera.rotation.y += pan * 0.381;
  }
  sun.target.position.set(0, 0, -Math.round((camD + (hub ? 3 : 6)) * 16) / 16);
  sun.position.copy(sun.target.position).add(V(-9, 15, 7));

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
  hero.pose(t, dt, min(1, Math.hypot(p.vx, p.vd) / 6), p.vy, p.ground, p.spin, p.squash, p.hurt, win || !!final, {
    id: w.id,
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
    for (const obj of w.root.children) {
      if (obj.userData.range !== undefined) {
        const ahead = obj.userData.range - camD;
        obj.visible = ahead >= (obj.userData.near ?? -13) && ahead <= (obj.userData.far ?? 34);
      }
    }
    for (const a of w.items) {
      if (a.g) a.g.visible = !a.taken && a.d - camD < 32 && a.d - camD > (a.type === 'crusher' ? -1.35 : -6);
    }
  }
  renderer.render(scene, camera);
}
function dialog(win) {
  clearKeys();
  mode = win ? 'won' : 'paused';
  const all = keysFound() === 5;
  $('#mix').hidden = win;
  $('#trophy').hidden = !win;
  $('#badge').textContent = win ? keysFound() + ' VAN 5 SLEUTELS' : names[w.id].toUpperCase();
  $('h1').textContent = win ? (all ? 'Schat compleet!' : 'Sleutel binnen!') : 'Pauze';
  if (win && w.boss) $('h1').textContent = 'Aurax verslagen!';
  const r = records[w.id];
  $('#desc').innerHTML = win
    ? (w.boss
        ? 'Het zonlicht is terug!'
        : names[w.id] +
          ' · <b>' +
          p.coins +
          ' / ' +
          w.total +
          ' munten</b><br>' +
          relicCount(p.relics) +
          ' / 3 zonnerelicten · Record ' +
          r.best +
          ' munten') +
      '<br>' +
      (p.deaths ? 'Gevallen ' + p.deaths + '×' : '★ Foutloos! Gouden ster verdiend') +
      '<br>' +
      w.time.toFixed(1) +
      ' s · Beste tijd ' +
      r.time.toFixed(1) +
      ' s'
    : '<b>WASD of pijltjes</b> lopen · <b>Spatie</b> springen<br><b>X</b> draaiaanval · <b>M</b> muziek<br>' +
      (w.id
        ? w.boss
          ? 'Versla Aurax in drie fases. Elke fase is een checkpoint.'
          : 'Eén treffer is fataal. Draai of spring op vijanden.'
        : '<table>' +
          [1, 2, 3, 4, 5, 6]
            .map((n) => {
              const row = records[n];
              return (
                '<tr><th>' +
                names[n] +
                '</th><td>' +
                (row
                  ? (row.perfect ? '★ ' : '') +
                    (n === 6 ? 'Gewonnen' : row.best + '/' + row.total + ' · ' + relicCount(row.relics) + ' ◆')
                  : '—') +
                '</td><td>' +
                (row?.time ? row.time.toFixed(1) + ' s' : '') +
                '</td></tr>'
              );
            })
            .join('') +
          '</table>Haal sleutels 4 en 5 om Aurax te bereiken.');
  $('#again').textContent = w.boss ? 'Gevecht herstarten' : 'Opnieuw spelen';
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
$('#again').onclick = () => transition(w.id, true);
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
  const dt = clamp((now - last) * 0.001, 0, 0.09);
  last = now;
  if (mode === 'paused' || mode === 'won' || mode === 'change') return;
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
      notify(w.open ? 'De poort van Aurax is open!' : 'Het zonnewiel ontwaakt!', 2.58);
      clearKeys();
    }
  } else if (mode === 'play') {
    const steps = Math.ceil(dt * 120);
    for (let i = 0; i < steps && mode === 'play'; i++) physics(dt / steps);
  }
  if (mode === 'victory' && (winningTime += dt) > (w.boss ? 7.51 : 3.72)) dialog(true);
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
