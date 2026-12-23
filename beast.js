'use strict';
// Four-legged Echo, axe combat, collect animations, tracks, heartbeat, speed-ups
makeEcho=()=>{const g=new THREE.Group(),flesh=skin(0xb6aab0),bone=mat(0xd8cfb8),eye=new THREE.MeshBasicMaterial({color:new THREE.Color(5,.1,.15)});
 const add=(geo,m,x,y,z,p=g,rx=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.x=rx;o.castShadow=true;p.add(o);return o};
 add(ball(.4),flesh,0,1.2,.35).scale.set(.85,.9,1.25);add(ball(.3),flesh,0,1.08,-.45).scale.set(.8,.8,1.4);add(cy(.16,.22,.7),flesh,0,1.16,-.05,g,1.57);
 for(let i=0;i<7;i++)add(new THREE.ConeGeometry(.045,.42-Math.abs(i-2)*.04,5),bone,0,1.56-i*.045,.62-i*.2,g,-.5);
 const head=new THREE.Group();head.position.set(0,1.3,.85);g.add(head);add(cy(.12,.18,.45),flesh,0,0,0,head,1.2);add(ball(.21),flesh,0,.07,.3,head).scale.set(.8,.8,1.5);
 const jaw=add(bx(.2,.07,.38),flesh,0,-.14,.4,head,.35);for(let i=0;i<6;i++){const x=(i-2.5)*.033;add(new THREE.ConeGeometry(.014,.11,4),bone,x,-.07,.56,head,3.14);add(new THREE.ConeGeometry(.014,.09,4),bone,x,.07,.16,jaw)}
 for(const s of[-1,1])add(ball(.028),eye,s*.1,.13,.52,head);
 g.head=head;g.jaw=jaw;g.knees=[];g.limbs=[[-.33,1.15,.55,-.25,.45],[.33,1.15,.55,-.25,.45],[-.28,1.05,-.6,-.5,1],[.28,1.05,-.6,-.5,1]].map(([x,y,z,a,b],i)=>{
  const hip=new THREE.Group();hip.position.set(x,y,z);hip.rotation.x=a;g.add(hip);add(ball(.13),flesh,0,0,0,hip);add(cy(.11,.065,.6),flesh,0,-.3,0,hip);
  const knee=new THREE.Group();knee.position.y=-.6;knee.rotation.x=b;hip.add(knee);add(ball(.08),bone,0,0,0,knee);add(cy(.06,.035,.65),flesh,0,-.32,0,knee);
  for(let k=-1;k<2;k++)add(new THREE.ConeGeometry(.022,.24,4),bone,k*.055,-.66,.1,knee,2);hip.base=a;knee.base=b;g.knees.push(knee);return hip});
 g.tail=[];for(let i=0;i<9;i++)g.tail.push(add(ball(.14-i*.01),i>6?eye:flesh,0,1.2,-i*.22));
 g.scale.setScalar(1.5);scene.add(g);echo=g};
let axeSwing=0,phase=0,flyers=[],kneel=0,tracks,trackN=0,trackD=0,beatT=0,lastInv={},lastPos=new V(),fishAt=null,frameN=0;
const prevFire=$('fire').onpointerdown;
$('fire').onpointerdown=()=>{const h=window.hands;if(!h||!h.axe.visible){prevFire();return}if(!playing||axeSwing>0)return;axeSwing=.55;snd('slash');
 const c=cam.position,f=cam.getWorldDirection(new V());
 const t=parts.find(p=>{if(!p.k)return false;const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz);return d<p.r+2.2&&(dx*f.x+dz*f.z)/d>.5});
 if(t){chop(t);const n=chops[t.k]||0;say(n<4?'Chop '+n+'/4':'Timber!');for(let i=0;i<5;i++)throwIt(new THREE.Mesh(bx(.07,.03,.1),mat(0xb08a58)),new V(t.x,c.y-.4,t.z),new V(c.x+Math.random()*2-1,c.y-1.5,c.z+Math.random()*2-1),.6)}
 else if(echo.visible&&Math.hypot(echo.position.x-c.x,echo.position.z-c.z)<3.5){S.hits+=.5;snd('pain');say('The axe bites into it')}};
function throwIt(o,from,to,dur,follow){o.position.copy(from);scene.add(o);flyers.push({o,from:from.clone(),to,t:0,dur,follow})}
function meatModel(){const g=new THREE.Group();M(ball(.14),0x8e1c22,0,0,0,g).scale.set(1.4,.8,1);M(cy(.025,.025,.42),0xe6dcc4,0,0,0,g).rotation.z=1.57;return g}
function fishModel(){const g=new THREE.Group();M(ball(.14),0x7d9aa6,0,0,0,g).scale.set(.5,.8,2);M(new THREE.ConeGeometry(.11,.18,4),0x4f6d78,0,0,-.33,g).rotation.x=1.57;return g}
function setup(){
 const tg=new THREE.PlaneGeometry(.5,.7).rotateX(-1.571),cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');x.fillStyle='#3a0208';x.beginPath();x.ellipse(32,44,13,11,0,0,7);x.fill();for(const i of[-1,0,1]){x.beginPath();x.ellipse(32+i*15,18+Math.abs(i)*6,4,11,i*.4,0,7);x.fill()}
 tracks=new THREE.InstancedMesh(tg,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}),40);tracks.count=0;tracks.frustumCulled=false;scene.add(tracks);
 // speed: leaves stop casting shadows, tiny props too, smaller shadow map, less grass
 trees.forEach(t=>t[1].castShadow=false);scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh){o.geometry.computeBoundingSphere();if(o.geometry.boundingSphere.radius<.22)o.castShadow=false}});
 sun.shadow.mapSize.set(768,768);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
