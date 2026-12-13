// Stampede and hitchhikers. The pack crosses the marked strip, never chases
// the player. Riders only appear after one confirmed contact with that strip.
import * as T from 'three';
const tau=2*Math.PI,clip=v=>Math.max(0,Math.min(1,v));
const pulse=v=>{v=clip(v);return v*v*(3-2*v)};
import {bend} from './curve.mjs';
export function vermin(scene,k){
 const {group,box,put,stick,halo,sign,panel,flat,pool,tube,ball,sphere,black,cone,texture}=k;
 // Instance the little moving parts so the whole pack costs three draw calls.
 const capacity=34,part=new T.Object3D(),frame=new T.Object3D(),matrix=new T.Matrix4(),tint=new T.Color();
 const body=new T.InstancedMesh(sphere,new T.MeshLambertMaterial({flatShading:true}),capacity*11);
 const trim=new T.InstancedMesh(sphere,new T.MeshBasicMaterial(),capacity*4);
 const shade=new T.InstancedMesh(new T.PlaneGeometry(),black,capacity);
 for(const m of [body,trim,shade]){scene.add(m);m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)}
 const coats=['#574158','#6b4b45','#554254','#44314b','#776170'];
 function piece(mesh,color,x,y,z,w,h,d,tilt=0){
  part.position.set(x,y,z);part.scale.set(w,h,d);part.rotation.set(0,0,tilt);
  part.updateMatrix();matrix.multiplyMatrices(frame.matrix,part.matrix);
  mesh.setMatrixAt(mesh.count,matrix);mesh.setColorAt(mesh.count++,tint.set(color))
 }
 function rat(n,x,y,z,dir,tilt,size,phase){
  frame.position.set(x,y,z);frame.rotation.set(.07*Math.sin(phase),dir,tilt,'YXZ');
  frame.scale.setScalar(size);frame.updateMatrix();
  const c=coats[n%coats.length],ears='#f39285',rose='#f69589';
  const wag=.057*Math.sin(phase*.67);
  piece(body,c,-.052,.215,0,.51,.338,.315,-.14);
  piece(body,c,.175,.21,0,.292,.26,.253,-.33);
  piece(body,'#b68a7e',.268,.172,0,.17,.13,.156,-.24);
  piece(trim,'#ff8b88',.355,.178,0,.072,.062,.066);
  for(const d of [-1,1]){
   piece(body,ears,.103,.339,d*.092,.126,.157,.054,.15);
   piece(trim,'#ffcf5d',.236,.247,d*.109,.056,.052,.04);
   piece(body,rose,d*.134+.079*Math.sin(phase)*d,.063+.027*Math.cos(phase)*d,0,.163,.073,.199,.13)
  }
  piece(body,rose,-.39,.16,0,.229,.043,.045,.36+wag);
  piece(body,rose,-.571,.157,0,.215,.038,.041,-.34+wag);
  piece(body,rose,-.71,.246+wag*.4,0,.166,.033,.038,-.74-wag*5)
 }
 const ratSign=texture(230,170,(c,w,h)=>{
  c.fillStyle='#281831';c.strokeStyle='#ffc952';c.lineWidth=9;
  c.beginPath();c.moveTo(10,156);c.lineTo(114,11);c.lineTo(220,156);c.closePath();c.fill();c.stroke();
  c.fillStyle='#ffe598';c.beginPath();c.ellipse(112,117,31,21,-.19,0,tau);c.fill();
  c.beginPath();c.arc(134,89,12,0,tau);c.fill();
  c.beginPath();c.moveTo(124,99);c.lineTo(170,116);c.lineTo(127,125);c.fill();
  c.beginPath();c.moveTo(85,121);c.quadraticCurveTo(54,143,56,117);c.lineWidth=6;c.stroke();
  c.fillStyle='#bd3946';c.beginPath();c.arc(141,108,5,0,tau);c.fill()
 });
 const gold=pool('#ff9335',.54);
 function crossing(g){
  for(const side of [-1,1]){
   const x=side*3.53;
   box(g,'#3b2632',x,.645,0,.085,1.26,.12,-side*.08);
   panel(g,ratSign,x-.04*side,1.12,.11,1.01,.8);
   halo(g,gold,side*3.14,.024,0,1.44,1.32)
  }
  // Painted takeoff chevrons sit on the pavement, never across the road.
  for(const x of [-2.25,0,2.25])for(const side of [-1,1]){
   box(g,'!#ffce67',x+side*.225,.016,1.422,.562,.026,.088,0,0,-side*.55)
  }
 }
 function animate(s){
  const time=s.seconds,at=s.course.find(a=>a.kind==='rats'&&a.at-s.distance>-.72&&a.at-s.distance<14)?.at;
  body.count=trim.count=shade.count=0;
  if(at!=null){
   for(let i=0;i<23;i++){
    const phase=i*4.78+time*27,side=i<12?1:-1;
    const half=i<12?12:11,localX=side*(((i/half+.51*time+.037*(i%2))%1)*7.96-3.98);
    if(Math.abs(localX)>3.64)continue;
    const z=-at+side*.202+.068*Math.sin(phase*.35),size=1.03+.185*Math.sin(i*6.98);
    const p=localX+(s.stage===1?bend(-z):0);
    rat(i,p,.024+.047*Math.abs(Math.sin(phase)),z,side===1?-.1:Math.PI+.1,.12*Math.sin(phase),size,phase);
    frame.position.set(p,.022,z);frame.rotation.set(-Math.PI*.5,0,0);frame.scale.set(.91,.49,1);
    frame.updateMatrix();shade.setMatrixAt(shade.count++,frame.matrix)
   }
  }
  // Riders spring onto the back and shoulders, skid, then peel off to the sides.
  const age=time-s.lastRat;
  if(age>=0&&age<1.37){
   for(let n=0;n<9;n++){
    const u=age-.043*(n%5),phase=n*1.78+time*30,side=n%2?1:-1;
    if(u<0||u>=1.17)continue;
    const up=pulse(u/.285),off=pulse((u-.716)/.454);
    const h=.38+.168*n;
    const x=s.x+(s.stage===1?bend(s.distance):0)+side*((1-up)*(.75+n*.079)+up*(.34+.08*Math.sin(phase*.37))+1.38*off);
    const y=.14+s.jump+(h+.076*Math.sin(phase*.45))*up*(1-off)+.257*Math.sin(off*Math.PI);
    const z=-s.distance+.06+.628*up-.22*off+.036*Math.cos(phase*.7);
    rat(n,x,y,z,side<0?0:Math.PI,(1-up)*1.21+.14*Math.sin(phase)-1.38*off,
     (.93+.093*Math.cos(n))*(1-off*.62),phase)
   }
  }
  for(const mesh of [body,trim,shade]){
   mesh.visible=mesh.count>0;mesh.instanceMatrix.needsUpdate=true;
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
 }
 // A greasy red take-out carton with fries and rising puffs of steam.
 const steam=pool('#ffdcc0',.52),steamPlate=new T.PlaneGeometry();
 function takeout(g){
  halo(g,gold,0,.024,0,1.94,1.42);
  halo(g,black,0,.016,0,1.1,.82);
  box(g,'#b52736',0,.374,0,.743,.719,.579,-.045);
  box(g,'#ec6335',0,.63,0,.789,.195,.61,-.063);
  box(g,'#ffedbd',0,.744,0,.824,.085,.65,-.054);
  for(const side of [-1,1])box(g,'#dbc981',side*.48,.784,0,.281,.053,.542,side*.49);
  box(g,'#fdce83',0,.972,-.337,.715,.449,.048,.02,-.54);
  for(let i=0;i<10;i++)box(g,i%2?'#fcaa38':'#ffdd60',.058*(i-5),.91+.098*Math.sin(i*1.8),.186*Math.sin(i*7.5),.11,.525,.105,-.32*Math.cos(i*4));
  for(let side of [-1,1])box(g,'!#fff0c1',side*.092,.392,.298,.133,.322,.03,-side*.63);
  const smoke=[0,1,2].map(j=>put(g,steamPlate,steam,0,1,0,.26,.36,1));
  return s=>smoke.forEach((p,i)=>{
   const u=(s.seconds*1.18+i*.333)%1;p.scale.setScalar(.36*Math.sin(u*Math.PI));
   p.position.set(.137*Math.sin(u*5+i),1.03+u*.76,0)
  })
 }
 return {crossing,takeout,animate}
}
