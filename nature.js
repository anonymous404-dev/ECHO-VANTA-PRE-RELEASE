'use strict';
(()=>{
const css=document.createElement('style');css.textContent=`#msg{top:35%}#enter{overflow-y:auto;background:radial-gradient(ellipse at 8% 12%,#8a0014cc 0 3%,transparent 9%),radial-gradient(ellipse at 90% 22%,#a0001acc 0 2%,transparent 7%),radial-gradient(ellipse at 82% 86%,#70000fcc 0 5%,transparent 13%),radial-gradient(ellipse at 14% 80%,#8a0014aa 0 2%,transparent 8%),radial-gradient(ellipse at 50% 120%,#3a0512,#050307 65%)}#enter,#enter *{touch-action:pan-y!important}
.clay{background:linear-gradient(145deg,#2a1520,#0e0810);color:#fff;border:1px solid #ff0a3c;text-shadow:0 0 8px #ff0a3c;box-shadow:7px 9px 18px #000c,-3px -3px 10px #ff0a3c33,inset 4px 4px 9px #ffffff22,inset -6px -7px 12px #000d,0 0 18px #ff0a3c99}
#nav{position:absolute;left:30%;right:30%;top:calc(21% + 32px);text-align:center;font:12px Georgia;color:#ffe39a;text-shadow:0 0 4px #000;pointer-events:none}`;document.head.appendChild(css);
$('go').onclick=$('again').onclick=()=>{$('err').textContent='Loading the forest… please wait';setTimeout(start,80)};
const nav=document.createElement('div');nav.id='nav';$('hud').appendChild(nav);
const tint=new THREE.Color(),BIO={'Echo Forest':[0x3fd0b0,0x17382f],'Autumn Grove':[0xff9a3a,0x4a3420],'Frost Pines':[0xe8f4ff,0x66757f],'Whispering Swamp':[0x9aa860,0x29331f],'Red Zone':[0xd87860,0x3a201c],'Ashen Fields':[0xb0a890,0x45433e],'Veil Core':[0xb080ff,0x271b3a]};
const zoneAt=(x,z)=>{const q=Z.find(q=>BIO[q[0]]&&Math.hypot(x-q[1],z-q[2])<q[3]);return q&&BIO[q[0]]};
window.leafCol=(x,z)=>{const b=zoneAt(x,z),k=hash(x|0,z|0);return b?tint.setHex(b[0]).multiplyScalar(.8+k*.35):tint.setRGB(.55+k*.35,1,.45+k*.2)};
const put=(list,g,x,y,z,rx=0,rz=0)=>{g.rotateX(rx);g.rotateZ(rz);g.translate(x,y,z);list.push(g)};
function bone(list,a,b,r){const A=new V(...a),d=new V(...b).sub(A),g=new THREE.CylinderGeometry(r,r*.8,d.length(),7);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),d.clone().normalize()));g.translate(A.x+d.x/2,A.y+d.y/2,A.z+d.z/2);list.push(g);
 for(const p of[a,b])put(list,new THREE.SphereGeometry(r*1.5,7,5),...p)}
