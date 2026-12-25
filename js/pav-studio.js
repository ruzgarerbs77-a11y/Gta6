(() => {
  'use strict';
  const modal = document.getElementById('pav-studio');
  if (!modal) return;

  const scene = '<canvas width="640" height="370"></canvas>\n<p>Ekrana dokun</p>';
  const sceneStyle = `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  align-content: center;
  text-align: center;
  background: #090a12;
  color: #c8cbdf;
  font: 14px system-ui;
}
canvas {
  width: 100%;
  cursor: pointer;
  touch-action: manipulation;
}
p { margin: 12px 0; }`;
  const canvasStart = `const ekran = document.querySelector('canvas');
const çiz = ekran.getContext('2d');
const not = document.querySelector('p');
`;
  const examples = {
    jump: {name:'Neon sıçrayış',html:scene,css:sceneStyle,js:`// Gücü artır ve karakterin ne kadar yükseldiğini izle.
const güç = 16;
const yerÇekimi = 0.6;
const renk = '#c6f24e';

${canvasStart}
let y = 264, hız = 0;

not.textContent = 'Zıplamak için sahneye dokun';
ekran.onclick = () => {
  if (y === 264) hız = -güç;
};

function kare(t) {
  hız += yerÇekimi;
  y = Math.min(264, y + hız);
  if (y === 264) hız = 0;

  const gök = çiz.createLinearGradient(0,0,0,310);
  gök.addColorStop(0, '#1b1042');
  gök.addColorStop(1, '#db5092');
  çiz.fillStyle = gök;
  çiz.fillRect(0,0,640,370);
  çiz.fillStyle = '#ffbe72';
  çiz.beginPath();
  çiz.arc(447,185,88,0,Math.PI*2);
  çiz.fill();
  for (let i=0; i<24; i++) {
    const x = (i*32 - t/30 % 32);
    const h = 90 + Math.sin((i+Math.floor(t/960))*38)*60;
    çiz.fillStyle = '#2b145a';
    çiz.fillRect(x,310-h,31,h);
    çiz.fillStyle = '#f575dd';
    çiz.fillRect(x+5,318-h,14,5);
  }
  çiz.fillStyle = '#150f30';
  çiz.fillRect(0,310,640,60);
  çiz.fillStyle = '#a15fff';
  çiz.fillRect(0,310,640,5);
  for (let i=0; i<12; i++) {
    çiz.fillRect(i*64-t/4%64,333,24,3);
  }
  çiz.fillStyle = renk;
  çiz.fillRect(200,y,46,46);
  çiz.fillStyle = '#17142a';
  çiz.fillRect(218,y+10,7,14);
  çiz.fillRect(234,y+10,7,14);
  requestAnimationFrame(kare);
}
kare(0);`},
    ball:{name:'Yörünge',html:scene,css:sceneStyle,js:`// Topun başlangıç hızını ve rengini değiştir.
let hızX = 3, hızY = -2;
const renk = '#46e2ff';
const yarıçap = 19;

${canvasStart}
let x = 260, y = 230;
not.textContent = 'Yön değiştirmek için sahneye dokun';
ekran.onclick = () => hızX *= -1;

çiz.fillStyle = '#0e1732';
çiz.fillRect(0,0,640,370);

function kare() {
  x += hızX;
  y += hızY;
  if (x >= 640-yarıçap || x <= yarıçap) hızX *= -1;
  if (y >= 370-yarıçap || y <= yarıçap) hızY *= -1;

  çiz.fillStyle = '#0e173220';
  çiz.fillRect(0,0,640,370);
  çiz.strokeStyle = '#4784b410';
  for (let i=0; i<640; i+=40) {
    çiz.strokeRect(i,0,40,370);
    çiz.strokeRect(0,i,640,40);
  }
  çiz.beginPath();
  çiz.arc(x,y,yarıçap,0,Math.PI*2);
  çiz.shadowColor = renk;
  çiz.shadowBlur = 28;
  çiz.fillStyle = renk;
  çiz.fill();
  çiz.shadowBlur = 0;
  çiz.fillStyle = '#fff';
  çiz.beginPath();
  çiz.arc(x-5,y-5,5,0,Math.PI*2);
  çiz.fill();
  requestAnimationFrame(kare);
}
kare();`},
    night:{name:'Şehir ışıkları',html:scene,css:sceneStyle,js:`// Pencerelerin rengini ve bina sayısını değiştir.
const ışık = '#ffcc77';
const binaSayısı = 15;
let gece = true;

${canvasStart}
function şehir() {
  const gök = çiz.createLinearGradient(0,0,0,315);
  gök.addColorStop(0,gece ? '#0e1a46' : '#19a6e7');
  gök.addColorStop(1,gece ? '#c35a99' : '#ffe3a5');
  çiz.fillStyle = gök;
  çiz.fillRect(0,0,640,370);
  çiz.fillStyle = gece ? '#e1eeff' : '#ffe168';
  çiz.beginPath();
  çiz.arc(442,104,52,0,Math.PI*2);
  çiz.fill();
  if (gece) {
    for (let i=1;i<100;i++) {
      çiz.fillRect(i*123%640,i*i%214,2,2);
    }
  }
  const genişlik = 640 / binaSayısı;
  for (let i=0;i<binaSayısı;i++) {
    const x = i*genişlik;
    const y = 154 + Math.cos(i*7)*54 + i*23%65;
    çiz.fillStyle = gece ? '#141635' : '#324c7c';
    çiz.fillRect(x,y,genişlik-2,370-y);
    for (let sıra=y+9;sıra<350;sıra+=14) {
      çiz.fillStyle = gece ? ışık : '#81b8df';
      if (sıra%11 < 7) çiz.fillRect(x+7,sıra,7,7);
      if (sıra%13 < 9) çiz.fillRect(x+20,sıra,7,7);
    }
  }
  not.textContent = gece ? 'Güneşi doğurmak için dokun' : 'Geceye geçmek için dokun';
}
ekran.onclick = () => {
  gece = !gece;
  şehir();
};
şehir();`}
  };
  const runner = source => {
    // The site supplies a fixed offline example. Never parse it into the main document.
    const part = tag => source.match(new RegExp('<'+tag+'>([\\s\\S]*?)</'+tag+'>','i'))?.[1].trim();
    const html=part('body')?.split('<script>')[0].trim(), css=part('style'), js=part('script');
    if (html && css && js) examples.runner={name:'Altın Koşusu',html,css,
      js:js.replace('Bu üç değeri değiştir, dosyayı kaydet ve tarayıcıda yenile.', 'Üç değeri değiştir ve sonucu izle.')};
  };
  // Static interface. All project, file and error strings use value or textContent below.
  modal.innerHTML = `
  <div class="ps-header">
    <b class="ps-brand"><svg viewBox="0 0 24 24"><path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/></svg><span>Pavlov Labs</span></b>
    <label class="ps-name"><input maxlength="48" autocomplete="off" placeholder="Proje adı" aria-label="Proje adı"><svg viewBox="0 0 24 24"><path d="M4 20h4L20 8l-4-4L4 16zM14 6l4 4"/></svg></label>
    <div class="ps-actions">
      <button data-ps="projects" aria-label="Projelerim" aria-controls="ps-projects" aria-expanded="false" title="Projelerim"><svg viewBox="0 0 24 24"><path d="M2 18V6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Zm0-8h20"/></svg><span>Projelerim</span></button>
      <button data-ps="save" aria-label="Kaydet" title="Bu tarayıcıya kaydet (Ctrl+S)"><svg viewBox="0 0 24 24"><path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v6h8V3M8 21v-7h8v7"/></svg><span>Kaydet</span></button>
      <button data-ps="download" aria-label="HTML indir" title="HTML indir"><svg viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg></button>
      <button data-ps="close" aria-label="Editörü kapat" title="Kapat (Esc)"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M5 19 19 5"/></svg></button>
    </div>
  </div>
  <div class="ps-menu">
    <div class="ps-mobile"><button data-ps="code">Kod</button><button data-ps="output">Çıktı</button></div>
    <div class="ps-tabs" role="tablist" aria-label="Kod dili">
      <button role="tab" data-lang="html"><i>&lt;&gt;</i>HTML</button>
      <button role="tab" data-lang="css"><i>#</i>CSS</button>
      <button role="tab" data-lang="js"><i>JS</i>JavaScript</button>
    </div>
    <div class="ps-controls">
      <button data-ps="live" aria-pressed="true" title="Yazarken otomatik çalıştır">Canlı</button>
      <button data-ps="run" title="Çalıştır (Ctrl+Enter)"><svg viewBox="0 0 24 24"><path fill="currentColor" d="m6 4 14 8-14 8z"/></svg>Çalıştır</button>
      <button data-ps="stop" title="Durdur" aria-label="Durdur"><svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="2"/></svg></button>
    </div>
  </div>
  <div class="ps-work">
    <div class="ps-left">
      <div class="ps-mobile-tabs"></div>
      <div class="ps-editor" role="tabpanel">
        <div class="ps-gutter" aria-hidden="true"></div>
        <pre aria-hidden="true"></pre>
        <textarea spellcheck="false" wrap="off" autocorrect="off" autocapitalize="off" maxlength="200000" autocomplete="off" translate="no"></textarea>
      </div>
      <div class="ps-code-footer"><span class="ps-line"></span><span class="ps-shortcuts">Ctrl + Enter &nbsp; Çalıştır</span></div>
    </div>
    <div class="ps-right">
      <div class="ps-stage"></div>
      <div class="ps-status" role="status"></div>
    </div>
  </div>
  <div class="ps-footer"><span class="ps-save-state" role="status"></span><span>Çevrimdışı örnekler · Dış kaynaklar kapalı</span></div>
  <div id="ps-projects" hidden>
    <div class="ps-title"><b>Projelerim</b><button data-ps="back" aria-label="Listeyi kapat">×</button></div>
    <p>Projeler bu tarayıcıda saklanır. Kalıcı bir kopya için HTML olarak indir.</p>
    <div class="ps-project-list"></div>
    <h3>Örnekten başla</h3>
    <div class="ps-examples"></div>
  </div>`;
  const el = s=>modal.querySelector(s);
  const action = name=>el('[data-ps="'+name+'"]');
  const title=el('.ps-name input'), text=el('textarea'), mirror=el('pre'), gutter=el('.ps-gutter');
  const saved=el('.ps-save-state'), panel=el('#ps-projects'), stage=el('.ps-stage'), status=el('.ps-status');
  const tabs = [...modal.querySelectorAll('[data-lang]')];
  const narrow=matchMedia('(max-width: 780px)');
  let item, baseline, lang, timer, launchTimer, timeout, port, dirty=false;
  let live=true, draftAtRisk=false;
  let volatileRows=null;
  const DB='pavlov.labs.v1.'+(document.querySelector('[data-px-scope]')?.dataset.pxScope || 'guest');
  function read() {
    if (volatileRows) return volatileRows;
    try {
      const value=JSON.parse(localStorage.getItem(DB));
      if (Array.isArray(value)) return value.filter(p=>p && typeof p.id==='string' &&
        ['runner','jump','ball','night'].includes(p.template) &&
        ['name','html','css','js'].every(k=>typeof p[k]==='string' && p[k].length<=200000));
    } catch {}
    return [];
  }
  function write(rows) {
    try {
      localStorage.setItem(DB,JSON.stringify(rows));
      volatileRows=null;
      return true;
    } catch {
      volatileRows=rows;
      saved.textContent='Yalnızca bu sekmede tutuluyor. HTML indir.';
      return false;
    }
  }
  const values=p=>[p.name,p.html,p.css,p.js].join('\u0000');
  function storeProject(draft) {
    clearTimeout(timer);
    if (!item) return true;
    const rows=read().filter(p=>p.id!==item.id || (draft && !p.draft));
    if (!draft || dirty) rows.unshift({...item,updated:Date.now(),draft});
    if (!write(rows)) { draftAtRisk=dirty; return true; }
    draftAtRisk=false;
    if (!draft) {
      dirty=false;
      baseline=values(item);
      saved.textContent='Bu tarayıcıya kaydedildi';
      document.dispatchEvent(new CustomEvent('pav:studio-saved',{detail:{name:item.name,template:item.template}}));
    } else saved.textContent=dirty?'Taslak bu tarayıcıda':'Değişiklik yok';
    return true;
  }
  function flush() {
    if (timer || draftAtRisk) {
      clearTimeout(timer); timer=0;
      return storeProject(true);
    }
    return true;
  }
  function changed() {
    item.name=title.value.trim() || 'Adsız proje';
    item[lang]=text.value;
    dirty=values(item)!==baseline;
    saved.textContent=dirty?'Kaydedilmemiş değişiklikler':'Değişiklik yok';
    clearTimeout(timer);
    timer=setTimeout(flush,450);
  }
  function save(){
    if (!title.value.trim()) title.value=item.name;
    clearTimeout(timer); timer=0;
    storeProject(false);
  }
  function exportFile(){
    const escapeEnd=(s,tag)=>s.replace(new RegExp('</'+tag,'gi'),'<\\/'+tag);
    const html='<!doctype html>\n<html lang="tr"><head>\n<meta charset="utf-8">\n'+
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>'+
      item.name.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))+
      '</title>\n<style>\n'+escapeEnd(item.css,'style')+'\n</style></head>\n<body>\n'+
      item.html+'\n<script>\n'+escapeEnd(item.js,'script')+'\n</script>\n</body></html>';
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
    link.download=(item.name.replace(/[^\p{L}\p{N}_-]+/gu,'-').slice(0,50) || 'oyun')+'.html';
    modal.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }

  function updateStatus(message,state='') {
    status.textContent=message;
    status.dataset.state=state;
  }
  function unmount(){
    clearTimeout(launchTimer);
    clearTimeout(timeout);
    port?.close();
    port=null;
    stage.replaceChildren();
    action('stop').disabled=true;
  }
  function stop(){
    unmount();
    stage.textContent='Önizleme durdu';
    updateStatus('Devam etmek için Çalıştır’a bas.');
  }
  function run(){
    unmount();
    if(!modal.open) return;
    updateStatus('Önizleme hazırlanıyor…');
    action('stop').disabled=false;
    const iframe=document.createElement('iframe');
    iframe.title='Oyun önizlemesi';
    iframe.setAttribute('sandbox','allow-scripts');
    iframe.setAttribute('referrerpolicy','no-referrer');
    iframe.src='/assets/pav-sandbox.html';
    const channel=new MessageChannel();
    port=channel.port1;
    port.onmessage=e=>{
      if(port!==channel.port1) return;
      clearTimeout(timeout);
      if(e.data?.type==='ready')updateStatus('Önizleme çalışıyor','running');
      else if(e.data?.type==='error') {
        const line=Number.isInteger(e.data.line) && e.data.line>0 ? 'Satır '+e.data.line+' · ' : '';
        updateStatus(line+String(e.data.message).slice(0,350),'error');
      }
    };
    timeout=setTimeout(()=>{
      stop();
      updateStatus('Önizleme açılamadı. Tekrar çalıştırmayı dene.','error');
    },5000);
    let started=false;
    iframe.onload=()=>{
      if(port!==channel.port1) return;
      if(started){stop();updateStatus('Önizlemede sayfa değiştiremezsin.','error');return;}
      started=true;
      // The frame has an opaque origin. Only a private MessagePort carries results.
      iframe.contentWindow.postMessage({type:'pav-preview',html:item.html,css:item.css,js:item.js},'*',[channel.port2]);
    };
    stage.append(iframe);
  }
  function view(which) {
    modal.dataset.view=which;
    for(const id of ['code','output']) action(id).setAttribute('aria-pressed',String(id===which));
  }
  function toggleLive(value){
    live=value;
    action('live').setAttribute('aria-pressed',String(value));
    if (!live) clearTimeout(launchTimer);
  }
  function locate(){
    const before=text.value.slice(0,text.selectionStart);
    el('.ps-line').textContent='Satır '+before.split('\n').length+' · Sütun '+(before.length-before.lastIndexOf('\n'));
  }
  function scroll(){
    gutter.scrollTop=mirror.scrollTop=text.scrollTop;
    mirror.scrollLeft=text.scrollLeft;
  }
  function paint() {
    const value=text.value;
    const count=value.split('\n').length;
    if(count!==Number(gutter.dataset.lines)){
      gutter.dataset.lines=String(count);
      gutter.textContent=Array.from({length:count},(_,i)=>i+1).join('\n')+'\n\n';
    }
    const fragment=document.createDocumentFragment();
    // A small, non-executing tokenizer. Large files fall back to plain text.
    const pattern=lang==='html'
      ? /(<\!--.*?-->)|("[^"\n]*"|'[^'\n]*')|(<\/?[\w:-]+|\/?>)|([\w:-]+=?)/g
      : lang==='css'
      ? /(\/\*.*?\*\/)|("[^"\n]*"|'[^'\n]*'|#[\da-fA-F]{3,8})|([A-Za-z_-][\w-]*:?)|([\d.]+(?:px|em|vw|vh|rem|%)?)/g
      : /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|\b(const|let|var|new|true|false|function|if|else|while|for|return|document|window|class|async|await|of|typeof|null)\b|(\b\d+(?:\.\d+)?\b)|([\p{L}_$][\p{L}\d_$]*)/gu;
    let last=0;
    if(value.length<32000){
      for(const match of value.matchAll(pattern)){
        if ((match[5] && value[match.index+match[0].length]!=='(') ||
            (lang==='html' && match[4] && !match[4].endsWith('=')) ||
            (lang==='css' && match[3] && !match[3].endsWith(':'))) continue;
        fragment.append(value.slice(last,match.index));
        const tag=document.createElement('span');
        tag.className='ps-t'+match.findIndex((v,i)=>i>0 && v!==undefined);
        tag.textContent=match[0];
        fragment.append(tag);
        last=match.index+match[0].length;
      }
    }
    fragment.append(value.slice(last)+'\n');
    mirror.replaceChildren(fragment);
    locate(); scroll();
  }
  let positions={};
  function switchTab(key){
    if(lang) positions[lang]=[text.selectionStart,text.selectionEnd,text.scrollTop,text.scrollLeft];
    lang=key;
    for(const tab of tabs){
      const active=tab.dataset.lang===lang;
      tab.tabIndex=active?0:-1;
      tab.setAttribute('aria-selected',String(active));
    }
    text.value=item[lang];
    text.setAttribute('aria-label',({html:'HTML',css:'CSS',js:'JavaScript'})[lang]+' kodu');
    const [start,end,top,left]=positions[lang]||[0,0,0,0];
    text.setSelectionRange(start,end);
    text.scrollTop=top;text.scrollLeft=left;
    paint();
  }
  function drawer(show){
    panel.hidden=!show;
    action('projects').setAttribute('aria-expanded',String(show));
    if (show) {
      flush(); listProjects(); action('back').focus();
    }
  }
  function load(project,fresh=false){
    flush();
    drawer(false);
    draftAtRisk=false;
    item={...project};
    lang=null; positions={};
    title.value=item.name;
    dirty=Boolean(project.draft);
    baseline=dirty?'':values(item);
    saved.textContent=volatileRows?'Yalnızca bu sekmede tutuluyor. HTML indir.':fresh?'Yeni proje':dirty?'Taslak açıldı':'Bu tarayıcıya kaydedildi';
    view(narrow.matches?'output':'code');
    switchTab('js');
    toggleLive(fresh);
    if(fresh)run();
    else {
      stop();view('code');
      updateStatus('Kayıtlı kodu gözden geçirip çalıştırabilirsin.');
    }
  }
  function openTemplate(template){
    const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
    load({...examples[template],template,id},true);
    if(!volatileRows && read().some(p=>p.template===template && p.draft)){
      saved.textContent='Önceki taslağın Projelerim’de';
    }
  }
  function button(label,action){
    const b=document.createElement('button');
    b.type='button';b.textContent=label;b.addEventListener('click',action);
    return b;
  }
  function listProjects(){
    const list=el('.ps-project-list');
    const rows=read();
    list.replaceChildren();
    if(!rows.length)list.textContent='Henüz kaydedilen proje yok.';
    for(const p of rows){
      const row=document.createElement('div');
      const open=button(p.name,()=>load(p));
      const info=document.createElement('small');
      info.textContent=(p.draft?'Taslak':'Kayıt')+' · '+new Date(p.updated).toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short'});
      open.append(info);
      const remove=button('Sil',()=>{
        if(remove.textContent==='Sil') {
          remove.textContent='Silinsin mi?';
          remove.onblur=()=>remove.textContent='Sil';
          return;
        }
        const others=read().filter(v=>v.id!==p.id || v.draft!==p.draft);
        write(others);
        if(item.id===p.id) saved.textContent='Kopya silindi. Açık kodu kaydedebilirsin.';
        listProjects();
      });
      remove.title=p.name+' kopyasını sil';
      row.append(open,remove);list.append(row);
    }
    const box=el('.ps-examples');box.replaceChildren();
    for(const [key,template] of Object.entries(examples)) box.append(button(template.name,()=>openTemplate(key)));
  }
  function layout(){
    (narrow.matches?el('.ps-mobile-tabs'):el('.ps-menu')).append(el('.ps-tabs'));
    scroll();
  }
  layout();
  narrow.addEventListener('change',layout);
  for (const [i,tab] of tabs.entries()){
    tab.addEventListener('click',()=>switchTab(tab.dataset.lang));
    tab.addEventListener('keydown',e=>{
      const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
      if(!d)return;
      e.preventDefault();
      const target=tabs[(i+d+tabs.length)%tabs.length];
      target.focus();target.click();
    });
  }
  text.addEventListener('scroll',scroll);
  text.addEventListener('input',()=>{
    changed(); paint();
    clearTimeout(launchTimer);
    if(live)launchTimer=setTimeout(run,700);
    else updateStatus('Değişiklikler hazır. Çalıştır’a bas.');
  });
  for(const event of ['keyup','click','select'])text.addEventListener(event,locate);
  title.addEventListener('input',changed);
  action('save').onclick=save;
  action('download').onclick=exportFile;
  action('stop').onclick=()=>{toggleLive(false);stop();};
  action('run').onclick=()=>{view('output');run();};
  action('live').onclick=()=>{toggleLive(!live);if(live)run();};
  action('output').onclick=()=>view('output');
  action('code').onclick=()=>{view('code');scroll();};
  action('projects').onclick=()=>drawer(panel.hidden);
  action('back').onclick=()=>{drawer(false);action('projects').focus();};
  action('close').onclick=()=>{flush();modal.close();};
  modal.addEventListener('click',e=>{
    if(!panel.hidden && !e.composedPath().includes(panel) && !action('projects').contains(e.target)) drawer(false);
  });
  modal.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey) && ['s','Enter'].includes(e.key)){
      e.preventDefault();
      if(e.key==='s')save();else action('run').click();
    }
  });
  modal.addEventListener('cancel',e=>{
    if(!panel.hidden) { e.preventDefault(); action('back').click(); }
    else flush();
  });
  modal.addEventListener('close',()=>{flush();unmount();});
  window.addEventListener('pagehide',flush);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});
  document.addEventListener('pav:studio',e=>{
    const {template,source}=e.detail||{};
    if(typeof source==='string' && source)runner(source);
    if(!modal.open)modal.showModal();
    openTemplate(Object.hasOwn(examples,template)?template:'jump');
  });
})();
