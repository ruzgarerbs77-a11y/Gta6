import * as THREE from 'three';

const mount=document.querySelector('#game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9fc4c7);
scene.fog=new THREE.Fog(0x9fc4c7,28,95);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,180);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffe7c1,0x59604b,2.1));
const sun=new THREE.DirectionalLight(0xffe0b0,2.2);sun.position.set(-15,25,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);

const mat=(c,rough=1)=>new THREE.MeshStandardMaterial({color:c,roughness:rough});
const groundMat=mat(0x9a8b70), stone=mat(0x77766b), cream=mat(0xd8c4a0), plaster=mat(0xe4cba3), red=mat(0x9e5942), teal=mat(0x52766d), dark=mat(0x292c2a), skin=mat(0xc98e66), blue=mat(0x41627b);
function box(parent,x,y,z,w,h,d,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function cyl(parent,x,y,z,r1,r2,h,m,seg=8){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
function sphere(parent,x,y,z,r,m){const o=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}

// Sokak zemini ve kaldirimlar
box(scene,0,-.35,0,100,.5,100,groundMat);
for(let z=-36;z<=36;z+=4) box(scene,0,-.08,z,7,.18,3.8,mat(z%8?0x827b6b:0x8e826e));
box(scene,-4.1,.05,0,.8,.25,82,stone);box(scene,4.1,.05,0,.8,.25,82,stone);

// Binalar: iki sıra eski İstanbul evleri
for(let side of [-1,1]) for(let z=-32;z<=32;z+=8){
 const g=new THREE.Group();scene.add(g);g.position.set(side*7,0,z);
 const colors=[plaster,red,teal,cream];const wall=colors[Math.floor((z+40)/8)%colors.length];
 box(g,0,2,0,5,4,6,wall);
 box(g,0,4.15,0,5.25,.35,6.25,mat(0x51483e));
 for(let yy=1.5;yy<=3.1;yy+=1.35) for(let xx of [-1.45,1.45]){
  box(g,xx,yy,3.04,.85,1,.12,mat(0x4b3329));
  box(g,xx,yy,.12,.65,.78,.08,mat(0x9db4b1));
  box(g,xx-.39,yy,.2,.08,1,.12,mat(0x6a4330));box(g,xx+.39,yy,.2,.08,1,.12,mat(0x6a4330));
 }
 box(g,0,.85,3.08,1.05,1.7,.15,mat(0x49372b));
 // cati
 const roof=new THREE.Mesh(new THREE.ConeGeometry(4.1,1.8,4),mat(0x754b3a));roof.rotation.y=Math.PI/4;roof.position.y=5;roof.castShadow=true;g.add(roof);
}

// Cami silueti: kubbe, ana bina ve minareler
const mosque=new THREE.Group();mosque.position.set(0,0,-29);scene.add(mosque);
box(mosque,0,2,0,10,4,7,mat(0xd7cbb0));
cyl(mosque,0,4.7,0,3.4,3.4,1.4,mat(0xb9a98c),16);
const dome=new THREE.Mesh(new THREE.SphereGeometry(3.2,12,8,0,Math.PI*2,0,Math.PI/2),mat(0x9a9b91));dome.position.y=5.3;mosque.add(dome);
for(let x of [-4.3,4.3]){cyl(mosque,x,5,0,.38,.55,8,cream,8);cyl(mosque,x,9.3,0,.22,.38,.7,cream,8);const sp=new THREE.Mesh(new THREE.ConeGeometry(.3,1,8),mat(0x8a7860));sp.position.set(x,10.2,0);mosque.add(sp)}
// Sokak lambalari
for(let z=-24;z<=24;z+=12){cyl(scene,-3.6,1.7,z,.07,.07,3.4,dark);box(scene,-3.6,3.35,z,.55,.3,.55,mat(0xe7c77b))}

// Ağaçlar
for(let z=-20;z<=24;z+=11){cyl(scene,5.8,1.3,z,.25,.35,2.6,mat(0x67452e));sphere(scene,5.8,3,z,.95,mat(0x47724e))}

// Oyuncu low-poly karakter
function makePerson(shirt=blue,trousers=dark){
 const g=new THREE.Group();
 const torso=box(g,0,1.25,0,.68,.85,.38,mat(shirt));
 sphere(g,0,1.95,0,.32,skin);
 // saç ve yüz
 sphere(g,0,2.13,-.02,.33,mat(0x382a22));
 box(g,0,1.94,.29,.2,.07,.04,mat(0x34251e));
 for(let x of [-.12,.12]) sphere(g,x,1.99,.285,.035,dark);
 box(g,-.2,.53,0,.22,.65,.25,mat(trousers));box(g,.2,.53,0,.22,.65,.25,mat(trousers));
 box(g,-.2,.16,.08,.28,.18,.42,dark);box(g,.2,.16,.08,.28,.18,.42,dark);
 for(let x of [-.47,.47]){const arm=box(g,x,1.3,0,.2,.7,.2,skin);arm.rotation.z=x<0?-.12:.12}
 g.userData.torso=torso;return g;
}
const player=makePerson(0x356b88,0x303b43);scene.add(player);player.position.set(0,0,5);

// NPC'ler
const npcs=[];
const npcData=[
 {x:-1.6,z:-5,name:'Mahalleli Cemil',line:'Hoş geldin kardeşim! Mahallemize yabancı değilsin artık.'},
 {x:1.6,z:12,name:'Bakkal Hasan',line:'Şu eski sokakların hatırı var. Bir çay içmeden gitme!'},
 {x:2,z:-19,name:'Motorcu Murat',line:'CG motorun sesi başka olur! Dikkatli sür.'}
];
npcData.forEach((d,i)=>{const n=makePerson([0x9a553c,0x6b8655,0xc0a052][i],0x383832);n.position.set(d.x,0,d.z);n.userData={...d,isNpc:true};scene.add(n);npcs.push(n)});

// Basit Tofaş modeli
const car=new THREE.Group();scene.add(car);car.position.set(-2.2,0,21);car.rotation.y=Math.PI;
box(car,0,.72,0,2.1,.75,3.7,mat(0x9b3d30));box(car,0,1.25,-.2,1.75,.65,1.9,mat(0x9b3d30));
box(car,0,1.3,.77,1.55,.48,.06,mat(0x9db6b6));box(car,0,1.3,-1.15,1.55,.48,.06,mat(0x9db6b6));
for(let x of [-1,1])for(let z of [-1.2,1.2]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.2,10),dark);w.rotation.z=Math.PI/2;w.position.set(x,.4,z);car.add(w)}
// CG motor modeli
const bike=new THREE.Group();scene.add(bike);bike.position.set(2.2,0,18);
for(let z of [-.75,.75]){const w=new THREE.Mesh(new THREE.TorusGeometry(.36,.09,6,12),dark);w.rotation.y=Math.PI/2;w.position.set(0,.38,z);bike.add(w)}
box(bike,0,.9,0,.25,.65,.85,mat(0x9b2424));box(bike,0,1.35,-.1,.75,.12,.35,dark);box(bike,0,1.12,.35,.4,.35,.35,mat(0xb7b7ad));