function skeleton(){const B=[],D=[],C=[];
 put(B,new THREE.SphereGeometry(.14,16,12).scale(1,1.08,1.1),.04,1.12,.02,.25,-.2);put(B,new THREE.BoxGeometry(.14,.06,.1),.07,.97,.11,.35,-.2);
 for(const s of[-1,1])put(D,new THREE.SphereGeometry(.038,8,6),.05+s*.052,1.12-s*.01,.145);put(D,new THREE.ConeGeometry(.02,.05,4),.055,1.07,.16);
 for(let i=0;i<6;i++)put(B,new THREE.BoxGeometry(.015,.03,.015),.03+i*.017,1.015-i*.003,.162);
 for(let i=0;i<10;i++)put(B,new THREE.CylinderGeometry(.038,.038,.04,8),0,.35+i*.065,-.02-Math.sin(i/9*3)*.05);
 for(let i=0;i<6;i++){const r=.19-Math.abs(i-2)*.018;put(B,new THREE.TorusGeometry(r,.013,6,20,5.4),0,.88-i*.065,.03,1.75,0)}
 put(B,new THREE.TorusGeometry(.13,.045,7,16),0,.27,0,1.2);
 for(const s of[-1,1]){bone(B,[s*.03,.92,.08],[s*.24,.9,0],.016);bone(B,[s*.24,.9,0],[s*.33,.56,.06],.028);bone(B,[s*.33,.56,.06],[s*.22,.27,.28],.02);
  for(let f=0;f<4;f++)bone(B,[s*.22,.27,.28],[s*(.16+f*.035),.14,.38],.007);
  bone(B,[s*.11,.23,.03],[s*.25,.36,.5],.042);bone(B,[s*.25,.36,.5],[s*.3,.07,.86],.03);for(let f=0;f<4;f++)bone(B,[s*.3,.06,.86],[s*(.26+f*.035),.04,1.02],.009)}
 for(let i=0;i<22;i++)put(D,new THREE.CircleGeometry(.03+hash(i,1)*.09,7),(hash(i,2)-.5)*.9,.012+i*.0004,hash(i,3)*.9-.1,-1.571);
 for(let i=0;i<9;i++)put(C,new THREE.PlaneGeometry(.11,.2+hash(i,5)*.2),(hash(i,6)-.5)*.34,.4+hash(i,7)*.4,.12+hash(i,8)*.08,-.15,hash(i,9)-.5);
 const nz=tex((x,y)=>{const a=fbm(x/7,y/7),s=noise(x/19+5,y/19)>.68;return s?[110,30,22]:[150+a*90,135+a*85,100+a*70]},1),g=new THREE.Group();
 for(const[l,m]of[[B,{map:nz,roughness:.75}],[D,{color:0x220103,roughness:.95,side:2}],[C,{color:0x241a14,roughness:1,side:2}]]){const o=new THREE.Mesh(merge(l),new THREE.MeshStandardMaterial(m));o.castShadow=true;g.add(o)}return g}
let crows=[],rain,hemi,water2,w={i:0,t:60,rain:0,flash:0},rg,caw=6;
const WX=[['Clear',0x54705a,.022,0],['Mist',0x6d8078,.05,0],['Rain',0x2e3f3c,.038,1],['Storm',0x18222a,.045,1]];
function perch(c){const l=parts.filter(p=>p.k&&Math.hypot(p.x-cam.position.x,p.z-cam.position.z)<32&&Math.hypot(p.x-cam.position.x,p.z-cam.position.z)>12),p=l[Math.random()*l.length|0];c.fly=0;c.g.visible=!!p;if(p)c.g.position.set(p.x+.5*p.s,height(p.x,p.z)+3.6*p.s,p.z)}
const b0=build;build=()=>{b0();dust.visible=false;hemi=scene.children.find(o=>o.isHemisphereLight);hemi.color.set(0xb8d8c0);hemi.groundColor.set(0x2a3a1c);hemi.intensity=1.05;sun.color.set(0xffe6c0);
 if(LOW){R.shadowMap.enabled=false;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.8;R.outputEncoding=THREE.sRGBEncoding}
 water.material=new THREE.ShaderMaterial({uniforms:{t:water.material.uniforms.t,res:{value:new THREE.Vector2()},sky:{value:new THREE.Color()},lin:{value:LOW?1:2.2}},
  vertexShader:'uniform float t;varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;w.y+=sin(w.x*.6+t*1.6)*.05;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:'uniform float t,lin;uniform vec3 sky;varying vec3 w;void main(){vec3 v=normalize(w-cameraPosition);vec2 d=vec2(sin(w.x*1.7+t)+sin(w.z*2.9-t*1.3),cos(w.z*2.1+t))*.025;vec3 r=reflect(v,normalize(vec3(d.x,1.,d.y)));float a=atan(r.x,r.z),h=.14+.07*abs(sin(a*23.))+.04*sin(a*57.);vec3 refl=r.y<h?vec3(.04,.11,.06)+sky*.15:sky*(1.+r.y);float f=.15+.85*pow(1.-max(-v.y,0.),3.);float k=pow(max(0.,sin(w.x*3.+sin(w.z*2.+t))*sin(w.z*3.-t)),6.);vec3 c=mix(vec3(.01,.07,.07),refl,f)+vec3(.05,.12,.1)*k;gl_FragColor=vec4(pow(c,vec3(lin)),1.);}'});
 const black=new THREE.MeshBasicMaterial({color:0x040405});
 for(let i=0;i<6;i++){const g=new THREE.Group(),add=(geo,x,y,z)=>{const m=new THREE.Mesh(geo,black);m.position.set(x,y,z);g.add(m);return m};add(new THREE.SphereGeometry(.16,8,6).scale(.8,.9,1.6),0,0,0);add(new THREE.SphereGeometry(.09,8,6),0,.13,.22);add(new THREE.ConeGeometry(.035,.16,5).rotateX(1.57),0,.12,.36);
  const wings=[-1,1].map(s=>add(new THREE.BoxGeometry(.4,.02,.18).translate(s*.2,0,0),s*.08,.04,0));scene.add(g);crows.push({g,wings,fly:0,new:1})}
 rg=new THREE.BufferGeometry();const a=new Float32Array(1800);for(let i=0;i<300;i++){const x=Math.random()*24-12,y=Math.random()*10,z=Math.random()*24-12;a.set([x,y,z,x,y+.45,z],i*6)}rg.setAttribute('position',new THREE.BufferAttribute(a,3));
 rain=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:0xa8c4d0,transparent:true,opacity:.45}));rain.frustumCulled=false;scene.add(rain);
 const sk=skeleton();SH.slice(1).forEach(([x,z],i)=>{const s=i?sk.clone():sk,front=i===4?3.5:2.5;s.position.set(x+2.3,floorY(x+2.3,z+front+.3),z+front+.3);scene.add(s)});
 recenter(cam.position.x,cam.position.z,true)};
