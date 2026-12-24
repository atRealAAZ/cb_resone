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
  abs,
  min,
  max,
  sin,
  cos,
  rock,
  star,
  lemon,
  gold,
  teal,
  lit,
  hoop,
} from './art.js';
import { raccoon } from './rocco.js';
import { stage, plaza, names } from './world.js';
import { $, logo, stats } from './ui.js';

import { course } from './course.js';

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
  for (const id of [1, 2]) {
    const r = saved?.[id];
    if (r?.won === true && Number.isInteger(r.best) && Number.isInteger(r.total) && r.best >= 0 && r.best <= r.total)
      records[id] = { won: true, best: r.best, total: r.total, perfect: r.perfect === true };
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
function enter(id) {
  if (w) release(w.root);
  clearKeys();
  resetSeed(984 + id);
  w = {
    scene,
    camera,
    root: group(scene),
    id,
    hot: id === 2,
    end: id ? 70 : 5,
    anim: [],
    items: [],
    floors: [],
    total: 0,
    particles: [],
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
    hp: 3,
    coins: 0,
    checkpoint: false,
    damage: false,
    yaw: id ? PI : 0,
  };
  camX = camY = camD = shake = toastTime = 0;
  walked = false;
  scene.background = new T.Color(0x87e1fa);
  ambient.color.set(w.hot ? 0xffdee9 : 0xe9f7ff);
  ambient.groundColor.set(w.hot ? 0xff9153 : 0xffcfb2);
  sun.color.set(w.hot ? 0xffd69f : 0xffefd0);
  rim.color.set(w.hot ? 0xff894e : 0xffefb5);
  stage(w);
  if (!id) plaza(w, records);
  else {
    course(w);
    p.floor = w.floors[0];
    for (const a of w.items)
      if (a.type === 'coin') a.ride = w.floors.find((f) => f.travel && f.start < a.d && f.end > a.d);
  }
  stats(w, p, records);
  $('#hint').style.opacity = id ? 0 : 1;
  $('#logo').classList.toggle('hide', !!id);
  $('#toast').style.opacity = 0;
  $('#heading').innerHTML = id ? '<small>LEVEL  0' + id + '</small>' + names[id] : '';
  $('#heading').style.opacity = id ? 1 : 0;
  $('#dialog').hidden = true;
  if (!id && records[1]?.won && records[2]?.won) {
    $('#hint').style.opacity = 0;
    notify('Beide zonnesleutels gevonden!', 3);
  }
}
function transition(id) {
  if (mode === 'change') return;
  mode = 'change';
  clearKeys();
  $('#dialog').hidden = true;
  $('#veil').style.opacity = 1;
  setTimeout(() => {
    enter(id);
    display(0);
    $('#veil').style.opacity = 0;
    mode = 'play';
    last = performance.now();
  }, 245);
}
function burst(x, y, d, n, colors, size = 0.128, force = 1) {
  for (let i = 0; i < n; i++) {
    const c = colors[i % colors.length],
      a = i * 2.39,
      b = Math.random() * 3 + 0.6;
    const g =
      i % 4 ? rock(w.root, c, x, y, -d, size, size * 0.723, size * 0.716) : star(w.root, c, x, y, -d, size, 0.54, 4);
    g.castShadow = false;
    g.receiveShadow = false;
    const life = 0.324 + Math.random() * 0.397;
    w.particles.push({
      g,
      vx: cos(a) * b * force,
      vz: sin(a) * b * force,
      vy: (1 + Math.random() * 4) * force,
      life,
      full: life,
      scale: g.scale.clone(),
    });
  }
}
function effects(dt) {
  for (let i = w.particles.length - 1; i >= 0; i--) {
    const a = w.particles[i],
      o = a.g;
    a.life -= dt;
    if (a.life <= 0) {
      o.removeFromParent();
      w.particles.splice(i, 1);
      continue;
    }
    o.position.x += a.vx * dt;
    o.position.z += a.vz * dt;
    o.position.y += a.vy * dt;
    a.vy -= 13 * dt;
    o.rotation.z += dt * 6.28;
    o.scale.copy(a.scale).multiplyScalar(min(1, a.life * 4));
  }
}
const yellows = [gold, lemon, 0xfffaeb],
  dust = [0xffe4ad, 0xeab072];
function respawn(fall) {
  const at = p.checkpoint ? w.flag : null;
  if (fall) {
    p.hp--;
    p.damage = true;
    burst(p.x, -1.23, p.d, 14, w.hot ? yellows : [0x54fcd3, 0xffffff], 0.166, 1.6);
  }
  if (p.hp <= 0) {
    p.hp = 3;
    notify('Nieuwe kans!', 1.38);
  } else notify(at ? 'Terug bij de vlag' : 'Probeer het nog eens', 1.117);
  Object.assign(p, {
    x: at?.x || 0,
    d: at?.d || 0,
    y: at?.y || 0,
    vx: 0,
    vd: 0,
    vy: 0,
    ground: true,
    hurt: 1.04,
    coyote: 0.125,
    spin: 0,
    yaw: PI,
  });
  p.floor = w.floors.find((f) => p.d >= f.start && p.d <= f.end);
  camX = 0.58 * p.x;
  camY = p.y;
  camD = p.d;
  shake = 0.071;
  stats(w, p, records);
}
function hit() {
  if (p.hurt > 0) return;
  p.damage = true;
  p.hp--;
  shake = 0.147;
  burst(p.x, p.y + 0.847, p.d, 8, [0xee3046, gold], 0.111);
  if (p.hp === 0) {
    respawn(false);
    return;
  }
  p.hurt = 1.48;
  p.ground = false;
  p.vy = 6.01;
  p.vd = -2.2;
  p.vx *= 0.29;
  p.coyote = 0;
  stats(w, p, records);
}
function complete() {
  mode = 'victory';
  winningTime = 0;
  clearKeys();
  p.vx = p.vd = p.spin = p.hurt = 0;
  const r = records[w.id] || {};
  records[w.id] = { won: true, best: max(r.best || 0, p.coins), perfect: r.perfect || !p.damage, total: w.total };
  try {
    localStorage.setItem(saveName, JSON.stringify(records));
  } catch {}
  for (let i = 0; i < 3; i++) burst(p.x + i - 1, p.y + 1.6, p.d, 19, [gold, 0x1afabb, 0xff433a, lemon], 0.127, 1.54);
  stats(w, p, records);
}
function interact(lastY) {
  if (!p.checkpoint && p.d >= w.flag.d - 0.48 && p.y >= w.flag.y - 0.08) {
    p.checkpoint = true;
    w.flag.activate();
    notify('Checkpoint bereikt');
    burst(w.flag.x, w.flag.y + 0.43, w.flag.d, 18, [teal, lemon, 0xffffff]);
  }
  for (const a of w.items) {
    if (a.taken || abs(p.d - a.d) > 1.73) continue;
    const dx = p.x - a.x,
      dz = p.d - a.d,
      dist = Math.hypot(dx, dz),
      dy = p.y - a.y;
    if (a.type === 'key') {
      if (dist < 1.46 && dy > -0.43 && dy < 2.283 && p.ground) {
        a.g.visible = false;
        complete();
        return;
      }
    } else if (a.type === 'coin') {
      if (dist < 0.923 && dy > -2.173 && dy < 0.941) {
        p.coins++;
        a.taken = true;
        a.g.visible = false;
        burst(a.x, a.y, a.d, 6, yellows, 0.081, 0.71);
        stats(w, p, records);
      }
    } else if (a.type === 'enemy' || a.type === 'barrel') {
      const foe = a.type === 'enemy',
        top = foe ? 0.917 : 1.088;
      if (dy < -0.716 || dy > top + 0.172) continue;
      const stomp = p.vy < 0 && lastY - a.y >= top - 0.24 && dist < 0.894;
      if ((p.spin > 0 && dist < 1.623) || stomp) {
        a.taken = true;
        a.g.visible = false;
        burst(a.x, a.y + 0.57, a.d, 16, foe ? [0xff5523, lemon, 0xffffff] : [gold, 0xb35a34, teal], 0.16);
        shake = 0.058;
        if (!foe) {
          p.coins += 3;
          stats(w, p, records);
          notify('+3 munten', 0.779);
        }
        if (stomp) {
          p.vy = 8.83;
          p.ground = false;
          p.coyote = 0;
        }
      } else if (dist < (foe ? 0.838 : 0.74)) {
        if (foe) hit();
        else {
          const r = 0.745 / max(0.001, dist);
          p.x = a.x + dx * r;
          p.d = a.d + dz * r;
        }
      }
    } else if (a.type === 'saw') {
      if (dist < 1.076 && abs(dz) < 0.482 && dy < 1.487 && dy > -0.71) hit();
    } else if (abs(dx) < a.width + 0.183 && abs(dz) < 0.703 && dy > -0.667) {
      if (a.type === 'jet' ? a.live && dy < 1.83 : dy < 0.654) hit();
    }
  }
}
function updateCourse() {
  for (const f of w.floors)
    if (f.travel) {
      const x = f.base + sin(w.time * 1.04) * f.travel;
      if (p.ground && p.floor === f) p.x += x - f.x;
      f.g.position.x = f.x = x;
    }
  for (const a of w.items)
    if (!a.taken) {
      if (a.update) a.update(w.time);
      if (a.type === 'coin') {
        if (a.ride) a.x = a.g.position.x = a.ride.x;
        a.g.rotation.y = w.time * 2.56 + a.d * 0.419;
        a.g.position.y = a.y + 0.126 * sin(w.time * 3.46 + a.d);
      }
    }
}
function under(f, margin = 0) {
  return abs(p.x - f.x) <= f.width / 2 + margin && p.d >= f.start - margin && p.d <= f.end + margin;
}
const pressed = (...a) => Number(a.some((k) => keys.has(k)));
function physics(dt) {
  w.time += dt;
  if (w.id) updateCourse();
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
    p.ground = false;
    p.coyote = jumpBuffer = 0;
    burst(p.x, p.y + 0.049, p.d, 5, dust, 0.07, 0.45);
  }
  if (spinBuffer > 0 && p.cool <= 0) {
    p.spin = 0.42;
    p.cool = 0.543;
    spinBuffer = 0;
    burst(p.x, p.y + 0.75, p.d, 7, yellows, 0.064, 0.94);
  }
  jumpBuffer = max(0, jumpBuffer - dt);
  spinBuffer = max(0, spinBuffer - dt);
  p.x += dt * p.vx;
  p.d += dt * p.vd;
  const lastY = p.y,
    wasOn = p.ground;
  p.vy -= dt * 25.4;
  p.y += p.vy * dt;
  p.ground = false;
  if (w.id) {
    for (const f of w.floors)
      if (under(f, 0.152) && lastY >= f.y - 0.004 && p.y <= f.y && p.vy <= 0) {
        p.y = f.y;
        p.ground = true;
        p.floor = f;
        break;
      }
    if (p.y < -2.349) {
      respawn(true);
      return;
    }
    if (w.id === 1 && p.ground && p.d > 18 && p.d < 26) p.x = clamp(p.x, -2.61, 0.71);
  } else {
    p.x = clamp(p.x, -4.81, 4.81);
    p.d = clamp(p.d, -0.477, 5.483);
    if (abs(p.x) < 2.33) p.d = min(p.d, 4.47);
    const y = Math.hypot(p.x, p.d) < 1.852 ? 0.15 : 0.045;
    if (p.y <= y) {
      p.y = y;
      p.ground = true;
    }
    if (p.d > 4.962 && abs(abs(p.x) - 3.88) < 1.5) transition(p.x < 0 ? 1 : 2);
  }
  if (p.ground) {
    if (!wasOn && p.vy < -3.5) {
      p.squash = 1;
      burst(p.x, p.y + 0.036, p.d, 6, dust, 0.086, 0.491);
    }
    p.vy = 0;
  }
  if (w.id) interact(lastY);
  if (p.ground && (x || d) && w.time > (p.puff || 0)) {
    p.puff = w.time + 0.168;
    burst(p.x, p.y + 0.016, p.d - 0.08, 2, dust, 0.057, 0.27);
  }
}
function display(dt) {
  t += dt;
  const camSpeed = 1 - Math.exp(-dt * 8.9),
    hub = !w.id;
  camX = mix(camX, p.x * (hub ? 0.673 : 0.617), camSpeed);
  camY = mix(camY, hub ? 0 : (p.floor?.y || 0) + clamp((p.y - p.floor?.y) * 0.156, 0, 0.391), camSpeed);
  camD = mix(camD, p.d * (hub ? 0.721 : 1), 1 - Math.exp(-dt * 14));
  const z = hub ? 7.65 : 8.61,
    y = hub ? 3.55 : 6.44;
  camera.position.set(camX + shake * sin(t * 99), camY + y + shake * cos(t * 131), z - camD);
  camera.rotation.x = hub ? -0.151 - camD * 0.031 : -0.411;
  sun.target.position.set(0, 0, -Math.round((camD + (hub ? 3 : 6)) * 16) / 16);
  sun.position.copy(sun.target.position).add(V(-9, 15, 7));
  const win = mode === 'victory' || mode === 'won';
  if (win) {
    const a = -p.yaw;
    p.yaw += Math.atan2(sin(a), cos(a)) * (1 - Math.exp(-dt * 9));
  }
  hero.actor.position.set(p.x, p.y + (win ? abs(sin(t * 6)) * 0.491 : 0), -p.d);
  hero.actor.rotation.y = p.yaw;
  hero.pose(t, dt, min(1, Math.hypot(p.vx, p.vd) / 6), p.vy, p.ground, p.spin, p.squash, p.hurt, win);
  const floor = hub
    ? Math.hypot(p.x, p.d) < 1.9
      ? 0.158
      : 0.044
    : w.floors.find((f) => under(f) && p.y >= f.y - 0.19)?.y;
  shade.visible = floor !== undefined;
  landing.visible = !hub && !p.ground && shade.visible;
  shade.position.set(p.x, (floor || 0) + 0.039, -p.d);
  landing.position.copy(shade.position);
  for (const fn of w.anim) fn(t, dt);
  effects(dt);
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
        obj.visible = ahead >= -13 && ahead <= 34;
      }
    }
    for (const a of w.items) {
      a.g.visible = !a.taken && a.d - camD < 32 && a.d - camD > -9;
    }
  }
  renderer.render(scene, camera);
}
function dialog(win) {
  clearKeys();
  mode = win ? 'won' : 'paused';
  const all = records[1]?.won && records[2]?.won;
  $('#trophy').hidden = !win;
  $('#badge').textContent = win ? (all ? '2 VAN 2 SLEUTELS' : '1 VAN 2 SLEUTELS') : names[w.id].toUpperCase();
  $('h1').textContent = win ? (all ? 'Schat compleet!' : 'Sleutel binnen!') : 'Pauze';
  $('#desc').innerHTML = win
    ? names[w.id] +
      '  ·  <b>' +
      p.coins +
      ' / ' +
      w.total +
      ' munten</b><br>' +
      (p.damage ? '' : 'Zonder schade! ') +
      (p.coins === w.total ? 'Alle munten!' : 'Record  ' + records[w.id].best + ' / ' + w.total)
    : '<b>WASD of pijltjes</b> om te lopen<br><b>Spatie</b> om te springen<br><b>X</b> voor een draaiaanval<br><br>' +
      (w.id
        ? 'Draai tegen vijanden en tonnen of land erop. Pak de zonnesleutel aan het eind.'
        : 'Kies een poort en vind beide sleutels.' +
          [1, 2]
            .map((n) =>
              records[n]?.won
                ? '<br><b>' +
                  names[n] +
                  '</b>  ' +
                  records[n].best +
                  ' / ' +
                  records[n].total +
                  (records[n].perfect ? ' ★' : '')
                : '',
            )
            .join(''));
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
$('#again').onclick = () => transition(w.id);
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
  if (mode === 'play') {
    const steps = Math.ceil(dt * 120);
    for (let i = 0; i < steps && mode === 'play'; i++) physics(dt / steps);
  }
  if (mode === 'victory' && (winningTime += dt) > 1.53) dialog(true);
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
