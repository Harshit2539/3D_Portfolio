import * as THREE from 'three';

/**
 * Every surface in the world shares one lighting and atmosphere model, so the
 * whole site reads as a single place. Two ideas live here:
 *
 *  - Air: distance fades to the horizon colour, warmed towards the sun.
 *  - The drawing: inside the lens (a circle around the cursor, in pixels) and
 *    outside the "built" radius (metres, from the centre of the name), surfaces
 *    drop their material and show as a line drawing.
 */
export const G = {
  uFog: { value: new THREE.Color('#c9d3cc') },
  uTop: { value: new THREE.Color('#5e8e95') },
  uGlow: { value: new THREE.Color('#ffc873') },
  uSunDir: { value: new THREE.Vector3(0, 0.3, 1).normalize() },
  uDensity: { value: 0.008 },
  uGlowAmt: { value: 1 },
  uLens: { value: new THREE.Vector3(-999, -999, 0) }, // x, y, radius in device px
  uBuilt: { value: new THREE.Vector4(0, 0, 0, 0) }, // x, z, radius, soft edge
  uLine: { value: new THREE.Color('#12262b') },
  uLit: { value: 0 },
  uTime: { value: 0 },
  uPx: { value: 1 },
};

const AIR = /* glsl */ `
  uniform vec3 uFog, uTop, uGlow, uSunDir;
  uniform float uDensity, uGlowAmt;
  vec3 airColor(vec3 dir) {
    float s = max(dot(dir, uSunDir), 0.0);
    float glow = (pow(s, 7.0) * 0.55 + pow(s, 60.0) * 0.6) * uGlowAmt;
    return mix(uFog, uGlow, clamp(glow, 0.0, 1.0));
  }
  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * .1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
`;

const DRAWING = /* glsl */ `
  uniform vec3 uLens, uLine;
  uniform vec4 uBuilt;
  uniform float uPx;
  // x: how much of this fragment is drawing. y: strength of the boundary line.
  vec2 drawingMask(vec3 w) {
    float d = distance(gl_FragCoord.xy, uLens.xy);
    float lens = uLens.z > 0.5 ? 1.0 - smoothstep(uLens.z - 1.0, uLens.z + 1.0, d) : 0.0;
    float ring = uLens.z > 0.5 ? 1.0 - smoothstep(0.6, 1.8, abs(d - uLens.z) / uPx) : 0.0;
    float r = distance(w.xz, uBuilt.xy);
    float raw = uBuilt.w > 0.0 ? smoothstep(uBuilt.z - uBuilt.w, uBuilt.z, r) : 0.0;
    return vec2(max(lens, raw), ring);
  }
`;

/**
 * Lambert surface with world-space texture.
 * @param {object} o
 * @param {string} o.color
 * @param {number} [o.panel]    formwork joint spacing in units, 0 for none
 * @param {number} [o.windows]  lit window grid on vertical faces, 0..1 density
 * @param {number} [o.emissive] self-lit amount
 * @param {boolean} [o.plan]    draw a survey grid on horizontal faces (ground)
 * @param {boolean} [o.edges]   use box UVs to draw edges in drawing mode
 * @param {boolean} [o.glow]    lit amount comes from instanced attribute aLit
 */
