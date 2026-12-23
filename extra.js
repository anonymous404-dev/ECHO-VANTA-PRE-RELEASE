'use strict';
const DAY=1200,CELL=5.5,RAD=LOW?7:9,RIV=[z=>25+30*Math.sin(z*.02),z=>-70+25*Math.sin(z*.015)];
let ground,trees=[],bush,last_c='',npcs=[],friends={},net={conns:[]},hostEcho=null,models={},mixers=[],quiet=0,gone=0,scareCool=30,behind=null,sendT=0,lastHits=0;
height=(x,z)=>{const h=(fbm(x*.045,z*.045)-.5)*3.5+.9,d=Math.min(...RIV.map(f=>Math.abs(x-f(z))));return -1.2+(h+1.2)*THREE.MathUtils.smoothstep(d,4,11)};
function forest(soil,nrm,wm,lm,ld,rough){soil.repeat.set(1,1);nrm.repeat.set(1,1);rough.repeat.set(1,1);
 const gg=new THREE.PlaneGeometry(128,128,64,64);gg.rotateX(-Math.PI/2);
 ground=new THREE.Mesh(gg,new THREE.MeshStandardMaterial({map:soil,normalMap:nrm,roughnessMap:rough}));ground.receiveShadow=true;ground.frustumCulled=false;scene.add(ground);
 const inst=(g,m,n,dm)=>{const a=new THREE.InstancedMesh(g,m,n);a.frustumCulled=false;a.castShadow=true;if(dm)a.customDepthMaterial=dm;scene.add(a);return a};
 trees=[11,108,205].map(s=>{const[w,l]=fractal(s);const t=[inst(w,wm,100),inst(l,lm,100,ld)];if(LOW)t[1].castShadow=false;return t});
 const q=[];for(let i=0;i<9;i++){const p=new THREE.PlaneGeometry(.9,.9);p.rotateX(hash(i,7)*2-1);p.rotateY(i*2.1);p.translate(hash(i,1)-.5,.3+hash(i,2)*.6,hash(i,3)-.5);q.push(p)}
 bush=inst(merge(q),lm.clone(),340,ld);bush.material.color.set(0x5f8f4a);recenter(0,6,true)}
function recenter(x,z,force){const cx=Math.round(x/CELL),cz=Math.round(z/CELL),key=(cx>>1)+','+(cz>>1);if(!force&&key===last_c)return;last_c=key;
 const gx=Math.round(x/4)*4,gz=Math.round(z/4)*4,p=ground.geometry.attributes.position,u=ground.geometry.attributes.uv;
 ground.position.set(gx,0,gz);for(let i=0;i<p.count;i++){const wx=p.getX(i)+gx,wz=p.getZ(i)+gz;p.setY(i,height(wx,wz));u.setXY(i,wx/5,wz/5)}
 p.needsUpdate=u.needsUpdate=true;ground.geometry.computeVertexNormals();if(water)water.position.set(gx,-.25,gz);
 const o=new THREE.Object3D(),n=[0,0,0];let b=0;parts=[];
 for(let i=cx-RAD;i<=cx+RAD;i++)for(let j=cz-RAD;j<=cz+RAD;j++){if((i-cx)**2+(j-cz)**2>RAD*RAD)continue;
  const tx=(i+hash(i,j)-.5)*CELL,tz=(j+hash(j,i+3)-.5)*CELL,v=hash(i+9,j)*3|0;
  if(!felled.has(i+','+j)&&hash(i,j+17)<dens(tx,tz)&&height(tx,tz)>-.1&&!SH.some(([x,z])=>Math.abs(tx-x)<7&&tz>z-6&&tz<z+14)&&Math.hypot(tx,tz-6)>5&&n[v]<100){o.position.set(tx,height(tx,tz),tz);o.rotation.y=hash(j,i)*6;o.scale.setScalar(.75+hash(i+5,j+2)*.8);o.updateMatrix();trees[v].forEach(m=>m.setMatrixAt(n[v],o.matrix));trees[v][1].setColorAt(n[v],leafCol(tx,tz));n[v]++;parts.push({x:tx,z:tz,r:.45*o.scale.x,k:i+','+j,v,s:o.scale.x})}
  const bx=tx+2.4,bz=tz+1.7;if(b<340&&!SH.some(([x,z])=>Math.hypot(bx-x,bz-z)<7)&&height(bx,bz)>-.2){o.position.set(bx,height(bx,bz),bz);o.scale.setScalar(.7+hash(i,j+4));o.updateMatrix();bush.setMatrixAt(b++,o.matrix)}}
 trees.forEach((t,v)=>t.forEach(m=>{m.count=n[v];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}));bush.count=b;bush.instanceMatrix.needsUpdate=true}
