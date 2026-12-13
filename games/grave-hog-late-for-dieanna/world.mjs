import {bend,windSurface,hedge} from './curve.mjs';
import {chase,hearse} from './chase.mjs';
import {restaurant} from './date.mjs';
import {vermin} from './rats.mjs';
import {market,crumb} from './carrion.mjs';
import {buildOuthouse} from './outhouse.mjs';
import {makeProps} from './gravebreak.mjs';
import * as T from 'three';
import {WIDTH,END,PIT_HALF} from './run.mjs';
const PI=Math.PI,tau=2*PI;
const group=()=>new T.Group(), flat=(color,opts={})=>new T.MeshBasicMaterial({color,...opts});
let seed=1387;
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
const pick=a=>a[Math.floor(rnd()*a.length)];
const cubes=new T.BoxGeometry(),cone=new T.ConeGeometry(.5,1,7),ball=new T.IcosahedronGeometry(.5,0),sphere=new T.SphereGeometry(.5,10,8),tube=new T.CylinderGeometry(.5,.5,1,12),matcache=new Map();
const stone=['#706781','#584d6e','#73678c','#847794','#544862'];
function mat(color){
 if(typeof color!=='string')return color;
 if(!matcache.has(color))matcache.set(color,color.startsWith('!')?flat(color.slice(1)):new T.MeshLambertMaterial({color,flatShading:true}));
 return matcache.get(color)
}
function put(g,geom,color,x,y,z,w,h,d,rz=0,rx=0,ry=0){
 const m=new T.Mesh(geom,mat(color));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.scale.set(w,h,d);g.add(m);return m
}
function box(g,...args){return put(g,cubes,...args)}
function stick(g,p,q,w,color){
 const a=new T.Vector3(...p),b=new T.Vector3(...q),m=a.clone().lerp(b,.5),rod=box(g,color,m.x,m.y,m.z,w,a.distanceTo(b),w);
 rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());return rod
}
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
function panel(g,map,x,y,z,w,h,rot=0){
 const p=put(g,new T.PlaneGeometry(),flat('white',{map,transparent:true,depthWrite:false}),x,y,z,w,h,1,0,rot);return p
}
function sign(text,bg,fg,wd=512,h=124){
 return texture(wd,h,(c,w,h)=>{
  c.fillStyle=bg;c.fillRect(0,0,w,h);c.lineWidth=6;c.strokeStyle=fg;c.strokeRect(6,6,w-12,h-12);
  c.textAlign='center';c.textBaseline='middle';c.font='bold '+Math.round(h*.66)+'px Impact, sans-serif';c.fillStyle=fg;c.fillText(text,w*.5,h*.54,w-32);
 })
}
function pool(hex,opacity){
 const map=texture(128,128,c=>{let v=c.createRadialGradient(64,64,2,64,64,64);v.addColorStop(0,'white');v.addColorStop(1,'transparent');c.fillStyle=v;c.fillRect(0,0,128,128)});
 return flat(hex,{map,transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
}
const glow=pool('#ffae4c',.44),green=pool('#baff38',.78),black=pool('#130b23',.85),disk=new T.PlaneGeometry();
function halo(g,color,x,y,z,w,d){return put(g,disk,color,x,y,z,w,d,1,0,-PI/2)}
function stars(scene,row){
 const sky=new T.Mesh(new T.SphereGeometry(78,36,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 v;void main(){vec3 d=normalize(v);float t=smoothstep(-.03,.48,d.y);vec3 c=mix(vec3(.62,.15,.34),vec3(.084,.037,.19),t);c=mix(c,vec3(.01,.006,.07),smoothstep(.28,.75,d.y));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'
 }));scene.add(sky);
 const p=[];
 for(let i=0;i<950;i++)p.push((rnd()-.5)*125,4+rnd()*41,-42-rnd()*9);
 const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));
 if(row)sky.material.fragmentShader=sky.material.fragmentShader.replace('vec3(.62,.15,.34)','vec3(.14,.46,.39)').replace('vec3(.084,.037,.19)','vec3(.02,.085,.16)');
 const points=new T.Points(b,new T.PointsMaterial({color:'#fff9e3',size:.1,fog:false}));sky.add(points);
 const moonMap=texture(768,768,(c,w,h)=>{
   let v=c.createRadialGradient(384,384,100,384,384,384);v.addColorStop(0,'#ffce70d0');v.addColorStop(.66,'#fc78713a');v.addColorStop(1,'#fa897900');c.fillStyle=v;c.fillRect(0,0,w,h);
   c.fillStyle='#ffeda3';c.beginPath();c.arc(384,384,141,0,tau);c.fill();
   c.fillStyle='#ffb86e62';for(let i=0;i<20;i++){const t=rnd()*tau,r=rnd()*115;c.beginPath();c.arc(384+r*Math.cos(t),384+r*Math.sin(t),3+rnd()*24,0,tau);c.fill()}
   for(const [x,y,d] of [[316,345,1],[415,408,1.35],[266,436,.65],[475,306,.5]]){
    c.save();c.translate(x,y);c.scale(d,d);c.rotate(-.28);c.fillStyle='#351538';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-14,-18,-46,-14);c.lineTo(-26,-6);c.lineTo(-31,0);c.quadraticCurveTo(-15,-4,0,11);c.quadraticCurveTo(14,-4,30,0);c.lineTo(26,-6);c.lineTo(46,-14);c.quadraticCurveTo(14,-18,0,0);c.fill();c.restore()
   }
 });
 const moon=panel(sky,moonMap,10.2,8,-36,21,21);moon.material.fog=false;
 return sky
}
function track(g,pitSites,row,length){
 const map=texture(1024,1024,(c,w,h)=>{
  c.fillStyle='#281f40';c.fillRect(0,0,w,h);
  for(let j=0;j<18;j++)for(let i=-1;i<12;i++){
   const x=i*90+(j%2)*45,y=j*h/18;
   c.fillStyle=pick(row?['#465361','#475660','#505666','#435662']:['#5e5675','#5b5473','#5b516f','#625674','#675978']);
   c.fillRect(x+1,y+2,88,h/18-3);
   c.fillStyle='#847398';c.fillRect(x+2,y+2,86,1.5);
   for(let n=0;n<8;n++){c.fillStyle='#a88aa121';c.fillRect(x+rnd()*88,y+rnd()*54,2+rnd()*9,2)}
  }
  c.strokeStyle='#dfe0ff58';c.lineWidth=5;c.setLineDash([35,40]);for(let x of [352,672]){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}
  for(let i=0;i<350;i++){c.fillStyle='#20132a33';c.fillRect(rnd()*w,rnd()*h,4,4)}
 });
 // Leave true breaks in both the paved surface and the terrain. UVs are in
 // shared road space, so the lane markings don't restart after each pit.
 map.wrapT=T.RepeatWrapping;
 const ground=new T.MeshLambertMaterial({map});
 const paved=(a,b)=>{
  const bendHere=!row&&a<0;
  const slab=new T.PlaneGeometry(7.2,b-a,1,bendHere?160:1),uv=slab.attributes.uv;
  if(bendHere)windSurface(slab,(a+b)*.5,true);
  for(let i=0;i<uv.count;i++)uv.setY(i,(a+(b-a)*uv.getY(i))/7.2);
  put(g,slab,ground,0,0,-(a+b)/2,1,1,1,0,-PI/2);
  if(bendHere)put(g,windSurface(new T.BoxGeometry(7.2,2.59,b-a,1,1,160),(a+b)*.5),'#30203b',0,-1.32,-(a+b)/2,1,1,1);
  else box(g,'#30203b',0,-1.32,-(a+b)/2,7.2,2.59,b-a);
 };
 let start=-18;
 for(const pit of pitSites){paved(start,pit-PIT_HALF);start=pit+PIT_HALF}
 paved(start,length+78);
 for(let sign of [-1,1])box(g,'#392946',sign*19.6,-1.32,-72,32,2.56,222);
 if(!row)box(g,'#392946',0,-1.32,-17.5,10,2.56,35);
 for(let side of [-1,1]){
  const x=side*3.66;
  const pieces=length>END&&side===-1?[[-14,length-3.85],[length+3.85,length+37]]:[[-14,length+40]];
  for(const [a,b] of pieces){
   if(!row){
    const strip=(color,y,w,h)=>put(g,windSurface(new T.BoxGeometry(w,h,b-a,1,1,400),(a+b)*.5),color,x,y,-(a+b)*.5,1,1,1);
    strip('#605774',.06,.2,.16);strip('!#efa058',.145,.055,.02);continue
   }
   box(g,'#605774',x,.06,-(a+b)*.5,.2,.16,b-a);
   box(g,'!#efa058',x,.145,-(a+b)*.5,.055,.02,b-a)
  }
  if(row)continue;
  for(let j=-4;j<END+64;j+=2.2){
   if(side===1&&Math.abs(j-END)<7.65)continue;
   const z=-j;
   box(g,'#343049',x+side*.62,.41,z,.08,.11,2.24);
   box(g,'#312741',x+side*.62,.86,z,.08,.09,2.24);
   for(let n=0;n<6;n++){
    const y=1+Math.sin(n*1.1)*.075;
    box(g,'#281d3a',x+side*.62,y*.5,z+n*.36-1.05,.054,y,.054);
    put(g,cone,'#413250',x+side*.62,y+.07,z+n*.36-1.05,.13,.21,.13)
   }
   if(j%4.4<2.2){
    box(g,'#594b6a',x+side*.62,.71,z,.37,1.42,.37);
    box(g,'#806f90',x+side*.62,1.36,z,.46,.12,.46)
   }
   for(let k=0;k<9;k++){
    const h=.1+rnd()*.36;
    put(g,cone,pick(['#56295d','#352653','#5c3467']),x+side*(.18+rnd()*.64),h*.5,z+rnd()*2,.13,h,.15,(rnd()-.5)*.9)
   }
  }
 }
}
function tree(g,x,z,h){
 const wood='#291833';
 let lean=rnd()*1.6-.8;
 stick(g,[x,0,z],[x+lean,h*.64,z],.4,wood);
 stick(g,[x+lean,h*.64,z],[x+lean*.7,h*.94,z],.27,wood);
 for(let s of [-1,1]){
  let y=h*(.4+rnd()*.32),x1=x+lean+s*(.68+rnd()*.9);
  stick(g,[x+lean*.9,y,z],[x1,y+h*.11,z],.22,wood);
  stick(g,[x1,y+h*.11,z],[x1+s*.34,y+h*.32,z],.12,wood);
  stick(g,[x1,y+h*.11,z],[x1+s*.87,y+h*.17,z-.35],.115,wood);
  stick(g,[x+lean*.7,h*.89,z],[x+lean+s*.93,h*1.1,z+.26],.126,wood);
 }
}
function grave(g,x,z,i){
 const color=pick(stone),h=.9+rnd()*1.1,slant=(rnd()-.5)*.43;
 const m=group();g.add(m);m.position.set(x,0,z);m.rotation.y=(rnd()-.5)*.8;m.rotation.z=slant;
 box(m,color,0,.12,0,1.1,.24,.52);
 if(i%3===0){box(m,color,0,h*.5,0,.24,h,.25);box(m,color,0,h*.74,0,.98,.23,.24)}
 else{
  box(m,color,0,h*.41,0,.78,h*.82,.29);put(m,sphere,color,0,h*.8,0,.78,.54,.29);
  box(m,'#40344f',0,h*.62,.152,.06,.41,.018);box(m,'#40344f',0,h*.69,.152,.27,.056,.018)
 }
}
function crypt(g,x,z,h,w){
 const roof='#211635',wall='#453155',lit='!#ff9d58';
 box(g,wall,x,h/2,z,w,h,w*.9);put(g,cone,roof,x,h+h*.4,z,w*1.57,h*.86,w*1.54);
 box(g,roof,x,h+1,z,w*.11,h*1.47,w*.11);box(g,roof,x,h*1.71,z,w*.35,h*.07,w*.11);
 for(let i=0;i<3;i++)for(let k=0;k<2;k++){
  const ax=x+(i-1)*w*.26,ay=h*(.35+.41*k),az=z+w*.451;
  box(g,rnd()<.54?lit:roof,ax,ay,az,w*.12,h*.17,.015);
  box(g,wall,ax,ay,az+.013,w*.028,h*.18,.02);box(g,wall,ax,ay,az+.014,w*.13,h*.029,.02)
 }
}
function lamp(g,x,z){
 const post='#2d203f';
 box(g,post,x,1.56,z,.12,3.12,.12);box(g,post,x,.25,z,.29,.5,.29);box(g,post,x,2.88,z,.5,.12,.5);
 put(g,tube,'!#ffdc88',x,3.2,z,.39,.55,.39);put(g,cone,post,x,3.72,z,.79,.54,.79);
 for(const s of [-1,1])box(g,post,x+s*.18,3.19,z+.12,.035,.57,.035);
 put(g,disk,glow,x,3.2,z+.24,2.28,2.28,1);halo(g,glow,x*.82,.022,z,3.9,5.45)
}
function pumpkin(g,x,z,h){
 const a=group();g.add(a);a.position.set(x,h*.39,z);a.scale.setScalar(h);
 put(a,sphere,'#ef7431',0,0,0,1,.82,1);
 box(a,'#392043',0,.44,0,.12,.23,.12,-.18);
 for(const side of [-1,1])box(a,'!#ffec60',side*.17,.062,.45,.145,.09,.07,side*.49);
 box(a,'#241633',0,-.1,.456,.32,.1,.09)
}
function hills(g){
 for(let s of [-1,1]){
  for(let i=0;i<44;i++){
   let z=-i*2.78+rnd();if(s===1&&Math.abs(z+END)<8.4)continue;let x=s*(4.9+rnd()*.93);grave(g,x,z,i);grave(g,x*1.41,z+rnd()*3,i+1);
   if(i%3===0)tree(g,s*(6+rnd()*1.9),z,3.5+rnd()*2.84);
   if(i%4===0)lamp(g,s*3.84,z);
   if(i%2===0)for(let n=0;n<3;n++)pumpkin(g,s*(3.69+rnd()*.44),z+1.2+n*.39,.28+rnd()*.42);
   if(i%5===0)crypt(g,s*(10+rnd()*4),z,4+rnd()*7,2+rnd()*3);
   put(g,ball,'#402354',s*19,.02,z,16,6+rnd()*8,12);
  }
 }
}
// Hardware-instance the repeating stones, ironwork, trees, lights and props.
function batch(scene,g,curved){
 g.updateMatrixWorld(true);
 const views=new Map();
 g.traverse(m=>{
  if(!m.isMesh)return;
  if(curved&&!m.geometry.userData.wound)hedge(m.matrixWorld);
  const key=m.material.uuid+'-'+m.geometry.uuid;
  if(!views.has(key))views.set(key,[]);
  views.get(key).push(m)
 });
 for(const arr of views.values()){
  const m=new T.InstancedMesh(arr[0].geometry,arr[0].material,arr.length);
  for(let i=0;i<arr.length;i++)m.setMatrixAt(i,arr[i].matrixWorld);
  scene.add(m)
 }
}

