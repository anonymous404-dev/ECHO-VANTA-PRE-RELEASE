'use strict';
let rocks,ch=0,watch=0,queue=[],qt=0,hunt=20,grass,sky,crystal,shadowTick=0;
const STEPS=[
['1: The Arrival','Search the coastal settlement',0,420,['Client: Find the palace. Retrieve the crystal. Do not waste time exploring.','Damaged truck, fresh boot prints. Someone was here this week.','Radio, two men: "The VANTA shipment moves tonight. Use the old route."']],
['2: The Smugglers','Search the west camp',-150,180,['Lab record: compound extracted below ground. Yield rising.','Smuggler: "Three workers missing. Boss says animals got them."']],
['2: The Smugglers','Search the east camp',170,80,['A map marks a tunnel under the village. Beside it: crystal dust.','Smuggler: "That was no animal. It was listening to us."']],
['3: The First Echo','Follow the forest trail north',0,60,['Claw marks follow the smugglers’ route. It has been tracking them.']],
['4: The Village','Search the ruined church',230,-108,['Fragments from the palace. VANTA was never made. It was dug up.','Behind the altar: a tunnel heading toward the palace.']],
['5: The Old Palace','Take the crystal from the pedestal',0,-330,['Unknown voice: "Do not remove it."','The ground shakes. The whole forest answers.','Criminal leader: "Whatever is in this forest, it knows where we are."']],
['7: The True Origin','Read the files at the research facility',262,235,['File: the compound and crystal are one system. Subject name: ECHO.','File: the client funded this program. They always knew.','Choose: leave by boat, return the crystal, or face the roots at the Core.','Recovered lab book: the crystal produces a powerful compound. It is not a cure or a weapon alone.','The transformed subjects deteriorate without regular exposure to crystal residue. The Echoes are dependent on it.','Final note: the first human mutation began after a researcher took the compound to survive an exposure. The crystal made the change permanent.']]];
const ENDS=[[0,455,'Keep the crystal','YOU ESCAPED','The island shrinks behind you. In your bag, the crystal begins to hum.'],
[0,-330,'Return the crystal','THE ISLAND SLEEPS','The crystal settles. The forest goes quiet, and lets you walk away.'],
[0,-405,'Learn the truth','YOU CANNOT LEAVE','The roots speak. The crystal is not the treasure. It is the lock.'],[300,-390,'Face the Core','THE LAST ECHO','The crystal-derived compound is forced into you. Your body changes. The forest goes silent—then a huge Echo growl rolls through the Veil. You are no longer escaping it. You are becoming it.']];
const baseH2=height;height=(x,z)=>{let h=baseH2(x,z);const p=1-THREE.MathUtils.smoothstep(Math.hypot(x,z+330),28,45);h+=(1-h)*p;return h+(-4-h)*THREE.MathUtils.smoothstep(Math.hypot(x,z+50),495,535)};
function radio(l){queue.push(...l)}
function card(draw){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');draw(g);return new THREE.CanvasTexture(c)}
function scenery(){const wood=[],stone=[],cloth=[];
 const add=(l,g,x,y,z)=>{g.translate(x,height(x,z)+y,z);l.push(g)},B=(l,x,z,a,b,c,y=b/2)=>add(l,new THREE.BoxGeometry(a,b,c),x,y,z);
 const wall=(l,x,z,len,along,h)=>{for(let i=-len/2+1;i<len/2;i+=2){const px=x+(along?i:0),pz=z+(along?0:i);B(l,px,pz,along?2:.6,h,along?.6:2);solids.push({x:px,z:pz,r:.8})}};
 // palace
 wall(stone,0,-348,40,true,7);wall(stone,-20,-332,32,false,7);wall(stone,20,-332,32,false,7);for(const s of[-1,1]){wall(stone,s*12,-316,16,true,7);B(stone,s*22,-314,6,13,6);add(stone,new THREE.ConeGeometry(4.5,4,8),s*22,15,-314)}
 for(let i=0;i<10;i++){const x=(i%2?7:-7),z=-320-(i/2|0)*6;add(stone,new THREE.CylinderGeometry(.6,.75,i%3?6:2.5,8),x,i%3?3:1.2,z);solids.push({x,z,r:.8})}B(stone,0,-331.5,1.4,1,1.4);
 // settlement, tower, boat
 for(const[x,z]of[[-12,422],[13,412],[-18,400]]){wall(wood,x,z-3,8,true,3);wall(wood,x-4,z,6,false,3);wall(wood,x+4,z,6,false,3);const r=new THREE.ConeGeometry(6,2,4);r.rotateY(.785);add(wood,r,x,4,z)}
 for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])B(wood,22+a*1.5,438+b*1.5,.35,9,.35);B(wood,22,438,4.5,.3,4.5,9);
 B(wood,6,431,2,1.2,4);
 // smuggler camps
 for(const[x,z]of[[-150,180],[170,80]]){for(const[a,b]of[[-6,-3],[6,-2],[0,-8]])add(cloth,new THREE.ConeGeometry(2.6,2.6,4),x+a,1.3,z+b);for(let i=0;i<6;i++)B(wood,x-4+i*1.5,z+4+(i%2),1.1,1.1,1.1);
  const f=new THREE.Mesh(new THREE.ConeGeometry(.4,.9,6),new THREE.MeshBasicMaterial({color:new THREE.Color(4,1.4,.2)}));f.position.set(x,height(x,z)+.4,z-2);scene.add(f)}
 const moss=card(g=>{for(let i=0;i<900;i++){const v=60+hash(i,1)*80|0;g.fillStyle=hash(i,2)<.25?`rgb(${v/2},${v},${v/3})`:`rgb(${v},${v},${v*.9|0})`;g.fillRect(hash(i,3)*128,hash(i,4)*128,3+hash(i,5)*9,3)}});
 for(const[l,m]of[[wood,{color:0x8a6a48,map:moss}],[stone,{color:0xbcb6a4,map:moss,roughness:.9}],[cloth,{color:0x46503a}]]){const o=new THREE.Mesh(merge(l),new THREE.MeshStandardMaterial(m));o.castShadow=o.receiveShadow=true;scene.add(o)}
 crystal=new THREE.Mesh(new THREE.OctahedronGeometry(.45),new THREE.MeshBasicMaterial({color:new THREE.Color(.4,2.5,3.5)}));crystal.position.set(0,height(0,-331.5)+1.7,-331.5);scene.add(crystal);
 // sky with stars, and grass
 sky=new THREE.Mesh(new THREE.SphereGeometry(155,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{h:{value:scene.fog.color},day:{value:1}},
  vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 h;uniform float day;varying vec3 d;void main(){float y=clamp(d.y*1.6,0.,1.);vec3 c=mix(h,mix(vec3(.004,.006,.02),vec3(.12,.27,.55),day),y);c+=step(.9975,fract(sin(dot(floor(d*190.),vec3(12.9,78.2,37.7)))*43758.5))*(1.-day)*y;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'}));scene.add(sky);
 const blades=card(g=>{for(let i=0;i<45;i++){const x=8+hash(i,8)*112;g.strokeStyle=`hsl(${75+hash(i,9)*40},40%,${22+hash(i,7)*22}%)`;g.lineWidth=3;g.beginPath();g.moveTo(x,128);g.quadraticCurveTo(x,70,x+hash(i,6)*40-20,20+hash(i,5)*60);g.stroke()}});
 const q=[0,1,2].map(i=>new THREE.PlaneGeometry(1,.7).translate(0,.3,0).rotateY(i*1.05));
 grass=new THREE.InstancedMesh(merge(q),new THREE.MeshLambertMaterial({map:blades,alphaTest:.4,side:THREE.DoubleSide}),1300);grass.frustumCulled=false;scene.add(grass);rocks=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.35),new THREE.MeshStandardMaterial({color:0x4d6a3a,roughness:.6,flatShading:true}),90);rocks.frustumCulled=false;scene.add(rocks)}