// mutated Echo: warped flesh, ribs, spines, fanged jaw, claws
makeEcho=()=>{const g=new THREE.Group(),flesh=skin(0xb9aeb4),bone=new THREE.MeshStandardMaterial({color:0xd8cfb8,roughness:.35}),gore=new THREE.MeshStandardMaterial({color:0x3a0208,roughness:.25}),eye=new THREE.MeshBasicMaterial({color:new THREE.Color(5,.1,.15)});
 const add=(geo,mat,x,y,z,par=g,rx=0,rz=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,0,rz);m.castShadow=true;par.add(m);return m};
 const warp=(geo,a)=>{const p=geo.attributes.position,v=new V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=1+(noise(v.x*9+v.y*5,v.z*9+v.y*7)-.5)*a;p.setXYZ(i,v.x*k,v.y,v.z*k)}geo.computeVertexNormals();return geo};
 const limb=(r,l)=>warp(new THREE.CylinderGeometry(r,r*.35,l,9,10),.8),spike=(r,l)=>new THREE.ConeGeometry(r,l,5);
 add(warp(new THREE.CylinderGeometry(.4,.13,1.4,16,18),.65),flesh,0,2.05,0,g,.5);
 for(let i=0;i<5;i++){for(const s of[-1,1])add(new THREE.TorusGeometry(.3-i*.025,.025,5,10,2),bone,s*.04,2.45-i*.17,.18-i*.08,g,1.9,s*.5);add(spike(.06,.55-i*.05),bone,0,2.6-i*.22,-.15-i*.1,g,-1.2)}
 add(warp(new THREE.SphereGeometry(.26,18,14),.35),flesh,0,2.85,.55).scale.set(.75,1,1.35);add(new THREE.SphereGeometry(.17,10,8),gore,0,2.7,.78).scale.set(1,1.2,.8);
 for(let i=0;i<8;i++){const x=(i-3.5)*.038;add(spike(.018,.14),bone,x,2.79,.9,g,Math.PI);add(spike(.018,.12),bone,x,2.6,.87)}
 for(const x of[-.11,.11])add(new THREE.SphereGeometry(.028,6,5),eye,x,2.95,.83);
 g.limbs=[[-.45,2.45,2.1],[.45,2.45,2.1],[-.22,1.45,1.5],[.22,1.45,1.5]].map(([x,y,l],i)=>{const j=new THREE.Group();j.position.set(x,y,0);g.add(j);const s=Math.sign(x);
  add(limb(.13,l*.55),flesh,s*.12,-l*.25,-.08,j,.25,s*.22);add(limb(.09,l*.55),flesh,s*.2,-l*.73,0,j,-.3,-s*.08);add(new THREE.SphereGeometry(.09,8,6),bone,s*.24,-l*.5,-.16,j);
  if(i<2)for(let k=-1;k<2;k++)add(spike(.025,.45),bone,s*.17+k*.07,-l-.12,.1,j,2.7);return j});
 g.tail=[];for(let i=0;i<9;i++){const t=add(warp(new THREE.SphereGeometry(.17-i*.011,9,7),.7),i>6?eye:flesh,0,1.4,-i*.25);g.tail.push(t);if(i%2&&i<7)add(spike(.04,.24),bone,0,.18,0,t)}
 g.scale.setScalar(1.8);scene.add(g);echo=g};
