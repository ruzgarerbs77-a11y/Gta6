(() => {
  'use strict';
  const lab = document.querySelector('.lab-editor');
  if (!lab) return;
  const inside = selector => lab.querySelector(selector);
  const stage = inside('.lab-playfield canvas');
  if (!stage.getContext('2d',{alpha:false})) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const ribbon = document.querySelector('.lab-ribbon');
  // Render the light trails just once per resize. Keep the game loop on a small canvas.
  function drawRibbon() {
    const w = ribbon.clientWidth, h = ribbon.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(1.5, devicePixelRatio || 1, 2400 / w);
    ribbon.width = Math.round(w * ratio);
    ribbon.height = Math.round(h * ratio);
    const r = ribbon.getContext('2d');
    if (!r) return;
    r.scale(ratio,ratio);
    r.globalCompositeOperation = 'lighter';
    const colors = ['#7767fc','#9966ef','#5490f5','#47c9e6','#88efd3','#caff52','#81dcba','#57a6ed','#7a4ddb'];
    const mobile = w <= 760;
    for (let n=0; n<119; n++) {
      const t = n/118;
      const jitter = Math.sin(81*n)*.008;
      const z = t-.5 + jitter;
      r.beginPath();
      r.moveTo(w*(mobile?-.15:.19),h*(1.06+z*.23));
      r.bezierCurveTo(w*.51,h*(.70+z*.36),w*(.80+z*.19),h*(.66+z*.48),w*(1+z*.23),-h*.12);
      r.strokeStyle = colors[Math.floor(t*8.99)];
      r.lineWidth = n%7===0 ? 2.2 : .85;
      r.globalAlpha = (.23 + .25*Math.sin(n*1.5)**2) * (mobile ? .67 : 1);
      r.stroke();
    }
  }
  drawRibbon();
  if ('ResizeObserver' in window) new ResizeObserver(drawRibbon).observe(ribbon);
  else window.addEventListener('resize',drawRibbon);

  function miniOyun(stage,gold,settings) {
    const ctx=stage.getContext('2d',{alpha:false});
    const W=stage.width, H=stage.height, floor=85, playerX=69;
    let seed=382;
    const rand=()=> (seed=(seed*16807)%2147483647)/2147483647;
    const bitmap = () => {
      const c=document.createElement('canvas');
      c.width=W; c.height=H;
      return c;
    };
    const rect=(g,color,x,y,w=1,h=1)=>{
      g.fillStyle=color;
      g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
    };
    function skyArt() {
      const art=bitmap(), g=art.getContext('2d');
      const sky=g.createLinearGradient(0,0,0,74);
      ['#18174c','#513292','#aa59ba','#fc8d87','#ffd38b'].forEach((c,i)=>sky.addColorStop(i/4,c));
      rect(g,sky,0,0,W,H);
      const glow=g.createRadialGradient(228,36,8,228,36,70);
      glow.addColorStop(0,'#ffc17b'); glow.addColorStop(.38,'#ff8b7666'); glow.addColorStop(1,'#ff708000');
      rect(g,glow,0,0,W,H);
      for(let i=0;i<125;i++){
        const x=rand()*W,y=rand()*40;
        rect(g,i%3?'#ede4ff99':'#fff4cf',x,y);
        if(i%19===0){
          rect(g,'#ffe7d477',x-1,y,3,1);
          rect(g,'#fff8ea99',x,y-2,1,5);
        }
      }
      for(let y=-16;y<=16;y++) {
        const dx=Math.round(Math.sqrt(266-y*y));
        rect(g,y>8?'#ffdc8b':'#fff4ba',228-dx,36+y,dx*2,1);
      }
      for(let i=0;i<35;i++){
        const x=rand()*W,y=10+rand()*52;
        const c=y<30?'#f695e442':'#ffbb938c';
        for(let j=0;j<4;j++)rect(g,c,x+rand()*24,y-j*1.3,5+rand()*(33-j*6),1.4);
      }
      // Asymmetric ridges and sunlit slopes, with a strip of reflective water.
      for(const [k,base] of [51,59,66].entries()) {
        const shade=['#9f539d','#663f92','#403780'][k];
        const light=['#ed839a','#af5baa','#7951ae'][k];
        for(let x=0;x<W;x++) {
          const a=x*.052+k*4, b=x*.117+k*1.2;
          const d=Math.abs(220-x)/220;
          const y=base+Math.cos(a)*5+Math.sin(b)*3-Math.abs(Math.sin(a*.47))*16*d+rand()*1.5;
          rect(g,shade,x,y,1,78-y);
          if ((Math.sin(a)-Math.cos(b))*(220-x)<0)rect(g,light,x,y,1,rand()*4+.7);
        }
      }
      rect(g,'#bb7bbc',0,72,W,16);
      for (let n=0;n<288;n++){
        const x=rand()*W;
        rect(g, Math.abs(x-228)<rand()*45?'#ffd296':'#7658ae',x,72+rand()*13,rand()*12+1);
      }
      return art;
    }
    function treeLine(far) {
      const layer=bitmap(), g=layer.getContext('2d');
      const tone=far?'#292b65':'#11173f';
      for(let x=1;x<W;x+=1+Math.floor(rand()*5)){
        const y=77+Math.sin(x*.047)*5+(far?-3:1);
        const size=Math.round(5+(far?14:24)*rand()*(1+Math.cos(x*.04))*.5);
        rect(g,tone,x,y-size,2,size+16);
        for(let t=0;t<size;t++){
          const radius=Math.max(0,Math.floor(t*.235-(t%5)*.39+rand()));
          rect(g,tone,x-radius,y-size+t,radius*2+1);
        }
        rect(g,tone,x,y,6,H-y);
      }
      return layer;
    }
    function trail() {
      const layer=bitmap(), g=layer.getContext('2d');
      rect(g,'#181231',0,floor,W,15);
      for(let n=0;n<460;n++){
        const x=rand()*W;
        rect(g,n%3?'#312044':'#402952',x,floor+3+rand()*12,1+rand()*6,rand()*2+1);
      }
      for(let x=0;x<W;x++){
        rect(g,'#753b68',x,floor,1,4+rand()*4);
        rect(g,'#98516b',x,floor,1,3+rand()*2);
        rect(g,'#26896d',x,floor,1,2+rand()*3);
        rect(g,'#60cf75',x,floor,1,1+rand()*1.5);
        rect(g,'#beef81',x,floor,1);
        if(rand()<.18){
          rect(g,'#57bd83',x,floor-1-rand()*2,1,3);
          if(rand()<.17)rect(g,'#ffafc9',x-1,floor-4,3,2);
        }
      }
      return layer;
    }
    const sky=skyArt(), hills=treeLine(true), trees=treeLine(false), ground=trail();
    function scrollLayer(image,d) {
      const offset=Math.floor(d%W);
      ctx.drawImage(image,-offset,0);
      if (offset) ctx.drawImage(image,W-offset,0);
    }
    const face=[
      '   ###     ###  ',
      '  #www#   #www# ',
      '  #wwww###wwww# ',
      ' #wwwwwwwwwwwww#',
      ' #ww###########w',
      ' #w#bbbbbbbbbbb#',
      ' #w#bbccbbbbccb#',
      ' #w#bbccbbbbccb#',
      ' #s#bbccbbbbccb#',
      ' #ssbbbbbbbbbb# ',
      '  #sswwwwwwww#  ',
      '   #ccccccccc#  ',
      '   #ss#wwwww#   ',
      '  #ww#wwwwwc#   ',
      '  #ss#sssss#    ',
      '   ########     '
    ];
    let distance=0, elevation=0, velocity=0, clock=0, score=0;
    const coinX=i=>116+Math.floor(i/3)*166+(i%3)*25;
    const coins=Array.from({length:6},(_,i)=>({x:coinX(i),y:57-(i%3===1?10:0),found:false}));
    const particles=[];
    function character() {
      const x=playerX-8;
      const step=Math.floor(distance/6)%4;
      const y=floor-19-Math.round(elevation)-(elevation===0?step%2:0);
      const pal={'#':'#0c1125',b:'#1b2241',s:'#a1acc9',w:'#f9f8ff',c:settings.color};
      rect(ctx,'#0f142975',x-3,floor-1,21,2);
      for(let i=0;i<10;i++) rect(ctx,pal.c,x-i+3,y+11+Math.sin(i*.5+clock*11)*1.3,1,3);
      for(let i=0;i<2;i++){
        const off=elevation?(i?3:-3):Math.round(Math.sin(step*Math.PI/2)*(i?3:-3));
        const bottom=elevation?(i?0:2):(Math.abs(off)===3?1:0);
        rect(ctx,pal['#'],x+4+i*5+off,y+16-bottom,5,4);
        rect(ctx,pal.s,x+5+i*5+off,y+16-bottom,3,3);
      }
      face.forEach((row,j)=>{
        for(let i=0;i<row.length;i++)if(pal[row[i]])rect(ctx,pal[row[i]],x+i,y+j);
      });
    }
    function coin(x,y,phase){
      const width=Math.round(2+3*Math.abs(Math.cos(phase)));
      rect(ctx,'#ffba4f2b',x-width-2,y-6,width*2+4,12);
      rect(ctx,'#9e4a1a',x-width,y-3,width*2,8);
      rect(ctx,'#ff9d16',x-width,y-4,width*2,8);
      rect(ctx,'#ffc32c',x-width+1,y-5,width*2-2,10);
      rect(ctx,'#ffed6d',x-width+1,y-5,width*2-2,7);
      rect(ctx,'#f79b14',x-1,y-3,2,6);
      rect(ctx,'#fffbd4',x-width,y-3,2,3);
    }
    function draw(){
      ctx.drawImage(sky,0,0);
      scrollLayer(hills,distance*.09);
      scrollLayer(trees,distance*.28);
      scrollLayer(ground,distance);
      for(let i=0;i<12;i++)rect(ctx,'#fffca1b0',((W+i*81-(distance*.45)%W)%W),76+Math.sin(clock*2+i)*6);
      for(const c of coins)if(!c.found)coin(Math.round(c.x),c.y,clock*3+c.y);
      character();
      for(const p of particles) rect(ctx,p.color,p.x,p.y,2,2);
    }
    // Hız arttıkça her karede daha çok yol alırız. dt, saniye cinsinden geçen süre.
    function update(dt){
      const step=dt*settings.speed*14;
      clock+=dt;
      distance+=step;
      velocity-=420*dt;
      elevation=Math.max(0,elevation+velocity*dt);
      if(elevation===0)velocity=0;
      for(const c of coins){
        c.x-=step;
        if(c.x < -8){c.x+=332;c.found=false;}
        if(!c.found && Math.abs(c.x-playerX)<12 && Math.abs(c.y-(floor-10-elevation))<13) {
          c.found=true;
          gold.textContent=String(++score).padStart(2,'0');
          for(let i=0;i<8;i++) particles.push({x:c.x,y:c.y,dx:rand()*90-45,dy:-rand()*85,life:.3,color:i%2?'#fffacc':'#ffd151'});
        }
      }
      for(let i=particles.length-1;i>=0;i--){
        const p=particles[i];
        p.x+=p.dx*dt; p.dy+=dt*310; p.y+=p.dy*dt;
        if((p.life-=dt)<=0)particles.splice(i,1);
      }
    }
    let frameId=0, last=0;
    function frame(now){
      if(now-last>=1000/60-1){
        update(Math.min(.04,(now-last)/1000));
        draw();
        last=now;
      }
      frameId=requestAnimationFrame(frame);
    }
    function stop(){
      cancelAnimationFrame(frameId);
    }
    function start(){
      stop();
      last=performance.now();
      frameId=requestAnimationFrame(frame);
    }
    function jump(){
      if(elevation>0)return;
      // Zıplama gücü ilk dikey hızı belirler. Yer çekimi her karede bu hızı azaltır.
      velocity=settings.jump*15;
      for(let i=0;i<8;i++)particles.push({x:playerX,y:floor-3,dx:-rand()*66,dy:-rand()*50,life:.18,color:settings.color});
    }
    function reset(){
      clock=distance=velocity=elevation=score=0;
      gold.textContent='00';
      particles.length=0;
      coins.forEach((c,i)=>{c.found=false;c.x=coinX(i);});
      draw();
    }
    draw();
    return {jump,draw,start,stop,reset};
  }

  const defaults={speed:6,jump:12,color:'#c6f24e'};
  const settings={...defaults};
  const gold=inside('#lab-gold');
  const game=miniOyun(stage,gold,settings);
  let paused=motion.matches, onscreen=true;
  const pauseBtn=inside('[data-lab-pause]');
  const jumpBtn=inside('[data-lab-jump]');
  function sync(){
    if(!paused && !document.hidden && onscreen && !document.querySelector('dialog[open]')) game.start();
    else game.stop();
    lab.toggleAttribute('data-paused',paused);
    inside('[data-lab-state]').textContent=paused?'Duraklatıldı':'Canlı önizleme';
    pauseBtn.title=paused?'Devam et':'Duraklat';
    pauseBtn.setAttribute('aria-label',pauseBtn.title);
    pauseBtn.querySelector('path').setAttribute('d',paused?'M4 2 18 10 4 18Z':'M4 3h4v14H4zm8 0h4v14h-4Z');
  }
  function jump(){
    if(paused){ paused=false; sync(); }
    game.jump();
  }
  const colors=lab.querySelectorAll('[data-lab-color]');
  const knobs=lab.querySelectorAll('[data-lab-field]');
  const range={speed:[2,12],jump:[7,15]};
  function displaySettings(){
    for(const knob of knobs){
      const name=knob.dataset.labField;
      const [min,max]=range[name];
      knob.querySelector('output').value=settings[name];
      knob.querySelector('[data-change="-1"]').disabled=settings[name]<=min;
      knob.querySelector('[data-change="1"]').disabled=settings[name]>=max;
    }
    for(const btn of colors)btn.setAttribute('aria-pressed',String(settings.color===btn.dataset.labColor));
    inside('#lab-hex').value=settings.color;
    game.draw();
  }
  for(const knob of knobs) for(const b of knob.querySelectorAll('button')){
    b.addEventListener('click',()=>{
      const name=knob.dataset.labField;
      const [min,max]=range[name];
      settings[name]=Math.max(min,Math.min(max,settings[name]+Number(b.dataset.change)));
      displaySettings();
    });
  }
  for(const btn of colors)btn.addEventListener('click',()=>{
    settings.color=btn.dataset.labColor;
    displaySettings();
  });
  // Share only the game renderer and the chosen constants, never the hosting page or its session.
  const download=inside('[data-lab-download]');
  function sourceFile() {
    const color = /^#[0-9a-f]{6}$/.test(settings.color) ? settings.color : defaults.color;
    return `<!doctype html>
<html lang="tr"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Altın Koşusu · YTPAVLOV</title>
<style>
body{background:#090a10;color:#eef2ff;font:16px system-ui;margin:0;display:grid;place-items:center;min-height:100vh}
main{width:min(94%,960px)}
header,footer{display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:1em 0}
strong{color:#ffda64}button{font:inherit;padding:.6em 1em;background:#c6f24e;border:none;border-radius:10px;cursor:pointer}
canvas{width:100%;image-rendering:pixelated;touch-action:manipulation;cursor:pointer;border-radius:12px}
</style></head><body>
<main>
<header><b>Altın Koşusu</b><strong>Altın <span id="puan">00</span></strong></header>
<canvas width="320" height="100" aria-label="Zıpla ve altınları topla"></canvas>
<footer><span>Zıplamak için ekrana dokun veya Boşluk tuşuna bas.</span><button id="oynat">Duraklat</button></footer>
</main>
<script>
'use strict';
// 1. Bu üç değeri değiştir, dosyayı kaydet ve tarayıcıda yenile.
const hız = ${settings.speed};          // 2 ile 12 arasında
const zıplama = ${settings.jump};      // 7 ile 15 arasında
const renk = "${color}";  // Karakterin gözleri ve atkısı

// 2. Oyunu çiz ve tuşları bağla.
const sahne = document.querySelector('canvas');
const puan = document.getElementById('puan');
const düğme = document.getElementById('oynat');
const oyun = miniOyun(sahne, puan, {speed: hız, jump: zıplama, color: renk});
let durdu = matchMedia('(prefers-reduced-motion: reduce)').matches;
function güncelle() {
  düğme.textContent = durdu ? 'Devam et' : 'Duraklat';
  if (durdu || document.hidden) oyun.stop();
  else oyun.start();
}
function zıpla() {
  if (durdu) { durdu = false; güncelle(); }
  oyun.jump();
}
sahne.addEventListener('click', zıpla);
düğme.addEventListener('click', event => { durdu = !durdu; güncelle(); if (event.detail) düğme.blur(); });
document.addEventListener('visibilitychange', güncelle);
document.addEventListener('keydown', event => {
  if (event.code === 'Space' && event.target !== düğme) {
    event.preventDefault();
    if (!event.repeat) zıpla();
  }
});
güncelle();

// 3. Oyun döngüsü, fizik, piksel çizimleri ve puan hesabı.
${miniOyun.toString()}
</script>
</body></html>`;
  }
  if (typeof URL.createObjectURL==='function') {
    download.hidden=false;
    download.addEventListener('click',()=>{
      const file=new Blob([sourceFile()],{type:'text/html;charset=utf-8'});
      const link=document.createElement('a');
      link.href=URL.createObjectURL(file);
      link.download='ytpavlov-altin-kosusu.html';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    });
  }
  pauseBtn.addEventListener('click',()=>{paused=!paused;sync();});
  inside('[data-lab-reset]').addEventListener('click',()=>{
    Object.assign(settings,defaults);
    game.reset();
    displaySettings();
  });
  inside('.lab-playfield').addEventListener('click',jump);
  jumpBtn.addEventListener('click',jump);
  // After a pointer adjustment, keep Space assigned to jumping. Keyboard users keep their tab stop.
  lab.addEventListener('click',e=>{
    if (e.detail>0 && e.target.closest('[data-change], [data-lab-color], [data-lab-reset]'))
      jumpBtn.focus({preventScroll:true});
  });
  // Do not take Space away from fields, dialogs, links or scrolling elsewhere.
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented || e.code!=='Space' || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || !onscreen) return;
    if(e.target!==document.body && e.target!==jumpBtn && e.target!==stage.parentElement)return;
    if(document.querySelector('dialog[open], .nav-drop.open, #site-nav-links.open'))return;
    e.preventDefault();
    if(!e.repeat)jump();
  });
  const watchDialogs=new MutationObserver(sync);
  document.querySelectorAll('dialog').forEach(d=>watchDialogs.observe(d,{attributes:true,attributeFilter:['open']}));
  document.addEventListener('pav:open-editor',e=>{
    const template=e.detail?.template||'runner';
    document.dispatchEvent(new CustomEvent('pav:studio',{detail:{template,source:sourceFile()}}));
  });
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener?.('change',()=>{if(motion.matches){paused=true;sync();}});
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      onscreen=entries[0].intersectionRatio>=.36;
      sync();
    },{threshold:[0,.36]}).observe(stage);
  }
  displaySettings();
  sync();
})();

