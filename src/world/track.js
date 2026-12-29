/**
 * Monotone cubic interpolation (Fritsch and Carlson) over many channels.
 * Holds stay perfectly still and nothing overshoots, which is what a camera needs.
 */
export function createTrack(keys) {
  const xs = keys.map((k) => k.x);
  const n = xs.length;
  const dims = keys[0].v.length;
  const m = Array.from({ length: n }, () => new Float64Array(dims));
  for (let c = 0; c < dims; c++) {
    const d = [];
    for (let i = 0; i < n - 1; i++) d.push((keys[i + 1].v[c] - keys[i].v[c]) / Math.max(1e-6, xs[i + 1] - xs[i]));
    for (let i = 0; i < n; i++) {
      const a = d[i - 1];
      const b = d[i];
      if (a === undefined || b === undefined || a * b <= 0) m[i][c] = 0;
      else {
        const h0 = xs[i] - xs[i - 1];
        const h1 = xs[i + 1] - xs[i];
        m[i][c] = (3 * (h0 + h1)) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b);
      }
    }
  }
  return (x, out) => {
    if (x <= xs[0]) return copy(keys[0].v, out);
    if (x >= xs[n - 1]) return copy(keys[n - 1].v, out);
    let i = 0;
    while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const [a, b, e, f] = [2 * t3 - 3 * t2 + 1, (t3 - 2 * t2 + t) * h, -2 * t3 + 3 * t2, (t3 - t2) * h];
    for (let c = 0; c < dims; c++) out[c] = a * keys[i].v[c] + b * m[i][c] + e * keys[i + 1].v[c] + f * m[i + 1][c];
    return out;
  };
}

function copy(from, to) {
  for (let i = 0; i < from.length; i++) to[i] = from[i];
  return to;
}