// GLB models with AnimationMixer and LOD
function place(name,parent,h){const m=models[name];if(!m)return false;const c=THREE.SkeletonUtils.clone(m.scene),box=new THREE.Box3().setFromObject(c),k=h/(box.max.y-box.min.y);c.scale.multiplyScalar(k);c.position.y-=box.min.y*k;
 c.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}});const lod=new THREE.LOD();parent.userData.model=lod;lod.addLevel(c,0);lod.addLevel(new THREE.Object3D(),45);parent.add(lod);
 if(m.animations.length){const x=new THREE.AnimationMixer(c),clips=m.animations;mixers.push(x);parent.userData.play=r=>{const cl=THREE.AnimationClip;const a=x.clipAction(clips.find(q=>r.test(q.name))||clips[0]);if(parent.userData.a!==a){if(parent.userData.a)parent.userData.a.fadeOut(.3);a.reset().fadeIn(.3).play();parent.userData.a=a}};parent.userData.play(/idle/i)}return true}
const glow=c=>new THREE.Mesh(new THREE.OctahedronGeometry(.16),new THREE.MeshBasicMaterial({color:new THREE.Color(...c)}));
const LINES={Mara:['My brother went past the west river. Do not run at night.','Walking is safe. Running rings the dinner bell.'],Tobin:['I was the radio man in 1997. The signal still answers.','Its tail is how it hears. Cut it three times.'],Ilse:['The roots carry sound. That is how they find us.','Forge the armor, then reach any river.']};
const oldBuild=build;build=()=>{oldBuild();
 [['Mara',4,-4],['Tobin',-18,-30],['Ilse',48,20]].forEach(([name,x,z],i)=>{const g=new THREE.Group();g.position.set(x,height(x,z),z);const l=glow([4,1.6,.3]);l.position.set(.7,.4,0);g.add(l);scene.add(g);npcs.push({name,g,i:0})});
 const L=new THREE.GLTFLoader();['npc','survivor'].forEach(n=>L.load(`assets/${n}.glb`,m=>{models[n]=m=m.animations.length?m:autoRig(m);
  if(n==='npc')npcs.forEach(p=>place(n,p.g,1.75));
  if(n==='echo'){echo.traverse(o=>{if(o.isMesh)o.visible=echo.tail.indexOf(o)>5});place(n,echo,2.7)}},undefined,()=>{}))};
$('talk').onpointerdown=()=>{const n=S.near;if(n){S.met[n.name]=true;say(n.name+': "'+LINES[n.name][n.i++%2]+'"')}};
// your own jumpscare video and sounds (assets folder)
const HP=6,clips={};
for(const n of['theme','roar','growl','bite','acid','pain','slash','step','splash','whisper','death']){const a=new Audio();a.onerror=()=>{a.onerror=null;a.src=`assets/sounds/${n}.wav`};a.src=`assets/sounds/${n}.mp3`;clips[n]=a}
clips.theme.onerror=null;clips.theme.src='assets/audio/theme.mp4';clips.theme.loop=true;clips.theme.volume=.4;clips.step.volume=clips.splash.volume=.35;
function snd(n){const a=clips[n];a.currentTime=0;a.play().catch(()=>{})}
let filming=false;const film=$('scare');
function stopFilm(){filming=false;film.pause();film.style.display='none'}
film.onended=film.onerror=film.onclick=stopFilm;
function scare(){/* Screen-covering scare video intentionally disabled: keep gameplay camera unobstructed. */stopFilm();if($('scary').checked)say('Something moved behind you. Stay alert.');}
for(const id of['go','again'])$(id).addEventListener('click',()=>snd('theme'));
// story tasks
const TASKS=[['Find Mara at the lantern','Mara'],['Find Tobin, the radio man','Tobin'],['Find Dr. Ilse across the river','Ilse'],['Run at night to draw out the Echo'],['Cut its tail until it falls'],['Take the core (press Strike)'],['Seal it: wade into a river']];
function story(){const done=[S.met.Mara,S.met.Tobin,S.met.Ilse,echo.visible||S.core||S.armor,S.core||S.armor,S.armor];let i=done.findIndex(d=>!d);if(i<0)i=6;
 if(i>S.task&&S.task>=0)say('Task complete');S.task=i;let where='';const n=npcs.find(p=>p.name===TASKS[i][1]),at=n?n.g.position:i===4&&echo.visible?echo.position:i===5&&S.core?S.core.position:null;
 if(at){const dx=at.x-cam.position.x,dz=at.z-cam.position.z;let r=Math.atan2(-dx,-dz)-S.yaw;r=Math.atan2(Math.sin(r),Math.cos(r));where=` (${Math.hypot(dx,dz)|0} m ${Math.abs(r)<.8?'ahead':Math.abs(r)>2.3?'behind':r>0?'left':'right'})`}
 $('task').textContent=`Task ${i+1}/7: ${TASKS[i][0]}${where}`}
