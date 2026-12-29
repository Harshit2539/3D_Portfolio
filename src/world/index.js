import * as THREE from 'three';
import { G, surface, skyDome } from './materials.js';
import { clamp01, ease, lerp, span } from './kit.js';
import { ENVS } from './envs.js';
import { shotList } from './shots.js';
import { createTrack } from './track.js';
import { createName } from './sets/name.js';
import { createTower } from './sets/tower.js';
import { createTakeoff } from './sets/takeoff.js';
import { createCampus } from './sets/campus.js';
import { createArchive } from './sets/archive.js';
import { createAttendance } from './sets/attendance.js';
import { createDistrict } from './sets/district.js';
import { createStairs } from './sets/stairs.js';
import { createField } from './sets/field.js';

const BUILDERS = {
  name: createName, tower: createTower, takeoff: createTakeoff, campus: createCampus, archive: createArchive,
  attendance: createAttendance, district: createDistrict, stairs: createStairs, field: createField,
};

const COLORS = ['fog', 'top', 'glow', 'ink', 'ground', 'sun'];
const SCALARS = ['sunI', 'hemi', 'den', 'glowAmt', 'lit'];
const envVector = (name) => {
  const e = ENVS[name];
  return [...COLORS.flatMap((k) => new THREE.Color(e[k]).toArray()), ...SCALARS.map((k) => e[k]), ...e.dir];
};
const camVector = (k) => [...k.pos, ...k.look, k.fov, ...k.shift];

/**
 * @param {object} o
 * @param {HTMLCanvasElement} o.canvas
 * @param {boolean} o.lite     phones and tablets: fewer instances, smaller shadows
 * @param {boolean} o.reduced  cut between still frames instead of moving the camera
 */