export function surface(o = {}) {
  const mat = new THREE.MeshLambertMaterial({ color: o.color ?? '#fff', side: o.side ?? THREE.FrontSide });
  const u = {
    uPanel: { value: o.panel ?? 0 },
    uWindows: { value: o.windows ?? 0 },
    uEmit: { value: o.emissive ?? 0 },
    uLamp: { value: new THREE.Color(o.lamp ?? '#ffc22e') },
    uAO: { value: o.ao ?? 3 },
    uBase: { value: o.base ?? 0 },
  };
  mat.userData.u = u;
  const defs = {};
  if (o.plan) defs.PLAN = 1;
  if (o.edges !== false) defs.EDGES = 1;
  if (o.glow) defs.GLOW = 1;
  if (o.windows) defs.WINDOWS = 1;
  mat.defines = { ...mat.defines, ...defs };
  mat.customProgramCacheKey = () => Object.keys(defs).join();
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, G, u);
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vW; varying vec3 vWN; varying vec2 vU;
         #ifdef GLOW
           attribute float aLit; varying float vLit;
         #endif`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
         vec4 wp_ = vec4(transformed, 1.0); vec3 wn_ = objectNormal;
         #ifdef USE_INSTANCING
           wp_ = instanceMatrix * wp_; wn_ = mat3(instanceMatrix) * wn_;
         #endif
         vW = (modelMatrix * wp_).xyz; vWN = normalize(mat3(modelMatrix) * wn_); vU = uv;
         #ifdef GLOW
           vLit = aLit;
         #endif`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vW; varying vec3 vWN; varying vec2 vU;
         #ifdef GLOW
           varying float vLit;
         #endif
         uniform float uPanel, uWindows, uEmit, uAO, uBase, uLit, uTime;
         uniform vec3 uLamp;
         ${AIR}${DRAWING}
         float vnoise(vec2 p) {
           vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
           return mix(mix(hash12(i), hash12(i + vec2(1,0)), f.x), mix(hash12(i + vec2(0,1)), hash12(i + vec2(1,1)), f.x), f.y);
         }
         float gridLine(vec2 p, float w) {
           vec2 f = fwidth(p) + 1e-5; vec2 g = abs(fract(p - 0.5) - 0.5) / f;
           return (1.0 - smoothstep(w - 0.5, w + 0.5, min(g.x, g.y))) * (1.0 - smoothstep(0.25, 0.7, max(f.x, f.y)));
         }`,
      )
      .replace(
        '#include <opaque_fragment>',
        `
         vec3 n_ = normalize(vWN);
         vec3 an = abs(n_);
         vec2 face = an.y > 0.6 ? vW.xz : (an.x > an.z ? vW.zy : vW.xy);
         // Cast surface: broad staining plus fine grain.
         float stain = vnoise(face * 0.35) * 0.6 + vnoise(face * 1.7 + 9.0) * 0.4;
         float grain = vnoise(face * 14.0);
         outgoingLight *= 0.93 + stain * 0.1 + (grain - 0.5) * 0.035;
         if (uPanel > 0.0 && an.y < 0.6) {
           float j = gridLine(face / vec2(uPanel, uPanel * 0.5), 0.6);
           outgoingLight *= 1.0 - j * 0.16;
         }
         // Contact darkening near the ground, and light bouncing back up off it.
         if (an.y < 0.6) outgoingLight *= mix(0.62, 1.0, smoothstep(0.0, uAO, vW.y - uBase));
         float lamp = uEmit;
         #ifdef GLOW
           lamp = max(lamp, vLit);
         #endif
         #ifdef WINDOWS
           if (an.y < 0.5) {
             float along = dot(vW.xz, vec2(-n_.z, n_.x));
             vec2 cell = vec2(along / 0.92, (vW.y - uBase) / 1.05);
             vec2 id = floor(cell), c = fract(cell);
             float seed = hash12(id + floor(n_.xz * 7.0) * 13.0);
             vec2 px = fwidth(cell);
             float open = step(1.0, id.y) * step(id.y, 3.0) * step(seed, uWindows);
             vec2 e = smoothstep(vec2(0.3, 0.2) - px, vec2(0.3, 0.2) + px, c) * smoothstep(vec2(0.3, 0.2) - px, vec2(0.3, 0.2) + px, 1.0 - c);
             float w = e.x * e.y * open;
             float on = step(hash12(id + 4.7), uLit) ;
             float bar = max(1.0 - smoothstep(0.018, 0.018 + px.x, abs(c.x - 0.5)), 1.0 - smoothstep(0.018, 0.018 + px.y, abs(c.y - 0.58)));
             float reveal = 1.0 - 0.45 * smoothstep(0.74, 0.8, c.y);
             vec3 pane = mix(outgoingLight * 0.22, uLamp * (0.72 + 0.4 * hash12(id + 1.3)) * (1.15 - 0.45 * c.y) * reveal, on);
             pane = mix(pane, outgoingLight * 0.3, bar * (1.0 - smoothstep(0.03, 0.09, px.x)));
             outgoingLight = mix(outgoingLight, pane, w);
           }
         #endif
         outgoingLight = mix(outgoingLight, uLamp * 1.05, clamp(lamp, 0.0, 1.0));

         vec3 toP = vW - cameraPosition; float dist = length(toP); vec3 dir = toP / dist;
         float lowAir = 1.0 + 0.8 * exp(-max(vW.y, 0.0) * 0.16);
         float air = 1.0 - exp(-pow(dist * uDensity * lowAir, 1.45));
         vec3 airC = airColor(dir);
         outgoingLight = mix(outgoingLight, airC, air);

         vec2 dm = drawingMask(vW);
         if (dm.x > 0.0) {
           float line = 0.0;
           #ifdef PLAN
             line = max(gridLine(vW.xz, 0.5) * 0.16, gridLine(vW.xz / 5.0, 0.6) * 0.34);
           #else
             line = an.y > 0.6 ? 0.0 : gridLine(vec2(face.x + face.y * 0.0, face.y * 2.0), 0.4) * 0.12;
           #endif
           #ifdef EDGES
             vec2 fu = fwidth(vU) + 1e-6; vec2 eu = min(vU, 1.0 - vU) / fu;
             line = max(line, 1.0 - smoothstep(0.7 * uPx, 1.7 * uPx, min(eu.x, eu.y)));
           #endif
           vec3 sheet = mix(uFog, uLine, 0.012);
           vec3 drawn = mix(sheet, uLine, line * (1.0 - air * 0.85));
           drawn = mix(drawn, uLamp, clamp(lamp, 0.0, 1.0) * 0.9);
           outgoingLight = mix(outgoingLight, drawn, dm.x);
         }
         outgoingLight = mix(outgoingLight, uLine, dm.y * 0.8);
         outgoingLight *= 1.0 + (hash12(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * 0.07;
         #include <opaque_fragment>`,
      )
      .replace('#include <fog_fragment>', '');
  };
  return mat;
}

