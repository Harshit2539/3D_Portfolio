import * as THREE from 'three';
import { surface } from '../materials.js';
import { boxes, clamp01 } from '../kit.js';

export const RISE = 0.36;
export const RUN = 0.8;
export const STEPS = 12;
export const LAND = 6;
export const FLIGHT = { y: RISE * STEPS, z: RUN * STEPS + LAND };

/** The journey as one long climb: four landings, each with a doorway that lights on arrival. */
export function createStairs() {
  const group = new THREE.Group();
  const coral = surface({ color: '#e2583e', ao: 0.01, panel: 0 });
  const rose = surface({ color: '#f4a48e', ao: 0.01 });
  const deep = surface({ color: '#b23a2c', ao: 0.01 });
  const steps = [];
  const walls = [];
  const dark = [];
  const signs = [];
  const doors = [];
  for (let f = 0; f < 4; f++) {
    const y0 = f * FLIGHT.y;
    const z0 = -f * FLIGHT.z;
    for (let s = 0; s < STEPS; s++) steps.push([0, -6, z0 - s * RUN - RUN / 2, 7, 6 + y0 + (s + 1) * RISE, RUN]);
    const top = y0 + FLIGHT.y;
    const zl = z0 - STEPS * RUN - LAND / 2;
    steps.push([0, -6, zl, 7, 6 + top, LAND]);
    const side = f % 2 ? 1 : -1;
    // Doorway tower beside the landing, opening towards the climber.
    const x = side * 6.6;
    walls.push(
      [x - 2.1, -6, zl, 1.4, 6 + top + 8, 4.4], [x + 2.1, -6, zl, 1.4, 6 + top + 8, 4.4],
      [x, top + 4.6, zl, 2.8, 3.4, 4.4], [x, -6, zl, 2.8, 6 + top, 4.4],
    );
    const mat = surface({ color: '#a8402f', ao: 0.01, lamp: '#ffd166' });
    const pane = boxes([[x, top, zl + 1.1, 2.8, 4.6, 0.2]], mat);
    group.add(pane);
    doors.push(mat);
    // Free-standing masses on the opposite side.
    // A plain lit wall opposite, for the page's type to sit against.
    if (f < 3) signs.push([-side * 10.2, -6, zl - 1.6, 13, 6 + top + 11, 1.6]);
    walls.push([-side * 4.7, -6, zl + 3, 1.6, 6 + top + 0.7, 5.5]);
    dark.push([side * 12, -6, zl + 6, 4, 4 + top + 3, 7]);
  }
  group.add(boxes(steps, coral), boxes(walls, rose), boxes(dark, deep), boxes(signs, surface({ color: '#ffc4b0', ao: 0.01 })));

  return {
    group,
    update({ p }) {
      doors.forEach((m, i) => {
        m.userData.u.uEmit.value = clamp01((p * 4 - i + 0.25) * 3) * 0.98;
      });
    },
  };
}
