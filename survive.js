'use strict';
const inv={ammo:12,wood:0,meat:0,fish:0,cooked:0,food:100,tools:false,pages:[]},felled=new Set();
const SH=[[-12,422],[-30,35],[55,-60],[-45,-90],[48,186],[174,-70]];
const BOOK=["FIELD JOURNAL — ENTRY 01\n\nI don't know how many days we've been hiding in this shelter. The radio stopped working yesterday, and the generator outside keeps making a sound that I swear resembles someone breathing. We used to believe the forest was empty after the evacuation, but now I understand how stupid that was. Something is moving between the trees. I saw it standing beside the old road just before the fog swallowed everything. It had the shape of a man, but there was something terribly wrong with its head. There were no eyes. No sockets I could recognize, no movement in its face, nothing that could have been watching us. Yet when Daniel stepped outside, it turned toward him immediately. It knew exactly where he was. It knew when he ran. It followed every sound he made until the forest went silent again. We tried hiding behind the generator, beneath the floor, inside the locked storage room. It always found us. I still don't understand how something without eyes can hunt so perfectly. Maybe it doesn't see us at all. Maybe it remembers us. If anyone finds this book, don't answer the voices in the trees. Don't follow footsteps that sound like your own. And if you hear someone calling your name from the darkness, stay where you are. Whatever is out there has learned how humans sound when they are afraid.",
'II. The smugglers. They call it VANTA and ship it through old tunnels. Men vanish at night. They blame animals.',
'III. The experiment. Decades ago scientists fed the compound to living tissue. One subject learned to hunt by sound. They named it Echo.',
'IV. The village. The diggers broke into something under the church. The dogs stopped barking. A week later the houses were empty.',
'V. The palace. The crystal is a seal. While it rests on the stone, the island sleeps.',
'VI. The client. The man who hired me funded the first experiment. He knows what wakes when the crystal moves.'];
let act=null,crates=[],deer=[],fire=null,flames,glowL,bed=null,falling=[],loot=[],boat,gun,jy=0,vy=0,sleep=0,cook=0,cast=null,kick=0,howlT=20,chops={},talkN=0;
for(const n of['howl','shot','chop','crack','fire']){const a=new Audio();a.onerror=()=>{a.onerror=null;a.src=`assets/sounds/${n}.wav`};a.src=`assets/sounds/${n}.mp3`;clips[n]=a}
const mats={},mat=c=>mats[c]||(mats[c]=new THREE.MeshStandardMaterial({color:c,roughness:.85}));
function M(g,c,x,y,z,p=scene){const m=new THREE.Mesh(g,mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const bx=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cy=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,8),ball=r=>new THREE.SphereGeometry(r,12,9);
function group(x,z,y){const g=new THREE.Group();g.position.set(x,y===undefined?floorY(x,z):y,z);scene.add(g);return g}
function makeDeer(){const g=new THREE.Group();M(ball(.45),0x8a5a32,0,1.05,0,g).scale.set(.75,.85,1.55);M(ball(.3),0xd9c3a0,0,1.0,-.55,g).scale.set(.8,.8,.6);
 M(cy(.11,.19,.7),0x8a5a32,0,1.45,.68,g).rotation.x=.6;M(ball(.17),0x8a5a32,0,1.75,.95,g).scale.set(.85,.9,1.3);M(cy(.05,.1,.25),0x4a2e1c,0,1.69,1.2,g).rotation.x=1.5;M(ball(.045),0x0a0806,0,1.69,1.33,g);
 for(const s of[-1,1]){M(new THREE.ConeGeometry(.07,.24,6),0x8a5a32,s*.17,1.92,.85,g).rotation.z=-s*.8;M(ball(.028),0x0a0806,s*.13,1.8,1.05,g);
  const a=M(cy(.018,.035,.55),0xcdbb98,s*.17,2.15,.82,g);a.rotation.z=-s*.45;for(const[y,z]of[[2.18,.93],[2.35,.88]])M(cy(.012,.022,.25),0xcdbb98,s*.26,y,z,g).rotation.x=.9}
 g.legs=[[-.2,.45],[.2,.45],[-.2,-.45],[.2,-.45]].map(([x,z])=>{const j=new THREE.Group();j.position.set(x,.95,z);g.add(j);M(cy(.09,.05,.5),0x8a5a32,0,-.22,0,j);M(cy(.04,.03,.45),0x6a4428,0,-.68,0,j);M(cy(.045,.06,.09),0x1a120c,0,-.92,0,j);return j});return g}
function place2(name,parent,len){new THREE.GLTFLoader().load(`assets/${name}.glb`,f=>{const b=new THREE.Box3().setFromObject(f.scene),s=b.getSize(new V()),k=len/Math.max(s.x,s.z);f.scene.scale.multiplyScalar(k);f.scene.position.set(-(b.min.x+b.max.x)/2*k,-b.min.y*k,-(b.min.z+b.max.z)/2*k);parent.children.forEach(c=>c.visible=false);parent.add(f.scene)},undefined,()=>{})}
function spawnCrate(c){for(let i=0;i<30;i++){const a=Math.random()*6.28,d=25+Math.random()*60,x=cam.position.x+Math.cos(a)*d,z=cam.position.z+Math.sin(a)*d;
 if(height(x,z)>0){c.position.set(x,height(x,z),z);return}}}
function stock(){SH.forEach(([x,z],i)=>{const g=group(x,z-1.6);M(bx(1.6,.08,.8),0x6b4a2c,0,.8,0,g);for(const a of[-.7,.7])for(const b of[-.3,.3])M(bx(.09,.8,.09),0x4a321e,a,.4,b,g);
  loot.push({x,z:z-1.2,i,g:M(bx(.36,.08,.28),0x7a1020,.5,.89,0,g),kind:'page'});loot.push({x:x+.9,z:z-1.2,g:M(bx(.3,.22,.22),0xd8d8d0,-.5,.95,0,g),kind:'kit'});
  if(!i){const t=new THREE.Group();g.add(t);M(cy(.025,.025,.6),0x6b4a2c,-.05,.87,.2,t).rotation.z=1.57;M(bx(.14,.05,.22),0x8a9096,.24,.87,.2,t);M(cy(.008,.02,1.5),0x9a7a40,0,.87,-.25,t).rotation.z=1.57;M(bx(.5,.07,.12),0x222428,-.1,.88,0,t);loot.push({x:x-.6,z:z-.8,g:t,kind:'tools'})}});
 // Abandoned remains around the island shelters: stylized bones and dark dried stains, no graphic detail.
 const remains=[[-20,38],[51,-63],[-48,-87],[174,-73],[260,218]];remains.forEach(([rx,rz],ri)=>{const rg=group(rx,rz);const bone=0xb6a78b;M(cy(.07,.09,.75),bone,0,.12,0,rg).rotation.z=.18;for(let j=0;j<5;j++){M(cy(.035,.045,.34),bone,(j-2)*.16,.08,.25+(j%2)*.1,rg).rotation.z=(j-2)*.12;M(ball(.055),0x8f8068,(j-2)*.16,.08,.42+(j%2)*.1,rg)}M(ball(.16),bone,.12,.1,-.35,rg).scale.set(1.3,.65,1);const stain=new THREE.Mesh(new THREE.CircleGeometry(1.05,20),new THREE.MeshBasicMaterial({color:0x3b080d,transparent:true,opacity:.48,depthWrite:false}));stain.rotation.x=-Math.PI/2;stain.position.set(rx,.018,rz);stain.scale.set(1.2,.6,1);scene.add(stain);});
 for(let i=0;i<10;i++){const g=group(0,0,0);M(bx(.55,.35,.4),0x4b5a2e,0,.18,0,g);M(bx(.57,.06,.42),0xc9a227,0,.28,0,g);crates.push(g);spawnCrate(g)}
 for(let i=0;i<7;i++){const g=makeDeer();scene.add(g);const d={g,a:i,dead:0,flee:0};deer.push(d);spawnCrate(g);place2('deer',g,1.8)}
 boat=group(4,466,-.35);const hull=new THREE.Shape();hull.moveTo(-1.4,-3.5);hull.lineTo(1.4,-3.5);hull.quadraticCurveTo(1.7,1,0,4.2);hull.quadraticCurveTo(-1.7,1,-1.4,-3.5);
 M(new THREE.ExtrudeGeometry(hull,{depth:.7,bevelEnabled:true,bevelSize:.15,bevelThickness:.15}),0x6b3f24,0,.8,0,boat).rotation.x=Math.PI/2;M(bx(1.8,.9,1.6),0xd8d0c0,0,1.4,-1.8,boat);M(cy(.05,.06,3),0x4a321e,0,2.4,.6,boat);place2('boat',boat,8);
 gun=new THREE.Group();cam.add(gun);gun.position.set(.24,-.22,-.5);M(bx(.08,.1,.52),0x252a2e,0,0,0,gun);M(cy(.025,.025,.58),0x111519,0,.025,-.42,gun).rotation.x=1.57;M(bx(.07,.18,.14),0x4a321e,0,-.12,.13,gun).rotation.x=.3;M(bx(.06,.12,.22),0x202327,0,.02,.23,gun);const scope=M(cy(.065,.065,.24),0x171a1d,0,.105,-.12,gun);scope.rotation.x=1.57;M(cy(.09,.09,.035),0x111519,0,.105,-.12,gun).rotation.x=1.57;M(cy(.09,.09,.035),0x111519,0,.105,.0,gun).rotation.x=1.57;M(bx(.025,.025,.08),0x555a60,0,.08,-.35,gun);cam.userData.blade.visible=false;
 glowL=new THREE.PointLight(0xff7a22,0,14,2);scene.add(glowL);
 water.geometry=new THREE.PlaneGeometry(150,150,24,24);const u=water.material.uniforms;water.material.vertexShader='uniform float t;varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;w.y+=sin(w.x*.6+t*1.6)*.06+sin(w.z*.9+t*1.1)*.05;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}';water.material.uniforms=u;water.material.needsUpdate=true}
function shoot(){if(!playing||!inv.tools){say('You need the tools from the coast shelter.');return}if(kick>0)return;if(!inv.ammo){say('No ammo. Search the island for a supply crate.');return}
 inv.ammo--;kick=.35;S.noise=100;snd('shot');const o=cam.position,d=cam.getWorldDirection(new V()),p=new V(),miss=q=>{const t=q.clone().sub(o).dot(d);return t<0||t>60?99:q.distanceTo(p.copy(o).addScaledVector(d,t))};
 if(echo.visible){const e=echo.position;let dmg=0;for(let h=.3;h<2.5;h+=.3)if(miss(new V(e.x,e.y+h,e.z))<R_E+.1)dmg=Math.max(dmg,h>1.9?.5:.25);
  if(echo.tail.some(t=>miss(t.getWorldPosition(new V()))<.3))dmg=1;
  if(dmg){S.hits+=dmg;snd('pain');say(dmg===1?'Tail hit!':'Body hit');if(S.hits>=HP){echo.visible=false;S.core=new THREE.Mesh(ball(.3),new THREE.MeshBasicMaterial({color:new THREE.Color(4,.2,.6)}));S.core.position.set(e.x,e.y+1,e.z);scene.add(S.core);say('It falls. Go to the core and press Strike.')}return}}
 const hit=deer.find(q=>!q.dead&&miss(q.g.position.clone().add(new V(0,1.1,0)))<.65);if(hit){hit.dead=.01;say('Deer down')}}
function craft(){if(!playing)return;const c=cam.position,s=SH.find(([x,z])=>Math.hypot(c.x-x,c.z-z)<5);
 if(s&&!bed&&inv.wood>=6){if(!inv.tools||inv.wood<6){say('A bed needs the tools and 6 wood.');return}inv.wood-=6;const g=group(s[0]+1.8,s[1]+.2);bed=g;
  for(const a of[-.55,.55]){M(bx(.12,.18,2.1),0x6b4a2c,a,.35,0,g);for(const b of[-1,1])M(cy(.08,.09,b<0?.9:.55),0x4a321e,a,b<0?.45:.27,b,g)}for(let i=-4;i<=4;i++)M(bx(1.1,.04,.16),0x7a5530,0,.42,i*.22,g);
  M(bx(1.05,.18,1.95),0xc2a868,0,.53,0,g);M(bx(1.09,.08,1.25),0x6e1f24,0,.65,.36,g);M(ball(.24),0xe4ded0,0,.68,-.72,g).scale.set(1.7,.45,.9);M(bx(1.1,.45,.07),0x6b4a2c,0,.75,-1.04,g);snd('chop');say('Bed built')}
 else{if(inv.wood<3){say('A campfire needs 3 wood. Chop a tree.');return}inv.wood-=3;if(fire)scene.remove(fire);const f=cam.getWorldDirection(new V()).setY(0).normalize();fire=group(c.x+f.x*2,c.z+f.z*2);
  for(let i=0;i<9;i++){const a=i*.7;M(new THREE.DodecahedronGeometry(.14),0x55524c,Math.cos(a)*.6,.07,Math.sin(a)*.6,fire)}for(let i=0;i<5;i++){const a=i*1.256;const l=M(cy(.07,.09,.8),0x3d2616,Math.cos(a)*.18,.25,Math.sin(a)*.18,fire);l.rotation.set(-Math.sin(a)*.8,0,Math.cos(a)*.8)}
  flames=[];for(let i=0;i<18;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(.13,.45,5),new THREE.MeshBasicMaterial({color:new THREE.Color(4,1+i%3*.6,.15),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));fire.add(m);flames.push(m)}snd('fire')}}
function chop(t){const c=cam.position;snd('chop');kick=.3;S.noise=Math.max(S.noise,45);chops[t.k]=(chops[t.k]||0)+1;if(chops[t.k]<4)return;snd('crack');felled.add(t.k);
  const g=group(t.x,t.z,height(t.x,t.z));trees[t.v].forEach(m=>{const q=new THREE.Mesh(m.geometry,m.material);q.scale.setScalar(t.s);q.castShadow=true;g.add(q)});falling.push({g,x:t.x,z:t.z,a:.03,w:0,ax:new V(c.z-t.z,0,t.x-c.x).normalize()});recenter(c.x,c.z,true)}
function find(){const c=cam.position,near=(x,z,d)=>Math.hypot(c.x-x,c.z-z)<d;
 for(const l of loot)if(l.g.visible&&near(l.x,l.z,1.8))return[{page:'Take book page',kit:'Take medkit',tools:'Take tools'}[l.kind],()=>{l.g.visible=false;if(l.kind==='page'){inv.pages.push(BOOK[l.i]);say('Page added to your book')}else if(l.kind==='kit'){S.hp=100;say('Wounds bandaged')}else{inv.tools=true;say('Axe, fishing rod and pistol taken')}}];
 const cr=crates.find(g=>g.visible&&near(g.position.x,g.position.z,2));if(cr)return['Take ammo',()=>{inv.ammo+=8;cr.visible=false;cr.userData.respawn=90;say('Ammo collected. Supply cache will replenish elsewhere later.')}];
 const d=deer.find(q=>q.dead&&near(q.g.position.x,q.g.position.z,2.5));if(d&&inv.tools)return['Take meat',()=>{inv.meat+=2;d.dead=d.flee=0;d.g.rotation.z=0;spawnCrate(d.g)}];
 const lg=falling.find(f=>f.done&&near(f.x,f.z,4));if(lg)return['Carry wood',()=>{inv.wood+=4;scene.remove(lg.g);falling.splice(falling.indexOf(lg),1)}];
 if(fire&&near(fire.position.x,fire.position.z,2.5)&&(inv.meat||inv.fish)&&!cook)return['Cook',()=>{cook=6}];
 if(bed&&near(bed.position.x,bed.position.z,2.2))return['Sleep',()=>{sleep=6}];
 if(!inv.tools)return null;
 const t=parts.find(p=>p.k&&near(p.x,p.z,p.r+1.3));if(t)return['Chop tree',()=>chop(t)];
 const f=cam.getWorldDirection(new V()),wx=c.x+f.x*4,wz=c.z+f.z*4;
 if(cast)return[cast.t<0?'Pull now!':'Waiting...',()=>{if(cast.t<0){inv.fish++;say('Caught a fish')}else say('Too early');scene.remove(cast.g);cast=null}];
 if(height(wx,wz)<-.5)return['Cast rod',()=>{const g=group(wx,wz,-.2);M(ball(.09),0xd01828,0,0,0,g);const fish=new THREE.Group();g.add(fish);M(ball(.2),0x7d9aa6,0,-.35,0,fish).scale.set(.45,.8,1.7);M(new THREE.ConeGeometry(.14,.22,4),0x5c7884,0,-.35,-.42,fish).rotation.x=1.57;cast={g,t:4+Math.random()*5}}];return null}
function page(i){const n=inv.pages.length;$('book').style.display='flex';talkN=n?(i+n)%n:0;$('page').textContent=n?inv.pages[talkN]+`  (${talkN+1}/${n})`:'Blank. Search the shelters for pages.'}
const useBefore=$('talk').onpointerdown;$('talk').onpointerdown=()=>{act?act[1]():useBefore()};
let scoped=false;$('scope').onpointerdown=()=>{scoped=!scoped;cam.zoom=scoped?2.35:1;cam.updateProjectionMatrix();$('scopeOverlay').style.display=scoped?'block':'none';$('scope').textContent=scoped?'Unscope':'Scope';gun.visible=inv.tools&&!scoped;say(scoped?'Scope raised. Aim carefully.':'Scope lowered.')};$('fire').onpointerdown=shoot;$('camp').onpointerdown=craft;$('jump').onpointerdown=()=>{if(jy===0)vy=5};
$('eat').onpointerdown=()=>{if(inv.cooked){inv.cooked--;inv.food=Math.min(100,inv.food+40);S.hp=Math.min(100,S.hp+15)}else say('Nothing cooked to eat.')};
$('bk').onclick=()=>page(0);$('prev').onclick=()=>page(talkN-1);$('next').onclick=()=>page(talkN+1);$('shut').onclick=()=>$('book').style.display='none';
const CALL=['I paid you. The crystal is very valuable. Do not be afraid.','Animals. Only animals. Keep walking.','You want more money? Bring it to me first.','Whatever you hear, do not leave that crystal behind.'];
let callN=0;$('call').onpointerdown=()=>{queue=[];qt=0;radio(['You: "What is on this island?"','Client: "'+CALL[callN++%4]+'"'])};
const dry=(x,z)=>height(x,z)>.05&&!walls.some(w=>Math.abs(x-w.x)<w.hx+.5&&Math.abs(z-w.z)<w.hz+.5)&&!parts.some(q=>Math.hypot(x-q.x,z-q.z)<q.r+.45);
function deerAI(d,dt,c,noisy){const p=d.g.position,dist=Math.hypot(p.x-c.x,p.z-c.z);if(dist>110){spawnCrate(d.g);return}
 if(d.dead){d.g.rotation.z=Math.min(1.5,d.g.rotation.z+dt*3);return}
 if(dist<9||(noisy>40&&dist<35))d.flee=5;d.flee-=dt;d.t=(d.t||0)-dt;d.hold=(d.hold||0)-dt;
 if(d.hold<=0){if(d.flee>0)d.want=Math.atan2(p.x-c.x,p.z-c.z);else if(d.t<=0){d.t=2+Math.random()*4;d.walk=Math.random()<.55;d.want=d.a+Math.random()*2-1}}
 let v=d.flee>0?7:d.walk?1:0;const x0=p.x,z0=p.z;
 if(v){const L=Math.max(1.5,v*.4),ok=h=>dry(p.x+Math.sin(h)*L,p.z+Math.cos(h)*L)&&dry(p.x+Math.sin(h)*L/2,p.z+Math.cos(h)*L/2);
  if(!ok(d.want)){const o=[.6,-.6,1.2,-1.2,1.9,-1.9,3.14].find(o=>ok(d.want+o));if(o!==undefined){d.want+=o;d.hold=.8}}
  const turn=Math.atan2(Math.sin(d.want-d.a),Math.cos(d.want-d.a));d.a+=THREE.MathUtils.clamp(turn,-5*dt,5*dt);
  const nx=p.x+Math.sin(d.a)*v*dt,nz=p.z+Math.cos(d.a)*v*dt;if(dry(nx,nz)){p.x=nx;p.z=nz}}
 d.still=v&&Math.hypot(p.x-x0,p.z-z0)<v*dt*.3?(d.still||0)+dt:0;
 if(d.still>1.5||height(p.x,p.z)<=.05){let found=false;for(let r=2;r<=24&&!found;r+=2)for(let i=0;i<12&&!found;i++){const h=i*.524,x=p.x+Math.sin(h)*r,z=p.z+Math.cos(h)*r;if(dry(x,z)){p.set(x,height(x,z),z);d.a=d.want=h;found=true}}if(!found)spawnCrate(d.g);d.still=0}
 p.y+=(height(p.x,p.z)-p.y)*Math.min(1,dt*12);d.g.rotation.y=d.a;d.ph=(d.ph||0)+dt*(v>2?14:6);
 d.g.legs&&d.g.legs.forEach((l,i)=>l.rotation.x=v?Math.sin(d.ph+(i===0||i===3?0:3.14))*(v>2?.7:.35):0)}
const b4=build;build=()=>{b4();stock()};
const up4=update;update=dt=>{if($('book').style.display==='flex')return;
 if(sleep>0){sleep-=dt;const k=Math.min(1,(6-sleep)/1.5,sleep/1.5);$('dark').style.opacity=k;cam.rotation.z=k*.5;cam.position.y=floorY(cam.position.x,cam.position.z)+1.7-k;if(sleep<=0){S.t=650;S.hp=100;S.noise=0;echo.visible=false;cam.rotation.z=0;$('dark').style.opacity=0;say('Morning')}return}
 up4(dt);if(!playing||filming)return;for(const q of crates){if(!q.visible&&q.userData.respawn>0){q.userData.respawn-=dt;if(q.userData.respawn<=0)spawnCrate(q)}}const c=cam.position,h=height(c.x,c.z),T=S.t;
 vy-=14*dt;jy=Math.max(0,jy+vy*dt);if(!jy)vy=0;if(h<-1.1)c.y=.15+Math.sin(T*2.2)*.09+jy*.4;else c.y+=jy;
 inv.food=Math.max(0,inv.food-dt/6);if(!inv.food)S.hp-=dt;
 kick=Math.max(0,kick-dt);gun.visible=inv.tools&&!scoped;gun.position.z=-.5+kick*.25;gun.rotation.x=kick*.5;
 boat.position.y=-.35+Math.sin(T*1.3)*.08;boat.rotation.z=Math.sin(T*.9)*.04;
 falling.forEach(f=>{if(f.done)return;f.w+=Math.sin(f.a)*4*dt;f.a+=f.w*dt;if(f.a>1.5){f.a=1.5;if(f.w>.7){f.w*=-.25;snd('crack')}else f.done=true}f.g.quaternion.setFromAxisAngle(f.ax,f.a)});
 crates.forEach(g=>{if(Math.hypot(g.position.x-c.x,g.position.z-c.z)>150)spawnCrate(g)});
 deer.forEach(d=>deerAI(d,dt,c,S.noise));
 if(fire){flames.forEach((m,i)=>{const k=(T*1.4+i*.137)%1;m.position.set(Math.sin(i*2.4+T*3)*.17*(1-k),.25+k*.8,Math.cos(i*3.1+T*2)*.17*(1-k));m.scale.setScalar(1-k*.8)});glowL.position.copy(fire.position).y+=.8;glowL.intensity=2.4+Math.sin(T*17)*.3+Math.random()*.3}
 if(cook){cook-=dt;if(cook<=0){cook=0;inv.cooked+=inv.meat+inv.fish;inv.meat=inv.fish=0;say('Food is cooked')}}
 if(cast){cast.t-=dt;cast.g.position.y=cast.t<0?-.42:-.2+Math.sin(T*3)*.03;if(cast.t<-2){scene.remove(cast.g);cast=null;say('It got away')}}
 howlT-=dt;if(howlT<0){howlT=25+Math.random()*35;if(!moon.visible)return;snd('howl')}
 act=find();if(act){$('talk').style.display='block';$('talk').textContent=act[0]}
 $('inv').textContent=`Ammo ${inv.ammo} | Wood ${inv.wood} | Raw ${inv.meat+inv.fish} | Cooked ${inv.cooked} | Hunger ${inv.food|0}${cook?' | Cooking...':''}`};
