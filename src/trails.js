import {
  clamp,
  group,
  box,
  ball,
  cyl,
  hoop,
  ring,
  star,
  lit,
  glow,
  bake,
  gold,
  lemon,
  ink,
  PI,
  abs,
  max,
  sin,
  cos,
} from './art.js';
import { marker } from './world.js';
import { guardian, event } from './heights.js';
import { creature } from './encounters.js';
import { chest } from './treasure.js';
import { scenery, deck, transport, sentinel } from './vistas.js';
import { effect } from './audio.js';

// The original temple run starts at zero. Keeping its coordinates and item order
// permits resuming a 3.0 checkpoint without translating moving objects.
export const start = -552,
  vault = -669;
export const chapters = [
  [],
  [
    'Het wortelpad',
    'Achter de waterval',
    'De wildwaterbaan',
    'De reuzenkapok',
    'De stenen jager',
    'Het verzonken hof',
  ],
  ['De gietstraat', 'Het raderwerk', 'Koperexpres', 'De hoogoven', 'De drukproef', 'De buitensteiger'],
  ['De nachtbazaar', 'Over de daken', 'De zeestraat', 'Het vuurbaken', 'De Vliegende Graaf', 'Kristalgrot'],
  ['Aan de bergkam', 'Het luchtpostnet', 'De grote zeppelin', 'De windas', 'De laatste ballon', 'De donderpas'],
  ['De zegetocht', 'Het kantelgewelf', 'Het uurglas', 'De sterrennaald', 'De zonnepoort', 'De wachters'],
];
const vaultNames = ['', 'De honingboom', 'De stempelpers', 'Het blauwe rif', 'De wolkenpost', 'De nachtwacht'];
// x centre, landing end, height, width. Distances are local to the approach.
const approach = [
  [],
  [
    [0, 19, 0, 7],
    [-1.85, 29, 0.3, 4],
    [0.57, 42, 0.61, 5],
    [2, 51, 1.08, 4.1],
    [0.21, 64, 0.55, 5.6],
    [-1.6, 72, 0.25, 3.8],
    [0, 88, 0, 7],
  ],
  [
    [0, 16, 0, 6],
    [1.82, 25, 0.64, 4],
    [0.2, 38, 0.78, 5],
    [-2, 48, 0.23, 4],
    [-1, 57, 0.23, 4],
    [1.73, 71, 0.52, 4.9],
    [0, 88, 0, 7],
  ],
  [
    [0, 18, 0, 6],
    [-1, 31, 0.74, 4.6],
    [-2.25, 40, 1.5, 4.16],
    [0.58, 49, 1.8, 4.7],
    [1.71, 60, 1.41, 4],
    [0.54, 69, 0.81, 4],
    [-1.32, 78, 0.39, 4.2],
    [0, 88, 0, 7],
  ],
  [
    [0, 16, 0, 6],
    [1.72, 24, 0.4, 4],
    [2.25, 35, 1.07, 4],
    [0, 45, 1.19, 3.67],
    [-2.3, 54, 1.37, 3.8],
    [0.44, 62, 0.91, 4],
    [1.87, 74, 0.32, 4],
    [0, 88, 0, 7],
  ],
  [
    [0, 17, 0, 6],
    [-2.19, 26, 0.36, 3.87],
    [0.31, 34, 1, 3.7],
    [2.63, 43, 1.15, 3.69],
    [0.35, 53, 1.69, 4.06],
    [-1.93, 64, 1.27, 4.71],
    [-2.18, 72, 0.77, 3.86],
    [0, 88, 0, 7],
  ],
];
// A separate silhouette and jump cadence for each side-on traverse.
const ridge = [
  [],
  [
    [111, 0],
    [121, 0.5],
    [128, 1.3],
    [139, 2.4],
    [148, 2],
    [156, 0.88],
    [167, 0.23],
  ],
  [
    [108, 0],
    [116, 0.72],
    [125, 1.73],
    [133, 1],
    [142, 1.82],
    [151, 2.49],
    [161, 1],
    [169, 0.37],
  ],
  [
    [109, 0],
    [119, 1.1],
    [127, 2.32],
    [136, 3.36],
    [145, 3.12],
    [152, 2.71],
    [159, 1.48],
    [168, 0.45],
  ],
  [
    [110, 0],
    [117, 0.77],
    [124, 1.42],
    [133, 2.1],
    [140, 2.5],
    [147, 1.16],
    [158, 1.1],
    [167, 0.25],
  ],
  [
    [107, 0],
    [115, 0.82],
    [123, 1.64],
    [130, 1.12],
    [137, 2.18],
    [144, 3],
    [152, 2],
    [160, 1],
    [168, 0.54],
  ],
];
const climb = [
  [],
  [-1, -3, -1, 1.5, 3, 1, 0.4, -1.7, -2.87, -1, 1, 0.61],
  [0, 2.25, 2.25, -0.2, -2.41, -2, 0, 2.2, 1, -1.46, -1.5, 0],
  [1, 2.33, 0.11, -2.31, -2.41, -0.49, 1.78, 2.5, 0.4, -2, -1, 0.4],
  [-0.5, 1.7, 0.3, -1.55, 0, 1.52, 0, -2.17, 0.11, 2.33, 0.2, -1.4],
  [2, 0, -2.28, 0, 2.3, 0, -2.38, -1.34, 0.3, 2.51, 0.1, -1.48],
];
const crossing = [
  [],
  [-2, 1.5, 2, -1.2, -2, 0.42, 1.8],
  [2, 1, -2, 0.7, -2, -2.31, 0.2],
  [-2.4, -1, 1.72, 2.67, 0.67, -1.69, -0.27],
  [1.38, 2.3, -0.48, -2.23, -0.27, 2.47, 0.31],
  [-2.17, 0.17, 2.27, 0.14, -2.18, 0.4, 2.61],
];
const chambers = [
  [],
  [1, 0.51, 1.15, 0.62, 0],
  [0.5, 1.26, 0.4, 1.41, 0.4],
  [1, 1.36, 2.21, 1, 0.37],
  [0.54, 1.52, 2.19, 1.83, 0.77],
  [1.41, 2.63, 1.39, 2.52, 1.2],
];
const base = ['', 'sand', 'steel', 'plank', 'peak', 'obsidian'];
function hurdle(w, d, y, low, width, x = 0) {
  const g = group(w.root, x, y, -d);
  const h = low ? 1.09 : 0;
  // The player looks at the back face when outrunning the stone keeper.
  if (w.id === 1 && d > start + 378 && d < start + 458) g.rotation.y = PI;
  if (low && d === start + 104) {
    // At right angles to the course the front panel reads edge-on. Repeat the slide cue on the end cap.
    const tip = group(g, width / 2 + 0.156, h + 0.277, 0);
    tip.rotation.y = PI / 2;
    box(tip, ink, 0, 0, 0, 0.827, 0.624, 0.146, 0.081);
    for (const sign of [-1, 1])
      box(tip, lit(0x6bffeb), sign * 0.134, 0, 0.088, 0.133, 0.458, 0.046).rotation.z = -sign * 0.81;
  }
  for (const s of [-1, 1]) {
    cyl(g, ink, (s * width) / 2, 0.845, 0, 0.094, 0.123, 1.73);
    ball(g, gold, (s * width) / 2, 1.81, 0, 0.149);
  }
  box(g, low ? 0x753046 : ink, 0, h + 0.277, 0, width, 0.55, 0.44, 0.066);
  for (let i = 0; i < width / 0.58 - 1; i++) {
    const k = i * 0.58 - width / 2 + 0.52;
    for (const s of [-1, 1])
      box(g, lit(low ? 0x6bffeb : 0xff624d), k + s * 0.091, h + 0.281, 0.242, 0.106, 0.336, 0.055).rotation.z =
        (low ? -1 : 1) * s * 0.683;
  }
  bake(g);
  bake(g, false, false, true);
  w.items.push({ type: 'beam', kind: low ? 'duck' : 'jump', d, y, x, width: width / 2, g });
}
function portal(w, x, d, y, exit) {
  const g = group(w.root, x, y, -d);
  g.userData.range = d;
  const c = lit(exit ? lemon : 0x81ffea);
  hoop(g, gold, 0, 0.049, 0, 1.12, 0.071);
  ring(g, c, 0, 1.21, 0, 1.08, 0.085);
  for (let i = 0; i < 10; i++) ball(g, gold, 1.217 * cos(i * 0.628), 1.21 + 1.217 * sin(i * 0.628), 0, 0.085);
  glow(g, exit ? 0xffbe24 : 0x00ffc7, 0, 1.16, 0, 3.45);
  bake(g);
  bake(g, false, false, true);
  const icon = star(g, c, 0, 1.3, 0.15, 0.57, 0.53, 6);
  w.anim.push((t) => {
    if (g.visible) {
      icon.rotation.y = t * 2;
      icon.position.y = 1.3 + 0.153 * sin(t * 4);
    }
  });
}
export function extend(w, coin) {
  const id = w.id;
  w.start = start;
  w.boxTotal = 0;
  w.routes = [];
  w.chapters.unshift(chapters[id][2], chapters[id][4]);
  function pad(a, b, x = 0, y = 0, width = 5, kind = base[id], travel = 0) {
    const f = { start: start + a, end: start + b, x, base: x, y, width, kind, travel, freq: 1.04 + 0.26 * sin(a) };
    f.g = group(w.root, x, y, -(f.start + f.end) / 2);
    f.g.userData.range = (f.start + f.end) / 2;
    f.g.userData.near = -19;
    w.floors.push(f);
    w.routes.push(f);
    deck(w, f, a);
    return f;
  }
  function foe(s, x, y, strong = false) {
    const species = (
      strong ? ['', 'bloom', 'sentry', 'ghost', 'hawk', 'shade'] : ['', 'monkey', 'sentry', 'pirate', 'goat', 'lion']
    )[id];
    const spawn = id === 1 || id === 3 ? creature : guardian;
    spawn(w, species, x, start + s, y, 1.24);
  }
  const prize = (kind, s, x = 0, y = 0) => chest(w, kind, x, start + s, y);
  let last = -6;
  for (const [x, b, y, width] of approach[id]) {
    const a = last < 0 ? last : last + 1.75 + id * 0.103;
    const f = pad(a, b, x, y, width);
    if (last > 0) coin(w, x, start + a + 0.46, y + 1);
    if (a > 24 && b < 71 && b - a > 7) foe((a + b) * 0.5, x, y, b > 47);
    if (a > 24 && b < 75 && b - a < 7.4) f.travel = 0.83;
    last = b;
  }
  prize('wood', 6);
  prize('cache', 11, -1.8);
  prize('iron', 84, 1.75);
  pad(88, ridge[id][0][0], 0, 0, 5.81);
  hurdle(w, start + 104, 0, true, 5.8);
  last = ridge[id][0][0];
  for (const [i, [end, y]] of ridge[id].entries()) {
    if (!i) continue;
    const a = last + 1.91 + (i % 3) * 0.21;
    const kind = ['', 'root', 'gear', 'roof', 'basket', 'orbit'][id];
    const f = pad(a, end, 0, y, 3.82, kind);
    if (id === 4 || id === 2) f.rise = 0.195;
    if (id === 5 && i % 2 === 0) f.fragile = true;
    coin(w, 0, start + (a + end) / 2, y + 1.14);
    if (i === 2) prize('cache', (a + end) / 2, 0, y);
    if (i === 4) foe((a + end) / 2, 0, y, true);
    last = end;
  }
  pad(last + 2, 196, 0, 0, 7);
  prize('fuse', 177, -2.13);
  marker(w, start + 182, 0);
  w.door = { d: start + 189, x: id % 2 ? 4.7 : -4.7, y: 0.36 };
  pad(186.7, 191.3, w.door.x, 0.36, 2.5, 'vault');
  portal(w, w.door.x, w.door.d, 0.36, false);
  if (id === 1 || id >= 4) {
    const kinds = ['', 'log', '', '', 'ship', 'orbit'];
    for (let i = 0; i < 8; i++) {
      const x = sin(i * 1.285 + id) * 1.44,
        a = 198 + i * 9.5,
        y = 0.42 + 0.31 * sin(i);
      const f = pad(a, a + 7.41, x, y, id === 4 ? 5.3 : 4.71, kinds[id], id === 1 ? 1.01 : 0.53);
      if (id === 4) f.rise = 0.34;
      if (id === 5 && i % 2 === 0) f.phase = i % 4 ? 'moon' : 'sun';
      if (i === 3 || i === 6) foe(a + 4, x, y, true);
      coin(w, x, start + a + 3.33, y + 1);
    }
  } else {
    w.vehicle = transport(w, id);
    for (let i = 0; i < 4; i++) pad(196 + 19.5 * i, 215.5 + 19.5 * i, 0, 0, 8.4, id === 2 ? 'rail' : 'wake');
    for (const [s, x] of id === 2
      ? [
          [212, -2],
          [227, 1.85],
          [246, 0],
          [259, -2],
        ]
      : [
          [209, 1.66],
          [224, -1.81],
          [241, 1.98],
          [259, 0.49],
        ]) {
      hurdle(w, start + s, 0, false, 3.47, x);
      for (let i = -1; i <= 1; i++) coin(w, x > 0 ? -2.25 : 2.25, start + s + i * 2, 1.13);
    }
  }
  pad(id === 2 || id === 3 ? 274 : 274.6, 283, 0, 0, 7);
  prize('switch', 278, -1.5);
  last = 283;
  for (const [i, x] of climb[id].entries()) {
    const a = last + 1.54,
      end = last + 6.53;
    const y = i < 7 ? (i + 1) * 1.18 : (11 - i) * 1.45;
    const kind = ['', 'root', 'elevator', 'roof', 'blade', 'dial'][id];
    const f = pad(a, end, x, y, 4.22, kind);
    if (id === 2 || id === 4) f.rise = 0.241;
    if (id === 4 && i % 3 === 0) f.updraft = true;
    coin(w, x, start + (a + end) / 2, y + 1.06);
    last = end;
  }
  pad(last + 1.65, 378, 0, 0, 7.36);
  prize('veil', 368, 1.68);
  marker(w, start + 365, 0);
  if (id === 1) w.hunter = sentinel(w);
  if (id === 1 || id === 2 || id === 3) {
    for (let i = 0; i < 5; i++) pad(378 + 16 * i, 394 + 16 * i, 0, 0, 7.4, id === 3 ? 'ghost' : base[id]);
    if (id === 1) {
      for (const s of [390, 410, 431, 449]) hurdle(w, start + s, 0, false, 7.4);
    } else if (id === 2) {
      for (const s of [389, 421, 448]) hurdle(w, start + s, 0, true, 7.4);
      for (const s of [404, 434]) hurdle(w, start + s, 0, false, 7.4);
    } else {
      for (const [s, x] of [
        [387, 1],
        [404, -1],
        [421, 1],
        [442, -1],
      ]) {
        event(w, 'bolt', x, start + s, 0, s * 0.14);
        foe(s + 4, -x, 0, true);
      }
    }
  } else {
    for (let i = 0; i < 8; i++) {
      const a = 380 + i * 10,
        x = sin(i * 1.61) * 1.6,
        y = 0.6 + 0.49 * cos(i * 1.34);
      const f = pad(a, a + 7.96, x, y, 4.44, id === 4 ? 'basket' : 'orbit');
      if (id === 4) {
        f.rise = 0.461;
        f.fragile = true;
      } else if (i % 2 === 1) f.phase = i % 4 === 1 ? 'sun' : 'moon';
      coin(w, x, start + a + 4, y + 0.85);
    }
  }
  pad(id < 4 ? 458 : 460, 471, 0, 0, 6.53);
  prize('spring', 465, 1.44);
  last = 471;
  for (const [i, x] of crossing[id].entries()) {
    const a = last + 2.17,
      end = last + 10.06,
      y = 0.57 + 0.474 * sin(i);
    const f = pad(a, end, x, y, 4.7 - id * 0.13, id === 1 ? 'ruin' : id === 3 ? 'reef' : base[id]);
    if (i === 1 || i === 5) foe(a + 3.1, x, y, i === 5);
    if (i === 2 || i === 4) f.travel = 0.73;
    if (id === 4 && i === 3) event(w, 'wind', -1, start + a + 3, y);
    if (id === 5 && i === 3) f.fragile = true;
    coin(w, x, start + a + 2, y + 1.13);
    last = end;
  }
  pad(last + 2.09, 548, 0, 0, 7);
  prize('crown', 545, -1.72);
  // A detached room reached from the turquoise arch. Progress on the main path stays put.
  let edge = vault - start + 7;
  pad(vault - start - 4, edge, 0, 0, 5, 'vault');
  chambers[id].forEach((y, i) => {
    const a = edge + 2.05;
    edge += 7.8;
    const f = pad(a, edge, 0, y, 3.12, ['', 'root', 'gear', 'reef', 'basket', 'dial'][id]);
    if (id === 1) f.fragile = true;
    if (id === 2 || id === 4) f.rise = 0.29;
    if (id === 3 && i === 2) foe(a + 3, 0, y, true);
    if (id === 5 && i === 2) f.phase = 'sun';
    coin(w, 0, start + a + 2.44, y + 1);
  });
  pad(edge + 2, edge + 13, 0, 0, 5.5, 'vault');
  portal(w, 0, vault + 52, 0, true);
  for (const f of w.routes)
    if (f.phase) {
      const col = lit(f.phase === 'sun' ? lemon : 0x5dfbff);
      const ghost = group(w.root, f.x, f.y, -(f.start + f.end) / 2);
      ghost.userData.range = f.start;
      for (const s of [-1, 1])
        for (let j = -4; j <= 4; j++)
          box(ghost, col, (s * f.width) / 2, 0.069, (j * (f.end - f.start)) / 9, 0.114, 0.091, 0.484);
      star(ghost, col, 0, 0.086, 0, 0.73, 0.45, f.phase === 'sun' ? 9 : 4).rotation.x = -PI / 2;
      bake(ghost, false, false, true);
    }
  w.flags.sort((a, b) => a.d - b.d);
  scenery(w, start, vault);
}

