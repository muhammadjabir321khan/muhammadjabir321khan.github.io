(() => {
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('y').textContent = new Date().getFullYear();

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 });
  document.querySelectorAll('.rv').forEach((el, i) => { el.style.setProperty('--d', (i % 3) * .08 + 's'); io.observe(el); });

  if (!rm && matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.tilt').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--ry', (x - .5) * 10 + 'deg'); c.style.setProperty('--rx', (.5 - y) * 10 + 'deg');
        c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });

    // Hero depth parallax: one rAF per input event, no idle loop
    const layers = [...document.querySelectorAll('.hero [data-d]')];
    let mx = 0, my = 0, sy = 0, queued = false;
    const draw = () => { queued = false; layers.forEach(l => { const d = +l.dataset.d; l.style.transform = `translate3d(${mx * d * 24}px,${my * d * 24 - sy * d * .08}px,0)`; }); };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; ask(); });
    addEventListener('scroll', () => { sy = scrollY; ask(); }, { passive: true });
  }

  // Scroll progress bar and active nav link
const bar = document.querySelector('.progress');
const links = [...document.querySelectorAll('.top nav a')];
const secs = links.map(a => document.querySelector(a.getAttribute('href')));
const onScroll = () => {
const h = document.documentElement.scrollHeight - innerHeight;
bar.style.setProperty('--p', h > 0 ? scrollY / h : 0);
let cur = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
links.forEach((a, i) => a.classList.toggle('on', i === cur));
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Heading underlines and timeline line draw in on scroll
document.querySelectorAll('h2, .tl').forEach(el => { if (el.tagName === 'H2') el.classList.add('hl'); io.observe(el); });

// Count-up stats
const cio = new IntersectionObserver(es => es.forEach(e => {
if (!e.isIntersecting) return; cio.unobserve(e.target);
if (rm) return;
const el = e.target, end = +el.dataset.count, t0 = performance.now();
const step = t => { const k = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
requestAnimationFrame(step);
}), { threshold: .5 });
document.querySelectorAll('[data-count]').forEach(el => cio.observe(el));

// Typing headline
const ty = document.querySelector('.type');
if (ty && !rm) {
const words = ty.dataset.words.split('|'); let w = 0, n = words[0].length, del = true;
const tick = () => {
const word = words[w];
n += del ? -1 : 1; ty.textContent = word.slice(0, n);
let wait = del ? 35 : 70;
if (!del && n === word.length) { del = true; wait = 1800; }
else if (del && n === 0) { del = false; w = (w + 1) % words.length; wait = 300; }
setTimeout(tick, wait);
};
setTimeout(tick, 2500);
}

// Cursor glow and magnetic buttons
if (!rm && matchMedia('(hover: hover)').matches) {
const g = document.querySelector('.glow');
addEventListener('pointermove', e => { g.style.setProperty('--gx', e.clientX + 'px'); g.style.setProperty('--gy', e.clientY + 'px'); }, { passive: true });
document.querySelectorAll('.btn').forEach(b => {
b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .25}px ${(e.clientY - r.top - r.height / 2) * .35}px`; });
b.addEventListener('pointerleave', () => { b.style.translate = ''; });
});
}

const dlg = document.getElementById('case');
  document.querySelectorAll('[data-case]').forEach(b => b.addEventListener('click', () => {
    const a = b.closest('article');
    dlg.querySelector('.body').innerHTML = '<h3>' + a.querySelector('h3').textContent + '</h3>' + a.querySelector('.cs').innerHTML;
    dlg.showModal();
  }));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();
