'use strict';
// THE VEIL: eight connected zones. [name, x, z, radius, tree density, ground tint, note]
const Z=[['Blackwood Forest',0,0,130,.8,0x8a9a78,'Hunter note: the traps are empty. Something opened them.'],['Whispering Swamp',-220,60,100,.4,0x5c6b4a,'The bridge rope is cut from below.'],
['Forgotten Village',180,-120,90,.06,0x9a8a78,'School board: DO NOT RING THE BELL.'],['Red Zone',260,220,90,.04,0xa85a50,'Log 1997: subject responds to a whisper at 300 m.'],
['Hollow Mountains',-200,-250,130,.12,0xb0aca4,'Miner: the tunnel breathes.'],['Silent Lake',60,300,100,.25,0x6a7a86,'Boat log: it swam under us without a ripple.'],
['Ashen Fields',-280,260,100,.04,0xa8a29a,'Watchman: no cover. Walk. Never run.'],['Veil Core',0,-420,90,.2,0x7a5a9a,'The roots are listening.'],['Echo Forest',170,60,90,.95,0x2f6a5a,'Your own footsteps answer you.'],['Autumn Grove',-120,150,80,.7,0xa8702f,'The leaves never stop falling.'],['Frost Pines',-40,-230,85,.6,0xc8d4da,'Cold enough to hear it breathe.']];
const w=(x,z,i)=>1-THREE.MathUtils.smoothstep(Math.hypot(x-Z[i][1],z-Z[i][2]),Z[i][3]*.6,Z[i][3]*1.2);
const baseH=height;height=(x,z)=>{let h=baseH(x,z);const mix=(t,k)=>h+=(t-h)*k;
 mix(-.15+(noise(x*.2,z*.2)-.5)*.9,w(x,z,1));mix(1,w(x,z,2));mix(1,w(x,z,3));mix(.8+fbm(x*.03,z*.03),w(x,z,6));mix(-4,w(x,z,5));mix(.4,w(x,z,7));
 const m=w(x,z,4);if(m)h+=m*(Math.abs(fbm(x*.025,z*.025)-.5)*70+noise(x*.3,z*.3)*1.5);return h};
const dens=(x,z)=>{let d=.6;Z.forEach((q,i)=>d+=(q[4]-d)*w(x,z,i));return d};
const BR=[-40,90,-200].map(z=>({x:RIV[0](z),z}));
const floorY=(x,z)=>Math.abs(x-60)<1.5&&z>195&&z<222?.2:BR.some(b=>Math.abs(x-b.x)<13&&Math.abs(z-b.z)<2)?Math.max(.6,height(x,z)):Math.max(height(x,z),-.7);
const walls=[];let solids=[],gx0=null,found={},mapC;
const preRec=recenter;recenter=(x,z,force)=>{preRec(x,z,force);const key=ground.position.x+','+ground.position.z+last_c;if(!force&&key===gx0)return;gx0=key;
 const p=ground.geometry.attributes.position,n=ground.geometry.attributes.normal,col=new Float32Array(p.count*3),c=new THREE.Color(),t=new THREE.Color();
 for(let i=0;i<p.count;i++){const wx=p.getX(i)+ground.position.x,wz=p.getZ(i)+ground.position.z;c.setHex(0x8a9a78);Z.forEach((q,j)=>c.lerp(t.setHex(q[5]),w(wx,wz,j)));
  c.lerp(t.setHex(0xb8b4aa),THREE.MathUtils.smoothstep(1-n.getY(i),.15,.45));c.lerp(t.setHex(0x3f5a30),THREE.MathUtils.smoothstep(noise(wx*.12,wz*.12),.55,.75)*.6);c.multiplyScalar(1.5).toArray(col,i*3)}
 ground.geometry.setAttribute('color',new THREE.BufferAttribute(col,3));ground.material.vertexColors=true;
 parts=parts.concat(solids.filter(s=>Math.hypot(s.x-x,s.z-z)<60))};
