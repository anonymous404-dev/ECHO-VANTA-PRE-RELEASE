'use strict';
(()=>{
const el=(tag,css,p=stage,t='')=>{const e=document.createElement(tag);e.style.cssText=css;e.innerHTML=t;p.appendChild(e);return e};
el('style','',document.head,`#hud #bar{right:132px;top:6px;gap:5px;z-index:9}#hud #bar .clay{width:62px;height:46px;font-size:12px;opacity:1;line-height:1.3}#dark{display:none}#info{max-width:34%;font-size:11px}
.panel{position:absolute;inset:6% 9%;z-index:20;display:none;overflow-y:auto;background:#140f16f8;border:2px solid #ff1744;border-radius:18px;padding:14px;font:15px Georgia;color:#f3e9e0}.panel,.panel *{touch-action:pan-y!important}
.panel table{width:100%;border-collapse:collapse;margin:8px 0}.panel td{border:1px solid #5a3a44;padding:6px;vertical-align:top}.panel button{font:bold 15px Georgia;padding:10px 16px;margin:4px;border-radius:12px;background:#2a1a22;color:#fff;border:1px solid #ff4d6d}
#guide{position:absolute;left:14px;top:112px;max-width:38%;font:13px Georgia;color:#ffe39a;text-shadow:0 0 4px #000,0 0 4px #000;pointer-events:none}`);
const got={},seen=()=>got;
const DAYS=[[['tools','Get tools from the coast shelter','Walk to the table and press Use'],['clean','Clean the shelter','Stand by a leaf pile and press Use'],['ammo','Get ammo','Use a yellow-striped crate']],
[['chop','Cut a tree','Hold the Axe, then press Chop'],['wood','Carry the wood','Stand by the fallen tree, press Use'],['fire','Build a campfire','3 wood, then Build'],['lamp','Place the lantern','Hold Lantern, press Use']],
[['hunt','Hunt a deer','Hold the Rifle and press Fire'],['meat','Butcher it','Stand by the deer, press Use'],['cook','Cook food','Use the campfire'],['eat','Eat','Press Eat']],
[['fish','Catch a fish','Face water, Use to cast, Use when it says Pull'],['bed','Build a bed','Inside a shelter: 6 wood, then Build'],['sleep','Sleep at night','Use the bed']],
[['crystal','Take the palace crystal','Follow the yellow map dot']]];
const panel=el('div',''),open=html=>{panel.className='panel';panel.innerHTML=html;panel.style.display='block';move.x=move.y=0;const x=el('button','',panel,'✕ Close');x.onclick=()=>panel.style.display='none'};
panel.onpointerdown=e=>e.stopPropagation();
const tasks=()=>open('<h3>Task table</h3>'+DAYS.map((d,i)=>`<b>Day ${i+1}</b><table>${d.map(t=>`<tr><td width="24">${got[t[0]]?'✅':'⬜'}</td><td>${t[1]}</td><td>${t[2]}</td></tr>`).join('')}</table>`).join('')+'<p>Controls: left thumb moves, right side looks. The weapon button changes Rifle, Axe, Rod, Lantern, Hands.</p>');
const bar=$('bar'),tb=el('button','',bar,'📋<br>Tasks');tb.className='clay';tb.onpointerdown=tasks;
$('bk').innerHTML='📖<br>Book';$('call').innerHTML='📻<br>Radio';$('eat').innerHTML='🍖<br>Eat';$('camp').innerHTML='🔨<br>Build';
const build1=$('camp').onpointerdown;$('camp').onpointerdown=()=>{open(`<h3>Build</h3><p>You have <b>${inv.wood} wood</b>. Tools: <b>${inv.tools?'yes':'no'}</b></p><p>🔥 Campfire: 3 wood, built in front of you (outside a shelter).<br>🛏 Bed: 6 wood and tools, built inside a shelter.</p>`);const b=el('button','',panel,'Build here now');b.onclick=()=>{panel.style.display='none';build1()}};
const guide=el('div','',$('hud'));guide.id='guide';
// sounds: growl near, roar at medium range, howl far; wolves at night
const make=n=>{const a=new Audio();a.onerror=()=>{a.onerror=null;a.src=`assets/sounds/${n}.wav`};a.src=`assets/sounds/${n}.mp3`;return a};clips.wolf=make('wolf');
const snd0=snd;let quiet=0,wolfT=8;const dist=()=>Math.hypot(echo.position.x-cam.position.x,echo.position.z-cam.position.z);
const voice=()=>{if(!echo||!echo.visible||quiet>0)return;const d=dist(),n=d<12?'growl':d<30?'roar':'howl';clips[n].volume=n==='howl'?.55:n==='roar'?.8:1;snd0(n);quiet=6};
snd=n=>['growl','roar','howl'].includes(n)?voice():snd0(n);
const holdingAxe=()=>window.hands&&hands.axe.visible;
const chop0=chop;chop=t=>holdingAxe()?chop0(t):say('Hold the axe first: tap the weapon button until it says Axe.');
let ring=0,cool=0,angle=0,centre=null,piles=[],lamp,light,sw,butcher=null,slept=false,lids,blanket,knife,lastA=0,lastM=0,lastC=0,lastF=0,lastW=0;
const think0=think;think=dt=>{if(ring>0){E.v=8;E.st='STALK';S.state='STALK'}else think0(dt)};
// realistic models
const std=(c,r=.8,m=0,map)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const part=(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;p.add(o);return o};
const tube=(pts,r)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q=>new V(...q))),12,r,7);
const lathe=pts=>new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(...q)),18);
const speck=(base,a,b,n)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,128,128);for(let i=0;i<n;i++){g.fillStyle=hash(i,1)<.5?a:b;g.fillRect(hash(i,2)*128,hash(i,3)*128,1.5,5)}return new THREE.CanvasTexture(c)};
function deerLook(g){const fur=std(0xffffff,.95,0,speck('#83552f','#5e3a20','#a9764a',1400)),pale=std(0xd8c6a4),dark=std(0x17100b,.5),horn=std(0xbfa882,.6);g.clear();
 part(g,lathe([[0,-.75],[.22,-.68],[.34,-.4],[.29,0],[.35,.35],[.27,.6],[0,.72]]),fur,0,1.05,0,1.571).scale.set(.85,1,1.05);
 part(g,tube([[0,1.12,.55],[0,1.4,.75],[0,1.68,.85]],.11),fur);part(g,lathe([[0,-.17],[.13,-.12],[.14,.02],[.07,.2],[.05,.3],[0,.33]]),fur,0,1.75,.98,1.75);
 part(g,new THREE.SphereGeometry(.05,8,6),dark,0,1.69,1.3);part(g,new THREE.SphereGeometry(.2,10,8),pale,0,1.1,-.65).scale.set(.9,1,.45);part(g,new THREE.ConeGeometry(.07,.24,8),pale,0,1.18,-.8,-2.4);
 for(const s of[-1,1]){part(g,new THREE.ConeGeometry(.065,.25,8),fur,s*.17,1.93,.85,0,0,-s*.9).scale.z=.4;part(g,new THREE.SphereGeometry(.028,8,6),dark,s*.11,1.8,1.04);
  part(g,tube([[s*.07,1.86,.93],[s*.22,2.12,.86],[s*.38,2.34,.9],[s*.34,2.55,1.02]],.022),horn);part(g,tube([[s*.2,2.09,.87],[s*.2,2.26,1.02]],.015),horn);part(g,tube([[s*.34,2.3,.89],[s*.5,2.46,.86]],.015),horn)}
 g.legs=[[-.18,.45,0],[.18,.45,0],[-.19,-.48,1],[.19,-.48,1]].map(([x,z,back])=>{const j=new THREE.Group();j.position.set(x,.98,z);g.add(j);const k=back?-.13:.02;
  part(j,new THREE.CylinderGeometry(.11,.05,.45,9),fur,0,-.16,k/2,-k*2);part(j,tube([[0,-.36,k],[0,-.62,k*1.3],[0,-.92,0]],.033),fur);part(j,new THREE.CylinderGeometry(.038,.055,.1,8),dark,0,-.94,0);return j})}