const cry=new Audio('assets/audio/crow.mp4');
const u0=update;update=dt=>{u0(dt);if(!playing||filming)return;const c=cam.position;
 w.t-=dt;if(w.t<0){w.i=(w.i+1+(Math.random()*2|0))%4;w.t=50+Math.random()*50;say('Weather: '+WX[w.i][0])}
 const W0=WX[w.i],b=zoneAt(c.x,c.z),k=Math.min(1,dt*.6),col=tint.setHex(b?b[1]:W0[1]);if(!LOW)col.convertSRGBToLinear();const clk=(S.t+560)%1200,nf=THREE.MathUtils.clamp(Math.min((clk-570)/50,(1200-clk)/40),0,1);window.nf=nf;col.multiplyScalar(1-nf*.88);sun.intensity*=1-nf*.82;scene.fog.color.lerp(col,k);scene.background.copy(scene.fog.color);scene.fog.density+=(W0[2]-scene.fog.density)*k;water.material.uniforms.sky.value.setHex(w.i>1?0x33444c:0x6d93a8).multiplyScalar(1-nf*.85);
 rain.visible=!!W0[3];if(W0[3]){const p=rg.attributes.position.array;for(let i=1;i<p.length;i+=6){p[i]-=14*dt;if(p[i]<0)p[i]+=10;p[i+3]=p[i]+.45}rg.attributes.position.needsUpdate=true;rain.position.set(c.x,c.y-4,c.z)}
 w.flash=Math.max(0,w.flash-dt);if(w.i===3&&Math.random()<dt*.08)w.flash=.18;hemi.intensity=(LOW?.75:1.05)+w.flash*12;hemi.intensity*=1-window.nf*.8;
 caw-=dt;crows.forEach(o=>{const p=o.g.position,d=Math.hypot(p.x-c.x,p.z-c.z);if(o.new||d>45||!o.g.visible){o.new=0;perch(o);return}if(!o.fly&&(d<9||S.noise>80)){o.fly=3;cry.play().catch(()=>{})}if(o.fly){o.fly-=dt;p.y+=3*dt;p.x+=(p.x-c.x)/d*6*dt;p.z+=(p.z-c.z)/d*6*dt;o.g.rotation.y=Math.atan2(p.x-c.x,p.z-c.z);if(o.fly<=0)perch(o)}o.wings.forEach((m,i)=>m.rotation.z=o.fly?Math.sin(S.t*18)*(i?.8:-.8):(i?-.35:.35))});
 if(caw<0){caw=8+Math.random()*14;cry.volume=.35;cry.currentTime=0;cry.play().catch(()=>{})}
 const[x,z]=target(),deg=(-S.yaw*180/Math.PI%360+360)%360;nav.textContent=`Goal ${Math.hypot(x-c.x,z-c.z)|0} m · You X ${c.x|0} Z ${c.z|0} · Facing ${['N','NE','E','SE','S','SW','W','NW'][Math.round(deg/45)%8]}`;
 const m=mapC.getContext('2d'),P=v=>55+v/12;m.strokeStyle='#fff';m.lineWidth=2;m.beginPath();m.moveTo(P(c.x),P(c.z));m.lineTo(P(c.x)-Math.sin(S.yaw)*10,P(c.z)-Math.cos(S.yaw)*10);m.stroke()};
})();
