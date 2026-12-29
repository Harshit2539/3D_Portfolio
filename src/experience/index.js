import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { choreograph } from './choreography.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

function hasWebGL() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

const UI = 'a, button, input, textarea, summary, label, [data-ui]';

/**
 * Connects the page to the 3D world: one scroll position, one clock.
 * React renders the content; everything that moves is driven from here.
 */
export function startExperience({ root, canvas, onStep }) {
  const html = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const lite = coarse || innerWidth < 820;
  const webgl = hasWebGL();
  const stop = new AbortController();
  const on = (target, type, fn, opts) => target.addEventListener(type, fn, { signal: stop.signal, passive: true, ...opts });
  let world = null;
  let dead = false;
  html.classList.toggle('reduced', reduced);
  html.classList.toggle('no-gl', !webgl);

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const lenis = new Lenis({ duration: 1.25, smoothWheel: !reduced, syncTouch: false, anchors: false });
  lenis.on('scroll', ScrollTrigger.update);

  const sectionEls = [...root.querySelectorAll('[data-section]')];
  const stageOf = (el) => el.querySelector(':scope > .stage');
  let metrics = {};
  let stageH = innerHeight;

  function measure() {
    stageH = stageOf(sectionEls[0]).offsetHeight;
    metrics = {};
    sectionEls.forEach((el) => {
      const top = el.getBoundingClientRect().top + scrollY;
      metrics[el.dataset.section] = { top, run: Math.max(1, el.offsetHeight - stageH) };
    });
    world?.resize(canvas.clientWidth, canvas.clientHeight);
    world?.layout(metrics, stageH);
    world?.frame(0);
  }

  const go = (id, at = 0) => {
    const m = metrics[id];
    if (!m) return;
    lenis.scrollTo(m.top + m.run * at + 1, { immediate: reduced, duration: 1.6, force: true });
  };

  // Which section the reader is in decides the interface colour.
  let section = '';
  function track() {
    const mid = scrollY + stageH * 0.5;
    let now = sectionEls[0];
    for (const el of sectionEls) if (metrics[el.dataset.section].top <= mid) now = el;
    if (now.dataset.section !== section) {
      section = now.dataset.section;
      html.dataset.scene = section;
      onStep({ section });
    }
  }

  const inSteps = (id, n) => {
    const m = metrics[id];
    const p = Math.min(0.9999, Math.max(0, (scrollY - m.top) / m.run));
    return Math.floor(p * n);
  };

  const labelEls = [...root.querySelectorAll('[data-room]')];
  let slow = 0;
  let frames = 0;
  const tick = (time, delta) => {
    lenis.raf(time * 1000);
    const floor = inSteps('skills', 6);
    const relief = inSteps('field', 4);
    onStep({ floor, relief });
    track();
    if (!world) return;
    world.state.scroll = scrollY;
    world.state.floor = floor;
    world.state.relief = relief;
    // Resolution follows the device: step down when frames run long.
    frames++;
    if (frames > 60) {
      if (delta > 24) slow++;
      if (frames % 45 === 0) {
        if (slow > 24) world.setQuality(0.82);
        slow = 0;
      }
    }
    world.frame(Math.min(delta, 100) / 1000);
    const labels = world.labels();
    labelEls.forEach((el, i) => {
      const l = labels?.[i];
      el.style.opacity = l ? l.k : 0;
      if (l) el.style.transform = `translate(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px) translate(-50%, -50%)`;
    });
  };

  const setPointer = (e) => {
    if (!world) return;
    const s = world.state;
    s.px.set(e.clientX, e.clientY);
    s.pointer.set((e.clientX / canvas.clientWidth) * 2 - 1, 1 - (e.clientY / canvas.clientHeight) * 2);
    s.lensTo = e.target.closest?.(UI) ? 0 : 1;
  };
  on(window, 'pointermove', setPointer);
  on(window, 'pointerdown', setPointer);
  on(document, 'pointerleave', () => world && (world.state.lensTo = 0));
  on(window, 'pointerup', (e) => coarse && world && e.pointerType !== 'mouse' && (world.state.lensTo = 0));
  on(window, 'pointercancel', () => world && (world.state.lensTo = 0));
  on(window, 'click', (e) => {
    if (!world || e.target.closest?.(UI)) return;
    const f = world.pick();
    if (f >= 0) go('skills', (f + 0.5) / 6);
  });
  on(root, 'click', (e) => {
    const a = e.target.closest?.('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    const id = a.getAttribute('href').slice(1);
    const el = document.getElementById(id);
    if (!el) return;
    go(el.dataset.section);
    history.replaceState(null, '', `#${id}`);
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }, { passive: false });

  const story = choreograph({ gsap, ScrollTrigger, SplitText, root, reduced });

  let width = innerWidth;
  let timer = 0;
  on(window, 'resize', () => {
    clearTimeout(timer);
    // Phones fire resize when the address bar moves; only a real change needs a new layout.
    timer = setTimeout(() => {
      if (coarse && innerWidth === width) return;
      width = innerWidth;
      ScrollTrigger.refresh();
    }, 160);
  });
  ScrollTrigger.addEventListener('refresh', measure);
  measure();
  track();
  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(tick);
  document.fonts?.ready.then(() => !dead && ScrollTrigger.refresh());

  const hashEl = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
  const deep = !!hashEl?.dataset.section;
  const opening = () => {
    html.classList.add('ready');
    if (deep || reduced || !world) {
      if (world) world.state.intro = 1;
      story.open(true);
      if (deep) go(hashEl.dataset.section);
      return;
    }
    gsap.to(world.state, { intro: 1, duration: 4.4, ease: 'power1.inOut', delay: 0.15 });
    story.open(false);
  };

  if (webgl) {
    import('../world/index.js')
      .then(async ({ createWorld }) => {
        if (dead) return;
        world = createWorld({ canvas, lite, reduced });
        measure();
        world.state.scroll = scrollY;
        world.frame(0.016);
        opening();
        on(canvas, 'webglcontextlost', (e) => {
          e.preventDefault();
          html.classList.add('no-gl');
          world = null;
        }, { passive: false });
        await new Promise((r) => setTimeout(r, deep ? 0 : 5200));
        if (!dead) world?.warm();
      })
      .catch((err) => {
        console.warn('3D scene unavailable, showing the page without it.', err);
        html.classList.add('no-gl');
        opening();
      });
  } else opening();

  if (import.meta.env.DEV) window.__world = () => world;

  return {
    go,
    hold: (v) => {
      if (world) world.state.holdTo = v ? 1 : 0;
      html.classList.toggle('drawing', v);
    },
    destroy() {
      dead = true;
      stop.abort();
      clearTimeout(timer);
      gsap.ticker.remove(tick);
      ScrollTrigger.removeEventListener('refresh', measure);
      story.revert();
      lenis.destroy();
      world?.dispose();
    },
  };
}
