(() => {
  'use strict';
  const nav = document.querySelector('.navbar[aria-label="Ana menü"]');
  if (!nav) return;
  const menu = nav.querySelector('#site-nav-links');
  const toggle = nav.querySelector('.nav-toggle');
  const mobile = matchMedia('(max-width: 900px)');
  const dropdowns = [...nav.querySelectorAll('.nav-drop')];
  const closeDropdowns = () => dropdowns.forEach(drop => {
    drop.classList.remove('open');
    drop.querySelector('.nav-drop-btn').setAttribute('aria-expanded', 'false');
  });
  const setMenu = open => {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
  };
  const close = () => { closeDropdowns(); setMenu(false); };
  function sync() {
    const path = location.pathname.replace(/\/index(?:\.php)?$/, '/').replace(/\.php$/, '').replace(/\/+$/, '') || '/';
    const target = path === '/' && location.hash === '#games' ? '/#games' : path;
    for (const link of menu.querySelectorAll(':scope > a')) {
      const current = link.getAttribute('href') === target;
      link.classList.toggle('active', current);
      if (current) link.setAttribute('aria-current', target === '/#games' ? 'location' : 'page');
      else link.removeAttribute('aria-current');
    }
    close();
  }
  toggle.addEventListener('click', () => {
    closeDropdowns();
    setMenu(!menu.classList.contains('open'));
  });
  for (const drop of dropdowns) {
    const btn = drop.querySelector('.nav-drop-btn');
    btn.addEventListener('click', () => {
      const opening = !drop.classList.contains('open');
      if (!menu.contains(btn)) setMenu(false);
      closeDropdowns();
      if (opening) {
        drop.classList.add('open');
        btn.setAttribute('aria-expanded','true');
      }
    });
    btn.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown') return;
      event.preventDefault();
      if (!drop.classList.contains('open')) btn.click();
      drop.querySelector('a')?.focus();
    });
  }
  document.addEventListener('click', event => {
    if (!nav.contains(event.target) || event.target.closest('a')) close();
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target)) { close(); return; }
    if (!event.target.closest('.nav-drop')) closeDropdowns();
    if (event.target.closest('.nav-account') && menu.classList.contains('open')) setMenu(false);
  });
  nav.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const active = nav.querySelector('.nav-drop.open');
    if (active) {
      event.stopPropagation();
      closeDropdowns();
      active.querySelector('button').focus();
    } else if (menu.classList.contains('open')) {
      close();
      toggle.focus();
    }
  });
  for (const name of ['pav:navigate','popstate','hashchange','pageshow']) window.addEventListener(name, sync);
  mobile.addEventListener?.('change', close);
  sync();
})();
