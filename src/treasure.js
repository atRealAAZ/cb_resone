import {
  group,
  box,
  ball,
  hoop,
  disc,
  ring,
  cyl,
  star,
  glow,
  shadow,
  lit,
  bake,
  gold,
  lemon,
  ink,
  cream,
  red,
  PI,
  sin,
  abs,
  max,
} from './art.js';
import { effect } from './audio.js';

const styles = {
  wood: [0xb95827, 0xffad48, 1, 'Hout'],
  cache: [0x763426, 0xf49127, 5, 'Munten'],
  iron: [0x31405c, 0xacc5da, 3, 'Staal'],
  spring: [0x0d5365, 0x50ffc4, 2, 'Veer'],
  fuse: [0x8c1437, red, 2, 'Kruit'],
  switch: [0x5c21aa, 0xbc6aff, 1, 'Schakelaar'],
  veil: [0x007588, 0x43f9fe, 4, 'Spookkist'],
  crown: [0xc26012, lemon, 8, 'Goud'],
};
export const medalNames = ['—', 'Brons', 'Zilver', 'Goud'];
export const limits = [[], [125, 148, 185], [120, 143, 177], [122, 145, 181], [133, 158, 196], [158, 188, 234]];
export function medal(id, time) {
  if (!time) return 0;
  return [3, 2, 1].find((rank) => time <= limits[id][3 - rank]) || 0;
}
export function completion(records) {
  let points = records[6]?.won ? 1 : 0;
  for (let i = 1; i <= 5; i++) {
    const r = records[i];
    if (!r?.won) continue;
    points +=
      1 +
      Number(!!r.allBoxes) +
      Number(r.relics === 7) +
      Number(!!r.perfect) +
      Number(!!r.bonus) +
      Number(!!medal(i, r.trial));
  }
  return Math.floor((points * 100) / 31);
}
export const outfits = ['Avonturier', 'Zeevos', 'Koperkapitein', 'Zonnekoning'];
export const unlocks = ['', 'Win een bonuskamer', 'Pak alle kisten in één wereld', 'Verdien een gouden tijd'];
export function suits(records) {
  const rows = Object.values(records);
  return [
    true,
    rows.some((r) => r.bonus),
    rows.some((r) => r.allBoxes),
    limits.some((_, i) => i && medal(i, records[i]?.trial) === 3),
  ];
}

