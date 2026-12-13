
/* Stage 2 roadside gag. Static scenery is batched with the level; the door
   and Zs stay out of that batch so they can move independently. */
export function buildOuthouse(g,kit,END){
 const {T,group,box,put,panel,sign,stick,halo,flat,texture,pool,cone,ball,tube,sphere,PI,scene}=kit;
 const z=-END, x=7.35, root=group(), animated=group(), sw=group();
 for(const part of [root,animated]){
   part.position.set(x,0,z);part.rotation.y=-PI/2;
 }
 g.add(root);scene.add(animated);
 const boards=['#4b3335','#66403a','#593935','#744c3d','#48323b','#62403d'];
 const shadow='#272334',trim='#784e3b',rust='#7e493d',gold='!#ffc36b',outer='#372b38';
 const roof='#4a3e49', beam='#2e2836', black='#231c2a';
 const groundGlow=pool('#ffc371',.52), shadowMap=pool('#151223',.54);
 // Footpath crosses only the verge; the main road remains visibly open.
 for(let i=0;i<6;i++){
  const xx=3.76+i*.43, zz=z+.045*Math.cos(i*1.6);
  box(g,i%2?'#69565c':'#564850',xx,.035,zz,.40,.07,1.42,.02);
  if(i%2===0)box(g,'#8e746e',xx+.15,.073,zz,.055,.015,1.31);
 }
 halo(g,shadowMap,7.2,.013,z+.15,4.4,3.9);
 halo(g,groundGlow,5.65,.046,z,2.55,2.4);
 // Shed boards: back and both side walls, deliberately crooked.
 for(let i=0;i<7;i++){
  const b=boards[i%boards.length], step=.30;


  box(root,b,-.9+i*step,1.38,-1.03,.296,2.61+.035*Math.cos(i),.16,.009*Math.sin(i*1.17));
  box(root,b,-1.05,1.38,-.90+i*step,.14,2.62,.288,.013*Math.cos(i));
  box(root,boards[(i+3)%boards.length],1.05,1.38,-.90+i*step,.14,2.62,.288,-.013*Math.sin(i));
 }
 box(root,'#3b3041',0,.047,0,2.16,.09,2.18);
 box(root,outer,0,1.44,-.91,1.87,2.46,.06);
 // Light in the interior is visible through an actual cutout in the door.
 box(root,'!#754c40',0,1.96,-.81,1.21,1.29,.025);
 box(root,'#4c3835',0,.30,-.62,1.65,.50,.72);
 box(root,trim,0,.58,-.62,1.69,.12,.75);
 put(root,tube,'#232032',0,.647,-.56,.52,.023,.39);
 for(let s of [-1,1]){
  box(root,trim,s*.99,1.41,1.10,.21,2.77,.23);
  box(root,beam,s*1.05,.20,0,.27,.14,2.25);
 }
 box(root,trim,0,2.61,1.095,2.24,.22,.23);
 box(root,outer,0,2.80,0,2.45,.18,2.44,0,.13);
 box(root,roof,0,2.98,-.06,2.68,.15,2.75,0,.13);
 for(let i=0;i<6;i++){
  const xx=-1.13+i*.45;
  box(root,i%2?'#5b4e60':'#514657',xx,3.056,-.06,.034,.062,2.72,0,.13);
  box(root,outer,xx,.072,1.30,.40,.085,.52);
 }
 box(root,beam,0,.084,1.47,2.48,.14,.18);
 // Porch lantern and narrow hand-lettered sign; silhouettes still tell the story on phones.
 box(root,outer,1.16,1.96,1.17,.09,.12,.40);
 put(root,tube,gold,1.16,1.78,1.37,.25,.31,.25);
 put(root,cone,beam,1.16,2.01,1.37,.40,.19,.40);
 put(root,tube,beam,1.16,1.57,1.37,.29,.052,.29);
 halo(root,groundGlow,1.10,.014,.99,2.20,2.25);
 const header=sign('LAST CHANCE','#392834','#ffe0a4',640,140);
 panel(root,header,0,2.59,1.227,1.68,.285);
 // Ticket-size details ground the gag without another oversized action label.
 const fine=sign('RESTROOM','#302939','#ffe3b7',384,100);
 panel(root,fine,1.11,.99,1.18,.38,.12);
 const can=group();root.add(can);can.position.set(1.52,.03,.84);
 put(can,tube,'#51574d',0,.27,0,.61,.53,.61);
 put(can,tube,'#7c7e5a',0,.54,0,.66,.065,.64,.07);
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  box(can,'#5f6557',Math.sin(a)*.293,.25,Math.cos(a)*.293,.046,.43,.046,0,0,a);
 }
 put(root,tube,'#d4c0a1',1.33,.15,1.31,.26,.19,.26,0,PI/2);
 put(root,tube,'#665442',1.33,.15,1.413,.105,.016,.105,0,PI/2);
 box(root,'#d7c1a3',1.25,.069,1.42,.21,.025,.21,.06,.07);
 const signpost=group();g.add(signpost);signpost.position.set(4.30,0,z+5.8);signpost.rotation.y=-.13;
 box(signpost,beam,0,1.29,0,.19,2.58,.21,-.038);
 box(signpost,trim,0,.17,0,.31,.30,.31);
 const go=sign('DIEANNA  ↑','#344344','#f3dcab',512,122);
 const wc=sign('FACILITIES  →','#4b333a','#f4ce8e',512,122);
 box(signpost,trim,0,2.19,0,1.78,.48,.19,.028);
 box(signpost,outer,0,1.68,0,1.78,.45,.19,-.034);
 panel(signpost,go,0,2.19,.108,1.69,.398);
 panel(signpost,wc,0,1.68,.11,1.68,.39);

 // A shallow junkyard behind the gag gives the camera somewhere to turn
 // instead of exposing an empty horizon. Everything lives off the road.
 const backlot=group(); g.add(backlot); backlot.position.set(0,0,z);
 const pale='#4c5961', plank='#4a3d43', bush='#263b39', bin='#34494a';
 for(let i=-13;i<=13;i++){
  const zz=i*.40, xx=10.45+.13*Math.sin(i*1.2),h=1.24+.22*Math.sin(i*2.1);
  box(backlot,i%4?plank:pale,xx,h*.5,zz,.13,h,.33,.075*Math.sin(i*.87),.025);
 }
 for(const y of [.39,.91]){
  box(backlot,'#303641',10.58,y,0,.12,.10,11.0,.016);
 }
 for(const side of [-1,1]){
  const tx=11.9+side*.3,tz=side*4.51;
  stick(backlot,[tx,0,tz],[tx+.10,4.4,tz+.11],.19,'#293337');
  box(backlot,'#26313a',tx+.10,4.09,tz+.11,.10,.13,.94);
  for(let n=0;n<3;n++){
    put(backlot,sphere,'#434959',tx+.08,4.21,tz-.28+n*.40,.13,.15,.13);
  }
  const bz=side*3.16;
  box(backlot,bin,9.67,.45,bz,1.24,.90,1.30,.02);
  box(backlot,'#55605a',9.66,.89,bz,1.34,.122,1.39,.06);
  box(backlot,'#a37a5a',9.042,.69,bz,.025,.163,.72);
  for(let j=0;j<4;j++){
    const xx=8.43+j*.52, zz=side*(2.31+j*.68);
    put(backlot,ball,side===-1?'#50545a':'#394b45',xx,.14,zz,.73,.37,.83);
    for(let k=0;k<3;k++){
       const h=.29+.21*Math.sin(j*1.5+k+side), nx=xx+.15*k, nz=zz+.07*Math.cos(k);
       stick(backlot,[nx,0,nz],[nx+.16*Math.sin(k+1),h,nz+.08],.043,bush);
    }
  }
  const pilez=side*5.30, px=13.3;
  box(backlot,'#36434b',px,1.15,pilez,2.22,2.30,2.7);
  box(backlot,'#3e5355',px+.11,2.30,pilez,2.64,.20,3.12,.09);
  box(backlot,'#29343b',px-1.12,1.45,pilez+.20,.04,.67,1.31);
  box(backlot,'!#736659',px-1.16,1.62,pilez+.17,.01,.066,1.24);
 }
 for(let i=0;i<10;i++){
   const u=i/10,v=(i+1)/10;
   const a=[11.6+.6*u,4.12-.45*Math.sin(u*PI),-4.40+9.01*u];
   const b=[11.6+.6*v,4.12-.45*Math.sin(v*PI),-4.40+9.01*v];
   stick(backlot,a,b,.043,'#26343d');
 }

 const kick=group();g.add(kick);kick.position.set(9.29,0,z-.4);
 for(let i=0;i<3;i++)box(kick,boards[i],.05,.23+i*.45,-.5+i*.15,.11,.08,1.68,.22);
 box(kick,beam,.025,.5,0,.12,1.08,.15,-.12);
 // One hinged assembly. Moon is a true hole, not a sticker.
 sw.position.set(-.857,.105,1.145);animated.add(sw);
 const door=new T.Shape();door.moveTo(0,0);door.lineTo(1.714,0);door.lineTo(1.714,2.358);door.lineTo(0,2.358);door.closePath();
 const crescent=new T.Path();
 crescent.moveTo(.91,2.125);
 crescent.bezierCurveTo(.37,2.14,.44,1.50,.94,1.61);
 crescent.bezierCurveTo(1.08,1.65,1.15,1.73,1.16,1.85);
 crescent.bezierCurveTo(.89,1.69,.68,1.87,.91,2.125);
 crescent.closePath();door.holes.push(crescent);
 const shape=new T.ExtrudeGeometry(door,{depth:.092,bevelEnabled:false,curveSegments:18});
 put(sw,shape,'#775144',0,0,0,1,1,1);
 for(let i=1;i<6;i++){
  const xx=1.714*i/6;
  box(sw,'#4b3438',xx,.77,.101,.016,1.53,.014);
  if(xx<.43||xx>1.18)box(sw,'#4b3438',xx,1.90,.101,.016,.73,.014);
  else box(sw,'#4b3438',xx,2.24,.101,.016,.20,.014);
 }
 box(sw,'#593e3b',.86,.19,.111,1.64,.14,.061);
 box(sw,'#65443c',.86,1.30,.109,1.66,.18,.066);
 box(sw,'#98735c',.86,1.40,.144,1.62,.028,.021);
 for(const hh of [.45,1.69])box(sw,'#382e37',.116,hh,.13,.232,.073,.055);
 put(sw,sphere,'#e3b173',1.50,1.12,.154,.125,.125,.09);
 const busy=sign('OCCUPIED','#513537','#ffcf9a',384,108);
 const pla=panel(sw,busy,.85,.94,.122,.72,.20);pla.visible=false;
 const nap=texture(160,124,(c,w,h)=>{
  c.font='italic bold 92px Arial';c.textAlign='center';c.textBaseline='middle';
  c.lineWidth=8;c.strokeStyle='#2a222f';c.strokeText('Z',w/2,h/2);
  c.fillStyle='#f6e5bf';c.fillText('Z',w/2,h/2);
 });
 const zzs=Array.from({length:3},()=>{
  const spirit=new T.Sprite(new T.SpriteMaterial({map:nap,transparent:true,depthWrite:false,opacity:0}));
  spirit.visible=false;scene.add(spirit);return spirit;
 });
 const u=(a,b,v)=>Math.min(1,Math.max(0,(v-a)/(b-a)));
 const smooth=v=>v*v*(3-2*v);
 return (s,secondsSinceFinish,t)=>{
  const since=s.phase==='done'?secondsSinceFinish:0;
  const open=smooth(u(1.45,2.10,since)), shut=smooth(u(3.84,4.18,since));
  const impact=since>4.18?Math.sin((since-4.18)*59)*Math.exp(-(since-4.18)*11)*.11:0;
  sw.rotation.y=-1.86*open*(1-shut)+impact;
  pla.visible=since>=4.18;
  zzs.forEach((sprite,i)=>{
   const a=since-5.40-i*.51, life=1.65;
   sprite.visible=a>=0;
   if(!sprite.visible)return;
   const w=(a%life)/life, k=.29+.17*w;
   sprite.position.set(5.90-.12*Math.sin(w*PI),2.05+w*.98,z+.48+w*.44);
   sprite.scale.set(k*1.25,k,1);
   sprite.material.opacity=Math.sin(w*PI)*.95;
  });
 };
}



