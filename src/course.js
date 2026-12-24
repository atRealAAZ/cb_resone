import { extend } from './trails.js';
import { guardian, event } from './heights.js';
import {
  PI,
  sin,
  cos,
  tau,
  abs,
  clamp,
  group,
  ball,
  ring,
  hoop,
  cyl,
  box,
  stick,
  disc,
  profile,
  bake,
  star,
  gold,
  lemon,
  cream,
  ink,
  teal,
  red,
  leather,
  shadow,
  lit,
  glow,
} from './art.js';
import { buildPlatform, marker, cog, sunKey } from './world.js';

import { creature, crusher } from './encounters.js';
import { coinBatch } from './fx.js';
const iron = 0x433d5a,
  bright = lit(0xfffc97),
  ember = lit(0xff7619),
  heat = lit(0xffe142);
function coin(w, x, d, y) {
  if (!w.token) {
    const g = group(w.root);
    disc(g, 0xff9111, 0, 0, 0, 0.298, 0.093, 16);
    for (const s of [-1, 1]) {
      ring(g, gold, 0, 0, s * 0.044, 0.263, 0.035, 16);
      star(g, lemon, 0, 0, s * 0.078, 0.188, 0.538);
    }
    bake(g, false);
    w.token = g.children[0];
    g.removeFromParent();
  }
  w.items.push({ type: 'coin', x, d, y });
  w.total++;
}
function barrel(w, x, d, y) {
  const g = group(w.root, x, y, -d);
  profile(
    g,
    0xb66529,
    0,
    0,
    0,
    [
      [0, 0],
      [0.418, 0],
      [0.496, 0.55],
      [0.418, 1.1],
      [0, 1.1],
    ],
    12,
  );
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12;
    stick(g, leather, [0.429 * cos(a), 0, 0.429 * sin(a)], [0.429 * cos(a), 1.103, 0.429 * sin(a)], 0.023);
  }
  for (const h of [0.164, 0.94]) {
    cyl(g, teal, 0, h, 0, 0.481, 0.481, 0.165, 16);
    hoop(g, gold, 0, h + 0.075, 0, 0.48, 0.022, 16);
  }
  disc(g, ink, 0, 0.558, 0.462, 0.29, 0.05);
  star(g, lemon, 0, 0.548, 0.506, 0.214);
  shadow(g, 0, 0, 0, 1.61);
  bake(g);
  w.items.push({ type: 'barrel', x, d, y, g });
  w.total += 3;
}
function enemy(w, x, d, y, range, speed) {
  const g = group(w.root, x, y, -d),
    m = group(g),
    feet = [],
    hands = [],
    hot = w.hot;
  shadow(g, 0, 0, 0, 1.796, 1.138);
  if (hot) {
    ball(m, iron, 0, 0.499, 0, 0.631, 0.471, 0.513);
    ball(m, 0x195d70, 0, 0.626, -0.057, 0.623, 0.464, 0.487);
    box(m, ink, 0, 0.611, 0.416, 1, 0.308, 0.21, 0.076);
    box(m, ember, 0, 0.623, 0.527, 0.796, 0.121, 0.011);
    box(m, gold, 0, 0.273, 0.445, 0.623, 0.156, 0.082, 0.026);
    for (let i = -2; i < 3; i++) box(m, ink, 0.113 * i, 0.277, 0.494, 0.051, 0.129, 0.026);
    const key = group(m, 0, 1.132, 0);
    cyl(key, gold, 0, 0, 0, 0.058, 0.058, 0.326, 8);
    for (const s of [-1, 1]) {
      ring(key, gold, s * 0.142, 0.223, 0, 0.124, 0.044, 12);
      disc(m, gold, s * 0.601, 0.55, 0, 0.193, 0.164, 10).rotation.y = PI / 2;
    }
    bake(key);
    w.anim.push((t) => (key.rotation.y = 3 * t));
  } else {
    ball(m, 0xe03136, 0, 0.467, 0, 0.624, 0.353, 0.474);
    ball(m, 0xff6633, 0, 0.548, -0.02, 0.616, 0.331, 0.472);
    ball(m, 0xffbe5c, 0, 0.387, 0.229, 0.489, 0.216, 0.254);
    ball(m, ink, 0, 0.443, 0.471, 0.145, 0.041, 0.016);
    for (const s of [-1, 1]) {
      stick(m, red, [s * 0.14, 0.62, 0.22], [s * 0.251, 0.96, 0.29], 0.063);
      ball(m, cream, s * 0.251, 0.916, 0.266, 0.165, 0.191, 0.164);
      ball(m, ink, s * 0.231, 0.916, 0.411, 0.08, 0.113, 0.056);
      ball(m, cream, s * 0.214, 0.956, 0.464, 0.028);
      box(m, ink, s * 0.23, 1.061, 0.401, 0.366, 0.067, 0.089, 0.023).rotation.z = s * 0.283;
      const arm = group(m, s * 0.496, 0.41, 0.068);
      stick(arm, red, [0, 0, 0], [s * 0.35, 0.217, 0.092], 0.087);
      ball(arm, 0xe62335, s * 0.379, 0.32, 0.161, 0.223, 0.223, 0.213);
      for (const b of [-1, 1])
        ball(arm, 0xf43a28, s * 0.38 + b * 0.131, 0.471, 0.158, 0.104, 0.206, 0.167).rotation.z = -b * 0.29;
      bake(arm);
      hands.push(arm);
    }
  }
  for (let i = 0; i < 6; i++) {
    const s = i % 2 ? 1 : -1,
      z = (Math.floor(i / 2) - 1) * 0.243;
    const foot = group(m, s * 0.441, 0.333, z);
    stick(foot, hot ? gold : red, [0, 0, 0], [s * 0.222, -0.071, 0], 0.086);
    stick(foot, hot ? iron : 0xad2135, [s * 0.222, -0.071, 0], [s * 0.283, -0.328, 0.037], 0.086, 0.031);
    bake(foot);
    feet.push(foot);
  }
  bake(m);
  const a = { type: 'enemy', species: hot ? 'beetle' : 'crab', x, d, y, g, origin: x, range, speed };
  w.items.push(a);
  a.update = (t) => {
    const f = t * speed + d;
    a.x = g.position.x = x + sin(f) * range;
    m.rotation.y = 0.319 * cos(f);
    m.position.y = abs(sin(t * 8)) * 0.067;
    feet.forEach((v, i) => (v.rotation.x = sin(t * 16 + i * 3) * 0.51));
    hands.forEach((v, i) => (v.rotation.z = sin(t * 5 + i) * 0.37));
  };
}
function spikes(w, x, d, y, width) {
  const g = group(w.root, x, y, -d);
  box(g, leather, 0, 0.049, 0, width, 0.098, 0.966, 0.047);
  for (let z of [-0.21, 0.21])
    for (let i = -width / 2 + 0.24; i < width / 2; i += 0.429) {
      cyl(g, red, i, 0.183, z, 0.177, 0.196, 0.183, 8);
      cyl(g, cream, i, 0.483, z, 0.012, 0.162, 0.477, 8);
    }
  bake(g);
  w.items.push({ type: 'spikes', x, d, y, width: width / 2, g });
}
function saw(w, d, y) {
  const base = group(w.root, 0, y, -d),
    g = group(base, 0, 0.615, 0);
  base.userData.range = d;
  box(base, ink, 0, 0.014, 0, 5.51, 0.028, 0.29);
  for (let s of [-1, 1]) box(base, gold, 0, 0.017, s * 0.163, 5.549, 0.034, 0.049);
  bake(base);
  cog(g, 0, 0, 0, 0.702, 0xffb66a);
  disc(g, leather, 0, 0, 0, 0.512, 0.212);
  disc(g, red, 0, 0, 0.126, 0.327, 0.15);
  for (let j = 0; j < 12; j++) {
    const a = (j * PI) / 6;
    stick(
      g,
      cream,
      [0.61 * sin(a), 0.61 * cos(a), 0],
      [0.891 * sin(a + 0.233), 0.891 * cos(a + 0.233), 0],
      0.131,
      0.01,
      6,
    );
  }
  bake(g);
  const a = {
    type: 'saw',
    x: 0,
    d,
    y,
    g,
    update: (t) => {
      a.x = g.position.x = 2.381 * sin(t * 1.72 + d);
      g.rotation.z = -t * 6.37;
    },
  };
  w.items.push(a);
}
function jets(w, x, d, y, width, offset) {
  const base = group(w.root, x, y, -d),
    g = group(base),
    stems = [],
    lights = [];
  base.userData.range = d;
  box(base, ink, 0, 0.048, 0, width, 0.096, 0.99, 0.053);
  for (let j = -width / 2 + 0.328; j < width / 2; j += 0.693) {
    cyl(base, iron, j, 0.119, 0, 0.322, 0.281, 0.16);
    hoop(base, gold, j, 0.202, 0, 0.311, 0.031, 16);
    lights.push(cyl(base, ember, j, 0.208, 0, 0.263, 0.263, 0.031));
    const stem = group(g, j, 0, 0);
    cyl(stem, ember, 0, 0.927, 0, 0.062, 0.328, 1.85, 8);
    cyl(stem, bright, 0, 0.706, 0.031, 0.024, 0.274, 1.412, 8);
    glow(stem, 0xff640d, 0, 1, 0.11, 1.924, 0.945);
    stems.push(stem);
  }
  bake(base);
  const a = {
    type: 'jet',
    x,
    d,
    y,
    g,
    width: width / 2,
    update: (t) => {
      const f = (t + offset) % 3.5;
      a.live = f > 1.89 && f < 3.36;
      g.scale.y = a.live ? 1 : f < 1.17 || f > 3.36 ? 0.011 : 0.169;
      lights.forEach((o) => (o.material = f > 1.17 && f < 1.89 && sin(26 * t) > 0 ? heat : ember));
      stems.forEach((o, i) => (o.scale.y = 1 + 0.184 * sin(22 * t + i)));
    },
  };
  w.items.push(a);
}
function finish(w, x, d, y) {
  const holder = group(w.root, x, y + 1.5, -d),
    g = group(holder);
  sunKey(g);
  glow(holder, 0xffc521, 0, 0, 0, 3.54, 0.487);
  for (let i = 0; i < 9; i++) {
    const s = glow(holder, 0xfff799, 0, 0, 0, 0.312, 1);
    w.anim.push((t) => s.position.set(0.9 * sin(t + i * 4), 1.3 * sin(t + i), 0.76 * cos(t + i * 4)));
  }
  w.anim.push((t) => {
    holder.position.y = y + 1.51 + 0.178 * sin(t * 3);
    g.rotation.z = -0.42;
    holder.rotation.y = 0.81 * sin(t * 1.94);
  });
  w.items.push({ type: 'key', x, d, y, g: holder });
}