export function createWorld({ canvas, lite, reduced }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.3, 900);
  const sky = skyDome();
  const groundMat = surface({ color: '#fff', plan: true, edges: false });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), groundMat);
  ground.receiveShadow = true;
  const sun = new THREE.DirectionalLight('#fff', 2);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(lite ? 1024 : 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.06;
  sun.shadow.radius = 2.4;
  const hemi = new THREE.HemisphereLight('#fff', '#999', 1);
  scene.add(sky, ground, sun, sun.target, hemi);

  const sets = {};
  const need = (key) => {
    if (!sets[key]) {
      sets[key] = BUILDERS[key]({ lite, tall: innerWidth / innerHeight < 0.85 });
      sets[key].group.visible = false;
      scene.add(sets[key].group);
    }
    return sets[key];
  };

  const state = {
    scroll: 0, intro: reduced ? 1 : 0, hold: 0, holdTo: 0, floor: 0, relief: 0,
    pointer: new THREE.Vector2(0, 0), px: new THREE.Vector2(-999, -999), lensOn: 0, lensTo: 0,
    drift: new THREE.Vector2(0, 0),
  };
  let scenes = [];
  let envTrack = null;
  let sections = {};
  let size = { w: 1, h: 1, dpr: 1 };
  const maxDpr = Math.min(devicePixelRatio || 1, lite ? 1.6 : 1.75);
  let dpr = maxDpr;

  /** Sections: { id: { top, run } }, measured from the page. stage: sticky frame height. */
  function layout(measured, stage) {
    sections = measured;
    const portrait = size.w / size.h < 0.85;
    const list = shotList({ portrait, aspect: size.w / size.h, name: need('name') });
    const y = (s, at) => sections[s].top + sections[s].run * at;
    const envKeys = [];
    scenes = list.map((sc, i) => {
      const keys = sc.shots.map((k) => ({ x: y(k.s, k.at), v: camVector(k), env: k.env ?? sc.env }));
      const first = keys[0];
      const last = keys[keys.length - 1];
      const from = i === 0 ? -1e6 : first.x - stage / 2;
      const to = i === list.length - 1 ? 1e6 : last.x + stage / 2;
      const rests = keys.map((k) => ({ x: k.x, v: k.v }));
      if (sc.in) keys.unshift({ x: first.x - stage * 0.55, v: camVector({ ...sc.shots[0], ...sc.in }), env: first.env });
      if (sc.out) keys.push({ x: last.x + stage * 0.55, v: camVector({ ...sc.shots.at(-1), ...sc.out }), env: last.env });
      envKeys.push({ x: first.x, v: envVector(first.env) }, ...keys.filter((k) => k.x > first.x && k.x <= last.x).map((k) => ({ x: k.x, v: envVector(k.env) })));
      return { ...sc, from, to, enter: first.x, leave: last.x, stage, rests, track: createTrack(keys) };
    });
    envKeys.sort((a, b) => a.x - b.x);
    envTrack = createTrack(envKeys.filter((k, i) => i === 0 || k.x - envKeys[i - 1].x > 0.5));
  }

  function resize(w, h) {
    size = { w, h, dpr };
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    G.uPx.value = dpr;
  }

  const progress = (id) => {
    const s = sections[id];
    return s ? clamp01((state.scroll - s.top) / Math.max(1, s.run)) : 0;
  };

  const cam = new Float64Array(9);
  const env = new Float64Array(26);
  const look = new THREE.Vector3();
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane();
  const hitPoint = new THREE.Vector3();
  const v = new THREE.Vector3();
  let time = 0;
  let current = null;

  const pointerOn = (nx, ny, nz, c) => {
    if (state.lensOn < 0.2) return null;
    ray.setFromCamera(state.pointer, camera);
    return ray.ray.intersectPlane(plane.set(v.set(nx, ny, nz), -c), hitPoint) ? hitPoint : null;
  };

  function applyEnv(veil) {
    COLORS.forEach((k, i) => {
      const c = { fog: G.uFog.value, top: G.uTop.value, glow: G.uGlow.value, ink: G.uLine.value, ground: groundMat.color, sun: sun.color }[k];
      c.setRGB(env[i * 3], env[i * 3 + 1], env[i * 3 + 2]);
    });
    const [sunI, hemiI, den, glowAmt, lit, x, y, z] = env.subarray(18);
    sun.intensity = sunI;
    hemi.intensity = hemiI;
    hemi.color.copy(G.uTop.value).lerp(new THREE.Color(1, 1, 1), 0.72);
    hemi.groundColor.copy(groundMat.color).multiplyScalar(0.62);
    G.uDensity.value = den * (1 + veil * veil * 26);
    G.uGlowAmt.value = glowAmt * (1 - veil);
    G.uTop.value.lerp(G.uFog.value, veil);
    G.uLit.value = lit;
    G.uSunDir.value.set(x, y, z).normalize();
    return lit;
  }

  function frame(dt) {
    if (!scenes.length) return;
    time += dt;
    G.uTime.value = reduced ? 0 : time;
    const y = state.scroll;
    const sc = scenes.find((s) => y < s.to) ?? scenes.at(-1);
    if (sc !== current) {
      Object.values(sets).forEach((s) => (s.group.visible = false));
      need(sc.set).group.visible = true;
      current = sc;
    }
    const set = sets[sc.set];

    // The veil closes over each cut between sets.
    let veil = 0;
    if (y < sc.enter) veil = ease(clamp01((sc.enter - y) / (sc.stage * 0.44)));
    if (y > sc.leave) veil = ease(clamp01((y - sc.leave) / (sc.stage * 0.44)));
    if (reduced) veil = 0;

    envTrack(y, env);
    if (reduced) {
      const rest = sc.rests.reduce((a, b) => (Math.abs(b.x - y) < Math.abs(a.x - y) ? b : a));
      cam.set(rest.v);
      envTrack(Math.min(Math.max(y, sc.enter), sc.leave), env);
    } else sc.track(y, cam);

    // Opening shot: from straight above, down into the scene.
    const intro = state.intro;
    const lit = applyEnv(veil);
    camera.position.set(cam[0], cam[1], cam[2]);
    look.set(cam[3], cam[4], cam[5]);
    if (intro < 1 && sc === scenes[0]) {
      const k = ease(span(intro, 0.3, 1));
      const d = camera.position.distanceTo(look);
      const el = Math.asin((camera.position.y - look.y) / d);
      const e = lerp(1.5695, el, k);
      camera.position.set(look.x, look.y + Math.sin(e) * d * lerp(1.06, 1, k), look.z + Math.cos(e) * d);
    }
    camera.fov = cam[6];
    camera.lookAt(look);
    camera.updateMatrixWorld();

    // A slight lean towards the cursor.
    const soft = 1 - Math.exp(-dt * 3);
    state.drift.x += (state.pointer.x * state.lensTo - state.drift.x) * soft;
    state.drift.y += (state.pointer.y * state.lensTo - state.drift.y) * soft;
    if (!reduced) {
      const amount = camera.position.distanceTo(look) * 0.022;
      right.setFromMatrixColumn(camera.matrixWorld, 0);
      up.setFromMatrixColumn(camera.matrixWorld, 1);
      camera.position.addScaledVector(right, state.drift.x * amount).addScaledVector(up, state.drift.y * amount * 0.7);
      camera.position.y = Math.max(camera.position.y, 0.6);
      camera.lookAt(look);
    }
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = -cam[7];
    camera.projectionMatrix.elements[9] = -cam[8];
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();

    // Light follows the action so shadows stay sharp.
    const r = sc.reach;
    const focus = sc.set === 'stairs' ? look : v.set(0, sc.set === 'tower' ? cam[4] : 0, sc.set === 'campus' ? -4 : 0);
    sun.target.position.copy(focus);
    sun.position.copy(focus).addScaledVector(G.uSunDir.value, 110);
    const sh = sun.shadow.camera;
    if (sh.right !== r) {
      sh.left = sh.bottom = -r;
      sh.right = sh.top = r;
      sh.near = 10;
      sh.far = 260;
      sh.updateProjectionMatrix();
    }

    // Lens.
    state.lensOn += (state.lensTo - state.lensOn) * (1 - Math.exp(-dt * 9));
    state.hold += (state.holdTo - state.hold) * (reduced ? 1 : 1 - Math.exp(-dt * (state.holdTo ? 3.2 : 5)));
    const reach = Math.hypot(size.w, size.h);
    const radius = (lite ? 0 : 78 * state.lensOn) + reach * ease(state.hold);
    const cx = state.px.x < 0 ? size.w / 2 : state.px.x;
    const cy = state.px.y < 0 ? size.h / 2 : state.px.y;
    G.uLens.value.set(cx * dpr, (size.h - cy) * dpr, radius > 2 ? radius * dpr : 0);

    G.uBuilt.value.w = 0;
    ground.visible = sc.set !== 'stairs';
    ground.position.y = sc.set === 'takeoff' ? -0.31 : 0;

    const p = progress(sc.shots[0].s);
    switch (sc.set) {
      case 'name': {
        const closing = sc.closing ? progress('footer') : 0;
        const built = sc.closing ? 1 - ease(clamp01(closing * 1.15)) : intro;
        const far = set.width * 0.5 + 95;
        if (built < 1) G.uBuilt.value.set(0, 0, sc.closing ? built * far * 0.6 : ease(span(built, 0.1, 0.95)) * far, sc.closing ? 5 : 3);
        set.raise(sc.closing ? 1 : reduced ? 1 : span(intro, 0.12, 1));
        set.update({ lit });
        break;
      }
      case 'tower': set.update({ p, active: state.floor, dt }); break;
      case 'takeoff': set.update({ p }); break;
      case 'attendance': set.update({ p, dt, hit: pointerOn(0, 0, 1, 0.8) }); break;
      case 'field': set.update({ dt, t: time, active: state.relief, on: 1, hit: pointerOn(0, 1, 0, 1.5) }); break;
      default: set.update({ p, t: reduced ? 0 : time, dt });
    }
    renderer.render(scene, camera);
  }

  /** Screen positions for the takeoff labels, or null when that set is off stage. */
  function labels() {
    if (current?.set !== 'takeoff') return null;
    return sets.takeoff.labels.map((l, i) => {
      v.copy(l).project(camera);
      return { x: (v.x * 0.5 + 0.5) * size.w, y: (0.5 - v.y * 0.5) * size.h, k: sets.takeoff.seen[i] };
    });
  }

  /** Which storey of the tower is under the cursor, or -1. */
  function pick() {
    if (current?.set !== 'tower') return -1;
    ray.setFromCamera(state.pointer, camera);
    const hit = ray.intersectObjects(sets.tower.floors, true)[0];
    return hit ? sets.tower.floors.findIndex((f) => f === hit.object.parent) : -1;
  }

  return {
    state, layout, resize, frame, labels, pick, renderer,
    /** Build the remaining sets one at a time while the page is idle. */
    async warm() {
      for (const key of Object.keys(BUILDERS)) {
        if (sets[key]) continue;
        await new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 900 }) : setTimeout(r, 80)));
        const s = need(key);
        s.group.visible = true;
        renderer.compile(s.group, camera, scene);
        s.group.visible = current?.set === key;
      }
    },
    /** Trade resolution for frame rate. */
    setQuality(f) {
      const next = Math.max(lite ? 0.9 : 0.8, Math.min(maxDpr, dpr * f));
      if (Math.abs(next - dpr) < 0.04) return;
      dpr = next;
      resize(size.w, size.h);
    },
    dispose() {
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose?.();
      });
      renderer.dispose();
    },
  };
}
