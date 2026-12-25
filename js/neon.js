(() => {
 'use strict';
 const root = document.documentElement;
 const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
 const saveData = Boolean(navigator.connection?.saveData);
 const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
 if (!reduced && 'IntersectionObserver' in window) root.classList.add('nx-js');

 // Staggered reveal for anything marked .nx-reveal (siblings get increasing delays).
 if (root.classList.contains('nx-js')) {
  const io = new IntersectionObserver(entries => entries.forEach(entry => {
   if (!entry.isIntersecting) return;
   entry.target.classList.add('is-in');
   io.unobserve(entry.target);
  }), {threshold: 0, rootMargin: '0px 0px 15% 0px'}); // start before it enters the screen, so fast scrolling never shows empty space
  document.querySelectorAll('[data-nx-stagger]').forEach(group => {
   [...group.children].forEach((child, i) => { child.classList.add('nx-reveal'); child.style.setProperty('--d', (Math.min(i % 3, 2) * 0.06) + 's'); });
  });
  document.querySelectorAll('.nx-reveal').forEach(el => io.observe(el));
 }

 // Cursor spotlight on cards, gentle 3D tilt on game cards, magnetic hero buttons.
 if (finePointer && !reduced) {
  let tilted = null;
  document.addEventListener('pointermove', event => {
   const card = event.target.closest?.('.nx-spot');
   if (tilted && tilted !== card) { tilted.style.removeProperty('--rx'); tilted.style.removeProperty('--ry'); tilted = null; }
   if (card) {
    const r = card.getBoundingClientRect();
    const px = event.clientX - r.left, py = event.clientY - r.top;
    card.style.setProperty('--mx', px + 'px');
    card.style.setProperty('--my', py + 'px');
    if (card.classList.contains('studio-game')) {
     card.style.setProperty('--rx', ((0.5 - py / r.height) * 6).toFixed(2) + 'deg');
     card.style.setProperty('--ry', ((px / r.width - 0.5) * 8).toFixed(2) + 'deg');
     tilted = card;
    }
   }
   const magnet = event.target.closest?.('.nx-hero .studio-actions > a');
   document.querySelectorAll('.nx-hero .studio-actions > a').forEach(btn => {
    if (btn !== magnet) { btn.style.transform = ''; return; }
    const r = btn.getBoundingClientRect();
    btn.style.transform = `translate(${((event.clientX - r.left - r.width / 2) * 0.18).toFixed(1)}px,${((event.clientY - r.top - r.height / 2) * 0.25).toFixed(1)}px)`;
   });
  }, {passive: true});
 }

 // Stats count up the first time they scroll into view.
 const counters = document.querySelectorAll('.nx-stats strong');
 if (counters.length && 'IntersectionObserver' in window && !reduced) {
  const run = el => {
   const m = el.textContent.match(/^(\d+)(.*)$/);
   if (!m) return;
   const end = +m[1], tail = m[2], t0 = performance.now();
   const step = now => { const k = Math.min(1, (now - t0) / 1100); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + tail; if (k < 1) requestAnimationFrame(step); };
   requestAnimationFrame(step);
  };
  const co = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { run(e.target); co.unobserve(e.target); } }));
  counters.forEach(el => co.observe(el));
 }

 // Thin scroll progress line under the navbar.
 if (document.querySelector('.navbar')) {
  const bar = document.createElement('div');
  bar.className = 'nx-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  let ticking = false, max = 1;
  const measure = () => { max = Math.max(1, document.documentElement.scrollHeight - innerHeight); };
  const paint = () => { bar.style.transform = `scaleX(${Math.min(1, scrollY / max).toFixed(4)})`; ticking = false; };
  measure(); paint();
  addEventListener('resize', measure, {passive: true});
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, {passive: true});
 }

 // FAQ: category filter + smooth open/close.
 document.addEventListener('click', event => {
  const chip = event.target.closest('[data-faq-filter]');
  if (chip) {
   const cat = chip.dataset.faqFilter;
   chip.parentElement.querySelectorAll('[data-faq-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === chip)));
   document.querySelectorAll('.nx-faq-item').forEach(item => { item.hidden = cat !== 'all' && item.dataset.cat !== cat; });
   return;
  }
  const summary = event.target.closest('.nx-faq-item > summary');
  if (!summary || reduced) return;
  const item = summary.parentElement, body = item.querySelector('.nx-faq-a');
  if (!body || !body.animate) return;
  event.preventDefault();
  if (item.open) {
   body.animate([{height: body.offsetHeight + 'px', opacity: 1}, {height: '0px', opacity: 0}], {duration: 280, easing: 'cubic-bezier(.2,.75,.2,1)'}).onfinish = () => { item.open = false; };
  } else {
   item.open = true;
   body.animate([{height: '0px', opacity: 0}, {height: body.offsetHeight + 'px', opacity: 1}], {duration: 380, easing: 'cubic-bezier(.2,.75,.2,1)'});
  }
 });

 // Hero headline entrance.
 const hero = document.querySelector('.nx-hero');
 if (hero) requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-ready')));
})();