// Distances increase into the screen. The marked coin arcs follow the intended jump lines.
export function course(w) {
  const pad = (...a) => buildPlatform(w, ...a);
  function trail(...pts) {
    for (const [x, d, y = 0.79] of pts) coin(w, x, d, y);
  }
  if (w.id === 1) {
    pad(0, -4, 9, 0, 6.6);
    pad(-0.95, 11, 18, 0.26, 5);
    pad(-0.95, 18, 26, 0.26, 3.84, 'bridge');
    pad(0, 26, 34, 0.26, 6.4);
    pad(1.33, 36.16, 42, 0.53, 4.55);
    pad(-0.54, 44, 49, 0.31, 4.32, 'raft', 1.33);
    pad(-1, 51, 59, 0.27, 5.48);
    pad(0, 61, 70, 0.58, 7);
    trail(
      [0, 2],
      [0, 3.4],
      [0, 4.8],
      [-1, 7.8],
      [-1, 10, 2.14],
      [-1, 12.41, 1.09],
      [-2.2, 15, 1.07],
      [-1, 18, 1.06],
      [-1, 22.7, 2.3],
      [-1, 25.1, 1.04],
      [0, 29, 1.06],
    );
    barrel(w, 1.75, 6, 0);
    enemy(w, -0.91, 15.77, 0.26, 1.42, 1.75);
    spikes(w, -0.95, 22.64, 0.26, 3.59);
    marker(w, 29.3, 0.26);
    trail(
      [0.78, 32.7, 1.05],
      [1.33, 35, 2.51],
      [1.34, 37.41, 1.33],
      [2.25, 40.5, 1.33],
      [0.21, 46.6, 1.146],
      [-1, 52.4, 1.05],
      [-1, 55.7, 2.3],
      [-1, 58, 1.04],
      [-0.42, 60.1, 2.52],
      [0, 62.76, 1.39],
    );
    enemy(w, 1.33, 39.14, 0.53, 1.41, 2.16);
    barrel(w, -2.61, 53, 0.27);
    spikes(w, -1.96, 55.76, 0.27, 3.421);
    valley(w);
  } else if (w.hot) {
    pad(0, -4, 10, 0, 6.3);
    pad(1.3, 12.32, 20, 0.34, 4.9);
    pad(-0.71, 22.14, 32, 0.1, 6.44);
    pad(-1.26, 34.34, 39.1, 0.42, 4.09, 'lift', 1.72);
    pad(0.65, 41.27, 50, 0.68, 5.93);
    pad(0, 52.18, 61, 0.38, 6.4);
    pad(0, 63.34, 71, 0.61, 7);
    trail(
      [0, 2],
      [0, 3.7],
      [0, 6.5, 2.09],
      [0.92, 9],
      [1.31, 11.21, 2.24],
      [1.31, 13.43, 1.14],
      [2.95, 16.33, 1.14],
      [0.571, 19.18, 1.134],
      [0, 21, 2.56],
      [-0.68, 23.41, 0.917],
      [-2.78, 26, 0.921],
      [-0.48, 29.56, 0.91],
    );
    saw(w, 6.51, 0);
    barrel(w, -1.89, 8.35, 0);
    enemy(w, 1.23, 16.44, 0.34, 1.55, 1.94);
    jets(w, 0.29, 25.67, 0.1, 4.24, 0);
    marker(w, 29.31, 0.1, -0.71);
    trail(
      [-0.54, 31.3, 0.89],
      [-0.924, 36.716, 1.25],
      [0.65, 42.66, 1.46],
      [0.65, 45.46, 2.72],
      [0.65, 48.48, 1.48],
      [0, 51.12, 2.841],
      [0, 53.42, 1.18],
      [1.863, 56.21, 1.18],
      [-1.956, 59.22, 1.18],
      [-0.55, 62.19, 2.52],
      [0, 64.78, 1.41],
    );
    barrel(w, 2.448, 48, 0.68);
    saw(w, 45.43, 0.68);
    jets(w, -1.45, 55.63, 0.38, 3.43, 1.2);
    enemy(w, 0, 58.5, 0.38, 2.06, 2.31);
    foundry(w);
  } else if (w.night) bay(w);
  else if (w.id === 4) mountain(w);
  else eclipse(w);
  if (w.id <= 3) refine(w);
  extend(w, coin);
  for (const a of w.items)
    if (a.type === 'coin')
      a.ride = w.floors.find((f) => f.travel && f.start < a.d && a.d < f.end && Math.abs(f.base - a.x) < 1.9);
  coinBatch(w, w.token);
  for (const f of w.floors) f.homeY = f.y;
}

