// Gravebreak: grounded, edible junk and graves which erupt out of paving.
// The same simulation age drives rendering, collision eligibility and QA.
import * as T from 'three';
import {graveState,CRACK,SOLID,SETTLE} from './run.mjs';
const TAU=Math.PI*2;
const clamp=n=>Math.max(0,Math.min(1,n));
export function makeProps({box,put,stick,halo,group,texture,flat,pool,tube,ball,sphere,black}){
 const ink='#221b31',rust='#b26442',steel='#c4c4a4',rim='#f5e3b0';
 const soil=['#643540','#974b34','#442235','#c48355','#665160'];
 const shape=[[-.57,-.04],[-.57,.51],[-.51,.56],[-.58,.63],[-.58,1.33],
  [-.55,1.46],[-.44,1.59],[-.38,1.6],[-.37,1.68],[-.19,1.78],[-.08,1.8],[-.035,1.73],[.02,1.81],
  [.24,1.75],[.44,1.62],[.55,1.43],[.58,1.22],[.51,1.14],[.58,1.08],[.58,-.04]];
 // Render the engraving once, baked into the actual chipped arch (no billboard).
 function stonePaint(seed){
  return texture(384,600,(c,w,h)=>{
   const gradient=c.createLinearGradient(0,0,0,h);
   gradient.addColorStop(0,'#d5b9a6');gradient.addColorStop(.34,'#8d7787');
   gradient.addColorStop(.8,'#715165');gradient.addColorStop(1,'#422338');
   c.fillStyle=gradient;c.fillRect(0,0,w,h);
   const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
   function trace(p){c.beginPath();for(const [x,y] of p)c.lineTo(x,y)}
   function area(p,color){trace(p);c.closePath();c.fillStyle=color;c.fill()}
   function line(p,width,color){trace(p);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
   for(let n=0;n<3800;n++){
    c.fillStyle=n%2?'#ffe6bd2e':'#29193634';c.fillRect(rand()*384,rand()*600,2+rand()*8,rand()*5)
   }
   const contour=[[28,550],[28,195],[41,122],[95,65],[164,36],[213,36],[281,63],[335,119],[354,189],[354,550]];
   c.lineJoin='round';line(contour,18,'#3c233b');line(contour,8,'#ff6351');
   const arch=[[54,462],[53,186],[65,139],[115,96],[168,76],[223,76],[269,96],[313,139],[329,186],[326,462]];
   area(arch,'#40233b');line(arch,6,'#e8bc94');
   for(const s of [-1,1]){
    c.save();c.translate(192,0);c.scale(s,1);
    line([[-85,422],[85,351]],19,'#dea17b');
    for(let side of [-1,1]){c.beginPath();c.arc(side*89,387-side*36,16,0,TAU);c.fillStyle='#dea17b';c.fill()}
    c.restore()
   }
   // A hazard skull, deliberately legible long before the tomb is close.
   area([[79,216],[90,159],[125,122],[178,108],[230,111],[279,137],[306,182],[305,231],
    [286,273],[259,285],[253,328],[132,328],[126,285],[95,273]],'#ffe7ae');
   for(const s of [-1,1]){
    c.save();c.translate(192,0);c.scale(s,1);
    area([[12,216],[96,178],[94,229],[74,256],[42,258],[17,248]],'#481428');
    area([[23,221],[86,197],[72,239],[44,244]],'#ff3c28');
    line([[23,223],[80,202]],9,'#ffb747');
    c.restore()
   }
   area([[192,250],[176,283],[208,283]],'#531e2c');
   for(let j=-1;j<=1;j++)line([[192+j*32,298],[192+j*32,333]],10,'#482137');
   for(const [x,y,d] of [[31,117,1],[379,337,-1],[208,6,-1],[0,418,1]]){
    const fissure=[[x,y],[x+33*d,y+19],[x+26*d,y+41],[x+62*d,y+73]];
    line(fissure,10,'#372537');line(fissure,3,'#ff8750')
   }
   for(let n=0;n<135;n++){
    c.fillStyle=n%3?'#4a513f':'#788041';const x=rand()*384;
    c.fillRect(x,508-44*Math.sin(.057*x)+rand()*68,9+rand()*23,3+rand()*13)
   }
  })
 }
 const stoneMesh=new T.ExtrudeGeometry(new T.Shape(shape.map(p=>new T.Vector2(...p))),
  {depth:.37,bevelSegments:1,bevelThickness:.045,bevelSize:.045});
 const uv=stoneMesh.attributes.uv;
 for(let j=0;j<uv.count;j++)uv.setXY(j,(uv.getX(j)+.59)/1.18,(uv.getY(j)+.05)/1.87);
 const rock=[flat('#fff',{map:stonePaint(463)}),new T.MeshLambertMaterial({color:'#ab8183',flatShading:true})];
 const scar=texture(512,320,(c,w,h)=>{
  c.translate(w*.5,h*.5);
  c.beginPath();c.ellipse(0,0,167,86,0,0,TAU);c.fillStyle='#2f142a';c.fill();
  for(let i=0;i<17;i++){
   const theta=TAU*i/17;
   c.save();c.scale(1,.65);c.rotate(theta);c.beginPath();
   c.moveTo(14,1);c.lineTo(119,25);c.lineTo(153,1);c.lineTo(180,13);
   c.lineTo(220+24*Math.sin(42*i),-9);
   for(const [w,color] of [[31,'#382035'],[19,'#fc432d'],[8,'#ffe36d']]){
    c.lineWidth=w;c.strokeStyle=color;c.stroke()
   }
   c.restore()
  }
 });
 const plate=flat('#fff',{map:scar,transparent:true,depthWrite:false}),plane=new T.PlaneGeometry();
 const flare=pool('#ff2c27',.89),heat=pool('#ff7c34',.78);
 const metalFlash=texture(64,64,(c,w,h)=>{
  c.fillStyle='white';c.beginPath();
  for(let i=0;i<8;i++){const a=TAU*i/8,r=i%2?6:31;c.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}
  c.closePath();c.fill();
 });
 const glint=flat('#fff5bc',{map:metalFlash,transparent:true,depthWrite:false});
 const spill=pool('#c6ed4e',.56);
 const bottleBin=new T.CylinderGeometry(.445,.34,.84,14,5,true);
 const p=bottleBin.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(z>.15&&x>.05&&y<.18&&y>-.2)p.setZ(i,z*.74);
  if(z<-.13&&x<-.08&&y>.12&&y<.33)p.setX(i,x*.71)
 }
 bottleBin.computeVertexNormals();
 const label=texture(512,256,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#deee75');g.addColorStop(.43,'#92bf48');g.addColorStop(1,'#356538');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<14;i++){
   const x=i*w/14;
   c.fillStyle='#3f6638';c.fillRect(x,24,5,202);c.fillStyle='#cadd6f';c.fillRect(x+5,24,3,202)
  }
  for(let i=0;i<350;i++){
   c.fillStyle=i%2?'#5534278d':'#f2dd9668';
   c.fillRect(252+252*Math.sin(i*53.46),126+125*Math.cos(i*.813),i%8+1,i%11)
  }
 });
 const paint=new T.MeshLambertMaterial({map:label,flatShading:true,side:T.DoubleSide});
 function trash(g,i){
  const flip=i%2?1:-1;
  halo(g,black,0,.012,0,1.43,1.1);
  halo(g,spill,0,.023,0,2.03,1.47);
  const r=group();g.add(r);r.rotation.y=.16*flip;
  put(r,bottleBin,paint,0,.49,0,1,1,1);
  put(r,tube,ink,0,.86,0,.87,.09,.87);
  put(r,tube,'#6a645e',0,.075,0,.77,.13,.77);
  put(r,tube,steel,0,.125,0,.773,.045,.773);
  put(r,tube,'#ced48a',0,.921,0,.937,.078,.937);
  put(r,tube,ink,0,.965,0,.84,.02,.84);
  for(const side of [-1,1]){
   box(r,rust,.44*side,.73,0,.14,.14,.246,-.43*side);
   box(r,steel,.503*side,.718,0,.054,.11,.272,-.43*side)
  }
  // Tilted, salvaged lid and lifting handle; tied kitchen sack underneath.
  const lid=group();r.add(lid);lid.position.set(flip*.274,1.19,-.134);lid.rotation.set(-.36,.1,flip*1.02);
  put(lid,tube,'#759638',0,0,0,.93,.085,.93);
  put(lid,tube,'#c1d962',0,.05,0,.8,.08,.8);
  box(lid,ink,0,.134,0,.28,.091,.11);
  put(r,ball,'#342744',.067*flip,1.055,.075,.585,.47,.518);
  put(r,ball,ink,.074*flip,1.294,.108,.18,.153,.173,.54);
  put(r,ball,'#805538',-.13*flip,.986,-.105,.459,.362,.32,.44);
  // A half-crushed soft drink, fish bones and a greasy carton, not an icon.
  const can=group();r.add(can);can.position.set(-.248*flip,1.058,.139);
  can.rotation.set(.43,-.13,-.72*flip);
  put(can,tube,['#db4f36','#f6aa37','#56aac4'][i%3],0,0,0,.202,.294,.183);
  for(const side of [-1,1])put(can,tube,steel,0,.146*side,0,.202,.031,.194);
  box(can,rim,.01,0,.093,.087,.18,.014,.54);
  stick(r,[-.125*flip,1.04,-.05],[-.504*flip,1.463,-.05],.059,rim);
  for(let n=0;n<3;n++)box(r,rim,-(.286+.066*n)*flip,1.21+.073*n,-.05,.27-.043*n,.043,.042,flip*.66);
  put(r,ball,rim,-.535*flip,1.47,-.04,.19,.135,.111,flip*.64);
  box(r,'#cd7953',.13*flip,.998,.315,.204,.23,.13,flip*.42);
  box(r,rim,.13*flip,1.021,.388,.182,.061,.02,flip*.42);
  // Torn slime-yellow paper seal and rust scrape across the front.
  box(r,'#dad884',-.066,.529,.409,.265,.207,.038,-.24);
  box(r,'#577332',-.06,.533,.436,.147,.036,.022,-.24);
  box(r,rust,-.201,.254,.323,.142,.079,.044,-.36,.02,-.37);
  const star=put(r,plane,glint,-.281*flip,1.16,.277,.25,.25,1);
  return (s,item)=>{
   const x=Math.max(0,Math.cos(s.seconds*4+i*.87));star.scale.setScalar(.033+.276*x**8);
   star.rotation.z=.41+Math.sin(s.seconds*4)*.42
  }
 }
 function coffin(g,i){
  const stone=group();g.add(stone);
  put(stone,stoneMesh,rock,0,.085,-.186,1,1,1);
  box(stone,'#5b4051',0,.105,0,1.43,.219,.56);
  box(stone,'#b8877b',0,.237,0,1.33,.074,.51);
  box(stone,'!#ff603b',0,.174,.288,1.29,.045,.024);
  const glow=halo(g,flare,0,.021,0,2.48,1.72);
  const fissure=halo(g,plate,0,.028,0,2.13,1.25);
  const flash=put(g,plane,heat,0,.145,-.12,2.31,1.75,1);
  const clods=[];
  for(let j=0;j<17;j++){
   const a=j*2.4+i*9,size=.073+.136*(.5+.5*Math.sin(27*j+i));
   const block=put(g,ball,j%6===0?'!#ff982e':soil[j%5],0,0,0,size,size,size);
   clods.push({block,a,size,lift:.35+1.36*(.5+.5*Math.cos(6.74*j+i)),delay:(j%4)*.025});
  }
  return (s,item)=>{
   const {age}=graveState(s,item),hit=item.smashed==null?-1:s.seconds-item.smashed;
   g.visible=age>=0&&(!item.spent||hit>=0&&hit<.53);
   if(!g.visible)return;
   const f=clamp((age-CRACK)/(SOLID-CRACK)),settle=clamp((age-SOLID)/(SETTLE-SOLID));
   const earth=clamp(age/.085);
   const lift=1-(1-f)**2;
   const impact=hit>=0?clamp(hit/.18):0;
   stone.visible=f>0&&impact<1;
   stone.position.y=-2.09*(1-lift+impact)+.119*Math.sin(f*Math.PI)-.076*Math.sin(settle*Math.PI);
   stone.rotation.z=(i%2?1:-1)*(.093-.053*lift)+Math.sin(age*65)*.041*(1-settle);
   stone.rotation.x=.22*(1-lift)-.23*impact;
   const tremor=1+.082*Math.sin(age*34)*(1-settle);
   fissure.scale.set(2.33*earth*tremor,1.67*earth,1);
   const spark=hit>=0?1-clamp(hit/.39):1-clamp((age-.29)/.57);
   glow.scale.set(2.32+spark*.52,1.24+spark*.74,1);
   flash.visible=spark>0;flash.scale.set(2.24*spark,1.4*spark+.1,1);
   for(const {block,a,size,lift,delay} of clods){
    const u=clamp(((hit>=0?hit:age-.24)-delay)/.56);
    const r=.57+.45*u;
    block.position.set(Math.cos(a)*r,.026+4*lift*u*(1-u),Math.sin(a)*r*.56);
    block.rotation.set(u*7+a,u*4,a+u*9);
    block.scale.setScalar(size*(.69+.82*Math.sin(u*Math.PI)))
   }
  }
 }
 return {trash,coffin}
}
