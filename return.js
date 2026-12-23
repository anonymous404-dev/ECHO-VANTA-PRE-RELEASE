'use strict';
(()=>{
const el=css=>{const e=document.createElement('div');e.style.cssText='position:absolute;z-index:6;display:none;pointer-events:none;'+css;stage.appendChild(e);return e};
const warn=el('left:0;right:0;top:56%;text-align:center;font:60px Creepster,Nosifer,fantasy;letter-spacing:6px;color:#d0021b;text-shadow:0 0 3px #000,0 4px 0 #3a0006');warn.textContent='DO NOT MOVE';
const meter=el('left:35%;width:30%;top:74%;height:6px;background:#0009'),fill=document.createElement('div');fill.style.cssText='height:100%;background:#d0021b';meter.appendChild(fill);
const veil=el('inset:0;box-shadow:inset 0 0 120px 45px #000');veil.style.zIndex=4;
let st='idle',t=0,next=120,memory=0,start=null,inside=false,last=null,acc=0,steps=[];
const inForest=()=>Math.hypot(cam.position.x-170,cam.position.z-60)<90;
function hide(){st='idle';$('nav').style.visibility='';warn.style.display=meter.style.display=veil.style.display='none';echo.visible=false}
function appear(){const c=cam.position,f=cam.getWorldDirection(new V()),a=Math.atan2(f.x,f.z),near=Math.max(3,6-memory);let x,z;
 for(const o of[0,.4,-.4,.9,-.9,3.14]){x=c.x+Math.sin(a+o)*near;z=c.z+Math.cos(a+o)*near;if(!blocked(x,z,.5))break}
 echo.position.set(x,floorY(x,z),z);st='stare';t=0;start=null;warn.style.display=meter.style.display=veil.style.display='block';clips.theme.pause();$('nav').style.visibility='hidden';snd('growl');
 if(memory>=2){say('“YOU CAME BACK.”');try{const u=new SpeechSynthesisUtterance('You came back');u.pitch=.1;u.rate=.6;speechSynthesis.speak(u)}catch(e){}}}
const u0=update;update=dt=>{const busy=$('book').style.display==='flex'||$('bag').style.display==='grid'||sleep>0,c=cam.position;
 if(st!=='idle')echo.visible=false;u0(dt);if(!playing||filming||busy)return;
 const ph=window.scene1(),free=ph===0||ph==='done';if(!free){if(st!=='idle'){st='idle';warn.style.display=meter.style.display=veil.style.display='none'}return}
 const here=inForest();if(here&&!inside){say('Echo Forest. The birds stop singing...');next=5}inside=here;
 if(here&&last){acc+=Math.min(1,Math.hypot(c.x-last.x,c.z-last.z));if(acc>2.2){acc=0;steps.push(S.t+1.1)}}last=c.clone();
 if(steps.length&&S.t>steps[0]){steps.shift();const a=new Audio(clips.step.src);a.volume=.8;a.play().catch(()=>{})}
 if(st==='idle'){if(here||ph==='done'){next-=dt;if(next<0)appear()}return}
 t+=dt;const e=echo.position,dx=c.x-e.x,dz=c.z-e.z,d=Math.hypot(dx,dz)||1;echo.visible=true;
 if(st==='stare'){const hold=5+Math.min(4,memory),moving=move.x||move.y||keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD;
  if(t>1.3){start=start||c.clone();if(moving||Math.hypot(c.x-start.x,c.z-start.z)>.5){st='chase';warn.style.display=meter.style.display='none';snd('roar')}}
  fill.style.width=Math.max(0,100-(t-1.3)/hold*100)+'%';
  if((t*1.6|0)!==((t-dt)*1.6|0))tone(60,.2,.4,'sine',35);
  if(st==='stare'&&t>hold+1.3){st='leave';t=0;memory++;$('nav').style.visibility='';warn.style.display=meter.style.display='none';snd('howl')}}
 else if(st==='chase'){e.x+=dx/d*13*dt;e.z+=dz/d*13*dt;if(d<1.3){S.hp=0;snd('bite');hide();end('YOU MOVED','It remembers how you answer.');return}}
 else{e.x-=dx/d*8*dt;e.z-=dz/d*8*dt;if(t>2.5){hide();next=here?45+Math.random()*30:110+Math.random()*70;clips.theme.play().catch(()=>{});say('It lets you live... for now.')}}
 e.y=floorY(e.x,e.z);echo.scale.setScalar(1.5+Math.min(.4,memory*.1));echo.rotation.y=Math.atan2(c.x-e.x,c.z-e.z)+(st==='leave'?3.14:0)};
const b0=build;build=()=>{b0();const m=new THREE.InstancedMesh(new THREE.SphereGeometry(.16,8,4,0,6.3,0,1.6),new THREE.MeshBasicMaterial({color:0x4dffd0}),140),o=new THREE.Object3D();
 for(let i=0;i<140;i++){const a=hash(i,1)*6.28,r=Math.sqrt(hash(i,2))*75,x=170+Math.cos(a)*r,z=60+Math.sin(a)*r;o.position.set(x,height(x,z)+.12,z);o.scale.setScalar(.5+hash(i,3));o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.frustumCulled=false;scene.add(m)};
const r0=reset;reset=()=>{r0();hide();next=inForest()?8:120;inside=false;last=null;steps=[]};
})();