// Each row describes a landing, in forward distance order:
// start, end, centre, elevation, width, material and optional lateral travel.
function layout(w, rows) {
  let last = w.floors.at(-1);
  for (const [a, b, x, y, width, kind, travel] of rows) {
    const precision =
      w.id <= 3 &&
      [89, 138, 157, 196, 214, 87, 116, 136, 172, 208, 74, 104, 150, 158, 195, 211, 219, 227].includes(a);
    const f = buildPlatform(w, x, a, b, y, precision ? width * 0.862 : width, kind, travel);
    if (f.travel) f.freq = 0.913 + (a % 7) * 0.09;
    if (w.id <= 3 && [138, 172, 82].includes(a) && b - a < 13) f.fragile = true;
    if (last && a > last.end + 0.8) coin(w, (last.base + x) / 2, (last.end + a) / 2, Math.max(last.y, y) + 1.825);
    if (kind !== 'finish' && kind !== 'phase') coin(w, x, (a + b) / 2, y + 0.91);
    if (b - a >= 10) coin(w, x, b - 1.3, y + 0.92);
    last = f;
  }
  finish(w, 0, w.goal, last.y);
}
// A second line of jumps leaves the main path, leads to treasure and rejoins it.
function detour(w, x, d, y) {
  buildPlatform(w, x, d - 1.144, d + 1.144, y, 2.284, w.hot ? 'lift' : w.night ? 'orbit' : 'turn');
  coin(w, x, d, y + 0.846);
}
function secret(w, number, x, d, y) {
  buildPlatform(w, x, d - 1.61, d + 1.61, y, 2.26, w.night ? 'orbit' : w.hot ? 'lift' : 'turn');
  if (number === 2) {
    barrel(w, x, d, y);
    w.items.at(-1).number = number;
    // The turquoise hoops distinguish a cache from an ordinary barrel.
    const cache = w.items.at(-1).g;
    for (const h of [0.246, 0.851]) hoop(cache, lit(0x52ffff), 0, h, 0, 0.481, 0.027);
    glow(cache, 0x24f7eb, 0, 0.74, 0, 2.35, 0.588);
    return;
  }
  const g = group(w.root, x, y + 1, -d);
  ring(g, gold, 0, 0, 0, 0.395, 0.057, 16);
  star(g, 0x45ffeb, 0, 0, 0, 0.285, 0.54, 8);
  for (let i = 0; i < 8; i++) ball(g, lemon, 0.469 * sin((i * PI) / 4), 0.469 * cos((i * PI) / 4), 0, 0.044);
  glow(g, 0x29eeff, 0, 0, 0, 1.63, 0.694);
  bake(g, false);
  const a = {
    type: 'relic',
    number,
    x,
    d,
    y: y + 1,
    g,
    update: (t) => {
      g.rotation.y = sin(t * 2) * 0.771;
      g.rotation.z = t * 0.4;
      g.position.y = a.y + 0.126 * sin(t * 3);
    },
  };
  w.items.push(a);
}

