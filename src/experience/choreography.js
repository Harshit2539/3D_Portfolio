/**
 * Type and interface motion. One vocabulary throughout: lines rise out of a
 * mask when they arrive and leave upwards, always tied to scroll.
 */
export function choreograph({ gsap, SplitText, root, reduced }) {
  const $ = (s, el = root) => el.querySelector(s);
  const $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const rise = reduced ? { opacity: 0 } : { yPercent: 130 };
  const settle = reduced ? { opacity: 1 } : { yPercent: 0 };
  const leave = reduced ? { opacity: 0 } : { yPercent: -130 };
  const narrow = matchMedia('(max-width: 860px), (max-aspect-ratio: 85/100)').matches;
  let openHero = null;

  const ctx = gsap.context(() => {
    const split = (el) =>
      new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'ln', aria: 'none' }).lines;

    // Hero copy waits for the building to stand.
    const heroLines = $$('.hero [data-lines]').flatMap(split);
    gsap.set(heroLines, rise);
    gsap.set('.hero [data-fade]', { opacity: 0 });
    openHero = (now) => {
      gsap.to(heroLines, { ...settle, duration: now ? 0.4 : 1.2, stagger: 0.08, ease: 'power4.out', delay: now ? 0 : 3.1 });
      gsap.to('.hero [data-fade], .nav, .hold', { opacity: 1, duration: 0.9, delay: now ? 0 : 3.5 });
    };
    gsap.to('.hero .stage-in', {
      opacity: 0, y: reduced ? 0 : -60, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=55%', scrub: true },
    });

    // Between rooms the words clear out, so each cut happens on pure colour.
    $$('.scene').forEach((el, i, all) => {
      const stage = $('.stage', el);
      const st = (start, end) => ({ trigger: el, start, end, scrub: true });
      if (i > 1) gsap.fromTo(stage, { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: st('top 52%', 'top 12%') });
      if (i > 0) gsap.fromTo(stage, { opacity: 1 }, { opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: st('bottom bottom', i === all.length - 1 ? 'bottom 50%' : 'bottom 76%') });
    });

    // About: three statements pass one after another.
    const about = $('.about');
    const tl = gsap.timeline({ scrollTrigger: { trigger: about, start: 'top 45%', end: 'bottom bottom', scrub: reduced ? true : 0.6 } });
    $$('.beat', about).forEach((el, i, all) => {
      const lines = split(el);
      tl.fromTo(lines, rise, { ...settle, stagger: 0.12, duration: 0.7, ease: 'power3.out' }, i * 2.4);
      if (i < all.length - 1) tl.to(lines, { ...leave, stagger: 0.06, duration: 0.5, ease: 'power2.in' }, i * 2.4 + 1.75);
    });
    tl.fromTo('.facts > div', { opacity: 0, y: reduced ? 0 : 30 }, { opacity: 1, y: 0, stagger: 0.12, duration: 0.5 }, 5.5);
    tl.to({}, { duration: 0.8 });

    // Projects: title arrives, summary gives way to detail.
    $$('.project').forEach((el) => {
      const title = split($('h3', el));
      const st = { trigger: el, start: 'top 55%', end: 'bottom bottom', scrub: reduced ? true : 0.5 };
      const t = gsap.timeline({ scrollTrigger: st });
      if (!reduced) t.fromTo($('h3', el), { fontStretch: '62%' }, { fontStretch: narrow ? '100%' : '118%', duration: 1.6, ease: 'power2.out' }, 0);
      t.fromTo(title, rise, { ...settle, duration: 0.8, ease: 'power3.out' }, 0)
        .fromTo($('.sum', el), { autoAlpha: 0, y: reduced ? 0 : 40 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.5)
        .to($('.sum', el), { autoAlpha: 0, y: reduced ? 0 : -40, duration: 0.4 }, 3)
        .fromTo($$('.more > li', el), { autoAlpha: 0, y: reduced ? 0 : 40 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.22 }, 3.4)
        .to({}, { duration: 1 });
    });

    // Journey: each landing brings its own card of text.
    const j = $('.journey');
    const stops = $$('.stop', j);
    const jt = gsap.timeline({ scrollTrigger: { trigger: j, start: 'top 45%', end: 'bottom bottom', scrub: reduced ? true : 0.5 } });
    stops.forEach((el, i) => {
      const at = i * 3;
      const lines = split($('h3', el));
      jt.set(el, { visibility: 'visible' }, at)
        .fromTo(lines, rise, { ...settle, duration: 0.6, ease: 'power3.out' }, at)
        .fromTo($$('p, li', el), { opacity: 0, y: reduced ? 0 : 24 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.08 }, at + 0.2);
      if (i < stops.length - 1) {
        jt.to(el.children, { opacity: 0, y: reduced ? 0 : -40, duration: 0.45, stagger: 0.03 }, at + 2.3).set(el, { visibility: 'hidden' }, at + 2.9);
      }
    });
    jt.to({}, { duration: 0.9 });

    // Everything else: headings and rows that rise as they enter.
    $$('[data-rise]').forEach((el) => {
      gsap.from(split(el), { ...rise, duration: 1.1, stagger: 0.09, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    $$('[data-rows]').forEach((el) => {
      gsap.from(el.children, { opacity: 0, y: reduced ? 0 : 36, duration: 0.9, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 84%' } });
    });
    if (!reduced) {
      gsap.fromTo('.contact h2', { fontStretch: '62%' }, {
        fontStretch: '125%', ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top 80%', end: 'top -40%', scrub: 0.5 },
      });
    }
  }, root);

  return { open: (now) => openHero(now), revert: () => ctx.revert() };
}