const scales=speck('#8ba3a6','#5d777d','#d4dedb',900);
window.fishLook=fishModel=()=>{const g=new THREE.Group(),skin=std(0xffffff,.25,.35,scales),fin=std(0x4e6a70,.5);
 part(g,lathe([[0,-.34],[.035,-.27],[.11,-.05],[.12,.1],[.07,.27],[0,.34]]),skin,0,0,0,1.571).scale.set(.55,1,1.15);
 for(const s of[-1,1]){part(g,new THREE.SphereGeometry(.022,8,6),std(0x050505,.1),s*.055,.03,.23);part(g,new THREE.ConeGeometry(.04,.12,4),fin,s*.075,-.05,.08,-2,0,s).scale.z=.15}
 part(g,new THREE.ConeGeometry(.14,.2,4),fin,0,0,-.4,1.571).scale.x=.1;part(g,new THREE.ConeGeometry(.07,.17,4),fin,0,.15,0,-.7).scale.x=.1;return g};
const steel=std(0xaab2ba,.28,.65),wood=std(0x6d4526,.65),black=std(0x1b1d21,.4,.5),brass=std(0xb8933a,.35,.7);
const slab=(pts,d)=>{const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));return new THREE.ExtrudeGeometry(s,{depth:d,bevelSize:.006,bevelThickness:.006,bevelSegments:1}).translate(0,0,-d/2)};
function tools(){const{axe,rod}=window.hands;axe.clear();part(axe,tube([[0,-.14,0],[0,.14,.025],[0,.42,0],[0,.56,-.01]],.022),wood);
 part(axe,slab([[-.05,.05],[.08,.03],[.19,.09],[.2,-.1],[.08,-.04],[-.05,-.05]],.035),steel,0,.48,0,0,1.571);part(axe,new THREE.CylinderGeometry(.029,.029,.1,8),black,0,-.05,.01);
 rod.clear();const up=new THREE.Group();up.position.set(-.1,.05,0);up.rotation.x=-1.1;rod.add(up);part(up,new THREE.CylinderGeometry(.022,.025,.3,10),std(0xb98d5c,.9));part(up,new THREE.CylinderGeometry(.005,.014,1.3,8),black,0,.8,0);
 part(up,new THREE.TorusGeometry(.045,.018,8,16),steel,0,.08,.05,0,1.571);for(const y of[.5,.85,1.15,1.44])part(up,new THREE.TorusGeometry(.014,.003,5,10),brass,0,y,.02,1.571);part(up,tube([[0,1.45,.02],[0,1.25,.4],[0,.7,.55]],.0015),std(0xeeeeee));
 gun.clear();part(gun,slab([[-.42,-.13],[-.4,.02],[-.14,.03],[.12,.025],[.12,-.025],[-.08,-.035],[-.16,-.09]],.05),wood,0,0,0,0,1.571);
 part(gun,new THREE.CylinderGeometry(.016,.019,.55,12),black,0,.035,-.36,1.571);part(gun,new THREE.BoxGeometry(.05,.05,.2),black,0,.025,-.04);part(gun,new THREE.CylinderGeometry(.028,.028,.22,12),black,0,.1,-.06,1.571);
 for(const z of[-.17,.05])part(gun,new THREE.TorusGeometry(.028,.007,8,14),steel,0,.1,z);part(gun,tube([[.03,.03,.02],[.08,.02,.03],[.09,-.02,.04]],.008),steel);part(gun,new THREE.TorusGeometry(.03,.005,6,14),steel,0,-.04,.03,0,1.571)}