function valley(w) {
  layout(w, [
    [72, 78, -1.47, 0.84, 5.75, 'turn'],
    [80, 87, 1.17, 1.21, 6.37, 'turn'],
    [89, 100, 1.53, 0.81, 4.59, 'bridge'],
    [102, 112, -0.69, 0.55, 6.25],
    [114, 122, -1.54, 0.55, 3.8, 'bridge'],
    [124, 136, 0, 0.41, 7, 'ruin'],
    [138, 147, 1.47, 0.79, 4.4, 'ruin'],
    [149, 155, -0.84, 1.21, 5.84, 'turn'],
    [157, 166, -1.68, 1.32, 4.5, 'ruin'],
    [168, 178, 0.4, 0.76, 6.16, 'ruin'],
    [180, 194, 0, 0.51, 7, 'ruin'],
    [196, 203, -1.6, 0.51, 4.86, 'crack'],
    [205, 212, 0.61, 0.41, 4.55, 'crack'],
    [214, 221, 1.67, 0.57, 4.12, 'crack'],
    [223, 230, -0.55, 0.76, 4.46, 'crack'],
    [232, 245, 0, 0.86, 7, 'finish'],
  ]);
  marker(w, 65, 0.58);
  marker(w, 127, 0.41);
  marker(w, 186, 0.51);
  barrel(w, -2.14, 68, 0.58);
  creature(w, 'monkey', 1.53, 94, 0.81, 1.48);
  detour(w, -2.184, 90.746, 1.18);
  secret(w, 1, -2.83, 96, 1.53);
  detour(w, -3.221, 100.63, 1.03);
  creature(w, 'bloom', 0.22, 106, 0.55, 0.37);
  spikes(w, -1.54, 118, 0.55, 3.55);
  crusher(w, -1.44, 132, 0.41, 'stone', 0.8);
  creature(w, 'monkey', 1.47, 142, 0.79, 1.38);
  secret(w, 2, -3.04, 143, 1.5);
  barrel(w, -2.66, 160, 1.32);
  creature(w, 'bloom', -0.64, 163, 1.32, 0.481);
  crusher(w, -0.77, 172, 0.76, 'stone', 1.83);
  crusher(w, 1.742, 175, 0.76, 'stone', 0);
  secret(w, 3, 4.978, 177, 1.64);
  enemy(w, 0, 191, 0.51, 1.85, 1.77);
  creature(w, 'monkey', 0.58, 208, 0.41, 1.24);
  barrel(w, 0.26, 218, 0.57);
  spikes(w, 0.51, 226.6, 0.76, 1.88);
  w.chase = { start: 192, speed: 5.283, front: null };
}

