import * as T from 'three';
import { group, star, rock, put, lemon, cos, sin, min } from './art.js';

// A fixed pool and two GPU batches for everything from footprints to the final fireworks.
export function particles(w) {
  const pool = Array.from({ length: 144 }, () => ({ life: 0, color: new T.Color() })),
    obj = new T.Object3D();
  const temp = group(w.root);
  const batches = [rock(temp, lemon, 0, 0, 0, 1), star(temp, lemon, 0, 0, 0, 1, 0.54, 4)].map(({ geometry }) => {
    const mesh = put(w.root, new T.InstancedMesh(geometry, new T.MeshLambertMaterial(), pool.length));
    mesh.material.userData.transient = true;
    mesh.frustumCulled = false;
    mesh.count = 0;
    mesh.setColorAt(0, new T.Color());
    return mesh;
  });
  temp.removeFromParent();
  let cursor = 0;
  w.burst = (x, y, d, n, colors, size = 0.128, force = 1, dy = 0) => {
    for (let i = 0; i < n; i++) {
      const p = pool[cursor++ % pool.length],
        angle = i * 2.39,
        b = Math.random() * 3 + 0.6;
      p.x = x;
      p.y = y;
      p.z = -d;
      p.size = size;
      p.batch = i % 4 ? 0 : 1;
      p.color.set(colors[i % colors.length]);
      p.life = 0.324 + Math.random() * 0.397;
      p.vx = cos(angle) * b * force;
      p.vz = sin(angle) * b * force;
      p.vy = (1 + Math.random() * 4) * force + dy;
    }
  };
  w.anim.push((t, dt) => {
    for (const m of batches) m.count = 0;
    for (const p of pool) {
      if (p.life <= 0 || (p.life -= dt) <= 0) continue;
      obj.position.set((p.x += p.vx * dt), (p.y += p.vy * dt), (p.z += p.vz * dt));
      p.vy -= 13 * dt;
      obj.rotation.set(t * 3, p.life * 3, t * 6);
      obj.scale.setScalar(p.size * min(1, p.life * 4));
      obj.updateMatrix();
      const mesh = batches[p.batch];
      mesh.setMatrixAt(mesh.count, obj.matrix);
      mesh.setColorAt(mesh.count++, p.color);
    }
    for (const m of batches) {
      m.instanceMatrix.needsUpdate = true;
      m.instanceColor.needsUpdate = true;
    }
  });
}

export function coinBatch(w, prototype) {
  const coins = w.items.filter((a) => a.type === 'coin'),
    obj = new T.Object3D();
  const batch = put(w.root, new T.InstancedMesh(prototype.geometry, prototype.material, coins.length));
  batch.frustumCulled = false;
  w.anim.push(() => {
    batch.count = 0;
    for (const a of coins) {
      const ahead = a.d + w.camera.position.z;
      if (a.taken || ahead > 39 || ahead < 1) continue;
      obj.position.set(a.ride?.x ?? a.x, a.y + 0.126 * sin(w.time * 3.46 + a.d), -a.d);
      obj.rotation.y = w.time * 2.56 + a.d * 0.419;
      obj.updateMatrix();
      batch.setMatrixAt(batch.count++, obj.matrix);
    }
    batch.instanceMatrix.needsUpdate = true;
  });
}
