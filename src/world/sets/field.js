import * as THREE from 'three';
import { surface } from '../materials.js';
import { instances, place, rng, clamp01 } from '../kit.js';

const inBox = (x, y, x1, y1, x2, y2) => x >= x1 && x <= x2 && y >= y1 && y <= y2;

// Four reliefs on a unit square. u runs left to right, v runs away from the viewer.
const RELIEF = [
  // Platforms: terraces stacked on terraces.
  (u, v) => {
    const d = Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2;
    return [Math.max(0, Math.floor((1 - d) * 6)) * 1.15 + 0.3, d < 0.17 ? 1 : 0];
  },
  // Vision: a subject held inside a detection frame.
  (u, v) => {
    const f = Math.max(Math.abs(u - 0.5) / 0.38, Math.abs(v - 0.5) / 0.38);
    const corner = Math.abs(u - 0.5) > 0.2 && Math.abs(v - 0.5) > 0.2;
    if (f > 0.9 && f < 1.03 && corner) return [4.2, 1];
    const r = Math.hypot(u - 0.5, v - 0.5) / 0.2;
    return [r < 1 ? 0.4 + Math.sqrt(1 - r * r) * 5 : 0.3, 0];
  },
  // Automation: one signal running a switchback through every row.
  (u, v) => {
    const rows = 5;
    const row = Math.floor(v * rows);
    const c = Math.abs(v * rows - row - 0.5);
    const turn = row % 2 ? u < 0.09 : u > 0.91;
    if (c < 0.17 || (turn && row < rows - 1 && v * rows - row > 0.5)) return [2.4, (row + (row % 2 ? 1 - u : u)) / rows + 0.001, true];
    return [0.4, 0];
  },
  // The web: a page, laid out in relief.
  (u, v) => {
    const y = 1 - v;
    if (inBox(u, y, 0.08, 0.05, 0.92, 0.11)) return [1.6, 0];
    if (inBox(u, y, 0.08, 0.18, 0.52, 0.5)) return [4.6, 0];
    if (inBox(u, y, 0.58, 0.18, 0.92, 0.42)) return [2.2, 0];
    if (inBox(u, y, 0.58, 0.46, 0.76, 0.51)) return [3, 1];
    for (const a of [0.08, 0.375, 0.67]) if (inBox(u, y, a, 0.6, a + 0.25, 0.92)) return [2.8, 0];
    return [0.3, 0];
  },
];

/** A bed of columns that re-forms into each kind of work and answers the cursor. */
export function createField({ lite }) {
  const N = lite ? 30 : 46;
  const SIZE = 26;
  const s = SIZE / N;
  const group = new THREE.Group();
  const mat = surface({ color: '#a9d2bf', glow: true, ao: 2.4, lamp: '#ff4d26' });
  const mesh = instances(N * N, mat, { lit: true });
  group.add(mesh);
  const random = rng(5);
  const cells = [];
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const u = (i + 0.5) / N;
      const v = 1 - (j + 0.5) / N;
      cells.push({ x: (u - 0.5) * SIZE, z: (0.5 - v) * SIZE, h: 0.3, l: 0, v: 0, lag: 0.55 + random() * 0.9 + u * 0.4, to: RELIEF.map((f) => f(u, v)) });
    }

  return {
    group,
    size: SIZE,
    update({ dt, t, active, hit, on }) {
      const st = Math.min(dt, 1 / 30);
      cells.forEach((c, i) => {
        const [h, l, run] = c.to[active];
        let goal = h * on + 0.2;
        if (hit) {
          const d = Math.hypot(hit.x - c.x, hit.z - c.z);
          goal += Math.exp(-(d * d) / 5) * 1.9;
        }
        // Lightly under-damped spring, so a change rolls through and settles.
        c.v += ((goal - c.h) * 46 * c.lag - c.v * 10.5) * st;
        c.h += c.v * st;
        let light = l;
        if (run) light = l ? Math.max(0.16, 1 - clamp01((((t * 0.14 + 1 - l) % 1)) * 3.2)) : 0;
        c.l += (light * on - c.l) * (1 - Math.exp(-dt * 6));
        place(mesh, i, c.x, 0, c.z, s * 0.9, Math.max(0.05, c.h), s * 0.9);
        mesh.userData.lit.array[i] = c.l;
      });
      mesh.instanceMatrix.needsUpdate = mesh.userData.lit.needsUpdate = true;
    },
  };
}
