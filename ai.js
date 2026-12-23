'use strict';
window.brain=true;
const SPRINT=12;
let E={st:'IDLE',t:0,v:0,goal:new V(),seen:0,lost:0,look:0,hits:0,heard:0,n:0},rig=null,R_E=.5,shake=0;
function loadEcho(files){new THREE.GLTFLoader().load(files[0],gl=>{
 if(!gl.animations.length)gl=autoRig(gl,true);
 const m=gl.scene,box=new THREE.Box3(),p=new V();m.updateMatrixWorld(true);
 m.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.frustumCulled=false;const a=o.geometry.attributes.position;
  for(let i=0;i<a.count;i+=7){if(o.isSkinnedMesh){p.fromBufferAttribute(a,i);o.boneTransform(i,p)}else p.fromBufferAttribute(a,i);box.expandByPoint(p.applyMatrix4(o.matrixWorld))}});
 const s=box.getSize(new V()),k=2.4/s.y,fit=new THREE.Group(),pivot=new THREE.Group();R_E=THREE.MathUtils.clamp(Math.min(s.x,s.z)*k/2,.35,.9);
 fit.scale.setScalar(k);fit.position.set(-(box.min.x+box.max.x)/2*k,-box.min.y*k,-(box.min.z+box.max.z)/2*k);fit.add(m);pivot.add(fit);
 echo.children.forEach(c=>c.visible=echo.tail.includes(c));echo.add(pivot);
 let head=null,tail=[];m.traverse(o=>{if(o.isBone){if(!head&&/head/i.test(o.name))head=o;if(/tail/i.test(o.name))tail.push(o)}});
 rig={pivot,head,rest:head&&head.quaternion.clone(),tail,mix:new THREE.AnimationMixer(m),clips:gl.animations,act:null};
 if(!rig.clips.length)new THREE.GLTFLoader().load('assets/echo_anims.glb',a=>rig.clips=a.animations,undefined,()=>say('Echo has a skeleton but no clips: add assets/echo_anims.glb'))},
 undefined,()=>files.length>1?loadEcho(files.slice(1)):say('Echo.glb not found in assets. Using the stand-in.'))}
const preBuild=build;build=()=>{preBuild();loadEcho(['assets/Echo.glb','assets/echo.glb'])};
const blocked=(x,z,r)=>walls.some(w=>Math.abs(x-w.x)<w.hx+r&&Math.abs(z-w.z)<w.hz+r)||parts.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+r);
function sight(a,b){const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1;
 if(parts.some(p=>{const t=((p.x-a.x)*dx+(p.z-a.z)*dz)/l;return t>.05&&t<.95&&Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z)<p.r}))return false;
 for(let t=.1;t<1;t+=.1)if(height(a.x+dx*t,a.z+dz*t)>height(a.x,a.z)+2+(height(b.x,b.z)-height(a.x,a.z))*t)return false;return true}
function cover(c,min,max){const l=parts.filter(p=>{const d=Math.hypot(p.x-c.x,p.z-c.z);return d>min&&d<max});const p=l[Math.random()*l.length|0];
 if(!p)return new V(c.x+min,0,c.z+min);const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz);return new V(p.x+dx/d*(p.r+R_E+.3),0,p.z+dz/d*(p.r+R_E+.3))}
function go(st){E.st=st;E.t=0;E.n=0;const c=cam.position;S.open=st==='RECOVER'?4:0;S.wind=0;
 if(st==='STALK')E.goal=cover(c,12,24);if(st==='RETREAT'){E.goal=cover(c,28,50);snd('pain')}if(st==='CHASE')snd('roar');if(st==='ATTACK'){snd('growl');say('IT LUNGES!')}}
function steer(dt,max){const e=echo.position,dx=E.goal.x-e.x,dz=E.goal.z-e.z,d=Math.hypot(dx,dz);let want=d<.8?0:Math.min(max,d*3);
 E.v+=THREE.MathUtils.clamp(want-E.v,-22*dt,14*dt);if(E.v<.05)return d;
 const base=Math.atan2(dx,dz);let a=base;for(const o of[0,.5,-.5,1,-1,1.6,-1.6,2.4,-2.4]){a=base+o;const L=Math.max(1,E.v*.25);if(!blocked(e.x+Math.sin(a)*L,e.z+Math.cos(a)*L,R_E))break}
 const turn=Math.atan2(Math.sin(a-echo.rotation.y),Math.cos(a-echo.rotation.y));echo.rotation.y+=THREE.MathUtils.clamp(turn,-7*dt,7*dt);
 const step=E.v*dt*Math.max(.2,Math.cos(turn)),x=e.x+Math.sin(echo.rotation.y)*step,z=e.z+Math.cos(echo.rotation.y)*step;
 if(!blocked(x,z,R_E)){e.x=x;e.z=z}else E.v*=.5;return d}