const b=build;build=()=>{b();tools();deer.forEach(d=>deerLook(d.g));
 sw=[...$('hud').querySelectorAll('button')].find(q=>/^(Rifle|Axe|Rod|Lantern|Hands)$/.test(q.textContent));
 lamp=new THREE.Group();part(lamp,new THREE.CylinderGeometry(.11,.13,.06,10),black,0,.03,0);part(lamp,new THREE.CylinderGeometry(.07,.07,.2,10),new THREE.MeshBasicMaterial({color:new THREE.Color(3,1.6,.5)}),0,.16,0);part(lamp,new THREE.ConeGeometry(.12,.09,10),black,0,.31,0);part(lamp,new THREE.TorusGeometry(.07,.008,6,14),steel,0,.4,0);lamp.scale.setScalar(1.4);lamp.visible=false;scene.add(lamp);
 light=new THREE.PointLight(0xffa648,0,16,1.6);scene.add(light);
 knife=new THREE.Group();part(knife,slab([[0,-.022],[.2,-.02],[.27,.012],[.17,.025],[0,.022]],.006),steel);part(knife,new THREE.BoxGeometry(.12,.04,.025),wood,-.06,0,0);part(knife,new THREE.BoxGeometry(.015,.07,.035),brass);knife.visible=false;cam.add(knife);
 blanket=part(cam,new THREE.CylinderGeometry(.55,.55,1.5,20,1,true,-1,2),std(0x6e1f24,.95),0,-1,-.9,0,0,1.571);blanket.material.side=THREE.DoubleSide;blanket.visible=false;
 lids=['top','bottom'].map(s=>el('div',`position:absolute;left:0;right:0;${s}:0;height:0;background:#000;z-index:10;box-shadow:0 0 40px 30px #000;display:none;pointer-events:none`));
 piles=Array.from({length:6},(_,i)=>{const g=group(-12+(i%3-1)*1.7,422+(i<3?.3:1.9));for(let k=0;k<22;k++)part(g,new THREE.CircleGeometry(.09,5),mat(k%2?0x6a5226:0x4a5a24),hash(k,i)*.7-.35,.03+hash(i,k)*.1,hash(k,i+7)*.7-.35,-1.3,0,k);return g})};
