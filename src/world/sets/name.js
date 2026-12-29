import * as THREE from 'three';
import glyphs from '../glyphs.json';
import { surface, drawingLines } from '../materials.js';
import { boxGeo, instances, place, rng, clamp01 } from '../kit.js';

export const WALL = 5; // height of the letters
const GAP = 4.2; // the street between the two words
const CAP = 10;

const toShape = ([outer, ...holes]) => {
  const v = (r) => r.map(([x, y]) => new THREE.Vector2(x, y));
  const s = new THREE.Shape(v(outer));
  s.holes = holes.map((h) => new THREE.Path(v(h)));
  return s;
};
const upright = (g) => g.rotateX(-Math.PI / 2);

function inside([outer, ...holes], x, y) {
  const hit = (r) => {
    let c = false;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i];
      const [xj, yj] = r[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  return hit(outer) && !holes.some(hit);
}

/** HARSH TYAGI as a roofed settlement: two rows of letter-shaped buildings. */
export function createName({ tall }) {
  const set = glyphs[tall ? 'tall' : 'wide'];
  const group = new THREE.Group();
  const wall = surface({ color: '#efe4cc', panel: 2.5, windows: 0.62, edges: false, ao: 2.2 });
  const roof = surface({ color: '#dccfb4', edges: false });
  const glass = surface({ color: '#d9d2bd', lamp: '#ffc22e' });
  const lines = drawingLines();
  const letters = [];
  const widthOf = (w) => [...w].reduce((n, c) => n + set[c].w, 0);
  const words = ['HARSH', 'TYAGI'];
  const track = 0.35;
  const deep = tall ? 1.42 : 1; // phones get longer letters, to fill the frame
  const cap = CAP * deep;
  const width = Math.max(...words.map(widthOf)) + track * 4;
  const random = rng(7);

  words.forEach((word, row) => {
    const space = (width - widthOf(word)) / (word.length - 1);
    let x = -width / 2;
    [...word].forEach((ch, i) => {
      const g = set[ch];
      const letter = new THREE.Group();
      letter.position.set(x, 0, row === 0 ? -GAP / 2 : GAP / 2 + cap);
      letter.scale.z = deep;
      g.outer.forEach((poly, k) => {
        const inner = g.inner[k];
        const rims = [[poly[0], inner[0]], ...inner.slice(1).map((h, n) => [h, poly[n + 1]])];
        const outline = upright(new THREE.ExtrudeGeometry(toShape(poly), { depth: WALL, bevelEnabled: false }));
        rims.forEach((r) => {
          const m = new THREE.Mesh(upright(new THREE.ExtrudeGeometry(toShape(r), { depth: WALL, bevelEnabled: false })), wall);
          m.castShadow = m.receiveShadow = true;
          letter.add(m);
        });
        const top = new THREE.Mesh(upright(new THREE.ShapeGeometry(toShape(inner))).translate(0, WALL - 0.45, 0), roof);
        top.receiveShadow = true;
        letter.add(top, new THREE.LineSegments(new THREE.EdgesGeometry(outline, 25), lines));

        // Roof lights.
        const spots = [];
        for (let n = 0; n < 90 && spots.length < 5; n++) {
          const px = 0.8 + random() * (g.w - 1.6);
          const py = 0.8 + random() * (CAP - 1.6);
          const clear = [[0, 0], [-0.75, -0.75], [0.75, -0.75], [0.75, 0.75], [-0.75, 0.75]].every(([a, b]) => inside(inner, px + a, py + b));
          if (clear && spots.every(([a, b]) => Math.hypot(a - px, b - py) > 2)) spots.push([px, py]);
        }
        const lights = instances(spots.length, glass, { geometry: boxGeo });
        spots.forEach(([a, b], n) => place(lights, n, a, WALL - 0.45, -b, 0.8, 0.3 + random() * 0.35, 0.8));
        letter.add(lights);
      });
      letter.userData.d = Math.abs(x + g.w / 2) / (width / 2);
      letter.userData.late = 0.12 * ((i * 3 + row * 2) % 5);
      group.add(letter);
      letters.push(letter);
      x += g.w + space;
    });
  });

  return {
    group,
    width,
    depth: GAP + cap * 2,
    /** 0: flat drawing. 1: standing. */
    raise(t) {
      letters.forEach((l) => {
        const k = clamp01(t * 1.9 - l.userData.d * 0.5 - l.userData.late * 0.7);
        l.scale.y = Math.max(0.002, 1 - Math.pow(1 - k, 4));
      });
    },
    update({ lit }) {
      glass.userData.u.uEmit.value = lit * 0.95;
    },
  };
}