function chasm(g,at){
 const z=-at,half=PIT_HALF;
 box(g,'!#072321',0,-2.57,z,7.18,.1,2*half);
 const voidInk='!#0c191e';
 for(const side of [-1,1]){
  box(g,voidInk,0,-1.31,z+side*(half-.01),7.18,2.59,.04);
  box(g,voidInk,side*3.57,-1.31,z,.04,2.59,2*half);
  // Ochre hazard band on the rim; the run-up is golden, cans stay lime.
  box(g,'#281a31',0,.012,z+side*(half+.145),7.19,.023,.29);
  for(let n=-7;n<=7;n++)put(g,cubes,'!#ff9651',n*.47,.029,z+side*(half+.145),.22,.008,.287,0,0,.42);
  for(let n=0;n<17;n++)box(g,'!#48f0ab',-3.24+n*.405,-.05-.04*Math.cos(n),z+side*(half-.033),.31,.115,.03);
  const sx=side*3.43;
  box(g,'#281532',sx,.87,z+1.14,.13,1.78,.16);
  panel(g,warning,sx,1.64,z+1.25,1.09,.67);
  put(g,sphere,'!#62ffb0',sx,2.16,z+1.16,.21,.25,.21)
 }
 // V-shaped takeoff marks in the three lanes.
 for(const x of [-WIDTH,0,WIDTH])for(const side of [-1,1]){
  put(g,cubes,'!#ffda6c',x+.27*side,.021,z+1.65,.69,.031,.115,0,0,-side*.53)
 }
}
const warning=sign('JUMP','#391a31','#ffed93',240,132);
function wisps(scene,at){
 const cloud=texture(128,128,(c,w,h)=>{
  for(let i=0;i<13;i++){
   const a=i*2.4,r=16+12*Math.sin(i),x=w*.5+r*Math.cos(a),y=h*.5+r*Math.sin(a);
   const f=c.createRadialGradient(x,y,0,x,y,29+9*Math.cos(i));
   f.addColorStop(0,'rgba(127,255,188,.44)');
   f.addColorStop(.52,'rgba(57,235,145,.19)');
   f.addColorStop(1,'rgba(45,224,143,0)');
   c.fillStyle=f;c.fillRect(0,0,w,h)
  }
 });
 const wisps=[];
 for(let i=0;i<18;i++){
  const m=new T.Sprite(new T.SpriteMaterial({map:cloud,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  scene.add(m);wisps.push(m)
 }
 const mist=pool('#32ffac',.62);
 mist.blending=T.AdditiveBlending;
 for(let i=-3;i<4;i++)halo(scene,mist,i,-.2,-at,1.93,1.35);
 return (s,time)=>{
  const delta=at-s.distance;
  for(let i=0;i<wisps.length;i++){
   const m=wisps[i];m.visible=delta>-4&&delta<32;
   if(!m.visible)continue;
   const phase=(i*.381+time*(.39+.056*(i%4)))%1;
   const h=(i%3===0?1.66:1.17)*phase;
   m.scale.set(1.27-phase*.42,.61+phase*1.8,1);
   m.position.set(-3.16+(i%9)*.786+.19*Math.sin(3.2*time+i*3+phase),-.21+h,-at+.28*Math.cos(i*4+time));
   m.material.rotation=.34*Math.sin(i*1.4+phase*4);
   m.material.opacity=.83*Math.pow(1-phase,.86);
  }
 }
}
function roadside(g){
 // Unmarked road; Grave Hog spots the band on his own.
 for(let k=0;k<8;k++)for(let side of [-1,1]){
  const az=-END-7-k*6.2;tree(g,side*6.63,az,5.12);lamp(g,side*3.94,az);
  grave(g,side*4.92,az+2,k);grave(g,side*5.6,az+4,k+1)
 }
}
export const bandX=7.35;
function stage(g){
 const a=group();g.add(a);a.position.set(bandX,0,-END);a.rotation.y=-PI*.5;
 const dark='#25192f',metal='#66597b',gold='!#ffcd70';
 box(a,dark,0,.25,0,11.4,.52,4.6);box(a,'#83344b',0,.45,2.35,11.4,.15,.2);
 box(a,'#391f3c',0,2.77,-2.1,11.4,5.54,.24);
 box(a,dark,0,5.57,0,11.78,.24,4.81);
 const title=sign('THE JURN','#2a112d','#ffda6f',740,194);
 panel(a,title,0,4.4,.55,4.75,1.21);
 panel(a,sign('REHEARSAL','#24132c','#fbb780',512,90),0,.263,2.48,2.35,.394);
 for(let x=-11;x<=11;x++)put(a,sphere,gold,x*.49,5.35,2.34,.113,.161,.127);
 for(let side of [-1,1]){
  for(let x=0;x<7;x++)box(a,x%2?'#862145':'#a63155',side*(4.02+.233*x),2.89,-.8,.3,5.11,1.3+x%2*.4);
  const sx=side*4.55;
  box(a,dark,sx,2.04,1.22,1.49,3.05,1.17);
  for(let i=0;i<2;i++){
   put(a,tube,metal,sx,1.3+i*1.43,1.85,1.23,.13,1.23,0,PI/2);
   put(a,tube,'#1d192f',sx,1.3+i*1.43,1.95,1.11,.14,1.11,0,PI/2);
   put(a,tube,'#594862',sx,1.3+i*1.43,2.06,.44,.13,.44,0,PI/2)
  }
  for(let n=0;n<3;n++)put(a,sphere,n%2?'!#7adfdb':gold,side*(4.14+n*.4),3.36,1.826,.078,.078,.12);
  for(let i=0;i<2;i++){
   const x=side*(2.99+.7*i);box(a,metal,x,4.64,1.48,.054,1.59,.05);
   put(a,tube,dark,x,4.03,1.48,.39,.54,.39,0,.64);
   put(a,tube,i?'!#90cbf9':gold,x,3.8,1.31,.31,.048,.31,0,.64);
   put(a,disk,glow,x,3.81,1.51,1.14,1.15,1)
  }
 }
 // Low drum riser behind the front line; a mic and instrument stands.
 const dx=.66;
 box(a,'#453557',dx,.69,-.58,2.46,.38,1.74);
 put(a,tube,'#a82847',dx,1.23,.51,1.08,.88,1.08,0,PI/2);
 put(a,tube,'#ebc58d',dx,1.23,.958,1,.045,1,0,PI/2);
 panel(a,sign('J','#231532','#ffbc57',144,152),dx,1.23,.99,.51,.57);
 for(let i of [-1,1]){
  const x=dx+i*.88;
  box(a,metal,x,1.15,.34,.045,1.22,.045);
  put(a,tube,'#fbba54',x,1.79,.34,.7,.042,.7,.19*i);
  put(a,tube,'#ab2b43',dx+i*.45,1.53,.58,.46,.36,.46,.2*i)
 }
 const mx=-1.53;
 put(a,tube,metal,mx,.592,2,.43,.085,.43);
 box(a,metal,mx,1.47,2,.04,1.74,.04);
 stick(a,[mx,2.24,2],[mx+.29,2.36,1.79],.058,metal);
 put(a,sphere,'#968b9b',mx+.29,2.36,1.79,.15,.15,.15);
 for(let i=0;i<3;i++)box(a,'#6f5151',0,.36-.13*i,2.63+.4*i,3.14,.14,.48);
 return a
}
function tambourine(scene){
 const g=group();scene.add(g);
 put(g,new T.TorusGeometry(.36,.064,7,28),'#ff4c4d',0,0,0,1,1,1);
 for(let i=0;i<10;i++){
  const a=i*tau/10;
  for(let t of [-1,1])put(g,tube,'#ffdb77',Math.cos(a)*.36,Math.sin(a)*.36,.052*t,.185,.03,.185,a-PI/2)
 }
 return g
}
function detailWorld(g){
  // Decorative only: geometry stays outside all three playable lanes.
  const shadow=pool('#160d26',.39);
  const oldStone='#807088',edge='#9c83a0',inset='#42314c',moss='#5f7361';
  const slab=new T.BoxGeometry(), crest=new T.CylinderGeometry(.5,.5,1,6), obelisk=new T.ConeGeometry(.5,1,4);
  let i=0;
  for(let z=-4;z>-END-9;z-=4.7){
    for(const side of [-1,1]){
      if(side===1&&Math.abs(z+END)<8.4)continue;
      const off=Math.sin(i*2.31+side*5.2),x=side*(4.98+.46*off);
      halo(g,shadow,x+side*.33,.007,z-.36,2.3,1.6);
      if(i%4===1){
        const a=group();a.position.set(x+side*.83,0,z+.5);a.rotation.y=.14*side;g.add(a);
        box(a,inset,0,.14,0,1.26,.28,.68);
        box(a,oldStone,0,.70,0,.89,.88,.45);
        box(a,edge,0,1.17,0,1.02,.13,.52);
        put(a,crest,oldStone,0,1.32,0,.69,.22,.4,0,0,PI/6);
        box(a,inset,0,.76,.233,.58,.38,.015);
        for(const oy of [0,.095,-.095])box(a,edge,0,.76+oy,.245,.38-Math.abs(oy),.028,.016);
        box(a,moss,side*.34,.31,.24,.23,.07,.05,-.16*side);
      }else if(i%4===3){
        const a=group();a.position.set(x+side*.95,0,z+.83);g.add(a);
        box(a,oldStone,0,.19,0,.91,.38,.72);
        box(a,inset,0,.42,0,.63,.12,.55);
        put(a,slab,oldStone,0,.88,0,.41,.85,.38,.075*side);
        put(a,obelisk,edge,0,1.48,0,.57,.51,.51,0,0,PI/4);
        box(a,moss,.15,.30,.343,.38,.07,.035,-.1);
      }
    }
    i++;
  }
}

export function build(scene,s){
 const row=s.stage===2,final=s.stage===3,pitSites=s.course.filter(x=>x.kind==='pit').map(x=>x.at);
 const kit={T,group,box,put,panel,sign,stick,halo,flat,texture,pool,cone,ball,tube,sphere,PI,scene,black};
 scene.background=new T.Color('#513a80');scene.fog=new T.FogExp2(final?'#814b6d':row?'#497577':'#926197',row?.045:.039);
 scene.add(new T.HemisphereLight('#fff6d8','#a08dc2',1.8));
 const key=new T.DirectionalLight('#ffebd6',2);key.position.set(4,7,3);scene.add(key);
 const rim=new T.DirectionalLight('#80e6fe',1.53);rim.position.set(-2,3,-5);scene.add(rim);
 const sky=stars(scene,row),fixed=group();track(fixed,pitSites,row||final,s.end);
 let outhouse,ratRace,dinner,coach;
 if(final){
  sky.material.fragmentShader=sky.material.fragmentShader.replace('vec3(.62,.15,.34)','vec3(.59,.132,.22)');
  ratRace=chase(fixed,kit,s.end);dinner=restaurant(fixed,kit)
 }
 else if(row){market(fixed,kit,END);coach=hearse(fixed,kit,7,2);crumb(fixed,kit,END);outhouse=buildOuthouse(fixed,kit,END)}
 else{hills(fixed);stage(fixed);detailWorld(fixed);roadside(fixed)}
 for(const at of pitSites)chasm(fixed,at);
 batch(scene,fixed,s.stage===1);
 const haunt=pitSites.map(at=>wisps(scene,at));
 const ring=tambourine(scene);
 const {animate,crossing,takeout}=vermin(scene,kit);
 const {trash,coffin}=makeProps({box,put,stick,halo,group,texture,flat,pool,tube,ball,sphere,black});
 const items=s.course.map((item,i)=>{
  if(['pit','tail','smoke'].includes(item.kind))return null;
  const g=group();g.tick=({trash,coffin,rats:crossing,takeout})[item.kind](g,i);scene.add(g);
  g.position.set(item.lane*WIDTH+(s.stage===1?bend(item.at):0),0,-item.at);
  return g
 });
 const shadow=halo(scene,black,0,.021,0,2.35,1.31);
 const bursts=[];
 const flash=pool('#d5ff5c',.83);flash.blending=T.AdditiveBlending;
 const splash=halo(scene,flash,0,.06,0,1,1);
 for(let i=0;i<24;i++){
  let m=put(scene,ball,pick(['!#cff65c','!#fdfcfb','!#ffc355']),0,0,0,.115,.115,.115);
  m.visible=false;bursts.push({m,t:0,v:new T.Vector3()})
 }
 function burst(p){
  for(const b of bursts){
   b.m.position.set(p.x+(p.stage===1?bend(p.distance):0),.64+p.jump,-p.distance-.3);b.t=.42+rnd()*.16;
   b.v.set((rnd()-.5)*5,1+rnd()*4,(rnd()-.5)*3);
  }
 }
 const seeds=new Float32Array(420*3);
 for(let i=0;i<seeds.length;i+=3){seeds[i]=(i%2?1:-1)*(3.68+rnd()*4);seeds[i+1]=rnd()*3;seeds[i+2]=6-rnd()*126}
 let drift=new T.BufferGeometry();drift.setAttribute('position',new T.BufferAttribute(seeds,3));
 let motes=new T.Points(drift,new T.PointsMaterial({size:.049,color:'#ffdc73',transparent:true,opacity:.81}));scene.add(motes);
 return {burst,render(s,cam,t,dt,endAngle,position){
  sky.position.copy(cam.position);
  for(const hauntPit of haunt)hauntPit(s,t);
  shadow.visible=!(row&&s.phase==='done'&&endAngle>3.84)&&!pitSites.some(at=>Math.abs(at-s.distance)<PIT_HALF+.02);
  const k=1-.26*Math.max(0,s.jump);shadow.position.set(position.x,.033,position.z);shadow.scale.set(k*2.35,k*1.41,1);shadow.material.opacity=.83-.21*s.jump;
  const surge=s.phase==='play'?Math.max(0,1-(s.seconds-s.lastMeal)/.23):0;
  splash.visible=surge>0;
  if(splash.visible){
   splash.position.set(position.x,.055,-s.distance-.13);splash.scale.set(3.1+surge,3.1*surge,1);
   flash.opacity=.85*surge
  }
  for(const b of bursts){
   b.t-=dt;b.m.visible=b.t>0&&s.seconds-s.lastMeal<.62;
   if(b.t>0){b.v.y-=9*dt;b.m.position.addScaledVector(b.v,dt);b.m.scale.setScalar(.14*b.t/.52)}
  }
  motes.position.y=.18*Math.sin(t*1.45);
  items.forEach((g,i)=>{
   if(!g)return;
   const a=s.course[i],diff=a.at-s.distance;
   g.visible=diff<31&&diff>-1.11&&(!a.spent||a.smashed!=null);
   if(g.visible&&g.tick)g.tick(s,a)
  });
  if(final){ratRace(s);dinner(s,endAngle,t)}
  animate(s);if(coach)coach(s);if(outhouse)outhouse(s,endAngle,t);
  ring.visible=s.stage===1&&s.phase==='done'&&endAngle>5.35;
  if(ring.visible){
   const u=Math.min(1,(endAngle-5.35)/.76);
   ring.position.set(5.62-3.42*u,1.99-.82*u+1.18*Math.sin(u*PI)+.054*Math.sin(t*10),-END-1.2-.42*u);
   ring.rotation.set(-.11,-1.24+6.28*u,.4*Math.cos(t*12))
  }
 }}
}

