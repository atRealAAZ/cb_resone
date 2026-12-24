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
  const hot = w.hot,
    root = w.root;
  w.scene.fog = new T.Fog(hot ? 0xff8762 : 0x9de8e9, 14, 39);
  const sky = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    vertexShader: skyCode,
    fragmentShader: `
    varying vec3 v;
    void main(){
      vec3 d=normalize(v);
      float y=smoothstep(-.05,.48,d.y);
      vec3 c=mix(${hot ? 'vec3(1.,.55,.235),vec3(.29,.089,.37)' : 'vec3(.71,.93,.95),vec3(.029,.36,.91)'},y);
      float s=distance(d,normalize(vec3(-.44,.245,-1.)));
      c+=vec3(1.,.7,.32)*(.35*exp(-s*5.)+1.-smoothstep(.127,.131,s));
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
    vertexShader: skyCode,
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
        hot
          ? `vec3 c=mix(vec3(.59,.024,.016),vec3(1.,.268,.012),smoothstep(.55,1.18,n));
      c+=vec3(1.,.69,.041)*(1.-smoothstep(.015,.089,abs(n-.669)));`
          : `vec3 c=mix(vec3(.005,.34,.54),vec3(.03,.85,.77),n*.8);
      c+=vec3(.52,.75,.66)*(1.-smoothstep(.004,.023,abs(n-.832))); `
      }
      c=mix(c,${hot ? 'vec3(1.,.24,.12)' : 'vec3(.36,.8,.88)'},smoothstep(14.,42.,distance(v,cameraPosition)));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  });
  seaMat.userData.transient = true;
  const geo = new T.PlaneGeometry(200, 200).rotateX(-PI / 2).translate(0, -2.36, -37);
  geo.userData.transient = true;
  const sea = mesh(root, geo, seaMat);
  sea.castShadow = false;
  w.anim.push((t) => (seaMat.uniforms.clock.value = t));
  const distance = group(root);
  for (let i = 0; i < 32; i++) {
    const x = rand(-36, 36),
      z = rand(-90, -15),
      y = rand(7, 14);
    for (let j = 0; j < 5; j++)
      rock(distance, hot ? 0xe79999 : 0xffffff, x + j * 1.8, y + rand(-1, 1), z, rand(2, 4), rand(1, 2.4), 2, 1);
  }
  for (let z = 6; z > -(w.end + 38); z -= 4)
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
  const flecks = new T.BufferGeometry(),
    pts = [];
  for (let i = 0; i < 270; i++) pts.push(rand(-10, 10), rand(-2, 10), rand(-23, 6));
  flecks.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  flecks.userData.transient = true;
  const material = new T.PointsMaterial({
    color: hot ? 0xffad43 : 0xfffdb0,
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
      if (z > w.camera.position.z) z -= 29;
      if (z < w.camera.position.z - 29) z += 29;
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
function bush(g, x, y, z, s, flowers = false) {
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
function palm(g, x, y, z, s, lean) {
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
function falls(w, x, z, h, width) {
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
      a.position.y = 0.57 + (h - 1.17) * (1 - ((t * 0.69 + j * 0.32) % 1));
      foam.position.y = 0.12 + 0.21 * sin(5 * t + j);
    });
  }
  bake(g, false);
}
function idol(p, x, y, z, s) {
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
    const g = group(w.root);
    for (const d of [-1, 1]) {
      const x = d * rand(8.7, 12.4);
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
      if (w.id) {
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
function lamp(g, x, y, z) {
  cyl(g, bark, x, y + 0.55, z, 0.08, 0.119, 1.1, 8);
  cyl(g, gold, x, y + 1, z, 0.16, 0.1, 0.15, 8);
  cyl(g, light, x, y + 1.22, z, 0.112, 0.156, 0.32, 8);
  cyl(g, coal, x, y + 1.45, z, 0.033, 0.229, 0.173, 8);
  glow(g, 0xffb332, x, y + 1.23, z, 0.96);
}
export function stage(w) {
  atmosphere(w);
  surroundings(w);
  if (w.id) landmarks(w);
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
export const names = ['Zonneplein', 'Palmvallei', 'Vonkfabriek'];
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
      c.fillStyle = hot ? '#71233b' : '#064852';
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
  const hot = id === 2,
    p = group(w.root, x, 0, z),
    g = group(p);
  const c = hot ? 0x593b5a : 0xbf7741,
    b = hot ? rust : 0xe6a953,
    rim = hot ? flame : aqua;
  poster(p, vista(hot), 0, 1.98, 0.095, 3.04, 3.92);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      box(g, j % 2 ? c : b, s * 1.921, 0.318 + j * 0.61, 0, 0.78, 0.599, 0.97, 0.07);
      box(g, hot ? bronze : 0x9c5331, s * 1.921, 0.31 + j * 0.61, 0.49, 0.42, 0.424, 0.078, 0.042);
      box(g, j % 2 ? gold : lemon, s * 1.921, 0.31 + j * 0.61, 0.546, 0.194, 0.194, 0.059, 0.03).rotation.z = PI / 4;
    }
    box(g, ink, s * 1.464, 1.193, 0, 0.156, 2.4, 0.74);
    box(g, rim, s * 1.481, 1.21, 0.41, 0.094, 2.42, 0.09);
    for (let j = 0; j < 2; j++) box(g, j ? gold : c, s * 1.93, j * 2.15 + 0.159, 0, 1.015, 0.255, 1.158, 0.048);
    if (!hot) {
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
  const label = poster(p, plaque(id, done), 0, 4.227, 0.779, 3.951, 0.999);
  label.rotation.x = -0.04;
  label.renderOrder = 5;
  label.material.depthTest = false;
  bake(g);
  for (let i = 0; i < 17; i++) {
    const x0 = rand(-1.36, 1.36),
      f = rand(),
      spark = glow(p, hot ? 0xffea6a : 0xd9ffff, 0, 0, 0.615, 0.141, 0.976);
    w.anim.push((t) => {
      spark.position.set(x0 + 0.108 * sin(t + i), 0.13 + 3.1 * ((f + t * 0.271) % 1), 0.612);
      spark.scale.setScalar(0.145 + 0.092 * sin(i + t * 4));
    });
  }
}
function mosaic(g, x, y, z, r) {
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
export function plaza(w, records) {
  const g = group(w.root);
  for (let i = -6; i <= 6; i++)
    for (let j = -7; j <= 3; j++) {
      if (abs(i) + abs(j + 2) > 10) continue;
      box(g, pick([0xe3aa64, 0xecb977, 0xe5ac61, 0xf0bf82]), i * 1.28, -0.228, j * 1.22, 1.273, 0.451, 1.213, 0.049);
    }
  box(g, trunk, 0, -1.815, -2.43, 15, 2.781, 12);
  mosaic(g, 0, 0, 0, 1.92);
  for (const d of [-1, 1]) {
    gateway(w, d === -1 ? 1 : 2, d * 3.88, -6.11, records[d === -1 ? 1 : 2]?.won);
    for (let i = 0; i < 5; i++) {
      const x = d * (1.235 + i * 0.59),
        z = -1.928 - 0.698 * i;
      cyl(g, 0xb77241, x, 0.006, z, 0.421, 0.421, 0.025, 8);
      cyl(g, 0xffd979, x, 0.019, z, 0.342, 0.342, 0.014, 8);
      const m = box(g, d === -1 ? teal : rust, x, 0.031, z, 0.288, 0.016, 0.288);
      m.rotation.y = PI / 4;
    }
    palm(g, d * 7.31, -0.31, -3.93, 1.34, 1.42 * d);
    palm(g, d * 4.85, -0.37, 0.441, 1.34, d * 0.97);
    idol(g, d * 5.849, 0, -2.77, 1.164);
    lamp(g, d * 1.17, 0.03, -5.81);
    for (let j = 0; j < 16; j++) {
      const z = rand(-5.472, 2.41),
        x = d * (4.78 - 0.41 * z + rand(-0.45, 1.25));
      bush(g, x, 0, z, rand(0.91, 1.97), j % 3 === 0);
      shadow(g, x, 0, z, 2.5);
    }
    for (let i = 0; i < 4; i++) bush(g, d * rand(0.79, 1.31), 0, rand(-7, -5.84), rand(0.687, 1.21), true);
    for (let i = 0; i < 21; i++) {
      const x = rand(2.81, 4.69) * d,
        z = rand(-2.51, 1.83);
      rock(g, pick([0xfac248, 0xce7d39, 0x8ca62b]), x, 0.014, z, 0.074, 0.024, 0.154).rotation.y = rand(0, 6);
    }
    for (let i = 0; i < 4; i++) {
      const x = d * rand(2, 5.6),
        z = rand(-4, -0.23),
        y = rand(0.28, 1.9);
      const bug = group(w.root, x, y, z),
        wings = [];
      for (const s of [-1, 1])
        wings.push(ball(bug, i % 2 ? 0xff6854 : 0x04fff9, s * 0.063, 0, 0, 0.098, 0.019, 0.066, 7));
      w.anim.push((t) => {
        bug.position.set(x + sin(i + t) * 0.46, y + 0.28 * sin(3 * t + i), z + 0.51 * cos(t + i));
        wings[0].rotation.z = sin(t * 19);
        wings[1].rotation.z = -wings[0].rotation.z;
      });
    }
  }
  rock(g, 0x34615f, 0, -1, -13, 4, 4.59, 2);
  rock(g, 0x83bb39, 0, 3.21, -13, 3.01, 0.57, 1.61);
  falls(w, 0, -10.899, 5.97, 1.68);
  for (const s of [-1, 1]) {
    bush(g, 1.47 * s, 3.31, -11.702, 1.15);
    bush(g, 1.78 * s, 2.52, -10.953, 0.742, true);
  }
  bush(g, 0, 0, -6.772, 1.38, true);
  bake(g);
}

export function buildPlatform(w, x, start, end, y, width, kind = 'stone', travel = 0) {
  const g = group(w.root, x, y, -(start + end) / 2),
    length = end - start,
    hot = w.hot;
  const floor = { g, x, start, end, y, width, travel, base: x };
  w.floors.push(floor);
  const half = width / 2,
    L = length / 2;
  if (kind === 'bridge' || kind === 'raft') {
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
  } else if (hot) {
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
    w.anim.push((t) => (flag.rotation.y = 0.183 * sin(5 * t)));
  }
  mosaic(g, 0, 0.014, 0, 1.09);
  const gems = [];
  for (const s of [-1, 1]) {
    const gem = glow(g, 0xffde41, 2.833 * s, 3.31, 0, 1.22, 0.96);
    gem.visible = false;
    gems.push(gem);
  }
  w.flag = {
    d,
    y,
    g,
    x,
    activate() {
      for (const gem of gems) gem.visible = true;
    },
  };
  bake(g);
}

// Landmarks give each stretch of the course its own silhouette.
function festoon(g, x1, z1, x2, z2, y, hot) {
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
  if (hot) {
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
    for (const d of [16, 44, 65]) {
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
      box(g, i % 2 ? 0xa64c2e : 0xcb7733, 0, i * 1.54 - 1.46, -79, width, 1.61, width, 0.188);
      box(g, 0xffbd51, 0, i * 1.54 - 0.68, -79, width + 0.33, 0.164, width + 0.33, 0.063);
      box(g, 0x6ba634, 0, i * 1.54 - 0.576, -79, width + 0.19, 0.088, width + 0.19);
    }
    for (let i = 0; i < 17; i++) box(g, 0xe2924b, 0, i * 0.338 - 0.14, -70.93 - i * 0.367, 2.812, 0.39, 0.389);
    idol(g, 0, 5.46, -79, 1.752);
    for (const s of [-1, 1]) {
      palm(g, 5.29 * s, 0, -71, 1.663, -0.982 * s);
      palm(g, 5.3 * s, 0, -48, 1.555, -1.38 * s);
      falls(w, 5.41 * s, -32.39, 7.66, 1.86);
      rock(g, 0x496655, s * 5.493, 0.541, -33.818, 1.697, 5.25, 1.682);
      bush(g, 5.374 * s, 5.32, -33.073, 1.36, true);
    }
  } else {
    for (const d of [14, 33, 54]) {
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
    box(g, slate, 0, 1.463, -78, 9.88, 12.671, 6.15, 0.186);
    for (const d of [-1, 1]) pipe(g, d * 4.29, -3.14, -75.1, 0.818, 13.89);
    const clock = bake(cog(w.root, 0, 5.382, -74.56, 3.204, gold));
    clock.userData.range = 74;
    w.anim.push((t) => (clock.rotation.z = t * 0.214));
    disc(g, coal, 0, 5.382, -74.079, 2.18, 0.361);
    disc(g, flame, 0, 5.382, -73.875, 1.984, 0.105);
    star(g, light, 0, 5.382, -73.74, 1.393);
  }
  bake(g, false);
  bake(g, false, false, true);
}
const ironPaint = 0x5c4d64;
