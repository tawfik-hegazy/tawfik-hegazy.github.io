const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- swinging ID card ----------
const swing = $('swing');
if (!calm) {
  let angle = 12, speed = 0, held = false, last = 0;
  const frame = now => {
    const dt = Math.min((now - last) / 16.7 || 1, 3);
    last = now;
    if (!held) {
      speed = (speed - angle * .006 * dt) * Math.pow(.985, dt);
      angle += speed * dt;
    }
    swing.style.rotate = `${angle}deg`;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  swing.addEventListener('pointerdown', e => { held = true; speed = 0; swing.setPointerCapture(e.pointerId); });
  swing.addEventListener('pointermove', e => {
    if (!held) return;
    const box = swing.parentElement.getBoundingClientRect();
    const dx = e.clientX - (box.left + box.width / 2);
    angle = Math.max(-30, Math.min(30, -Math.atan2(dx, e.clientY - box.top) * 180 / Math.PI));
  });
  ['pointerup', 'pointercancel'].forEach(t => swing.addEventListener(t, () => { held = false; }));
}

// ---------- typed line ----------
if (!calm) {
  const words = ['web apps', 'data pipelines', 'robots', 'AI models', 'secure systems'];
  let w = 0, n = words[0].length, step = -1;
  const type = () => {
    n += step;
    $('typed').textContent = words[w].slice(0, n);
    let wait = step < 0 ? 45 : 90;
    if (n === 0) { step = 1; w = (w + 1) % words.length; wait = 250; }
    else if (step > 0 && n === words[w].length) { step = -1; wait = 1600; }
    setTimeout(type, wait);
  };
  setTimeout(type, 2800);
}

// ---------- tabs ----------
const tabs = [...document.querySelectorAll('[role=tab]')];
tabs.forEach(tab => tab.addEventListener('click', () => {
  tabs.forEach(t => {
    t.setAttribute('aria-selected', String(t === tab));
    $(t.getAttribute('aria-controls')).hidden = t !== tab;
  });
}));

// ---------- current section in the menu ----------
const links = [...document.querySelectorAll('nav div a')];
const spy = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle('here', a.hash === `#${e.target.id}`));
}), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('header[id], section[id]').forEach(s => spy.observe(s));

// ---------- contact ----------
$('form').addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(e.target);
  const subject = encodeURIComponent(`Message from ${data.get('name')}`);
  location.href = `mailto:tawfikhegazy.dev@gmail.com?subject=${subject}&body=${encodeURIComponent(data.get('message'))}`;
});

const copy = $('copy');
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('tawfikhegazy.dev@gmail.com');
    copy.textContent = 'Email copied';
  } catch {
    copy.textContent = 'Copy failed, select it above';
  }
  setTimeout(() => { copy.textContent = 'Copy email'; }, 2500);
});

// ---------- welcome screen: remove it even if the animation is throttled; click skips ----------
const intro = $('intro');
intro.addEventListener('click', () => intro.remove());
setTimeout(() => intro.remove(), 2500);
