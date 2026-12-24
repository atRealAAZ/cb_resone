import { crown } from './aurax.js';
import * as T from 'three';
import {
  PI,
  min,
  max,
  abs,
  sin,
  cos,
  tau,
  clamp,
  mix,
  V,
  group,
  ball,
  ring,
  hoop,
  cyl,
  box,
  stick,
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
  mesh,
} from './art.js';

const fur = 0x9ca5b3,
  ash = 0x55516b,
  mask = 0x302640,
  white = 0xfff9ea,
  sole = 0x291e34,
  jade = 0x0b9695,
  dark = 0x164155;
// Each tail ring follows the tangent of an animated curve. Shared normals keep the stripes smooth.
function plume(parent) {
  const n = 24,
    k = 12,
    geo = new T.BufferGeometry(),
    pts = [],
    idx = [],
    colors = [];
  for (let i = 0; i < n; i++) {
    const c = new T.Color([ash, mask, fur, mask, fur, mask, fur, mask][Math.floor(i / 3)]);
    for (let j = 0; j < k; j++) {
      pts.push(0, 0, 0, 0, 0, 0);
      colors.push(c.r, c.g, c.b, c.r, c.g, c.b);
      const a = 2 * (k * i + j),
        b = 2 * (k * i + ((j + 1) % k));
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  geo.setIndex(idx);
  geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  const tail = mesh(parent, geo, new T.MeshLambertMaterial({ vertexColors: true }), 0, 0.76, -0.19);
  tail.frustumCulled = false;
  const dir = V(),
    u = V(),
    v = V(),
    axis = V(0, 1, 0),
    orig = V();
  return (t, s, air, spin) => {
    let a = geo.attributes.position;
    orig.set(0, 0, 0);
    for (let i = 0; i <= n; i++) {
      const f = i / n,
        angle = -0.8 + 2.35 * f + 0.23 * sin(4 * f - 4 * t) + air * 0.45 - 0.46 * s;
      const yaw = 1.03 + 0.42 * sin(t * 2 - f * 3) - s * 0.86 + spin * f * 2;
      dir.set(sin(yaw) * cos(angle), sin(angle), -cos(yaw) * cos(angle));
      u.crossVectors(axis, dir).normalize();
      v.crossVectors(dir, u);
      const r = (0.115 + 0.172 * sin(PI * f * 0.88)) * Math.sqrt(clamp((1 - f) * 6, 0, 1));
      for (let j = 0; j < k; j++) {
        const h = (tau * j) / k,
          b = cos(h) * r,
          c = sin(h) * r;
        const x = orig.x + u.x * b + v.x * c,
          y = orig.y + u.y * b + v.y * c,
          z = orig.z + u.z * b + v.z * c;
        if (i < n) a.setXYZ((k * i + j) * 2, x, y, z);
        if (i > 0) a.setXYZ((k * (i - 1) + j) * 2 + 1, x, y, z);
      }
      orig.addScaledVector(dir, 1.67 / n);
    }
    a.needsUpdate = true;
    geo.computeVertexNormals();
  };
}
function paw(p, sign) {
  const m = group(p, 0, -0.33, 0);
  ball(m, leather, 0, -0.047, 0.015, 0.151, 0.158, 0.15);
  const fingers = (m.userData.fingers = group(m, 0, -0.083, 0));
  for (let j = 0; j < 4; j++) {
    const z = (j - 1.5) * 0.064;
    ball(fingers, 0x863144, sign * 0.028, -0.031, z, 0.102, 0.104, 0.052);
    ball(fingers, 0xa54a4a, -sign * 0.045, -0.081, z, 0.059, 0.068, 0.046);
  }
  bake(fingers);
  ball(m, 0xab4852, -sign * 0.102, -0.043, 0.096, 0.072, 0.089, 0.073);
  cyl(m, sole, 0, 0.065, 0, 0.112, 0.129, 0.09);
  hoop(m, gold, 0, 0.075, 0, 0.12, 0.016);
  hoop(m, lemon, 0, 0.063, 0, 0.142, 0.014);
  for (let i = 0; i < 3; i++) ball(m, gold, 0.104 * sign, -0.078, (i - 1) * 0.067, 0.023);
  bake(m);
  return m;
}
function limb(p, sign) {
  const arm = group(p, sign * 0.348, 0.469, 0);
  ball(arm, cream, 0, -0.132, 0, 0.183, 0.218, 0.181);
  cyl(arm, white, 0, -0.25, 0, 0.162, 0.163, 0.099);
  bake(arm);
  const elbow = group(arm, 0, -0.27, 0);
  ball(elbow, ash, 0, -0.021, 0, 0.107);
  stick(elbow, ash, [0, 0, 0], [0, -0.27, 0], 0.088, 0.101);
  bake(elbow);
  const glove = paw(elbow, sign);
  const thigh = group(p, sign * 0.148, 0, 0);
  ball(thigh, ink, 0, -0.11, 0, 0.156, 0.208, 0.151);
  stick(thigh, 0x49405b, [sign * 0.144, 0, 0], [sign * 0.118, -0.23, 0], 0.018);
  bake(thigh);
  const knee = group(thigh, 0, -0.26, 0);
  ball(knee, mask, 0, 0, 0, 0.123);
  cyl(knee, mask, 0, -0.106, 0, 0.115, 0.096, 0.25);
  cyl(knee, leather, 0, -0.19, 0, 0.136, 0.14, 0.14);
  hoop(knee, 0xc45c3d, 0, -0.13, 0, 0.127, 0.014);
  bake(knee);
  const foot = group(knee, 0, -0.246, 0);
  box(foot, sole, 0, -0.092, 0.075, 0.335, 0.106, 0.521, 0.048);
  ball(foot, 0x8c3541, 0, -0.029, 0.085, 0.178, 0.129, 0.263);
  ball(foot, 0xbe5137, 0, -0.044, 0.196, 0.174, 0.095, 0.16);
  box(foot, gold, sign * 0.144, 0, 0.008, 0.047, 0.09, 0.11, 0.015);
  for (let i = 0; i < 2; i++) box(foot, cream, 0, 0.084 - i * 0.014, 0.08 + i * 0.065, 0.18, 0.025, 0.033, 0.011);
  box(foot, gold, 0, -0.076, 0.318, 0.24, 0.024, 0.021);
  bake(foot);
  return { arm, elbow, thigh, knee, foot, sign, glove };
}
function face(p) {
  const head = group(p, 0, 0.691, 0.024),
    eyes = [],
    ears = [],
    brows = [];
  ball(head, fur, 0, 0.294, 0, 0.543, 0.476, 0.442, 24);
  ball(head, cream, 0, 0.158, 0.083, 0.527, 0.29, 0.403, 20);
  for (const s of [-1, 1]) {
    const ear = group(head, s * 0.448, 0.591, -0.07);
    ear.rotation.z = -s * 0.56;
    ball(ear, mask, 0, 0.04, 0, 0.19, 0.252, 0.098, 16);
    ball(ear, cream, 0, 0.045, 0.02, 0.162, 0.225, 0.093, 16);
    ball(ear, 0xc96669, 0, 0.055, 0.05, 0.11, 0.149, 0.071, 16);
    bake(ear);
    ears.push(ear);
    for (let j = 0; j < 3; j++) {
      const z = 0.03 + j * 0.038;
      stick(
        head,
        j === 0 ? fur : cream,
        [s * 0.378, 0.297 - j * 0.078, z],
        [s * (0.68 - j * 0.035), 0.41 - j * 0.173, z - 0.018],
        0.165,
        0.008,
      );
    }
    ball(head, mask, s * 0.271, 0.297, 0.29, 0.295, 0.178, 0.148, 18).rotation.z = -s * 0.33;
    ball(head, mask, s * 0.167, 0.344, 0.335, 0.196, 0.216, 0.122, 18);
    const eye = group(head, s * 0.183, 0.336, 0.405);
    eyes.push(eye);
    ball(eye, white, 0, 0, 0, 0.126, 0.159, 0.079, 18);
    const iris = (eye.userData.iris = group(eye));
    ball(iris, 0x006062, -s * 0.014, -0.003, 0.061, 0.084, 0.117, 0.037, 16);
    ball(iris, ink, -s * 0.016, 0.007, 0.08, 0.063, 0.1, 0.036, 16);
    ball(iris, 0xffffff, -0.034, 0.06, 0.113, 0.028);
    ball(iris, white, 0.019, -0.039, 0.109, 0.012);
    bake(iris);
    bake(eye);
    const brow = group(head, s * 0.184, 0.499, 0.424);
    ball(brow, mask, 0, 0, 0, 0.193, 0.054, 0.051);
    bake(brow);
    brows.push(brow);
    const cheek = (eye.userData.cheek = group(head, s * 0.105, 0.15, 0.423));
    ball(cheek, cream, 0, 0, 0, 0.172, 0.12, 0.116, 18);
    bake(cheek);
    for (let i = 0; i < 3; i++)
      ball(head, ash, s * (0.168 + 0.044 * (i % 2)), 0.171 - 0.03 * i, 0.521 - i * 0.004, 0.009);
    for (let i = 0; i < 2; i++)
      stick(
        head,
        ink,
        [s * 0.225, 0.161 - i * 0.04, 0.441],
        [s * (0.65 - i * 0.065), 0.16 - i * 0.123, 0.373],
        0.009,
        0.003,
      );
  }
  ball(head, mask, 0, 0.27, 0.39, 0.093, 0.128, 0.081);
  ball(head, ink, 0, 0.225, 0.547, 0.105, 0.069, 0.069, 16);
  ball(head, 0x958da4, -0.024, 0.251, 0.6, 0.035, 0.012, 0.013);
  const jaw = (head.userData.jaw = group(head, 0, 0.047, 0.39));
  ball(jaw, ash, 0, -0.029, 0, 0.179, 0.072, 0.118);
  ball(jaw, ink, 0, 0.012, 0.054, 0.151, 0.083, 0.061);
  ball(jaw, 0xcc4656, 0, -0.006, 0.082, 0.107, 0.041, 0.046);
  bake(jaw);
  const smirk = group(head, 0, 0.057, 0.477);
  smirk.rotation.z = 0.316;
  ball(smirk, ink, 0, 0, 0, 0.159, 0.052, 0.04);
  ball(smirk, white, 0.015, 0.008, 0.008, 0.131, 0.034, 0.04);
  bake(smirk);
  bake(head);
  const hat = group(head, 0, 0.659, -0.009);
  hat.rotation.order = 'ZXY';
  profile(
    hat,
    ink,
    0,
    0,
    0,
    [
      [0, -0.031],
      [0.41, -0.034],
      [0.63, -0.007],
      [0.666, 0.02],
      [0.64, 0.044],
      [0.44, 0.05],
      [0.421, 0.28],
      [0.366, 0.36],
      [0.253, 0.374],
      [0.21, 0.312],
      [0, 0.301],
    ],
    36,
  ).scale.z = 0.88;
  hoop(hat, 0x52405d, 0, 0.019, 0, 0.652, 0.016, 40).scale.y = 0.88;
  cyl(hat, red, 0, 0.114, 0, 0.456, 0.47, 0.121, 36).scale.z = 0.88;
  hoop(hat, 0xff7840, 0, 0.172, 0, 0.457, 0.011, 36).scale.y = 0.88;
  const pin = group(hat, -0.374, 0.112, 0.245);
  pin.rotation.y = -0.7;
  ball(pin, 0x16bfb0, -0.102, 0.165, 0, 0.075, 0.24, 0.036).rotation.z = 0.52;
  stick(pin, lemon, [0, 0, 0.035], [-0.177, 0.31, 0.035], 0.011, 0.005);
  star(pin, gold, 0, 0, 0.046, 0.09, 0.56);
  bake(hat);
  return { head, eyes, hat, ears, brows, smirk };
}
export function raccoon(world) {
  const actor = group(world),
    root = group(actor, 0, 0.65, 0),
    body = group(root);
  ball(body, ink, 0, 0.058, 0, 0.302, 0.2, 0.238);
  profile(body, teal, 0, 0, 0, [
    [0, 0.013],
    [0.319, 0.043],
    [0.335, 0.287],
    [0.446, 0.45],
    [0.288, 0.566],
    [0, 0.611],
  ]).scale.z = 0.77;
  cyl(body, leather, 0, 0.106, 0, 0.324, 0.325, 0.098, 24).scale.z = 0.798;
  box(body, gold, 0, 0.111, 0.252, 0.14, 0.098, 0.034, 0.014);
  box(body, ink, 0, 0.111, 0.272, 0.075, 0.042, 0.014);
  for (const s of [-1, 1]) {
    ball(body, jade, s * 0.111, 0.407, 0.224, 0.091, 0.212, 0.048).rotation.z = -s * 0.57;
    for (let j = 0; j < 2; j++) ball(body, gold, s * 0.08, 0.214 + j * 0.079, 0.23, 0.023);
    for (let i = 0; i < 3; i++)
      stick(
        body,
        0x4ab3a4,
        [s * (0.039 + 0.073 * i), 0.145, -0.232 + 0.027 * i],
        [s * (0.043 + 0.084 * i), 0.504, -0.255 + 0.027 * i],
        0.006,
      );
  }
  ball(body, cream, 0, 0.475, 0.242, 0.077, 0.113, 0.031);
  hoop(body, red, 0, 0.581, 0, 0.266, 0.087).scale.y = 0.86;
  hoop(body, 0xff5532, 0, 0.631, 0, 0.262, 0.064);
  ball(body, red, 0.232, 0.552, -0.182, 0.096);
  bake(body);
  const scarf = [];
  for (let i = 0, p = body; i < 5; i++) {
    const segment = group(p, i ? 0 : 0.241, i ? 0 : 0.558, i ? -0.148 : -0.164);
    box(segment, i === 3 ? 0xffc241 : red, 0, 0, -0.075, 0.153, 0.045, 0.17, 0.019);
    scarf.push(segment);
    p = segment;
  }
  const { head, eyes, hat, ears, brows, smirk } = face(body),
    limbs = [limb(root, -1), limb(root, 1)],
    tail = plume(root);
  const fx = group(actor, 0, 0.91, 0);
  for (let j = 0; j < 4; j++) {
    const g = group(fx, 0, (j - 1.6) * 0.19, 0);
    g.rotation.y = j * 2.7;
    const m = ring(
      g,
      new T.MeshBasicMaterial({ color: j % 2 ? 0xfff8a6 : 0xff9d23, transparent: true, opacity: 0.83 }),
      0,
      0,
      0,
      j % 2 ? 1.13 : 1.04,
      0.034,
      24,
      3.8,
    );
    m.rotation.x = PI / 2 - 0.16;
  }
  const dazed = group(actor, 0, 2.77, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i * tau) / 3;
    star(dazed, lemon, 0.86 * cos(a), 0.105 * sin(a), 0.86 * sin(a), 0.158, 0.53);
  }
  bake(dazed, false);
  const mirror = group(root),
    regalia = crown(actor);
  cyl(mirror, gold, 0, 0, 0, 0.316, 0.316, 0.076, 19).rotation.x = PI / 2;
  for (const z of [-0.054, 0.054]) star(mirror, lemon, 0, 0, z, 0.243);
  bake(mirror);
  const bones = group(actor);
  ball(bones, cream, 0, 1.707, 0, 0.469, 0.403, 0.396);
  for (const d of [-1, 1]) {
    ball(bones, ink, 0.17 * d, 1.777, 0.346, 0.113, 0.135, 0.071);
    stick(bones, cream, [0.286 * d, 1.167, 0], [0.62 * d, 1.446, 0], 0.06);
    stick(bones, cream, [0.62 * d, 1.446, 0], [0.543 * d, 1.85, 0], 0.047);
    stick(bones, cream, [0.126 * d, 0.731, 0], [0.211 * d, 0.109, 0], 0.061);
    for (let i = 0; i < 4; i++)
      stick(bones, cream, [0, 0.786 + i * 0.1, 0], [d * (0.289 + i * 0.017), 0.841 + i * 0.1, 0], 0.031);
    ball(bones, cream, 0.21 * d, 0.104, 0.096, 0.117, 0.086, 0.211);
  }
  stick(bones, cream, [0, 0.663, 0], [0, 1.412, 0], 0.067);
  bake(bones, false);
  // Only rewrite the vertex dye when changing costumes. The original arrays remain immutable.
  const accessories = [null, group(hat), group(hat), group(hat)];
  const [, pirate, brass, royal] = accessories;
  for (const a of [-1, 1]) {
    ball(pirate, cream, a * 0.123, 0.357, 0.269, 0.106, 0.284, 0.054).rotation.z = -a * 0.48;
    ring(brass, gold, a * 0.193, 0.202, 0.392, 0.149, 0.034);
    ball(brass, 0x59efea, a * 0.193, 0.202, 0.392, 0.135, 0.135, 0.049);
    ball(brass, white, a * 0.193 - 0.043, 0.259, 0.433, 0.039);
    cyl(brass, 0xb95827, 0.489 * a, 0.124, 0, 0.113, 0.126, 0.31, 12);
  }
  star(pirate, gold, 0, 0.209, 0.426, 0.146);
  hoop(royal, gold, 0, 0.34, 0, 0.397, 0.059);
  for (let j = 0; j < 10; j++) {
    const a = (tau * j) / 10;
    cyl(royal, gold, 0.387 * sin(a), 0.432, 0.387 * cos(a), 0.013, 0.111, 0.259, 6);
    ball(royal, j % 2 ? lemon : red, 0.387 * sin(a), 0.556, 0.387 * cos(a), 0.041);
  }
  accessories.slice(1).forEach((m) => bake(m));
  const dyes = [];
  for (const layer of [body, hat])
    for (const mesh of layer.children) {
      const c = mesh.geometry?.attributes.color;
      if (c) dyes.push([c, c.array.slice()]);
    }
  let dressed = -1;
  function changeSuit(index) {
    if (dressed === index) return;
    dressed = index;
    accessories.forEach((v, i) => {
      if (v) v.visible = i === index;
    });
    const palette = [
      [teal, jade, ink],
      [0x2d437f, 0x5c99ed, 0x162651],
      [0xad4327, 0xf78e38, 0x6a2a27],
      [0x69138f, 0xd66efc, 0x43195c],
    ];
    const map = [teal, jade, ink].map((c, i) => [new T.Color(c), new T.Color(palette[index][i])]);
    for (const [color, src] of dyes) {
      color.array.set(src);
      if (index)
        for (let i = 0; i < src.length; i += 3) {
          for (const [c, out] of map)
            if (abs(src[i] - c.r) + abs(src[i + 1] - c.g) + abs(src[i + 2] - c.b) < 0.00001) {
              out.toArray(color.array, i);
              break;
            }
        }
      color.needsUpdate = true;
    }
  }
  const burnt = new T.MeshLambertMaterial({ color: 0x241d2c }),
    stone = new T.MeshLambertMaterial({ color: 0x9891a1 }),
    skin = [];
  root.traverse((m) => {
    if (m.isMesh && !eyes.includes(m.parent)) skin.push([m, m.material]);
  });
  const smoke = group(actor);
  for (let i = 0; i < 7; i++) ball(smoke, 0x645668, 0, 0, 0, 0.1, 0.1, 0.1, 7);
  const choices = [];
  let gesture = 2,
    oldBeat = 0;
  let currentMask = null,
    idleTime = 0,
    gust = 0,
    lookBack = 0;
  let phase = 0,
    s = 0;
  let lean = 0,
    peek = 0,
    glance = 0;
  function pose(
    t,
    dt,
    v,
    vy,
    ground,
    spin,
    squash,
    hurt,
    win,
    { id, flip, wind, stumble, falling, celebrate, dead, perfect, alert, player: q, suit, intro, focus, mastered },
  ) {
    changeSuit(suit);
    const air = ground ? 0 : 1,
      fall = clamp(-vy / 9, -1, 1),
      breath = sin(t * 3.3),
      turn = spin > 0 ? 1 - spin / 0.42 : 0;
    s = mix(s, v, 1 - Math.exp(-dt * 17));
    phase += dt * s * 16;
    const step = sin(phase),
      bounce = abs(cos(phase)),
      slide = clamp(s * 1.6, 0, 1);
    idleTime = ground && !win && !hurt && !spin && slide < 0.12 ? idleTime + dt : 0;
    gust = mix(gust, wind && !spin && !win ? 1 : 0, 1 - Math.exp(-dt * 9));
    const beat = idleTime % 3.82;
    if (beat < oldBeat || (!oldBeat && beat > 0)) {
      if (!choices.length) choices.push(0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11);
      gesture = choices.splice(Math.floor(Math.random() * choices.length), 1)[0];
    }
    oldBeat = beat;
    const accent = (when, len) => max(0, 1 - ((beat - when) / len) ** 2) ** 2;
    const poseWeight = accent(2.16, 1.48);
    const weight = (n) => (gesture === n ? poseWeight : 0);
    const flex = weight(0),
      brush = weight(1),
      impatience = weight(3),
      knuckles = weight(4),
      winkAt = weight(5),
      admire = weight(6),
      fold = weight(7),
      defiance = fold + winkAt;
    const look = id && ground && beat > 1 && beat < 3.41 && gesture !== 3 ? 1 : 0;
    lookBack = mix(lookBack, look, 1 - Math.exp(-dt * 9));
    const jab = win && id === 1 ? abs(sin(celebrate * 6)) : 0;
    const bow = win && id === 3 ? sin(PI * clamp((celebrate - 0.53) / 1.54, 0, 1)) ** 2 : 0;
    const toss = win && id === 2 ? clamp((celebrate - 0.388) / 1.383, 0, 1) : 0;
    const recoil = clamp((hurt - 1.05) * 2.34, 0, 1),
      reeling = max(stumble, recoil);
    const greet = sin(PI * clamp((intro - 0.1) / 1.62, 0, 1)) ** 2;
    const heat = id === 2 && idleTime > 0 ? accent(1.33, 0.81) : 0;
    const tip = max(greet, heat, weight(2), gust * (0.87 + 0.111 * breath), bow);
    // Rotate about the centre of mass while the collision capsule stays upright.
    const roll = flip / 0.669,
      angle = tau * (1 - roll * roll * (3 - 2 * roll)),
      tuck = sin(PI * roll);
    root.position.y =
      0.653 + 0.014 * breath + slide * (0.083 * bounce - 0.025) - squash * 0.085 + 0.517 * (1 - cos(angle));
    root.position.z = -0.517 * sin(angle);
    root.scale.set(1 + squash * 0.08, 1 - squash * 0.116, 1 + squash * 0.08);
    root.rotation.x = angle - 0.578 * recoil + 0.366 * stumble;
    root.rotation.y = lookBack * PI + turn * tau * 2 + 0.266 * impatience + 0.413 * jab;
    root.rotation.z = win
      ? 0.084 * sin(t * 9)
      : 0.091 * step * s + 0.379 * sin(t * 29) * reeling + 0.138 * impatience;
    body.rotation.x =
      0.197 * s - 0.137 + 0.066 * air + 0.04 * breath + 0.712 * bow - 0.13 * defiance + 0.295 * tuck - 0.126 * alert;
    body.rotation.y = step * 0.247 * s - 0.32 * defiance;
    head.rotation.x =
      -body.rotation.x * 0.74 + 0.06 * breath - 0.123 * air + 0.57 * bow - 0.194 * defiance + 0.193 * tip;
    head.rotation.y =
      (1 - s) * 0.234 * sin(t * 1.6) - body.rotation.y * 0.75 + defiance * 0.47 * sin(beat * 11) + 0.34 * impatience;
    head.rotation.z = 0.055 * sin(t * 2.7) + 0.035 * step * s - 0.173 * impatience;
    hat.position.y =
      0.659 + 0.039 * s * bounce + 0.48 * sin(PI * recoil) + 1.159 * sin(PI * toss) + (falling ? 0.29 : 0);
    hat.rotation.set(
      0.02 + 0.057 * s * bounce + 0.208 * tip - 0.083 * air,
      tau * toss,
      -0.18 - 0.043 * tip + 0.42 * reeling * sin(22 * t) + 0.079 * gust * sin(t * 12),
    );
    smirk.rotation.z = 0.316 + 0.148 * defiance - 0.275 * reeling;
    smirk.scale.set(1.24 + 0.213 * impatience - 0.49 * reeling, 1 + 0.74 * reeling, 1);
    for (let i = 0; i < 2; i++) {
      const sign = i ? 1 : -1;
      const wink = i ? 0 : max(winkAt * accent(2.22, 0.342), win ? max(0, 1 - abs(celebrate - 1.866) * 6) : 0);
      eyes[i].scale.y = 0.07 + 0.93 * (1 - wink) * clamp(abs((t % 3.61) - 2.11) * 19, 0, 1) * (1 - 0.364 * defiance);
      brows[i].position.y = 0.499 + 0.064 * (i ? impatience : tip) + 0.038 * reeling + (i ? 0.088 : -0.044) * alert;
      brows[i].rotation.z = sign * (0.234 + 0.246 * defiance - 0.493 * reeling);
      ears[i].rotation.z =
        -sign *
        (0.56 + 0.07 * breath + 0.214 * air + 0.177 * s * sin(phase * 2 + i) + 0.39 * accent(2.51 + 0.16 * i, 0.21));
      ears[i].rotation.x = -0.312 * gust + 0.132 * fall * air;
    }
    mirror.visible = admire > 0.09;
    mirror.scale.setScalar(min(1, admire * 3));
    mirror.position.set(-0.483, 0.731, 0.786);
    mirror.rotation.y = -0.462 + 0.436 * sin(t * 4);
    head.rotation.y -= 0.749 * flex + 0.377 * admire;
    head.rotation.z += 0.233 * winkAt;
    head.rotation.x += 0.355 * admire - 0.212 * flex;
    body.rotation.y += 0.364 * flex - 0.31 * brush;
    for (const { sign: d, arm, elbow, thigh, knee, foot } of limbs) {
      let walk = d * step,
        lift = max(0, d * cos(phase));
      thigh.rotation.x = air ? -0.38 + d * 0.69 + fall * 0.17 : s * (walk * 0.96 - 0.18) - 0.094;
      knee.rotation.x = air ? 0.91 : 0.17 + lift * 0.97 * s;
      foot.rotation.x = air ? 0.08 : -(thigh.rotation.x + knee.rotation.x) * 0.56;
      foot.rotation.y = d * 0.146;
      arm.rotation.x = 0.18 - walk * 0.94 * s + 0.071 * breath;
      arm.rotation.z = d * (0.22 + 0.12 * slide + 0.051 * breath);
      elbow.rotation.x = -0.48 - 0.76 * s;
      arm.rotation.z += d * (0.74 * impatience + 0.291 * defiance);
      elbow.rotation.x -= 1.411 * impatience;
      if (d > 0) foot.rotation.x -= impatience * 0.42 * abs(sin(t * 11));
      arm.rotation.y = elbow.rotation.y = elbow.rotation.z = 0;
      if (flex) {
        arm.rotation.z = mix(arm.rotation.z, d * (d < 0 ? 1.63 : 0.774), flex);
        elbow.rotation.z = d * (d < 0 ? 1.411 : -1.39) * flex;
        elbow.rotation.x -= 0.351 * flex;
      }
      if (brush && d < 0) {
        arm.rotation.x = mix(arm.rotation.x, -1.62, brush);
        arm.rotation.y = brush * (0.65 + 0.397 * sin(beat * 16));
        elbow.rotation.y = 1.177 * brush;
      }
      if (knuckles || fold) {
        const f = knuckles + fold;
        arm.rotation.x = mix(arm.rotation.x, -1.432 + fold * 0.21 * d, f);
        elbow.rotation.y = -d * (1.546 * knuckles + 1.92 * fold);
        elbow.rotation.x = mix(elbow.rotation.x, -0.336 + 0.214 * knuckles * sin(beat * 19), f);
      }
      if (admire && d < 0) {
        arm.rotation.x = mix(arm.rotation.x, -1.351, admire);
        elbow.rotation.x -= 0.81 * admire;
      }
      if (air) {
        arm.rotation.z = d * (1.34 + 0.42 * fall - 0.927 * tuck);
        arm.rotation.x = -d * 0.68;
        elbow.rotation.x = -0.45 - 0.95 * tuck;
        knee.rotation.x += 0.66 * tuck;
        thigh.rotation.x -= 0.662 * tuck;
      }
      if (win) {
        arm.rotation.z = d * (2.33 + 0.24 * breath);
        arm.rotation.x = -0.24;
        if (id === 1) arm.rotation.z = d < 0 ? -2.246 - jab * 0.69 : 0.654;
        if (id === 2) {
          arm.rotation.z = d * 1.33;
          elbow.rotation.x = -1.786;
          arm.rotation.x = -1.344;
        }
        if (id === 3) arm.rotation.z = d * (1.27 - 0.62 * bow);
      }
      if (d < 0) {
        arm.rotation.x = mix(arm.rotation.x, -2.61, tip);
        arm.rotation.z = mix(arm.rotation.z, -0.624, tip);
        elbow.rotation.x = mix(elbow.rotation.x, -0.715, tip);
      }
      if (falling || reeling > 0.19) {
        arm.rotation.z = d * (1.954 + 0.83 * sin(t * 25 + d));
        arm.rotation.x = cos(t * 27 + d);
        knee.rotation.x += 0.63 * abs(sin(t * 18 + d));
      }
      if (spin > 0) {
        arm.rotation.z = d * 1.47;
        arm.rotation.x = 0;
        elbow.rotation.x = -0.11;
      }
    }
    // Layer face, gait and gestures over the running rig. Never accumulate transforms between frames.
    const shoe = weight(8),
      wave = weight(9),
      kiss = weight(10),
      jumpScare = gesture === 11 ? accent(1.41, 0.462) : 0;
    const skid = clamp(q.brake * 4, 0, 1),
      bump = clamp(q.bump * 4, 0, 1);
    const slam = q.slam ? 1 : 0,
      kick = q.dive ? sin((PI * q.dive) / 0.37) : 0;
    const edge = q.floor?.end;
    const cautious = ground && !win && s < 0.21 && edge != null && edge - q.d < 0.633;
    lean = mix(lean, q.slide ? 1 : 0, 1 - Math.exp(-dt * 29));
    peek = mix(peek, cautious ? 1 : 0, 1 - Math.exp(-dt * 7));
    glance = mix(glance, clamp(focus, -1, 1), 1 - Math.exp(-dt * 12));
    const shock = max(jumpScare, bump, dead ? 1 : 0, clamp(q.near || 0, 0, 1));
    const spread = max(peek, skid, slam, shock);
    if (q.boost && air && !slam && !spin && !flip) root.rotation.y += tau * (1 - q.boost / 0.72);
    root.position.y += 0.21 * jumpScare - 0.358 * lean - 0.108 * skid - 0.122 * slam;
    root.scale.y *= 1 - 0.345 * lean - 0.13 * slam + 0.113 * jumpScare - 0.107 * max(0, (q.land || 0) - 0.249) * 7;
    // Keep his hat below the sliding gate, with a tucked shoulder and an extended boot.
    root.rotation.z += 0.794 * lean;
    root.position.y -= 0.107 * lean;
    root.rotation.z += 0.127 * skid + 0.21 * shoe - 0.121 * kiss + peek * sin(t * 12) * 0.131;
    body.rotation.x += 0.38 * peek - 0.768 * lean - 0.25 * skid + 0.347 * shoe + 0.12 * slam - 0.23 * shock;
    head.rotation.x += 0.69 * peek + 0.502 * lean + 0.479 * shoe - 0.212 * shock;
    head.rotation.y += 0.31 * glance - 0.798 * kiss + 0.126 * heat * sin(12 * t);
    head.rotation.z += 0.21 * wave - 0.308 * kiss;
    hat.rotation.z += 0.19 * heat * sin(12 * t) - 0.272 * greet;
    hat.position.y += 0.26 * greet + 0.26 * jumpScare + 0.092 * slam;
    const gape = clamp(shock + max(0, win ? 0.59 + 0.29 * sin(t * 13) : 0.23 * s) + 0.39 * air, 0, 1);
    head.userData.jaw.position.y = 0.047 - 0.083 * gape;
    smirk.scale.x *= 1 - kiss * 0.68 - 0.48 * shock;
    smirk.position.y = 0.057 + 0.02 * gape;
    for (let i = 0; i < 2; i++) {
      const { arm, thigh, knee, elbow, glove, sign } = limbs[i];
      const { iris, cheek } = eyes[i].userData;
      iris.position.set(0.03 * glance - 0.024 * kiss, -0.03 * max(peek, shoe) + shock * 0.021, 0);
      cheek.scale.y = 1 + 0.206 * kiss - 0.19 * shock + 0.097 * gape;
      eyes[i].scale.y *= 1 + 0.372 * shock - 0.293 * kiss;
      brows[i].position.y += 0.069 * shock + 0.039 * wave;
      brows[i].rotation.z -= sign * 0.485 * shock;
      const salute = i ? wave : kiss;
      glove.userData.fingers.rotation.z = sign * (0.19 - 0.97 * max(wave, shock, peek));
      glove.rotation.x = 0.316 * alert * sin(12 * t);
      arm.rotation.z = mix(arm.rotation.z, sign * (1.55 + sin(11 * t) * 0.186), spread);
      arm.rotation.z += sign * (i ? wave * (2.1 + 0.25 * sin(15 * t)) : kiss * 1.126);
      arm.rotation.x -= 0.724 * salute + 0.289 * alert;
      elbow.rotation.x -= salute * (i ? 0.54 : 1.75) + 0.763 * alert;
      const extend = max(lean, i ? max(shoe, kick) : 0);
      thigh.rotation.x = mix(thigh.rotation.x, i ? -1.394 : -1.062, extend);
      knee.rotation.x = mix(knee.rotation.x, i ? 0.116 : 1.492, extend);
      if (slam) {
        thigh.rotation.x = -1.24;
        knee.rotation.x = 1.69;
      }
    }
    for (let i = 0; i < scarf.length; i++) {
      scarf[i].rotation.x = i === 0 ? -0.63 + 0.8 * s : 0.118 * sin(t * 9 - i) + 0.054;
      scarf[i].rotation.y = i === 0 ? -0.711 - 0.494 * gust : (0.18 + gust * 0.146) * cos(t * (6 + gust * 6) - i);
    }
    tail(t, s, air, spin > 0 ? 1 : 0);
    if (win && id === 4) root.rotation.y += tau * clamp(celebrate / 1.351, 0, 1);
    if (win && id === 5) {
      root.rotation.z = 0.274 * sin(celebrate * 5);
      limbs[0].arm.rotation.z = -1.52;
      limbs[0].elbow.rotation.z = -1.467;
    }
    if (mastered && win) {
      root.rotation.y += tau * clamp(celebrate / 1.76, 0, 1);
      hat.position.y += abs(sin(celebrate * 3)) * 0.67;
      limbs[0].arm.rotation.z = -2.43 + 0.359 * sin(t * 13);
    }
    if (perfect) hat.rotation.z += 0.031 * sin(4 * t);
    dazed.visible = !!reeling;
    dazed.rotation.y = t * 8;
    root.visible = hurt < 0.01 || reeling > 0 || sin(t * 33) > -0.58;
    fx.visible = spin > 0;
    fx.rotation.y = turn * tau * 2;
    fx.scale.setScalar(0.7 + 0.4 * sin(PI * turn));
    bones.visible = smoke.visible = regalia.visible = false;
    hat.visible = true;
    const type = dead?.type,
      u = clamp((dead?.time || 0) / 1.55, 0, 1);
    const mask =
      (type === 'fire' || type === 'lava' || type === 'explosion') && u > 0.128
        ? burnt
        : type === 'magic' && u > 0.153
          ? stone
          : null;
    if (mask !== currentMask) {
      for (const [m, source] of skin) m.material = mask || source;
      currentMask = mask;
    }
    if (dead) {
      const finish = clamp((u - 0.54) / 0.46, 0, 1);
      actor.position.set(dead.x, dead.y, -dead.d);
      actor.rotation.y = 0;
      root.rotation.set(0, 0, 0);
      mirror.visible = false;
      for (const { sign, arm } of limbs) arm.rotation.z = sign * (1.833 + 0.576 * sin(t * 21));
      const pop = sin(PI * u);
      hat.position.y += 0.47 * pop;
      hat.rotation.z += 0.462 * pop;
      if (type === 'explosion') {
        actor.scale.set(1 + 0.693 * pop, 1 - 0.42 * pop, 1 + 0.32 * pop);
        actor.position.y += 1.731 * pop - 1.6 * finish;
        root.rotation.y = tau * 2 * u;
        hat.position.y += 2.21 * pop;
        dazed.visible = finish > 0.09;
      } else if (type === 'wheel' || type === 'saw') {
        const saw = type === 'saw';
        root.rotation.z = (saw ? 0.56 : 1) * tau * u * 2;
        root.rotation.y = saw ? tau * 3 * u : 0;
        actor.position.y += pop * (saw ? 1.27 : 2.31);
        actor.position.x += (saw ? -1 : 1) * u * u * 5;
        actor.scale.z = 1 - 0.86 * pop;
        hat.rotation.x = u * tau;
      } else if (type === 'plant') {
        const chomp = abs(sin(PI * u * 4));
        actor.scale.set(1 + 0.39 * chomp, 1 - 0.48 * chomp, 1);
        actor.position.y += chomp * 0.54 - 2.32 * finish;
        root.rotation.z = chomp * 0.336;
        hat.position.y += 0.891 * chomp + 4.1 * finish;
      } else if (type === 'plunge') {
        root.rotation.x = PI * min(1, u * 4);
        actor.position.y += pop * 0.861 - 5.22 * finish * finish;
        for (const { thigh, sign } of limbs) thigh.rotation.x = sign * sin(t * 23);
      } else if (type === 'aurax') {
        root.rotation.x = -tau * pop;
        actor.position.z += 4.5 * u * u;
        actor.position.y += pop * 3.86;
        actor.scale.y = 1 - 0.83 * finish;
        hat.position.y += finish * 4.74;
        dazed.visible = finish > 0;
      } else if (type === 'pit') {
        head.rotation.x = u < 0.31 ? 1.016 : -0.21;
        head.rotation.y = 0;
        actor.position.y -= finish ** 2 * 9;
        for (const eye of eyes) eye.scale.y = 1.3;
      } else if (type === 'wind') {
        actor.position.x += u * u * 10;
        actor.position.y += u * 3.351;
        root.rotation.z = -u * 8;
        limbs[0].arm.rotation.z = -2.867;
        limbs[0].arm.rotation.x = -0.44;
      } else if (type === 'crush') {
        const f = clamp(u * 8, 0, 1) * (0.91 + 0.063 * sin(u * 28));
        actor.scale.set(1 + f, 0.998 - f, 1 + f * 0.42);
        hat.position.y += 0.654 * abs(sin(t * 12));
      } else if (type === 'sea') {
        actor.position.y -= 4.45 * u * u;
        head.rotation.x = -0.5;
        hat.position.y += max(0, 4.45 * u * u - 2.161);
        for (const { arm, sign } of limbs) arm.rotation.z = sign * (0.34 + finish * 2.013);
      } else if (type === 'electric') {
        root.visible = sin(u * 23) > 0;
        bones.visible = !root.visible;
        actor.rotation.z = 0.099 * cos(t * 89);
        ears.forEach((e) => (e.rotation.z = 0));
      } else if (type === 'spike') {
        const lift = 2.21 * sin(u * PI);
        actor.position.y += lift - finish * finish * 6;
        hat.position.y -= lift;
        hat.position.y += finish * 4.44;
      } else if (type === 'lava' || type === 'fire') {
        if (type === 'lava') actor.position.y += sin(u * PI) * 2.276 - 4.19 * finish;
        else {
          eyes.forEach((e) => (e.scale.y = abs(cos(u * 11))));
          actor.scale.y = 1 - 0.88 * finish;
        }
        smoke.visible = true;
        smoke.children.forEach((v, i) => {
          const a = (u * 2 + i / 7) % 1;
          v.position.set(0.691 + 0.43 * sin(i), 1.382 + 2.661 * a, 0.115);
          v.scale.setScalar(0.32 * sin(a * PI));
        });
      } else if (type === 'magic') {
        actor.scale.setScalar(1 - 0.52 * min(1, u * 2.71));
        root.rotation.z = finish * 1.22;
        hat.position.y += finish * 1.618;
        actor.rotation.z = finish * 0.72;
      } else {
        actor.rotation.y = 2 * tau * min(1, u / 0.633);
        dazed.visible = !finish;
        actor.rotation.x = finish * 1.59;
        actor.position.y += 0.438 * finish;
      }
    }
    if (id === 6 && win) {
      const drop = clamp((celebrate - 1.11) / 1.062, 0, 1),
        fling = clamp((celebrate - 3.1) / 0.878, 0, 1);
      hat.visible = celebrate < 0.75 || celebrate > 3.64;
      regalia.visible = celebrate < 4;
      regalia.position.set(
        fling * 5,
        1.791 + 5 * (1 - drop) ** 2 + 0.083 * sin(celebrate * 5) + fling * 2.17,
        0.169,
      );
      regalia.rotation.z = -0.143 - fling * 8;
      if (celebrate > 2.05)
        for (const { arm, sign } of limbs) {
          arm.rotation.z = sign * (celebrate < 3.37 ? 2.16 : celebrate < 4.64 ? 0.493 : 0.317);
          arm.rotation.x = celebrate < 4.64 ? -1.731 : sign * sin(celebrate * 9) * 0.709;
        }
      if (celebrate > 4.64) {
        for (const { sign, thigh, knee } of limbs) {
          thigh.rotation.x = sign * 0.71 * sin(celebrate * 9);
          knee.rotation.x = 0.242 + 0.426 * max(0, sign * cos(celebrate * 9));
        }
        root.rotation.y = 0.266 * sin(celebrate * 9);
      }
      const tug = max(0, 1 - abs(celebrate - 4.193) * 2.65);
      scarf[0].rotation.x -= 0.491 * tug;
      scarf[0].rotation.y += 0.762 * tug;
      limbs[0].arm.rotation.z -= 0.626 * tug;
      head.rotation.z = 0.237 * sin(celebrate * 6);
    }
  }
  return { actor, pose };
}
