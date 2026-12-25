(() => {
  'use strict';
  const $=(selector,scope=document)=>scope.querySelector(selector);
  const all=(selector,scope=document)=>[...scope.querySelectorAll(selector)];
  const hub=$('.px-hub');
  if(!hub || !window.HTMLDialogElement) return;
  const profile=$('#px-profile'), details=$('#px-details'), studio=$('#pav-studio');
  const cards=new Map(all('.pav-tile').map(card=>[card.dataset.slug,card]));
  const root='/oyun/pavteam/previews/';
  const smallMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const canHover=matchMedia('(hover:hover) and (pointer:fine)');
  const cacheKey='pav.workshop.3.'+hub.dataset.pxScope;
  const validSlugs=arr=>Array.isArray(arr)?[...new Set(arr.filter(slug=>cards.has(slug)))]:[];
  const themes=['Limon','Turkuaz','Leylak','Şeftali'];
  const portraits=['Kedi','Robot','Kurbağa','Hayalet'];
  const ranks=['Çırak','Kâşif','Geliştirici','Tasarımcı','Usta'];
  const localDate=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'});
  const checkDate=()=>{
    const parts=Object.fromEntries(localDate.formatToParts(new Date()).map(t=>[t.type,t.value]));
    return [parts.year,parts.month,parts.day].join('-');
  };
  let disabled=false;
  function read(){
    let value;
    try { value=JSON.parse(localStorage.getItem(cacheKey)); }
    catch { disabled=true; }
    const s=value && typeof value==='object'?value:{};
    return {
      name:typeof s.name==='string'?s.name.slice(0,22):'',
      portrait:portraits[s.portrait] && Number.isInteger(s.portrait)?s.portrait:0,
      theme:themes[s.theme] && Number.isInteger(s.theme)?s.theme:0,
      favorites:validSlugs(s.favorites),recent:validSlugs(s.recent),
      badges:Array.isArray(s.badges)?s.badges.filter(v=>typeof v==='string').slice(0,8):[],
      points:Number.isSafeInteger(s.points)&&s.points>0?s.points:0,
      day:s.day===checkDate()?s.day:checkDate(),
      done:s.day===checkDate()&&Array.isArray(s.done)?s.done.filter(v=>typeof v==='string').slice(0,3):[]
    };
  }
  let state=read();
  function write(){
    try{localStorage.setItem(cacheKey,JSON.stringify(state));}
    catch{disabled=true;}
    if(disabled)$('#px-save-note').textContent='Tarayıcı depolaması kapalı veya dolu. Atölyedeki son değişiklikler bu sayfada geçerli.';
  }
  const html=(tag,content,cls)=>{
    const node=document.createElement(tag);
    if(content!=null)node.textContent=content;
    if(cls)node.className=cls;
    return node;
  };
  // Four small pixel avatars drawn without external image or profile requests.
  function avatar(kind){
    const c=html('canvas');
    c.width=c.height=16;
    c.setAttribute('aria-hidden','true');
    const ctx=c.getContext('2d');
    const pixel=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
    const dark='#151425', tint=['#f6f4ff','#81deff','#b6f968','#e3baff'][kind];
    pixel(3,5,10,9,tint);pixel(2,6,12,6,tint);
    if(kind===0){
      for(let x of [3,10]){pixel(x,2,3,5,tint);pixel(x+1,3,1,2,'#ffa7aa');}
      pixel(7,10,2,1,'#ff7299'); pixel(3,10,2,1,'#ffa7aa');pixel(11,10,2,1,'#ffa7aa');
    }else if(kind===1){
      pixel(7,2,2,3,tint);pixel(7,1,2,2,'#fc957c');pixel(3,7,10,5,dark);pixel(1,7,1,3,tint);pixel(14,7,1,3,tint);
    }else if(kind===2){
      for(let x of [3,9]){pixel(x,3,4,6,tint);pixel(x+1,4,2,2,dark);}
      pixel(5,10,6,1,dark);pixel(4,9,1,1,dark);pixel(11,9,1,1,dark);return c;
    }else{
      pixel(4,4,8,2,tint);pixel(6,3,4,1,tint);for(let i of [3,7,11])pixel(i,14,2,1,tint);
    }
    for(let i of [5,10])pixel(i,kind===1?8:7,1,kind===1?3:2,kind===1?'#94ffb3':dark);
    return c;
  }
  const toast=$('.px-toast');
  let toastTimer;
  function note(text){
    clearTimeout(toastTimer);
    toast.textContent=text;toast.hidden=false;
    toastTimer=setTimeout(()=>{toast.hidden=true;},2600);
  }
  const medals=[
    ['coin','Altın avcısı','İlk altınını topla','◆'],
    ['play','Gezgin','Üç farklı oyun aç','✦'],
    ['favorite','Koleksiyoncu','Üç oyunu favorile','♥'],
    ['save','Geliştirici','Editörde proje kaydet','</>']
  ];
  const rotations=[['favorite','Bir oyunu favorile',15,'Oyunlar'],['play','Bir tarayıcı oyunu aç',15,'Oyna'],['details','Bir oyun rehberini incele',15,'Keşfet']];
  const tasks=()=>[
    ['coin','Mini oyunda '+target()+' altın topla',20,'Zıpla'],
    rotations[dayIndex()%3],
    ['save','Editörde bir proje kaydet',30,'Kodla']
  ];
  const dayIndex=()=>Number(state.day.replace(/\D/g,'').slice(-2));
  const target=()=>3+dayIndex()%4;
  let lastGold=0,dayStartGold=0;
  function rollover(){
    const today=checkDate();
    if(today===state.day)return;
    state.day=today;
    state.done=[];
    dayStartGold=lastGold;
    refreshProfile();write();
  }
  function credit(action){
    rollover();
    let changed=false;
    if(!state.badges.includes(action) && medals.some(m=>m[0]===action) &&
        (action!=='play'||state.recent.length>=3) && (action!=='favorite'||state.favorites.length>=3)){
      state.badges.push(action);changed=true;
    }
    const mission=tasks().find(item=>item[0]===action);
    if(mission && !state.done.includes(action) && (action!=='coin'||lastGold-dayStartGold>=target())){
      state.done.push(action);state.points+=mission[2];changed=true;
      note('Görev tamamlandı  ·  +'+mission[2]+' atölye puanı');
    }
    if(changed){write();refreshProfile();}
  }
  const coin=$('#lab-gold');
  new MutationObserver(()=>{
    rollover();
    lastGold=Number(coin.textContent)||0;
    if(!lastGold)dayStartGold=0;
    else credit('coin');
    updateNext();
  }).observe(coin,{childList:true,subtree:true,characterData:true});
  document.addEventListener('pav:studio-saved',()=>credit('save'));
  function updateNext(){
    const next=tasks().find(t=>!state.done.includes(t[0]));
    $('[data-next-task]').textContent=!next?'Bugünün görevlerini bitirdin!':next[0]==='coin'?next[1]+'  ·  '+Math.max(0,lastGold-dayStartGold)+'/'+target():next[1];
  }
  function refreshProfile(){
    document.body.dataset.pxTheme=state.theme;
    for(const slot of all('[data-portrait]'))slot.replaceChildren(avatar(state.portrait));
    for(const name of all('[data-nick]'))name.textContent=state.name||'Atölyem';
    for(const line of all('[data-level]'))line.textContent=ranks[Math.min(4,Math.floor(state.points/100))]+'  ·  '+state.points+' puan';
    for(const total of all('[data-total]'))total.textContent=state.done.length+' / 3';
    all('.px-steps i').forEach((el,i)=>el.classList.toggle('earned',i<state.done.length));
    updateNext();
    const missions=$('#px-missions');
    missions.replaceChildren();
    for(const [id,title,points,cta] of tasks()){
      const item=html('div'), done=state.done.includes(id);
      const labels=html('span');labels.append(html('b',title),html('small','+'+points+' puan'));
      item.append(labels);
      if(done)item.append(html('span','✓ Bitti','px-done'));
      else {
        const act=html('button',cta);
        act.type='button';
        act.addEventListener('click',()=>{
          profile.close();
          if(id==='save')openStudio('runner');
          else if(id==='coin'){
            const jump=$('[data-lab-jump]');
            jump.focus({preventScroll:true});
            $('.lab-editor').scrollIntoView({block:'center',behavior:smallMotion.matches?'instant':'smooth'});
          }else{
            $('[data-pav-filter="all"]').click();
            const search=$('.pav-search input');
            search.value='';search.dispatchEvent(new Event('input'));
            $('.lab-actions a[href="/#games"]').click();
          }
        });
        item.append(act);
      }
      missions.append(item);
    }
    const badges=$('#px-badges');
    badges.replaceChildren();
    let count=0;
    for(const [id,name,detail,icon] of medals){
      const badge=html('div');
      badge.append(html('i',icon),html('strong',name),html('small',detail));
      if(state.badges.includes(id)){badge.classList.add('earned');count++;}
      badge.title=(badge.classList.contains('earned')?'Kazanıldı · ':'Kilitli · ')+detail;
      badges.append(badge);
    }
    $('#px-earned').textContent=count+' / '+medals.length;
  }
  const form=$('#px-settings'),edit=$('[data-edit-profile]');
  function setEdit(open){
    form.hidden=!open;
    edit.setAttribute('aria-expanded',String(open));
    if(!open)return;
    $('#px-name').value=state.name;
    for(const [selector,labels,prop] of [['.px-avatars',portraits,'portrait'],['.px-palette',themes,'theme']]){
      const group=$(selector);
      group.replaceChildren();
      labels.forEach((label,i)=>{
        const control=html('label'), option=html('input');
        option.type='radio';option.name=prop;option.value=i;option.checked=i===state[prop];option.setAttribute('aria-label',label);
        control.title=label;
        control.append(option,prop==='portrait'?avatar(i):html('span'));group.append(control);
      });
    }
    $('#px-name').focus({preventScroll:true});
  }
  edit.addEventListener('click',()=>setEdit(form.hidden));
  form.addEventListener('submit',e=>{
    e.preventDefault();
    state.name=$('#px-name').value.trim().slice(0,22);
    state.portrait=Number(form.elements.portrait.value);
    state.theme=Number(form.elements.theme.value);
    setEdit(false);write();refreshProfile();edit.focus();
  });
  all('[data-open-profile]').forEach(b=>b.addEventListener('click',()=>{
    rollover();setEdit(false);profile.showModal();profile.scrollTop=0;
  }));
  for(const d of [profile,details]){
    $('[data-close]',d).addEventListener('click',()=>d.close());
    d.addEventListener('click',e=>{
      if(e.target!==d)return;
      const r=d.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
    });
  }
  function openStudio(template){
    if(profile.open)profile.close();
    if(details.open)details.close();
    document.dispatchEvent(new CustomEvent('pav:open-editor',{detail:{template}}));
  }
  const editorCTA=$('[data-labs-cta]');
  if(studio.children.length){
    editorCTA.href='/#labs';
    editorCTA.firstChild.nodeValue='Kod editörünü aç';
    editorCTA.setAttribute('aria-haspopup','dialog');
    all('[data-learn]').forEach(el=>el.hidden=false);
    for(const btn of [editorCTA,$('[data-nav-studio]')]){
      btn?.addEventListener('click',e=>{
        if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
        e.preventDefault();
        openStudio('runner');
      });
    }
  }
  $('[data-open-studio]').addEventListener('click',e=>openStudio(e.currentTarget.dataset.openStudio));
  function setHeart(button,id){
    const on=state.favorites.includes(id);
    const title=$('h3',cards.get(id)).textContent+(on?' favorilerden çıkar':' favorilere ekle');
    button.setAttribute('aria-pressed',String(on));
    button.setAttribute('aria-label',title);button.title=title;
  }
  function personalize(){
    for(const [id,card] of cards)setHeart($('.px-heart',card),id);
    document.dispatchEvent(new CustomEvent('pav:personal',{detail:{favorites:state.favorites,recent:state.recent}}));
  }
  function favorite(id){
    const on=state.favorites.includes(id);
    state.favorites=on?state.favorites.filter(x=>x!==id):[id,...state.favorites];
    if(!on)credit('favorite');
    write();personalize();
    if(details.open)setHeart($('.px-heart',details),id);
    const msg=on?'Favorilerden çıkarıldı':'Favorilere eklendi';
    if(details.open)$('#px-feedback').textContent=msg;
    else if(toast.hidden)note(msg);
  }
  function record(id){
    if(!cards.has(id)||cards.get(id).dataset.pavKind==='app')return;
    state.recent=[id,...state.recent.filter(x=>x!==id)];
    credit('play');
    write();
    // Leave the clicked element in place until its navigation has started.
    setTimeout(personalize,0);
  }
  const byUrl=new Map([...cards].map(([id,c])=>[$('a',c).href,id]));
  function launched(e){
    const a=e.target.closest('a[href]');
    if(a && !e.defaultPrevented && e.button<2)record(byUrl.get(a.href));
  }
  document.addEventListener('click',launched,true);
  document.addEventListener('auxclick',launched,true);
  const activeFilters=$('.pav-filters');
  const previewObserver='IntersectionObserver' in window?new IntersectionObserver(entries=>{
    for(const entry of entries)if(!entry.isIntersecting && entry.target===hovered)stopPreview();
  }):null;
  let hovered,preview,timer;
  function stopPreview(){
    clearTimeout(timer);
    if(preview){
      preview.pause();
      preview.removeAttribute('src');
      preview.load();preview.remove();
    }
    hovered=preview=null;
  }
  function startPreview(card,id){
    stopPreview();
    if(!canHover.matches||smallMotion.matches||navigator.connection?.saveData||document.hidden||$('dialog[open]'))return;
    hovered=card;
    timer=setTimeout(()=>{
      if(hovered!==card||card.hidden||!card.matches(':hover'))return;
      const clip=html('video',null,'px-hover-video');
      preview=clip;
      clip.muted=true;clip.playsInline=true;clip.loop=true;clip.disablePictureInPicture=true;
      clip.setAttribute('aria-hidden','true');
      clip.src=root+id+'.mp4';
      $('.studio-game-cover',card).append(clip);
      clip.addEventListener('playing',()=>clip.classList.add('ready'),{once:true});
      clip.play().catch(()=>{if(clip===preview)stopPreview();});
    },460);
  }
  const lessons={
    runner:'Koşu oyununu düzenle',
    night:'Gece ve gündüzü kodla',
    ball:'Topun sekmesini kodla',
    jump:'Zıplamayı kodla'
  };
  const matching={pavrocket:'ball',pavheist:'night','pavoguns-2':'night',pavorant:'night',pavongus:'night',nosignal:'night',paveometry:'jump',pavdrop:'jump',pavcraft:'jump',pavnite:'jump','pavai-royale':'ball'};
  const frames={
    pavheist:['Ada Park’ta Aras ve dönme dolap','Kırmızı spor otomobille köprüde sürüş'],
    pavdrop:['Kor Adası’na süzülüş','Duvar inşası'],
    pavorant:['Mardin’de alan mücadelesi','Karaköy’de tramvay çevresinde takım']
  };
  const picture=$('#px-picture'),film=$('video',details),strip=$('.px-strip'),play=$('#px-play');
  let current='',mediaIndex=0,copyTimer;
  function releaseFilm(){
    film.pause();film.removeAttribute('src');film.load();film.hidden=true;
  }
  function showMedia(index){
    const movie=index===3;
    mediaIndex=index;
    for(const button of all('button',strip))button.setAttribute('aria-pressed',String(Number(button.dataset.media)===index));
    picture.hidden=movie;
    if(movie){
      if(!film.hasAttribute('src'))film.src=root+current+'.mp4';
      film.hidden=false;film.muted=true;film.play().catch(()=>{});
    }else{
      film.pause();film.hidden=true;
      picture.src=index===0?$('img',cards.get(current)).src:root+current+'-'+index+'.webp';
      picture.alt=index===0?$('#px-detail-name').textContent+' kapağı':frames[current][index-1];
    }
  }
  for(const button of all('[data-media]',strip))button.addEventListener('click',()=>showMedia(Number(button.dataset.media)));
  film.addEventListener('error',()=>{
    if(!details.open || mediaIndex!==3 || !film.hasAttribute('src'))return;
    showMedia(1);
    $('.px-manual').hidden=true;
    $('#px-feedback').textContent='Bu tarayıcı videoyu oynatamadı.';
  });
  function openDetail(id,withFilm=false){
    const card=cards.get(id), guide=window.PavGuides?.[id];
    if(!card||!guide)return;
    stopPreview();
    current=id;
    const link=$('a',card);
    const featured=Object.hasOwn(frames,id);
    $('#px-detail-name').textContent=$('h3',card).textContent;
    $('#px-kind').textContent=$('.pav-title span',card).textContent;
    $('#px-goal').textContent=guide.goal;
    play.href=link.href;
    play.rel=link.rel;play.target=link.target;
    play.textContent=card.dataset.pavKind==='app'?'App Store’da aç ↗':'Hemen oyna →';
    setHeart($('.px-heart',details),id);
    $('#px-tips').replaceChildren(...guide.tips.map(tip=>html('li',tip)));
    $('#px-controls').replaceChildren(...guide.keys.map(([key,action])=>{
      const row=html('div'), dt=html('dt');
      dt.append(html('kbd',key));row.append(dt,html('dd',action));return row;
    }));
    $('#px-control-title').hidden=!guide.keys.length;
    const cta=$('.px-lesson');
    const template=matching[id]||'runner';
    cta.dataset.openStudio=template;
    cta.hidden=!studio.children.length;
    $('b',cta).textContent=lessons[template];
    strip.hidden=!featured;
    if(featured)for(const button of all('button',strip)){
      const n=Number(button.dataset.media);
      $('img',button).src=n===0?$('img',card).src:root+id+'-'+(n===3?1:n)+'.webp';
      if(n===1||n===2)button.setAttribute('aria-label',frames[id][n-1]);
    }
    $('.px-manual').hidden=true;
    $('#px-feedback').textContent='';
    $('#px-feedback').className='pav-sr';
    details.showModal();details.scrollTop=0;
    showMedia(withFilm && featured?3:0);
    credit('details');
  }
  $('.px-heart',details).addEventListener('click',()=>favorite(current));
  $('[data-copy-detail]').addEventListener('click',async()=>{
    const url=new URL('/',location.origin);
    url.hash='oyun-'+current;
    const feedback=$('#px-feedback');
    const before=current;
    try{
      await navigator.clipboard.writeText(url.href);
      if(before!==current||!details.open)return;
      feedback.textContent='Detay bağlantısı kopyalandı.';
      feedback.className='px-copied';
      clearTimeout(copyTimer);
      copyTimer=setTimeout(()=>{feedback.className='pav-sr';},2100);
    } catch {
      const input=$('.px-manual');
      input.value=url.href;input.hidden=false;input.focus();input.select();
    }
  });
  details.addEventListener('close',()=>{
    releaseFilm();
    if(location.hash.startsWith('#oyun-')){
      history.replaceState(null,'','/#games');
      window.dispatchEvent(new Event('pav:navigate'));
      $('#games').scrollIntoView({behavior:'instant'});
    }
  });
  for(const [id,card] of cards){
    const info=$('.px-details-btn',card),heart=$('.px-heart',card);
    info.hidden=!window.PavGuides?.[id];heart.hidden=false;
    info.addEventListener('click',()=>openDetail(id));
    heart.addEventListener('click',()=>{
      const wasFav=$('[data-pav-filter="fav"]',activeFilters);
      favorite(id);
      if(card.hidden)wasFav.focus({preventScroll:true});
    });
    if(!Object.hasOwn(frames,id))continue;
    const label=html('button','▶  Önizleme','px-movie-label');
    label.type='button';label.setAttribute('aria-label',$('h3',card).textContent+' videosunu izle');
    label.setAttribute('aria-haspopup','dialog');
    label.addEventListener('click',()=>openDetail(id,true));card.append(label);
    previewObserver?.observe(card);
    card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')startPreview(card,id);});
    card.addEventListener('pointerleave',()=>{if(hovered===card)stopPreview();});
  }
  for(const button of all('[data-show-film]')){
    button.hidden=false;
    if(button.dataset.showFilm==='pavorant')button.lastChild.nodeValue='Tanıtım videosu';
    button.addEventListener('click',()=>openDetail(button.dataset.showFilm,true));
  }
  function route(){
    if($('dialog[open]'))return;
    if(location.hash==='#labs')openStudio('runner');
    if(location.hash.startsWith('#oyun-'))openDetail(location.hash.slice(6));
  }
  function restore(){
    state=read();refreshProfile();personalize();
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stopPreview();film.pause();}
    else rollover();
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)restore()});
  window.addEventListener('pagehide',stopPreview);
  window.addEventListener('storage',e=>{if(e.key===cacheKey)restore();});
  window.addEventListener('hashchange',route);
  setInterval(rollover,60000);
  refreshProfile();personalize();hub.hidden=false;route();
})();
