import * as THREE from 'three';
import { surface } from '../materials.js';
import { boxes, instances, place, rng, span, out } from '../kit.js';

export const COLS = 24;
export const ROWS = 9;
const S = 1.7;

/** A facade as an attendance sheet: a row per person, a column per day. */
export function createAttendance() {
  const group = new THREE.Group();
  const frame = surface({ color: '#2d55c8', ao: 2 });
  const door = surface({ color: '#3f6be0', glow: true, ao: 0.01, lamp: '#ffc22e' });
  const random = rng(12);
  const W = COLS * S;
  const list = [[0, 0, -1.6, W + 1, ROWS * S + 1.1, 0.4]];
  for (let c = 0; c <= COLS; c++) list.push([-W / 2 + c * S, 0, 0, 0.16, ROWS * S + 1, 2.8]);
  for (let r = 0; r <= ROWS; r++) list.push([0, r * S + 0.8, 0, W + 0.16, 0.16, 2.8]);
  list.push([0, 0, 0, W + 1, 0.8, 3.2]);
  group.add(boxes(list, frame));
  const cells = [];
  for (let c = 0; c < COLS; c++)
    for (let r = 0; r < ROWS; r++) {
      const away = random() < 0.13 || (c % 7 > 4);
      cells.push({ c, r, away, push: 0, d: (c / COLS) * 0.5 + random() * 0.1 });
    }
  const doors = instances(cells.length, door, { lit: true });
  group.add(doors);

  return {
    group,
    update({ p, dt, hit }) {
      cells.forEach((k, i) => {
        const x = -W / 2 + (k.c + 0.5) * S;
        const y = k.r * S + 0.96;
        const inn = out(span(p, 0.08 + k.d, 0.2 + k.d));
        const near = hit ? Math.max(0, 1 - Math.hypot(hit.x - x, hit.y - y - 0.7) / 3.4) : 0;
        k.push += (near - k.push) * (1 - Math.exp(-dt * (near > k.push ? 14 : 2.2)));
        const base = k.away ? 0.75 : 0.75 - inn * 1.5;
        place(doors, i, x, y, base + k.push * 1.7, 1.42, 1.42, 0.5);
        doors.userData.lit.array[i] = k.away ? k.push * 0.4 : Math.max(inn, k.push * 0.4);
      });
      doors.instanceMatrix.needsUpdate = doors.userData.lit.needsUpdate = true;
    },
  };
}
