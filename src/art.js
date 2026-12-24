import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const { sin, cos, PI, abs, max, min, sqrt } = Math,
  tau = 2 * PI;
export const clamp = (n, a, b) => max(a, min(n, b)),
  mix = (a, b, t) => a + (b - a) * t,
  V = (...a) => new T.Vector3(...a);
let seed;
export function resetSeed(s) {
  seed = s;
}
export const rand = (a = 0, b = 1) => mix(a, b, ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
export const pick = (arr) => arr[Math.floor(rand(0, arr.length))];
export function put(parent, obj, x = 0, y = 0, z = 0) {
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
export function group(p, x, y, z) {
  return put(p, new T.Group(), x, y, z);
}
const shapes = new Map(),
  paint = new Map();
function cached(k, fn) {
  if (!shapes.has(k)) shapes.set(k, fn());
  return shapes.get(k);
}
export function mat(c) {
  if (c.isMaterial) return c;
  if (!paint.has(c)) paint.set(c, new T.MeshLambertMaterial({ color: c }));
  return paint.get(c);
}
export function lit(color) {
  return new T.MeshBasicMaterial({ color });
}
export function mesh(p, g, c, x, y, z) {
  const m = put(p, new T.Mesh(g, mat(c)), x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export function ball(p, c, x, y, z, w, h = w, d = w, n = 12) {
  const m = mesh(
    p,
    cached('s' + n, () => new T.SphereGeometry(1, n, Math.ceil(n * 0.7))),
    c,
    x,
    y,
    z,
  );
  m.scale.set(w, h, d);
  return m;
}
export function rock(p, c, x, y, z, w, h = w, d = w, n = 0) {
  const m = mesh(
    p,
    cached('r' + n, () => new T.DodecahedronGeometry(1, n)),
    c,
    x,
    y,
    z,
  );
  m.scale.set(w, h, d);
  return m;
}
export function box(p, c, x, y, z, w, h, d, r = 0) {
  const m = mesh(
    p,
    r
      ? cached([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 1, r))
      : cached('box', () => new T.BoxGeometry()),
    c,
    x,
    y,
    z,
  );
  if (!r) m.scale.set(w, h, d);
  return m;
}
export function cyl(p, c, x, y, z, top, bottom, h, n = 12) {
  return mesh(
    p,
    cached('c' + [top, bottom, h, n], () => new T.CylinderGeometry(top, bottom, h, n)),
    c,
    x,
    y,
    z,
  );
}
export function stick(p, c, a, b, r, end = r, n = 9) {
  const dir = V(...b).sub(V(...a)),
    mid = V(...a).addScaledVector(dir, 0.5);
  const m = cyl(p, c, ...mid.toArray(), end, r, dir.length(), n);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  return m;
}
export function ring(p, c, x, y, z, r, t, n = 32, arc = tau) {
  return mesh(
    p,
    cached('t' + [r, t, n, arc], () => new T.TorusGeometry(r, t, 8, n, arc)),
    c,
    x,
    y,
    z,
  );
}
export function disc(p, c, x, y, z, r, h = 0.05, n = 32) {
  const o = cyl(p, c, x, y, z, r, r, h, n);
  o.rotation.x = PI / 2;
  return o;
}
export function hoop(p, c, x, y, z, r, t, n) {
  const o = ring(p, c, x, y, z, r, t, n);
  o.rotation.x = PI / 2;
  return o;
}
export function profile(p, c, x, y, z, points, n = 24) {
  return mesh(
    p,
    cached(
      'l' + [points, n],
      () =>
        new T.LatheGeometry(
          points.map(([a, b]) => new T.Vector2(a, b)),
          n,
        ),
    ),
    c,
    x,
    y,
    z,
  );
}
export function star(p, c, x, y, z, r, inner = 0.55, count = 5) {
  const geo = cached('star' + [r, inner, count], () => {
    const s = new T.Shape();
    for (let i = 0; i < 2 * count; i++) {
      const a = (i * PI) / count,
        rad = r * (i % 2 ? inner : 1);
      s[i ? 'lineTo' : 'moveTo'](sin(a) * rad, cos(a) * rad);
    }
    s.closePath();
    return new T.ExtrudeGeometry(s, { depth: 0.024, bevelSegments: 1, bevelThickness: 0.012, bevelSize: 0.01 });
  });
  return mesh(p, geo, c, x, y, z);
}

// Bake the vertex colours and local transforms of rigid parts into one draw call.
// Animated subgroups, glows and illustrations keep their own materials.
const batchMat = new T.MeshLambertMaterial({ vertexColors: true });
const flatMat = new T.MeshBasicMaterial({ vertexColors: true });
export function bake(root, shadow = true, receive = true, flat = false) {
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert(),
    list = [],
    old = [];
  root.traverse((m) => {
    if (
      !m.isMesh ||
      !(flat ? m.material.isMeshBasicMaterial : m.material.isMeshLambertMaterial) ||
      m.material.map ||
      m.material.vertexColors
    )
      return;
    const g = m.geometry.clone();
    if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
    g.deleteAttribute('uv');
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    const a = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < a.length; i += 3) m.material.color.toArray(a, i);
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    list.push(g);
    old.push(m);
  });
  if (list.length) {
    const geom = mergeGeometries(list);
    geom.userData.transient = true;
    const obj = mesh(root, geom, flat ? flatMat : batchMat);
    obj.castShadow = shadow;
    obj.receiveShadow = receive;
    for (const m of old) m.removeFromParent();
    for (const g of list) g.dispose();
  }
  return root;
}
export function texture(draw, w = 256, h = w) {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  draw(el.getContext('2d'), w, h);
  const tex = new T.CanvasTexture(el);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
const blur = texture((c) => {
  const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'white');
  g.addColorStop(0.45, '#ffffffaa');
  g.addColorStop(1, '#ffffff00');
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 256);
});
const plane = new T.PlaneGeometry();
const shadowMat = new T.MeshBasicMaterial({
  map: blur,
  color: 0x230f29,
  transparent: true,
  opacity: 0.58,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -1,
});
export function shadow(p, x, y, z, w, d = w) {
  const m = put(p, new T.Mesh(plane, shadowMat), x, y + 0.018, z);
  m.rotation.x = -PI / 2;
  m.scale.set(w, d, 1);
  return m;
}
const glows = new Map();
export function glow(p, c, x, y, z, size, alpha = 0.55) {
  const key = c + '_' + alpha;
  if (!glows.has(key))
    glows.set(
      key,
      new T.SpriteMaterial({
        map: blur,
        color: c,
        transparent: true,
        blending: T.AdditiveBlending,
        opacity: alpha,
        depthWrite: false,
      }),
    );
  let s = put(p, new T.Sprite(glows.get(key)), x, y, z);
  s.scale.setScalar(size);
  return s;
}
export function poster(p, tex, x, y, z, w, h) {
  const m = put(
    p,
    new T.Mesh(plane, new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })),
    x,
    y,
    z,
  );
  m.material.userData.transient = true;
  m.scale.set(w, h, 1);
  return m;
}
export function release(root) {
  root.traverse((o) => {
    if (o.geometry?.userData.transient) o.geometry.dispose();
    if (o.material?.userData.transient) {
      o.material.map?.dispose();
      o.material.dispose();
    }
  });
  root.removeFromParent();
}
export const gold = 0xffac20,
  lemon = 0xffdf64,
  cream = 0xfff0cc,
  ink = 0x241933,
  teal = 0x08757c,
  red = 0xec3039,
  leather = 0x63253a;