const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='e')interact();if(e.key===' ')jump()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
let joy={x:0,y:0};const stick=document.querySelector('#stick'),knob=document.querySelector('#knob');let active=false;
function setJoy(e){const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=36,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max}joy.x=dx/max;joy.y=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`}
stick.addEventListener('pointerdown',e=>{active=true;stick.setPointerCapture(e.pointerId);setJoy(e)});stick.addEventListener('pointermove',e=>{if(active)setJoy(e)});['pointerup','pointercancel'].forEach(ev=>stick.addEventListener(ev,()=>{active=false;joy={x:0,y:0};knob.style.transform=''}));
document.querySelector('#interact').onclick=interact;document.querySelector('#punch').onclick=punch;document.querySelector('#jump').onclick=jump;
let toastTimer;function toast(t){const el=document.querySelector('#toast');el.textContent=t;el.style.opacity=1;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.opacity=0,2600)}
let nearest=null,attackCooldown=0,jumpV=0;
function interact(){if(nearest){toast(nearest.userData.name+': '+nearest.userData.line)}else toast('Konuşmak için bir mahalleliye yaklaş!')}
function punch(){if(attackCooldown>0)return;attackCooldown=.55;player.userData.torso.rotation.x=-.45;setTimeout(()=>player.userData.torso.rotation.x=0,180);let hit=false;for(const n of npcs){if(player.position.distanceTo(n.position)<2.1){n.position.x+=Math.sign(n.position.x-player.position.x||1)*.7;n.position.z+=Math.sign(n.position.z-player.position.z||1)*.7;toast(n.userData.name+' ile itiştin!');hit=true;break}}if(!hit)toast('Yumruk savurdun!');}
function jump(){if(player.position.y<.03)jumpV=.17}
let yaw=0;const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);attackCooldown=Math.max(0,attackCooldown-dt);
 const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-joy.y;
 const side=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x;
 const moving=Math.hypot(f,side)>.12;
 if(moving){yaw=Math.atan2(side,f);player.rotation.y=yaw;const speed=5.2*dt;player.position.x+=Math.sin(yaw)*speed*Math.min(1,Math.hypot(f,side));player.position.z+=Math.cos(yaw)*speed*Math.min(1,Math.hypot(f,side))}
 player.position.x=THREE.MathUtils.clamp(player.position.x,-3.1,3.1);player.position.z=THREE.MathUtils.clamp(player.position.z,-37,37);
 if(jumpV!==0||player.position.y>.001){player.position.y+=jumpV;jumpV-=.42*dt;if(player.position.y<=0){player.position.y=0;jumpV=0}}
 nearest=null;let min=2.8;for(const n of npcs){const d=player.position.distanceTo(n.position);if(d<min){min=d;nearest=n}}
 document.querySelector('#hint').textContent=nearest?'E / KONUŞ: '+nearest.userData.name:'Mahallede dolaş • NPC bul • E ile konuş';
 const target=new THREE.Vector3(player.position.x,player.position.y+4.5,player.position.z+7.5);camera.position.lerp(target,1-Math.pow(.001,dt));camera.lookAt(player.position.x,1.2,player.position.z);
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
