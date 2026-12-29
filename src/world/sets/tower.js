import * as THREE from 'three';
import { surface } from '../materials.js';
import { boxes, clamp01, ease, lerp } from '../kit.js';

const W = 15;
const D = 10;

// One plan per floor: [x, z, w, d] partitions, then [x, z, w, d, h] fittings that light up.
const PLANS = [
  { walls: [[-3.5, 0, 0.2, 9.4], [3.5, 0, 0.2, 9.4]], fit: [[-5.5, -2.5, 2, 2, 1], [-5.5, 2.5, 2, 2, 1.6], [0, 0, 2.4, 2.4, 0.7], [5.5, -2.5, 2, 2, 1.6], [5.5, 2.5, 2, 2, 1]] },
  { walls: [[0, -4.6, 14, 0.2], [-7, 0, 0.2, 9]], fit: [[-4.5, 3.8, 3, 0.3, 1.9], [0, 3.8, 3, 0.3, 1.9], [4.5, 3.8, 3, 0.3, 1.9], [6.6, 0, 0.3, 4, 1.9], [0, -1, 5, 2, 0.4]] },
  { walls: [[-2, -1.5, 0.2, 6], [2, 1.5, 0.2, 6], [5, -1, 5, 0.2]], fit: [[-5, -3, 1, 2.6, 1.8], [-5, 0, 1, 2.6, 1.8], [-5, 3, 1, 2.6, 1.8], [4.6, -3.2, 4, 1, 1.2], [4.6, 2.6, 4, 1, 1.2]] },
  { walls: [[0, 0, 0.2, 9.4], [0, 0, 14, 0.2]], fit: [-6, -4.4, -2.8, -1.2, 1.2, 2.8, 4.4, 6].flatMap((x) => [[x, -2.4, 0.7, 3, 1.7], [x, 2.4, 0.7, 3, 1.7]]) },
  { walls: [[-4.5, 1.8, 5, 0.2], [4.5, -1.8, 5, 0.2]], fit: [-6, -3, 0, 3, 6].flatMap((x, i) => [-3, 0, 3].map((z, j) => [x, z, 0.7, 0.7, 0.5 + ((i * 2 + j * 3) % 4) * 0.45])) },
  { walls: [[3, 0, 0.2, 9.4]], fit: [[-3.5, -3, 6, 1.4, 1], [-3.5, 0, 6, 1.4, 1.5], [-3.5, 3, 6, 1.4, 1], [5.2, 2.6, 2, 2, 1.9]] },
];

/** A six-storey building that opens like a set of drawers, one floor per discipline. */
export function createTower() {
  const group = new THREE.Group();
  const slabMat = surface({ color: '#c96a4c', ao: 0.01 });
  const wallMat = surface({ color: '#d98263', ao: 0.01 });
  const floors = PLANS.map((plan, i) => {
    const f = new THREE.Group();
    const fitMat = surface({ color: '#a94f38', ao: 0.01 });
    const cols = [];
    for (const x of [-6.9, -2.3, 2.3, 6.9]) for (const z of [-4.5, 4.5]) cols.push([x, 0.3, z, 0.34, 2.3, 0.34]);
    f.add(boxes([[0, 0, 0, W, 0.3, D]], slabMat));
    f.add(boxes([...cols, ...plan.walls.map(([x, z, w, d]) => [x, 0.3, z, w, 2.1, d])], wallMat));
    f.add(boxes(plan.fit.map(([x, z, w, d, h]) => [x, 0.3, z, w, h, d]), fitMat));
    f.userData = { fitMat, on: 0, index: i };
    group.add(f);
    return f;
  });
  const roof = new THREE.Group();
  roof.add(boxes([[0, 0, 0, W, 0.3, D], [-4.5, 0.3, 1, 3.2, 1.4, 3.2], [3, 0.3, -2, 5, 0.7, 2]], slabMat));
  group.add(roof);
  const anchor = new THREE.Vector3();

  return {
    group,
    anchor,
    floors,
    update({ p, active, dt }) {
      const open = ease(clamp01(p * 5));
      const gap = lerp(2.62, 5.1, open);
      floors.forEach((f, i) => {
        const want = i === active && open > 0.4 ? 1 : 0;
        f.userData.on += (want - f.userData.on) * (1 - Math.exp(-dt * 5));
        const on = f.userData.on;
        // Floors above the open one lift clear, the open one slides out.
        const lift = clamp01(i - active) * 1.6 * open;
        f.userData.y = (f.userData.y ?? 0) + (i * gap + lift - (f.userData.y ?? 0)) * (1 - Math.exp(-dt * 6));
        f.position.set(on * -3.2, f.userData.y, on * 2.4);
        f.userData.fitMat.userData.u.uEmit.value = on;
      });
      roof.position.y = floors[5].userData.y + gap;
      anchor.copy(floors[active].position);
    },
  };
}