export function chest(w, kind, x, d, y) {
  const [wood, trim, value] = styles[kind],
    g = group(w.root, x, y, -d);
  const boxRoot = group(g, 0, 0.49, 0),
    body = group(boxRoot);
  if (d > -465 && d < -374) body.rotation.y = PI / 2;
  shadow(g, 0, 0, 0, 1.66, 1.49);
  box(body, wood, 0, 0, 0, 1.024, 0.892, 0.91, 0.095);
  for (const s of [-1, 1]) {
    box(body, trim, 0, 0.363 * s, 0, 1.057, 0.128, 0.974, 0.038);
    box(body, trim, 0.421 * s, 0, 0, 0.112, 0.962, 0.967, 0.024);
    for (const a of [-1, 1]) ball(body, cream, s * 0.421, a * 0.33, 0.492, 0.035, 0.035, 0.029, 6);
  }
  const badge = group(body, 0, 0, 0.503);
  disc(badge, ink, 0, 0, 0, 0.327, 0.055, 10);
  ring(badge, trim, 0, 0, 0.026, 0.29, 0.03, 10);
  if (kind === 'wood' || kind === 'crown') star(badge, lemon, 0, 0, 0.044, 0.211);
  if (kind === 'cache') for (let j = -1; j < 2; j++) box(badge, gold, 0, j * 0.114, 0.061, 0.284, 0.077, 0.055);
  if (kind === 'spring' || kind === 'iron') {
    const dir = kind === 'spring' ? 1 : -1;
    for (const s of [-1, 1]) box(badge, trim, s * 0.093, 0, 0.063, 0.101, 0.283, 0.057).rotation.z = s * dir * 0.84;
    if (dir > 0) for (let j = 0; j < 3; j++) hoop(body, cream, 0, 0.477 + 0.072 * j, 0, 0.325, 0.041, 12);
    else for (const s of [-1, 1]) box(body, ink, s * 0.276, 0.46, 0, 0.077, 0.064, 0.892);
  }
  if (kind === 'switch' || kind === 'veil') {
    box(badge, lit(trim), 0, 0, 0.064, 0.265, 0.265, 0.059).rotation.z = PI / 4;
    glow(body, trim, 0, 0.23, 0.166, 2.1, 0.42);
  }
  if (kind === 'crown') {
    for (let i = -1; i <= 1; i++) cyl(body, gold, 0.272 * i, 0.629, 0, 0.012, 0.16, 0.454 - abs(i) * 0.138, 6);
    glow(body, lemon, 0, 0.28, 0.211, 2.6, 0.591);
  }
  if (kind === 'fuse') {
    for (const s of [-1, 1]) box(badge, cream, 0, 0, 0.063, 0.096, 0.398, 0.051).rotation.z = s * 0.785;
    cyl(body, ink, 0, 0.627, 0, 0.04, 0.063, 0.331);
  }
  bake(body);
  bake(body, false, false, true);
  const lights = [];
  if (kind === 'fuse')
    for (let i = -1; i <= 1; i++) lights.push(ball(boxRoot, lit(lemon), i * 0.25, 0.598, 0.391, 0.099));
  const ghost = kind === 'veil' ? group(g) : null;
  if (ghost) {
    for (const s of [-1, 1])
      for (const a of [-1, 1]) box(ghost, lit(trim), s * 0.469, 0.51, a * 0.431, 0.043, 1, 0.043);
    bake(ghost, false, false, true);
  }
  const a = { type: 'chest', kind, g, x, d, y, value };
  w.items.push(a);
  w.boxTotal++;
  w.total += value;
  w.anim.push((t) => {
    if (!g.visible) return;
    boxRoot.visible = !ghost || w.revealed;
    if (ghost) ghost.visible = !w.revealed;
    if (a.timer) {
      lights.forEach((v, i) => (v.visible = a.timer > i));
      boxRoot.scale.setScalar(1 + 0.108 * abs(sin((t * 16) / a.timer)));
    } else if (kind === 'iron') boxRoot.position.y = 0.49 + 0.028 * abs(sin(t * 4));
    else if (kind === 'switch') boxRoot.rotation.y = 0.27 * sin(t * 4);
    else if (kind === 'veil') boxRoot.position.y = 0.67 + 0.179 * sin(t * 3);
    else if (kind === 'cache') boxRoot.rotation.z = 0.083 * sin(16 * t) * max(0, sin(t * 2)) ** 8;
    else if (kind === 'spring') boxRoot.scale.y = 1 + 0.09 * sin(t * 5);
    else if (kind === 'crown') boxRoot.position.y = 0.624 + 0.11 * sin(t * 3);
  });
}
export function openChest(w, p, a, notify, hit) {
  const dx = a.x - p.x,
    dz = a.d - p.d,
    h = p.y - a.y,
    r = Math.hypot(dx, dz);
  if (a.kind === 'veil' && !w.revealed) return false;
  const expiry = a.timer !== undefined && a.timer <= 0;
  if (!expiry) {
    if (a.timer || r > 1.41 || h > 1.35 || h < -0.636) return false;
    const stomp = h > 0.52 && p.vy < 0 && r < 0.921;
    if (!(p.spin || p.slam || p.slide || stomp)) {
      if (r < 0.812 && h < 0.974) {
        const n = 0.817 / max(0.001, r);
        p.x = a.x - dx * n;
        p.d = a.d - dz * n;
        p.bump = 0.22;
      }
      return false;
    }
    if (a.kind === 'iron' && !p.slam) {
      if (!a.hinted) {
        notify('Staal • Spring en druk op C', 1.64);
        effect('metal');
        a.hinted = true;
      }
      if (stomp) {
        p.ground = false;
        p.vy = 6.9;
      }
      return false;
    }
    if (a.kind === 'fuse') {
      a.timer = 2.99;
      notify('Kruit! Wegwezen!', 1.15);
      effect('fuse');
      return false;
    }
    if (a.kind === 'spring') {
      p.slam = false;
      p.ground = false;
      p.coyote = 0;
      p.vy = 15.8;
      p.flip = 0.669;
    } else if (stomp && !p.slam) {
      p.ground = false;
      p.vy = 8.1;
    }
  }
  a.taken = true;
  a.g.visible = false;
  p.boxes++;
  p.coins += a.value;
  if (a.kind === 'switch') {
    w.revealed = true;
    notify('De blauwe spookkist is zichtbaar!', 1.75);
  }
  if (a.kind === 'crown') notify('Koningsschat! +8', 1.35);
  if (w.boxTotal === p.boxes) notify('Alle kisten! Haal de sleutel', 1.82);
  const [base, trim] = styles[a.kind];
  const [count, size, power, lift] = {
    wood: [18, 0.17, 1.08, 0],
    cache: [24, 0.11, 1.31, 1.49],
    iron: [14, 0.23, 0.94, 0.33],
    spring: [16, 0.091, 0.67, 2.21],
    fuse: [37, 0.33, 2.16, 0],
    switch: [27, 0.119, 1.37, 0.78],
    veil: [24, 0.133, 0.73, 1.91],
    crown: [38, 0.125, 1.28, 1.42],
  }[a.kind];
  w.burst(a.x, a.y + 0.57, a.d, count, [base, trim, cream], size, power, lift);
  if (a.kind === 'cache' || a.kind === 'crown')
    w.burst(a.x, a.y + 0.871, a.d, 12, [gold, lemon], 0.127, 0.661, 2.73);
  effect(a.kind);
  if (expiry && r < 2.41 && h < 1.78 && h > -0.9) hit('explosion');
  return true;
}
