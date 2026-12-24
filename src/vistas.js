import * as T from 'three';
import {
  group,
  box,
  ball,
  rock,
  cyl,
  stick,
  hoop,
  disc,
  ring,
  star,
  lit,
  glow,
  bake,
  gold,
  lemon,
  ink,
  cream,
  red,
  teal,
  PI,
  tau,
  abs,
  max,
  min,
  sin,
  cos,
  rand,
  texture,
  mesh,
} from './art.js';
import { palm, bush, falls, idol, cog, crystal, lamp } from './world.js';
import { airBalloon, sphinx, vanes } from './heights.js';
const sides = [-1, 1],
  amber = lit(0xffdf83),
  blue = lit(0x66f5ff),
  iron = 0x32304e,
  copper = 0xd06438,
  wood = 0x8e452c;
const palette = [
  [],
  [0xebad5d, 0x297967, 0xffdf94],
  [0x73667e, 0x422c4d, 0xff9635],
  [0xb16847, 0x372146, 0xffc362],
  [0xffce8a, 0x963c41, 0xfff0ac],
  [0x514265, 0x241933, 0xffb935],
];
function batch(g, cast = false) {
  bake(g, cast);
  bake(g, false, false, true);
  return g;
}
const grain = new Map(),
  tile = new T.PlaneGeometry(1, 1);
