// GSAP motion: one entrance after the welcome screen, then quiet reveals while scrolling.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const q = s => gsap.utils.toArray(s);

  // entrance: nav items drop in, hero text rises in turn, the ID card swings down on its strap
  const intro = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
    .from('nav > *', { y: -24, opacity: 0, duration: .6, stagger: .12 })
    .from('.hero .intro-text > *', { y: 30, opacity: 0, duration: .8, stagger: .1 }, '-=.3')
    .from('.lanyard', { y: -180, opacity: 0, duration: 1.2, ease: 'bounce.out' }, '-=.9');
  const welcome = document.getElementById('intro');
  if (!welcome) intro.play();
  else new MutationObserver((_, o) => { if (!welcome.isConnected) { o.disconnect(); intro.play(); } })
    .observe(document.body, { childList: true });

  // section headings slide up
  q('section h2').forEach(el => gsap.from(el, {
    y: 40, opacity: 0, duration: .8, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 90%', once: true }
  }));

  // groups appear one after another as they enter the screen
  const batch = (sel, extra = {}) => {
    const els = q(sel);
    if (!els.length) return;
    gsap.set(els, { opacity: 0, y: 40, ...extra.from });
    ScrollTrigger.batch(els, {
      start: 'top 92%', once: true,
      onEnter: b => gsap.to(b, { opacity: 1, y: 0, scale: 1, duration: .7, stagger: .1, ease: 'power3.out', overwrite: true })
    });
  };
  batch('.about > div > p');
  batch('.stats li');
  batch('.grid article');
  batch('.contact > p, .contact form');
  batch('.round', { from: { y: 0, scale: .85 } });

  // layout shifts after fonts, images and tab changes
  addEventListener('load', () => ScrollTrigger.refresh());
  document.querySelectorAll('[role=tab]').forEach(t => t.addEventListener('click', () => setTimeout(() => ScrollTrigger.refresh(), 50)));
})();
