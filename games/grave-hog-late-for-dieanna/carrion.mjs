// Carrion Row: a strip of shuttered all-night food stands in the marsh.
export function market(g,k,end){
 const {box,put,stick,halo,group,panel,sign,pool,tube,ball,cone,PI}=k;
 const dark='#1f2331',iron='#283842',wood='#643b3b',rust='#ad5b36';
 const bulbs=['!#baf6d3','!#ffc068','!#fe7054'],signs=['GUT BUSTER','LAST FRIES','RAT BAIT','MEAT?','ROADKILL','JUST BONES'];
 const labels=signs.map((name,i)=>sign(name,i%2?'#5a2226':'#152c33',i%2?'#ffcb7e':'#a3ffd4',540,135));
 const warm=pool('#ff944f',.47),marsh=pool('#9bfbc9',.43);
 for(const side of [-1,1]){
  // All scenery stays beyond the curb; leave the outhouse lot clear.
  for(let i=-1;i<22;i++){
   const d=1.31+i*7.18,z=-d;
   if(side===1&&Math.abs(end-d)<9||side===-1&&Math.abs(d-7)<4)continue;
   const x=side*6.93,j=(i+3+(side===1?2:0))%6;
   const lamp=bulbs[j%3],beam=j%2?warm:marsh;
   if(j%3!==1){
    const booth=group();g.add(booth);booth.position.set(x,0,z);booth.rotation.y=-side*.94;
    const h=3.43+.75*Math.sin(i*4);
    box(booth,j%2?'#59414b':'#32505a',0,h*.5,0,4.1,h,2.5);
    box(booth,iron,0,h,0,4.45,.165,2.94);
    box(booth,dark,0,1.47,1.281,3.31,1.52,.155);
    for(let n=0;n<3;n++){
     box(booth,n===1?lamp:'#844944',(n-1)*1.05,1.47,1.365,.932,1.24,.046);
     for(let r=0;r<4;r++)box(booth,iron,(n-1)*1.05,1.048+.28*r,1.424,1.04,.073,.052)
    }
    for(let n=0;n<10;n++)box(booth,n%2?rust:'#dec281',(n-4.5)*.408,2.38,1.62,.406,.13,1.14,0,.39);
    box(booth,dark,0,.92,1.53,3.85,.18,.78);
    box(booth,wood,0,h+.28,1.17,3.44,.89,.17);
    panel(booth,labels[j],0,h+.28,1.288,3.32,.807);
    for(let n=0;n<6;n++)put(booth,ball,lamp,(n-2.5)*.62,2.133,2.125,.079,.13,.09);
    box(booth,iron,1.25,h+.71,-.51,.51,1.62,.56);
    box(booth,dark,1.25,h+1.56,-.51,.68,.16,.74)
   }else{
    for(let n=0;n<3;n++){
     const b=group();g.add(b);b.position.set(side*(5.58+.64*Math.sin(i+n)),0,z+2.28*n-1.82);
     b.rotation.y=side*(.31*n-.22);
     box(b,'#35564e',0,.687,0,1.73,1.18,1.24);
     box(b,iron,0,1.27,0,1.86,.183,1.36);
     box(b,'#84926c',0,1.43,-.38,1.74,.125,1.31,0,.47);
     for(let m=-1;m<2;m++){
      put(b,ball,dark,m*.44,1.43,.177,.66,.48+.22*Math.sin(m+n),.624);
      box(b,'#9a7656',m*.42,.81,.642,.21,.189,.034,.33*m)
     }
    }
   }
   box(g,dark,side*4.39,2.54,z-2.76,.151,5.17,.15,.03*side);
   box(g,iron,side*4.21,4.71,z-2.76,1.52,.094,.12);
   put(g,tube,lamp,side*3.84,4.56,z-2.76,.31,.21,.31);
   halo(g,beam,side*3.4,.016,z-2.73,3.61,4.21);
   if(side===-1||Math.abs(d-end)>15)for(let u=0;u<3;u++){
    const a=u*2.394;
    stick(g,[side*4.42,4.89-.54*Math.sin(u*PI/3),z-2.76-a],[side*4.42,4.89-.54*Math.sin((u+1)*PI/3),z-5.154-a],.038,dark)
   }
   for(let n=0;n<12;n++){
    const zz=z-3.26+.576*n;
    put(g,cone,n%2?'#4c674c':'#204749',side*(3.94+.157*Math.cos(i+n)),.36,zz,.17,.89+.39*Math.sin(i+n),.21,side*.25);
    if(n%3===0)put(g,tube,'#895744',side*4.13,1.02,zz,.11,.393,.11,-side*.114)
   }
   for(let n=0;n<4;n++)put(g,ball,'#213942',side*(10.6+Math.sin(n)),.75,z+n*2,8,3.7+3*Math.cos(i*7+n),9)
  }
 }
}

// Roadside foreshadowing only. No collider, glint, prompt or pickup effect.
export function crumb(g,k,end){
 const {T,group,put,tube,ball,halo,black,PI}=k;
 const wedge=group();g.add(wedge);wedge.position.set(3.75,.168,-end-5.94);wedge.scale.setScalar(.77);wedge.rotation.y=.18;
 const top=new T.Shape();top.moveTo(-.48,-.25);top.lineTo(.38,-.25);top.lineTo(.44,.34);top.closePath();
 const cheese=new T.ExtrudeGeometry(top,{depth:.331,bevelSize:.016,bevelThickness:.009,bevelSegments:1});
 put(wedge,cheese,'#ffb528',0,0,0,1,1,1,0,-PI/2);
 halo(wedge,black,0,-.008,0,1.4,.73);
 for(const [x,y,r] of [[-.256,.155,.089],[.113,.209,.129],[.27,.088,.083],[-.08,.077,.056]]){
  put(wedge,tube,'#99500f',x,y,.271,r,.016,r,0,PI/2)
 }
 for(const [x,z,r] of [[.19,.085,.118],[.32,-.11,.088],[-.063,.186,.084]]){
  put(wedge,tube,'#bc6c14',x,.344,z,r,.012,r)
 }
 put(wedge,ball,'#ffbd36',-.55,.047,.213,.136,.109,.12)
}