const b9=build;build=()=>{b9();setup()};
const o=new THREE.Object3D(),up9=update;
update=dt=>{up9(dt);if(!playing||filming||$('book').style.display==='flex')return;const c=cam.position,e=echo.position,T=S.t;frameN++;
 if(grass&&grass.count>800)grass.count=800;
 // gait follows the real distance moved, so feet do not slide
 const moved=Math.min(2,Math.hypot(e.x-lastPos.x,e.z-lastPos.z)),v=moved/Math.max(dt,.001);lastPos.copy(e);
 if(echo.visible){const scripted=window.scene1&&scene1()==='stare';
  if(scripted){const side=Math.sin(T*1.1)*1.6,a=echo.rotation.y;e.x+=Math.cos(a)*(side-(echo.side||0));e.z-=Math.sin(a)*(side-(echo.side||0));echo.side=side}else echo.side=0;
  phase+=moved*(v>6?1.3:2.6);
  if(rig){const cl=rig.clips.find(a=>(v>5?/run/i:/walk/i).test(a.name));if(window.scene1&&scene1()&&cl){const a=rig.mix.clipAction(cl);if(a!==rig.act){if(rig.act)rig.act.stop();a.reset().play();rig.act=a}rig.mix.update(dt)}}
  else if(echo.knees){const go=Math.min(1,v/1.5),off=v>6?[0,.5,3.14,3.64]:[0,3.14,3.14,0],amp=v>6?.85:.5;
   echo.limbs.forEach((l,i)=>{const p=phase+off[i];l.rotation.x=l.base+Math.sin(p)*amp*go;echo.knees[i].rotation.x=echo.knees[i].base+Math.max(0,-Math.cos(p))*.9*go});
   echo.head.rotation.y=Math.sin(T*.8)*.5*(1-go);echo.head.rotation.x=Math.sin(phase*2)*.06*go;echo.jaw.rotation.x=S.wind>0?.95:.35+Math.sin(T*3)*.08;
   e.y+=Math.abs(Math.sin(phase))*.08*go+Math.sin(T*2)*.015}
  trackD+=moved;if(trackD>1.3){trackD=0;const i=trackN++%40,s=i%2?.3:-.3,a=echo.rotation.y,x=e.x+Math.cos(a)*s,z=e.z-Math.sin(a)*s;o.position.set(x,floorY(x,z)+.04,z);o.rotation.set(0,a+3.14,0);o.scale.setScalar(1);o.updateMatrix();tracks.setMatrixAt(i,o.matrix);tracks.count=Math.min(40,trackN);tracks.instanceMatrix.needsUpdate=true}}
 const near=echo.visible?Math.hypot(e.x-c.x,e.z-c.z):99;
 beatT-=dt;if(near<16&&beatT<0){beatT=.35+near/24;tone(62,.16,.4,'sine',34)}
 // collect animations, triggered when the bag gains something
 if(cast)fishAt=cast.g.position.clone();const f=cam.getWorldDirection(new V()),hand=()=>new V(c.x+f.x*.9,c.y-.45,c.z+f.z*.9);
 if(inv.meat>lastInv.meat){kneel=1;throwIt(meatModel(),new V(c.x+f.x*1.8,floorY(c.x,c.z)+.3,c.z+f.z*1.8),null,1.1);snd('slash');say('+'+(inv.meat-lastInv.meat)+' meat')}
 if(inv.fish>lastInv.fish&&fishAt){throwIt(fishModel(),fishAt,null,1.3);snd('splash');say('+1 fish')}
 if(inv.wood>lastInv.wood)kneel=.7;lastInv={meat:inv.meat,fish:inv.fish,wood:inv.wood};
 flyers=flyers.filter(q=>{q.t+=dt/q.dur;const k=Math.min(1,q.t);q.o.position.lerpVectors(q.from,q.to||hand(),k);q.o.position.y+=Math.sin(k*3.14)*1.1;q.o.rotation.set(Math.sin(T*18)*.5,k*5,Math.sin(T*22)*.6);if(q.t<1)return true;scene.remove(q.o);return false});
 if(kneel>0){kneel=Math.max(0,kneel-dt);c.y-=Math.sin(Math.min(1,kneel)*3.14)*.6}
 const h=window.hands;if(h){$('fire').textContent=h.axe.visible?'Chop':'Fire';if(axeSwing>0){axeSwing-=dt;const k=1-axeSwing/.55;h.axe.visible=true;h.axe.rotation.x=k<.4?-.9+k*2.8:.22-(k-.4)*4;h.axe.rotation.z=Math.sin(k*3.14)*.5}else h.axe.rotation.z=0}};
