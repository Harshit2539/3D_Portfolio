import * as THREE from 'three';
import { surface, drawingLines } from '../materials.js';
import { boxes, instances, place, rng, span, ease, out } from '../kit.js';

const TIERS = 8;
const WEDGES = 3;
const ARC = (Math.PI * 1.28) / WEDGES;

function tier(r1, r2, a1, a2, h) {
  const s = new THREE.Shape();
  s.absarc(0, 0, r2, a1, a2, false);
  s.absarc(0, 0, r1, a2, a1, true);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 20 }).rotateX(-Math.PI / 2);
}

/** One lecture theatre, three tenants: the wedges part so each has its own room. */
export function createCampus() {
  const group = new THREE.Group();
  const stone = surface({ color: '#e9a92f', edges: false, ao: 1.2 });
  const seatMat = surface({ color: '#8c4a12', lamp: '#fff3cf', glow: true });
  const lines = drawingLines();
  const random = rng(21);
  const wedges = [];
  const start = Math.PI / 2 - (ARC * WEDGES) / 2;
  for (let w = 0; w < WEDGES; w++) {
    const wedge = new THREE.Group();
    const a1 = start + w * ARC;
    const a2 = a1 + ARC;
    const seats = [];
    for (let i = 0; i < TIERS; i++) {
      const r = 5 + i * 1.25;
      const h = 0.35 + i * 0.62;
      const geo = tier(r, r + 1.25, a1 + 0.004, a2 - 0.004, h);
      const m = new THREE.Mesh(geo, stone);
      m.castShadow = m.receiveShadow = true;
      wedge.add(m, new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), lines));
      const n = Math.floor((r * ARC) / 0.82);
      for (let k = 0; k < n; k++) {
        const a = a1 + ((k + 0.5) / n) * ARC;
        if (Math.abs(a - (a1 + a2) / 2) < 0.45 / r) continue; // aisle
        seats.push({ x: Math.cos(a) * (r + 0.7), z: -Math.sin(a) * (r + 0.7), y: h, a, v: random(), i });
      }
    }
    const mesh = instances(seats.length, seatMat, { lit: true });
    seats.forEach((s, k) => place(mesh, k, s.x, s.y, s.z, 0.42, 0.5, 0.42, s.a));
    wedge.add(mesh);
    wedge.userData = { mesh, seats, mid: (a1 + a2) / 2 };
    wedges.push(wedge);
    group.add(wedge);
  }
  const screen = surface({ color: '#fff3cf', emissive: 0, lamp: '#fff3cf' });
  group.add(boxes([[0, 0, 1.2, 7, 0.45, 3.6]], surface({ color: '#d28e1c', ao: 0.5 })));
  const board = boxes([[0, 0.45, 2.6, 5.4, 3.2, 0.22]], screen);
  group.add(board);

  return {
    group,
    update({ p }) {
      const apart = ease(span(p, 0.12, 0.6)) * 3.4;
      wedges.forEach((w, n) => {
        const { mesh, seats, mid } = w.userData;
        w.position.set(Math.cos(mid) * apart, 0, -Math.sin(mid) * apart);
        const fill = span(p, 0.2 + n * 0.12, 0.6 + n * 0.12) * 0.86;
        seats.forEach((s, k) => {
          mesh.userData.lit.array[k] = out(span(fill, s.v * 0.9, s.v * 0.9 + 0.08));
        });
        mesh.userData.lit.needsUpdate = true;
      });
      screen.userData.u.uEmit.value = out(span(p, 0.05, 0.25));
    },
  };
}
