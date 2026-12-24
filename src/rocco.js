import * as T from 'three';
import {
  PI,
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
  for (let j = -1; j < 2; j++) ball(m, 0x863144, 0.032, -0.102, j * 0.075, 0.118, 0.098, 0.064);
  ball(m, 0xab4852, -sign * 0.102, -0.043, 0.096, 0.072, 0.089, 0.073);
  cyl(m, sole, 0, 0.065, 0, 0.112, 0.129, 0.09);
  hoop(m, gold, 0, 0.075, 0, 0.12, 0.016);
  bake(m);
  return m;
}
function limb(p, sign) {
  const arm = group(p, sign * 0.282, 0.463, 0);
  ball(arm, cream, 0, -0.132, 0, 0.14, 0.196, 0.14);
  cyl(arm, white, 0, -0.25, 0, 0.146, 0.146, 0.099);
  bake(arm);
  const elbow = group(arm, 0, -0.27, 0);
  stick(elbow, ash, [0, 0, 0], [0, -0.27, 0], 0.088, 0.101);
  bake(elbow);
  paw(elbow, sign);
  const thigh = group(p, sign * 0.148, 0, 0);
  ball(thigh, ink, 0, -0.11, 0, 0.156, 0.208, 0.151);
  stick(thigh, 0x49405b, [sign * 0.144, 0, 0], [sign * 0.118, -0.23, 0], 0.018);
  bake(thigh);
  const knee = group(thigh, 0, -0.26, 0);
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
  bake(foot);
  return { arm, elbow, thigh, knee, foot, sign };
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
    ball(eye, 0x006062, -s * 0.014, -0.003, 0.061, 0.084, 0.117, 0.037, 16);
    ball(eye, ink, -s * 0.016, 0.007, 0.08, 0.063, 0.1, 0.036, 16);
    ball(eye, 0xffffff, -0.034, 0.06, 0.113, 0.028);
    ball(eye, white, 0.019, -0.039, 0.109, 0.012);
    bake(eye);
    const brow = group(head, s * 0.184, 0.499, 0.424);
    ball(brow, mask, 0, 0, 0, 0.168, 0.044, 0.05);
    bake(brow);
    brows.push(brow);
    ball(head, cream, s * 0.105, 0.15, 0.423, 0.172, 0.12, 0.116, 16);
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
  const smirk = group(head, 0, 0.057, 0.477);
  smirk.rotation.z = 0.211;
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
    [0.298, 0.287],
    [0.354, 0.45],
    [0.262, 0.566],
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
  let idleTime = 0,
    gust = 0,
    lookBack = 0;
  let phase = 0,
    s = 0;
  function pose(t, dt, v, vy, ground, spin, squash, hurt, win, { id, flip, wind, stumble, falling, celebrate }) {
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
    const beat = idleTime % 11.4;
    const accent = (when, len) => max(0, 1 - ((beat - when) / len) ** 2) ** 2;
    const impatience = accent(4.44, 1.71),
      defiance = accent(8.47, 1.63);
    // If left waiting on the trail, turn to the camera and shake his head.
    const look = id && ground && beat > 6.56 && beat < 9.78 ? 1 : 0;
    lookBack = mix(lookBack, look, 1 - Math.exp(-dt * 9));
    const jab = win && id === 1 ? abs(sin(celebrate * 6)) : 0;
    const bow = win && id === 3 ? sin(PI * clamp((celebrate - 0.53) / 1.54, 0, 1)) ** 2 : 0;
    const toss = win && id === 2 ? clamp((celebrate - 0.388) / 1.383, 0, 1) : 0;
    const recoil = clamp((hurt - 1.05) * 2.34, 0, 1),
      reeling = max(stumble, recoil);
    const tip = max(accent(1.63, 0.786), gust * (0.87 + 0.111 * breath), bow);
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
      : 0.061 * step * s + 0.379 * sin(t * 29) * reeling + 0.138 * impatience;
    body.rotation.x = 0.24 * s - 0.082 + 0.066 * air + 0.04 * breath + 0.712 * bow - 0.13 * defiance + 0.295 * tuck;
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
      -0.096 - 0.043 * tip + 0.42 * reeling * sin(22 * t) + 0.079 * gust * sin(t * 12),
    );
    smirk.rotation.z = 0.211 + 0.148 * defiance - 0.275 * reeling;
    smirk.scale.set(1 + 0.213 * impatience - 0.49 * reeling, 1 + 0.74 * reeling, 1);
    for (let i = 0; i < 2; i++) {
      const sign = i ? 1 : -1;
      const wink = i ? 0 : max(accent(1.71, 0.21), win ? max(0, 1 - abs(celebrate - 1.866) * 6) : 0);
      eyes[i].scale.y = 0.07 + 0.93 * (1 - wink) * clamp(abs((t % 3.61) - 2.11) * 19, 0, 1) * (1 - 0.364 * defiance);
      brows[i].position.y = 0.499 + 0.064 * (i ? impatience : tip) + 0.038 * reeling;
      brows[i].rotation.z = sign * (0.234 + 0.246 * defiance - 0.493 * reeling);
      ears[i].rotation.z =
        -sign *
        (0.56 + 0.07 * breath + 0.214 * air + 0.177 * s * sin(phase * 2 + i) + 0.39 * accent(6.51 + 0.16 * i, 0.21));
      ears[i].rotation.x = -0.312 * gust + 0.132 * fall * air;
    }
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
    for (let i = 0; i < scarf.length; i++) {
      scarf[i].rotation.x = i === 0 ? -0.63 + 0.8 * s : 0.118 * sin(t * 9 - i) + 0.054;
      scarf[i].rotation.y = i === 0 ? -0.711 - 0.494 * gust : (0.18 + gust * 0.146) * cos(t * (6 + gust * 6) - i);
    }
    tail(t, s, air, spin > 0 ? 1 : 0);
    dazed.visible = !!reeling;
    dazed.rotation.y = t * 8;
    root.visible = hurt < 0.01 || reeling > 0 || sin(t * 33) > -0.58;
    fx.visible = spin > 0;
    fx.rotation.y = turn * tau * 2;
    fx.scale.setScalar(0.7 + 0.4 * sin(PI * turn));
  }
  return { actor, pose };
}
