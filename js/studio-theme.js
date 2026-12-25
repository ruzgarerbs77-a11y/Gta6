(() => {
 'use strict';
 const motionPreference = matchMedia('(prefers-reduced-motion:reduce)');
 const connection = navigator.connection;
 const syncGlobalMotion = () => document.documentElement.classList.toggle('studio-motion-paused', document.hidden || motionPreference.matches || Boolean(connection?.saveData));
 document.addEventListener('visibilitychange', syncGlobalMotion);
 window.addEventListener('pageshow', syncGlobalMotion);
 motionPreference.addEventListener?.('change', syncGlobalMotion);
 connection?.addEventListener?.('change', syncGlobalMotion);
 syncGlobalMotion();
 if ('IntersectionObserver' in window) {
  const motionObserver = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle('studio-effects-paused', !entry.isIntersecting)), {rootMargin:'40px'});
  document.querySelectorAll('.studio-hero,.studio-community').forEach(el => motionObserver.observe(el));
 }
 if (document.querySelector('.navbar')) {
  let scheduled = false;
  const updateScroll = () => { document.body.classList.toggle('studio-scrolled', window.scrollY > 20); scheduled = false; };
  window.addEventListener('scroll', () => { if (!scheduled) { scheduled = true; requestAnimationFrame(updateScroll); } }, {passive:true});
  updateScroll();
 }
 document.addEventListener('click',event=>{
  document.querySelectorAll('.nav-drop.open').forEach(drop=>{if(!drop.contains(event.target)){drop.classList.remove('open');drop.querySelector('button')?.setAttribute('aria-expanded','false')}});
  const filter=event.target.closest('[data-project-filter]');
  if(filter){const panel=filter.closest('.studio-projects-panel');panel.querySelectorAll('[data-project-filter]').forEach(button=>button.setAttribute('aria-pressed',String(button===filter)));let total=0;panel.querySelectorAll('[data-project-state]').forEach(item=>{item.hidden=filter.dataset.projectFilter!=='all'&&item.dataset.projectState!==filter.dataset.projectFilter;if(!item.hidden)total++});panel.querySelector('[data-project-empty]').hidden=total>0;}
  const pause=event.target.closest('[data-review-pause]');if(pause){const paused=pause.closest('.studio-community').classList.toggle('is-paused');pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?'Yorumları hareket ettir':'Hareketi durdur';}
 });
 document.addEventListener('keydown',event=>{if(event.key==='Escape'){document.querySelector('.nav-links.open')?.classList.remove('open');const toggle=document.querySelector('.nav-toggle');toggle?.setAttribute('aria-expanded','false');toggle?.setAttribute('aria-label','Menüyü aç')}});
 if(!motionPreference.matches&&!connection?.saveData&&'IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('studio-enter');observer.unobserve(entry.target)}}),{threshold:.08});document.querySelectorAll('.studio-heading,.studio-project,.studio-panel').forEach(el=>observer.observe(el));}
})();
