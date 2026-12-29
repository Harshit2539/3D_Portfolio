import { FLIGHT, STEPS, RUN, LAND } from './sets/stairs.js';

/**
 * The shot list. Each scene owns one set and a run of page sections; each shot
 * pins a camera to a point in a section's scroll (at: 0 start, 1 end).
 *
 * shift moves the picture inside the frame, in half-screens, to leave room for type.
 */
export function shotList({ portrait, aspect, name }) {
  const P = portrait;
  const W = name.width;
  // Distance at which a width fits the frame.
  const fit = (w, fov) => w / 2 / Math.tan((fov * Math.PI) / 360) / aspect;
  const orbit = (el, az, d, t = [0, 0, 0]) => {
    const e = (el * Math.PI) / 180;
    const a = (az * Math.PI) / 180;
    return [t[0] + Math.sin(a) * Math.cos(e) * d, t[1] + Math.sin(e) * d, t[2] + Math.cos(a) * Math.cos(e) * d];
  };
  const S = (x, y) => (P ? [0, y ?? 0.3] : [x, 0]);
  const hd = fit(W * (P ? 1.16 : 1.22), 32);
  const heroD = P ? hd : Math.max(hd, 62);

  const tower = (at, floor, az) => ({
    s: 'skills', at, fov: P ? 34 : 30, look: [0, floor * 5.1 + 1.6, 0], pos: orbit(24, az, P ? 70 : 47, [0, floor * 5.1 + 1.6, 0]), shift: S(0.42, 0.36),
  });
  const land = (i) => {
    const side = i % 2 ? 1 : -1;
    const y = (i + 1) * FLIGHT.y;
    const z = -i * FLIGHT.z - STEPS * RUN - LAND / 2;
    return {
      s: 'journey', at: i / 3.35 + 0.05, fov: P ? 46 : 40,
      pos: [-side * (P ? 1.2 : 2.2), y + 3.6, z + (P ? 21 : 17)], look: [side * 3.4, y + 2.6, z], shift: P ? [0, 0.34] : [side * 0.46, 0.02],
    };
  };

  return [
    {
      set: 'name', reach: W * 0.62,
      shots: [
        { s: 'hero', at: 0, env: 'hero', fov: 32, look: [0, 0, 0], pos: orbit(P ? 60 : 50, 0, heroD), shift: [0, P ? 0.2 : 0.09] },
        { s: 'hero', at: 0.45, env: 'hero', fov: 34, look: [-W * 0.12, 0, 0], pos: orbit(34, -24, heroD * 0.7, [-W * 0.12, 0, 0]), shift: [0, 0.05] },
        { s: 'hero', at: 0.95, env: 'about', fov: 46, look: [-W * 0.2, 1.6, 0], pos: [-W * 0.5 - 13, 6.5, 5], shift: [0, 0] },
        { s: 'about', at: 0.02, env: 'about', fov: 56, look: [0, 2.3, 0], pos: [-W * 0.5 - 2, 2.1, 0.3], shift: [0, P ? 0.42 : 0] },
        { s: 'about', at: 0.5, env: 'about', fov: 58, look: [W * 0.4, 2.6, 0], pos: [-W * 0.16, 1.9, -0.3], shift: [0, P ? 0.42 : 0] },
        { s: 'about', at: 0.85, env: 'about', fov: 54, look: [W * 0.7, 3.2, 0], pos: [W * 0.16, 1.8, 0], shift: [0, P ? 0.42 : 0] },
        { s: 'about', at: 1, env: 'about', fov: 54, look: [W * 0.8, 6, 0], pos: [W * 0.3, 3.4, 0], shift: [0, P ? 0.42 : 0] },
      ],
      out: { look: [W, 16, 0], pos: [W * 0.42, 9, 0] },
    },
    {
      set: 'tower', reach: 26, env: 'skills',
      in: { look: [0, 3, 0], pos: orbit(12, 10, 78) },
      shots: [
        tower(0, 0, 24), tower(0.14, 0, 28), tower(0.3, 1, 34), tower(0.46, 2, 40), tower(0.62, 3, 46), tower(0.78, 4, 52), tower(0.94, 5, 58), tower(1, 5, 60),
      ],
      out: { look: [0, 34, 0], pos: orbit(50, 74, 50, [0, 34, 0]) },
    },
    {
      set: 'takeoff', reach: 17, env: 'takeoff',
      in: { look: [0, 0, 0], pos: orbit(88, 0, P ? 92 : 62) },
      shots: [
        { s: 'takeoff', at: 0, fov: 30, look: [0, 0, 0], pos: orbit(86, 0, P ? 86 : 54), shift: P ? S(0, 0.3) : [0.38, -0.16] },
        { s: 'takeoff', at: 0.4, fov: 30, look: [0, 0.5, 0], pos: orbit(52, 26, P ? 86 : 53), shift: P ? S(0, 0.3) : [0.38, -0.16] },
        { s: 'takeoff', at: 1, fov: 30, look: [0, 0.5, 0], pos: orbit(40, 44, P ? 86 : 51), shift: P ? S(0, 0.3) : [0.38, -0.16] },
      ],
      out: { look: [10, 1, 0], pos: orbit(20, 60, 30, [10, 1, 0]) },
    },
    {
      set: 'campus', reach: 24, env: 'campus',
      in: { look: [-8, 3, -4], pos: orbit(10, -40, 52, [-8, 3, -4]) },
      shots: [
        { s: 'campus', at: 0, fov: 34, look: [0, 1.5, -4], pos: orbit(16, -24, P ? 86 : 48, [0, 1.5, -4]), shift: P ? S(0, 0.28) : [-0.34, -0.1] },
        { s: 'campus', at: 0.55, fov: 34, look: [0, 1, -4], pos: orbit(38, 4, P ? 98 : 62, [0, 1, -4]), shift: P ? S(0, 0.28) : [-0.4, -0.14] },
        { s: 'campus', at: 1, fov: 34, look: [0, 1, -4], pos: orbit(52, 18, P ? 104 : 66, [0, 1, -4]), shift: P ? S(0, 0.28) : [-0.42, -0.14] },
      ],
      out: { look: [0, 0, -4], pos: orbit(78, 34, 60) },
    },
    {
      set: 'archive', reach: 20, env: 'archive',
      in: { look: [0, 6, 0], pos: [0, 5, 48] },
      shots: [
        { s: 'archive', at: 0, fov: 34, look: [0, 6, 0], pos: [-4, 5, P ? 60 : 44], shift: S(0.4, 0.3) },
        { s: 'archive', at: 0.45, fov: 34, look: [0, 4.6, 0], pos: orbit(20, 24, P ? 76 : 39, [0, 4.6, 0]), shift: P ? S(0, 0.3) : [0.36, -0.1] },
        { s: 'archive', at: 1, fov: 34, look: [0, 6, 0], pos: orbit(9, 8, P ? 74 : 42, [0, 6, 0]), shift: P ? S(0, 0.26) : [0.4, -0.12] },
      ],
      out: { look: [0, 11, 3], pos: [0, 11, 14] },
    },
    {
      set: 'attendance', reach: 28, env: 'attendance',
      in: { look: [-14, 7, 0], pos: [-34, 5, 15] },
      shots: [
        { s: 'attendance', at: 0, fov: 38, look: [-4, 7.4, 0], pos: [-31, 5, P ? 46 : 36], shift: P ? S(0, 0.24) : [0.06, -0.04] },
        { s: 'attendance', at: 0.55, fov: 38, look: [0, 7.4, 0], pos: [-7, 9, P ? 78 : 58], shift: P ? S(0, 0.24) : [0, -0.02] },
        { s: 'attendance', at: 1, fov: 38, look: [2, 7.4, 0], pos: [18, 9, P ? 74 : 56], shift: P ? S(0, 0.24) : [0, -0.02] },
      ],
      out: { look: [18, 7, 0], pos: [30, 5, 10] },
    },
    {
      set: 'district', reach: 34, env: 'district',
      in: { look: [0, 0, 8], pos: orbit(12, -40, 54) },
      shots: [
        { s: 'district', at: 0, fov: 36, look: [0, 0, 4], pos: orbit(15, -34, P ? 58 : 50), shift: P ? S(0, 0.1) : [-0.1, -0.26] },
        { s: 'district', at: 0.6, fov: 36, look: [0, 0, 0], pos: orbit(22, 2, P ? 66 : 54), shift: P ? S(0, 0.1) : [-0.1, -0.3] },
        { s: 'district', at: 1, fov: 36, look: [0, 0, 0], pos: orbit(27, 22, P ? 72 : 58), shift: P ? S(0, 0.1) : [-0.1, -0.32] },
      ],
      out: { look: [0, 0, 0], pos: orbit(70, 40, 84) },
    },
    {
      set: 'stairs', reach: 26, env: 'journey',
      in: { look: [0, 2, -10], pos: [0, 1, 26] },
      shots: [
        land(0), { ...land(0), at: 0.16 }, land(1), { ...land(1), at: 0.45 }, land(2), { ...land(2), at: 0.74 }, land(3),
        { s: 'credentials', at: 0, fov: P ? 46 : 40, pos: [0, FLIGHT.y * 4 + 8, -FLIGHT.z * 4 + 14], look: [0, FLIGHT.y * 4 + 20, -FLIGHT.z * 4 - 20], shift: [0, 0] },
        { s: 'credentials', at: 1, fov: P ? 46 : 40, pos: [0, FLIGHT.y * 4 + 12, -FLIGHT.z * 4 + 4], look: [0, FLIGHT.y * 4 + 34, -FLIGHT.z * 4 - 26], shift: [0, 0] },
      ],
      out: { pos: [0, FLIGHT.y * 4 + 16, -FLIGHT.z * 4], look: [0, FLIGHT.y * 4 + 60, -FLIGHT.z * 4 - 20] },
    },
    {
      set: 'field', reach: 21, env: 'field',
      in: { look: [0, 0, 0], pos: orbit(84, -20, 80) },
      shots: [
        { s: 'field', at: 0, fov: 32, look: [0, 0, 0], pos: orbit(42, -30, P ? 104 : 64), shift: S(0.44, 0.36) },
        { s: 'field', at: 0.5, fov: 32, look: [0, 0, 0], pos: orbit(46, -18, P ? 104 : 64), shift: S(0.44, 0.36) },
        { s: 'field', at: 1, fov: 32, look: [0, 0, 0], pos: orbit(54, -8, P ? 104 : 64), shift: S(0.44, 0.36) },
      ],
      out: { look: [0, 0, 0], pos: orbit(14, 0, 30) },
    },
    {
      set: 'name', reach: W * 0.62, closing: true,
      in: { look: [0, 2, 0], pos: [W * 0.1, 2, 44] },
      shots: [
        { s: 'contact', at: 0, env: 'contact', fov: 38, look: [0, 3, 0], pos: orbit(8, -12, P ? 66 : 58, [0, 3, 0]), shift: [0, P ? -0.24 : -0.42] },
        { s: 'contact', at: P ? 0.3 : 0.6, env: 'contact', fov: 36, look: [0, 2, 0], pos: orbit(17, 10, P ? 70 : 54, [0, 2, 0]), shift: [0, P ? -1.25 : -0.4] },
        { s: 'contact', at: 1, env: 'contact', fov: 34, look: [0, 0, 0], pos: orbit(34, 6, heroD * (P ? 1 : 1.5)), shift: P ? [0, -1.6] : [-0.42, 0.34] },
        { s: 'footer', at: 1, env: 'footer', fov: 32, look: [0, 0, 0], pos: orbit(89, 0, heroD * 1.04), shift: [0, P ? -0.3 : -0.12] },
      ],
      out: { look: [0, 0, 0], pos: orbit(89, 0, heroD) },
    },
  ];
}