// moves models that have no animation clips
function sway(g,t){const u=g.userData,m=u.model;if(!m||u.play)return;const p=g.position,v=u.last?Math.min(1,Math.hypot(p.x-u.last.x,p.z-u.last.z)*25):0;(u.last||(u.last=p.clone())).copy(p);
 m.position.y=Math.abs(Math.sin(t*7))*.12*v;m.rotation.z=Math.sin(t*7)*.07*v;m.rotation.x=.18*v;m.scale.y=1+Math.sin(t*2)*.015}
const oldEnd=end;end=(a,b)=>{clips.theme.pause();if(a==='YOU WERE HEARD'){snd('death');scare()}oldEnd(a,b)};
const oldReset=reset;reset=()=>{oldReset();echo.visible=false;quiet=gone=lastHits=0;behind=null;scareCool=30;S.met={};S.task=-1;stopFilm();S.t=0;recenter(0,6,true)};
// multiplayer (PeerJS): the host runs the Echo
const send=d=>net.conns.forEach(c=>c.open&&c.send(d));
function wire(c){net.conns.push(c);c.on('data',d=>{
 if(d.hit){if(echo.visible){S.hits++;if(S.hits%4===0){S.state='flee';S.timer=6}if(S.hits>=HP){echo.visible=false;gone=120}}return}
 if(d.echo!==undefined){hostEcho=d.echo;S&&(S.sync=d.t)}
 (d.all||[d.me]).forEach(f=>{if(!f||f.id===net.id)return;let q=friends[f.id];if(!q){q=friends[f.id]={g:new THREE.Group()};const l=glow([.3,2,3]);l.position.y=1.9;q.g.add(l);scene.add(q.g);place('survivor',q.g,1.75)}q.d=f;q.seen=performance.now()})});
 c.on('close',()=>{net.conns=net.conns.filter(x=>x!==c);say('A survivor went silent.')})}
function online(host){if(!window.Peer){$('err').textContent='Co-op library did not load.';return}if(net.peer)net.peer.destroy();
 const code=host?String(1000+Math.random()*9000|0):$('code').value.trim();if(!code){$('err').textContent='Type the room code first.';return}
 net={conns:[],host,peer:host?new Peer('echovanta-'+code):new Peer()};$('err').textContent='Connecting...';
 net.peer.on('open',id=>{net.id=id;if(host){$('err').textContent='Room code '+code+'. Share it, then tap Enter.';net.peer.on('connection',wire)}else{const c=net.peer.connect('echovanta-'+code);wire(c);c.on('open',()=>$('err').textContent='Joined. Tap Enter.')}});
 net.peer.on('error',e=>$('err').textContent='Co-op failed: '+e.type)}