let gkey='';const rec2=recenter;recenter=(x,z,f)=>{rec2(x,z,f);if(!grass)return;const cx=Math.round(x/6),cz=Math.round(z/6),k=cx+','+cz;if(!f&&k===gkey)return;gkey=k;const o=new THREE.Object3D();let n=0,m=0;
 for(let i=cx*4-18;i<=cx*4+18;i++)for(let j=cz*4-18;j<=cz*4+18;j++){const px=i*1.5+hash(i,j)*1.4,pz=j*1.5+hash(j,i)*1.4,y=height(px,pz);if(m<90&&y>0&&hash(i+11,j+7)<.05){o.position.set(px+.6,height(px+.6,pz),pz);o.rotation.set(hash(i,j)*3,hash(j,i)*6,0);o.scale.set(.4+hash(i,j+9),.3+hash(i+9,j)*.6,.5+hash(j,i+9));o.updateMatrix();rocks.setMatrixAt(m++,o.matrix);o.rotation.set(0,0,0)}
  if(n<(LOW?800:1300)&&y>0&&y<6&&!SH.some(([x,z])=>Math.hypot(px-x,pz-z)<6)){o.position.set(px,y,pz);o.rotation.y=hash(i,j+3)*6;o.scale.setScalar(.6+hash(i+3,j)*.9);o.updateMatrix();grass.setMatrixAt(n++,o.matrix)}}
 rocks.count=m;rocks.instanceMatrix.needsUpdate=true;grass.count=n;grass.instanceMatrix.needsUpdate=true};
