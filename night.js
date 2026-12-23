'use strict';
(()=>{
const el=(tag,css,p=stage)=>{const e=document.createElement(tag);e.style.cssText=css;p.appendChild(e);return e};
const sw=el('button','position:absolute;right:188px;bottom:92px',$('hud'));sw.className='clay';
const HOLD=['Rifle','Axe','Rod','Lantern','Hands'];let hold=0,placed=null,lamp,held,set,flies,tree,seen=false,cine=0,froze,beat=0;sw.textContent='Rifle';
sw.onpointerdown=()=>{if(!inv.tools){say('Find the tools and lantern in the coast shelter.');return}hold=(hold+1)%5;if(scoped)$('scope').onpointerdown();sw.textContent=HOLD[hold];say('Holding: '+HOLD[hold])};
const fire0=$('fire').onpointerdown;$('fire').onpointerdown=()=>HOLD[hold]==='Rifle'?fire0():say('Switch to the rifle first.');
const bars=['top','bottom'].map(s=>el('div',`position:absolute;left:0;right:0;${s}:0;height:13%;background:#000;z-index:7;display:none`));
const sub=el('div','position:absolute;left:8%;right:8%;bottom:17%;z-index:7;text-align:center;font:italic 20px Georgia;color:#fff;text-shadow:0 0 6px #000,0 0 3px #000;pointer-events:none');
function lantern(){const g=new THREE.Group();for(const y of[0,.2])M(cy(.08,.09,.03),0x2a2420,0,y,0,g);for(let i=0;i<4;i++)M(bx(.012,.2,.012),0x2a2420,Math.cos(i*1.57)*.07,.1,Math.sin(i*1.57)*.07,g);
 const glow=new THREE.Mesh(cy(.045,.045,.15),new THREE.MeshBasicMaterial({color:0xffc060}));glow.position.y=.1;g.add(glow);M(new THREE.TorusGeometry(.07,.008,5,12),0x2a2420,0,.27,0,g);return g}
const HX=-22,HZ=416;
function hanging(){const g=group(HX,HZ),bark=0x2b2018,bone=0xa89a7c;
 M(cy(.25,.45,6),bark,0,3,0,g);M(cy(.08,.18,2.6),bark,1.1,4.9,0,g).rotation.z=1.45;M(cy(.015,.015,1.3),0x6b5a3a,2,4.2,0,g);
 const b=new THREE.Group();b.position.set(2,3.5,0);g.add(b);
 for(let i=0;i<13;i++){M(cy(.07,.07,.07),bone,Math.sin(i*.5)*.04,-i*.11,0,b);M(bx(.04,.04,.14),bone,Math.sin(i*.5)*.04,-i*.11,-.08,b)}
 for(let i=0;i<4;i++)M(new THREE.TorusGeometry(.24-i*.02,.018,5,14,4.4),bone,0,-.2-i*.13,.05,b).rotation.x=1.75;
 M(ball(.11),0x4a080c,.06,-.42,.1,b).scale.set(.9,1.2,.8);M(ball(.16),0x35100c,-.08,-.78,.08,b).scale.set(1.3,.7,.8);
 M(new THREE.TorusKnotGeometry(.14,.04,48,6,3,5),0x6a2226,0,-1.15,.08,b);M(cy(.025,.015,.7),0x5a161a,.08,-1.6,.08,b).rotation.z=.15;
 const s=M(new THREE.CircleGeometry(.8,16),0x1c0203,2,.03,0,g);s.rotation.x=-1.571;g.body=b;return g}
const b0=build;build=()=>{b0();lamp=new THREE.PointLight(0xffa648,0,18,1.6);scene.add(lamp);held=lantern();held.position.set(-.3,-.36,-.65);cam.add(held);held.visible=false;
 set=lantern();set.visible=false;set.scale.setScalar(1.6);scene.add(set);tree=hanging();
 const a=new Float32Array(240);for(let i=0;i<240;i+=3)a.set([Math.random()*30-15,.4+Math.random()*2.5,Math.random()*30-15],i);const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(a,3));
 flies=new THREE.Points(fg,new THREE.PointsMaterial({color:0xd8ff70,size:.09,transparent:true}));flies.frustumCulled=false;scene.add(flies)};
const speak=t=>{sub.textContent='“'+t+'”';try{speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(t))}catch(e){}};
function stop(){if(cine){cam.zoom=1;cam.updateProjectionMatrix()}cine=0;sub.textContent='';bars.forEach(b=>b.style.display='none');$('hud').style.visibility='visible'}
const u0=update;update=dt=>{u0(dt);if(!playing||filming)return;const c=cam.position,night=(S.t+560)%1200>=600,near=(x,z,d)=>Math.hypot(c.x-x,c.z-z)<d,h=HOLD[hold];
 if(inv.tools&&!inv.lantern){inv.lantern=true;say('Lantern found. Tap the Rifle button to switch to it.')}
 gun.visible=h==='Rifle'&&inv.tools&&!scoped&&!cast;held.visible=h==='Lantern';if(window.hands){if(h==='Axe')hands.axe.visible=true;if(h==='Rod')hands.rod.visible=true}
 const f=cam.getWorldDirection(new V());
 if(held.visible)lamp.position.set(c.x+f.x*.8,c.y,c.z+f.z*.8);else if(placed)lamp.position.copy(set.position).y+=.4;
 lamp.intensity=held.visible||placed?(.3+1.3*(window.nf||0))*(.93+Math.random()*.07):0;
 flies.visible=(window.nf||0)>.5;flies.position.set(c.x,height(c.x,c.z)+Math.sin(S.t)*.2,c.z);flies.rotation.y=Math.sin(S.t*.1)*.3;
 if(placed&&echo.visible&&night&&S.state!=='flee'&&Math.hypot(echo.position.x-set.position.x,echo.position.z-set.position.z)<9){S.state='flee';say('The Echo shrinks from the lantern light.')}
 const shelter=SH.find(([x,z])=>near(x,z,5));
 let mine=null;if(placed&&near(set.position.x,set.position.z,2))mine=['Take lantern',()=>{placed=null;set.visible=false;hold=3;sw.textContent='Lantern'}];
 else if(held.visible&&shelter)mine=['Place lantern',()=>{placed=1;set.position.set(c.x+f.x,floorY(c.x+f.x,c.z+f.z),c.z+f.z);set.visible=true;hold=4;sw.textContent='Hands';say('The lantern keeps this shelter safe.')}];
 if(act&&act[0]==='Sleep'){const go=act[1];act=['Sleep',()=>night?go():say("You can't sleep now. Wait for night.")]}else if(mine&&!(act&&/Take|Cut/.test(act[0])))act=mine;
 if(act){$('talk').style.display='block';$('talk').textContent=act[0]}
 tree.body.rotation.z=Math.sin(S.t*.9)*.07;tree.body.rotation.y=Math.sin(S.t*.4)*.6;
 const dh=Math.hypot(c.x-HX-2,c.z-HZ);beat-=dt;if(dh<16&&beat<0){beat=Math.max(.45,dh/14);tone(60,.18,.35,'sine',35)}
 if(!seen&&dh<9){seen=true;cine=8;cam.zoom=2.2;cam.updateProjectionMatrix();froze=c.clone();move.x=move.y=0;keys.KeyW=keys.KeyA=keys.KeyS=keys.KeyD=false;bars.forEach(b=>b.style.display='block');$('hud').style.visibility='hidden';snd('whisper');speak('There is something here...')}
 if(cine>0){const was=cine;cine-=dt;if(cine<=0){stop();return}c.x=froze.x;c.z=froze.z;const dx=HX+2-c.x,dz=HZ-c.z,k=Math.min(1,dt*3),want=Math.atan2(-dx,-dz);
  S.yaw+=Math.atan2(Math.sin(want-S.yaw),Math.cos(want-S.yaw))*k;S.pitch+=(Math.atan2(tree.position.y+2.8-c.y,Math.hypot(dx,dz))-S.pitch)*k;cam.rotation.set(S.pitch,S.yaw,0);
  if(was>5.5&&cine<=5.5)speak('Is that... a human spine?');if(was>3&&cine<=3)speak('Maybe... maybe it is from some animal.')}};
const r0=reset;reset=()=>{r0();stop();hold=0;sw.textContent='Rifle';placed=null;if(set)set.visible=false;seen=false};
})();