$('host').onclick=()=>online(true);$('join').onclick=()=>online(false);
const oldUpdate=update;update=dt=>{if(filming)return;const c=cam.position,guest=net.peer&&!net.host&&net.conns.length;
 POOL.x=c.x;POOL.z=c.z;
 const clock=(guest&&S.sync!==undefined?S.sync:S.t+560)%DAY,night=clock>=600;gone-=dt;
 const loud=Object.values(friends).find(f=>f.d.noise>35);
 if(!guest){quiet=S.noise>35||loud?0:quiet+dt;
  if(!echo.visible&&night&&gone<0&&!S.core&&(S.noise>40||loud)){const a=S.yaw+(Math.random()-.5)*2;echo.position.set(c.x+Math.sin(a)*26,0,c.z+Math.cos(a)*26);echo.visible=true;S.state='INVESTIGATE';S.hits=0;S.target.copy(c);snd('roar')}
  if(echo.visible&&(!night||quiet>90)){echo.visible=false;gone=20}
  if(echo.visible&&loud&&S.noise<=35){S.target.set(loud.d.x,0,loud.d.z);S.state='INVESTIGATE'}}
 oldUpdate(dt);if(!playing)return;recenter(c.x,c.z);
 if(guest){if(S.hits>lastHits){send({hit:1});}lastHits=S.hits;
  if(hostEcho){const[x,z,r,st,op]=hostEcho;S.open=Math.max(S.open,op);echo.visible=true;echo.position.set(x,height(x,z),z);echo.rotation.y=r;S.state=st}else echo.visible=false}
 sendT-=dt;if(sendT<0&&net.conns.length){sendT=.1;const me={id:net.id,x:c.x,z:c.z,yaw:S.yaw,noise:S.noise};
  send(guest?{me}:{t:S.t+560,echo:echo.visible?[echo.position.x,echo.position.z,echo.rotation.y,S.state,S.open]:null,all:[me,...Object.values(friends).map(f=>f.d)]})}
 for(const id in friends){const f=friends[id],d=f.d,p=f.g.position,mv=Math.hypot(d.x-p.x,d.z-p.z);p.x+=(d.x-p.x)*.2;p.z+=(d.z-p.z)*.2;p.y=height(p.x,p.z);f.g.rotation.y=d.yaw+Math.PI;if(f.g.userData.play)f.g.userData.play(mv>.5?/run/i:mv>.05?/walk/i:/idle/i);if(performance.now()-f.seen>5000){scene.remove(f.g);delete friends[id]}}
 mixers.forEach(m=>m.update(dt));story();sway(echo,S.t);npcs.forEach(n=>sway(n.g,S.t));Object.values(friends).forEach(f=>sway(f.g,S.t));
 if(echo.visible&&echo.userData.model&&!echo.userData.play)echo.userData.model.rotation.x=S.wind>0?-.35:S.open>0?.45:.1;
 if(echo.userData.play)echo.userData.play(S.wind>0?/attack/i:S.state==='hunt'?/run/i:/walk/i);
 S.near=npcs.find(n=>Math.hypot(n.g.position.x-c.x,n.g.position.z-c.z)<3.5);$('talk').style.display=S.near?'block':'none';
 // day and night blend
 const day=THREE.MathUtils.clamp(Math.min(600-clock,clock)/45,0,1);
 scene.background.setHex(0x070911).lerp(new THREE.Color(0x56646c),day);scene.fog.color.copy(scene.background);scene.fog.density=.04-.016*day;
 sun.intensity=1.1+day;sun.color.setHex(0x8fa6ff).lerp(new THREE.Color(0xffe2b8),day);scene.children.find(o=>o.isHemisphereLight).intensity=.55+.7*day;moon.visible=day<.5;
 if(echo.visible)$('info').textContent+='  |  Echo health '+'▮'.repeat(Math.max(0,HP-S.hits));$('info').textContent+=night?'  |  Night':`  |  Dusk in ${Math.ceil((600-clock)/60)} min`;
 // scares
 scareCool-=dt;if(behind){behind.t-=dt;const turn=Math.abs(S.yaw-behind.yaw);if(turn>2.2||behind.t<0){scare();behind=null;$('blooded').textContent=''}}
 else if(night&&scareCool<0&&$('scary').checked){scareCool=80+Math.random()*90;behind={yaw:S.yaw,t:6};$('blooded').textContent=['LOOK BEHIND YOU','IT SMELLS YOU','DO NOT RUN'][Math.random()*3|0];snd('whisper')}
 const k=$('stick').firstChild;k.style.transform=`translate(${move.x*38}px,${move.y*38}px)`};