function landmarks(){const wood=[],stone=[],red=[];
 const box=(list,x,y,z,a,b,c)=>{const g=new THREE.BoxGeometry(a,b,c);g.translate(x,y,z);list.push(g)};
 const wall=(list,x,z,len,along,h)=>{const y=height(x,z);box(list,x,y+h/2,z,along?len:.3,h,along?.3:len);walls.push({x,z,hx:along?len/2:.15,hz:along?.15:len/2})};
 const house=(x,z,a,d,h,list=wood)=>{wall(list,x,z-d/2,a,true,h);wall(list,x-a/2,z,d,false,h);wall(list,x+a/2,z,d,false,h);for(const s of[-1,1])wall(list,x+s*(a/4+.6),z+d/2,a/2-1.2,true,h);
  const r=new THREE.ConeGeometry(Math.max(a,d)*.75,2,4);r.rotateY(Math.PI/4);r.translate(x,height(x,z)+h+1,z);list.push(r)};
 [[-30,35],[55,-60],[-45,-90],[48,186]].forEach(([x,z])=>house(x,z,6,5,3));
 for(let i=0;i<9;i++)house(150+(i%3)*24,-150+(i/3|0)*24,7,6,3);house(230,-120,9,16,7,stone);box(stone,230,14,-125,2,8,2);house(174,-70,18,7,4,stone);
 for(let i=-30;i<=30;i+=6){if(Math.abs(i)>5){wall(red,260+i,190,5,true,2.5);wall(red,260+i,250,5,true,2.5)}wall(red,230,220+i,5,false,2.5);wall(red,290,220+i,5,false,2.5)}house(262,225,20,14,5,stone);
 for(const[a,b]of[[-2,-2],[2,-2],[-2,2],[2,2]])box(wood,-280+a,5,240+b,.4,10,.4);box(wood,-280,10,240,6,.4,6);
 for(let i=0;i<24;i++)box(wood,60+(i%2)*.1,.1,196+i*1.1,3,.15,.9);
 BR.forEach(b=>{for(let i=-13;i<=13;i+=1.1)box(wood,b.x+i,.5,b.z+(hash(i,b.z)-.5)*.2,.9,.15,3.6)});
 for(let i=0;i<12;i++){const a=i/12*6.28,x=Math.cos(a)*22,z=-420+Math.sin(a)*22;box(stone,x,height(x,z)+4,z,2,9,2);solids.push({x,z,r:1.4})}
 const[tw]=fractal(5);tw.scale(5,5,5);tw.translate(0,height(0,-420),-420);wood.push(tw);solids.push({x:0,z:-420,r:3});
 const grain=tex((x,y)=>{const a=60+fbm(x/3,y/40)*120;return[a,a*.75,a*.55]},1),rock=tex((x,y)=>{const a=70+fbm(x/10,y/10)*110;const m=noise(x/14,y/14)>.55;return m?[a*.45,a*.85,a*.3]:[a,a,a*.95]},1);
 for(const[l,m]of[[wood,{map:grain}],[stone,{map:rock}],[red,{color:0x5a1a16,emissive:0x2a0000,map:rock}]]){const o=new THREE.Mesh(merge(l),new THREE.MeshStandardMaterial(m));o.castShadow=o.receiveShadow=true;scene.add(o)}
 const ring=new THREE.CylinderGeometry(150,150,50,64,1,true),p=ring.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setY(i,hash(i%65%64,3)*30-8);
 window.horizon=new THREE.Mesh(ring,new THREE.MeshBasicMaterial({color:0x070a12,side:THREE.BackSide,fog:false}));scene.add(horizon);
 mapC=document.createElement('canvas');mapC.width=mapC.height=110;mapC.style.cssText='width:110px;height:110px;position:absolute;right:12px;top:10px;border:1px solid #ff1744;border-radius:50%;background:#0a0710cc';$('hud').appendChild(mapC)}
const wBuild=build;build=()=>{wBuild();landmarks();recenter(0,6,true)};
let prev=new V();const wUp=update;update=dt=>{prev.copy(cam.position);wUp(dt);if(!playing||filming)return;const c=cam.position,d=Math.hypot(c.x-prev.x,c.z-prev.z);
 if(d<2&&height(c.x,c.z)-height(prev.x,prev.z)>d*1.4+.02){c.x=prev.x;c.z=prev.z}
 horizon.position.set(c.x,0,c.z);const g=mapC.getContext('2d'),P=v=>55+v/12;g.clearRect(0,0,110,110);
 Z.forEach(q=>{if(!found[q[0]]&&Math.hypot(c.x-q[1],c.z-q[2])<q[3]*.6){found[q[0]]=1;say(q[0]+'. '+q[6]);S.msgT=7}g.fillStyle=found[q[0]]?'#ff8097':'#555';g.beginPath();g.arc(P(q[1]),P(q[2]),4,0,7);g.fill()});
 g.fillStyle='#fff';g.fillRect(P(c.x)-2,P(c.z)-2,4,4)};
