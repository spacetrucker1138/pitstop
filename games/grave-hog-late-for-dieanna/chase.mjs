// Last Mile: five committed lane strikes. The rat and its tail use exactly
// the same locked row positions as the 120 Hz simulation in run.mjs.
import * as T from 'three';
import {WIDTH,smokeEdge} from './run.mjs';
const PI=Math.PI,TAU=2*PI,clamp=n=>Math.max(0,Math.min(n,1)),ease=v=>{v=clamp(v);return v*v*(3-2*v)};
export function pullback(d){return ease((d-33)/6)*(1-ease((d-89.4)/5))}
export function threat(s){
 return s.course.find(a=>a.kind==='tail'&&a.alert!=null&&(a.impact==null||s.seconds-a.impact<.56))
}
function highway(g,k,end){
 const {group,box,put,stick,halo,tube,ball,cone,pool,panel,sign}=k;
 const colors=['!#ffc579','!#e7ab95','!#89d0cf'],steel='#26223a',violet='#433757',lamp=pool('#ff9653',.61);
 for(let side of [-1,1]){
  for(let i=0;i<31;i++){
   const z=9-i*6.28;
   const dateLot=side===-1&&Math.abs(z+end)<8.4;
   const clear=dateLot||side===-1&&Math.abs(z+16)<4;
   if(!clear){
    for(let y of [.27,.94])box(g,violet,side*3.86,y,z,.112,.114,6.3);
    for(let n=0;n<6;n++)box(g,steel,side*3.86,.47,z+n-2.7,.08,.95,.08);
    box(g,steel,side*4,1.82,z,.156,3.67,.16);
    stick(g,[side*4,3.5,z],[side*3.54,4,z],.12,steel);
    put(g,tube,'!#ffc36f',side*3.54,3.81,z,.25,.42,.25);
    put(g,cone,steel,side*3.54,4.08,z,.5,.22,.5);
    halo(g,lamp,side*3.52,.026,z,3.15,4.93)
   }
   if(dateLot)continue;
   if(i%4===1){
    box(g,steel,side*5.31,3.72,z,.37,8,.44);
    box(g,violet,side*5.31,7.94,z,.59,.44,.51);
    put(g,ball,'!#ed3e56',side*5.31,8.3,z,.22,.42,.22)
   }
   for(let j=0;j<2;j++){
    const p=side*(10+j*6+.94*Math.cos(i*2+side)),d=z+j*2.69;
    const h=5.44+3.9*Math.sin(i*3.49+j+side)+j*6;
    box(g,j?steel:violet,p,h*.5,d,5.5,h,4.9);
    box(g,steel,p,h,d,5.82,.32,5.33);
    if(i%2===j)put(g,tube,steel,p,h+.59,d,.99,1.28,.99);
    for(let n=0;n<5;n++){
     const y=h-.64-n*.89;if(y<.23)continue;
     for(let col=-1;col<=1;col++){
      const color=(i+col*col+n+j)%4===1?steel:colors[(n+i+j)%3];
      box(g,color,p-side*2.765,y,d+col*1.23,.042,.36,.63);
      box(g,color,p+1.28*col,y,d+2.47,.66,.36,.054)
     }
    }
   }
  }
 }
}
function coach(g,k,at){
 const {group,box,put,halo,stick,tube,sphere,pool,flat}=k;
 const c=group();g.add(c);c.position.set(-6.14,.03,-at);c.rotation.y=PI/2;
 const paint='#151325',glass='#304253',chrome='#918493',curtain='#72344e';
 box(c,paint,0,.66,0,2.08,.74,4.76);
 box(c,paint,0,1.37,.55,1.91,.84,3.48);
 box(c,paint,0,1.862,.55,2.05,.19,3.68);
 box(c,glass,0,1.396,2.308,1.7,.65,.03);
 box(c,chrome,0,.424,2.458,2.22,.153,.156);
 for(const side of [-1,1]){
  box(c,chrome,.98*side,1.09,.44,.09,.097,3.58);
  box(c,glass,.976*side,1.44,.674,.04,.594,2.675);
  for(let i of [-1,1]){
   box(c,curtain,.56*side,1.414,2.335,.435,.586,.061,.27*side);
   box(c,curtain,.999*side,1.437,.672+i*1.03,.052,.52,.42,0,.32*i);
   for(let [v,r] of [[1.01,.866],[1.136,.668],[1.16,.455]]){
    put(c,tube,v<1.1?paint:v>1.15?chrome:'#c9b691',v*side,.429,1.49*i,r,.142,r,PI/2)
   }
  }
  box(c,'!#ff4658',.887*side,.79,2.397,.235,.333,.054)
 }
 box(c,'#d8b26e',0,1.424,2.359,.078,.48,.038);
 box(c,'#d8b26e',0,1.507,2.359,.302,.065,.038);
 put(c,tube,chrome,0,.304,2.55,.341,.65,.341,0,PI/2);
 put(c,tube,paint,0,.304,2.886,.261,.066,.261,0,PI/2);
 halo(c,pool('#131124',.81),0,.016,0,4.1,7.21)
}
export function hearse(g,k,at,stage){
 coach(g,k,at);
 const edge=smokeEdge(stage);
 const {scene,texture}=k,smoke=[];
 // Soft soot billows, with a thin band of lighter vapor curling off the top.
 const steam=texture(96,96,c=>{
  const v=c.createRadialGradient(48,48,0,48,48,48);
  for(const [r,a] of [[0,1],[.44,.82],[.76,.24],[1,0]])v.addColorStop(r,'rgba(255,255,255,'+a+')');
  c.fillStyle=v;c.fillRect(0,0,96,96)
 });
 for(let n=0;n<(stage===3?42:23);n++){
  const color=['#21192b','#372d47','#161324','#76647e'][n%4];
  const m=new T.Sprite(new T.SpriteMaterial({map:steam,color,transparent:true,depthWrite:false}));
  scene.add(m);smoke.push(m)
 }
 return s=>smoke.forEach((m,i)=>{
  m.visible=s.distance<at+2.3;
  if(!m.visible)return;
  const vapor=i%4===3,t=(i*.376+s.seconds*(vapor?.67:.84))%1;
  const r=Math.sin(t*PI),wave=i*.81+t*7;
  m.position.set(-3.28+t*(3.08+edge)+.09*Math.sin(wave)*r,.294+.5*t+.18*Math.sin(wave)*r+(vapor?.91*t+.15*r:0),-at+.23*Math.sin(i*1.657+t*3));
  const d=.41+.56*t+.7*r;
  m.scale.set(d,d*(vapor?1.43:1.07),1);m.material.rotation=3*t+i;
  m.material.opacity=(vapor?.49:.81)*clamp(t*9)*clamp((1-t)*(vapor?3.5:12))
 })
}
function beast(k){
 const {scene,group,box,stick,put,ball,cone,sphere,tube,halo,black}=k;
 const root=group(),body=group(),head=group(),legs=[];
 head.name='RatHead';
 scene.add(root);root.add(body);body.add(head);head.position.set(0,2.61,.55);
 const hair='#513043',muzzle='#ac7474',pink='#dd6477',inner='#912f48',onxy='#21142c',teeth='#ffe9a6';
 halo(root,black,0,.026,.16,5.74,4.62);
 put(body,sphere,hair,0,1.566,-.118,3.62,2.66,3.24);
 put(body,sphere,'#8e5863',0,1.356,.49,2.792,2.14,2.43);
 put(body,tube,onxy,0,1.86,.44,3.37,.276,3.02);
 for(let i=-3;i<=3;i++){
  const a=i*.417;
  put(body,ball,'#d9a36e',1.62*Math.sin(a),1.811,.44+1.493*Math.cos(a),.161,.174,.185)
 }
 put(head,sphere,hair,0,.154,.078,3.54,2.45,2.39);
 put(head,sphere,onxy,0,-.619,1.263,1.196,.704,.777);
 for(let d of [-1,1]){
  put(head,sphere,hair,d*1.382,1.023,-.129,1.593,1.742,.524,-d*.38);
  put(head,sphere,pink,d*1.432,1.101,.071,1.133,1.261,.237,-d*.36);
  put(head,sphere,inner,d*1.413,.941,.197,.743,.768,.098);
  for(let j=0;j<3;j++){
   put(head,cone,hair,d*(1.435-j*.156),-.222-j*.15,.52,.676,.977,.63,d*(1.95+.059*j),.214);
   stick(head,[.574*d,-.412,1.87],[(1.54+.23*j)*d,-.82+.341*j,1.81],.034,'#eac4a0')
  }
  put(head,sphere,onxy,d*.696,.359,1.041,.836,.739,.371);
  put(head,sphere,'!#ffc03d',d*.691,.327,1.176,.59,.49,.213,d*.22);
  put(head,sphere,onxy,d*.597,.307,1.259,.202,.362,.121);
  put(head,ball,'!#fff9dd',d*.594,.42,1.308,.101,.098,.051);
  box(head,'#2d1b34',d*.686,.678,1.17,.928,.236,.28,d*.355);
  box(head,teeth,d*.159,-.81,1.806,.289,d>0?.751:.637,.25,.055*d);
  put(head,sphere,muzzle,d*.394,-.36,1.45,1.026,.761,1.048);
  for(let j=0;j<2;j++){
   const leg=group();root.add(leg);legs.push({leg,d,j});
   put(leg,sphere,hair,0,.597,0,.83,1.34,.925);
   put(leg,sphere,pink,0,.168,.22,.768,.337,.84);
   for(let n=-1;n<=1;n++)put(leg,cone,teeth,n*.217,.151,.658,.158,.33,.182,0,PI*.53);
  }
 }
 put(head,sphere,'#e65071',0,-.08,1.902,.885,.575,.642);
 for(let d of [-1,1])put(head,ball,onxy,.189*d,-.029,2.198,.103,.086,.054);
 put(head,new T.TorusGeometry(.238,.052,7,19),'#edb457',1.912,.656,.13,1,1,1);
 return {root,pose(s,focus,slam){
  const v=s.seconds;
  body.position.y=.083*Math.sin(v*11)-slam*.24;
  head.rotation.set(.052*Math.sin(v*11)+.176*slam,.17*focus,.064*Math.sin(v*6));
  const open=ease((s.distance-33.46)/.66)*(1-ease((s.distance-36.8)/.87));
  head.rotation.x-=.20*open;
  head.position.y=2.61+.167*open;
  for(const {leg,d,j} of legs){
   const a=v*11+d*PI*.5+j*PI;
   leg.position.set(d*(j?1.27:1.06),Math.max(0,.32*Math.sin(a)),(j?-.75:.81)+.429*Math.cos(a))
  }
 }}
}
export function chase(g,k,end){
 highway(g,k,end);
 const {scene,put,group,ball,sphere,tube,halo,flat,pool,texture}=k;
 const smoke=hearse(g,k,16,3),rat=beast(k);
 const tail=group();scene.add(tail);
 const vertebrae=Array.from({length:23},(_,i)=>put(tail,tube,i%3===0?'#ae485f':'#df7384',0,0,0,1,1,1));
 // A naturally narrowing tail, not a club. The final section faces
 // the spline end (+Y on the cylinder axis).
 vertebrae[22].geometry=new T.CylinderGeometry(.039,.52,1,12);
 const line=group();scene.add(line);
 const flare=pool('#fe562b',.76);
 halo(line,flare,0,.03,1.82,2.41,8.2);
 const mark=texture(384,384,(c,w,h)=>{
  c.fillStyle='#130d19ee';c.beginPath();c.arc(192,192,164,0,TAU);c.fill();
  for(let j=0;j<8;j++){
   c.strokeStyle='#ff7945';c.lineWidth=15;c.beginPath();c.arc(192,192,166,TAU*j/8+.039,TAU*(j+1)/8-.039);c.stroke()
  }
  c.strokeStyle='#ffe5a5';c.lineWidth=24;
  for(let x of [-1,1]){c.beginPath();c.moveTo(192-x*69,126);c.lineTo(192+x*69,258);c.stroke()}
 });
 const badge=halo(line,flat('#fff',{map:mark,transparent:true,depthWrite:false}),0,.051,0,2.2,2.2);
 const stretch=halo(line,pool('#1c112b',.92),0,.044,-.826,1.08,7.23);
 const rails=[];
 for(let d of [-1,1])for(let j=0;j<9;j++){
  const m=k.box(line,'!#ff805c',.956*d,.054,0,.062,.028,.42);
  rails.push([m,j])
 }
 const sparks=Array.from({length:14},(_,i)=>put(line,ball,i%3?'#743042':'!#ffae54',0,0,0,.14,.14,.14));
 const up=new T.Vector3(0,1,0),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3(),p=new T.Vector3(),q=new T.Vector3(),diff=new T.Vector3();
 return s=>{
  smoke(s);
  const v=s.seconds,D=s.distance,reveal=ease((D-33)/6),exit=ease((D-90.3)/4.3);
  const visible=D>33&&D<94.6;
  rat.root.visible=tail.visible=visible;line.visible=false;
  if(!visible)return;
  const m=threat(s),lane=m?.lane??0;
  const age=m?.impact==null?-1:v-m.impact,remain=m?m.at-D:100;
  const warning=m?ease((v-m.alert)/.36):0;
  const fall=m?(age<0?ease((1.96-remain)/1.58):1-ease((age-.155)/.278)):0;
  const R=rat.root;R.position.set(.53*Math.sin(v*1.66)-lane*.32+exit*13,0,-D-12.26-16*(1-reveal));
  R.rotation.y=exit*1.48+.096*Math.sin(v*2);
  rat.pose(s,lane,fall);
  const tx=lane*WIDTH,base=R.position;
  if(m){
   line.visible=age<.48;line.position.set(tx,0,-m.at);
   const size=1.96+.209*Math.cos(v*14)+.27*fall;
   badge.scale.set(size,size,1);
   stretch.scale.set(.74+.56*warning+fall*.37,7.33,1);
   for(const [rail,j] of rails){
    rail.visible=age<0;rail.position.z=Math.max(.63,remain+.56)*j/8;
    rail.scale.z=.19+.26*clamp(remain/6)
   }
   for(let i=0;i<sparks.length;i++){
    const piece=sparks[i];piece.visible=age>=0&&age<.425;
    const t=clamp(age/.425),r=.37+1.08*t;
    piece.position.set(Math.cos(i*2.4)*r,.129+(3.1+i%4)*t*(1-t),Math.sin(i*2.4)*r);piece.scale.setScalar(.19-.13*t)
   }
  }
  a.set(base.x,1.64,base.z-1.58);
  b.set(base.x+3.12,8.61-.9*fall,base.z-1.13);
  c.set(base.x-2.4+tx*warning,7.96-3.86*fall,base.z+7+fall*3.72);
  d.set(T.MathUtils.lerp(base.x-1.97+.76*Math.sin(v*3),tx,warning),5.72+.25*Math.sin(v*4),base.z+5.41);
  if(m){d.y=T.MathUtils.lerp(d.y,.061,fall);d.z=T.MathUtils.lerp(d.z,-m.at,fall)}
  const spline=new T.CubicBezierCurve3(a,b,c,d);
  p.copy(a);
  vertebrae.forEach((bone,i)=>{
   spline.getPoint((i+1)/vertebrae.length,q);const len=diff.subVectors(q,p).length(),size=.64-.42*i/vertebrae.length;
   bone.scale.set(size,len+.153,size);bone.position.lerpVectors(p,q,.5);bone.quaternion.setFromUnitVectors(up,diff.normalize());p.copy(q)
  });
 }
}
