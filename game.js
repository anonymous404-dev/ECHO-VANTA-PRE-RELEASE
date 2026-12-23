'use strict';
const $=id=>document.getElementById(id),V=THREE&&THREE.Vector3;
const stage=$('stage');let W,H,rot=false,R,scene,cam,rtMain,rtRef,post,postCam,postScene,refCam,water,moon,sun,dust,echo,parts=[],acid=[],ready=false,playing=false;const LOW=matchMedia('(pointer:coarse)').matches;let scale=LOW?.65:.75;
function fit(){rot=innerHeight>innerWidth;W=rot?innerHeight:innerWidth;H=rot?innerWidth:innerHeight;
 stage.style.width=W+'px';stage.style.height=H+'px';stage.style.transform=rot?`translateX(${innerWidth}px) rotate(90deg)`:'none';
 if(R){R.setSize(W*scale,H*scale,false);cam.aspect=refCam.aspect=W/H;cam.updateProjectionMatrix();refCam.updateProjectionMatrix();rtMain.setSize(W*scale|0,H*scale|0);post.uniforms.px.value.set(1/(W*scale),1/(H*scale));}}
addEventListener('resize',fit);
for(let i=0;i<22;i++){const d=document.createElement('div');d.className='drip';d.style.cssText=`left:${i*4.6+Math.random()*3}%;width:${5+Math.random()*16}px;height:${8+Math.random()**3*130}px;animation-delay:${Math.random()*2}s;animation-fill-mode:both`;$('enter').appendChild(d);}
fit();
// noise and procedural textures
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),L=THREE.MathUtils.lerp;return L(L(hash(i,j),hash(i+1,j),u),L(hash(i,j+1),hash(i+1,j+1),u),v)}
const fbm=(x,y)=>noise(x,y)*.57+noise(x*2.1,y*2.1)*.29+noise(x*4.3,y*4.3)*.14;
const POOL={x:9,z:-13,r:9};
function height(x,z){const h=(fbm(x*.07,z*.07)-.5)*3+.35,d=Math.hypot(x-POOL.x,z-POOL.z),k=THREE.MathUtils.smoothstep(d,POOL.r*.6,POOL.r*1.4);return -0.9+(h+0.9)*k}
function tex(fn,rep){const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),im=g.createImageData(n,n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const p=(y*n+x)*4,a=fn(x,y);im.data.set([a[0],a[1],a[2],255],p)}g.putImageData(im,0,0);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=4;return t}
function merge(list){const P=[],N=[],U=[];for(const g0 of list){const g=g0.index?g0.toNonIndexed():g0;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);U.push(...g.attributes.uv.array)}
 const o=new THREE.BufferGeometry();[['position',P,3],['normal',N,3],['uv',U,2]].forEach(a=>o.setAttribute(a[0],new THREE.Float32BufferAttribute(a[1],a[2])));return o}
function fractal(seed){const wood=[],leaf=[];let s=seed;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 (function br(p,dir,len,r,d){const end=p.clone().addScaledVector(dir,len),q=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),dir),g=new THREE.CylinderGeometry(r*.62,r,len,d>2?7:4,1,true);
  g.applyQuaternion(q);const m=p.clone().add(end).multiplyScalar(.5);g.translate(m.x,m.y,m.z);wood.push(g);
  if(d===0){const l=new THREE.PlaneGeometry(LOW?2.7:1.7,LOW?2.7:1.7);l.rotateX(rnd()*3);l.rotateY(rnd()*6);l.translate(end.x,end.y,end.z);leaf.push(l);return}
  for(let i=0;i<3;i++){const nd=dir.clone().add(new V(rnd()-.5,rnd()*.35-.05,rnd()-.5).multiplyScalar(1.7)).normalize();br(p.clone().lerp(end,.65+i*.17),nd,len*.68,r*.5,d-1)}
 })(new V(0,-.3,0),new V(0,1,0),4.2,.45,LOW?2:3);return[merge(wood),merge(leaf)]}
