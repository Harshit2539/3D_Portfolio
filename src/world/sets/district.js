import * as THREE from 'three';
import { surface } from '../materials.js';
import { instances, place, rng, span, out } from '../kit.js';

const N = 9;
const CELL = 5.2;

/** A city at night. Red markers are open complaints; as they close, power comes back. */
export function createDistrict({ lite }) {
  const group = new THREE.Group();
  const random = rng(33);
  const blocks = [];
  const half = ((N - 1) * CELL) / 2;
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const n = random() < 0.35 ? 1 : 2;
      const late = span(Math.hypot(i - 4.5, j - 6) / 8 + (random() - 0.5) * 0.25, 0, 1.1);
      for (let k = 0; k < n; k++) {
        const w = n === 1 ? 3.7 : 1.7;
        blocks.push({
          x: i * CELL - half + (n === 1 ? 0 : (k - 0.5) * 2), z: j * CELL - half,
          w, d: 2.6 + random() * 1.1, h: 1.2 + Math.pow(random(), 2.2) * 7, late,
          tag: k === 0 && random() < 0.42,
        });
      }
    }
  const shell = surface({ color: '#3b5a50', windows: 0.8, ao: 2, glow: false });
  const body = instances(blocks.length, shell);
  blocks.forEach((b, i) => place(body, i, b.x, 0, b.z, b.w, b.h, b.d));
  const roofs = instances(blocks.length, surface({ color: '#486a5f', glow: true }), { lit: true });
  blocks.forEach((b, i) => place(roofs, i, b.x, b.h, b.z, b.w * 0.55, 0.28, b.d * 0.4));
  const tagged = blocks.filter((b) => b.tag);
  const pins = instances(tagged.length * 2, surface({ color: '#ff4a2b', emissive: 1, lamp: '#ff4a2b' }));
  pins.castShadow = false;
  const wires = instances((N + 1) * 2, surface({ color: '#ffc22e', emissive: 1 }));
  wires.castShadow = false;
  group.add(body, roofs, pins, wires);
  if (lite) roofs.castShadow = false;

  return {
    group,
    update({ p, t }) {
      const front = span(p, 0.14, 0.8);
      blocks.forEach((b, i) => {
        roofs.userData.lit.array[i] = out(span(front, b.late * 0.86, b.late * 0.86 + 0.08));
      });
      roofs.userData.lit.needsUpdate = true;
      tagged.forEach((b, i) => {
        const open = 1 - out(span(front, b.late * 0.86, b.late * 0.86 + 0.06));
        const y = b.h + 1.6 + Math.sin(t * 1.4 + i) * 0.08;
        place(pins, i * 2, b.x, b.h, b.z, 0.06 * open, 1.7 * open, 0.06 * open);
        place(pins, i * 2 + 1, b.x, y, b.z, 0.62 * open, 0.62 * open, 0.62 * open, Math.PI / 4);
      });
      const L = N * CELL;
      for (let k = 0; k <= N; k++) {
        const g = out(span(front, k * 0.06, 0.4 + k * 0.06));
        const c = (k - N / 2) * CELL;
        place(wires, k * 2, c, 0.03, L / 2 - (L * g) / 2, 0.09, 0.05, L * g);
        place(wires, k * 2 + 1, L / 2 - (L * g) / 2, 0.03, c, L * g, 0.05, 0.09);
      }
      pins.instanceMatrix.needsUpdate = wires.instanceMatrix.needsUpdate = true;
      return front;
    },
  };
}
