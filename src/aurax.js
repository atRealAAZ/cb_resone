import {
  PI,
  tau,
  abs,
  sin,
  cos,
  min,
  max,
  clamp,
  mix,
  group,
  ball,
  cyl,
  stick,
  ring,
  disc,
  box,
  hoop,
  star,
  rock,
  glow,
  bake,
  gold,
  lemon,
  cream,
  red,
  ink,
  teal,
  lit,
  shadow,
} from './art.js';
import { effect } from './audio.js';
import { $ } from './ui.js';
const bronze = 0xac5131,
  dark = 0x2a1b3d,
  purple = 0x584177,
  fur = 0xdd751f,
  ruby = 0xb41a3b,
  shine = lit(0xffed80),
  fire = lit(0xff4262),
  ice = lit(0x54fafa),
  sides = [-1, 1];
const ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
function baked(g, cast = false) {
  bake(g, cast);
  bake(g, false, false, true);
  return g;
}
export function crown(parent) {
  const g = group(parent);
  cyl(g, gold, 0, 0.097, 0, 0.992, 0.949, 0.314, 16);
  for (let i = 0; i < 8; i++) {
    const j = group(g);
    j.rotation.y = (i * PI) / 4;
    cyl(j, lemon, 0, 0.438, 0.844, 0.017, 0.333, i % 2 ? 0.61 : 1.027, 4);
    ball(j, i % 2 ? ruby : fire, 0, i % 2 ? 0.739 : 0.913, 0.845, 0.105);
    box(j, ruby, 0, 0.109, 0.997, 0.242, 0.248, 0.096).rotation.z = PI / 4;
  }
  hoop(g, bronze, 0, -0.076, 0, 0.967, 0.061);
  return baked(g, true);
}
function emperor(root) {
  const body = group(root),
    head = group(body, 0, 3.737, 0.084),
    arms = [],
    eyes = [],
    brows = [],
    feet = [];
  cyl(body, dark, 0, 1.996, 0, 1.31, 0.731, 1.99, 13);
  ball(body, fur, 0, 2.434, 0, 1.452, 1.23, 0.936, 16);
  cyl(body, bronze, 0, 1.36, 0, 1.029, 0.964, 0.418);
  for (let i = 0; i < 3; i++) hoop(body, gold, 0, 1.234 + i * 0.139, 0, 1.039, 0.044);
  box(body, gold, 0, 1.36, 1.023, 0.49, 0.49, 0.177).rotation.z = PI / 4;
  for (const s of sides) {
    const foot = group(body, s * 0.64, 0.993, 0);
    ball(foot, fur, 0, -0.171, 0, 0.523, 0.704, 0.546);
    ball(foot, bronze, 0, -0.717, 0.234, 0.516, 0.337, 0.741);
    for (let j = -1; j < 2; j++) ball(foot, cream, j * 0.239, -0.817, 0.893, 0.108, 0.122, 0.221);
    feet.push(baked(foot, true));
    ball(body, ruby, s * 0.853, 1.981, -0.754, 1.067, 1.977, 0.436).rotation.z = s * 0.235;
    const arm = group(body, 1.329 * s, 2.88, 0);
    arms.push(arm);
    ball(arm, s < 0 ? purple : fur, 0, -0.612, 0, 0.451, 0.883, 0.431);
    ball(arm, gold, 0, -0.069, 0, 0.741, 0.563, 0.728);
    for (let i = -1; i <= 1; i++) cyl(arm, cream, i * 0.282, 0.427, 0, 0, 0.14, 0.56, 6);
    cyl(arm, s < 0 ? dark : bronze, 0, -1.329, 0.1, 0.521, 0.627, 1.067, 11);
    for (let j = 0; j < 4; j++)
      hoop(arm, s < 0 && j % 2 ? fire : gold, 0, -0.888 - j * 0.294, 0.11, 0.587, 0.067, 14);
    ball(arm, s < 0 ? bronze : fur, 0, -1.977, 0.184, 0.662, 0.58, 0.667);
    for (let j = -1; j <= 1; j++) ball(arm, s < 0 ? gold : cream, 0.288 * j, -2.047, 0.653, 0.181, 0.254, 0.283);
    baked(arm, true);
  }
  for (let i = 0; i < 16; i++) {
    const g = group(head);
    g.rotation.z = (i * PI) / 8;
    cyl(g, i % 2 ? gold : bronze, 0, 1.127, -0.256, 0.033, 0.528, 1.676, 5);
    cyl(g, i % 2 ? lemon : fur, 0, 1.22, 0.041, 0.016, 0.321, 1.047, 5);
  }
  ball(head, fur, 0, 0.115, 0.214, 1.082, 1.027, 0.889, 22);
  for (const s of sides) {
    ball(head, bronze, s * 0.893, 0.868, 0.341, 0.343, 0.337, 0.242);
    ring(head, gold, s * 1.019, 0.672, 0.638, 0.206, 0.051, 14);
    ball(head, dark, 0.392 * s, 0.31, 0.911, 0.336, 0.278, 0.154);
    const eye = group(head, s * 0.374, 0.314, 1.037);
    ball(eye, shine, 0, 0, 0, 0.236, 0.153, 0.083);
    ball(eye, ink, -s * 0.038, 0, 0.074, 0.042, 0.124, 0.047);
    eyes.push(baked(eye));
    const brow = group(head, s * 0.431, 0.523, 1.043);
    box(brow, bronze, 0, 0, 0, 0.742, 0.191, 0.187, 0.041);
    brows.push(baked(brow));
    ball(head, cream, s * 0.275, -0.139, 1.099, 0.423, 0.291, 0.331, 16);
    cyl(head, cream, s * 0.427, -0.451, 1.212, 0.128, 0.004, 0.512, 8);
    for (let i = 0; i < 3; i++)
      stick(head, ink, [s * 0.308, -0.178, 1.4], [s * 1.222, -0.023 - 0.168 * i, 1.103], 0.018, 0.006);
  }
  ball(head, ink, 0, 0.047, 1.393, 0.235, 0.153, 0.167);
  const jaw = group(head, 0, -0.38, 0.988);
  ball(jaw, ink, 0, 0, 0, 0.571, 0.213, 0.318);
  ball(jaw, ruby, 0.045, -0.06, 0.152, 0.28, 0.112, 0.187);
  ball(jaw, fur, 0, -0.193, -0.06, 0.642, 0.156, 0.329);
  baked(jaw, true);
  const diadem = crown(head);
  diadem.position.y = 1.023;
  for (let j = -4; j <= 4; j++) ball(body, gold, j * 0.211, 2.681 + 0.032 * j * j, 0.994 - 0.026 * j * j, 0.134);
  star(body, lemon, 0, 2.348, 1.016, 0.402, 0.651, 12);
  disc(body, ruby, 0, 2.35, 1.098, 0.213);
  baked(head, true);
  baked(body, true);
  const shade = shadow(root, 0, 0.067, 0, 4.118, 2.874);
  return {
    body,
    diadem,
    shade,
    pose(t, attack, dizzy, run, temper = 0, laugh = 0, admire = 0) {
      head.rotation.x = 0.066 * sin(t * 3) + 0.481 * dizzy - 0.21 * attack;
      head.rotation.z = sin(t * 12) * 0.181 * dizzy;
      head.position.y = 3.724 + 0.096 * cos(3 * t);
      head.rotation.z += 0.15 * admire + 0.063 * temper * sin(t * 31);
      head.rotation.x -= 0.27 * laugh + 0.081 * temper;
      diadem.rotation.z = 0.125 * admire * sin(t * 6) + 0.243 * dizzy * sin(t * 12);
      head.position.y += 0.135 * laugh * sin(t * 21);
      jaw.position.y = -0.381 - laugh * (0.19 + 0.166 * sin(t * 21)) - 0.234 * attack - 0.091 * dizzy;
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1;
        eyes[i].scale.y = max(0.081, min(1, abs((t % 3.814) - 1.4) * 14)) * (1 - 0.74 * dizzy);
        brows[i].rotation.z = s * (0.366 + 0.231 * temper + 0.118 * attack - 0.662 * dizzy);
        arms[i].rotation.z = s * (0.351 + 0.08 * sin(t * 2) + attack * (i ? 0.46 : 1.582));
        arms[i].rotation.x = -0.267 - attack * 1.12 + s * run * sin(t * 16);
        arms[i].rotation.z += s * (i * admire * 1.83 + temper * 0.124);
        arms[i].rotation.x -= 0.44 * laugh + 0.36 * admire;
        feet[i].rotation.x = s * run * 0.871 * sin(t * 16);
      }
    },
  };
}
function platform(parent, r, c) {
  const g = group(parent);
  cyl(g, dark, 0, -0.442, 0, r, r * 0.911, 0.776, 32);
  cyl(g, c, 0, -0.086, 0, r, r, 0.173, 32);
  for (const k of [0.52, 0.95]) hoop(g, gold, 0, 0.013, 0, r * k, 0.046, 40);
  star(g, bronze, 0, 0.017, 0, 0.482 * r, 0.67, 12).rotation.x = -PI / 2;
  for (let i = 0; i < 16; i++) {
    const a = group(g);
    a.rotation.y = (i * PI) / 8;
    box(a, i % 2 ? gold : lemon, 0, 0.024, 0.76 * r, r * 0.087, 0.032, r * 0.087).rotation.y = PI / 4;
    box(a, ruby, 0, -0.41, 0.961 * r, r * 0.202, 0.306, 0.122);
  }
  return baked(g);
}
export function arena(w, p, startPhase, hit, complete, save) {
  const g = w.root,
    king = emperor(g),
    b = king.body;
  const whole = platform(g, 7.9, purple),
    center = platform(g, 3.893, purple),
    isles = [],
    stairs = [],
    towers = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4,
      m = platform(g, 1.899, 0x765076);
    m.position.set(sin(a) * 6.151, 0, cos(a) * 6.151);
    isles.push(m);
    const tower = group(g, 11.31 * sin(a), -2.51, 11.31 * cos(a));
    const h = i > 1 && i < 7 ? 8.37 : 2.33;
    cyl(tower, dark, 0, h * 0.5, 0, 0.841, 1.21, h, 8);
    for (const z of [0.281, 0.81, 0.925, 1]) cyl(tower, gold, 0, h * z, 0, 1.054, 1.054, 0.155, 8);
    cyl(tower, fire, 0, h + 0.591, 0, 0.008, 0.412, 1.219, 7);
    glow(tower, 0xff8426, 0, h + 0.751, 0, 2.94);
    towers.push(baked(tower));
  }
  for (let i = 0; i < 3; i++) {
    const s = platform(g, 1.552, 0xbd5a54);
    s.position.set(0, 1.285 * (i + 1), 0.491 - i * 2.995);
    stairs.push(s);
  }
  const halos = [];
  for (let i = 0; i < 3; i++) {
    const a = group(g, 0, 3.08, -11.531);
    ring(a, gold, 0, 0, 0, 5.6 + i * 0.904, 0.101, 56);
    for (let j = 0; j < 12; j++)
      star(
        a,
        i === 1 ? fire : shine,
        (5.6 + i * 0.904) * sin((j * PI) / 6),
        (5.6 + i * 0.904) * cos((j * PI) / 6),
        0,
        0.212,
        0.43,
        4,
      );
    halos.push(baked(a));
  }
  const mark = group(g),
    wave = group(g),
    strike = group(g),
    line = group(g),
    beam = group(g),
    core = group(g),
    shield = group(g),
    daze = group(g);
  hoop(mark, fire, 0, 0.079, 0, 1.639, 0.086);
  star(mark, fire, 0, 0.082, 0, 1.337, 0.375, 8).rotation.x = -PI / 2;
  hoop(wave, shine, 0, 0.319, 0, 1, 0.057, 48);
  hoop(wave, fire, 0, 0.136, 0, 1, 0.093, 48);
  rock(strike, bronze, 0, 0, 0, 1.275, 1.221, 1.295, 1);
  ring(strike, fire, 0, 0, 0, 1.233, 0.143);
  glow(strike, 0xff6b15, 0, 0.5, 0, 4.83);
  for (const s of sides) box(line, fire, s * 0.97, 0.053, 0, 0.108, 0.048, 1);
  box(beam, fire, 0, 0.518, 7, 0.281, 0.314, 14);
  box(beam, shine, 0, 0.705, 7, 0.132, 0.068, 14);
  ball(core, ice, 0, 0, 0, 0.448);
  ring(core, lemon, 0, 0, 0, 0.583, 0.094);
  glow(core, 0x28ebff, 0, 0, 0, 2.45);
  for (let i = 0; i < 4; i++) {
    const j = group(shield);
    j.rotation.y = (i * PI) / 2;
    disc(j, gold, 0, 2, 2.071, 0.868, 0.194, 10);
    disc(j, bronze, 0, 2, 2.171, 0.666, 0.161, 10);
    star(j, lemon, 0, 2, 2.278, 0.562);
    star(daze, shine, 1.48 * sin((i * PI) / 2), 5.584, 1.48 * cos((i * PI) / 2), 0.296);
  }
  const seal = group(g);
  hoop(seal, ice, 0, 0.108, 0, 1.14, 0.073, 32);
  hoop(seal, shine, 0, 0.145, 0, 0.897, 0.043, 28);
  star(seal, lemon, 0, 1.18, 0, 0.672, 0.45, 8);
  disc(seal, ice, 0, 1.18, 0.083, 0.32);
  glow(seal, 0x24faff, 0, 1.21, 0, 2.833);
  const props = [seal, mark, wave, strike, line, beam, core, shield, daze];
  props.forEach((a) => baked(a));
  const state = { phase: startPhase, hits: 0, round: 0, clock: 0, climb: false };
  function hint(text) {
    if ($('#tactic').textContent !== text) $('#tactic').textContent = text;
  }
  function hud() {
    $('#boss span').textContent = [
      '',
      'I   •   Koninklijke aanval',
      'II   •   De kracht van de zon',
      'III   •   Totale eclips',
    ][state.phase];
    $('#life').style.transform = 'scaleX(' + (13 - [0, 0, 4, 9][state.phase] - state.hits) / 13 + ')';
  }
  function reset() {
    state.hits = 0;
    state.round = 0;
    state.seek = null;
    state.rest = 0;
    state.tempo = 1;
    state.change = w.time;
    state.miss = false;
    state.scored = false;
    state.clock = 0;
    state.climb = false;
    state.deflect = false;
    Object.assign(p, {
      x: 0,
      d: -2.724,
      y: 0,
      ground: true,
      vx: 0,
      vd: 0,
      vy: 0,
      spin: 0,
      yaw: PI,
      floor: { y: 0 },
    });
    b.position.set(0, 0, -4.855);
    hud();
    tick(0);
  }
  function wound() {
    const s = state;
    s.hits++;
    s.scored = true;
    hud();
    effect('thunder');
    w.burst(b.position.x, 2, -b.position.z, 42, [lemon, gold, red], 0.275, 1.58);
    if (s.hits === (s.phase === 2 ? 5 : 4)) {
      if (s.phase === 3) {
        complete();
        return;
      }
      s.phase++;
      save(s.phase);
      reset();
    }
  }
  function floor(x, d) {
    if (state.climb) {
      for (const a of stairs)
        if (Math.hypot(x - a.position.x, d + a.position.z) < 1.674 && p.y >= a.position.y - 0.28)
          return a.position.y;
    }
    if (Math.hypot(x, d) < (state.phase === 1 ? 7.928 : 3.978)) return 0;
    for (const a of isles)
      if (a.visible && a.position.y > -0.08 && Math.hypot(x - a.position.x, d + a.position.z) < 2.023) return 0;
    return null;
  }
  function tick(dt) {
    const s = state,
      phase = s.phase,
      hard = phase === 3,
      shielded = phase === 2;
    if (s.clock === 0) {
      s.scored = false;
      s.deflect = false;
      s.aim = null;
      s.lock = null;
      s.fire = null;
    }
    // Stop the attack clock during each seal hunt. The changing target is always on solid ground.
    const delta = dt * s.tempo;
    if (!s.seek && s.rest <= 0) s.clock += delta;
    const t = s.clock,
      len = hard ? 14.1 : shielded ? 16.8 : 16.1;
    props.forEach((a) => (a.visible = false));
    whole.visible = phase === 1;
    center.visible = phase > 1;
    isles.forEach((v, i) => {
      v.visible = phase > 1;
      const u = (t + i * 0.86) % 6;
      v.position.y =
        hard && !s.seek && s.rest <= 0 && i !== 0 && i !== 4 && !s.climb && u > 4
          ? -min(9, (u - 4) * 9, (6 - u) * 9)
          : 0;
      v.rotation.y = w.time * 0.181;
      v.scale.y =
        hard && !s.seek && s.rest <= 0 && i !== 0 && i !== 4 && u > 3 && u < 4 ? 0.911 + 0.087 * sin(t * 32) : 1;
    });
    stairs.forEach((v, i) => {
      v.visible = s.climb;
      v.position.x = sin(t * 1.633 + i * 1.3) * 1.177;
    });
    halos.forEach((v, i) => (v.rotation.z = w.time * (i % 2 ? 0.26 : -0.183)));
    let attack = 0,
      dizzy = 0,
      running = 0;
    const prev = t - delta;
    b.position.set(0, 0, -4.855);
    b.rotation.set(0, 0, 0);
    const fury = (phase - 1) * 0.34 + s.hits * 0.092;
    if (s.seek || s.rest > 0) {
      const cross = s.seek;
      king.pose(w.time, 0, 0, 0, fury, s.miss ? 1 : 0, s.miss ? 0 : 1);
      if (cross) {
        hint('Spring naar het turquoise zonnezegel!');
        seal.visible = true;
        seal.position.set(cross[0], 0.081 + 0.067 * sin(6 * w.time), -cross[1]);
        seal.rotation.y = 0.51 * sin(w.time * 4);
        if (Math.hypot(p.x - cross[0], p.d - cross[1]) < 1.38 && p.ground) {
          effect('secret');
          w.burst(p.x, 1, p.d, 24, [gold, lemon, 0x42ffff], 0.132, 1.86);
          s.seek = null;
          s.rest = 1.99;
          s.tempo = 1 + 0.068 * sin(w.time + phase);
        }
      } else {
        hint('Terug naar de binnenring!');
        s.rest -= dt;
      }
      return;
    }
    if (s.climb) {
      hint('Spring via de drie schijven • Draai tegen de kroon!');
      b.position.set(0, -0.522, -6.771);
      b.rotation.x = 0.388;
      king.pose(w.time, 0, 1, 0);
      if (p.y > 3.512 && Math.hypot(p.x, p.d - 5.31) < 2.21 && p.spin > 0) wound();
      return;
    }
    const impact = hard ? 2.36 : 3.04;
    hint(shielded ? 'Ontwijk de meteoor • Spring over de straal' : 'Blijf uit de rode cirkel • Spring over de golf');
    if (t >= impact - 1.42 && !s.aim) {
      s.aim = [p.x, p.d];
      effect('warning');
    }
    if (s.aim && t < impact + 0.35) {
      const [x, d] = s.aim;
      mark.visible = t < impact;
      mark.position.set(x, 0, -d);
      mark.rotation.y = t * 4;
      strike.visible = true;
      strike.position.set(x, 1.09 + max(0, impact - t) * 8, -d);
      strike.rotation.y = t * 4;
      attack = ramp(t, impact - 1.42, impact);
      if (prev < impact && t >= impact) {
        effect('thunder');
        w.burst(x, 0, d, 28, [red, gold, lemon], 0.231, 1.53);
      }
      if (t >= impact && Math.hypot(p.x - x, p.d - d) < 1.563) return hit('crush');
    }
    // Later rounds send an echo across the arena while the emperor recovers.
    const echo = hard ? 10.966 : impact + 1.94;
    const repeat = s.round % 3 !== 0 && t > echo;
    const waveAge = t - (repeat ? echo : impact + 0.31);
    if (!shielded && waveAge > 0 && waveAge < 2.74) {
      if (repeat) hint('Nog een schokgolf! • Spring');
      const r = waveAge * (hard ? 5.4 : 4.71);
      wave.visible = true;
      wave.scale.set(r, 1, r);
      wave.position.z = -4.855;
      if (abs(Math.hypot(p.x, p.d - 4.855) - r) < 0.361 + r * 0.068 && p.y < 0.574) return hit('electric');
    }
    if (shielded || hard) {
      const a = shielded ? 5.58 : 4.812,
        end = shielded ? 9.58 : 7.117;
      const reverse = shielded && s.round > 0 && t >= end && t < end + 1.71;
      if ((t >= a && t < end) || reverse) {
        beam.visible = true;
        beam.position.z = -4.855;
        const theta =
          (s.round % 2 ? 1 : -1) * mix(-1.28, 1.28, reverse ? 1 - (t - end) / 1.71 : (t - a) / (end - a));
        beam.rotation.y = theta;
        const across = p.x * cos(theta) - (4.855 - p.d) * sin(theta),
          along = p.x * sin(theta) + (4.855 - p.d) * cos(theta);
        if (along > 0 && abs(across) < 0.277 && p.y < 0.779) return hit('magic');
      }
    }
    if (shielded) {
      shield.visible = !s.deflect;
      shield.position.z = -4.855;
      shield.rotation.y = w.time * 1.62;
      if (t > 9.64) {
        hint(
          s.deflect
            ? 'Kern teruggekaatst!'
            : s.round > 0 && t < 11.09
              ? 'Pas op! De straal komt terug'
              : 'Draai met X tegen de blauwe kern!',
        );
        if (!s.fire) s.fire = [p.x, p.d];
        const u = s.deflect ? 1 - ramp(t, s.returnAt, s.returnAt + 0.86) : max(0, (t - 10.63) / 2.166);
        core.position.set(s.fire[0] * u, 1.921 - 1.076 * u, -4.855 + (4.855 - s.fire[1]) * u);
        core.visible = !s.scored;
        core.rotation.z = w.time * 7;
        attack = 1 - ramp(t, 10.6, 11.26);
        const dist = Math.hypot(core.position.x - p.x, core.position.z + p.d, core.position.y - (p.y + 0.842));
        if (!s.deflect && u > 0.15) {
          if (p.spin > 0 && dist < 1.38) {
            s.deflect = true;
            s.returnAt = t;
            effect('flag');
          } else if (dist < 0.729) return hit('magic');
        } else if (s.deflect && u === 0 && !s.scored) return wound();
      }
    } else {
      const charge = hard ? 8.72 : 9.55;
      if (t > charge - 1.711) {
        if (!s.lock) {
          s.lock = [p.x, p.d];
          effect('warning');
        }
        const [x, d] = s.lock,
          dist = Math.hypot(x, 4.855 - d);
        const u = ramp(t, charge, charge + 0.914) - ramp(t, len - 2.43, len - 0.418);
        line.visible = t < charge;
        line.position.set(x * 0.5, 0, (-4.855 - d) * 0.5);
        line.rotation.y = Math.atan2(x, 4.855 - d);
        line.scale.z = dist;
        b.position.set(x * u, 0, -4.855 + u * (4.855 - d));
        b.rotation.y = line.rotation.y * (1 - u);
        running = t > charge && t < charge + 0.914 ? 1 : 0;
        const r = Math.hypot(p.x - b.position.x, p.d + b.position.z);
        if (running && r < 1.161) return hit('aurax');
        if (t < charge + 0.914) {
          attack = 1;
          hint('Wijk opzij voor de stormaanval!');
        } else if (t < len - 2.43) {
          dizzy = 1;
          daze.visible = true;
          daze.position.copy(b.position);
          daze.rotation.y = w.time * 3;
          hint(s.scored ? 'Voltreffer!' : 'Aurax is duizelig • Draai met X!');
          if (!s.scored && p.spin > 0 && r < 2.386) return wound();
        }
      }
    }
    if (hard && repeat && waveAge < 1.78) hint('Nog een schokgolf! • Spring');
    if (s.scored) {
      dizzy = 1;
      b.rotation.z = 0.087 * sin(17 * t);
    }
    const laugh = t > len - 2.27 && !s.scored ? 1 : 0;
    king.pose(w.time, attack, dizzy, running, fury + (s.scored ? 0.57 : 0), laugh, t < 1 ? 1 - t : 0);
    if (t >= len) {
      s.clock = 0;
      s.round++;
      if (hard && s.hits === 3) s.climb = true;
      else {
        s.miss = !s.scored;
        const axis = [2, 5, 7, 3, 6, 1, 0][(s.round + phase * 2) % 7];
        const dest = isles[p.x > 0.8 ? (8 - axis) % 8 : axis];
        s.seek = [dest.position.x, -dest.position.z];
        effect('gear');
      }
    }
  }
  function ending(time) {
    props.forEach((a) => (a.visible = false));
    king.pose(time, 0, 1, 0);
    king.diadem.visible = false;
    king.shade.visible = false;
    b.position.y = -0.51 - ramp(time, 0, 1.82) * 10;
    b.rotation.x = 1.163 * ramp(time, 0, 1.2);
    w.sunrise = ramp(time, 0.21, 2.6);
    towers.forEach((a, i) => {
      const u = ramp(time, 2.1 + i * 0.188, 5.91);
      a.position.y = -2.51 - u * 9;
      a.rotation.z = (i % 2 ? 1 : -1) * u * 1.623;
    });
    halos.forEach((a, i) => {
      a.rotation.z = time * (i % 2 ? 1 : -1);
      a.position.y = 3.08 - 14 * ramp(time, 2.68 + i * 0.46, 6.51);
    });
    stairs.forEach((a) => (a.visible = false));
    whole.visible = true;
    center.visible = false;
    isles.forEach((a) => (a.visible = false));
    if (time > (state.dust || 0)) {
      state.dust = time + 0.141;
      w.burst(4 * sin(time * 5), 2.441, 3.78, 15, [brassColor, red, gold], 0.19, 1.819);
    }
  }
  const brassColor = bronze;
  w.fight = { state, tick, floor, reset, ending };
  reset();
}