// Shared painted surfaces. Small nicks, mineral veins and knots stay in texture space.
function surface(kind) {
  if (grain.has(kind)) return grain.get(kind);
  const map = texture((c, n) => {
    c.fillStyle = '#fffbf4';
    c.fillRect(0, 0, n, n);
    for (let i = 0; i < 165; i++) {
      const x = rand(0, n),
        y = rand(0, n),
        len = rand(8, 124);
      c.strokeStyle = kind === 'marble' ? '#7573963f' : '#73332226';
      c.lineWidth = rand(0.35, 2.1);
      c.beginPath();
      c.moveTo(x, y);
      if (kind === 'timber') c.bezierCurveTo(x + len * 0.28, y - 7, x + len * 0.6, y + 5, x + len, y);
      else c.lineTo(x + len * 0.21, y + rand(-9, 9));
      c.stroke();
    }
    if (kind === 'timber')
      for (let i = 0; i < 6; i++) {
        c.strokeStyle = '#60221055';
        c.beginPath();
        c.ellipse(rand(0, n), rand(0, n), 14, 3, 0, 0, tau);
        c.stroke();
      }
    if (kind === 'marble')
      for (let i = 0; i < 7; i++) {
        c.beginPath();
        c.moveTo(0, i * 40);
        c.lineTo(120, i * 40 + 24);
        c.lineTo(184, i * 40 + 7);
        c.lineTo(256, i * 40 + 29);
        c.stroke();
      }
  });
  const mat = new T.MeshLambertMaterial({ map, color: 0xffffff });
  grain.set(kind, mat);
  return mat;
}
const paints = new Map();
function painted(g, kind, color, width, length) {
  const key = kind + color;
  if (!paints.has(key)) {
    const m = surface(kind).clone();
    m.color.set(color);
    paints.set(key, m);
  }
  const top = mesh(g, tile, paints.get(key), 0, 0.005, 0);
  top.rotation.x = -PI / 2;
  top.scale.set(width, length, 1);
  top.castShadow = false;
}
export function deck(w, f) {
  const { g, kind, width: b } = f,
    L = f.end - f.start,
    r = b / 2;
  const [base, edge, line] = palette[w.id];
  const timber = ['root', 'basket', 'plank', 'ship', 'ghost', 'blade', 'log'].includes(kind);
  const round = ['gear', 'dial', 'orbit', 'root', 'blade'].includes(kind);
  if (kind === 'wake') {
    for (const s of sides)
      for (let j = -4; j <= 4; j++) ball(g, blue, s * r, 0.015, j * 2.15, 0.167, 0.091, 0.415, 6);
    batch(g);
    return;
  }
  if (round) {
    const radius = min(r, L / 2);
    const dial = group(g);
    // The top follows the short axis of the landing, with a matching collision disc.
    if (L > 5.2) {
      box(g, edge, 0, -0.52, 0, b - 0.08, 0.84, L, 0.117);
      box(g, timber ? wood : base, 0, -0.06, 0, b - 0.11, 0.104, L);
      for (const s of sides) box(g, line, 0, 0.002, s * (L / 2 - 0.117), b - 0.11, 0.072, 0.118);
    } else f.radius = radius;
    f.omega = L > 5.2 ? 0 : kind === 'gear' ? 1.26 : kind === 'orbit' ? 0.64 : 0;
    cyl(dial, timber ? wood : edge, 0, -0.518, 0, radius, radius * 0.817, 1.02, 20);
    cyl(dial, timber ? 0xecaa61 : base, 0, -0.071, 0, radius, radius, 0.14, 24);
    for (const n of [0.31, 0.71, 0.96]) hoop(dial, timber ? 0x9a4f23 : gold, 0, 0.012, 0, radius * n, 0.033, 24);
    for (let j = 0; j < 16; j++) {
      const a = group(dial);
      a.rotation.y = (j * PI) / 8;
      box(a, timber ? wood : line, 0, -0.211, radius * 0.966, 0.212, 0.367, kind === 'gear' ? 0.751 : 0.222);
      if (!timber) box(a, line, 0, 0.023, radius * 0.82, 0.156, 0.037, 0.151).rotation.y = 0.785;
    }
    star(dial, timber ? cream : lemon, 0, 0.031, 0, 0.618, 0.43, 8).rotation.x = -PI / 2;
    if (kind === 'blade')
      for (const s of sides)
        for (let i = -1; i < 2; i++)
          box(g, blue, 0.58 * s, -1.23 + i * 0.312, 0, 0.641, 0.082, 0.107).rotation.z = -s * 0.51;
    if (kind === 'gear' && L > 5.2) {
      dial.position.y = 0.027;
      batch(dial, true);
      w.anim.push(() => {
        if (g.visible) dial.rotation.y = w.clock * 1.425;
      });
    }
    if (kind === 'root') bush(g, -r + 0.31, -0.3, 0, 0.78, true);
  } else {
    const top = kind === 'roof' ? 0xb63a54 : kind === 'ghost' ? 0x485675 : timber ? 0xc47843 : base;
    box(g, edge, 0, -0.57, 0, b, 1.063, L, 0.112);
    box(g, top, 0, -0.119, 0, b - 0.08, 0.231, L - 0.07);
    painted(g, timber ? 'timber' : w.id === 5 ? 'marble' : 'stone', top, b - 0.095, L - 0.08);
    const n = Math.ceil(L / (timber ? 0.68 : 1.55));
    for (let j = 0; j < n; j++) {
      const z = L * ((j + 0.5) / n - 0.5);
      box(g, edge, 0, 0.006, z, b - 0.06, 0.011, 0.036);
      if (!timber)
        for (let k = -1; k <= 1; k++)
          box(g, edge, ((k + 0.21 * (j % 2)) * b) / 3, 0.006, z + (L / n) * 0.5, 0.035, 0.01, L / n);
      for (const s of sides) {
        box(g, line, s * (r - 0.154), 0.021, z, 0.113, 0.055, L / n - 0.045);
        box(g, edge, s * (r - 0.332), 0.022, z + 0.251, 0.105, 0.041, 0.105).rotation.y = 0.785;
        if (j % 2 === 0) box(g, line, s * r, -0.395, z, 0.129, 0.73, 0.291);
      }
    }
    if (kind === 'ghost' || kind === 'rail' || (kind === 'sand' && L > 12))
      for (const d of sides) {
        const x = d * (r - 0.112);
        for (const j of [-1, 1]) {
          cyl(g, kind === 'ghost' ? wood : edge, x, 0.48, j * (L / 2 - 0.496), 0.108, 0.136, 1.092, 7);
          ball(g, kind === 'ghost' ? blue : amber, x, 1.074, j * (L / 2 - 0.496), 0.166);
        }
        for (const j of [-1, 1])
          stick(g, kind === 'ghost' ? blue : line, [x, 0.512, 0], [x, 0.89, j * (L / 2 - 0.496)], 0.043);
      }
    if (kind === 'rail')
      for (const s of sides)
        for (let i = -1; i <= 1; i++) box(g, ink, i * 2.54 + s * 0.67, 0.038, 0, 0.106, 0.08, L);
    if (kind === 'roof') for (const s of sides) box(g, iron, s * r, -2.61, 0, 0.217, 4.81, L);
    if (kind === 'ship' || kind === 'basket') {
      ball(g, wood, 0, -0.86, 0, r, 0.942, L * 0.48);
      for (const s of sides) {
        if (kind === 'basket' && f.start < -376 && s === 1) continue;
        for (const j of sides)
          stick(g, gold, [s * r, 0.05, j * L * 0.421], [s * r * 1.616, 4.43, j * L * 0.431], 0.043);
        ball(g, s === 1 ? red : cream, s * r * 1.631, 4.86, 0, 0.852, 1.07, L * 0.631);
        if (kind === 'ship') {
          const prop = vanes(group(g, s * (r + 0.18), -0.73, L * 0.346), 0.343);
          w.anim.push((t) => {
            if (g.visible) prop.rotation.z = t * s * 8;
          });
        }
      }
    } else if (kind === 'log') {
      for (let i = -2; i <= 2; i++) {
        cyl(g, wood, i * 0.913, -0.326, 0, 0.477, 0.456, L + 0.28).rotation.x = PI / 2;
        disc(g, 0xffcb77, i * 0.913, -0.326, L * 0.5 + 0.171, 0.371, 0.095);
        ring(g, wood, i * 0.913, -0.326, L * 0.5 + 0.222, 0.236, 0.029);
      }
    } else if (kind === 'elevator') {
      for (const s of sides) cyl(g, iron, s * 1.21, -6.8, 0, 0.38, 0.53, 12.6);
    } else if (kind === 'peak' || kind === 'sand' || kind === 'ruin') {
      rock(g, edge, 0, -2.9, 0, r * 0.978, 2.586, L * 0.54);
      if (kind === 'sand') bush(g, r - 0.06, -0.481, -L * 0.24, 0.67, true);
    } else if (kind === 'obsidian' || kind === 'vault') {
      for (const s of sides)
        for (let i = -2; i <= 2; i++)
          box(g, line, s * (r - 0.5), 0.034, L * 0.188 * i, 0.268, 0.047, 0.268).rotation.y = 0.785;
      hoop(g, gold, 0, 0.029, 0, 1.05, 0.043);
      star(g, kind === 'vault' ? blue : gold, 0, 0.048, 0, 0.918, 0.4, 8).rotation.x = -PI / 2;
    }
  }
  batch(g, true);
}
function house(g, ghost = false) {
  box(g, ghost ? 0x33617b : 0x643a55, 0, 1, 0, 5.7, 7.77, 6.51);
  for (let i = 0; i < 5; i++) box(g, i % 2 ? 0xa0395f : 0x954378, 0, 4.9 + i * 0.459, 0, 6.64 - i * 1.24, 0.586, 7);
  for (const s of sides) {
    for (let j = -1; j < 2; j++) {
      box(g, iron, s * 1.36, j * 1.54 + 1, 3.29, 1.18, 1.393, 0.152);
      box(g, ghost ? blue : amber, s * 1.36, j * 1.54 + 1, 3.388, 0.765, 1.023, 0.085);
      box(g, ink, s * 1.36, j * 1.54 + 1, 3.46, 0.073, 1.14, 0.074);
    }
    box(g, wood, s * 2.615, 1, 3.354, 0.276, 7.72, 0.316);
  }
}
function mast(g, ghost) {
  cyl(g, wood, 0, 2.5, 0, 0.152, 0.262, 10);
  for (let i = 0; i < 3; i++) {
    const y = 2.3 + i * 1.86;
    box(g, wood, 0, y + 0.87, 0, 5.63 - i, 0.13, 0.151);
    for (let j = -3; j <= 3; j++)
      box(
        g,
        ghost ? 0x407784 : j % 2 ? cream : red,
        (0.74 - 0.13 * i) * j,
        y,
        -0.066 * j * j,
        0.792 - 0.13 * i,
        1.59,
        0.18,
      );
  }
  star(g, ghost ? blue : gold, 0, 4.11, 0.152, 0.66);
}
function turbine(w, g, r) {
  const v = vanes(group(g, 0, 4.38, 1.461), r);
  w.anim.push((t) => {
    if (g.visible) v.rotation.z = t * 0.567;
  });
  cyl(g, cream, 0, 0.82, 0, 1.267, 2.65, 10);
  cyl(g, red, 0, 6.51, 0, 0.081, 2.17, 2.81);
  for (let j = -1; j < 2; j++) box(g, teal, j * 0.617, 3.82, 1.46, 0.374, 1.454, 0.145);
}
function machine(w, g, k) {
  cyl(g, iron, 0, 2, 0, 1.872, 2.2, 12, 10);
  for (let j = 0; j < 5; j++) cyl(g, j === 3 ? amber : copper, 0, j * 2 - 0.45, 0, 2.23, 2.31, 0.284, 10);
  const wheel = batch(cog(g, 0, 2.6, 2.4, 2.28, k % 2 ? gold : copper));
  w.anim.push((t) => {
    if (g.visible) wheel.rotation.z = t * (k % 2 ? 1 : -1) * 0.84;
  });
  for (const s of sides) {
    cyl(g, copper, 2 * s, 0.53, 1.51, 0.343, 0.332, 9);
    for (let j = 0; j < 5; j++) cyl(g, iron, 2 * s, j * 1.56 - 2, 1.51, 0.433, 0.428, 0.24);
  }
}
function chamber(w, g, k) {
  for (let i = 0; i < 3; i++) {
    const rim = group(g);
    rim.rotation.y = (i * PI) / 3;
    ring(rim, i === 1 ? gold : 0x99314f, 0, 0, 0, 3.6 + i * 0.57, 0.129, 32);
    for (let j = 0; j < 10; j++)
      star(rim, i % 2 ? amber : blue, 4.11 * sin(j * 0.628), 4.11 * cos(j * 0.628), 0, 0.231);
    batch(rim);
    w.anim.push(() => {
      if (g.visible) rim.rotation.z = w.clock * (0.312 + k * 0.001) * (i % 2 ? -1 : 1);
    });
  }
  ball(g, ink, 0, 0, 0, 2.16);
  hoop(g, gold, 0, 0, 0, 2.54, 0.132);
}
// Special landmarks in the approach. Small ornaments are baked into the static parent.
// Moving parts keep an independent pivot and are animated only while the sector is in range.
function accent(w, g, k, s, side, sign, bonus) {
  const id = w.id;
  if (id === 1) {
    if (bonus) {
      box(g, 0x29304c, 0, 1.14, -0.96, 10.36, 20, 4);
      for (const a of sides) {
        cyl(g, 0x394659, a * 4.18, 1.38, 1.84, 0.858, 1.26, 14.73, 7);
        for (let j = 0; j < 5; j++)
          cyl(g, j === 2 ? gold : 0x738a84, a * 4.18, j * 2.15 - 1.11, 1.84, 1.16, 1.22, 0.31, 7);
        ball(g, amber, a * 3.47, 2.77, 2.71, 0.222, 0.568, 0.263);
        glow(g, 0xff8821, a * 3.47, 2.77, 2.82, 3.8);
      }
      idol(g, 0, 1.21, 1.31, 1.87);
      return;
    }
    if ((s > 355 && s < 463) || k % 3 === 0) {
      for (let j = -1; j < 2; j++) {
        const q = j * 2.67;
        cyl(g, 0x456360, q, 1.41, 2.06, 0.391, 0.541, 6.83, 7);
        cyl(g, 0xc1ab63, q, 4.6, 2.06, 0.531, 0.523, 0.263, 7);
      }
      box(g, 0x495751, 0, 5.04, 2, 7.39, 0.546, 1.17, 0.09);
      box(g, 0x4bad54, 0, 5.394, 2.04, 7.64, 0.225, 1.3);
      for (let j = 0; j < 12; j++) {
        const h = 0.24 + 0.69 * (1 + sin(j * 3.11 + k));
        cyl(g, 0x55962d, j * 0.593 - 3.41, 5.34 - h * 0.5, 2.81, 0.086, 0.011, h, 5);
      }
    }
    if (k % 2 === 0 && !side && s < 175) {
      const bird = group(g, 0, 2.42, 4.93);
      ball(bird, red, 0, 0, 0, 0.189, 0.234, 0.318);
      ball(bird, lemon, 0, 0.067, 0.261, 0.143);
      for (const d of sides) ball(bird, teal, d * 0.213, 0.08, 0, 0.471, 0.061, 0.16).rotation.z = d * 0.43;
      batch(bird);
      w.anim.push((t) => {
        if (g.visible) {
          bird.position.y = 2 + sin(t * 3 + k) * 0.54;
          bird.position.x = sin(t * 0.72) * 2.1;
          bird.rotation.z = 0.43 * sin(t * 9);
        }
      });
    }
  } else if (id === 2) {
    if ((s > 355 && s < 460) || bonus || k % 3 === 2) {
      const press = group(g, 0, 3.17, 3.18);
      for (const a of sides) {
        cyl(press, 0x8491ac, a * 0.92, 2.81, 0, 0.278, 0.287, 6.318);
        box(press, iron, 1.37 * a, -0.48, 0, 0.44, 1, 0.6).rotation.z = -a * 0.476;
        box(press, gold, a * 1.323, -0.96, 0, 0.758, 0.251, 0.675);
      }
      box(press, copper, 0, 0, 0, 3.67, 0.88, 1.42, 0.09);
      for (let j = -2; j < 3; j++) box(press, ink, j * 0.65, 0, 0.721, 0.321, 0.839, 0.06).rotation.z = -0.42;
      box(press, amber, 0, 0.463, 0, 3.71, 0.068, 1.51);
      batch(press);
      w.anim.push((t) => {
        if (g.visible) press.position.y = 2.12 + 2.17 * cos(t * 2.04 + k * sign);
      });
    }
    if (s > 180 && s < 278) {
      box(g, iron, 0, -0.496, 1.116, 10.03, 0.638, 4);
      for (let j = -2; j < 3; j++) {
        box(g, copper, j * 2, 0, 2.612, 1.281, 0.71, 1.249);
        box(g, amber, j * 2, 0.367, 2.612, 1.313, 0.097, 1.273);
      }
    }
    if (k % 2 === 0 && !side) {
      const fog = group(g, 2, 3.74, 2.23);
      for (let j = 0; j < 5; j++)
        ball(fog, 0xe9a17c, sin(j * 2.59) * 0.35, j * 0.59, 0, 0.322 + 0.11 * j, 0.43 + 0.12 * j, 0.43, 7);
      batch(fog);
      w.anim.push((t) => {
        if (g.visible) {
          const p = (t * 0.66 + k) % 1;
          fog.position.y = 4.92 + p * 2.8;
          fog.scale.setScalar(sin(p * PI));
        }
      });
    }
  } else if (id === 3) {
    if (s < 196 && !bonus) {
      for (let i = -1; i < 2; i++) {
        box(g, 0x3a203b, i * 2.48, 4.72, 3.13, 0.124, 1.51, 1.661);
        box(g, i === 0 ? red : cream, i * 2.48, 4.894, 3.91, 2.32, 0.153, 1.7).rotation.x = 0.413;
        box(g, 0xbb824a, i * 2.48, 1.61, 3.413, 1.788, 0.123, 0.456);
        for (let j = -2; j <= 2; j++) box(g, wood, i * 2.48 + j * 0.321, 1.97, 3.577, 0.063, 0.76, 0.063);
        box(g, wood, i * 2.48, 2.347, 3.577, 1.79, 0.084, 0.085);
      }
      cyl(g, 0x633140, 1.81, 6.927, 1.86, 0.467, 0.529, 3.439, 6);
      cyl(g, 0xffb873, 1.81, 8.52, 1.86, 0.57, 0.57, 0.225, 6);
    } else if (s > 197 && s <= 451 && !bonus) {
      if (s > 278 && s < 357) {
        if (k % 3 !== 0) {
          house(g, true);
          for (let j = 0; j < 5; j++) box(g, wood, 0, 2.84 + j * 0.18, 3.19, 7.43 - j * 0.67, 0.219, 1.1);
        } else {
          const sweep = group(g, 0, 5, 0);
          box(sweep, amber, 0, 0, 2.82, 0.31, 0.16, 5.49);
          glow(sweep, 0xffca73, 0, 0, 5.21, 2.8);
          batch(sweep);
          w.anim.push((t) => {
            if (g.visible) sweep.rotation.y = t * 1.81;
          });
        }
      } else {
        for (let j = -4; j <= 4; j++) {
          box(g, wood, j * 0.924, 0, 1.073, 0.099, 1.11, 0.12);
          if (j % 2 === 0) cyl(g, iron, j * 0.904, -0.194, 1.681, 0.183, 0.209, 1.658, 9).rotation.x = PI / 2;
        }
        box(g, s > 370 ? teal : gold, 0, 0.534, 1.081, 8, 0.135, 0.18);
        box(g, wood, 0, -1.09, 1.224, 7, 0.131, 0.177);
        const flag = group(g, 0, 7.217, 0);
        for (let j = 0; j < 6; j++)
          box(flag, s > 370 ? blue : red, 0.253 * j, 0.022 * sin(j * 2), 0, 0.265, 0.91 - 0.084 * j, 0.055);
        batch(flag);
        w.anim.push((t) => {
          if (g.visible) flag.rotation.y = 0.34 * sin(t * 5 + k);
        });
      }
    }
  } else if (id === 4 && s > 185 && s < 280) {
    // A pair of escort dirigibles mark the passage to the main turbine.
    for (const d of sides) stick(g, iron, [d * 1.61, -1, 0], [d * 2.58, 2, 0], 0.073);
    ball(g, red, 0, 3.23, 0, 5.28, 1.863, 1.748);
    for (const d of sides)
      for (let j = 0; j < 2; j++)
        ring(g, lemon, d * (1.72 + j * 1.246), 3.22, 0, 1.8 - j * 0.211, 0.106).rotation.y = PI / 2;
    box(g, wood, 0, -0.962, 0, 5.19, 1.23, 2.11, 0.267);
    for (let j = -3; j < 4; j++) disc(g, amber, j * 0.562, -0.907, 1.071, 0.188);
  } else if (id === 5) {
    if (s > 354 || bonus) {
      for (const a of sides) {
        box(g, 0x541834, a * 3.515, 2.58, 0, 1.76, 10.367, 0.149);
        for (let j = 0; j < 3; j++)
          box(g, gold, a * 3.515, 1.83 + j * 1.29, 0.129, 0.711, 0.711, 0.118).rotation.z = 0.785;
        star(g, amber, a * 3.515, 5.929, 0.166, 0.72, 0.44, 9);
      }
    }
    if (s < 56 || s > 470) {
      const fire = group(g, 0, 2, 3.66);
      cyl(g, gold, 0, 0, 3.66, 0.301, 0.51, 3.16, 8);
      cyl(g, iron, 0, 1.53, 3.66, 0.952, 0.417, 0.541, 12);
      for (let j = -1; j <= 1; j++)
        ball(fire, j === 0 ? amber : lit(0xff3d60), j * 0.327, 0.46, 0, 0.298, 0.891 - 0.27 * abs(j), 0.338, 8);
      batch(fire);
      w.anim.push((t) => {
        if (g.visible) fire.scale.y = 1 + 0.193 * sin(t * 14 + k);
      });
    }
  }
}

