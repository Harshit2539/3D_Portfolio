// Areas are read from this model: half a square metre per square unit.
export const ROOMS = [
  { name: 'Living room', r: [-9, -6, -1, 1] },
  { name: 'Kitchen', r: [-1, -6, 5, -1] },
  { name: 'Bathroom', r: [5, -6, 9, -1] },
  { name: 'Bedroom', r: [-9, 1, -3, 6] },
  { name: 'Study', r: [-3, 1, 2, 6] },
  { name: 'Bedroom', r: [2, 1, 9, 6] },
].map((o) => ({ ...o, area: ((o.r[2] - o.r[0]) * (o.r[3] - o.r[1]) * 0.5).toFixed(1) }));