const bits=[];const fling=(m,p)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),std(m,.25));o.position.copy(p);o.scale.set(1+Math.random(),.7,1);scene.add(o);const a=Math.random()*6.28;bits.push({o,v:new V(Math.cos(a)*2,2.5+Math.random(),Math.sin(a)*2),t:6})};
const use=$('talk').onpointerdown;$('talk').onpointerdown=()=>{if(butcher)return;
 if(act&&act[0]==='Take meat'){const c=cam.position,d=deer.find(q=>q.dead&&Math.hypot(q.g.position.x-c.x,q.g.position.z-c.z)<2.5);if(d){butcher={t:0,d,done:act[1],n:0,yaw:S.yaw,pitch:S.pitch};const s=new THREE.Mesh(new THREE.CircleGeometry(.6,16),std(0x2e0204,.2));s.rotation.x=-1.571;s.position.copy(d.g.position).y+=.04;scene.add(s);setTimeout(()=>scene.remove(s),40000);return}}use()};
const reset0=reset;reset=()=>{reset0();ring=cool=0;butcher=null;knife.visible=blanket.visible=false;panel.style.display='none'};
const up=update;update=dt=>{if(panel.style.display==='block')return;
 if(sleep>0&&!slept){slept=true;sleep=9;got.sleep=1}
 if(butcher){move.x=move.y=0;keys.KeyW=keys.KeyA=keys.KeyS=keys.KeyD=false}
 up(dt);if(!playing||filming)return;const c=cam.position,T=S.t,e=echo.position;quiet-=dt;
 if(slept){const p=9-Math.max(0,sleep),down=Math.min(1,p/2.5);if(sleep>0){if(bed){c.x=bed.position.x;c.z=bed.position.z+.5;c.y=bed.position.y+1.55-down*.65+Math.sin(T*1.6+p*2)*.015}cam.rotation.set(-.35+down*1.15,0,down*.25);blanket.visible=true;blanket.position.y=-1.35+down*.45+Math.sin(p*2)*.02;
   const shut=p<2.5?0:p<3?Math.sin((p-2.5)*6.28)*.6:p<8?Math.min(1,(p-3)/2):Math.max(0,9-p);lids.forEach(l=>{l.style.display='block';l.style.height=Math.max(0,shut)*52+'%'})}
  else{slept=false;blanket.visible=false;cam.rotation.set(0,S.yaw,0);lids.forEach(l=>l.style.display='none')}return}
 if(butcher){const q=butcher,p=q.d.g.position;q.t+=dt;S.yaw=Math.atan2(c.x-p.x,c.z-p.z);S.pitch=-.75;c.y=p.y+1.25;cam.rotation.set(S.pitch+Math.sin(q.t*9)*.015,S.yaw,0);gun.visible=false;if(window.hands)hands.axe.visible=hands.rod.visible=false;
  knife.visible=true;const k=Math.sin(q.t*9);knife.position.set(.06+k*.13,-.24-Math.abs(k)*.03,-.55);knife.rotation.set(-.3,1.2+k*.25,-.7);
  if(q.t>1.2+q.n*.55&&q.n<6){fling([0x6a0d12,0x8a3038,0x4a0a2a][q.n%3],p.clone().add(new V(0,.7,0)));q.n++;snd0('slash')}
  if(q.t>5){butcher=null;knife.visible=false;S.pitch=q.pitch;q.done()}}
 for(let i=bits.length-1;i>=0;i--){const q=bits[i],p=q.o.position;q.t-=dt;const f=floorY(p.x,p.z)+.05;if(p.y>f){q.v.y-=9.8*dt;p.addScaledVector(q.v,dt)}else{p.y=f;q.o.scale.y=.35}if(q.t<0){scene.remove(q.o);bits.splice(i,1)}}
 // echo circles the shelter once you have seen it
 cool-=dt;const scripted=window.scene1&&scene1(),d=dist();
 if(ring<=0&&cool<0&&echo.visible&&!scripted&&d<30){const f=cam.getWorldDirection(new V());if(((e.x-c.x)*f.x+(e.z-c.z)*f.z)/d>.75){const s=SH.reduce((a,b)=>Math.hypot(a[0]-c.x,a[1]-c.z)<Math.hypot(b[0]-c.x,b[1]-c.z)?a:b);centre=Math.hypot(s[0]-c.x,s[1]-c.z)<40?s:[c.x,c.z];angle=Math.atan2(e.z-centre[1],e.x-centre[0]);ring=30;voice()}}
 if(ring>0){ring-=dt;angle+=dt*.7;echo.visible=true;const x=centre[0]+Math.cos(angle)*11,z=centre[1]+Math.sin(angle)*11,k=Math.min(1,dt*4);e.x+=(x-e.x)*k;e.z+=(z-e.z)*k;e.y=floorY(e.x,e.z);echo.rotation.y=-angle;if(ring<=0){echo.visible=false;cool=90;say('The circling stops. It is gone.')}}
 if(echo.visible&&quiet<=0)voice();
 wolfT-=dt;if(wolfT<0){wolfT=18+Math.random()*20;if((S.t+560)%1200>=600)snd0('wolf')}
 // lantern anywhere
 const holding=sw&&sw.textContent==='Lantern';
 if(lamp.visible&&Math.hypot(c.x-lamp.position.x,c.z-lamp.position.z)<1.8)act=['Take lantern',()=>{lamp.visible=false}];
 else if(holding&&!lamp.visible&&!(act&&/Take|Chop/.test(act[0])))act=['Place lantern',()=>{const f=cam.getWorldDirection(new V()),x=c.x+f.x*1.5,z=c.z+f.z*1.5;lamp.position.set(x,floorY(x,z),z);lamp.visible=true;got.lamp=1;sw.onpointerdown()}];
 light.intensity=lamp.visible?1.8+Math.random()*.1:0;if(lamp.visible){light.position.copy(lamp.position).y+=.6;if(echo.visible&&ring<=0&&e.distanceTo(lamp.position)<9)S.state='flee'}
 const pile=piles.find(g=>g.visible&&Math.hypot(c.x-g.position.x,c.z-g.position.z)<1.3);if(pile&&!(act&&/Take/.test(act[0])))act=['Clean',()=>{pile.visible=false;snd0('slash');if(piles.every(g=>!g.visible)){got.clean=1;say('Shelter is clean')}}];
 if(act){$('talk').style.display='block';$('talk').textContent=act[0]}
 // task progress
 if(inv.tools)got.tools=1;if(inv.ammo>lastA&&lastA!==null&&T>1&&lastA>0)got.ammo=1;if(felled.size)got.chop=1;if(inv.wood>lastW)got.wood=1;if(fire)got.fire=1;if(deer.some(q=>q.dead))got.hunt=1;if(inv.meat>lastM)got.meat=1;if(inv.cooked>lastC)got.cook=1;if(inv.cooked<lastC)got.eat=1;if(inv.fish>lastF)got.fish=1;if(bed)got.bed=1;if(crystal&&!crystal.visible)got.crystal=1;
 lastA=inv.ammo;lastW=inv.wood;lastM=inv.meat;lastC=inv.cooked;lastF=inv.fish;
 const day=DAYS.findIndex(q=>q.some(t=>!got[t[0]])),next=day<0?null:DAYS[day].find(t=>!got[t[0]]);
 guide.innerHTML=(next?`<b>Day ${day+1}: ${next[1]}</b><br>${next[2]}`:'All tasks done')+(ring>0?`<br><b style="color:#ff4d6d">It circles you: ${Math.ceil(ring)} s</b>`:'')};
})();
