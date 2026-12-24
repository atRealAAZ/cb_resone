import * as T from 'three';
import {
  PI,
  tau,
  sin,
  cos,
  abs,
  min,
  max,
  clamp,
  group,
  ball,
  rock,
  ring,
  hoop,
  cyl,
  box,
  stick,
  disc,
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
  bake,
  mesh,
  rand,
  pick,
  texture,
} from './art.js';
const bone = 0xffefc6,
  brass = 0xc07634,
  stone = 0x59456e,
  dusk = 0x291e46,
  ruby = 0xaa1747,
  cedar = 0xa35038,
  blue = 0x307691,
  sky = lit(0x82faff),
  shine = lit(0xffe890),
  acid = lit(0xff4376),
  sides = [-1, 1];
function batch(g, cast = false) {
  bake(g, cast);
  bake(g, false, false, true);
  return g;
}
function zone(w, d, x = 0, y = 0) {
  const g = group(w.root, x, y, -d);
  g.userData.range = d;
  return g;
}
function spire(g, x, y, z, h, snow) {
  const p = group(g, x, y, z);
  p.scale.setScalar(h);
  cyl(p, snow ? 0x5274a0 : 0x38264b, 0, -0.55, 0, 0.065, 0.411, 1.21, 6);
  cyl(p, snow ? 0xfff9f2 : gold, 0, -0.02, 0, 0, 0.145, 0.42, 6);
}
function pennant(w, x, y, d, c) {
  const f = zone(w, d, x, y);
  for (let i = 0; i < 4; i++) box(f, i === 0 || i === 3 ? gold : c, 0, -i * 0.38, 0, 0.699, 0.399, 0.082);
  star(f, bone, 0, -0.52, 0.062, 0.28);
  batch(f);
  w.anim.push((t) => {
    if (f.visible) {
      f.rotation.x = 0.48 + 0.31 * sin(t * 4 + d);
      f.rotation.z = 0.21 * cos(3 * t + x);
    }
  });
}
export function vanes(p, r = 1) {
  const g = group(p);
  for (let j = 0; j < 4; j++) {
    const arm = group(g);
    arm.rotation.z = j * PI * 0.5;
    box(arm, cedar, 0, 1.47, 0, 0.126, 2.966, 0.18);
    box(arm, cream, 0.32, 1.793, 0, 0.67, 2.11, 0.125);
    for (let i = 0; i < 5; i++)
      box(arm, i === 4 ? red : brass, 0.32, 0.784 + i * 0.495, 0.081, 0.72, i === 4 ? 0.266 : 0.054, 0.077);
    box(arm, brass, 0.663, 1.79, 0, 0.052, 2.14, 0.122);
  }
  disc(g, brass, 0, 0, 0.02, 0.457, 0.357);
  disc(g, gold, 0, 0, 0.241, 0.317, 0.15);
  star(g, red, 0, 0, 0.343, 0.233);
  batch(g);
  g.scale.setScalar(r);
  return g;
}
function mill(w, x, d) {
  const g = zone(w, d, x, -1);
  cyl(g, 0xffd798, 0, 2.75, 0, 1.07, 1.78, 5.51, 12);
  for (const h of [1.32, 4.52, 5.48]) cyl(g, cedar, 0, h, 0, 1.86 - h * 0.12, 1.89 - h * 0.12, 0.201, 12);
  cyl(g, red, 0, 6.246, 0, 0.04, 1.66, 1.72, 12);
  ball(g, gold, 0, 7.23, 0, 0.24);
  for (let i = 0; i < 8; i++) {
    const a = group(g);
    a.rotation.y = (i * PI) / 4;
    box(a, blue, 0, 2.46, 1.49, 0.511, 1.13, 0.14);
    box(a, shine, 0, 2.57, 1.584, 0.26, 0.65, 0.065);
  }
  const rotor = vanes(group(g, 0, 4.813, 1.719), 1.16);
  g.rotation.y = -Math.sign(x) * 0.51;
  batch(g);
  w.anim.push((t) => {
    if (g.visible) rotor.rotation.z = t * 0.656 + d;
  });
}
export function airBalloon(w, x, d, c) {
  const g = zone(w, d, x);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    ball(g, i % 2 ? bone : c, sin(a) * 1.12, 3.8, cos(a) * 1.12, 0.612, 2.118, 0.612, 10);
    if (i % 3 === 0)
      stick(g, cedar, [sin(a) * 0.56, 2.72, cos(a) * 0.56], [sin(a) * 0.393, 0.34, cos(a) * 0.393], 0.026);
  }
  cyl(g, cedar, 0, 0.17, 0, 0.63, 0.47, 0.77, 8);
  cyl(g, gold, 0, 0.54, 0, 0.674, 0.674, 0.127, 8);
  hoop(g, brass, 0, 2.387, 0, 1.194, 0.118);
  glow(g, 0xff8a36, 0, 1.88, 0, 1.371);
  batch(g);
  w.anim.push((t) => {
    if (g.visible) {
      g.position.y = 0.834 + 1.01 * sin(t * 0.718 + d);
      g.rotation.z = cos(t + d) * 0.087;
    }
  });
}
export function sphinx(g, x, y, z, scale) {
  const m = group(g, x, y, z);
  m.scale.setScalar(scale);
  box(m, ink, 0, 0.37, 0, 2.531, 0.755, 2, 0.157);
  box(m, gold, 0, 0.78, 0, 2.38, 0.118, 1.96);
  ball(m, brass, 0, 1.534, 0, 0.887, 0.955, 0.824);
  for (const s of sides) {
    cyl(m, gold, s * 0.51, 2.632, 0, 0.013, 0.326, 1.798, 5).rotation.z = -s * 0.158;
    box(m, lemon, s * 0.61, 1.07, 0.6, 0.579, 0.486, 1.143, 0.107);
    box(m, shine, s * 0.327, 1.797, 0.74, 0.343, 0.099, 0.122).rotation.z = s * 0.277;
    for (let j = 0; j < 4; j++) box(m, j % 2 ? gold : ink, s * 0.833, 1.25 + j * 0.291, 0, 0.277, 0.281, 0.735);
  }
  box(m, gold, 0, 1.521, 0.975, 0.867, 0.527, 0.754, 0.101);
  box(m, ink, 0, 1.666, 1.302, 0.479, 0.259, 0.175, 0.064);
  star(m, acid, 0, 2.129, 0.718, 0.269, 0.41, 4);
}
function palace(w, d) {
  const g = zone(w, d),
    treasury = d > 105 && d < 160,
    mirrors = d >= 51 && d < 101;
  for (const s of sides) {
    const x = s * 7.7;
    for (const [y, r, h, c] of [
      [-0.12, 1.542, 1.197, stone],
      [0.56, 1.46, 0.261, gold],
      [4.4, 1.021, 7.515, dusk],
      [7.956, 1.34, 0.54, gold],
      [8.508, 1.57, 0.46, stone],
    ])
      cyl(g, c, x, y, 0, r, r, h, 8);
    for (let i = 0; i < 6; i++)
      box(g, i % 2 ? brass : gold, x, 0.948 + i * 1.216, 0.99, 0.582, 0.55, 0.09).rotation.z = PI / 4;
    if (mirrors || treasury) {
      const wall = group(g, s * 8.599, 0, -4.41);
      wall.rotation.y = -s * 1.4;
      box(wall, mirrors ? 0x8364a7 : ruby, 0, 3.4, 0, 9, 10, 0.46);
      for (const k of sides) {
        box(wall, gold, 0, 3 + k * 3.926, 0.276, 8, 0.176, 0.167);
        if (mirrors) box(wall, 0xcdbbff, k * 0.652, 3, 0.253, 0.255, 7.983, 0.084).rotation.z = -0.42;
      }
      if (mirrors) {
        // A low-poly reflection of the opposing rows of gilded columns.
        for (let j = -2; j <= 2; j++) {
          box(wall, stone, j * 1.493, 3, 0.37, 0.467, 6.663, 0.057);
          for (const y of [0.23, 5.82]) box(wall, 0xe1b5b4, j * 1.493, y, 0.427, 0.752, 0.24, 0.087);
        }
      }
    }
    if (treasury) {
      box(g, dusk, x, -0.89, -4, 4.27, 1.37, 8.95);
      for (let i = 0; i < 33; i++) {
        const n = rand(0.24, 1.51);
        cyl(
          g,
          pick([gold, lemon, brass]),
          s * rand(5.444, 7.92),
          n * 0.5 - 0.238,
          rand(-7, -1),
          0.346,
          0.349,
          n,
          10,
        );
      }
      box(g, ruby, x, 0.997, -4, 2.131, 1.268, 1.37, 0.154);
      for (let i = -1; i < 2; i++) box(g, gold, x + 0.75 * i, 1, -4, 0.137, 1.323, 1.41);
    } else if (d % 18 === 0) sphinx(g, x, -0.7, 1.263, 1.72);
    else pennant(w, x - s * 0.698, 6.458, d - 1.42, ruby);
    glow(g, 0xff532a, x, 2.29, 1.131, 3.67, 0.67);
    cyl(g, shine, x, 2.21, 1.247, 0.018, 0.236, 1.029);
  }
  if (d >= 155 && d < 213) {
    const tunnel = group(g, 0, 3.2, 0);
    ring(tunnel, brass, 0, 0, 0, 7.921, 0.33, 32);
    for (let j = 0; j < 20; j++) {
      const a = group(tunnel);
      a.rotation.z = (j * PI) / 10;
      box(a, j % 2 ? stone : ink, 0, 7.951, 0, 2.42, 0.51, 8.946);
      box(a, j % 2 ? shine : gold, 0, 7.61, 0, 2.408, 0.17, 0.176);
    }
    batch(tunnel);
    w.anim.push(() => {
      if (g.visible) tunnel.rotation.z = w.clock * 0.387;
    });
  }
  if (d >= 255) {
    box(g, dusk, 0, 2, -13, 15, 12, 2);
    for (let j = -6; j <= 6; j++) box(g, brass, j * 0.68, 2.4, -11.72, 0.51, 9 - abs(j) * 0.81, 0.38);
    box(g, ruby, 0, 3, -11.22, 3.43, 5.39, 0.826, 0.165);
    star(g, lemon, 0, 4.631, -10.71, 1.22, 0.55, 10);
  }
  batch(g);
}
// Two low banks of cloud close in on the rails. Keep the centre of the runway clear.
function stormFront(w) {
  const clouds = group(w.root),
    gusts = group(w.root);
  for (const sign of sides) {
    for (let j = 0; j < 20; j++) {
      const x = sign * (4.88 + 1.41 * sin(j * 4.732));
      ball(clouds, j % 3 ? 0x70609e : 0xa69bc6, x, -0.966 + 1.3 * sin(j), j * 0.45 - 4, 1.59, 1.683, 1.774, 8);
    }
    for (let j = 0; j < 18; j++) {
      const a = group(gusts, sign * (3.52 + 1.741 * cos(j * 6.719)), 1.62 + 2.301 * sin(j), 4.21 - j);
      a.rotation.y = sign * 0.214;
      a.rotation.x = -0.279;
      box(a, j % 4 ? bone : sky, 0, 0, 0, 0.026, 0.037, 0.422 + 0.297 * sin(j));
    }
  }
  batch(gusts);
  batch(clouds);
  w.anim.push(() => {
    const edge = w.chase?.front;
    clouds.visible = edge != null && edge < 258;
    gusts.visible = w.storminess > 0.31;
    if (clouds.visible) {
      clouds.position.set(0, 0.387 * sin(4 * w.time), -edge - 1.637);
      clouds.rotation.z = 0.163 * sin(w.time * 3);
    }
    if (gusts.visible) gusts.position.set(0, 0, w.camera.position.z - 8 - ((w.time * 18) % 3));
  });
}
function flock(w, d) {
  const g = zone(w, d),
    wings = [];
  for (let i = 0; i < 5; i++) {
    const bird = group(g, (i - 2) * 1.17, abs(i - 2) * 0.391, abs(i - 2) * 1.37);
    ball(bird, leather, 0, 0, 0, 0.294, 0.13, 0.121, 7);
    ball(bird, cream, 0.28, 0.071, 0, 0.115, 0.118, 0.089, 6);
    for (const s of sides) {
      const wing = group(bird);
      for (let j = 0; j < 3; j++)
        ball(wing, j === 2 ? ink : cedar, -0.168 * j, 0.081 * j, s * (0.183 + 0.226 * j), 0.203, 0.048, 0.224, 6);
      wings.push([batch(wing), s, i]);
    }
  }
  batch(g);
  g.rotation.y = 0.273;
  w.anim.push(() => {
    if (!g.visible) return;
    g.position.x = sin(w.time * 0.673) * 7.08;
    g.position.y = 4.62 + 0.561 * sin(w.time * 1.1);
    g.rotation.y = cos(w.time * 0.673) < 0 ? PI - 0.273 : 0.273;
    for (const [a, s, i] of wings) a.rotation.x = s * (0.157 + 0.443 * cos(w.time * 6 + i));
  });
}
export function newStage(w) {
  const storm = w.id === 4;
  w.scene.fog = new T.Fog(storm ? 0xade9ff : 0x93375b, 14, 43);
  const mat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { bright: { value: storm ? 1 : 0 }, storm: { value: storm ? 1 : 0 } },
    vertexShader:
      'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform float bright,storm;
 void main(){
 vec3 d=normalize(v);
 float h=smoothstep(-.4,.33,d.y);
 vec3 day=mix(vec3(.86,.95,1.),vec3(.012,.29,.86),h);
 vec3 night=mix(vec3(.115,.015,.11),vec3(.027,.009,.067),h)+vec3(.85,.115,.057)*exp(-abs(d.y+.161)*7.);
 float r=distance(d,normalize(${w.boss ? 'vec3(-.49,-.41,-1.)' : 'vec3(-.175,-.095,-1.)'}));
 night+=vec3(.98,.34,.057)*exp(-abs(r-.091)*26.)*2.;
 night=mix(vec3(.019,.01,.046),night,smoothstep(.084,.089,r));
 night*= ${w.id === 5 ? 'mix(vec3(.48,.78,1.9),vec3(1.,1.,1.),bright)' : 'vec3(1.)'};
 vec3 sky=mix(night,vec3(.113,.079,.257)+h*.14,storm);
 gl_FragColor=vec4(mix(sky,day,${w.id === 5 ? '0.' : 'bright'}),1.);
 #include <colorspace_fragment>
 }`,
  });
  mat.userData.transient = true;
  const dome = mesh(w.root, new T.SphereGeometry(88, 24, 16), mat);
  dome.geometry.userData.transient = true;
  dome.castShadow = false;
  dome.frustumCulled = false;
  const layer = group(w.root);
  if (storm) {
    for (let i = 0; i < 162; i++) {
      const x = rand(-36, 36),
        z = rand(-49, 3);
      ball(layer, pick([bone, 0xacc5eb, 0xe4f6ff]), x, rand(-10, -8), z, rand(3, 8), rand(1.7, 3.75), rand(3, 7), 8);
    }
    for (const s of sides)
      for (let i = 0; i < 9; i++) spire(layer, rand(11, 31) * s, rand(3, 15), rand(-34, 3), rand(8, 21), true);
  } else {
    for (let i = 0; i < 125; i++) {
      const x = rand(-18, 18),
        z = rand(-31, 5),
        r = rand(0.19, 1.53);
      if (abs(x) > 5) rock(layer, i % 5 ? stone : brass, x, rand(-11, -3.3), z, r, r * 0.75, r * 0.46);
    }
    for (let i = 0; i < 170; i++)
      star(layer, i % 4 ? shine : acid, rand(-19, 19), rand(-1, 15), rand(-36, -9), rand(0.017, 0.068), 0.31, 4);
  }
  batch(layer);
  w.anim.push((t) => {
    dome.position.copy(w.camera.position);
    layer.position.z = w.camera.position.z;
    layer.position.y = sin(t * 0.411) * 0.433;
    mat.uniforms.bright.value = storm
      ? 1 - w.storminess
      : w.id === 5
        ? clamp(0.5 + sin((w.time * PI) / 4.1) * 1.69, 0, 1)
        : w.sunrise || 0;
  });
  if (w.boss) return;
  if (storm) {
    stormFront(w);
    flock(w, 38);
    flock(w, 125);
  }
  for (let d = 0; d <= 270; d += 9) {
    if (!storm) {
      palace(w, d);
      continue;
    }
    const g = zone(w, d);
    for (const s of sides) {
      const x = s * rand(8.562, 11.925);
      if (d < 112 || d >= 244 || d % 27 === 0) {
        rock(g, 0x686080, x, -3.1, 0, 4.42, 5.93, 4.829, 1);
        rock(g, 0x62a459, x, 1.27, 0, 4.43, 1.772, 4.61);
        if (d >= 45 && d < 109 && s === (d % 18 ? -1 : 1)) mill(w, x, d);
        else if (d >= 244 || d % 27 === 0) {
          cyl(g, cream, x, 4.324, 0, 1.339, 1.757, 3.461, 8);
          for (let i = 0; i < 3; i++)
            cyl(g, i === 1 ? red : blue, x, 5.62 + i * 0.72, 0, 0.41, 2.34 - 0.396 * i, 1, 6);
          for (let j = -1; j < 2; j++) box(g, brass, x + j * 0.71, 4.582, 1.443, 0.358, 1.53, 0.145);
        } else for (let i = -1; i <= 1; i++) spire(g, x + i * 1.6, rand(4, 8), 0, 5, false);
        if (d % 36 === 0) {
          box(g, sky, x - s * 3.34, -2.671, 0, 0.343, 9.516, 1.421);
          for (let j = 0; j < 5; j++)
            box(g, bone, x - s * 3.55, -2.436, -0.624 + 0.344 * j, 0.063, rand(6, 9), 0.064);
        }
      }
      if (d % 36 === 18) airBalloon(w, x - s * 0.898, d - 2, s < 0 ? red : blue);
      if (d % 27 === 9) {
        cyl(g, cedar, s * 5.2, 0.53, 0, 0.063, 0.133, 8.71);
        pennant(w, s * 5.199, 4.633, d, red);
      }
    }
    batch(g);
  }
}
export function landing(f, w) {
  const { g, width, kind } = f,
    l = f.end - f.start,
    r = width / 2,
    wind = w.id === 4,
    ship = kind === 'ship',
    wood = kind === 'rope' || ship;
  const cols = Math.ceil(width / 1.53),
    rows = Math.ceil(l / (wood ? 0.68 : 1.602));
  if (kind === 'dial' || kind === 'disc') {
    f.radius = min(r, l / 2);
    f.omega = (f.start % 2 ? 1 : -1) * 0.86;
    cyl(g, dusk, 0, -0.358, 0, f.radius, f.radius * 0.931, 0.738, 24);
    for (const n of [1, 0.75, 0.49]) hoop(g, n === 1 ? shine : gold, 0, 0.014, 0, f.radius * n, 0.052);
    star(g, ruby, 0, 0.028, 0, f.radius * 0.69, 0.618, 10).rotation.x = -PI / 2;
    for (let i = 0; i < 18; i++)
      box(
        g,
        lemon,
        sin((i * tau) / 18) * f.radius * 0.86,
        0.028,
        cos((i * tau) / 18) * f.radius * 0.86,
        0.082,
        0.026,
        0.228,
      ).rotation.y = (i * tau) / 18;
  } else {
    box(g, wind ? blue : dusk, 0, -0.436, 0, width, 0.495, l, 0.086);
    for (let j = 0; j < rows; j++) {
      const z = l * ((j + 0.5) / rows - 0.5);
      for (let i = 0; i < (wood ? 1 : cols); i++) {
        const x = wood ? 0 : width * ((i + 0.5) / cols - 0.5);
        box(
          g,
          wood
            ? [0xc87741, 0x8e4727][j % 2]
            : wind
              ? [0xffdcad, 0xe6b985][(i + j) % 2]
              : [0x393348, 0x524460][(i + j) % 2],
          x,
          -0.127,
          z,
          (wood ? width : width / cols) - 0.02,
          0.244,
          l / rows - 0.019,
        );
        if (!wind) box(g, j % 2 ? gold : brass, x, 0.002, z, 0.154, 0.018, 0.154).rotation.y = 0.785;
      }
      for (const s of sides) {
        box(g, gold, s * (r - 0.04), -0.013, z, 0.119, 0.099, l / rows);
        if (wood && j % 3 === 0) {
          cyl(g, leather, s * r, -0.06, z, 0.119, 0.121, 1.39, 7);
          hoop(g, lemon, s * r, 0.423, z, 0.122, 0.034, 8);
        }
      }
    }
    for (const s of sides) {
      box(g, wind ? red : ruby, s * r, -0.385, 0, 0.091, 0.26, l);
      box(g, kind === 'sun' ? shine : kind === 'moon' ? sky : gold, 0, -0.168, (s * l) / 2, width, 0.107, 0.079);
      if (wood) box(g, ship ? red : bone, s * r, 0.414, 0, 0.066, 0.059, l);
      if (ship) {
        ball(g, cedar, 0, -0.693, 0, width * 0.548, 0.85, l * 0.579, 14);
        const turbine = group(g, s * (r + 0.396), -0.51, 0.53);
        cyl(turbine, brass, 0, 0, 0, 0.45, 0.434, 1.472, 10).rotation.x = PI / 2;
        const rotor = vanes(group(turbine, 0, 0, 0.78), 0.245);
        w.anim.push((t) => {
          if (g.visible) rotor.rotation.z = t * s * 9;
        });
      }
    }
    if (kind === 'belt') {
      const band = group(g);
      for (const s of sides)
        for (let j = 0; j < 5; j++) {
          box(band, j % 2 ? shine : gold, 0.34 * s, 0.034, (j - 2) * 1.334, 0.796, 0.045, 0.147).rotation.y =
            -s * 0.466;
          box(g, brass, (r - 0.231) * s, 0.015, (j - 2) * 1.334, 0.197, 0.038, 0.771);
        }
      batch(band);
      w.anim.push(() => {
        if (g.visible) band.position.z = 0.667 - ((w.time * 1.36) % 1.334);
      });
    }
    if (kind === 'liftAir') {
      f.rise = 0.631;
      for (const s of sides)
        for (let i = -1; i < 2; i++) {
          cyl(g, blue, s * (r - 0.55), -0.782, i * 1.561, 0.37, 0.284, 0.734);
          cyl(g, sky, s * (r - 0.55), -1.342, i * 1.561, 0.231, 0.093, 0.691);
        }
    } else if (kind === 'peak' || kind === 'finish') rock(g, 0x675373, 0, -3.853, 0, r, 3.772, l * 0.461);
    if (kind === 'sun' || kind === 'moon') {
      const c = kind === 'sun' ? shine : sky;
      star(g, c, 0, 0.021, 0, 0.915, kind === 'sun' ? 0.67 : 0.35, kind === 'sun' ? 10 : 4).rotation.x = -PI / 2;
      const echo = zone(w, f.start, f.x, f.y);
      echo.position.z -= l * 0.5;
      for (const s of sides)
        for (let i = 0; i < 11; i++) box(echo, c, s * r, 0, l * (i / 10 - 0.5), 0.117, 0.097, 0.326);
      batch(echo);
      f.ticks = [];
      for (let i = -2; i <= 2; i++) f.ticks.push(box(echo, c, i * 0.463, 0.04, l * 0.5 - 0.46, 0.364, 0.099, 0.341));
    }
  }
  if (!wind && kind === 'finish') for (const s of sides) sphinx(g, s * 2.744, 0, -3.264, 1.3);
  if (kind === 'brittle' || kind === 'escape')
    for (let j = 0; j < 5; j++) {
      for (const s of sides)
        box(g, ink, s * r * 0.5, 0.014, (j - 2) * l * 0.151, r * 1.013, 0.018, 0.078).rotation.y = s * 0.311;
    }
  if (kind === 'rope') f.rise = 0.179;
  if (kind === 'ship') f.rise = 0.289;
  if (kind === 'brittle') {
    f.fragile = true;
    const cracks = group(g);
    for (const s of sides)
      for (let i = -1; i < 2; i++)
        box(cracks, acid, s * r * 0.5, 0.034, i * l * 0.29, r * 1.013, 0.018, 0.099).rotation.y = s * 0.311;
    batch(cracks);
    w.anim.push(() => {
      cracks.visible = !!f.timer && !f.broken && sin(24 * w.time) > -0.26;
    });
  }
  batch(g, true);
}
export function guardian(w, type, x, d, y, range) {
  const g = zone(w, d, x, y),
    m = group(g),
    goat = type === 'goat',
    bird = type === 'hawk',
    machine = type === 'bellows' || type === 'sentry',
    mage = type === 'oracle',
    lion = type === 'lion',
    shade = type === 'shade';
  const c = goat ? bone : bird ? cedar : machine ? blue : shade ? ink : mage ? ruby : gold,
    trim = shade ? acid : shine;
  const wings = [],
    legs = [];
  shadow(g, 0, 0, 0, 1.42, 0.97);
  ball(m, c, 0, 0.61, 0, 0.473, 0.446, 0.423, 12);
  ball(m, c, 0, 1.035, 0.152, 0.512, 0.435, 0.428, 12);
  if (!goat && !bird) {
    cyl(m, mage ? ruby : dusk, 0, 0.987, 0.183, 0.517, 0.544, 0.327, 9);
    cyl(m, brass, 0, 0.42, 0, 0.521, 0.477, 0.13, 10);
    cyl(m, gold, 0, 1.38, 0.154, 0.172, 0.51, 0.236, 10);
    star(m, trim, 0, 1.387, 0.593, 0.191, 0.47, 4);
    if (mage || shade) glow(m, 0xff1893, 0, 0.91, -0.028, 2.4, 0.74);
    if (lion)
      for (let k = 0; k < 12; k++)
        ball(m, brass, 0.52 * sin((k * PI) / 6), 1 + 0.47 * cos((k * PI) / 6), 0, 0.227, 0.232, 0.264);
  }
  for (const s of sides) {
    ball(m, goat || bird ? ink : trim, 0.183 * s, 1.051, goat || bird ? 0.533 : 0.663, 0.097, 0.117, 0.069);
    box(m, goat ? cedar : ink, 0.191 * s, 1.183, 0.613, 0.315, 0.069, 0.085).rotation.z = s * 0.339;
    if (goat) {
      ball(m, cedar, s * 0.515, 1.166, 0.021, 0.22, 0.11, 0.134);
      stick(m, brass, [s * 0.243, 1.32, 0.132], [s * 0.423, 1.814, -0.189], 0.182, 0.014);
      ball(m, leather, 0, 0.856, 0.535, 0.294, 0.15, 0.176);
    }
    const a = group(m, s * 0.376, 0.734, 0);
    if (bird) {
      for (let j = 0; j < 4; j++)
        ball(a, j % 2 ? bone : cedar, s * (0.168 + 0.191 * j), 0, -0.153 * j, 0.306, 0.077, 0.383, 8);
      cyl(m, gold, 0, 0.923, 0.576, 0.018, 0.156, 0.395, 6).rotation.x = PI / 2;
    } else {
      stick(a, c, [0, 0, 0], [s * 0.233, -0.283, 0.09], 0.116);
      ball(a, brass, s * 0.211, -0.246, 0.112, 0.175);
      if (machine) ring(a, sky, s * 0.234, -0.265, 0.23, 0.197, 0.056, 10);
    }
    wings.push(batch(a, true));
    const leg = group(m, s * 0.224, 0.306, 0);
    ball(leg, leather, 0, -0.185, 0.033, 0.146, 0.114, 0.219);
    legs.push(batch(leg, true));
  }
  batch(m, true);
  const a = { type: 'enemy', species: type, x, y, d, g };
  const projectile = (mage || type === 'bellows') && group(g, 0, 0.65, 0);
  if (projectile) {
    for (let i = 0; i < 3; i++) ring(projectile, mage ? acid : sky, 0, 0, i * 0.214, 0.271 + 0.067 * i, 0.041, 12);
    star(projectile, shine, 0, 0, 0.216, 0.247, 0.5, 6);
    glow(projectile, mage ? 0xff1166 : 0x45e9ff, 0, 0, 0.091, 1.565, 0.781);
    batch(projectile);
  }
  a.update = (t) => {
    const step = t * (goat ? 1.87 : 1.591) + d,
      beat = sin(t * 12);
    a.x = g.position.x = x + range * (goat || lion ? Math.tanh(2.4 * sin(step)) : sin(step));
    m.rotation.y = cos(step) * 0.619;
    a.bottom = m.position.y = bird ? 0.375 + 0.334 * cos(step) : 0.074 * abs(beat);
    a.top = a.bottom + 1.236;
    wings.forEach((v, i) => (v.rotation.z = (i ? 1 : -1) * beat * (bird ? 0.71 : 0.21)));
    legs.forEach((v, i) => (v.rotation.x = (i ? 1 : -1) * beat * 0.481));
    if (projectile) {
      const u = (t + d * 0.37) % 3.42;
      a.shot = u > 0.87 && u < 2.622;
      projectile.position.z = 0.692 + max(0, u - 0.87) * 3.908;
      projectile.rotation.z = t * 6;
      projectile.scale.setScalar(a.shot ? 1 : u < 0.87 ? 0.303 + 0.26 * abs(beat) : 0.001);
      a.targetD = d - projectile.position.z;
    }
  };
  w.items.push(a);
}
export function event(w, kind, x, d, y, offset = 0) {
  const g = zone(w, d, x, y),
    warn = group(g),
    moving = group(g);
  const a = { g, x, y, d, type: 'trap', kind };
  w.items.push(a);
  if (kind === 'wheel') {
    const rotor = vanes(moving, 1);
    moving.position.y = 2.751;
    for (const s of sides) box(g, cedar, s * 3.539, 1.589, 0, 0.26, 6.42, 0.41);
    box(g, brass, 0, 3.98, -0.637, 7.23, 0.281, 0.26);
    a.update = (t) => {
      a.angle = rotor.rotation.z = t * 1.219 + offset;
    };
  } else if (kind === 'wind') {
    for (let i = 0; i < 6; i++)
      for (const s of sides)
        box(
          moving,
          sky,
          ((i % 3) - 1) * 1.22,
          0.366 + 0.368 * (i % 2),
          i - 2.53 + s * 0.197,
          0.93,
          0.067,
          0.077,
        ).rotation.y = -s * 0.461;
    const sign = Math.sign(x) || 1;
    g.position.x = 0;
    moving.rotation.y = sign > 0 ? PI : 0;
    a.update = (t) => {
      const wind = sin(t * 2.15 + offset);
      a.push = sign * (1.591 + 1.474 * wind);
      moving.position.x = sign * (((t * 2.24) % 3) - 1.5);
      moving.scale.y = 0.39 + (a.push * sign) / 3;
    };
  } else if (kind === 'ray' || kind === 'wall') {
    for (const s of sides) {
      const base = group(g, s * 3.81, 0, 0);
      cyl(base, brass, 0, 1, 0, 0.336, 0.49, 4.4, 8);
      ball(base, acid, 0, 1, 0, 0.418);
    }
    if (kind === 'ray') {
      box(moving, acid, 0, 0, 0, 3.62, 0.242, 0.206);
      box(moving, shine, 0, 0.016, 0.121, 3.547, 0.067, 0.067);
      for (const s of sides) ball(moving, gold, 1.812 * s, 0, 0, 0.213);
    } else {
      box(moving, dusk, 0, 1.08, 0, 3.17, 2.16, 1.18, 0.106);
      for (let j = -1; j < 2; j++) box(moving, gold, j * 0.941, 1.059, 0.604, 0.539, 0.55, 0.124).rotation.z = 0.785;
    }
    const r = kind === 'ray' ? 1.81 : 1.59;
    box(warn, acid, 0, 0.033, 0, 2 * r, 0.044, 0.111);
    a.update = (t) => {
      const f = t * 1.52 + offset;
      a.center = moving.position.x = warn.position.x = 2.39 * Math.sin(f);
      a.height = moving.position.y = kind === 'ray' ? 0.67 + 0.413 * cos(t * 2.734) : 0;
      warn.visible = sin(t * 18) > 0;
    };
  } else {
    hoop(warn, shine, 0, 0.074, 0, 1.45, 0.064, 22);
    star(warn, acid, 0, 0.037, 0, 1.31, 0.284, 8).rotation.x = -PI / 2;
    let pt = [0, 0, 0];
    for (let j = 1; j <= 9; j++) {
      const next = [rand(-0.456, 0.456), j, rand(-0.227, 0.227)];
      stick(moving, sky, pt, next, 0.147);
      pt = next;
    }
    glow(moving, 0x77ddff, 0, 1, 0, 4, 0.9);
    a.update = (t) => {
      const f = (t + offset) % 3.4;
      warn.visible = f > 0.622 && f < 2.83;
      warn.rotation.y = t * 4;
      warn.scale.setScalar(f < 2.32 ? 0.72 + 0.28 * abs(sin(t * 11)) : 1);
      a.live = moving.visible = f >= 2.32 && f < 2.83;
      moving.rotation.y = t * 21;
    };
  }
  batch(warn);
  batch(moving);
  batch(g);
}
export function trapContact(a, p, dt) {
  const dx = p.x - a.x,
    dz = p.d - a.d,
    h = p.y - a.y;
  if (a.kind === 'wind') {
    if (abs(dz) < 3.42 && h > -0.2) p.x += a.push * dt;
  } else if (a.kind === 'wheel') {
    if (abs(dz) > 0.319 || h < -0.7) return;
    for (let j = 0; j < 4; j++) {
      const angle = a.angle + (j * PI) / 2;
      for (const top of [0.26, 0.751, 1.21]) {
        const y = h + top - 2.751,
          r = -dx * sin(angle) + y * cos(angle),
          v = dx * cos(angle) + y * sin(angle);
        if (r > 0.74 && r < 2.912 && v > -0.125 && v < 0.755) return 'crush';
      }
    }
  } else if (
    a.kind === 'ray' &&
    abs(dz) < 0.322 &&
    abs(dx - a.center) < 1.894 &&
    h < a.height + 0.112 &&
    h + 1.44 > a.height
  )
    return 'magic';
  else if (a.kind === 'wall' && abs(dz) < 0.666 && abs(dx - a.center) < 1.652 && h < 2.12) return 'crush';
  else if (a.kind === 'bolt' && a.live && Math.hypot(dx, dz) < 1.378) return 'electric';
}
