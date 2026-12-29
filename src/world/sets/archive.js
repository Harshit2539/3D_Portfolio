import * as THREE from 'three';
import { surface } from '../materials.js';
import { instances, place, rng, span, ease, lerp, out } from '../kit.js';

/** Loose paper in the air settles into files; a scan passes; one sheet is pulled. */
export function createArchive({ lite }) {
  const group = new THREE.Group();
  const per = lite ? 38 : 62;
  const stacks = 5;
  const random = rng(4);
  const mat = surface({ color: '#fbfaf4', glow: true, ao: 0.01, lamp: '#ffb81c' });
  const mesh = instances(per * stacks, mat, { lit: true });
  const thick = 0.1;
  const step = 7.2 / per;
  const sheets = [];
  for (let s = 0; s < stacks; s++) {
    const count = Math.round(per * [0.62, 0.9, 1, 0.74, 0.5][s]);
    for (let i = 0; i < per; i++) {
      sheets.push({
        hide: i >= count,
        x: (s - 2) * 5, y: i * step, z: Math.sin(s * 1.9) * 1.5,
        r: (random() - 0.5) * 0.16,
        fx: (random() - 0.42) * 30, fy: 1.5 + random() * 15, fz: (random() - 0.5) * 20,
        fr: random() * 6.28, ft: (random() - 0.5) * 1.8, fu: (random() - 0.5) * 1.8,
        d: random() * 0.14 + (i / per) * 0.24,
        chosen: s === 2 && i === count - 9,
      });
    }
  }
  const scanMat = surface({ color: '#ffb81c', emissive: 1, lamp: '#ffb81c' });
  const scan = instances(4, scanMat);
  scan.castShadow = false;
  group.add(mesh, scan);

  return {
    group,
    update({ p, t }) {
      const sy = lerp(-0.2, 8.4, ease(span(p, 0.46, 0.7)));
      const on = span(p, 0.44, 0.48) * (1 - span(p, 0.7, 0.74));
      const pull = ease(span(p, 0.68, 0.84));
      sheets.forEach((s, i) => {
        const k = ease(span(p, 0.02 + s.d, 0.16 + s.d));
        const drift = (1 - k) * Math.sin(t * 0.35 + s.fr) * 0.5;
        let x = lerp(s.fx, s.x, k);
        let y = lerp(s.fy + drift, s.y, k);
        let z = lerp(s.fz, s.z, k);
        let rx = s.ft * (1 - k);
        let lit = on * Math.max(0, 1 - Math.abs(sy - s.y) * 3.5) * k;
        if (s.chosen) {
          y = lerp(y, 11.2, pull);
          z = lerp(z, 3.4, pull);
          rx = lerp(rx, -Math.PI / 2 + 0.22, pull);
          lit = Math.max(lit, pull);
        }
        const size = s.hide ? 1 - k : 1;
        if (size < 0.02) y = -20;
        place(mesh, i, x, y, z, 3 * size, thick, 4.2 * size, lerp(s.fr, s.r, k) * (s.chosen ? 1 - pull : 1), rx, s.fu * (1 - k));
        mesh.userData.lit.array[i] = lit;
      });
      const w = 26 * out(on);
      place(scan, 0, 0, sy, 5.2, w, 0.06, 0.06);
      place(scan, 1, 0, sy, -5.2, w, 0.06, 0.06);
      place(scan, 2, -w / 2, sy, 0, 0.06, 0.06, 10.4 * on);
      place(scan, 3, w / 2, sy, 0, 0.06, 0.06, 10.4 * on);
      scan.instanceMatrix.needsUpdate = mesh.instanceMatrix.needsUpdate = mesh.userData.lit.needsUpdate = true;
    },
  };
}
