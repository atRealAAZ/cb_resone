import {
  PI,
  sin,
  cos,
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

const violet = 0x5c3dab,
  night = 0x2a2049,
  mint = lit(0x71fff6),
  flare = lit(0xff6d22),
  bone = lit(0xffe491);
const sides = [-1, 1];
function eyes(g, y, z, c = cream) {
  for (const s of sides) {
    ball(g, c, s * 0.143, y, z, 0.092, 0.127, 0.072);
    ball(g, ink, s * 0.136, y, z + 0.065, 0.041, 0.073, 0.023);
    box(g, ink, s * 0.157, y + 0.103, z + 0.048, 0.251, 0.06, 0.066).rotation.z = s * 0.32;
  }
}

// All attacks are driven from the same clock as their visible warning and hit volume.
export function creature(w, type, x, d, y, range = 1.6) {
  const g = group(w.root, x, y, -d),
    m = group(g);
  const a = { type: 'enemy', species: type, x, d, y, g, top: 1.16 };
  const limbs = [],
    feet = [];
  shadow(g, 0, 0, 0, 1.64, 1.1);
  if (type === 'monkey' || type === 'pirate') {
    const pirate = type === 'pirate',
      fur = pirate ? 0xc35e37 : 0x7d3927;
    ball(m, pirate ? violet : fur, 0, 0.481, 0, 0.32, 0.351, 0.271);
    ball(m, cream, 0, 0.47, 0.154, 0.21, 0.272, 0.144);
    ball(m, fur, 0, 0.94, 0, 0.434, 0.423, 0.389);
    for (const s of sides) {
      if (pirate) {
        cyl(m, fur, s * 0.296, 1.268, 0.038, 0, 0.159, 0.391, 6).rotation.z = -s * 0.32;
        ball(m, cream, s * 0.161, 0.821, 0.302, 0.211, 0.115, 0.115);
      } else {
        ball(m, fur, s * 0.422, 0.969, 0, 0.19, 0.207, 0.131);
        ball(m, 0xffac7e, s * 0.434, 0.966, 0.095, 0.134, 0.155, 0.069);
        ball(m, 0xffbf75, s * 0.147, 0.964, 0.263, 0.194, 0.197, 0.132);
      }
      const arm = group(m, s * 0.306, 0.601, 0);
      stick(arm, fur, [0, 0, 0], [s * 0.128, -0.271, 0.11], 0.081);
      ball(arm, leather, s * 0.134, -0.293, 0.134, 0.116);
      if (pirate && s === 1) {
        stick(arm, gold, [0.12, -0.32, 0.154], [0.344, -0.27, 0.214], 0.049);
        stick(arm, 0xe3f6ff, [0.312, -0.273, 0.214], [0.718, 0.181, 0.227], 0.087, 0.018);
      }
      limbs.push(bake(arm));
      feet.push(ball(m, leather, s * 0.173, 0.134, 0.065, 0.13, 0.136, 0.207));
    }
    ball(m, 0xffcd83, 0, 0.817, 0.347, 0.167, 0.128, 0.108);
    ball(m, ink, 0, 0.836, 0.449, 0.057, 0.044, 0.036);
    eyes(m, 1.012, 0.362);
    if (pirate) {
      box(m, ink, 0, 1.017, 0.371, 0.689, 0.208, 0.11, 0.079);
      ball(m, lemon, -0.144, 1.022, 0.42, 0.074, 0.061, 0.031);
      cyl(m, red, 0, 1.258, 0.013, 0.284, 0.436, 0.165, 16);
      star(m, gold, 0, 1.271, 0.383, 0.098);
      hoop(m, gold, 0.42, 0.871, 0, 0.083, 0.026);
    } else {
      ring(m, fur, 0.421, 0.575, -0.219, 0.275, 0.066);
      cyl(m, 0xffbe24, 0, 1.327, 0, 0, 0.137, 0.242, 8);
    }
  } else if (type === 'bloom') {
    cyl(m, 0x1d8f46, 0, 0.451, 0, 0.083, 0.136, 0.967);
    for (const s of sides) {
      ball(m, 0x71cb2c, s * 0.243, 0.219, 0, 0.323, 0.121, 0.137).rotation.z = s * 0.55;
      const jaw = group(m, 0, 0.874, 0);
      ball(jaw, s > 0 ? 0xf93b52 : 0xbc1c41, 0, s * 0.188, 0, 0.534, 0.223, 0.431);
      for (let j = -2; j <= 2; j++) {
        cyl(jaw, cream, j * 0.159, s * 0.053, 0.332 - j * j * 0.027, s > 0 ? 0.068 : 0, s < 0 ? 0.069 : 0, 0.198, 7);
        if (s > 0) ball(jaw, lemon, j * 0.143, 0.341, 0.11, 0.076);
      }
      if (s > 0) eyes(jaw, 0.244, 0.348);
      limbs.push(bake(jaw));
    }
  } else if (type === 'walker' || type === 'furnace') {
    box(m, type === 'walker' ? 0x567595 : 0xae3834, 0, 0.859, 0, 1.051, 0.844, 0.808, 0.142);
    box(m, night, 0, 0.944, 0.391, 0.798, 0.341, 0.129, 0.054);
    disc(m, flare, 0, 0.936, 0.48, 0.127);
    disc(m, bone, 0, 0.936, 0.518, 0.064);
    for (const s of sides) {
      cyl(m, ink, s * 0.328, 1.292, -0.146, 0.102, 0.107, 0.316);
      cyl(m, flare, s * 0.328, 1.452, -0.146, 0.119, 0.119, 0.086);
      const leg = group(m, s * 0.31, 0.565, 0);
      cyl(leg, gold, 0, -0.196, 0, 0.075, 0.09, 0.43);
      box(leg, ink, 0, -0.411, 0.075, 0.354, 0.273, 0.462, 0.056);
      limbs.push(bake(leg));
    }
    disc(m, ink, 0, 0.627, 0.443, 0.193, 0.18);
    disc(m, flare, 0, 0.627, 0.546, 0.152);
    if (type === 'furnace') {
      const plume = group(g, 0, 0.639, 0.47);
      for (let i = 0; i < 6; i++)
        ball(plume, i % 2 ? bone : flare, 0, 0.05, 0.38 + i * 0.436, 0.341 - i * 0.033, 0.32 - i * 0.023, 0.411, 9);
      glow(plume, 0xff6826, 0, 0, 1.31, 1.863);
      a.fire = plume;
    }
  } else if (type === 'bat') {
    ball(m, violet, 0, 0.957, 0, 0.369, 0.31, 0.303);
    for (const s of sides) {
      cyl(m, ink, s * 0.215, 1.234, 0, 0.006, 0.117, 0.343, 6).rotation.z = -s * 0.316;
      cyl(m, cream, s * 0.092, 0.773, 0.245, 0.039, 0, 0.158, 6);
      const wing = group(m, s * 0.28, 0.974, 0);
      for (let j = 0; j < 3; j++) {
        const dx = s * (0.143 + 0.207 * j);
        ball(wing, j % 2 ? 0xa350c3 : 0x7446bc, dx, j * 0.096, 0, 0.211, 0.261 - j * 0.035, 0.059, 8).rotation.z =
          -s * 0.522;
        stick(wing, night, [0, 0, 0], [dx + s * 0.136, 0.218 + j * 0.121, 0], 0.035);
      }
      limbs.push(bake(wing));
    }
    eyes(m, 0.993, 0.266, lemon);
  } else {
    cyl(m, teal, 0, 0.619, 0, 0.281, 0.454, 0.788, 10);
    ball(m, night, 0, 1.121, 0, 0.412, 0.397, 0.38);
    for (const s of sides) {
      ball(m, mint, s * 0.161, 1.103, 0.342, 0.097, 0.043, 0.066).rotation.z = s * 0.331;
      ball(m, teal, s * 0.458, 0.682, 0.121, 0.133);
      cyl(m, gold, s * 0.388, 1.29, 0.061, 0, 0.101, 0.452).rotation.z = -s * 0.486;
    }
    cyl(m, 0x126599, 0, 1.388, 0, 0.071, 0.496, 0.316, 8);
    star(m, gold, 0, 1.427, 0.318, 0.156);
    hoop(m, mint, 0, 0.29, 0, 0.407, 0.031, 16);
    glow(m, 0x479cff, 0, 0.653, 0, 2.184);
  }
  // Moving feet keep their own geometry.
  for (let i = 0; i < feet.length; i++) feet[i] = bake(wrapFoot(feet[i]));
  bake(m);
  a.update = (t) => {
    const f = t * 1.52 + d,
      beat = sin(t * 9);
    a.x = g.position.x = x + sin(f) * range;
    m.rotation.y = cos(f) * 0.32;
    const hop =
      type === 'monkey'
        ? 0.579 * Math.pow(Math.max(0, sin(t * 4.8)), 2)
        : type === 'bat' || type === 'ghost'
          ? 0.231 + 0.23 * sin(f * 2.15)
          : 0.053 * abs(beat);
    m.position.y = hop;
    a.bottom = hop;
    a.top = 1.206 + hop;
    limbs.forEach((v, i) => {
      const s = i ? 1 : -1;
      if (type === 'bloom') v.rotation.x = -s * (0.237 + 0.197 * sin(6 * t));
      else if (type === 'bat') v.rotation.z = s * 0.65 * beat;
      else v.rotation.x = s * beat * 0.55;
    });
    feet.forEach((v, i) => (v.position.z = 0.081 + beat * (i ? 1 : -1) * 0.142));
    if (a.fire) {
      const phase = (t + d) % 3.62;
      a.live = phase > 2.112 && phase < 3.312;
      a.fire.scale.setScalar(
        a.live ? 0.964 + 0.063 * sin(t * 33) : phase > 1.3 && phase < 2.112 ? 0.163 + 0.076 * sin(t * 29) : 0.001,
      );
    }
  };
  w.items.push(a);
}
function wrapFoot(foot) {
  const wrapper = group(foot.parent, 0, 0, foot.position.z);
  foot.position.z = 0;
  wrapper.add(foot);
  return wrapper;
}

export function crusher(w, x, d, y, style, offset) {
  const g = group(w.root, x, y, -d),
    block = group(g),
    warning = group(g, 0, 0.051, 0);
  const grab = style === 'grab',
    stone = style === 'stone',
    paint = stone ? 0xa27450 : 0x734560;
  const r = grab ? 0.91 : 1.057;
  for (let i = 0; i < 4; i++) {
    const side = group(warning);
    side.rotation.y = (i * PI) / 2;
    box(side, flare, r - 0.05, 0, 0, 0.083, 0.021, 1.93);
    box(side, bone, 0.527, 0, 0, 0.46, 0.026, 0.076);
  }
  bake(warning, false, false, true);
  box(block, paint, 0, 1, 0, 2.064, grab ? 0.68 : 1.942, 2, 0.106);
  box(block, ink, 0, 1, 1.021, 1.622, 0.827, 0.076, 0.059);
  for (const s of sides) {
    box(block, flare, s * 0.377, 1.059, 1.074, 0.527, 0.134, 0.047).rotation.z = s * 0.256;
    if (grab) stick(block, gold, [s * 0.973, 0.952, 0], [s * 0.642, 0.03, 0], 0.17);
  }
  for (const h of [grab ? 0.692 : 0.154, grab ? 1.339 : 1.825]) box(block, gold, 0, h, 0, 2.171, 0.161, 2.084);
  if (!stone) cyl(block, 0xbfb8be, 0, 4.92, 0, 0.269, 0.269, 7);
  bake(block);
  const a = {
    type: 'crusher',
    g,
    x,
    y,
    d,
    width: r,
    update: (t) => {
      const f = (t + offset) % 3.82,
        drop = clamp((f - 1.602) * 3.81, 0, 1) - clamp((f - 2.684) * 1.6, 0, 1);
      block.position.y = 6.9 * (1 - drop);
      block.visible = w.camera.position.z + d > 6 || drop > 0.81;
      a.live = drop > 0.807;
      warning.visible = f > 0.47 && f < 2.88 && (f > 1.536 || sin(t * 22) > 0.04);
    },
  };
  w.items.push(a);
}
