import { landing, newStage, vanes } from './heights.js';
import * as T from 'three';
import {
  PI,
  sin,
  cos,
  tau,
  max,
  min,
  abs,
  V,
  rand,
  pick,
  group,
  put,
  ball,
  rock,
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
  mesh,
  poster,
  texture,
  lit,
  shadow,
  glow,
  sparkles,
} from './art.js';

const leafColors = [0x087952, 0x24ad57, 0x7dcb36, 0xaccf32],
  trunk = 0x9b4930,
  bark = 0x61313a,
  bronze = 0xba5b2b,
  slate = 0x403754,
  coal = 0x29233c,
  rust = 0xad4230,
  light = lit(0xfff099),
  flame = lit(0xff7224),
  aqua = lit(0x66fffa);
const skyCode = `
varying vec3 v;
void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;
function atmosphere(w) {
  const night = w.night,
    hot = w.hot,
    root = w.root;
  w.scene.fog = new T.Fog(night ? 0x39377d : hot ? 0xff8762 : 0x9de8e9, 14, 39);
  const sky = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    vertexShader: skyCode,
    fragmentShader: `
    varying vec3 v;
    void main(){
      vec3 d=normalize(v);
      float y=smoothstep(-.16,.11,d.y);
      vec3 c=mix(${night ? 'vec3(.047,.036,.201),vec3(.004,.006,.052)' : hot ? 'vec3(1.,.55,.235),vec3(.29,.089,.37)' : 'vec3(.71,.93,.95),vec3(.029,.36,.91)'},y);
      ${
        night
          ? `
      float moon=distance(d,normalize(vec3(-.14,-.051,-1.)));
      vec2 uv=vec2(d.x/d.z,d.y/d.z)*72.;
      float star=fract(sin(dot(floor(uv),vec2(12.88,73.43)))*7842.13);
      c+=vec3(.6,.85,1.)*step(.872,star)*(1.-smoothstep(.018,.113,length(fract(uv)-.5)));
      c+=vec3(.38,.67,1.)*exp(-moon*12.)+vec3(.84,.9,1.)*(1.-smoothstep(.063,.065,moon));
      `
          : `float s=distance(d,normalize(vec3(-.34,-.03,-1.)));
      c+=vec3(1.,.7,.32)*(.35*exp(-s*5.)+1.-smoothstep(.114,.117,s));`
      }
      ${w.id === 1 ? 'float cave=smoothstep(104.,121.,-cameraPosition.z)*(1.-smoothstep(191.,217.,-cameraPosition.z));c=mix(c,vec3(.074,.042,.084),cave);' : ''}
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  });
  sky.userData.transient = true;
  const dome = mesh(root, new T.SphereGeometry(102, 32, 20), sky);
  dome.geometry.userData.transient = true;
  dome.castShadow = false;
  dome.frustumCulled = false;
  w.anim.push(() => dome.position.copy(w.camera.position));
  const seaMat = new T.ShaderMaterial({
    uniforms: { clock: { value: 0 } },
    vertexShader: skyCode.replace('v=position;', 'v=(modelMatrix*vec4(position,1.)).xyz;'),
    fragmentShader: `
    varying vec3 v;
    uniform float clock;
    float hash(vec2 p){return fract(sin(dot(mod(p,100.),vec2(13.13,71.7)))*16423.13);}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
      float t=clock*.65;
      vec2 p=v.xz*vec2(1.,2.);
      float n=noise(p*.51+t*.34)+.42*noise(p*1.52-t*.55)+.19*noise(p*2.7+t*.74);
      ${
        night
          ? `vec3 c=mix(vec3(.012,.017,.106),vec3(.041,.183,.431),n*.73);
        float ray=abs(v.x-cameraPosition.x+.14*abs(v.z-cameraPosition.z)+(n-.7)*3.);
        c+=vec3(.47,.86,1.)*exp(-ray*.48)*smoothstep(.6,.93,n);
        c+=vec3(.053,.42,.64)*(1.-smoothstep(.002,.021,abs(n-.84)));
        c+=vec3(.87,.3,.085)*exp(-abs(abs(v.x)-5.9))*smoothstep(.73,1.017,n);`
          : hot
            ? `vec3 c=mix(vec3(.59,.024,.016),vec3(1.,.268,.012),smoothstep(.55,1.18,n));
      c+=vec3(1.,.69,.041)*(1.-smoothstep(.015,.089,abs(n-.669)));`
            : `vec3 c=mix(vec3(.005,.34,.54),vec3(.03,.85,.77),n*.8);
      c+=vec3(.52,.75,.66)*(1.-smoothstep(.004,.023,abs(n-.832))); `
      }
      ${w.id === 1 ? 'float interior=smoothstep(109.,133.,-v.z)*(1.-smoothstep(219.,238.,-v.z)); c=mix(c,c*vec3(.16,.093,.173)+vec3(.033,.014,.025),interior);' : ''}
      c=mix(c,${night ? 'vec3(.047,.036,.201)' : hot ? 'vec3(1.,.24,.12)' : 'vec3(.36,.8,.88)'},smoothstep(14.,42.,distance(v,cameraPosition)));
      ${w.id === 1 ? 'float cave=smoothstep(104.,121.,-cameraPosition.z)*(1.-smoothstep(191.,217.,-cameraPosition.z));c=mix(c,vec3(.074,.042,.084),cave);' : ''}
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  });
  seaMat.userData.transient = true;
  const geo = new T.PlaneGeometry(152, 74).rotateX(-PI / 2).translate(0, -2.36, -28);
  geo.userData.transient = true;
  const sea = mesh(root, geo, seaMat);
  sea.castShadow = false;
  w.anim.push((t) => {
    sea.position.z = w.camera.position.z + 28 * (1 - Math.cos(w.camera.rotation.y));
    seaMat.uniforms.clock.value = t;
  });
  if (!night) {
    const distance = group(root);
    for (let i = 0; i < 32; i++) {
      const x = rand(-36, 36),
        z = rand(-90, -15),
        y = rand(7, 14);
      for (let j = 0; j < 5; j++)
        rock(distance, hot ? 0xe79999 : 0xffffff, x + j * 1.8, y + rand(-1, 1), z, rand(2, 4), rand(1, 2.4), 2, 1);
    }
    for (let z = 6; z > -49; z -= 4)
      for (const d of [-1, 1]) {
        let x = d * rand(14, 32),
          h = rand(4, 17);
        if (hot) {
          cyl(distance, 0x542a51, x, h / 2 - 3, z, 1.4, 2.6, h, 8);
          for (let j = 0; j < 3; j++) cyl(distance, rust, x, h - 3 - j, z, 1.8, 1.8, 0.34, 8);
        } else {
          rock(distance, pick([0x266278, 0x14877b, 0x288686]), x, -4, z, rand(3, 8), h, rand(3, 6), 1);
          rock(distance, 0x428e62, x, h - 6, z, 3, 2, 3);
        }
      }
    bake(distance, false, false);
    w.anim.push(() => {
      distance.rotation.y = w.camera.rotation.y;
      distance.position.z = w.camera.position.z * 0.993;
      distance.visible = w.id !== 1 || distance.position.z > -108 || distance.position.z < -213;
    });
  }
  const flecks = new T.BufferGeometry(),
    pts = [];
  for (let i = 0; i < 270; i++) pts.push(rand(-10, 10), rand(-2, 10), rand(-23, 6));
  flecks.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  flecks.userData.transient = true;
  const material = new T.PointsMaterial({
    color: night ? 0x6bfffa : hot ? 0xffad43 : 0xfffdb0,
    size: 0.048,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  material.userData.transient = true;
  const dots = put(root, new T.Points(flecks, material));
  w.anim.push((t, dt) => {
    const a = flecks.attributes.position;
    for (let i = 0; i < a.count; i++) {
      let z = a.getZ(i),
        y = a.getY(i) + dt * (hot ? 1.38 : 0.32) * (1 + 0.45 * cos(i));
      const far = w.camera.position.z + 14.5 * (1 - cos(w.camera.rotation.y));
      z -= Math.ceil((z - far) / 29) * 29;
      a.setXYZ(i, a.getX(i) + 0.33 * dt * cos(t + i), y > 10 ? -2 : y, z);
    }
    a.needsUpdate = true;
    dots.frustumCulled = false;
  });
}

// Broad folded leaves with a raised spine.
const blade = new T.BufferGeometry();
{
  const v = [],
    idx = [];
  for (let i = 0; i < 7; i++) {
    const u = i / 6,
      r = 0.18 * Math.pow(sin(PI * u), 0.69) + 0.006,
      y = 0.83 * u - 0.89 * u * u;
    v.push(-r, y, u, 0, y + 0.056 * sin(PI * u), u, r, y, u);
    if (i < 6) for (let k = i * 3; k < i * 3 + 2; k++) idx.push(k, k + 3, k + 1, k + 1, k + 3, k + 4);
  }
  blade.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  blade.setIndex(idx);
  blade.computeVertexNormals();
}
const backBlade = blade.clone();
for (let i = 0; i < backBlade.index.count; i += 3) {
  const a = backBlade.index.array;
  [a[i + 1], a[i + 2]] = [a[i + 2], a[i + 1]];
}
backBlade.computeVertexNormals();
function leaf(g, c, a, size, pitch, width = 1) {
  const b = group(g);
  b.rotation.y = a;
  b.rotation.x = pitch;
  b.rotation.order = 'YXZ';
  for (let j = 0; j < 2; j++) {
    const m = mesh(b, j ? backBlade : blade, c);
    m.scale.set(size * width, size, size);
  }
}
export function bush(g, x, y, z, s, flowers = false) {
  const p = group(g, x, y, z);
  p.scale.setScalar(s);
  for (let j = 0; j < 9; j++)
    leaf(p, leafColors[j % 4], j * 2.4, rand(0.65, 1.13), -0.09 - j * 0.137, rand(0.74, 1.4));
  if (flowers)
    for (let j = 0; j < 3; j++) {
      const f = group(p, rand(-0.46, 0.46), rand(0.4, 0.83), rand(-0.2, 0.43));
      f.rotation.set(rand(-1, -0.28), rand(-1, 1), j);
      const c = pick([0xff335b, 0xff6531, 0xffc42c]);
      for (let k = 0; k < 5; k++)
        ball(f, c, 0.126 * sin((k * tau) / 5), 0.126 * cos((k * tau) / 5), 0, 0.107, 0.116, 0.07, 6);
      ball(f, lemon, 0, 0, 0.074, 0.084, 0.084, 0.073, 7);
    }
}
export function palm(g, x, y, z, s, lean) {
  const p = group(g, x, y, z);
  p.scale.setScalar(s);
  for (let j = 0; j < 10; j++) {
    const a = j / 10,
      b = a + 0.11;
    stick(
      p,
      j % 2 ? trunk : 0xbd6940,
      [lean * a * a, a * 5, 0],
      [lean * b * b, b * 5, 0],
      0.28 - 0.11 * a,
      0.22 - 0.094 * a,
    );
  }
  const cap = group(p, lean, 5, 0);
  for (let j = 0; j < 15; j++)
    leaf(cap, pick(leafColors.slice(0, 3)), j * 2.4, rand(2.15, 3.54), rand(-0.66, 0.68), 0.85);
  for (let j = 0; j < 5; j++)
    ball(cap, j % 2 ? bark : trunk, 0.27 * sin(j * 1.3), -0.19, 0.27 * cos(j * 1.3), 0.238, 0.28, 0.238, 8);
}
export function falls(w, x, z, h, width) {
  const g = group(w.root, x, -2.37, z),
    c = lit(0x44d4ed);
  g.userData.range = -z;
  box(g, c, 0, h / 2, 0, width, h, 0.35);
  box(g, aqua, 0, h - 0.107, -0.136, width + 0.036, 0.272, 0.79, 0.099);
  for (let i = 0; i < 5; i++) {
    box(g, i % 2 ? c : aqua, (i - 2) * width * 0.203, h / 2, 0.176, width * 0.129, h, 0.014);
    ball(g, 0xb7ffff, (i - 2) * width * 0.214, h - 0.028, 0.167, 0.212, 0.118, 0.218, 8);
  }
  for (let j = 0; j < 12; j++) {
    const a = box(
      g,
      j % 3 ? aqua : lit(0xe4ffff),
      rand(-0.48, 0.48) * width,
      0,
      0.198,
      rand(0.027, 0.14),
      rand(0.41, 1.5),
      0.04,
    );
    a.castShadow = false;
    const foam = ball(g, 0xb7ffff, rand(-0.57, 0.57) * width, 0, 0.22, 0.52, 0.52, 0.52, 8);
    w.anim.push((t) => {
      if (!g.visible) return;
      a.position.y = 0.57 + (h - 1.17) * (1 - ((t * 0.69 + j * 0.32) % 1));
      foam.position.y = 0.12 + 0.21 * sin(5 * t + j);
    });
  }
  bake(g, false);
  return g;
}
export function idol(p, x, y, z, s) {
  const g = group(p, x, y, z);
  g.scale.setScalar(s);
  for (let i = 0; i < 3; i++)
    box(g, [0x614843, 0xb7632e, 0x677564][i], 0, 0.21 + i * 0.33, 0, 1.32 - i * 0.096, 0.34, 1.15, 0.064);
  box(g, 0x447275, 0, 1.57, 0, 1.17, 1.24, 1.08, 0.12);
  for (const d of [-1, 1]) {
    box(g, 0x234960, d * 0.276, 1.68, 0.554, 0.471, 0.417, 0.08, 0.04);
    box(g, gold, d * 0.302, 1.68, 0.593, 0.171, 0.16, 0.1);
    box(g, 0xa0b584, d * 0.313, 1.93, 0.587, 0.625, 0.166, 0.22, 0.03).rotation.z = d * 0.22;
    cyl(g, cream, d * 0.247, d * 0.02 + 1.12, 0.605, 0.083, 0.01, 0.267, 7);
    disc(g, gold, d * 0.61, 1.37, 0.382, 0.181, 0.22);
  }
  box(g, 0x729380, 0, 1.484, 0.662, 0.22, 0.411, 0.27, 0.034);
  box(g, 0x325762, 0, 1.18, 0.54, 0.87, 0.241, 0.15);
  box(g, 0x476449, 0, 2.24, 0, 1.38, 0.26, 1.28, 0.071);
  box(g, 0x82bd2d, 0, 2.42, 0, 1.39, 0.152, 1.29, 0.061);
  bush(g, 0, 2.47, 0, 0.6);
}
export function cog(p, x, y, z, r, c = bronze) {
  const g = group(p, x, y, z);
  g.scale.setScalar(r);
  ring(g, c, 0, 0, 0, 0.751, 0.151, 24);
  disc(g, c, 0, 0, 0, 0.29, 0.26, 12);
  disc(g, coal, 0, 0, 0.151, 0.14, 0.08, 8);
  for (let j = 0; j < 12; j++) {
    const a = (j * PI) / 6;
    box(g, c, 0.91 * sin(a), 0.91 * cos(a), 0, 0.211, 0.27, 0.222).rotation.z = -a;
    if (j % 2 === 0) box(g, c, 0.45 * sin(a), 0.45 * cos(a), 0, 0.151, 0.545, 0.151).rotation.z = -a;
  }
  return g;
}
function pipe(g, x, y, z, r, h, c = rust) {
  cyl(g, c, x, y + h / 2, z, r, r, h);
  for (const f of [0.12, 0.78, 1]) {
    cyl(g, coal, x, y + h * f, z, r * 1.16, r * 1.16, r * 0.432);
    cyl(g, bronze, x, y + h * f + 0.08, z, r * 1.185, r * 1.185, r * 0.13);
  }
  cyl(g, flame, x, y + h + 0.13 * r, z, r * 0.82, r * 0.82, r * 0.24);
}
function industry(w, g, x, z, d) {
  const h = rand(4, 9);
  box(g, slate, x, h / 2 - 3, z, 3.5, h, 5.2, 0.16);
  for (let i = 0; i < 3; i++) pipe(g, x + rand(-1, 1), h - 3, z + i * 1.1 - 0.9, rand(0.28, 0.65), rand(1, 5));
  for (let i = 0; i < 4; i++) {
    const y = h - 3.6 - i * 1.3;
    box(g, coal, x, y, z, 3.8, 0.29, 5.4);
    for (let j = -1; j < 2; j++) box(g, flame, x - 1.771 * d, y - 0.612, z + j * 0.82, 0.05, 0.57, 0.53);
  }
  const gear = bake(cog(w.root, x - 2 * d, h - 3.6, z, 1.57));
  gear.userData.range = -z;
  gear.rotation.order = 'YXZ';
  gear.rotation.y = -d * 0.84;
  w.anim.push((t) => (gear.rotation.z = t * d * 0.48));
}
function surroundings(w) {
  for (let z = 3; z > -w.end - 18; z -= 8) {
    const d0 = 4 - z;
    if (w.night) {
      harbor(w, d0);
      continue;
    }
    if (w.id && (w.hot ? (d0 > 64 && d0 < 122) || (d0 > 186 && d0 < 233) : d0 > 118 && d0 < 229)) {
      hall(w, d0);
      continue;
    }

    const g = group(w.root);
    for (const d of [-1, 1]) {
      const x = d * (rand(9.1, 12.4) + (w.id ? 0 : 4));
      if (w.hot) industry(w, g, x, z, d);
      else {
        const h = rand(2, 6);
        for (let i = 0; i < 4; i++) {
          const a = x + rand(-1.5, 1.5),
            b = z - i * 2.1,
            h2 = h + rand(-1, 1);
          rock(g, 0x506660, a, -2.72, b, 2.81, h2 + 2.32, 2.87);
          rock(g, 0x559931, a, h2 - 1.12, b, 2.32, 1.21, 2.02);
          bush(g, a - d * 1.36, h2 - 0.33, b, 1.64);
          if (i % 2) palm(g, a, h2 - 0.44, b, rand(0.58, 1.23), -d * rand(0.55, 1.84));
        }
        if (z < 0 && z > -w.end && d === (z % 16 === -5 ? -1 : 1)) {
          falls(w, x - 2 * d, z + 1.91, h + 1.94, 2.16);
          idol(g, x - 1.65 * d, h - 0.9, z - 0.6, 1.2);
        }
      }
      if (w.id && d0 < 65) {
        for (let i = 0; i < 4; i++) {
          const a = d * rand(5.3, 7.44),
            b = z - 2 * i;
          if (w.hot) pipe(g, a, -2.86, b, 0.43, rand(2.5, 4.3));
          else {
            rock(g, 0x3e6460, a, -2.25, b, 1.13, 1.55, 1.32);
            if (i % 3) bush(g, a, -1.02, b, rand(0.77, 1.34), i === 1);
          }
        }
      }
    }
    g.userData.range = -z + 4;
    bake(g, false);
    if (w.hot) bake(g, false, false, true);
  }
}
export function lamp(g, x, y, z) {
  cyl(g, bark, x, y + 0.55, z, 0.08, 0.119, 1.1, 8);
  cyl(g, gold, x, y + 1, z, 0.16, 0.1, 0.15, 8);
  cyl(g, light, x, y + 1.22, z, 0.112, 0.156, 0.32, 8);
  cyl(g, coal, x, y + 1.45, z, 0.033, 0.229, 0.173, 8);
  glow(g, 0xffb332, x, y + 1.23, z, 0.96);
}
export function stage(w) {
  if (w.id >= 4) return newStage(w);
  atmosphere(w);
  surroundings(w);
  if (w.id) {
    if (!w.night) landmarks(w);
    specials(w);
  }
}

// Miniature landscapes behind the gateways are painted into the game at load time.
function vista(hot) {
  return texture(
    (c, W, H) => {
      function poly(color, ...p) {
        c.fillStyle = color;
        c.beginPath();
        for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
        c.fill();
      }
      function disk(x, y, r, color) {
        c.fillStyle = color;
        c.beginPath();
        c.arc(x, y, r, 0, tau);
        c.fill();
      }
      function grad(...colors) {
        const g = c.createLinearGradient(0, 0, 0, H);
        colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
        return g;
      }
      c.beginPath();
      c.arc(256, 256, 255, PI, tau);
      c.lineTo(511, H);
      c.lineTo(1, H);
      c.clip();
      c.fillStyle = hot
        ? grad('#522484', '#f25450', '#ffd246', '#f75417')
        : grad('#0074cf', '#21edff', '#fffdad', '#20eddb');
      c.fillRect(0, 0, W, H);
      disk(271, 301, 117, '#fff78d55');
      disk(271, 301, 89, '#fffaab77');
      disk(271, 301, 66, '#fffcd0');
      for (let i = 0; i < 32; i++) {
        const x = rand(0, W),
          y = rand(100, 385);
        c.fillStyle = '#fffcc044';
        c.fillRect(x, y, rand(13, 91), rand(2, 6));
      }
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 13; j++) {
          const color = (hot ? ['#ee6c46', '#ad3851', '#5b2750'] : ['#64dfb2', '#1aba9b', '#126581'])[i];
          let x = rand(0, W),
            y = rand(261, 372) - abs(x - 256) * 0.45 + i * 66,
            r = rand(19, 46);
          if (hot) {
            poly(color, x - r, 530, x - r * 0.6, y, x + r * 0.6, y, x + r, 530);
            c.fillStyle = color;
            c.fillRect(x - r * 0.77, y, r * 1.54, 10);
            for (let k = 0; k < 4; k++) c.fillRect(x - r * 0.7, y - 14 - k * 19, r * 1.4, 16 - k * 3);
            c.fillStyle = '#ffbb31';
            c.fillRect(x - r * 0.49, y + 28, 7, 23);
          } else {
            poly(color, x - 2 * r, 530, x - r, y + 20, x + r, y + 20, x + 2 * r, 530);
            disk(x, y + 21, r, color);
            if (i === 2) {
              disk(x, y, r * 0.84, '#14a874');
              if (j % 2) {
                c.fillStyle = '#87fff6';
                c.fillRect(x, y + 26, 17, 191);
              }
            }
          }
        }
      }
      c.fillStyle = hot ? grad('#ec5555', '#fb912f', '#ffec53') : grad('#07d3ec', '#00fbff', '#059cc2');
      c.fillRect(0, 520, W, 200);
      for (let i = 0; i < 80; i++) {
        c.fillStyle = '#fffba988';
        c.fillRect(rand(0, W), rand(520, H), rand(5, 61), rand(2, 6));
      }
      if (!hot)
        for (const d of [-1, 1]) {
          c.save();
          c.translate(d === 1 ? 73 : 453, d === 1 ? 257 : 352);
          c.scale(d, 1);
          const color = '#08495b';
          poly(color, 0, 0, -10, 101, -45, 208, -119, 364, -47, 330, -10, 195, 9, 84, 10, 0);
          for (let i = 0; i < 9; i++) {
            c.rotate(0.7);
            poly(color, 0, 0, 39, -24, 87, -23, 142, 10, 76, 0, 67, -9, 63, 0, 37, -3);
          }
          c.restore();
        }
      const edge = c.createRadialGradient(256, 356, 155, 256, 356, 325);
      edge.addColorStop(0, '#ffffff00');
      edge.addColorStop(1, hot ? '#ff60189e' : '#03ffff9e');
      c.fillStyle = edge;
      c.fillRect(0, 0, W, H);
    },
    512,
    660,
  );
}
export const names = [
  'Zonneplein',
  'Palmvallei',
  'Vonkfabriek',
  'Maanlichtbaai',
  'Stormtoppen',
  'Het Eclipspaleis',
  'Keizer Aurax',
];
function lastVista(id) {
  return texture(
    (c, w, h) => {
      const cloud = id === 4;
      const bg = c.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, cloud ? '#2362da' : '#190529');
      bg.addColorStop(0.63, cloud ? '#73daff' : '#dd2240');
      bg.addColorStop(1, cloud ? '#ffeece' : '#f99121');
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);
      const disk = (x, y, r, col) => {
        c.fillStyle = col;
        c.beginPath();
        c.arc(x, y, r, 0, tau);
        c.fill();
      };
      disk(w * 0.51, h * 0.322, 78, '#ffd748');
      disk(w * 0.51, h * 0.322, 69, cloud ? '#fffbd9' : '#160820');
      for (let i = 0; i < 13; i++) {
        const x = (i * w) / 12,
          y = h * (0.51 + 0.16 * cos(i * 4.156));
        c.fillStyle = cloud ? '#426eb0' : '#3e1746';
        c.fillRect(x - 18, y, 35, h);
        c.fillStyle = cloud ? '#eb4a3e' : '#ffe499';
        c.beginPath();
        c.moveTo(x - 25, y);
        c.lineTo(x, y - 48);
        c.lineTo(x + 25, y);
        c.fill();
        if (cloud) disk(x, y + 143, 56, '#ecffff');
        else for (let j = 0; j < 4; j++) c.fillRect(x - 4, y + 11 + 24 * j, 8, 11);
      }
      if (!cloud) {
        c.fillStyle = '#220e32';
        for (let j = 0; j < 7; j++) c.fillRect(w * 0.5 - 51 - j * 22, h * 0.61 + j * 33, 102 + 44 * j, 37);
      }
    },
    414,
    538,
  );
}
function plaque(id, done) {
  return texture(
    (c, w, h) => {
      const hot = id === 2;
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(20, 85);
      c.lineTo(58, 26);
      c.lineTo(w - 58, 26);
      c.lineTo(w - 20, 85);
      c.lineTo(w - 58, 144);
      c.lineTo(58, 144);
      c.closePath();
      for (const [color, size] of [
        ['#291936', 28],
        ['#ffac34', 15],
        ['#ffe993', 6],
      ]) {
        c.strokeStyle = color;
        c.lineWidth = size;
        c.stroke();
      }
      c.fillStyle = id >= 5 ? '#5c1741' : id === 4 ? '#205791' : id === 3 ? '#39236d' : hot ? '#71233b' : '#064852';
      c.fill();
      c.fillStyle = '#fff4c9';
      c.font = '86px Lilita';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.shadowColor = '#210f36';
      c.shadowOffsetY = 6;
      c.fillText(names[id].toUpperCase(), w / 2 + 53, 91, 465);
      c.beginPath();
      c.arc(88, 85, 47, 0, tau);
      c.fillStyle = done ? '#5affce' : '#ffce42';
      c.fill();
      c.shadowOffsetY = 0;
      c.fillStyle = '#321c39';
      c.font = '71px Lilita';
      c.fillText(done ? '★' : id, 88, 91);
    },
    680,
    172,
  );
}
export function gateway(w, id, x, z, done) {
  const night = id === 3,
    hot = id === 2,
    p = group(w.root, x, 0, z),
    g = group(p);
  const c = night ? indigo : hot ? 0x593b5a : 0xbf7741,
    b = night ? 0x795ca9 : hot ? rust : 0xe6a953,
    rim = night ? orchid : hot ? flame : aqua;
  poster(p, id >= 4 ? lastVista(id) : night ? midnightVista() : vista(hot), 0, 1.98, 0.095, 3.04, 3.92);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      box(g, j % 2 ? c : b, s * 1.921, 0.318 + j * 0.61, 0, 0.78, 0.599, 0.97, 0.07);
      box(g, hot ? bronze : 0x9c5331, s * 1.921, 0.31 + j * 0.61, 0.49, 0.42, 0.424, 0.078, 0.042);
      box(g, j % 2 ? gold : lemon, s * 1.921, 0.31 + j * 0.61, 0.546, 0.194, 0.194, 0.059, 0.03).rotation.z = PI / 4;
    }
    box(g, ink, s * 1.464, 1.193, 0, 0.156, 2.4, 0.74);
    box(g, rim, s * 1.481, 1.21, 0.41, 0.094, 2.42, 0.09);
    for (let j = 0; j < 2; j++) box(g, j ? gold : c, s * 1.93, j * 2.15 + 0.159, 0, 1.015, 0.255, 1.158, 0.048);
    if (id === 4) {
      const prop = vanes(group(p, 1.927 * s, 1.351, 0.748), 0.25);
      w.anim.push((t) => (prop.rotation.z = t * s * 1.59));
    } else if (id >= 5) {
      box(g, midnight, s * 1.961, 1.627, 0.565, 0.648, 2.911, 0.21);
      for (let j = 0; j < 3; j++)
        star(g, id === 5 ? light : hazard, s * 1.96, 0.679 + j * 0.729, 0.761, 0.319, 0.581, 8);
      glow(g, 0xff4431, s * 1.96, 2, 0.81, 2);
    } else if (night) {
      for (let j = 0; j < 3; j++) {
        const a = crystal(
          p,
          s * (1.656 + j * 0.438),
          j === 1 ? 2.492 : 0.159,
          0.673,
          j === 1 ? 0.753 : 1.238,
          j % 2 ? azure : amethyst,
        );
        bake(a);
        a.rotation.z = s * (j - 1) * 0.321;
        w.anim.push((t) => (a.position.y = (j === 1 ? 2.492 : 0.159) + 0.137 * sin(t * 2 + j)));
      }
      for (let j = 0; j < 5; j++)
        star(g, neon, s * (1.817 + 0.29 * sin(j * 2.54)), j * 0.334 + 1.163, 0.667, 0.086, 0.36, 4);
    } else if (!hot) {
      bush(g, 1.99 * s, 2.48, 0, 0.84, true);
      bush(g, s * 2.18, 0, 0.741, 1.384, true);
      for (let i = 0; i < 5; i++)
        ball(g, 0x6da82c, s * (1.68 + 0.088 * i), 2.43, 0.57, 0.113, rand(0.124, 0.62), 0.138, 7);
    } else {
      pipe(g, s * 2.42, 0, -0.415, 0.282, 3.214);
      const gear = bake(cog(p, s * 2.02, 0.71, 0.64, 0.768, gold));
      w.anim.push((t) => (gear.rotation.z = t * s * 0.536));
    }
    shadow(g, s * 1.94, 0.014, 0.39, 2.13, 1.881);
  }
  for (let i = 0; i < 13; i++) {
    const a = (PI * (i + 0.5)) / 13;
    box(g, i % 2 ? b : c, 1.89 * cos(a), 2.363 + 1.89 * sin(a), 0, 0.831, 0.459, 0.97, 0.045).rotation.z = a;
    ball(g, gold, 1.937 * cos(a), 2.363 + 1.937 * sin(a), 0.505, 0.094, 0.094, 0.072, 8);
  }
  ring(g, ink, 0, 2.36, 0.213, 1.493, 0.114, 36, PI);
  ring(g, rim, 0, 2.36, 0.411, 1.471, 0.062, 36, PI);
  box(g, hot ? bronze : 0xf7b74a, 0, 0.026, 0.467, 3.42, 0.172, 1.12, 0.043);
  for (let i = 0; i < 3; i++) box(g, rim, 0, 0.126, 0.31 + i * 0.301, 2.813, 0.024, 0.052);
  const label = poster(p, plaque(id, done), 0, 4.227, 0.779, 4.36, 1.103);
  label.rotation.x = -0.04;
  label.renderOrder = 5;
  label.material.depthTest = false;
  bake(g);
  bake(g, false, false, true);
  const dust = sparkles(p, 17, hot ? 0xffea6a : 0xd9ffff);
  const seeds = Array.from({ length: 17 }, () => [rand(-1.36, 1.36), rand()]);
  const matrix = new T.Matrix4();
  w.anim.push((t) => {
    for (let i = 0; i < seeds.length; i++) {
      const [x0, f] = seeds[i],
        size = 0.145 + 0.092 * sin(i + t * 4);
      matrix
        .makeScale(size, size, 1)
        .setPosition(x0 + 0.108 * sin(t + i), 0.13 + 3.1 * ((f + t * 0.271) % 1), 0.612);
      dust.setMatrixAt(i, matrix);
    }
    dust.instanceMatrix.needsUpdate = true;
  });
  return p;
}
export function mosaic(g, x, y, z, r) {
  const p = group(g, x, y, z);
  p.scale.setScalar(r);
  cyl(p, 0x8e573d, 0, 0, 0, 1, 1, 0.032, 48);
  cyl(p, 0x186171, 0, 0.017, 0, 0.94, 0.94, 0.027, 48);
  hoop(p, gold, 0, 0.03, 0, 0.911, 0.022, 48);
  hoop(p, gold, 0, 0.03, 0, 0.712, 0.016, 48);
  for (let i = 0; i < 20; i++) {
    const a = (i * PI) / 10;
    box(p, lemon, 0.811 * sin(a), 0.032, 0.811 * cos(a), 0.089, 0.008, 0.089).rotation.y = a + 0.785;
  }
  star(p, gold, 0, 0.039, 0, 0.626, 0.556, 10).rotation.x = -PI / 2;
  cyl(p, 0xffcf4f, 0, 0.067, 0, 0.245, 0.245, 0.031, 32);
}
function midnightVista() {
  return texture(
    (c, W, H) => {
      c.beginPath();
      c.arc(256, 256, 255, PI, tau);
      c.lineTo(511, H);
      c.lineTo(1, H);
      c.clip();
      const sky = c.createLinearGradient(0, 0, 0, H);
      ['#11164b', '#332691', '#9055cd', '#ff97b2', '#225cbb'].forEach((col, i) => sky.addColorStop(i / 4, col));
      c.fillStyle = sky;
      c.fillRect(0, 0, W, H);
      function disk(x, y, r, col) {
        c.fillStyle = col;
        c.beginPath();
        c.arc(x, y, r, 0, tau);
        c.fill();
      }
      for (let i = 0; i < 97; i++) disk(rand(0, W), rand(0, 421), rand(1, 3), '#bcffff');
      disk(191, 225, 129, '#7096ff77');
      disk(191, 225, 106, '#a2e3ff55');
      disk(191, 225, 86, '#fffada');
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 14; i++) {
          const x = rand(0, W),
            y = rand(328, 431) + 51 * j - abs(x - 256) * 0.36,
            r = rand(21, 51);
          disk(x, y, r, j ? '#25205c' : '#5848a6');
          c.fillRect(x - r, y, 2 * r, 542 - y);
          c.fillRect(x - 2, y - r - 26, 4, 36);
          c.fillStyle = '#ffdc7f';
          for (let k = -1; k <= 1; k++) c.fillRect(x + k * 14 - 3, y + 22, 6, 14);
        }
      c.fillStyle = '#2671b8';
      c.fillRect(0, 514, W, H);
      for (let j = 0; j < 96; j++) {
        c.fillStyle = j % 3 ? '#7cbbfa' : '#ffce98';
        c.fillRect(rand(0, W), rand(514, H), rand(9, 65), 3);
      }
    },
    512,
    660,
  );
}
export function sunKey(g) {
  ring(g, gold, 0, 0.401, 0, 0.542, 0.114);
  star(g, lemon, 0, 0.413, 0, 0.322);
  box(g, gold, 0, -0.496, 0, 0.207, 1.27, 0.203, 0.042);
  for (const a of [-0.976, -0.661]) box(g, lemon, 0.188, a, 0, 0.344, 0.184, 0.198, 0.04);
  hoop(g, lemon, 0, -0.234, 0, 0.153, 0.048);
  bake(g);
}

// On the third return, each key travels from its own portal into a socket.
const portals = [
  [1, -10.48, 5.47],
  [2, -6.989, 8.925],
  [3, -2.445, 10.673],
  [6, 2.445, 10.673],
  [4, 6.989, 8.925],
  [5, 10.48, 5.47],
];
function awakening(w, records) {
  for (const [id, x, d] of portals) {
    if (!records[id]?.won || id === 6) continue;
    const g = group(w.root);
    sunKey(g);
    glow(g, 0xffcb22, 0, 0.16, 0, 2.46, 0.65);
    w.anim.push(() => {
      const u = min(1, max(0, ((w.finale || 0) - 0.206 * id) / 2.88)),
        f = u * u * (3 - 2 * u),
        arc = sin(PI * f),
        a = ((id - 1) * tau) / 5 - w.orrery.rotation.z;
      g.visible = u > 0 && u < 1;
      g.position.set(
        x * (1 - f) + f * sin(a) * 1.296 + arc * sin(id + u * 5.25) * 1.442,
        1.7 + (5.143 + cos(a) * 1.296) * f + arc * 1.41,
        -d - (12.4 - d) * f + 6 * arc,
      );
      g.rotation.set(0, 2 * tau * u, -0.481 * cos(u * tau));
      g.scale.setScalar(min(1, u * 7, (1 - u) * 7));
    });
  }
}
export function plaza(w, records) {
  const g = group(w.root),
    count = [1, 2, 3, 4, 5].filter((id) => records[id]?.won).length;
  w.open = !!(records[4]?.won && records[5]?.won);
  w.gates = portals.filter(([id]) => id !== 6 || w.open);
  for (let i = -10; i <= 10; i++)
    for (let j = -10; j <= 3; j++)
      box(g, pick([0xe3aa64, 0xecb977, 0xe5ac61, 0xf0bf82]), i * 1.28, -0.228, j * 1.22, 1.273, 0.451, 1.213);
  box(g, trunk, 0, -1.815, -3.874, 27, 2.781, 18);
  mosaic(g, 0, 0, 0, 1.921);
  for (const [id, x, d] of portals) {
    if (id === 6 && !w.open) {
      box(g, midnight, x, 2.259, -d, 4.27, 5.29, 1.178, 0.15);
      for (const side of sides) {
        const sx = x + side * 1.883;
        box(g, bronze, sx, 2.351, -d + 0.591, 0.359, 4.817, 0.391);
        for (const y of [0.269, 4.482]) box(g, gold, sx, y, -d + 0.694, 0.533, 0.31, 0.455, 0.072);
        for (const y of [1, 2.33, 3.664]) box(g, teal, sx, y, -d + 0.802, 0.21, 0.21, 0.054).rotation.z = PI / 4;
        box(g, gold, x, 2.369 + side * 2.347, -d + 0.579, 4.227, 0.179, 0.291);
      }
      const seal = bake(cog(w.root, x, 2.397, -d + 0.634, 1.683, gold));
      w.anim.push((t) => (seal.rotation.z = t * 0.133));
      disc(g, ink, x, 2.37, -d + 0.855, 1.28, 0.389);
      ring(g, gold, x, 2.75, -d + 1.079, 0.423, 0.112);
      box(g, gold, x, 2.201, -d + 1.127, 1.133, 0.828, 0.216, 0.147);
      disc(g, ink, x, 2.281, -d + 1.252, 0.144, 0.072);
      box(g, ink, x, 2.14, -d + 1.278, 0.14, 0.29, 0.076);
      for (const a of sides) {
        disc(g, bronze, x + a * 0.444, 1.563, -d + 1.11, 0.211, 0.156);
        disc(g, records[a === 1 ? 5 : 4]?.won ? light : 0xf23a52, x + a * 0.444, 1.563, -d + 1.21, 0.153, 0.104);
      }
      continue;
    }
    const gate = gateway(w, id, x, -d, records[id]?.won);
    gate.rotation.y = -x * 0.063;
    gate.scale.setScalar(0.892);
    for (let i = 0; i < 7; i++) {
      const f = 0.23 + i * 0.105,
        X = x * f,
        Z = -d * f;
      cyl(g, 0xa96846, X, 0.011, Z, 0.316, 0.316, 0.016, 8);
      cyl(g, records[id]?.won ? light : 0xffda86, X, 0.025, Z, 0.269, 0.269, 0.017, 8);
      box(g, [teal, rust, amethyst, 0x3371b2, 0xae1440, ink][id - 1], X, 0.041, Z, 0.221, 0.018, 0.221).rotation.y =
        PI / 4;
    }
    if (records[id]?.won) glow(g, 0xffd12b, x, 3.54, -d + 1.1, 3.423, 0.49);
    if (records[id]?.perfect) star(g, light, x, 4.51, -d + 0.931, 0.39, 0.61, 6);
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++)
      box(g, j % 2 ? teal : bronze, s * 11.52, 0.33 * j, -8.84 - j * 0.594, 4, 0.91, 0.846);
    falls(w, s * 8.98, -10.628, 6.592, 1.12);
    const pool = group(w.root, s * 9.39, 0.069, -9.41);
    cyl(pool, 0x098897, 0, 0, 0, 1.634, 1.754, 0.114, 24);
    hoop(pool, gold, 0, 0.06, 0, 1.726, 0.093, 32);
    const ripple = hoop(pool, aqua, 0, 0.075, 0, 1.17, 0.029, 32);
    w.anim.push((t) => ripple.scale.setScalar(0.81 + 0.37 * sin(t * 2)));
    const sentry = group(w.root, s * 9.267, 1.51, -7.849);
    idol(sentry, 0, 0, 0, 1.416);
    bake(sentry);
    w.anim.push((t) => (sentry.rotation.y = -s * 0.69 + 0.147 * sin(t + count)));
  }
  // The two small guardians keep the wardrobe and the trophy case.
  for (const s of [-1, 1]) {
    const altar = group(w.root, s * 5.24, 0.06, -1.66);
    cyl(altar, bronze, 0, 0.138, 0, 1, 1.18, 0.266, 16);
    hoop(altar, gold, 0, 0.28, 0, 0.939, 0.076);
    idol(altar, 0, 0.26, 0, 0.61);
    const crest = group(w.root, s * 5.24, 2.1, -1.66);
    if (s < 0) {
      cyl(crest, ink, 0, 0, 0, 0.639, 0.68, 0.069, 24);
      cyl(crest, ink, 0, 0.17, 0, 0.371, 0.435, 0.352, 24);
      hoop(crest, red, 0, 0.117, 0, 0.424, 0.058);
      star(crest, gold, 0, 0.15, 0.465, 0.128);
    } else {
      cyl(crest, gold, 0, 0, 0, 0.48, 0.179, 0.49, 12);
      for (const d of sides) ring(crest, gold, d * 0.414, 0.122, 0, 0.161, 0.049);
      cyl(crest, bronze, 0, -0.353, 0, 0.102, 0.279, 0.217, 14);
      star(crest, lemon, 0, 0.02, 0.393, 0.21);
      for (let j = 0; j < 5; j++) {
        const obtained = records[j + 1]?.won;
        star(g, obtained ? gold : bronze, 5.24 + (j - 2) * 0.336, 0.312, -0.639, 0.157);
      }
    }
    bake(altar);
    bake(crest);
    w.anim.push((t, dt) => {
      if (s === w.shrine) w.salute = max(0, (w.salute || 0) - dt);
      const near = s === w.shrine;
      altar.rotation.y = -s * 0.529 + (near ? 0.52 * sin(5 * t) : 0);
      crest.position.y = 2.04 + 0.103 * sin(t * 3) + (near ? 0.178 : 0);
      crest.rotation.y = near ? t * 3.71 : 0.38 * sin(t * 2);
      crest.rotation.z = near ? (w.salute || 0) * 6.283 : -s * 0.14;
    });
  }
  const hub = group(w.root, 0, 6.91, -13.064);
  w.orrery = hub;
  hub.scale.setScalar(0.85);
  if (count >= 3) awakening(w, records);
  disc(hub, midnight, 0, 0, 0, 2.041, 0.51, 40);
  ring(hub, bronze, 0, 0, 0.261, 1.91, 0.158, 44);
  ring(hub, gold, 0, 0, 0.33, 1.584, 0.058, 44);
  const rotor = bake(cog(hub, 0, 0, 0.127, 2.261, gold));
  for (let i = 0; i < 12; i++) {
    const a = (PI * i) / 6;
    const ray = group(hub);
    ray.rotation.z = a;
    cyl(ray, i % 2 ? lemon : gold, 0, 2.32, 0, 0.028, 0.25, i % 2 ? 0.831 : 1.291, 4);
  }
  for (const id of [1, 2, 3, 4, 5]) {
    const a = ((id - 1) * tau) / 5,
      x = 1.376 * sin(a),
      y = 1.376 * cos(a);
    disc(hub, bronze, x, y, 0.412, 0.322, 0.117, 12);
    disc(hub, records[id]?.won ? light : teal, x, y, 0.481, 0.242, 0.067, 12);
    if (records[id]?.won) {
      star(hub, gold, x, y, 0.536, 0.177);
      glow(hub, 0xffbc2c, x, y, 0.632, 1.53, 0.783);
    }
  }
  const sun = group(hub);
  star(sun, count === 5 ? light : gold, 0, 0, 0.447, 1.15, 0.629, 10);
  disc(sun, count === 5 ? gold : bronze, 0, 0, 0.541, 0.492, 0.106, 20);
  star(sun, lemon, 0, 0, 0.622, 0.377, 0.481, 4);
  bake(sun);
  bake(hub, false);
  const halo = glow(hub, 0xffd741, 0, 0, 0.679, 1.881 + count * 0.624, 0.19 + 0.115 * count);
  w.anim.push((t) => {
    rotor.rotation.z = t * (0.087 + 0.136 * count);
    sun.rotation.z = -t * (0.09 + 0.175 * count);
    halo.scale.setScalar(2.42 + count * 0.822 + 0.277 * sin(t * 3));
    hub.position.y = 6.91 + 0.066 * sin(t * 2);
  });
  for (const s of sides) {
    for (let j = 0; j < 3; j++) {
      const x = s * (4.89 + j * 2.83),
        h = 7.21 - j * 1.32;
      box(g, 0xaa6642, x, h * 0.5 - 1.6, -13.872, 2.486, h + 3, 2.41, 0.148);
      box(g, 0xf6c776, x, h, -13.872, 2.652, 0.27, 2.611, 0.073);
      box(g, teal, x, h - 0.426, -13.872, 2.55, 0.411, 2.47);
      if (j !== 1) bush(g, x, h + 0.048, -11.19, 0.998, true);
    }
    falls(w, s * 4.81, -12.292, 8.981, 0.917);
    idol(g, s * 13.4, 0, -5.785, 1.118);
    lamp(g, s * 12.361, 0.031, -3.941);
    palm(g, s * 14.72, 0, -5.128, 1.32, -1.014 * s);
    palm(g, s * 12.61, -0.324, 0.16, 1.12, s * 0.993);
    for (let j = 0; j < 16; j++) {
      const z = rand(-5.4, 2.35),
        x = s * (12.74 - 0.32 * z + rand(0.173, 1.299));
      bush(g, x, 0, z, rand(0.913, 1.92), j % 3 === 0);
      shadow(g, x, 0, z, 2.47);
    }
    for (let i = 0; i < 17; i++) {
      const x = rand(2.68, 5.62) * s,
        z = rand(-2.51, 1.83);
      rock(g, pick([0xfac248, 0xce7d39, 0x8ca62b]), x, 0.014, z, 0.074, 0.024, 0.154).rotation.y = rand(0, 6);
    }
  }
  bake(g);
  bake(g, false, false, true);
}

export function buildPlatform(w, x, start, end, y, width, kind = 'stone', travel = 0) {
  const g = group(w.root, x, y, -(start + end) / 2),
    length = end - start,
    hot = w.hot;
  const floor = { g, x, start, end, y, width, travel, kind, base: x };
  w.floors.push(floor);
  if (w.id >= 4) {
    g.userData.range = (start + end) / 2;
    landing(floor, w);
    if (kind === 'finish') mosaic(g, 0, 0.03, 0, 1.661);
    return floor;
  }
  const half = width / 2,
    L = length / 2;
  if (kind === 'turn' || kind === 'orbit') wheel(w, floor);
  else if (w.night) quay(w, floor);
  else if (kind === 'bridge' || kind === 'raft') {
    const n = Math.ceil(length / 0.61),
      step = length / n;
    for (let i = 0; i < n; i++) {
      const z = step * (i + 0.5) - L;
      box(
        g,
        pick([0xc16b34, 0xd78d43, 0xc37840]),
        0,
        -0.116,
        z,
        width + rand(-0.13, 0.14),
        0.226,
        step - 0.029,
        0.04,
      );
      for (const d of [-1, 1]) {
        cyl(g, slate, d * (half - 0.34), 0, z, 0.055, 0.055, 0.019, 7);
        box(g, 0x9b4726, d * rand(0.52, 1.11), 0, z + rand(-0.19, 0.19), rand(0.29, 0.83), 0.012, 0.025);
      }
    }
    for (const d of [-1, 1]) {
      const a = d * (half - 0.24);
      stick(g, bark, [a, -0.33, L], [a, -0.33, -L], 0.195);
      if (kind === 'raft') {
        for (let i = 0; i < 5; i++) stick(g, trunk, [i - 2, -0.33, L], [i - 2, -0.33, -L], 0.179);
      } else {
        const n = Math.ceil(length / 2.5),
          step = (length - 0.3) / n;
        for (let j = 0; j <= n; j++) {
          const z = j * step - L + 0.15;
          cyl(g, trunk, d * half, 0.173, z, 0.103, 0.155, 1.25, 8);
          for (let k = 0; k < 3; k++) cyl(g, 0xffcb76, d * half, 0.544 + k * 0.069, z, 0.132, 0.132, 0.061, 9);
          if (j < n)
            for (const h of [0.31, 0.64])
              for (const offset of [0, step])
                stick(g, 0xf2bc69, [d * half, h, z + offset], [d * half, h - 0.146, z + step / 2], 0.043);
        }
      }
    }
  } else if (kind === 'ruin' || kind === 'crack') ruin(w, floor);
  else if (hot) {
    box(g, coal, 0, travel ? -0.46 : -1.754, 0, width, travel ? 0.84 : 3.47, length, 0.11);
    const n = Math.ceil(length / 1.49),
      m = Math.ceil(width / 1.91),
      l = length / n,
      b = width / m;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const a = -half + (j + 0.5) * b,
          z = -L + (i + 0.5) * l;
        box(g, (i + j) % 2 ? 0x78667c : 0x8c7483, a, -0.077, z, b - 0.033, 0.154, l - 0.032, 0.045);
        for (const d of [-1, 1]) {
          cyl(g, 0x3f3345, a + d * (b * 0.5 - 0.164), 0.005, z + d * (l * 0.5 - 0.166), 0.055, 0.055, 0.014, 7);
        }
      }
    for (const d of [-1, 1]) {
      box(g, rust, d * (half - 0.16), -0.031, 0, 0.314, 0.144, length);
      box(g, gold, d * (half - 0.16), 0.048, 0, 0.078, 0.013, length);
      box(g, bronze, 0, -0.259, d * L, width, 0.21, 0.066);
      box(g, coal, 0, 0.012, d * (L - 0.19), width, 0.024, 0.342);
      for (let j = -half + 0.303; j < half - 0.134; j += 0.55)
        box(g, gold, j, 0.027, d * (L - 0.19), 0.253, 0.015, 0.332).rotation.y = 0.34;
      if (!travel)
        for (let z = -L + 0.68; z < L - 0.38; z += 2.751) {
          box(g, rust, d * half, -1.56, z, 0.128, 3.11, 0.422);
          box(g, flame, d * (half + 0.07), -1.11, z, 0.067, 1.339, 0.106);
        }
    }
  } else {
    box(g, 0x774342, 0, -1.83, 0, width - 0.11, 3.15, length - 0.14, 0.13);
    const n = Math.ceil(length / 1.5),
      m = Math.ceil(width / 1.76),
      l = length / n,
      b = width / m;
    for (let i = 0; i < n; i++) {
      const z = -L + (i + 0.5) * l;
      for (let j = 0; j < m; j++) {
        const a = -half + (j + 0.5) * b;
        box(g, pick([0xf2bb73, 0xde9650, 0xeab16b]), a, -0.205, z, b - 0.011, 0.41, l - 0.013, 0.054);
        if (j === 0 || j === m - 1)
          for (let k = 0; k < 4; k++)
            rock(
              g,
              pick([0xb67336, 0xf6c868, 0x7bbc35]),
              a + rand(-0.45, 0.45),
              0.013,
              z + rand(-0.57, 0.57),
              0.063,
              0.017,
              0.103,
            ).rotation.y = rand(0, 6);
      }
      for (const d of [-1, 1]) {
        box(g, 0x86b725, d * half, -0.071, z, 0.361, 0.244, l, 0.065);
        box(g, 0x528334, d * half, -0.27, z, 0.284, 0.34, l, 0.082);
        if (i % 2 === 0) bush(g, d * (half + 0.169), -0.146, z, rand(0.46, 0.79), true);
        box(g, 0xaa6642, d * half, -0.91, z, 0.204, 0.925, l - 0.06, 0.061);
      }
    }
    for (const d of [-1, 1]) {
      box(g, 0x864432, 0, -0.48, d * L, width, 0.175, 0.094);
      for (let a = -half + 0.3; a < half; a += 0.606)
        box(g, gold, a, -0.47, d * (L + 0.058), 0.114, 0.114, 0.036).rotation.z = PI / 4;
    }
  }
  if (kind === 'belt' || kind === 'lift' || kind === 'catwalk' || kind === 'blast') machinery(w, floor);
  if (kind === 'finish') {
    mosaic(g, 0, 0.018, -0.53, 1.68);
    for (const d of [-1, 1]) {
      if (!hot) idol(g, d * (half - 0.581), 0, -L + 0.68, 1.32);
      else {
        pipe(g, d * (half - 0.69), 0, -L + 0.66, 0.56, 4.27);
        cog(g, d * (half - 0.67), 1.96, -L + 1.23, 0.96, gold);
      }
      lamp(g, d * (half - 0.41), 0, 0.74);
    }
  } else if (kind === 'stone' && length >= 6) {
    for (const d of [-1, 1]) {
      if (!hot && length > 7) idol(g, d * (half + 0.396), -0.21, -L + 1.41, 0.84);
      lamp(g, d * (half - 0.166), 0.054, L - 0.844);
    }
  }
  g.userData.range = (start + end) / 2;
  bake(g);
  if (hot || w.night) bake(g, false, false, true);
  return floor;
}

export function marker(w, d, y, x = 0) {
  const g = group(w.root, x, y, -d);
  for (const s of [-1, 1]) {
    cyl(g, bronze, 2.833 * s, 1.629, 0, 0.07, 0.092, 3.31);
    cyl(g, coal, 2.833 * s, 0.191, 0, 0.141, 0.231, 0.382);
    ball(g, gold, 2.833 * s, 3.31, 0, 0.148);
    const flag = group(g, 2.833 * s, 2.63, 0);
    box(flag, teal, -s * 0.44, 0, 0, 0.88, 0.619, 0.055);
    star(flag, lemon, -s * 0.44, 0, 0.051, 0.23);
    bake(flag);
    w.anim.push((t) => (flag.rotation.y = 0.183 * sin(5 * t)));
  }
  mosaic(g, 0, 0.014, 0, 1.09);
  const gems = [];
  for (const s of [-1, 1]) {
    const gem = glow(g, 0xffde41, 2.833 * s, 3.31, 0, 1.22, 0.96);
    gem.visible = false;
    gems.push(gem);
  }
  g.userData.range = d;
  w.flags.push({
    d,
    y,
    g,
    x,
    activate() {
      for (const gem of gems) gem.visible = true;
    },
  });
  bake(g);
}

// Landmarks give each stretch of the course its own silhouette.
export function festoon(g, x1, z1, x2, z2, y, hot) {
  const n = 14,
    point = (i) => [x1 + ((x2 - x1) * i) / n, y - sin((PI * i) / n) * 1.194, z1 + ((z2 - z1) * i) / n];
  for (let i = 0; i < n; i++) {
    stick(g, hot ? coal : bark, point(i), point(i + 1), 0.039);
    if (!i) continue;
    const [x, h, z] = point(i);
    if (hot) {
      if (i % 2) continue;
      cyl(g, slate, x, h - 0.14, z, 0.028, 0.028, 0.28);
      cyl(g, bronze, x, h - 0.274, z, 0.074, 0.244, 0.176);
      ball(g, light, x, h - 0.417, z, 0.152, 0.196, 0.152, 8);
      glow(g, 0xff7c25, x, h - 0.45, z, 1.381, 0.61);
    } else {
      const flag = cyl(g, [gold, red, 0x039c97, 0xff7034][i % 4], x, h - 0.306, z, 0.331, 0.001, 0.63, 4);
      flag.rotation.y = 0.78;
      flag.scale.z = 0.164;
      flag.rotation.z = -0.233 * cos((PI * i) / n);
      flag.rotation.x = 0.175 * sin(i);
    }
  }
}
function overhead(w, d, hot) {
  const g = group(w.root, 0, 0, -d);
  if (hot && !w.night) {
    box(g, coal, 0, 7.06, 0, 12.715, 0.414, 0.741);
    for (let i = -9; i < 10; i++) box(g, gold, i * 0.658, 7.06, 0.377, 0.294, 0.393, 0.05).rotation.z = -0.33;
  }
  festoon(g, -5.47, 0, 5.47, 0, hot ? 6.836 : 6.396, hot);
  bake(g, false);
  // Lift the line out of frame before the follow camera crosses it.
  w.anim.push(() => {
    const distance = w.camera.position.z + d;
    g.visible = distance > 0 && distance < 39;
    g.position.y = max(0, 10 - distance) * 0.696;
  });
}
function landmarks(w) {
  const g = group(w.root);
  if (!w.hot) {
    for (const d of [16, 44, 65, 103]) {
      for (const s of [-1, 1]) {
        const x = s * 5.36;
        cyl(g, trunk, x, 1.97, -d, 0.126, 0.184, 9.12);
        for (let i = 0; i < 5; i++) cyl(g, gold, x, 6.417 - i * 0.104, -d, 0.157, 0.157, 0.059);
        ball(g, red, x, 6.613, -d, 0.195, 0.327, 0.195);
        bush(g, x, -0.083, -d, 1.572);
        rock(g, 0x537948, x, -1.544, -d, 1.421, 1.629, 1.79);
      }
      overhead(w, d, false);
    }
    for (let i = 0; i < 5; i++) {
      const width = 15 - i * 1.77;
      box(g, i % 2 ? 0xa64c2e : 0xcb7733, 0, i * 1.54 - 1.46, -252, width, 1.61, width, 0.188);
      box(g, 0xffbd51, 0, i * 1.54 - 0.68, -252, width + 0.33, 0.164, width + 0.33, 0.063);
      box(g, 0x6ba634, 0, i * 1.54 - 0.576, -252, width + 0.19, 0.088, width + 0.19);
    }
    for (let i = 0; i < 17; i++) box(g, 0xe2924b, 0, i * 0.338 - 0.14, -243.93 - i * 0.367, 2.812, 0.39, 0.389);
    idol(g, 0, 5.46, -252, 1.752);
    for (const s of [-1, 1]) {
      palm(g, 6.48 * s, 0, -71, 1.354, -0.367 * s);
      palm(g, 6.41 * s, 0, -48, 1.326, -0.511 * s);
      falls(w, 5.41 * s, -32.39, 7.66, 1.86);
      rock(g, 0x496655, s * 5.493, 0.541, -33.818, 1.697, 5.25, 1.682);
      bush(g, 5.374 * s, 5.32, -33.073, 1.36, true);
    }
  } else {
    for (const d of [14, 33, 54, 137, 171]) {
      for (const s of [-1, 1]) {
        const x = s * 5.47;
        for (const a of [-0.526, 0.526]) box(g, ironPaint, x + a, 2.22, -d, 0.246, 9.844, 0.373);
        for (let i = 0; i < 7; i++) {
          const y = i * 1.36 - 2;
          stick(g, bronze, [x - 0.56, y, -d], [x + 0.56, y + 1.36, -d], 0.113);
          stick(g, rust, [x + 0.56, y, -d], [x - 0.56, y + 1.36, -d], 0.113);
          box(g, slate, x, y, -d, 1.494, 0.19, 0.477);
          for (const a of [-0.513, 0.513]) disc(g, gold, x + a, y, -d + 0.249, 0.079, 0.068, 7);
        }
        cyl(g, flame, x, 7.23, -d, 0.204, 0.233, 0.661);
        glow(g, 0xff9641, x, 7.5, -d, 1.93);
      }
      overhead(w, d, true);
    }
    for (let i = 0; i < 10; i++) {
      const x = (i % 2 ? 1 : -1) * 4.651,
        z = -8 - i * 6.37,
        h = 1.36 + (i % 3);
      pipe(g, x, -2.88, z, 0.472, h + 2.86, 0x456279);
      const plume = group(w.root, x, h, z);
      plume.userData.range = -z;
      for (let j = 0; j < 4; j++) {
        const puff = ball(plume, j % 2 ? 0xc28275 : 0xba6b5b, 0, 0, 0, 1, 1, 1, 7);
        puff.castShadow = false;
        w.anim.push((t) => {
          const u = (t * 0.522 + j / 4 + i * 0.58) % 1;
          puff.position.set(sin(u * 6 + i) * 0.243, u * 2.88, 0.153 * cos(u * 5));
          puff.scale.setScalar(0.021 + 0.39 * sin(u * PI));
        });
      }
    }
    box(g, slate, 0, 1.463, -251, 9.88, 12.671, 6.15, 0.186);
    for (const d of [-1, 1]) pipe(g, d * 4.29, -3.14, -248.1, 0.818, 13.89);
    const clock = bake(cog(w.root, 0, 5.382, -247.56, 3.204, gold));
    clock.userData.range = 247;
    w.anim.push((t) => (clock.rotation.z = t * 0.214));
    disc(g, coal, 0, 5.382, -247.079, 2.18, 0.361);
    disc(g, flame, 0, 5.382, -246.875, 1.984, 0.105);
    star(g, light, 0, 5.382, -246.74, 1.393);
  }
  bake(g, false);
  bake(g, false, false, true);
}
const ironPaint = 0x5c4d64;

const indigo = 0x433879,
  silver = 0xd6d2fb,
  midnight = 0x201c49,
  azure = 0x4091b6,
  amethyst = 0xa865f6;
const neon = lit(0x94f8ff),
  orchid = lit(0xff93e8),
  hazard = lit(0xff4626);
const sides = [-1, 1];
export function crystal(g, x, y, z, size, c = amethyst) {
  const p = group(g, x, y, z);
  p.scale.setScalar(size);
  cyl(p, c, 0, 0.47, 0, 0.219, 0.121, 0.94, 5);
  cyl(p, silver, 0, 1.08, 0, 0, 0.219, 0.284, 5);
  stick(p, neon, [0, 0.081, 0.123], [0, 0.91, 0.219], 0.018, 0.033, 5);
  return p;
}
function wheel(w, f) {
  const { g, kind, width } = f,
    r = (f.radius = Math.min(width, f.end - f.start) / 2);
  const lunar = kind === 'orbit';
  cyl(g, lunar ? midnight : 0x73534d, 0, -0.353, 0, r, r - 0.154, 0.687, 32);
  cyl(g, lunar ? indigo : 0xe49951, 0, -0.032, 0, r - 0.066, r, 0.114, 32);
  hoop(g, gold, 0, -0.201, 0, r, 0.067);
  hoop(g, lunar ? neon : gold, 0, 0.024, 0, r - 0.155, 0.04, 36);
  hoop(g, lunar ? silver : lemon, 0, 0.026, 0, r * 0.58, 0.033, 28);
  star(g, lunar ? 0x9ca6ff : gold, 0, 0.034, 0, r * 0.52, 0.55, 10).rotation.x = -PI / 2;
  for (let i = 0; i < 16; i++) {
    const a = (PI * i) / 8;
    box(g, i % 2 ? gold : cream, 0.758 * r * sin(a), 0.024, 0.758 * r * cos(a), 0.146, 0.014, 0.254).rotation.y =
      a + 0.66;
    if (i % 4 === 0) ball(g, lunar ? orchid : lemon, r * sin(a), -0.154, r * cos(a), 0.128);
  }
  f.omega = (f.start % 4 < 2 ? 1 : -1) * (lunar ? 0.625 : 0.52);
  if (lunar) {
    const orbit = group(g);
    orbit.rotation.z = 0.199;
    hoop(orbit, silver, 0, -0.931, 0, r * 1.161, 0.058);
    hoop(orbit, neon, 0, -0.931, 0, r * 1.239, 0.021);
    for (const s of sides) ball(orbit, s > 0 ? gold : amethyst, s * r * 1.16, -0.931, 0, 0.226);
  } else {
    cyl(g, 0x635759, 0, -1.92, 0, 0.713, 1.09, 2.77, 9);
    for (let i = 0; i < 8; i++)
      box(g, trunk, r * sin((i * PI) / 4), -0.492, r * cos((i * PI) / 4), 0.37, 0.3, 0.3).rotation.y = (i * PI) / 4;
  }
  bake(g, false, false, true);
}

function ruin(w, f) {
  const { g, width: b, kind } = f,
    L = f.end - f.start,
    n = Math.ceil(L / 1.53);
  box(g, 0x3e3544, 0, -0.61, 0, b - 0.035, 0.971, L - 0.036);
  for (let i = 0; i < n; i++) {
    const z = ((i + 0.5) * L) / n - L * 0.5;
    for (let j = -1; j < 2; j++)
      box(
        g,
        pick([0xc48150, 0xc89066, 0xe6a66f]),
        (j * b) / 3,
        -0.137,
        z,
        b / 3 - 0.016,
        0.274,
        L / n - 0.028,
        0.059,
      );
    for (const s of sides) {
      box(g, teal, s * (b / 2 - 0.224), 0.014, z, 0.354, 0.034, L / n - 0.018);
      box(g, gold, s * (b / 2 - 0.224), 0.037, z, 0.186, 0.018, 0.186).rotation.y = PI / 4;
    }
    if (kind === 'crack') {
      for (let j = -1; j < 2; j++)
        box(g, 0x62393a, j * 0.691, 0.018, z, 0.852, 0.023, 0.06).rotation.y = j === 0 ? 0.518 : -0.603;
    }
  }
  for (const s of sides) {
    box(g, gold, s * (b / 2 - 0.059), 0.011, 0, 0.091, 0.042, L);
    box(g, gold, 0, -0.294, s * L * 0.5, b, 0.108, 0.037);
  }
}

function machinery(w, f) {
  const { g, width, kind } = f,
    l = f.end - f.start,
    r = width * 0.5;
  if (kind === 'belt') {
    f.belt = f.start === 107 ? -1.56 : 1.75;
    box(g, coal, 0, 0.009, 0, width - 0.69, 0.048, l - 0.52);
    for (let z = -l / 2 + 0.63; z < l / 2 - 0.32; z += 0.52)
      box(g, 0x574766, 0, 0.033, z, width - 0.75, 0.023, 0.126);
    for (let j = 0; j < 4; j++) {
      const arrow = group(g);
      for (const s of sides) box(arrow, lemon, s * 0.378, 0.068, 0, 0.91, 0.035, 0.137).rotation.y = -s * 0.473;
      bake(arrow, false);
      arrow.rotation.y = f.belt < 0 ? PI : 0;
      w.anim.push(() => {
        if (g.visible) arrow.position.z = (l - 1) * (0.5 - ((j / 4 + (w.time * f.belt) / (l - 1) + 100) % 1));
      });
    }
  } else if (kind === 'lift') {
    for (const s of sides) {
      box(g, neon, r * s, -0.21, 0, 0.102, 0.127, l);
      for (let z = -l * 0.32; z < l * 0.43; z += 1.38) {
        cyl(g, ink, s * r, -0.63, z, 0.359, 0.244, 0.61);
        cyl(g, neon, s * r, -0.98, z, 0.232, 0.053, 0.262);
        glow(g, 0x34cdff, s * r, -1.05, z, 1.24, 0.602);
      }
    }
  } else if (kind === 'catwalk') {
    for (const s of sides)
      for (let i = -l * 0.5 + 0.71; i < l * 0.5; i += 1.926) {
        box(g, coal, r * s, 0.282, i, 0.074, 0.631, 0.083);
        box(g, gold, r * s, 0.616, i, 0.096, 0.112, 1.969);
      }
  } else for (const s of sides) box(g, hazard, r * s, -0.121, 0, 0.143, 0.26, l);
}
function quay(w, f) {
  const { g, kind, width } = f,
    l = f.end - f.start,
    r = width / 2;
  if (kind === 'boat' || kind === 'dock') {
    const n = Math.ceil(l / 0.76);
    for (let i = 0; i < n; i++) {
      const z = l * ((i + 0.5) / n - 0.5);
      box(g, pick([0x99533f, 0xae6a4e, 0xc37d54, 0xc18770]), 0, -0.113, z, width, 0.22, l / n - 0.024, 0.041);
      for (const s of sides) {
        cyl(g, gold, s * (r - 0.249), -0.002, z, 0.046, 0.054, 0.021, 7);
        box(g, 0x794541, s * 0.885, 0.001, z + rand(-0.21, 0.21), rand(0.29, 0.83), 0.011, 0.023);
      }
    }
    for (const s of sides) {
      box(g, midnight, s * (r - 0.164), -0.249, 0, 0.27, 0.39, l);
      if (kind === 'boat') {
        box(g, azure, s * r, 0.031, 0, 0.178, 0.276, l, 0.059);
        box(g, gold, s * r, 0.16, 0, 0.167, 0.051, l);
        box(g, indigo, 0, -0.489, 0, width, 0.59, l, 0.189);
        box(g, 0x67344a, 0, -0.749, 0, width * 0.83, 0.438, l - 0.195, 0.166);
        for (let z = -l / 2 + 0.8; z < l / 2; z += 1.1)
          disc(g, gold, s * (r + 0.026), -0.439, z, 0.154, 0.064).rotation.y = PI / 2;
      } else {
        for (let z = -l / 2 + 0.524; z < l / 2; z += 2.53) {
          cyl(g, bark, s * r, -1.114, z, 0.162, 0.183, 3.346, 8);
          for (let k = 0; k < 3; k++) cyl(g, 0xd18c52, s * r, 0.291 + 0.057 * k, z, 0.181, 0.181, 0.046, 8);
        }
        lamp(g, r * s, 0, l * 0.28);
      }
    }
  } else {
    box(g, midnight, 0, -0.531, 0, width, 1.01, l, 0.097);
    const n = Math.ceil(l / 1.522);
    for (let i = 0; i < n; i++)
      for (let j = -1; j < 2; j++)
        box(
          g,
          (j + i) % 2 ? 0x8772be : 0x7262a8,
          (j * width) / 3,
          -0.148,
          l * ((i + 0.5) / n - 0.5),
          width / 3 - 0.029,
          0.297,
          l / n - 0.021,
          0.046,
        );
    for (const s of sides) {
      box(g, gold, r * s, 0.006, 0, 0.133, 0.036, l);
      box(g, kind === 'phase' ? orchid : neon, 0, -0.176, (s * l) / 2, width, 0.107, 0.079);
      if (kind !== 'phase') crystal(g, s * (r - 0.151), 0, -l * 0.334, 1.083);
    }
    if (kind === 'phase') {
      const preview = group(w.root, f.x, f.y, -(f.start + f.end) / 2);
      preview.userData.range = f.start;
      for (const s of sides) {
        for (let j = 0; j < 11; j++) box(preview, neon, s * r, 0.032, l * (j / 10 - 0.5), 0.112, 0.083, 0.382);
        for (let j = 0; j < 7; j++)
          box(preview, neon, width * (j / 6 - 0.5), 0.032, (s * l) / 2, 0.401, 0.083, 0.113);
      }
      bake(preview, false, false, true);
      f.ghost = group(preview, 0, 0.248, 0);
      ring(f.ghost, neon, 0, 0, 0, 0.61, 0.037, 16);
      star(f.ghost, orchid, 0, 0, 0, 0.419, 0.44, 4);
      bake(f.ghost, false, false, true);
      f.ticks = [];
      for (let i = 0; i < 5; i++)
        f.ticks.push(box(preview, light, i * 0.534 - 1.068, 0.074, l / 2 - 0.42, 0.448, 0.068, 0.24));
      star(g, silver, 0, 0.021, 0, 0.696, 0.432, 4).rotation.x = -PI / 2;
    }
  }
}

function hall(w, d) {
  const h = w.hot,
    g = group(w.root, 0, 0, -d);
  g.userData.range = d;
  const tint = h ? 0x43364c : 0x544152;
  box(g, midnight, 0, 10.44, 0, 16, 0.47, 8.06);
  for (const s of sides) {
    box(g, tint, 7.598 * s, 3.911, 0, 0.85, 13.21, 8.02);
    for (let j = 0; j < 6; j++) {
      const y = j * 1.89 - 1.11;
      for (const offset of [-2, 2])
        box(g, j % 2 ? tint : h ? 0x61364a : 0x684d50, 7.196 * s, y, offset, 0.28, 1.832, 3.926, 0.065);
    }
    if (h) {
      for (const z of [-2.32, 2.32]) {
        pipe(g, s * 6.79, -2.58, z, 0.34, 12.803);
        box(g, flame, s * 6.51, 2.32, z, 0.119, 3.342, 0.116);
      }
      const gear = bake(cog(w.root, 6.369 * s, 3.438, -d, 1.83, d % 16 === 1 ? gold : bronze));
      gear.rotation.order = 'YXZ';
      gear.rotation.y = -s * 1.172;
      gear.userData.range = d;
      gear.userData.far = 23;
      w.anim.push((t) => {
        if (gear.visible) gear.rotation.z = t * s * 0.845;
      });
      for (let j = 0; j < 6; j++) box(g, j % 2 ? rust : coal, s * 6.761, 5.646 + j * 0.402, 0, 0.8, 0.309, 7.91);
      if (d > 181) {
        const core = group(w.root, 5.45 * s, 0.81, -d);
        core.userData.range = d;
        cyl(core, coal, 0, 0, 0, 0.61, 0.741, 3);
        for (let i = 0; i < 5; i++) cyl(core, hazard, 0, i * 0.541 - 1, 0, 0.76, 0.76, 0.193);
        w.cores.push({ g: core, d, s });
      }
    } else {
      const a = s * 6.239;
      for (let i = 0; i < 7; i++) {
        box(g, i % 2 ? 0x735140 : 0x88503d, a, i * 1.68 - 1.37, 0, 1.353, 1.628, 1.649, 0.051);
        box(g, bronze, a, i * 1.68 - 0.563, 0, 1.508, 0.138, 1.781);
      }
      idol(g, a, 1.521, 0.91, 1.31);
      const brazier = group(w.root, s * 5.418, 1.777, -d + 1.52);
      brazier.userData.range = d;
      brazier.userData.far = 27;
      cyl(g, bronze, s * 5.418, 1.511, 1.52, 0.46, 0.134, 0.627);
      for (let j = -1; j <= 1; j++)
        cyl(brazier, j ? flame : light, j * 0.18, j ? 0.33 : 0.473, 0, 0, 0.181, j ? 0.72 : 1.147, 7);
      glow(brazier, 0xff621c, 0, 0.46, 0, 3.536, 0.724);
      w.anim.push((t) => (brazier.scale.y = 0.916 + 0.166 * sin(t * 12 + d)));
      for (let i = 0; i < 6; i++)
        box(g, gold, 6.869 * s, 1.46 + i * 0.671, 2.672, 0.131, 0.292, 0.286).rotation.x = PI / 4;
      if (s === 1) {
        const beam = lit(0xffeca7);
        beam.transparent = true;
        beam.opacity = 0.098;
        beam.depthWrite = false;
        beam.blending = T.AdditiveBlending;
        const shaft = cyl(g, beam, 1.923, 5, -2.22, 0.291, 1.18, 12, 8);
        shaft.rotation.z = -0.49;
        shaft.castShadow = false;
      }
    }
  }
  bake(g, false);
  if (h) bake(g, false, false, true);
}

export function observatory(g, x, y, z, size) {
  const p = group(g, x, y, z);
  p.scale.setScalar(size);
  cyl(p, midnight, 0, -1.69, 0, 2.38, 2.86, 6.851, 14);
  for (let i = 0; i < 14; i++) {
    const a = group(p);
    a.rotation.y = (tau * i) / 14;
    box(a, indigo, 0, 0.331, 2.351, 0.762, 2.4, 0.215);
    box(a, light, 0, 0.322, 2.476, 0.318, 1.44, 0.05);
  }
  for (const h of [-0.85, 1.48, 1.82]) cyl(p, gold, 0, h, 0, 2.73, 2.73, 0.12, 16);
  ball(p, azure, 0, 1.718, 0, 2.584, 2.423, 2.584, 20);
  for (let i = 0; i < 6; i++) ring(p, gold, 0, 1.719, 0, 2.551, 0.048, 24, PI).rotation.y = (i * PI) / 6;
  cyl(p, gold, 0, 4.432, 0, 0.091, 0.368, 1.67, 8);
  star(p, light, 0, 5.613, 0, 0.58, 0.39, 8);
  stick(p, midnight, [0.723, 2.813, 1.11], [2.442, 4.31, 2.631], 0.448, 0.565);
  stick(p, gold, [2.32, 4.213, 2.524], [2.58, 4.43, 2.768], 0.664);
  stick(p, neon, [2.55, 4.429, 2.756], [2.618, 4.467, 2.808], 0.433);
}
export function harbor(w, d) {
  const g = group(w.root, 0, 0, -d);
  g.userData.range = d;
  const port = d < 60 || (d > 118 && d < 155);
  for (const s of sides) {
    const x = s * rand(8.43, 10.66);
    if (port) {
      const h = rand(2.55, 5.62);
      box(g, midnight, x, -1.72, 0, 5.647, 3, 7.88);
      const house = group(g, x, -0.226, 0);
      house.rotation.y = -s * 0.829;
      box(house, pick([0x4d557b, 0x885579, 0x413b7c, 0x176878]), 0, h * 0.5, 0, 3.98, h, 3.88, 0.117);
      for (const b of sides) {
        box(house, 0x653680, b * 1.14, h + 0.68, 0, 2.876, 0.362, 4.585).rotation.z = -b * 0.623;
        for (let i = 0; i < 4; i++)
          box(house, 0x97466b, b * (0.16 + 0.665 * i), h + 1.619 - 0.471 * i, 0, 0.154, 0.139, 4.58);
        for (let j = 0; j < 2; j++) {
          const a = group(house);
          a.rotation.y = -j * s * PI * 0.5;
          box(a, bark, b * 0.993, h - 1.026, 1.966, 1.146, 1.306, 0.154);
          box(a, light, b * 0.993, h - 1.026, 2.057, 0.836, 0.986, 0.082);
          box(a, bark, b * 0.993, h - 1.016, 2.125, 0.073, 1.194, 0.036);
          box(a, bark, b * 0.993, h - 1.016, 2.125, 1.114, 0.114, 0.036);
        }
      }
      lamp(g, s * 5.93, 0.178, 2.733);
      const mast = group(g, s * 5.785, 0, -1.53);
      cyl(mast, bronze, 0, 1.723, 0, 0.055, 0.134, 4.864, 8);
      const banner = group(w.root, s * 5.785, 3.618, -d - 1.53);
      banner.userData.range = d;
      box(banner, d % 3 ? teal : red, -s * 0.574, 0, 0, 1.15, 0.713, 0.067);
      star(banner, gold, -s * 0.543, 0, 0.052, 0.247);
      bake(banner, false);
      w.anim.push((t) => (banner.rotation.y = s * (0.31 + 0.47 * sin(3.277 * t + d))));
    } else {
      const h = d > 188 ? (d - 186) * 0.074 : 0;
      rock(g, midnight, x, -2, 0, 3.69, 3 + h, 3.39, 1);
      rock(g, indigo, x, h - 0.14, 0, 2.79, 1.37, 3.21);
      if (d < 192 && s < 0 && d % 24 === 17) observatory(g, x, 1.4, 0, 0.848);
      for (let j = 0; j < 5; j++) {
        const a = x - s * rand(0.12, 1.917),
          z = rand(-1.72, 1.72);
        crystal(g, a, 0.516 + h, z, rand(1.05, 3.28), j % 2 ? azure : amethyst).rotation.z = rand(-0.54, 0.54);
        if (j % 2) glow(g, 0x4e91ff, a, h + 2, z, 2.92, 0.76);
      }
      if (d < 192) idol(g, s * 6.442, -0.47, 2, 0.81);
    }
    for (let i = 0; i < 4; i++) {
      const a = s * rand(5.9, 7.52),
        z = rand(-3.85, 3.91);
      rock(g, indigo, a, -2.36, z, 1.13, 0.661, 0.877);
      for (let j = 0; j < 4; j++) leaf(group(g, a, -1.97, z), j % 2 ? 0x33eac8 : amethyst, j * 1.64, 0.922, -0.73);
      ball(g, i % 2 ? orchid : neon, a, -1.46, z, 0.091, 0.137, 0.097, 7);
    }
  }
  bake(g, false);
  bake(g, false, false, true);
}

export function skiff(w, d, side) {
  const g = group(w.root, 4.883 * side, -2.16, -d);
  g.userData.range = d;
  for (let i = 0; i < 4; i++) {
    const r = 1.29 + 0.144 * i;
    cyl(g, [bark, bronze, teal, gold][i], 0, -0.116 + i * 0.224, 0, r, r - 0.16, 0.24, 10).scale.z = 0.456;
  }
  cyl(g, bark, -0.417, 2.074, 0, 0.048, 0.077, 3.55, 9);
  box(g, bark, 0.105, 1.32, 0, 2.69, 0.062, 0.059);
  for (let j = 0; j < 11; j++) {
    const f = j / 11;
    box(
      g,
      j === 2 || j === 3 ? 0xff6466 : cream,
      -0.39 + 0.922 * (1 - f),
      1.482 + f * 2.206,
      0.074 + 0.284 * sin(PI * f),
      1.81 * (1 - f),
      0.219,
      0.071,
      0.029,
    );
  }
  box(g, red, -0.119, 3.747, 0.03, 0.75, 0.354, 0.078);
  star(g, light, -0.073, 3.746, 0.078, 0.136);
  bake(g, false);
  bake(g, false, false, true);
  g.rotation.y = side * 0.87;
  w.anim.push((t) => {
    if (!g.visible) return;
    g.position.y = -2.16 + 0.144 * sin(1.63 * t + d);
    g.rotation.x = 0.112 * cos(t * 1.811 + d);
    g.rotation.z = 0.084 * sin(t + d);
  });
}

function caldera(w, x, d) {
  const g = group(w.root, x, -2.36, -d);
  g.userData.range = d;
  cyl(g, 0x462640, 0, 3.187, 0, 1.826, 4.24, 6.52, 10);
  cyl(g, hazard, 0, 6.346, 0, 1.928, 1.976, 0.39, 10);
  cyl(g, flame, 0, 6.56, 0, 1.62, 1.761, 0.418, 10);
  hoop(g, light, 0, 6.738, 0, 1.613, 0.071);
  glow(g, 0xff661e, 0, 6.89, 0, 7.383, 0.72);
  for (let j = 0; j < 7; j++) {
    const a = group(g);
    a.rotation.y = (tau * j) / 7;
    stick(a, hazard, [0, 6.48, 1.81], [0, 2.52, 3.411], 0.293, 0.162);
    stick(a, flame, [0, 6.48, 1.984], [0, 2.52, 3.511], 0.144, 0.101);
    stick(a, hazard, [0, 2.58, 3.374], [0.794, -0.13, 4.16], 0.189, 0.341);
    rock(a, 0x542a51, 0.66, 6.56, 1.56, 0.63, 0.362, 0.436);
  }
  bake(g, false);
  bake(g, false, false, true);
  for (let j = 0; j < 7; j++) {
    const ember = rock(g, j % 2 ? light : hazard, 0, 0, 0, 0.159);
    ember.castShadow = false;
    w.anim.push((t) => {
      if (!g.visible) return;
      const u = (t * 0.847 + j * 0.288) % 1;
      ember.position.set(sin(4 * j) * 2.1 * u, 6.578 + (9 + j) * u * (1 - u), cos(4 * j) * 2.1 * u);
      ember.rotation.z = t * 4 + j;
    });
  }
}
function specials(w) {
  if (w.night) {
    for (const [d, side] of [
      [17, -1],
      [42, 1],
      [57, -1],
      [123, 1],
      [148, -1],
    ])
      skiff(w, d, side);
    const g = group(w.root, 0, 0, -252);
    g.userData.range = 252;
    observatory(g, 0, 6.95, 0, 1.85);
    for (const s of sides) observatory(g, s * 5.23, 5.25, 1.74, 0.839);
    bake(g, false);
    bake(g, false, false, true);
    for (const d of [14, 47, 114, 142]) overhead(w, d, true);
    // Star charts in the open water lead up to the summit.
    for (const d of [71, 103, 159, 193, 213, 232]) {
      const groupSky = group(w.root, 0, 0, -d);
      groupSky.userData.range = d;
      for (const s of sides) {
        const y = d < 192 ? 4.71 : 5.29 + (d - 192) * 0.106;
        let last;
        for (let i = 0; i < 7; i++) {
          const a = [s * (4.6 + 0.7 * i), y + 1.15 * sin(i * 1.58 + d), -i * 0.63];
          if (last) stick(groupSky, neon, last, a, 0.014);
          star(groupSky, i % 2 ? light : neon, ...a, 0.158, 0.325, 4);
          last = a;
        }
      }
      bake(groupSky, false, false, true);
    }
  } else if (!w.hot) {
    for (const d of [7, 21, 54, 76, 96, 109, 234]) {
      const flock = group(w.root, 0, 0, -d);
      flock.userData.range = d;
      flock.userData.near = 1.36;
      flock.userData.far = 21;
      for (let i = 0; i < 4; i++) {
        const parrot = i === 0,
          b = group(flock),
          wings = [],
          s = i % 2 ? 1 : -1;
        if (parrot) {
          ball(b, red, 0, 0, 0, 0.156, 0.198, 0.367);
          ball(b, lemon, 0, 0.162, 0.232, 0.169);
          ball(b, ink, 0, 0.128, 0.39, 0.088, 0.12, 0.08);
          stick(b, teal, [0, 0, -0.151], [0, -0.16, -0.671], 0.107, 0.023);
          for (const j of sides) ball(b, ink, j * 0.094, 0.198, 0.353, 0.026);
          bake(b, false);
        }
        for (const j of sides) {
          const wing = group(b);
          ball(wing, parrot ? 0x0385bd : i % 2 ? 0xffab16 : 0x11ffdf, j * 0.264, 0, 0, 0.318, 0.04, 0.176, 8);
          if (parrot) ball(wing, gold, j * 0.21, 0.025, 0.089, 0.258, 0.047, 0.09, 8);
          wings.push(bake(wing, false));
        }
        if (!parrot) b.scale.setScalar(0.374);
        w.anim.push((t) => {
          if (!flock.visible) return;
          b.position.set(
            s * (parrot ? 3.7 * sin(t * 0.97 + d) : 3.16 + 0.647 * sin(t * 2 + i)),
            parrot ? 3.51 + 0.653 * cos(t * 2) : 0.973 + 0.61 * sin(t * 2 + i),
            i + cos(t * 1.3) * 1.81,
          );
          b.rotation.y = parrot ? cos(t * 0.97 + d) * 1.46 : sin(t);
          wings[0].rotation.z = sin(t * (parrot ? 13 : 19)) * 0.88;
          wings[1].rotation.z = -wings[0].rotation.z;
        });
      }
    }
  } else {
    for (const [x, d] of [
      [-8.5, 145],
      [8.46, 176],
    ])
      caldera(w, x, d);
    for (const d of [8, 54, 125, 155, 190, 228]) {
      const g = group(w.root, 0, 0, -d);
      g.userData.range = d;
      for (const s of sides) {
        idol(g, s * 5.85, -0.49, 0, 1.332);
        const sun = group(g, s * 5.85, 4.732, 0);
        ring(sun, gold, 0, 0, 0, 1.01, 0.094);
        star(sun, light, 0, 0, 0, 0.86, 0.598, 10);
      }
      bake(g, false);
      bake(g, false, false, true);
    }
  }
}