story=()=>{};
const b3=build;build=()=>{b3();scenery();R.shadowMap.autoUpdate=false};
const at=(x,z)=>Math.hypot(cam.position.x-x,cam.position.z-z);
function advance(){const s=STEPS[ch];radio(s[4]);ch++;
 if(ch===4){watch=8;const x=cam.position.x,z=cam.position.z-26;echo.position.set(x,floorY(x,z),z);say('Something is standing between the trees.')}
 if(ch===6){crystal.visible=false;S.t=80;hunt=12;shake=1.5;snd('roar')}}
function target(){if(ch<STEPS.length)return STEPS[ch].slice(2,4).concat(STEPS[ch][1]);const e=ENDS.reduce((a,b)=>at(a[0],a[1])<at(b[0],b[1])?a:b);return[e[0],e[1],e[2]]}
const talk=$('talk').onpointerdown;$('talk').onpointerdown=()=>{const[x,z]=target();if(at(x,z)>6){talk();return}
 if(ch<STEPS.length)advance();else{const e=ENDS.find(q=>q[0]===x&&q[1]===z);ch=0;end(e[3],e[4]);if(e[3]==='THE LAST ECHO'){try{const a=new Audio('assets/audio/echo_final_growl.mp3');a.volume=.85;a.play().catch(()=>snd('roar'));}catch(err){snd('roar')}}}};
const res2=reset;reset=()=>{res2();queue=[];qt=watch=0;const p=ch?STEPS[ch-1]:[0,0,0,452];cam.position.set(p[2],2,p[3]+(ch?5:0));S.t=ch>=6?80:ch?700:1060;echo.visible=false;if(crystal)crystal.visible=ch<6;recenter(p[2],p[3],true);
 if(!ch)radio(['Your boat scrapes the shore. A tower watches from the trees.','Client: "Map, radio, supplies. The island is dangerous. Do not linger."'])};
const up3=update;update=dt=>{up3(dt);if(!playing||filming)return;const c=cam.position;
 const d=Math.hypot(c.x,c.z+50);if(d>515){c.x*=515/d;c.z=(c.z+50)*515/d-50}
 if(watch>0){watch-=dt;echo.visible=true;echo.rotation.y=Math.atan2(c.x-echo.position.x,c.z-echo.position.z);if(watch<=0||e2()<14){watch=0;echo.visible=false;snd('whisper');say('It is gone.')}}
 else if(ch<4)echo.visible=false;
 else if(ch>=6&&!echo.visible){hunt-=dt;if(hunt<0){hunt=45;echo.position.set(c.x+25,0,c.z-20);echo.visible=true;S.target.copy(c);S.state='INVESTIGATE';S.hits=0;snd('roar')}}
 
 qt-=dt;if(qt<0){const l=queue.shift();$('radio').textContent=l||'';if(l){qt=5;tone(700,.08,.05,'square',500)}}
 const[x,z,label]=target(),dist=at(x,z);let r=Math.atan2(c.x-x,c.z-z)-S.yaw;r=Math.atan2(Math.sin(r),Math.cos(r));
 $('task').textContent=`Chapter ${ch<STEPS.length?STEPS[ch][0]:'8: The Final Escape'}. ${label} (${dist|0} m ${Math.abs(r)<.8?'ahead':Math.abs(r)>2.3?'behind':r>0?'left':'right'})`;
 if(ch===3&&dist<8)advance();
 const can=ch!==3&&dist<6;$('talk').style.display=can||S.near?'block':'none';$('talk').textContent=can?'Use':'Talk';
 const g=mapC.getContext('2d');g.fillStyle='#ffd23f';g.beginPath();g.arc(55+x/12,55+z/12,4,0,7);g.fill();
 crystal.rotation.y+=dt;sky.position.copy(c);sky.material.uniforms.day.value=moon.visible?0:1;horizon.visible=c.z<380;
 if(shadowTick++%3===0)R.shadowMap.needsUpdate=true};
const e2=()=>Math.hypot(cam.position.x-echo.position.x,cam.position.z-echo.position.z);
