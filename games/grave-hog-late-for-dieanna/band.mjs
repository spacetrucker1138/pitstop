// Reusable cutaway renderer: use the Green Room's +Z forward convention.
import * as T from 'three';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {END} from './run.mjs';
import {bandX} from './world.mjs';
const cast=[
 // name, lot x, lot z, local scale target, platform, casual motion
 ['riff',-2.97,.74,2.58,.516,'Weight Shift'],
 ['vox',-1.03,1.49,2.38,.516,'Being Cocky'],
 ['bone',.68,-.39,2.63,.886,'Head Nod'],
 ['taz',2.64,1.03,2.54,.516,'Weight Shift']
];
export async function bandstand(scene){
 const stage=new T.Group(),loader=new GLTFLoader();
 scene.add(stage);stage.position.set(bandX,0,-END);stage.rotation.y=-Math.PI*.5;
 const members=await Promise.all(cast.map(async ([id,x,z,size,floor,clip],i)=>{
  const {scene:model,animations}=await loader.loadAsync('./'+id+'.glb');
  const g=new T.Group(),rig=new T.Group();g.add(rig);rig.add(model);
  const mixer=new T.AnimationMixer(model);
  const idle=animations.find(a=>a.name===clip)||animations.find(a=>a.name==='Idle');
  const cue=animations.find(a=>a.name===(id==='vox'?'Happy Hand':id==='bone'?'Acknowledging':'Head Nod'));
  const calm=mixer.clipAction(idle).play(),gesture=mixer.clipAction(cue).play();
  gesture.setEffectiveWeight(0);mixer.update(0);
  model.traverse(obj=>{if(obj.isSkinnedMesh)obj.frustumCulled=false});
  // Ground each character from a live posed mesh, not its A-pose.
  rig.updateMatrixWorld(true);
  const b=new T.Box3().setFromObject(model,true),center=b.getCenter(new T.Vector3());
  const factor=size/(b.max.y-b.min.y);
  if(!(factor>0&&factor<100))throw Error('Unexpected rig size: '+id);
  rig.position.set(-center.x,-b.min.y,-center.z);
  g.scale.setScalar(factor);g.position.set(x,floor,z);g.rotation.y=-x*.105;stage.add(g);
  const hips=model.getObjectByName('mixamorigHips'),hipStart=hips?.position.clone();
  const spot=new T.Mesh(new T.CircleGeometry(.43,19),new T.MeshBasicMaterial({color:0x180a25,transparent:true,opacity:.58,depthWrite:false}));
  spot.position.set(x,floor+.006,z);spot.rotation.x=-Math.PI/2;stage.add(spot);
  return {id,g,mixer,calm,gesture,hips,hipStart}
 }));
 const light=new T.PointLight(0xffd3a4,20,12,1.55);light.position.set(0,3.72,4.14);stage.add(light);
 return {
  count:members.length,
  update(s,dt,end){
   stage.visible=s.distance>END-17;if(!stage.visible)return;
   for(const {id,mixer,calm,gesture,hips,hipStart} of members){
    const talking=id==='vox'&&(end>1.15&&end<3.1||end>5&&end<7.6);
    const w=talking||id!=='vox'&&end>5.8&&end<8.6?.86:0;
    const f=T.MathUtils.damp(gesture.getEffectiveWeight(),w,10,dt);
    gesture.setEffectiveWeight(f);calm.setEffectiveWeight(1-f);
    mixer.update(dt*.91);
    if(hips&&hipStart){hips.position.x=hipStart.x;hips.position.z=hipStart.z}
   }
  }
 }
}