export function scenery(w, start, vault) {
  const id = w.id;
  for (let k = -6; k < 55; k++) {
    const bonus = k < 0,
      s = bonus ? k * 10 + 60 : k * 10,
      d = bonus ? vault + s : start + s;
    const side = bonus || (s >= 82 && s <= 188),
      climbing = s >= 282 && s <= 357;
    const y = climbing ? max(0, 8 - abs(s - 324) * 0.206) : 0;
    for (const sign of sides) {
      if ((side && sign === 1) || (id === 1 && (abs(s - 374) < 14 || abs(s - 461) < 15) && sign === 1)) continue;
      const x = sign * (side ? 7.4 : 10 + 1.191 * sin(k));
      const g = group(w.root, x, y, -d);
      g.userData.range = d;
      g.userData.near = side ? -17 : -12;
      g.rotation.y = -sign * (side ? 1.57 : 1.136);
      accent(w, g, k, s, side, sign, bonus);
      if (id === 1) {
        if (bonus) {
          batch(g);
          continue;
        }
        if (climbing) {
          cyl(g, wood, 0, 1, 0, 3, 4.71, 31, 9);
          for (let i = -2; i <= 2; i++) {
            stick(g, 0x743c30, [i, 0, 2], [i * 1.9, -4, 4.26], 0.353, 0.823);
            bush(g, i * 1.62, 3.5, 3.41, 2.3, true);
          }
        } else {
          rock(g, 0x466469, 0, -1.86, 0, 7, 5.77, 3.18);
          rock(g, 0x529e43, 0, 2.16, 0, 6.4, 1.58, 3.15);
          for (const a of [-3, 0, 3]) bush(g, a, 2.92, 1.94, 1.86, k % 2 === 0);
          if (k % 2 === 0 || side) palm(g, 2, 2.67, 1.33, 0.79, 0.78);
          if (side || k % 3 === 0) {
            const fall = falls(w, x - sign * 3.23, -d, 6.62, side ? 4.16 : 2.39);
            if (side) fall.rotation.y = 1.57;
          }
          if (s > 465 || k % 3 === 1) idol(g, -2.6, 1.47, 2.7, 1.52);
        }
      } else if (id === 2) {
        machine(w, g, k);
        if (side || (s > 358 && s < 457)) {
          box(g, iron, 0, 1, -1.33, 10.177, 15, 2);
          for (let j = 0; j < 4; j++) box(g, j % 2 ? copper : amber, 0, j * 2.08 - 1, 0.16, 10.1, 0.19, 0.211);
        }
      } else if (id === 3) {
        if (s > 454 || bonus) {
          rock(g, 0x392952, 0, 0, 0, 6.43, 5.81, 3.21);
          for (let j = -2; j <= 2; j++) crystal(g, j * 1.72, -1, 2.36, rand(1.7, 4.88), j % 2 ? 0x6393ff : 0x34ddd6);
        } else if (climbing) {
          if (k % 3 === 0) {
            for (let j = 0; j < 9; j++) cyl(g, j % 2 ? cream : red, 0, j * 1.5 - 9, 0, 1.53, 1.68, 1.55);
            cyl(g, ink, 0, 4.17, 0, 2.11, 2.21, 0.43);
            ball(g, amber, 0, 5, 0, 0.814);
            glow(g, 0xffb645, 0, 5, 0, 6);
            cyl(g, red, 0, 6, 0, 0, 1.862, 1.353);
          }
        } else if (s < 196) {
          house(g);
          lamp(g, 0, 1.27, 3.61);
        } else {
          const ghost = s >= 380;
          mast(g, ghost);
          ball(g, ghost ? iron : wood, 0, -1, 0, 4.26, 1.49, 1.76);
          for (let j = -2; j <= 2; j++) disc(g, ghost ? blue : amber, j * 1.29, -0.58, 1.612, 0.176);
          w.anim.push((t) => {
            if (g.visible) {
              g.position.y = 0.252 * sin(t * 1.87 + k);
              g.rotation.z = 0.074 * sin(t + k);
            }
          });
        }
      } else if (id === 4) {
        if (k % 3 === 0 || climbing) turbine(w, g, climbing ? 1.91 : 1.28);
        else if (k % 3 === 1) airBalloon(w, x, d, k % 2 ? red : teal);
        else {
          rock(g, 0x816a68, 0, -3.33, 0, 5.33, 5.66, 3.21);
          cyl(g, cream, 0, 1.97, 0, 0.052, 3.741, 6, 6);
        }
      } else {
        cyl(g, iron, 0, 0.712, 0, 1.33, 2.12, 18, 8);
        for (let j = -2; j <= 2; j++) cyl(g, gold, 0, j * 2.76, 0, 1.85, 1.89, 0.242, 8);
        if (side || climbing || k % 4 === 0) {
          const mechanism = group(g, 0, 3, 1.551);
          chamber(w, mechanism, k);
        } else sphinx(g, 0, -1, 2.181, 1.92);
        if (side) box(g, ink, 0, 0, -2, 11, 15, 1);
      }
      batch(g);
    }
  }
  if (id === 3) {
    // Open-sided inn, with roof and front wall cut away above the path.
    for (const s of [10, 61]) {
      const g = group(w.root, 0, 0, -start - s);
      g.userData.range = start + s;
      for (const sign of sides) {
        box(g, wood, sign * 4.28, 0.6, 0, 0.38, 7.51, 9);
        for (let j = -2; j <= 2; j++) {
          box(g, iron, sign * 4, 2.88, j * 1.81, 0.38, 2.11, 1.46);
          box(g, amber, sign * 3.84, 2.91, j * 1.81, 0.12, 1.73, 1.03);
        }
        lamp(g, sign * 3.62, 1.1, 3.77);
      }
      batch(g);
    }
  }
}
export function transport(w, id) {
  const g = group(w.root);
  if (id === 2) {
    box(g, copper, 0, 0.084, 0, 1.74, 0.44, 2.04, 0.16);
    for (const s of sides) {
      box(g, iron, s * 0.791, 0.362, 0, 0.171, 0.623, 2.07);
      box(g, gold, s * 0.791, 0.69, 0, 0.19, 0.112, 2.12);
      for (const j of sides) cyl(g, iron, s * 0.871, 0.06, j * 0.719, 0.281, 0.281, 0.264).rotation.z = PI / 2;
    }
    disc(g, amber, 0, 0.136, -1.061, 0.326);
  } else {
    ball(g, wood, 0, -0.191, 0, 1.074, 0.527, 1.96);
    for (const s of sides) {
      box(g, cream, s * 0.836, 0.253, 0, 0.142, 0.372, 2.51);
      for (let i = 0; i < 3; i++) ball(g, blue, s * (1 + i * 0.086), 0.062, 1.2 + i * 0.421, 0.22, 0.11, 0.44, 6);
    }
    star(g, lemon, 0, 0.241, 1.48, 0.296);
  }
  g.visible = false;
  return batch(g, true);
}
export function sentinel(w) {
  const g = group(w.root),
    face = group(g);
  face.rotation.y = PI;
  idol(face, 0, 0, 0, 2.62);
  for (const s of sides) {
    const hand = group(g, s * 2.7, 2.31, 0);
    ball(hand, 0x445556, 0, 0, 0, 1.28, 1.5, 1.39);
    for (let i = -1; i <= 1; i++) box(hand, 0x628474, i * 0.611, 0, -1.19, 0.618, 1.54, 0.643, 0.18);
    hoop(hand, gold, 0, 0.855, 0, 1.117, 0.181);
    glow(face, 0xff2400, s * 0.77, 4.34, 1.72, 2.16);
    batch(hand, true);
    w.anim.push(() => {
      if (g.visible) hand.position.y = 2.46 + s * 1.17 * sin(w.time * 9);
    });
  }
  g.visible = false;
  return batch(g, true);
}
