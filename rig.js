'use strict';
// Gives an unrigged upright two-legged GLB a simple skeleton plus idle, walk, run and attack clips.
function autoRig(gltf,beast){
 let skinned=false;const meshes=[];gltf.scene.updateMatrixWorld(true);
 gltf.scene.traverse(o=>{if(o.isSkinnedMesh)skinned=true;else if(o.isMesh)meshes.push(o)});
 if(skinned||!meshes.length)return gltf;
 const geos=meshes.map(m=>m.geometry.clone().applyMatrix4(m.matrixWorld)),box=new THREE.Box3();
 geos.forEach(g=>{g.computeBoundingBox();box.union(g.boundingBox)});
 const h=box.max.y-box.min.y,cx=(box.min.x+box.max.x)/2,cz=(box.min.z+box.max.z)/2,y0=box.min.y;
 const tpose=(box.max.x-box.min.x)/h>.8,down=tpose?1.3:.12;
 const names=['hips','chest','head','armL','armR','thighL','thighR','shinL','shinR'],parent=[-1,0,1,1,1,0,0,5,6];
 const at=[[0,.5],[0,.62],[0,.85],[.11,.8],[-.11,.8],[.06,.5],[-.06,.5],[.06,.28],[-.06,.28]].map(([x,y])=>new THREE.Vector3(cx+x*h,y0+y*h,cz));
 const bones=names.map(n=>{const b=new THREE.Bone();b.name=n;return b}),root=new THREE.Group();
 bones.forEach((b,i)=>{const p=parent[i];b.position.copy(at[i]);if(p<0)root.add(b);else{b.position.sub(at[p]);bones[p].add(b)}});
 const S=THREE.MathUtils.smoothstep;
 const weigh=(x,y)=>{const ax=Math.abs(x),L=x>0,edge=y<.62?.16:.09;
  if(y>.38&&y<.9&&ax>edge)return[1,L?3:4,S(ax,edge,edge+.05)];
  if(y<.31)return[L?7:8,L?5:6,S(y,.23,.31)];
  if(y<.52)return[L?5:6,0,S(y,.44,.52)];
  if(y>.82)return[1,2,S(y,.82,.87)];
  return[0,1,S(y,.52,.66)]};
 const skeleton=new THREE.Skeleton(bones),skins=geos.map((g,k)=>{const p=g.attributes.position,I=[],W=[];
  for(let i=0;i<p.count;i++){const[a,b,t]=weigh((p.getX(i)-cx)/h,(p.getY(i)-y0)/h);I.push(a,b,0,0);W.push(1-t,t,0,0)}
  g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(I,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(W,4));
  const s=new THREE.SkinnedMesh(g,meshes[k].material);root.add(s);return s});
 root.updateMatrixWorld(true);skeleton.calculateInverses();skins.forEach(s=>s.bind(skeleton,s.matrixWorld));
 const X=new THREE.Vector3(1,0,0),Z=new THREE.Vector3(0,0,1),q=(x,z=0)=>new THREE.Quaternion().setFromAxisAngle(X,x).multiply(new THREE.Quaternion().setFromAxisAngle(Z,z));
 const clip=(name,dur,pose)=>{const times=[],vals=names.map(()=>[]);
  for(let i=0;i<=12;i++){times.push(dur*i/12);const P=pose(i/12*Math.PI*2);const O=beast?{hips:1.25,head:-1,armL:-1.25,armR:-1.25,thighL:-1.85,thighR:-1.85,shinL:1.1,shinR:1.1}:{};names.forEach((n,j)=>{const[x,z]=P[n]||[0,0];q(x+(O[n]||0),z).toArray(vals[j],i*4)})}
  const tr=names.map((n,j)=>new THREE.QuaternionKeyframeTrack(n+'.quaternion',times,vals[j]));if(beast)tr.push(new THREE.VectorKeyframeTrack('hips.position',[0],[cx,y0+.4*h,cz]));return new THREE.AnimationClip(name,dur,tr)};
 const gait=(swing,bend,lean)=>a=>{const s=Math.sin(a),c=Math.cos(a);return{chest:[lean,0],head:[-lean*.6,0],
  thighL:[s*swing,0],thighR:[-s*swing,0],shinL:[Math.max(0,c)*bend,0],shinR:[Math.max(0,-c)*bend,0],armL:[-s*swing*.8,-down],armR:[s*swing*.8,down]}};
 return{scene:root,animations:[
  clip('idle',3,a=>({chest:[Math.sin(a)*.03,0],head:[0,Math.sin(a)*.05],armL:[Math.sin(a)*.04,-down],armR:[-Math.sin(a)*.04,down]})),
  clip('walk',1.1,gait(.5,.8,.06)),clip('run',.65,gait(.9,1.5,.3)),
  clip('attack',1.6,a=>{const k=(1-Math.cos(a))/2;return{chest:[-.3*k,0],head:[-.3*k,0],armL:[-2.3*k,-down*(1-k*.6)],armR:[-2.3*k,down*(1-k*.6)]}})]}}