function build(){
 R=new THREE.WebGLRenderer({canvas:$('c'),powerPreference:'high-performance'});R.setPixelRatio(1);R.shadowMap.enabled=true;R.shadowMap.type=LOW?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
 scene=new THREE.Scene();scene.background=new THREE.Color(0x0b0d16);scene.fog=new THREE.FogExp2(0x101621,.03);
 cam=new THREE.PerspectiveCamera(72,W/H,.1,160);refCam=cam.clone();cam.rotation.order='YXZ';scene.add(cam);
 scene.add(new THREE.HemisphereLight(0x6677aa,0x1a0f10,.75));
 sun=new THREE.DirectionalLight(0x9fb4ff,1.5);sun.castShadow=true;sun.shadow.mapSize.set(LOW?512:1024,LOW?512:1024);sun.shadow.radius=4;sun.shadow.bias=-.001;
 Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,far:70});scene.add(sun,sun.target);
 moon=new THREE.Mesh(new THREE.SphereGeometry(4,16,12),new THREE.MeshBasicMaterial({color:new THREE.Color(3,3.2,4),fog:false}));scene.add(moon);
 const bump=(x,y)=>fbm(x/9,y/9);
 const nrm=tex((x,y)=>[128+(bump(x-1,y)-bump(x+1,y))*300,128+(bump(x,y-1)-bump(x,y+1))*300,255],40);
 const rough=tex((x,y)=>{const a=150+bump(x+40,y)*105;return[a,a,a]},40);
 const soil=tex((x,y)=>{const a=fbm(x/13,y/13);return[30+a*55,28+a*48,24+a*34]},30);
 const bark=tex((x,y)=>{const a=fbm(x/4,y/30);return[20+a*60,16+a*45,16+a*40]},2);
 const lc=document.createElement('canvas');lc.width=lc.height=128;const lg=lc.getContext('2d');
 for(let i=0;i<90;i++){lg.fillStyle=`hsl(${130+hash(i,1)*40},30%,${24+hash(i,2)*22}%)`;lg.beginPath();lg.ellipse(14+hash(i,3)*100,14+hash(i,4)*100,11,4,hash(i,5)*6,0,7);lg.fill()}
 const lt=new THREE.CanvasTexture(lc),wm=new THREE.MeshStandardMaterial({map:bark,normalMap:nrm,roughness:.95}),
 lm=new THREE.MeshStandardMaterial({map:lt,alphaTest:.5,side:THREE.DoubleSide}),ld=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:lt,alphaTest:.5});
 const o=new THREE.Object3D();
 forest(soil,nrm,wm,lm,ld,rough);
 // planar reflection water with caustics
 rtRef=new THREE.WebGLRenderTarget(384,192);
 water=new THREE.Mesh(new THREE.PlaneGeometry(150,150),new THREE.ShaderMaterial({uniforms:{t:{value:0},ref:{value:rtRef.texture},res:{value:new THREE.Vector2()}},
 vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
 fragmentShader:'uniform float t;varying vec3 w;void main(){float f=pow(1.-clamp(normalize(cameraPosition-w).y,0.,1.),3.);float k=max(0.,sin(w.x*2.+t)*sin(w.z*2.3-t));gl_FragColor=vec4(mix(vec3(.004,.022,.028),vec3(.03,.06,.11),f)+vec3(.01,.04,.05)*k*k,1.);}'}));
 water.rotation.x=-Math.PI/2;water.position.set(POOL.x,-.25,POOL.z);scene.add(water);
 // flow field spores
 const n=700,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([Math.random()*40,Math.random()*6,Math.random()*40],i*3);
 const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(a,3));
 dust=new THREE.Points(dg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},c:{value:new V()}},
 vertexShader:'uniform float t;uniform vec3 c;void main(){vec3 p=position;p.x+=sin(p.z*.3+t*.3)*2.+t*.3;p.z+=cos(p.x*.25+t*.2)*2.;p.xz=c.xz+mod(p.xz-c.xz,40.)-20.;p.y+=sin(t+p.x)*.3;vec4 m=viewMatrix*vec4(p,1.);gl_PointSize=40./-m.z;gl_Position=projectionMatrix*m;}',
 fragmentShader:'void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.25,.35,smoothstep(.5,0.,d)*.8);}'}));dust.frustumCulled=false;scene.add(dust);
 makeEcho();
 const blade=new THREE.Mesh(new THREE.BoxGeometry(.035,.035,.8),new THREE.MeshBasicMaterial({color:new THREE.Color(2.5,.05,.2)}));blade.position.set(.34,-.27,-.7);blade.rotation.set(.45,.2,0);cam.add(blade);cam.userData.blade=blade;
 // post: ambient occlusion, moon shafts, bloom, ACES
 rtMain=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType});rtMain.depthTexture=new THREE.DepthTexture(1,1);
 post=new THREE.ShaderMaterial({uniforms:{tD:{value:rtMain.texture},tZ:{value:rtMain.depthTexture},px:{value:new THREE.Vector2()},m:{value:new THREE.Vector2()},ray:{value:0},t:{value:0},red:{value:0}},
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D tD,tZ;uniform vec2 px,m;uniform float ray,t,red;varying vec2 u;
 float z(vec2 p){return 16./(160.-texture2D(tZ,p).x*159.9);}
 vec3 br(vec2 p){return max(texture2D(tD,p).rgb-.8,0.);}
 void main(){vec3 c=texture2D(tD,u).rgb,b=vec3(0.);float d=z(u),o=0.;
 for(int i=0;i<3;i++){float a=float(i)*2.4,r=4.+float(i)*2.;vec2 q=vec2(cos(a),sin(a))*r*px;
  float g=d-z(u+q);o+=step(.08,g)*step(g,1.2);b+=br(u+q)+br(u-q*2.5);}
 c*=1.-o*.17;c+=b*.13;
 vec2 p=u,s=(m-u)/8.;float sh=0.;if(ray>0.)for(int i=0;i<6;i++){p+=s;sh+=br(p).b;}c+=vec3(.35,.42,.7)*sh*.07*ray;
 c*=1.45*vec3(.95,1.,1.05)*(1.-.55*dot(u-.5,u-.5));c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
 c=pow(c,vec3(1./2.2));gl_FragColor=vec4(c,1.);}`});
 postScene=new THREE.Scene();postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),post));postCam=new THREE.Camera();
 ready=true;fit();
}
function skin(color){const m=new THREE.MeshStandardMaterial({color,roughness:.45,transparent:true,opacity:.92});
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.55,.12,.16)*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.5);')};return m}
function makeEcho(){const g=new THREE.Group(),m=skin(0xc9c3cc);
 const add=(geo,x,y,z,mat=m,par=g)=>{const e=new THREE.Mesh(geo,mat);e.position.set(x,y,z);e.castShadow=true;par.add(e);return e};
 const cyl=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,7);
 add(cyl(.32,.14,1.3),0,2,0).rotation.x=.35;add(new THREE.SphereGeometry(.27,12,9),0,2.85,.4).scale.set(.8,1.25,1);
 const eye=new THREE.MeshBasicMaterial({color:new THREE.Color(4,.1,.2)});for(const x of[-.09,.09])add(new THREE.SphereGeometry(.035,6,5),x,2.9,.65,eye);
 g.limbs=[];for(const[x,y,l]of[[-.42,2.4,1.8],[.42,2.4,1.8],[-.2,1.4,1.45],[.2,1.4,1.45]]){const j=new THREE.Group();j.position.set(x,y,0);g.add(j);add(cyl(.09,.035,l),0,-l/2,0,m,j);g.limbs.push(j)}
 g.tail=[];for(let i=0;i<9;i++)g.tail.push(add(new THREE.SphereGeometry(.16-i*.01,8,6),0,1.4,-i*.25,i>6?eye:m));
 scene.add(g);echo=g}
let ac;function tone(f,d,v,type='sawtooth',end=f/3){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(end,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start();o.stop(n+d)}
let S;const keys={},move={x:0,y:0};let lookId=null,stickId=null,lx=0,ly=0;
function say(t){$('msg').textContent=t;S.msgT=4}
function reset(){if(S&&S.core)scene.remove(S.core);S={hp:100,noise:0,t:0,state:'patrol',timer:0,target:new V(14,0,-26),hits:0,cool:0,dash:0,dcd:0,armor:false,core:null,hurt:0,msgT:0,step:0,yaw:0,pitch:0,atk:5,open:0,wind:0};
 cam.position.set(0,2,6);echo.position.set(14,0,-30);echo.visible=true;acid.forEach(a=>scene.remove(a.m));acid=[];say('Radio: "...it hears you. Cut the tail."')}
function start(){try{
 if(!ready)build();reset();$('enter').style.display=$('end').style.display='none';$('hud').style.display='block';playing=true;
 try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}
 const f=document.documentElement.requestFullscreen;if(f)f.call(document.documentElement).then(()=>screen.orientation.lock('landscape')).catch(()=>{});
 }catch(e){console.error(e);$('err').textContent='Could not start: '+e.message}}
function end(title,text){playing=false;$('endT').textContent=title;$('endP').textContent=text;$('end').style.display='flex';$('hud').style.display='none'}
function strike(){if(!playing||S.cool>0)return;S.cool=.6;S.noise=Math.min(100,S.noise+25);snd('slash');
 if(S.core&&cam.position.distanceTo(S.core.position)<3){scene.remove(S.core);S.core=null;S.armor=true;say('Echo Armor forged. Dash unlocked, footsteps muffled. Now reach the water.');return}
 if(!echo.visible||S.state==='flee')return;const f=cam.getWorldDirection(new V());
 if(echo.tail.some(s=>{const d=s.getWorldPosition(new V()).sub(cam.position);return d.length()<6&&d.normalize().dot(f)>.5})){S.hits++;snd('pain');
  if(S.hits>=HP){echo.visible=false;S.core=new THREE.Mesh(new THREE.IcosahedronGeometry(.35),new THREE.MeshBasicMaterial({color:new THREE.Color(4,.2,.6)}));S.core.position.copy(echo.position).y=height(echo.position.x,echo.position.z)+1;scene.add(S.core);say('The Echo falls. Go to its core and press Strike.')}
  else{if(S.hits%4===0){S.state='flee';S.timer=6}say('Tail hit! '+(HP-S.hits)+' more.')}}
 else say('Missed. Aim at the glowing tail tip.')}
function dash(){if(!playing)return;if(!S.armor){say('Shadow Dash needs Echo Armor.');return}if(S.dcd<=0){S.dash=.25;S.dcd=5}}
$('go').onclick=$('again').onclick=start;
$('strike').onpointerdown=strike;$('dash').onpointerdown=dash;
$('run').onpointerdown=()=>{keys.run=!keys.run;$('run').classList.toggle('on',keys.run)};
const local=e=>rot?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
function stick(x,y){const cx=86,cy=H-82,dx=(x-cx)/45,dy=(y-cy)/45,l=Math.max(1,Math.hypot(dx,dy));move.x=dx/l;move.y=dy/l}
stage.addEventListener('pointerdown',e=>{if(!playing||e.target.tagName==='BUTTON')return;const[x,y]=local(e);if(x<W*.4){stickId=e.pointerId;stick(x,y)}else{lookId=e.pointerId;lx=x;ly=y}});
addEventListener('pointermove',e=>{if(!playing)return;const[x,y]=local(e);if(e.pointerId===stickId)stick(x,y);if(e.pointerId===lookId){S.yaw-=(x-lx)*.006;S.pitch=THREE.MathUtils.clamp(S.pitch-(y-ly)*.005,-1,1);lx=x;ly=y}});
const up=e=>{if(e.pointerId===stickId){stickId=null;move.x=move.y=0}if(e.pointerId===lookId)lookId=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space')strike();if(e.code==='KeyQ')dash()});addEventListener('keyup',e=>keys[e.code]=false);
function update(dt){S.t+=dt;S.cool-=dt;S.dcd-=dt;S.dash-=dt;S.msgT-=dt;S.hurt=Math.max(0,S.hurt-dt);if(S.msgT<0)$('msg').textContent='';
 const k=c=>keys[c]?1:0,mx=move.x+k('KeyD')-k('KeyA'),mz=move.y+k('KeyS')-k('KeyW'),len=Math.min(1,Math.hypot(mx,mz)),run=keys.run||keys.ShiftLeft;
 let sp=(run?7:3.4)*(S.dash>0?4:1);const c=cam.position,wet=height(c.x,c.z)<-.25&&Math.hypot(c.x-POOL.x,c.z-POOL.z)<POOL.r*1.3;if(wet)sp*=.7;
 const s=Math.sin(S.yaw),co=Math.cos(S.yaw),n=Math.max(1,Math.hypot(mx,mz));c.x+=(mx*co+mz*s)/n*sp*dt;c.z+=(mz*co-mx*s)/n*sp*dt;
 for(const p of parts){const dx=c.x-p.x,dz=c.z-p.z,d=Math.hypot(dx,dz);if(d<p.r+.3&&d>0){c.x=p.x+dx/d*(p.r+.3);c.z=p.z+dz/d*(p.r+.3)}}
 c.x=THREE.MathUtils.clamp(c.x,-600,600);c.z=THREE.MathUtils.clamp(c.z,-600,600);
 S.step+=len*sp*dt;if(S.step>2.2){S.step=0;snd(wet?'splash':'step')}
 c.y=floorY(c.x,c.z)+1.7+Math.sin(S.step*2.86)*.06*len;cam.rotation.set(S.pitch,S.yaw,0);
 const made=len*(run?55:20)*(wet?1.6:1)*(S.armor?.4:1);S.noise+=(made-S.noise)*Math.min(1,dt*(made>S.noise?3:1.2));
 cam.userData.blade.rotation.x=.45-Math.max(0,S.cool-.3)*4;
 if(echo.visible&&!window.brain){const e=echo.position,dist=Math.hypot(c.x-e.x,c.z-e.z);let v=1.6;
  if(S.state==='flee'){v=8;S.timer-=dt;S.target.set(e.x*2-c.x,0,e.z*2-c.z);if(S.timer<0)S.state='patrol'}
  else if(S.noise>35){if(S.state==='patrol'){S.state='seek';S.timer=0;snd('roar');say('It heard you. Stand still.')}S.timer+=dt;S.target.set(c.x,0,c.z);if(S.timer>3)S.state='hunt'}
  else if(e.distanceTo(S.target)<1.5){S.state='patrol';S.target.set(c.x+(Math.random()-.5)*40,0,c.z+(Math.random()-.5)*40)}
  if(S.state==='seek')v=2.6;if(S.state==='hunt')v=4.4;
  const d=S.target.clone().sub(e).setY(0);if(S.open>0&&S.state!=='flee'){}else if(dist>3.2||S.state==='flee'){S.wind=0;if(d.length()>.2){d.normalize();e.addScaledVector(d,v*dt);echo.rotation.y=Math.atan2(d.x,d.z)}}
  else{echo.rotation.y=Math.atan2(c.x-e.x,c.z-e.z);if(S.state!=='patrol'){if(!S.wind){snd('growl');say('It rears back. Step away!')}S.wind+=dt;if(S.wind>1.6){if(dist<3.6){S.hp-=18;S.hurt=1;snd('bite')}S.wind=0;S.open=4;say('It is slow to recover. Strike the tail!')}}}
  e.y=height(e.x,e.z);
  S.atk-=dt;S.open-=dt;const warn=S.state==='hunt'&&dist<18&&S.atk<1.8&&!(S.open>0);if(warn&&!S.warned){say('Acid coming. Move!');snd('acid');S.warned=true}
  if(S.atk<0){S.atk=9;S.warned=false;if(S.state==='hunt'&&dist<18&&!(S.open>0)){S.open=3;const a=new THREE.Mesh(new THREE.SphereGeometry(.22,8,6),new THREE.MeshBasicMaterial({color:new THREE.Color(.6,3,.2)}));a.position.copy(e).y+=4.4;scene.add(a);acid.push({m:a,v:c.clone().sub(a.position).normalize().multiplyScalar(7.5),life:2.5})}}
  echo.limbs.forEach((l,i)=>l.rotation.x=Math.sin(S.t*v*2.2+(i%3?Math.PI:0))*.55);
  echo.tail.forEach((t,i)=>{t.position.x=Math.sin(S.t*2+i*.5)*i*(warn?.2:.08);t.position.z=S.open>0?i*.22:-i*.24;t.position.y=S.open>0?1.4-i*.05:1.4+Math.sin(i*.33)*.5});
  echo.scale.setScalar(warn||S.wind>0?1.95:1.8)}
 acid=acid.filter(a=>{a.life-=dt;a.m.position.addScaledVector(a.v,dt);const hit=a.m.position.distanceTo(c)<.8;if(hit){S.hp-=15;S.hurt=1}if(hit||a.life<0){scene.remove(a.m);return false}return true});
 if(S.core)S.core.rotation.y+=dt*2;
 $('blood').style.opacity=Math.min(1,S.hurt+(100-S.hp)/130);
 $('info').textContent=`Health ${Math.max(0,S.hp|0)}  |  Noise ${'▮'.repeat(1+S.noise/8|0)}  |  Echo: ${echo.visible?S.state:'silent'}${S.armor?'  |  Echo Armor':''}`;
 if(S.hp<=0)end('YOU WERE HEARD','The forest takes another voice.');
 else if(S.armor&&wet&&S.task>=6)end('SEALED... FOR NOW','The radio falls silent. Far away, an Echo screams.')}
let last=0,frames=0,fpsT=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000||0);last=now;if(!ready||!playing)return;update(dt);
 const T=S.t,c=cam.position;sun.position.set(c.x-8,22,c.z-20);sun.target.position.set(c.x,0,c.z);moon.position.set(c.x-30,42,c.z-100);
 dust.material.uniforms.t.value=water.material.uniforms.t.value=post.uniforms.t.value=T%100;dust.material.uniforms.c.value.copy(c);
 water.material.uniforms.res.value.set(rtMain.width,rtMain.height);
 if(LOW){R.setRenderTarget(null);R.render(scene,cam)}else{R.setRenderTarget(rtMain);R.render(scene,cam);
 const mp=moon.position.clone().project(cam);post.uniforms.m.value.set(mp.x*.5+.5,mp.y*.5+.5);post.uniforms.ray.value=mp.z<1&&Math.abs(mp.x)<1.5?1:0;post.uniforms.red.value=echo.visible&&S.state==='hunt'?.5:0;
 R.setRenderTarget(null);R.render(postScene,postCam)}
 frames++;fpsT+=dt;if(fpsT>3){if(frames/fpsT<30&&scale>.5){scale-=.1;fit()}frames=0;fpsT=0}}
requestAnimationFrame(loop);