export function travelState(w, p) {
  const s = p.d - start;
  const side = !!p.bonusRoom || (s >= 97 && s <= 174);
  const reverse = w.id === 1 && s > 378 && s < 457;
  const ride = !!w.vehicle && s >= 197 && s <= 272;
  return { side, reverse, ride, s };
}
export function travelTick(w, p, dt, hit, notify) {
  const { s, side, ride } = travelState(w, p);
  if (side) {
    p.x *= Math.exp(-dt * 12);
    p.vx = 0;
  }
  if (w.vehicle) {
    w.vehicle.visible = ride;
    if (ride) {
      w.vehicle.position.set(p.x, 0.012, -p.d);
      w.vehicle.rotation.y = -p.vx * 0.028;
    }
  }
  if (w.hunter) {
    if (s > 373 && s < 454) {
      w.pursuit = (w.pursuit ?? s - 10) + dt * 5.61;
      if (w.pursuit > s - 0.63) {
        hit('crush');
        return;
      }
      w.hunter.visible = true;
      w.hunter.position.z = -start - max(s - 8, w.pursuit);
      w.hunter.position.y = 0.26 + abs(sin(w.time * 9)) * 0.49;
      w.hunter.rotation.z = sin(w.time * 9) * 0.117;
      if (s > 379 && sin(w.time * 9) > 0.964 && !w.stomp) {
        effect('stone');
        w.stomp = true;
      }
      if (sin(w.time * 9) < 0) w.stomp = false;
    } else {
      w.hunter.visible = false;
      if (s >= 454) w.pursuit = null;
    }
  }
  if (p.bonusRoom) return;
  const zone = s < 90 ? 0 : s < 175 ? 1 : s < 196 ? 2 : s < 274 ? 3 : s < 363 ? 4 : s < 458 ? 5 : 6;
  if (w.zone !== zone && s < 540) {
    w.zone = zone;
    const text = [
      'X • Kisten breken',
      chapters[w.id][1] + '  ·  D of → vooruit  ·  C glijden',
      'Zoek de turquoise poort',
      chapters[w.id][2] + (w.vehicle ? '  ·  Stuur met A en D' : ''),
      chapters[w.id][3],
      chapters[w.id][4] + (w.id === 1 ? '  ·  Houd W vast en spring!' : ''),
      chapters[w.id][5],
    ];
    notify(text[zone], zone === 1 ? 2.45 : 1.7);
  }
  if (s > 78 && s < 79 && !w.ironHint) {
    w.ironHint = true;
    notify('Staal breken • Spring en druk op C', 2.24);
  }
  if (s > 264 && s < 266 && !w.switchHint) {
    w.switchHint = true;
    notify('Paarse kist • Activeer de spookkist met X', 2.73);
  }
  if (s > 460 && s < 461 && !w.springHint) {
    w.springHint = true;
    notify('Draai tegen de veerkist voor een hoge sprong', 2.34);
  }
}

