// Floating site notice: closing it shrinks it to a bell until the founder posts a new text.
(() => {
  const box = document.getElementById('nx-notice');
  if (!box) return;
  const key = 'nx_notice_' + box.dataset.notice;
  const read = () => { try { return localStorage.getItem(key); } catch (e) { return null; } };
  const write = (v) => { try { localStorage.setItem(key, v); } catch (e) {} };
  const setState = (state) => { box.dataset.state = state; };
  setState(read() === 'min' ? 'min' : 'open');
  box.hidden = false;
  requestAnimationFrame(() => setTimeout(() => box.classList.add('is-in'), 600));
  box.querySelector('[data-notice-close]')?.addEventListener('click', () => { setState('min'); write('min'); });
  box.querySelector('[data-notice-open]')?.addEventListener('click', () => { setState('open'); write('open'); });
})();
