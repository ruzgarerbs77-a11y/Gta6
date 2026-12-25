(() => {
  'use strict';
  const root = document.querySelector('.pav-feature');
  if (!root) return;
  const slides = [...root.querySelectorAll('.pav-slide')];
  const choices = [...root.querySelectorAll('[data-pav-slide]')];
  const switcher = root.querySelector('.pav-switch');
  let active = 0;
  function selectSlide(i) {
    active = (i + slides.length) % slides.length;
    slides.forEach((item, idx) => {
      item.hidden = idx !== active;
      choices[idx].setAttribute('aria-pressed',String(idx === active));
    });
  }
  for (const btn of choices) {
    btn.addEventListener('click', () => selectSlide(Number(btn.dataset.pavSlide)));
  }
  for (const btn of switcher.querySelectorAll('[data-pav-step]')) {
    btn.addEventListener('click', () => selectSlide(active + Number(btn.dataset.pavStep)));
  }
  switcher.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    selectSlide(active + (e.key === 'ArrowRight' ? 1 : -1));
    choices[active].focus();
  });
  let start;
  root.addEventListener('touchstart', e => {
    start = e.touches.length === 1 && !e.target.closest('a,button') ? e.touches[0] : null;
  }, {passive:true});
  root.addEventListener('touchend', e => {
    if (!start || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(54, 1.8 * Math.abs(dy))) selectSlide(active + (dx > 0 ? -1 : 1));
  }, {passive:true});
  switcher.hidden = false;

  for (const btn of root.querySelectorAll('[data-pav-help]')) {
    const dialog = document.getElementById('pav-help-' + btn.dataset.pavHelp);
    if (!dialog?.showModal) continue;
    btn.hidden = false;
    const copy = dialog.querySelector('[data-pav-copy]');
    const field = dialog.querySelector('input');
    btn.addEventListener('click', () => {
      copy.textContent = 'Bağlantıyı kopyala';
      field.hidden = true;
      dialog.showModal();
    });
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
    copy.addEventListener('click', async () => {
      const href = dialog.querySelector('.pav-start').href;
      try {
        await navigator.clipboard.writeText(href);
        copy.textContent = 'Kopyalandı ✓';
      } catch {
        field.value = href;
        field.hidden = false;
        field.focus();
        field.select();
      }
    });
  }

  const tools = document.querySelector('.pav-tools');
  const filters = [...tools.querySelectorAll('[data-pav-filter]')];
  const search = tools.querySelector('input');
  const count = document.getElementById('pav-count');
  const empty = document.getElementById('pav-empty');
  const normalize = value => value.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
  const games = [...document.querySelectorAll('[data-pav-kind]')].map(el => ({
    el, name: normalize(el.dataset.search), kind:el.dataset.pavKind
  }));
  const list=document.querySelector('#pav-list');
  let selected='all', favorites=[], recent=[];
  document.addEventListener('pav:personal',e=>{
    favorites=e.detail.favorites;
    recent=e.detail.recent;
    update();
  });
  function update(key = selected) {
    if(selected==='last'||key==='last'){
      const ordered=key==='last'?[...games].sort((a,b)=>recent.indexOf(a.el.dataset.slug)-recent.indexOf(b.el.dataset.slug)):games;
      // Reorder in the document so keyboard order matches the visible cards.
      ordered.forEach(({el},i)=>{if(list.children[i]!==el)list.insertBefore(el,list.children[i]||null);});
    }
    selected = key;
    const query = normalize(search.value);
    let total = 0;
    for (const {el,name,kind} of games) {
      const visible = ((key==='fav' && favorites.includes(el.dataset.slug)) || (key==='last' && recent.includes(el.dataset.slug)) || key === 'all' || key === kind || (key === 'web' && kind==='pc')) && name.includes(query);
      el.hidden = !visible;
      if (visible) total++;
    }
    for (const btn of filters) btn.setAttribute('aria-pressed', String(btn.dataset.pavFilter === key));
    count.textContent = String(total);
    empty.hidden = total !== 0;
    if(!total)empty.querySelector('p').textContent=query?'Bu aramaya uygun oyun bulunamadı.':key==='fav'?'Favorilerine oyun eklemek için karttaki kalbe dokun.':key==='last'?'Bu tarayıcıda açtığın oyunlar burada görünecek.':'Bu kategoride henüz oyun yok.';
  }
  for (const btn of filters) btn.addEventListener('click', () => update(btn.dataset.pavFilter));
  search.addEventListener('input', () => update());
  empty.querySelector('button').addEventListener('click', () => {
    search.value = '';
    update('all');
    filters[0].focus();
  });
  tools.hidden = false;
  window.addEventListener('pageshow', () => update());
  update();
})();