/** Lines that exist only inside the drawing. For geometry without box UVs. */
export function drawingLines() {
  return new THREE.ShaderMaterial({
    uniforms: { ...G, uAlways: { value: 0 } },
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; gl_Position.z -= 0.0006 * gl_Position.w; }`,
    fragmentShader: `varying vec3 vW; uniform float uAlways; ${DRAWING}
      void main(){ float m = max(drawingMask(vW).x, uAlways); if (m < 0.02) discard; gl_FragColor = vec4(uLine, m); 
      #include <colorspace_fragment>
      }`,
  });
}

export function skyDome() {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 20),
    new THREE.ShaderMaterial({
      uniforms: G,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false,
      vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); }`,
      fragmentShader: `varying vec3 vD; uniform float uTime; ${AIR}${DRAWING}
        void main(){
          vec3 d = normalize(vD);
          vec3 c = mix(airColor(d), uTop, smoothstep(0.0, 0.55, d.y));
          float disc = smoothstep(0.99955, 0.9998, dot(d, uSunDir)) * uGlowAmt;
          c = mix(c, uGlow * 1.25, clamp(disc, 0.0, 1.0));
          vec2 dm = drawingMask(vec3(uBuilt.x, 0.0, uBuilt.y) + vec3(9999.0, 0.0, 0.0));
          c = mix(c, mix(uFog, uLine, 0.012), dm.x);
          c = mix(c, uLine, dm.y * 0.8);
          c *= 1.0 + (hash12(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * 0.07;
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return mesh;
}
