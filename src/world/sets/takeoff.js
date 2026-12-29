import * as THREE from 'three';
import { surface } from '../materials.js';
import { ROOMS } from '../rooms.js';
import { boxes, instances, place, out, span } from '../kit.js';

const H = 2.7;
const T = 0.28;
// axis, fixed coordinate, from, to, openings [from, to, 'door' | 'window']
const WALLS = [
  ['x', -6, -9, 9, [[-7, -3, 'window'], [0.5, 3.5, 'window'], [6.3, 7.7, 'window']]],
  ['x', 6, -9, 9, [[-7.5, -4.5, 'window'], [-1.8, 0.8, 'window'], [4, 7, 'window']]],
  ['z', -9, -6, 6, [[-4, -1, 'window'], [2.4, 4.6, 'window']]],
  ['z', 9, -6, 6, [[-0.8, 0.8, 'door'], [2.4, 4.6, 'window']]],
  ['z', -1, -6, 1, [[-0.8, 0.8, 'door']]],
  ['z', 5, -6, -1, []],
  ['x', -1, -1, 9, [[1, 2.2, 'door'], [6.2, 7.4, 'door']]],
  ['x', 1, -9, 9, [[-5, -3.8, 'door'], [-0.4, 0.8, 'door'], [4, 5.2, 'door']]],
  ['z', -3, 1, 6, []],
  ['z', 2, 1, 6, []],
];

function build() {
  const solid = [];
  const panes = [];
  for (const [axis, c, a, b, holes] of WALLS) {
    const put = (from, to, y, h, list = solid, t = T) => {
      const mid = (from + to) / 2;
      const len = to - from + (list === solid ? T : 0);
      list.push(axis === 'x' ? [mid, y, c, len, h, t] : [c, y, mid, t, h, len]);
    };
    let at = a;
    for (const [from, to, kind] of holes) {
      put(at, from, 0, H);
      if (kind === 'window') {
        put(from, to, 0, 0.8);
        put(from, to, 0.8, 1.45, panes, 0.1);
      }
      put(from, to, 2.25, H - 2.25);
      at = to;
    }
    put(at, b, 0, H);
  }
  return { solid, panes };
}

/** A flat drawing that reads itself: walls stand up, windows and rooms get picked out. */
export function createTakeoff() {
  const group = new THREE.Group();
  const { solid, panes } = build();
  const wallMat = surface({ color: '#8fb4b8', ao: 1.5 });
  const paneMat = surface({ color: '#ffc22e', emissive: 1 });
  const walls = instances(solid.length, wallMat);
  const glass = instances(panes.length, paneMat);
  glass.castShadow = false;
  group.add(boxes([[0, -0.3, 0, 21, 0.3, 15]], surface({ color: '#3f6d77', ao: 0.01 })), walls, glass);
  const frames = instances(ROOMS.length * 4, surface({ color: '#ffc22e', emissive: 1 }));
  frames.castShadow = false;
  group.add(frames);
  const labels = ROOMS.map(({ r }) => new THREE.Vector3((r[0] + r[2]) / 2, 3.3, (r[1] + r[3]) / 2));

  return {
    group,
    labels,
    seen: ROOMS.map(() => 0),
    update({ p }) {
      solid.forEach((b, i) => {
        const k = out(span(p, 0.02 + ((b[0] + 9) / 18) * 0.16, 0.2 + ((b[0] + 9) / 18) * 0.16));
        place(walls, i, b[0], b[1] * k, b[2], b[3], Math.max(0.03, b[4] * k), b[5]);
      });
      panes.forEach((b, i) => {
        const k = out(span(p, 0.3 + i * 0.012, 0.38 + i * 0.012));
        place(glass, i, b[0], b[1], b[2], b[3], b[4] * k, b[5]);
      });
      ROOMS.forEach(({ r }, i) => {
        const k = out(span(p, 0.4 + i * 0.045, 0.5 + i * 0.045));
        this.seen[i] = k;
        const [x1, z1, x2, z2] = [r[0] + 0.4, r[1] + 0.4, r[2] - 0.4, r[3] - 0.4];
        const w = (x2 - x1) * k;
        const d = (z2 - z1) * k;
        const y = H + 0.35;
        const t = k > 0.01 ? 0.09 : 0.0001;
        place(frames, i * 4, x1 + w / 2, y, z1, w + t, t, t);
        place(frames, i * 4 + 1, x1 + w / 2, y, z1 + d, w + t, t, t);
        place(frames, i * 4 + 2, x1, y, z1 + d / 2, t, t, d + t);
        place(frames, i * 4 + 3, x1 + w, y, z1 + d / 2, t, t, d + t);
      });
      walls.instanceMatrix.needsUpdate = glass.instanceMatrix.needsUpdate = frames.instanceMatrix.needsUpdate = true;
    },
  };
}
