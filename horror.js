'use strict';
(()=>{
const el=(tag,css,p=stage)=>{const e=document.createElement(tag);e.style.cssText=css;p.appendChild(e);return e};
el('style','',document.head).textContent=`#hud{z-index:5}#survToggle{top:132px}#survPanel{display:none!important}
#bag{position:absolute;inset:0;z-index:8;display:none;background:linear-gradient(120deg,#0e151cf7,#1b1a18f7);color:#d8d4c8;font:13px Georgia;padding:10px;grid-template:auto 1fr auto/1.1fr 1fr .8fr;gap:10px}
#bag *{touch-action:pan-y!important}#bag>div{min-height:0;overflow:auto}#bag button{background:#202a30;color:#e8dfc8;border:1px solid #6d675a;padding:8px 10px;margin:2px;font:13px Georgia}
.cells{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;align-content:start}.cells button{aspect-ratio:1;font-size:22px!important}.cells small{display:block;font-size:11px}
.mk{position:absolute;transform:translate(-50%,-100%);text-align:center;color:#ffd978;font:bold 12px Georgia;text-shadow:0 0 4px #000;pointer-events:none;white-space:nowrap}
#bk.pulse{box-shadow:0 0 22px 6px #ffd23f}`;
const bag=el('div','');bag.id='bag';
bag.innerHTML=`<div style="grid-column:1/4;letter-spacing:3px;border-bottom:1px solid #6d675a">INVENTORY <button id="bj">Journal</button><button id="bx" style="float:right">✕ Close</button></div><div class="cells" id="bc"></div><div style="text-align:center"><svg viewBox="0 0 100 170" style="height:75%;max-width:100%" fill="#59656b"><circle cx="50" cy="20" r="13"/><path d="M32 37h36l12 55-9 3-9-36v34l5 70H54l-4-55-4 55H33l5-70V59l-9 36-9-3z"/></svg><div id="be"></div></div><div id="bs"></div><div style="grid-column:1/4" id="ba"></div>`;
bag.onpointerdown=e=>e.stopPropagation();
const acts=[['Eat','evfood'],['Drink','evwater'],['Campfire / Bed','evfire'],['Craft rod','evrod'],['Fish','evfish'],['Cook','evcook']];
let note='Tap an item to see what it does.';
function draw(){const items=[['🎯','Rifle ammo',inv.ammo,'Rounds for the hunting rifle.'],['🪵','Wood',inv.wood,'3 for a campfire, 6 for a bed.'],['🥩','Raw meat',inv.meat,'Cook at a campfire.'],['🐟','Fish',inv.fish,'Cook at a campfire.'],['🍲','Cooked food',inv.cooked,'Restores hunger.'],['📖','Book pages',inv.pages.length,'Open Journal to read.'],['💧','Water',sv.water,'Restores thirst.'],['🪢','Rope',sv.rope,'Needed for a fishing rod.']];
 const g=$('bc');g.innerHTML='';for(let i=0;i<12;i++){const b=el('button','',g),it=items[i];if(it&&it[2]){b.innerHTML=`${it[0]}<small>${it[2]}</small>`;b.onclick=()=>{note=it[1]+': '+it[3];draw()}}}
 $('be').innerHTML=(inv.tools?['🔫 Rifle','🪓 Axe','🎣 Rod','🏮 Lantern']:['No tools yet']).map(t=>`<button>${t}</button>`).join('');
 $('bs').innerHTML=[['Health',S.hp],['Hunger',inv.food],['Thirst',sv.thirst],['Stamina',sv.stamina]].map(([n,v])=>`<p>${n} ${Math.max(0,v|0)}<div style="height:5px;background:#333"><div style="height:5px;width:${Math.max(0,v)}%;background:#a8443c"></div></div>`).join('')+`<p style="color:#c9a227">${note}`}
for(const[n,id]of acts){const b=el('button','',$('ba'));b.textContent=n;b.onclick=()=>{$(id).click();note=$('evstatus').textContent;draw()}}
$('survToggle').addEventListener('click',()=>{bag.style.display='grid';move.x=move.y=0;draw()});
const shutBag=()=>bag.style.display='none';$('bx').onclick=shutBag;$('bj').onclick=()=>{shutBag();page(-1)};
// sounds, recoil
clips.shot=new Audio('assets/audio/shot.mp4');let rec=0;
$('fire').onpointerdown=()=>{const n=inv.ammo;shoot();if(inv.ammo<n){S.pitch+=.09;rec+=.09;shake=.18}};
// hands
const hand=()=>{const g=new THREE.Group();cam.add(g);g.visible=false;return g};let axe,rod,axeT=0;
// scare sequence
let ph=0,t=0,sk=null,vel=0,start0,home,weeds=[];
const font="Creepster,Nosifer,fantasy",warn=el('div',`position:absolute;left:0;right:0;top:24%;z-index:6;display:none;text-align:center;pointer-events:none;font:64px ${font};letter-spacing:6px;color:#d0021b;text-shadow:0 0 3px #000,0 4px 0 #3a0006`);warn.textContent='DO NOT MOVE';
function skeleton(){const c=cam.position,d=cam.getWorldDirection(new V()).setY(0).normalize();sk=group(c.x+d.x*2,c.z+d.z*2,c.y+5);const B=0xc9b99a,R0=0x5a0308;
 M(ball(.2),B,0,1.55,0,sk);M(bx(.07,.05,.03),0x100000,-.07,1.57,.19,sk);M(bx(.07,.05,.03),0x100000,.07,1.57,.19,sk);M(cy(.04,.04,.8),B,0,1,0,sk);
 for(let i=0;i<4;i++)M(new THREE.TorusGeometry(.22-i*.02,.025,5,10),B,0,1.28-i*.12,0,sk).rotation.x=1.57;
 for(const s of[-1,1]){M(cy(.035,.025,.75),B,s*.34,1,0,sk).rotation.z=s*.3;M(cy(.05,.03,.85),B,s*.14,.25,0,sk)}
 for(let i=0;i<14;i++)M(ball(.04+hash(i,2)*.05),R0,hash(i,3)*.5-.25,.4+hash(i,4)*1.2,.12,sk);vel=0;shake=1;snd('death');snd('crack')}
const door=()=>{const s=SH.reduce((a,b)=>Math.hypot(a[0]-home[0],a[1]-home[1])<Math.hypot(b[0]-home[0],b[1]-home[1])?a:b);echo.position.set(s[0],0,s[1]+7)};const front=(dist)=>{const c=cam.position,d=cam.getWorldDirection(new V()).setY(0).normalize();echo.position.set(c.x+d.x*dist,0,c.z+d.z*dist)};
const talk0=$('talk').onpointerdown;$('talk').onpointerdown=()=>{const a=act&&act[0];talk0();if(!a)return;if(/Chop|Cut/.test(a))axeT=.6;
 if(a==='Take book page'&&ph===0){ph='read';home=[cam.position.x,cam.position.z];say('Tap OPEN BOOK to read the page.');$('bk').classList.add('pulse');$('openBook').style.display='block'}};
$('openBook').onclick=()=>{page(-1);$('openBook').style.display='none';$('bar').style.display='flex'};const shut0=$('shut').onclick;$('shut').onclick=()=>{shut0();if(ph==='read'){ph='wait';t=0;$('openBook').style.display='none';$('bar').style.display='flex';$('bk').classList.remove('pulse');door();snd('roar');snd('whisper');say('Something breathes behind you...')}};
function clean(){for(let i=0;i<8;i++){const g=group(home[0]+(i%4-1.5)*.9,home[1]+(i<4?1:5+i%2));for(let j=0;j<5;j++)M(new THREE.ConeGeometry(.07,.5+hash(i,j)*.4,4),0x46652c,hash(j,i)*.5-.25,.25,hash(i+3,j)*.5-.25,g);weeds.push(g)}say('It is gone. Clear the weeds in the shelter and courtyard.')}
// guide markers
const pool=Array.from({length:10},()=>{const e=el('div','',$('hud'));e.className='mk';return e}),arrow=el('div','position:absolute;left:50%;top:21%;margin-left:-14px;font-size:28px;color:#ffd23f;text-shadow:0 0 6px #000;pointer-events:none',$('hud')),v=new V();arrow.textContent='⬆';
function marks(){const c=cam.position,list=[];const add=(x,z,n)=>{if(Math.hypot(c.x-x,c.z-z)<30)list.push([x,z,n])};
 loot.forEach(l=>l.g.visible&&add(l.x,l.z,{page:'Book',kit:'Medkit',tools:'Axe, rod, rifle, lantern'}[l.kind]));crates.forEach(g=>g.visible&&add(g.position.x,g.position.z,'Ammo'));deer.forEach(d=>d.dead&&add(d.g.position.x,d.g.position.z,'Meat'));weeds.forEach(g=>add(g.position.x,g.position.z,'Weeds'));
 pool.forEach((e,i)=>{const m=list[i];if(m)v.set(m[0],floorY(m[0],m[1])+1.5,m[1]).project(cam);const on=m&&v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1;e.style.display=on?'block':'none';if(on){e.style.left=(v.x+1)*W/2+'px';e.style.top=(1-v.y)*H/2+'px';e.innerHTML=m[2]+'<br>▼'}});
 const[x,z]=target();arrow.style.transform=`rotate(${S.yaw-Math.atan2(c.x-x,c.z-z)}rad)`}
function collide(p){for(const w of walls){const dx=p.x-THREE.MathUtils.clamp(p.x,w.x-w.hx,w.x+w.hx),dz=p.z-THREE.MathUtils.clamp(p.z,w.z-w.hz,w.z+w.hz),d=Math.hypot(dx,dz);if(d>=.35)continue;
 if(d>1e-4){p.x+=dx/d*(.35-d);p.z+=dz/d*(.35-d)}else if(w.hx>w.hz)p.z=w.z+(p.z<w.z?-1:1)*(w.hz+.35);else p.x=w.x+(p.x<w.x?-1:1)*(w.hx+.35)}}
const loopGrowl=new Audio('assets/sounds/growl.wav');loopGrowl.loop=true;loopGrowl.volume=.42;
const up=update;update=dt=>{if(bag.style.display==='grid'){loopGrowl.pause();loopGrowl.currentTime=0;return;}const c=cam.position,x0=c.x,z0=c.z;if(ph)echo.visible=false;up(dt);if(!playing||filming){loopGrowl.pause();loopGrowl.currentTime=0;return;}if(echo&&echo.visible){if(loopGrowl.paused)loopGrowl.play().catch(()=>{});}else{loopGrowl.pause();loopGrowl.currentTime=0;}
 const dx=c.x-x0,dz=c.z-z0,len=Math.hypot(dx,dz);if(len<5){const n=Math.ceil(len/.15)||1;c.x=x0;c.z=z0;for(let i=0;i<n;i++){c.x+=dx/n;c.z+=dz/n;collide(c)}}
 if(rec>0){const k=Math.min(rec,dt*.3);rec-=k;S.pitch-=k}
 if($('book').style.display==='flex')return;
 if(sk){const floor=floorY(sk.position.x,sk.position.z);if(sk.position.y>floor+.15){vel+=12*dt;sk.position.y=Math.max(floor+.15,sk.position.y-vel*dt);sk.rotation.z+=dt*2;if(sk.position.y<=floor+.15){sk.rotation.set(-1.45,0,.3);shake=.5;snd('bite');const s=M(new THREE.CircleGeometry(.9,16),0x3a0206,0,-.1,-.8,sk);s.rotation.x=1.45}}}
 if(ph&&ph!=='done'&&ph!=='read'){t+=dt;const e=echo.position,ex=e.x-c.x,ez=e.z-c.z,d=Math.hypot(ex,ez)||1,f=cam.getWorldDirection(new V()),moving=move.x||move.y||keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD;echo.visible=true;
  if(ph==='wait'){echo.visible=false;if((f.x*ex+f.z*ez)/d>.5||t>8){ph='stare';t=0;start0=null;snd('growl')}}
  else if(ph==='stare'){warn.style.display='block';if(t>.8){start0=start0||c.clone();if(moving||Math.hypot(c.x-start0.x,c.z-start0.z)>.5){ph='chase';snd('roar')}else if(t>6){ph='run';t=0;snd('howl')}}}
  else if(ph==='run'){warn.style.display='none';e.x+=ex/d*9*dt;e.z+=ez/d*9*dt;if(t>2.5){ph='done';t=40;echo.visible=false;clean()}}
  else if(ph==='chase'){warn.style.display='none';e.x-=ex/d*13*dt;e.z-=ez/d*13*dt;if(d<1.3){snd('bite');S.hp=0;ph=0;echo.visible=false;end('YOU MOVED','It only needed one strike.')}}
  e.y=floorY(e.x,e.z);echo.scale.setScalar(1.5);echo.rotation.y=Math.atan2(c.x-e.x,c.z-e.z)+(ph==='run'?3.14:0)}
 else if(ph){echo.visible=false;warn.style.display='none';if(ph==='done'){t-=dt;if(t<0){t=40+Math.random()*50;snd('howl')}}}
 const w=weeds.find(g=>Math.hypot(c.x-g.position.x,c.z-g.position.z)<1.8);if(w&&!/Take/.test(act?act[0]:'')){act=['Cut weeds',()=>{snd('chop');scene.remove(w);weeds.splice(weeds.indexOf(w),1);if(weeds.length%2===0)inv.wood++;say(weeds.length?weeds.length+' patches left':'Courtyard clear. Press Build to make a campfire.')}];$('talk').style.display='block';$('talk').textContent=act[0]}
 axeT=Math.max(0,axeT-dt);axe.visible=axeT>0;axe.rotation.x=-.9+Math.sin((1-axeT/.6)*Math.PI)*-1+1;rod.visible=!!cast;if(axeT||cast)gun.visible=false;marks()};
const b0=build;build=()=>{b0();axe=hand();axe.position.set(.3,-.4,-.7);M(cy(.025,.03,.6),0x6b4a2c,0,.2,0,axe);M(bx(.04,.14,.22),0x9aa0a6,0,.47,-.08,axe);
 rod=hand();rod.position.set(.3,-.35,-.6);M(cy(.008,.02,1.5),0x9a7a40,-.1,.25,-.55,rod).rotation.x=-1.1;M(cy(.002,.002,.8),0xdddddd,-.1,.18,-1.22,rod)};
const bh=build;build=()=>{bh();window.hands={axe,rod}};
window.scene1=()=>ph;
const r0=reset;reset=()=>{r0();if(ph!=='done')ph=0;if(sk){scene.remove(sk);sk=null}warn.style.display='none';shutBag();$('bk').classList.remove('pulse');rec=0};
})();
