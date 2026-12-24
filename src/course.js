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
import { buildPlatform, marker, cog } from './world.js';

const iron = 0x433d5a,
  bright = lit(0xfffc97),
  ember = lit(0xff7619),
  heat = lit(0xffe142);
function coin(w, x, d, y) {
  const g = group(w.root, x, y, -d);
  disc(g, 0xff9111, 0, 0, 0, 0.298, 0.093, 16);
  for (const s of [-1, 1]) {
    ring(g, gold, 0, 0, s * 0.044, 0.263, 0.035, 16);
    star(g, lemon, 0, 0, s * 0.078, 0.188, 0.538);
  }
  bake(g, false);
  glow(g, 0xffbd19, 0, 0, 0, 0.973, 0.35);
  w.items.push({ type: 'coin', x, d, y, g });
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
  const a = { type: 'enemy', x, d, y, g, origin: x, range, speed };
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
  ring(g, gold, 0, 0.401, 0, 0.542, 0.114);
  star(g, lemon, 0, 0.413, 0, 0.322);
  box(g, gold, 0, -0.496, 0, 0.207, 1.27, 0.203, 0.042);
  for (const a of [-0.976, -0.661]) box(g, lemon, 0.188, a, 0, 0.344, 0.184, 0.198, 0.04);
  hoop(g, lemon, 0, -0.234, 0, 0.153, 0.048);
  bake(g);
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
    pad(0, 61, 68, 0.58, 7, 'finish');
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
    finish(w, 0, 65.03, 0.58);
  } else {
    pad(0, -4, 10, 0, 6.3);
    pad(1.3, 12.32, 20, 0.34, 4.9);
    pad(-0.71, 22.14, 32, 0.1, 6.44);
    pad(-1.26, 34.34, 39.1, 0.42, 4.09, 'lift', 1.72);
    pad(0.65, 41.27, 50, 0.68, 5.93);
    pad(0, 52.18, 61, 0.38, 6.4);
    pad(0, 63.34, 70, 0.61, 7, 'finish');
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
    finish(w, 0, 67.18, 0.61);
  }
}
