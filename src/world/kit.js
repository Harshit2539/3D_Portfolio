import * as THREE from 'three';

export const boxGeo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
export const ACCENT = '#ffc22e';

const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const e = new THREE.Euler();
const p = new THREE.Vector3();
const s = new THREE.Vector3();

/** Write one instance transform without allocating. Never fully flat: a zero axis has no normal. */
export function place(mesh, i, x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) {
  m4.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), s.set(Math.max(sx, 1e-4), Math.max(sy, 1e-4), Math.max(sz, 1e-4)));
  mesh.setMatrixAt(i, m4);
}

export function instances(count, material, { lit = false, geometry = boxGeo } = {}) {
  const geo = lit ? geometry.clone() : geometry;
  const mesh = new THREE.InstancedMesh(geo, material, count);
  if (lit) {
    const a = new THREE.InstancedBufferAttribute(new Float32Array(count), 1);
    a.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aLit', a);
    mesh.userData.lit = a;
  }
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}

/** Static boxes from a list of [x, y, z, w, h, d]. */
export function boxes(list, material) {
  const mesh = instances(list.length, material);
  list.forEach((b, i) => place(mesh, i, ...b));
  return mesh;
}

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const span = (v, a, b) => clamp01((v - a) / (b - a));
export const ease = (t) => t * t * (3 - 2 * t);
export const out = (t) => 1 - Math.pow(1 - t, 3);

/** Small seeded generator so the city is the same on every visit. */
export function rng(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