function foundry(w) {
  layout(w, [
    [73, 85, 0, 0.61, 6.31, 'belt'],
    [87, 93, -1.53, 0.72, 4.54, 'lift', 1.24],
    [95, 105, -1.6, 0.93, 4.64],
    [107, 114, 0.87, 0.93, 5.26, 'belt'],
    [116, 122, 1.44, 1.11, 4.48, 'lift', 1.411],
    [124, 134, 0, 0.81, 6.41],
    [136, 148, 1.4, 0.51, 4.59, 'catwalk'],
    [150, 156, -0.61, 0.62, 4.44, 'lift', 1.45],
    [158, 170, 0, 0.86, 6.73],
    [172, 179, -1.5, 0.51, 4.6, 'catwalk'],
    [181, 193, 0, 0.51, 6.86],
    [195, 206, 0, 0.66, 6.46, 'belt'],
    [208, 216, -1.44, 0.45, 4.781, 'blast'],
    [218, 229, 0.48, 0.56, 6.587, 'blast'],
    [231, 245, 0, 0.68, 7, 'finish'],
  ]);
  marker(w, 66, 0.61);
  marker(w, 127, 0.81);
  marker(w, 186, 0.51);
  creature(w, 'walker', 0, 78, 0.61, 2.12);
  crusher(w, 1.55, 82, 0.61, 'piston', 0.19);
  secret(w, 1, 3.46, 90, 1.69);
  crusher(w, -2.613, 98, 0.93, 'grab', 1.48);
  crusher(w, -0.526, 102, 0.93, 'grab', 0.012);
  barrel(w, 2.54, 110, 0.93);
  jets(w, -0.23, 111, 0.93, 2.79, 1);
  creature(w, 'furnace', -1, 132, 0.81, 0.76);
  enemy(w, 1.42, 142, 0.51, 1.353, 2.23);
  detour(w, -2.37, 139.04, 1.08);
  secret(w, 2, -3, 144, 1.46);
  detour(w, -3.41, 148.258, 0.932);
  saw(w, 162, 0.86);
  jets(w, 1.319, 167, 0.86, 3.5, 0.761);
  creature(w, 'walker', -1.521, 175, 0.51, 1.56);
  secret(w, 3, 3.09, 176, 1.33);
  barrel(w, -2, 189, 0.51);
  crusher(w, -1.63, 198, 0.66, 'piston', 0.426);
  crusher(w, 1.37, 202, 0.66, 'piston', 2.52);
  creature(w, 'furnace', -2.082, 213, 0.45, 0.86);
  saw(w, 223, 0.56);
  w.chase = { start: 191, speed: 5.541, front: null };
}
function bay(w) {
  layout(w, [
    [-4, 11, 0, 0, 6.47, 'dock'],
    [13, 20, 1.42, 0.16, 4.75, 'boat', 0.767],
    [22, 34, 0, 0.48, 6.21, 'dock'],
    [36, 43, -1.77, 0.48, 4.56, 'dock'],
    [45, 51, 0.24, 0.68, 4.66, 'boat', 1.17],
    [53, 60, 1.581, 0.52, 4.76, 'dock'],
    [62, 72, 0, 0.56, 6.6, 'lunar'],
    [74, 80, -1.1, 0.69, 4.5, 'phase'],
    [82, 94, -1.53, 0.95, 4.67, 'lunar'],
    [96, 102, 1.23, 0.89, 4.78, 'orbit'],
    [104, 112, 1.71, 1.22, 4.61, 'phase'],
    [114, 121, 0, 0.66, 4.524, 'boat', 1.44],
    [123, 136, 0, 0.52, 6.624, 'dock'],
    [138, 148, 1.62, 0.52, 4.48, 'dock'],
    [150, 156, 0.081, 0.87, 4.21, 'boat', 1.51],
    [158, 165, -1.67, 1.381, 4.486, 'phase'],
    [167, 179, -1.52, 1.16, 4.85, 'lunar'],
    [181, 193, 0, 1.04, 6.71, 'lunar'],
    [195, 201, 1.19, 1.74, 5.88, 'orbit'],
    [203, 209, -1.21, 2.58, 5.723, 'orbit'],
    [211, 217, -1.4, 3.48, 5.462, 'orbit', 0.769],
    [219, 225, 1.32, 4.32, 5.71, 'orbit'],
    [227, 233, 0.2, 5.18, 5.56, 'orbit', 1.32],
    [235, 245, 0, 6.04, 7, 'finish'],
  ]);
  marker(w, 28, 0.48);
  marker(w, 66, 0.56);
  marker(w, 126, 0.52);
  marker(w, 186, 1.04);
  coin(w, 0, 2, 0.81);
  coin(w, 0.143, 8.5, 0.812);
  barrel(w, -1.756, 6, 0);
  creature(w, 'pirate', 0, 25, 0.48, 1.86);
  creature(w, 'bat', -1.762, 40, 0.48, 1.69);
  spikes(w, 2.39, 56, 0.52, 2.766);
  barrel(w, 2.064, 68, 0.56);
  creature(w, 'ghost', -1.53, 87, 0.95, 1.62);
  secret(w, 1, 2.731, 89, 1.852);
  creature(w, 'bat', 0, 132, 0.52, 2.354);
  creature(w, 'pirate', 1.62, 143, 0.52, 1.34);
  secret(w, 2, -2.56, 146, 1.49);
  creature(w, 'ghost', -1.54, 171, 1.16, 1.58);
  barrel(w, -2.87, 175, 1.16);
  detour(w, 2.44, 170.51, 1.652);
  secret(w, 3, 2.75, 176, 2.02);
  detour(w, 3.8, 180.567, 1.912);
  creature(w, 'bat', 0, 190, 1.04, 2.38);
}
function refine(w) {
  if (w.id === 1) {
    crusher(w, 1.59, 108, 0.55, 'stone', 0.291);
    spikes(w, 2.26, 183, 0.51, 1.83);
    creature(w, 'bloom', 1.092, 216, 0.57, 0.386);
  } else if (w.id === 2) {
    crusher(w, 1.39, 130, 0.81, 'grab', 1.446);
    jets(w, 2.101, 146, 0.51, 1.977, 0.333);
    spikes(w, -1.996, 220, 0.56, 2.09);
  } else {
    event(w, 'bolt', -2.592, 91, 0.95, 0.31);
    event(w, 'wind', -1, 142.3, 0.52, 3.56);
    event(w, 'ray', 0, 183, 1.04, 1.34);
  }
}
function mountain(w) {
  layout(w, [
    [-4, 12, 0, 0, 6.65, 'peak'],
    [14, 22, 1.32, 0.39, 4.5, 'rope'],
    [24, 33, -0.74, 0.61, 5.23, 'peak'],
    [35.34, 41.81, -1.6, 0.933, 4, 'liftAir', 0.617],
    [44, 56, 0, 0.72, 6.85, 'peak'],
    [58, 68, 1.46, 1.19, 4.05, 'rope'],
    [70.41, 81, -0.31, 1.13, 5.6, 'peak'],
    [83.5, 91, -1.77, 0.91, 4, 'brittle'],
    [93, 104, 0, 1.11, 6.65, 'peak'],
    [106.38, 112, 1.56, 1.481, 3.79, 'liftAir', 0.81],
    [114.18, 121, -0.59, 1.831, 4.3, 'ship', 1.29],
    [123.61, 132, -1.638, 2.28, 4.13, 'peak'],
    [134, 141, 0.141, 2.34, 4, 'liftAir', 1.293],
    [143, 156, 0, 2, 6.83, 'peak'],
    [158, 167, -1.134, 1.638, 4.43, 'rope'],
    [169.5, 178, 1.1, 1.49, 4.36, 'brittle'],
    [180, 187, 1.611, 1.731, 3.917, 'ship', 1.16],
    [189.3, 202, 0, 1.47, 6.9, 'peak'],
    [204, 211, -1.633, 1.82, 4.02, 'ship', 0.92],
    [213, 223, 0.52, 1.89, 4.3, 'escape'],
    [225, 233, 1.761, 2.24, 3.68, 'ship', 1.142],
    [235.35, 244, -0.414, 2.08, 4.31, 'escape'],
    [246, 252, -1.75, 2.21, 3.911, 'liftAir', 0.855],
    [254.24, 269, 0, 2.427, 7, 'finish'],
  ]);
  for (const [d, y] of [
    [48, 0.72],
    [96, 1.11],
    [148, 2],
    [195, 1.47],
  ])
    marker(w, d, y);
  for (const args of [
    ['goat', 0, 8, 0, 2.3],
    ['hawk', -0.741, 28, 0.61, 1.628],
    ['sentry', -0.36, 76, 1.13, 2.281],
    ['bellows', 0.1, 101, 1.11, 1.182],
    ['hawk', -1.62, 128, 2.28, 1.393],
    ['goat', 0.23, 153, 2, 2.1],
    ['sentry', 1.165, 174, 1.49, 1.417],
    ['hawk', 0.26, 217, 1.89, 1.561],
    ['goat', -0.82, 241, 2.08, 1.39],
  ])
    guardian(w, ...args);
  for (const args of [
    ['wind', 1, 18, 0.39],
    ['wheel', 0, 53, 0.72, 0.72],
    ['wind', -1, 62, 1.19],
    ['wheel', -0.31, 73, 1.13, 1.821],
    ['wind', 1, 119, 1.831],
    ['bolt', -2.259, 162, 1.638, 0.72],
    ['bolt', 1.881, 172, 1.49, 2.19],
    ['bolt', -1.376, 192, 1.47, 1.41],
    ['wind', -1, 208, 1.82],
    ['wheel', 0.52, 220, 1.89, 2.36],
    ['bolt', -0.42, 238, 2.08, 0.64],
  ])
    event(w, ...args);
  spikes(w, -1.163, 87, 0.91, 2.99);
  barrel(w, -1.78, 4, 0);
  barrel(w, 2.04, 146, 2);
  barrel(w, -1.48, 199, 1.47);
  secret(w, 1, 3.65, 29, 1.39);
  secret(w, 2, 2.662, 128, 3.042);
  secret(w, 3, -3.24, 175, 2.23);
  detour(w, 2.47, 123.08, 2.11);
  detour(w, -2.62, 179.58, 2.13);
  w.chase = { start: 199, speed: 5.287, front: null };
}
function eclipse(w) {
  layout(w, [
    [-4, 13, 0, 0, 6.78, 'marble'],
    [15.33, 22, -1.72, 0.389, 4.24, 'dial'],
    [24.4, 33, 0.62, 0.56, 5.63, 'marble'],
    [35.22, 43, 1.61, 0.91, 4.32, 'sun'],
    [45.27, 57, 0, 0.82, 6.76, 'marble'],
    [59.24, 68, -1.5, 0.62, 4.58, 'mirror'],
    [70.46, 77, 0.61, 1.06, 4.32, 'dial', 0.899],
    [79.12, 87, 1.714, 1.32, 4.151, 'moon'],
    [89.44, 103, 0, 1.21, 6.67, 'marble'],
    [105.41, 115, -1.397, 1.13, 4.291, 'brittle'],
    [117.11, 124, 0.59, 0.57, 4.364, 'dial'],
    [126.52, 135, 1.52, 0.392, 4.333, 'marble'],
    [137.34, 144, -0.42, 0.59, 3.867, 'sun'],
    [146.47, 158, 0, 0.72, 6.82, 'marble'],
    [160.37, 167, -1.062, 1.24, 4.441, 'dial', 1.1],
    [169.51, 178, 1.236, 1.416, 4.48, 'moon'],
    [180.22, 188, 1.556, 1.056, 4.66, 'belt'],
    [190.45, 197, -0.72, 0.991, 4.42, 'dial', 1.249],
    [199, 212, 0, 1.21, 6.73, 'marble'],
    [214.57, 222, -1.55, 1.51, 3.938, 'marble'],
    [224.13, 231, 0.219, 1.851, 4.209, 'sun'],
    [233.2, 242, 1.532, 2.158, 4.21, 'belt'],
    [244.47, 251, -0.64, 2.493, 4.322, 'dial', 1.3],
    [253.2, 261, -1.74, 2.936, 3.991, 'brittle'],
    [263.36, 277, 0, 3.214, 7, 'finish'],
  ]);
  for (const [d, y] of [
    [48, 0.82],
    [94, 1.21],
    [150, 0.72],
    [203, 1.21],
  ])
    marker(w, d, y);
  for (const args of [
    ['sentry', 0, 9, 0, 2.45],
    ['lion', 0.62, 28, 0.56, 1.67],
    ['shade', -1.4, 64, 0.62, 1.354],
    ['oracle', 0, 100, 1.21, 1.92],
    ['lion', -1.1, 110, 1.13, 1.462],
    ['shade', 1.36, 128.736, 0.392, 1.45],
    ['sentry', 1.5, 184, 1.056, 1.83],
    ['oracle', 0.12, 209, 1.21, 1.433],
    ['lion', -1.61, 218, 1.51, 1.46],
    ['shade', 1.55, 237, 2.158, 1.566],
    ['sentry', -1.59, 257, 2.936, 1.371],
  ])
    guardian(w, ...args);
  for (const args of [
    ['ray', 0, 6, 0],
    ['wall', 0, 53, 0.82, 1.79],
    ['ray', -1.5, 66, 0.62, 2.73],
    ['wall', 0, 91, 1.21, 2.641],
    ['ray', -1.4, 112, 1.13, 0.97],
    ['wall', 1.52, 130.921, 0.392, 1.467],
    ['ray', 0, 155, 0.72, 1.44],
    ['bolt', 1.51, 186, 1.056, 1.29],
    ['wall', 0, 201, 1.21, 3.2],
    ['ray', 1.53, 240, 2.158, 0.71],
    ['wall', 0, 266, 3.214, 0.734],
  ])
    event(w, ...args);
  for (const f of w.floors) if (f.kind === 'belt') f.belt = 1.36;
  crusher(w, -1.24, 51, 0.82, 'stone', 0.51);
  crusher(w, 1.58, 153, 0.72, 'stone', 1.16);
  barrel(w, 2, 4, 0);
  barrel(w, -2, 148, 0.72);
  barrel(w, 2, 206, 1.21);
  secret(w, 1, 2.896, 63, 1.499);
  secret(w, 2, -2.76, 130, 1.34);
  secret(w, 3, 2.81, 218, 2.227);
  detour(w, -2.48, 125.23, 0.726);
  detour(w, 2.759, 213.38, 1.573);
}