function think(dt){const c=cam.position,e=echo.position,dist=Math.hypot(c.x-e.x,c.z-e.z),sees=dist<40&&sight(e,c),f=cam.getWorldDirection(new V()),watched=sees&&((e.x-c.x)*f.x+(e.z-c.z)*f.z)/(dist||1)>.85;
 E.t+=dt;const heard=S.noise>35&&dist<S.noise*.9;E.heard=heard?E.heard+dt:0;
 if(S.hits>E.hits){E.hits=S.hits;go('STUN')}E.hits=S.hits;if(S.state==='flee'&&E.st!=='STUN')go('RETREAT');if(S.state==='INVESTIGATE'&&E.st!=='INVESTIGATE'){go('INVESTIGATE');E.goal.copy(S.target)}
 if(['IDLE','STALK','INVESTIGATE','SEARCH'].includes(E.st)){if(E.heard>2||(sees&&dist<10))go('CHASE');else if(heard&&E.st!=='INVESTIGATE'){go('INVESTIGATE');E.goal.copy(c);say('It turned its head.')}}
 let max=0;switch(E.st){
  case'IDLE':max=1.3;if(Math.hypot(E.goal.x-e.x,E.goal.z-e.z)<2)E.goal=cover(e,4,12);if(E.t>6&&dist<60)go('STALK');break;
  case'STALK':E.look=watched?E.look+dt:0;max=watched&&E.look<2?1.2:3.2;if(E.look>2){E.goal=cover(c,14,28);E.look=-3}else if(!watched&&E.t>8&&e.distanceTo(E.goal)<2){E.goal=cover(c,9,20);E.t=0;E.n++}
   if(E.n>2&&dist<22)go('CHASE');break;
  case'INVESTIGATE':max=3.5;if(Math.hypot(E.goal.x-e.x,E.goal.z-e.z)<2||E.t>15)go('SEARCH');break;
  case'SEARCH':max=2.8;if(E.t>4||Math.hypot(E.goal.x-e.x,E.goal.z-e.z)<1.5){E.goal=cover(e,3,14);E.t=0;if(++E.n>4)go('IDLE')}break;
  case'CHASE':max=SPRINT;E.lost=sees||heard?0:E.lost+dt;if(!E.lost)E.goal.set(c.x,0,c.z);if(E.lost>4)go('SEARCH');
   if(sees&&dist<4.5)go('ATTACK');else if(sees&&dist>9&&dist<18&&Math.random()<dt*.15){const m=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),new THREE.MeshBasicMaterial({color:new THREE.Color(.6,3,.2)}));m.position.copy(e).y+=2;scene.add(m);acid.push({m,v:c.clone().sub(m.position).normalize().multiplyScalar(8),life:2.5});snd('acid')}break;
  case'ATTACK':echo.rotation.y=Math.atan2(c.x-e.x,c.z-e.z);S.wind=E.t;E.v=0;
   if(E.t>1){const k=Math.min(dist-1.4,11*dt);if(k>0){e.x+=(c.x-e.x)/dist*k;e.z+=(c.z-e.z)/dist*k}}
   if(E.t>1.35){if(dist<3){S.hp-=25;S.hurt=1.2;shake=.6;snd('bite')}go('RECOVER')}break;
  case'STUN':E.v=0;if(E.t>1.2)go('RETREAT');break;
  case'RETREAT':max=11;if(E.t>5)go('RECOVER');break;
  case'RECOVER':E.v=0;if(E.t>4)go('STALK')}
 steer(dt,max);S.state=E.st}
const preUpdate=update;update=dt=>{if(filming)return;preUpdate(dt);if(!playing)return;const guest=net.peer&&!net.host&&net.conns.length,e=echo.position,c=cam.position;
 if(echo.visible){if(!guest)think(dt);else if(S.state==='ATTACK'&&S.hurt<=0&&e.distanceTo(c)<3.5){S.hp-=25;S.hurt=1.4;shake=.6}
  e.y=floorY(e.x,e.z);echo.scale.setScalar(rig?1:1.5);const st=S.state,moving=guest?3:E.v;
  const f=new V(Math.sin(echo.rotation.y),0,Math.cos(echo.rotation.y));
  echo.tail.forEach((t,i)=>{t.visible=!rig||(S.open>0&&i>5);t.position.set(Math.sin(S.t*2+i*.5)*i*.06,1.2,S.open>0?i*.2:-i*.22);if(rig&&rig.tail.length){const b=rig.tail[Math.min(i,rig.tail.length-1)];echo.updateMatrixWorld();echo.worldToLocal(b.getWorldPosition(t.position))}});
  if(!rig)echo.limbs.forEach((l,i)=>l.rotation.x=Math.sin(S.t*moving*2+(i%3?3.14:0))*Math.min(.7,moving*.2));
  if(rig){const want=st==='ATTACK'?/attack/i:st==='STUN'?/hit|stun|scream/i:moving>5?/run|sprint/i:moving>.3?/walk/i:/idle/i;
   const clip=rig.clips.find(a=>want.test(a.name))||rig.clips.find(a=>/idle/i.test(a.name))||rig.clips[0];
   if(clip){const a=rig.mix.clipAction(clip);if(a!==rig.act){a.reset().fadeIn(.25).play();if(rig.act)rig.act.fadeOut(.25);rig.act=a}a.timeScale=moving>5?THREE.MathUtils.clamp(moving/7,.8,1.8):moving>.3?THREE.MathUtils.clamp(moving/1.8,.6,2):1}
   if(rig.head)rig.head.quaternion.copy(rig.rest);rig.mix.update(dt);
   if(rig.head&&moving<.3){rig.rest.copy(rig.head.quaternion);rig.head.rotateY(Math.sin(S.t*.7)*.5);rig.head.rotateZ(Math.sin(S.t*2.3)*.06)}
   const p=rig.pivot,lean=moving>5?.45:st==='STALK'&&moving<.3?.3:st==='STUN'?-.4:0;p.rotation.x+=(lean-p.rotation.x)*Math.min(1,dt*6);p.rotation.z=Math.sin(S.t*(moving>5?19:1.3))*(moving>5?.09:.025)}}
 shake=Math.max(0,shake-dt);cam.rotation.z=0;$('c').style.filter=''};
const preReset=reset;reset=()=>{preReset();E.st='IDLE';E.t=E.v=E.hits=E.heard=0;shake=0};
