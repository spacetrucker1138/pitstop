import * as T from 'three';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {FINAL_END as END} from './run.mjs';
const ease=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n)};
export async function meet(){
 const {scene:model,animations}=await new GLTFLoader().loadAsync('./dieanna.glb');
 const root=new T.Group(),rig=new T.Group();root.add(rig);rig.add(model);
 const mix=new T.AnimationMixer(model);
 const clip=name=>mix.clipAction(animations.find(a=>a.name===name)).play();
 const idle=clip('Idle_7'),nod=clip('Agree_Gesture');
 nod.setEffectiveWeight(0);mix.update(0);
 model.traverse(n=>{if(n.isSkinnedMesh)n.frustumCulled=false});
 rig.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(model,true),size=2.42/Math.max(.1,b.max.y-b.min.y);
 const mid=b.getCenter(new T.Vector3());rig.position.set(-mid.x,-b.min.y,-mid.z);
 root.scale.setScalar(size);root.position.set(-7.23,0,-END-1.25);
 const hip=model.getObjectByName('mixamorigHips'),home=hip?.position.clone();
 return {root,update(s,dt,elapsed){
  root.visible=s.distance>END-23;
  if(!root.visible)return;
  root.rotation.y=Math.PI*.5-.38-.7*ease(elapsed/2.84);
  const yes=ease((elapsed-7.12)/.53)*(1-ease((elapsed-9.11)/.45));
  idle.setEffectiveWeight(1-yes);nod.setEffectiveWeight(yes);mix.update(dt*.83);
  if(hip){hip.position.x=home.x;hip.position.z=home.z}
 }}
}
export function dateDolly(camera,actor,s,t,elapsed){
 const portrait=camera.aspect<.92,f0=portrait?66:53;
 // Start in the chase camera, orbit the runner to his right and look left.
 // The open road stays straight. Only the runner and camera turn.
 const u=ease((elapsed-.13)/1.39),arc=u*Math.PI*.5;
 const v=ease((elapsed-1.29)/2.15),z=ease((elapsed-3.44)/5.54);
 const radius=(portrait?5.55:4.77)*(1-u)+u*(3.16-v*4.85-z*.51);
 camera.position.set(s.x*.76*(1-u)+radius*Math.sin(arc),3.17-1.14*u-.18*v,-END+radius*Math.cos(arc));
 const yaw=-arc-(1-u)*Math.atan2(s.x*.28,(portrait?5.55:4.77)+3.47);
 camera.lookAt(camera.position.x+Math.sin(yaw)*9,camera.position.y-2.21*(1-u)-u*(.21+.29*v),camera.position.z-Math.cos(yaw)*9);
 const fEnd=Math.min(99,Math.atan(Math.max(.367,2.53/(5.02*camera.aspect)))*360/Math.PI);
 camera.fov=f0+(fEnd-f0)*ease(elapsed/2.85);camera.updateProjectionMatrix();
 const r=ease((elapsed-.22)/2.66),veer=ease((elapsed-.08)/.67),face=ease((elapsed-2.51)/.72);
 actor.position.set(s.x+(-7.35-s.x)*r,0,-END+1.295*ease(elapsed/1.24));
 actor.rotation.set(0,Math.PI+Math.PI*.5*veer-(Math.PI-1.107)*face+.029*Math.sin(2.1*t)*r,0);
 return -90*u
}
export function restaurant(g,k){
 const {scene,box,put,stick,group,sphere,tube,ball,halo,black,pool,sign,panel,PI}=k;
 const a=group();a.position.set(-7.35,0,-END);a.rotation.y=PI*.5;g.add(a);
 box(a,'#674257',0,.029,1.82,5.28,.052,3.61);
 for(let i=-3;i<=3;i++)box(a,'#ba8157',i*.8,.063,1.82,.026,.012,3.61);
 const brass='#b48a5b',wood='#522239',trim='#361b34',rose='#c63356',red='!#ff5e6b';
 box(a,wood,0,2,-2.71,10.4,4,.46);
 box(a,trim,0,4.11,-2.7,11,.32,1.04);
 for(let i=-5;i<=5;i++){
  box(a,i%2?'#9e2c4c':'#edd5a1',.886*i,3.76,-2.11,.884,.18,1.08,0,.35);
  put(a,ball,'!#ffcc84',.882*i,3.45,-1.61,.109,.134,.109)
 }
 for(let i=-2;i<=2;i++){
  const x=i*1.866;
  box(a,trim,x,1.36,-2.42,1.77,2.42,.22);
  box(a,i?'!#cc6c55':'#783049',x,1.41,-2.294,1.55,2.14,.067);
  box(a,brass,x,1.41,-2.23,.05,2.17,.059);
  box(a,brass,x,1.79,-2.23,1.54,.046,.059);
  for(let side of [-1,1])box(a,'#81213c',x+side*.595,1.51,-2.14,.361,1.99,.114,-side*.11);
  box(a,trim,x,.32,-2.16,1.82,.129,.32)
 }
 box(a,trim,0,3.06,-1.785,5.82,1.04,.231);
 panel(a,sign('THE CRACKED COFFIN','#2f162a','#ffd58b',1056,145),0,3.238,-1.651,5.70,.68);
 panel(a,sign('FINE UNDEAD CUISINE','#711d3a','#ffe3b0',710,81),0,2.736,-1.642,3.86,.327);
 for(let side of [-1,1]){
  const x=side*3.69;
  box(a,trim,x,1.58,-.8,.264,3.2,.244);
  put(a,tube,'!#ffb87d',x,2.09,-.61,.421,.64,.421);
  halo(a,black,1.25*side,.022,.11,1.56,1.08)
 }
 // Bistro table, wine-red cloth, plates and two warm lights.
 halo(a,black,0,.014,.1,1.61,1.19);
 put(a,tube,brass,0,.07,0,.681,.113,.681);
 put(a,tube,trim,0,.52,0,.135,.94,.135);
 put(a,tube,rose,0,.92,0,1.49,.199,1.49);
 put(a,tube,'#ffcdaf',0,1.036,0,1.456,.042,1.456);
 for(const side of [-1,1]){
  put(a,tube,'#fff1c5',.456*side,1.086,.041,.373,.057,.373);
  put(a,sphere,'#d3764c',.456*side,1.14,.024,.237,.108,.209);
  put(a,tube,brass,.238*side,1.119,.372,.146,.093,.146);
  put(a,tube,'#ffeead',.238*side,1.249,.372,.083,.236,.083);
  put(a,ball,'!#ffdb79',.238*side,1.441,.372,.088,.179,.091)
 }
 const light=new T.PointLight('#ffbd79',5.67,7,1.76);
 light.position.set(-6.4,1.82,-END);scene.add(light);
 const flower=group();scene.add(flower);flower.rotation.order='YXZ';flower.rotation.y=PI*.5;
 stick(flower,[0,0,0],[0,.529,0],.035,'#59863d');
 put(flower,ball,'#7bd762',.084,.215,0,.216,.071,.04,.57);
 let petal;
 for(let j=0;j<7;j++){
  const t=j*2*PI/7;
  const m=put(flower,sphere,red,.122*Math.cos(t),.55+.122*Math.sin(t),0,.2,.162,.083,t);
  if(j===0)petal=m
 }
 put(flower,ball,'!#ffe179',0,.55,.05,.146,.146,.089);
 return (s,elapsed,t)=>{
  const d=s.phase==='done'?Math.max(0,elapsed-1.77):0;
  light.visible=s.distance>END-22;light.intensity=5.7+.3*Math.cos(11*t);
  const u=ease((d-3.1)/.604);
  flower.visible=u>0;flower.rotation.z=.56-.76*u+.035*Math.sin(t*3);
  flower.position.set(-7.35,1.068,-END+.47*(1-u));flower.scale.setScalar(u);
  const sag=ease((d-4.86)/1.02);
  petal.position.set(.122+.15*sag,.55-.493*sag,.032+.18*sag);petal.rotation.z=6.09*sag
 }
}