export function vaultName(id) {
  return vaultNames[id];
}
const ease = (v) => {
  v = clamp(v, 0, 1);
  return v * v * (3 - 2 * v);
};
export function follow(w, p, camD, camY, camX) {
  const { s } = travelState(w, p),
    cam = w.camera;
  if (s > 551 || !w.id || w.boss) return;
  const band = (a, b, k) => ease((s - a) / k) * ease((b - s) / k);
  const side = p.bonusRoom ? 1 : band(88, 181, 10);
  const back = w.id === 1 ? band(369, 464, 10) : 0;
  const high = band(274, 368, 12);
  const fast = w.vehicle ? band(190, 279, 9) : 0;
  const join = ease((s - 529) / 21),
    original = join ? cam.quaternion.clone() : null;
  const angle = (side * PI) / 2 + back * PI;
  const intro = 1 - ease(s / 12);
  const radius = 8.61 + side * 2.85 + back * 4.25 + fast * 1.79 + (p.bonusRoom ? 0 : intro * 1.45);
  const lift = 6.44 + high * 2.1 + back * 0.851 - side * 2.24 + fast * 0.49;
  cam.position.set(camX + sin(angle) * radius, camY + lift, cos(angle) * radius - camD);
  cam.lookAt(camX * 0.58, camY + 1.16 + high * 0.72, -camD - 2.85 - side * 0.44 - fast * 1.91 + back * 3.42);
  if (original) cam.quaternion.slerp(original, join);
  if (w.id === 5) cam.rotateZ(0.34 * sin((s - 98) * 0.216) * side + 0.18 * sin(s * 0.323) * band(207, 267, 9));
}
