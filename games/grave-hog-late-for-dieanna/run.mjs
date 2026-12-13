// Grave Hog: Late for Dieanna | Stages 01–03. Distances and speeds are game-world units.
// This simulation runs at 120 Hz. No THREE dependency: play it or test it headless.
export const END=108, WIDTH=2.25, STEP=1/120, STEP_METRES=1.54;
const course=[
  [  6, 0,'trash'],[ 12, 0,'coffin'],[ 15,-1,'trash'],[ 21,0,'rats'],
  [ 27,-1,'coffin'],[ 27, 1,'coffin'],[ 29, 0,'trash'],[ 36,0,'coffin'],
  [ 39, 1,'trash'],[ 45, 0,'pit'],[ 51,1,'coffin'],[ 51,0,'coffin'],
  [ 54,-1,'trash'],[ 60, 0,'rats'],[ 65,-1,'coffin'],[ 68,0,'trash'],
  [ 73, 0,'coffin'],[ 73,-1,'coffin'],[ 76,1,'trash'],[ 82,0,'pit'],
  [ 87, 1,'coffin'],[ 87, 0,'coffin'],[ 91,-1,'trash'],[ 96,0,'rats'],
  [101,-1,'coffin'],[101, 1,'coffin'],[103,0,'trash']
];
const second=[
 [5,0,'trash'],[7,-1,'smoke'],[10,0,'rats'],[14,0,'coffin'],[14,1,'coffin'],[17,-1,'trash'],
 [21,0,'takeout'],[25,-1,'coffin'],[28,1,'trash'],[34,0,'pit'],
 [39,1,'coffin'],[39,0,'coffin'],[42,-1,'trash'],[48,0,'rats'],
 [52,-1,'coffin'],[52,0,'coffin'],[55,1,'trash'],[58,0,'takeout'],
 [62,1,'coffin'],[65,0,'trash'],[70,0,'pit'],[75,0,'coffin'],[75,-1,'coffin'],
 [78,1,'trash'],[81,0,'takeout'],[85,0,'coffin'],[88,-1,'trash'],
 [93,0,'rats'],[97,-1,'coffin'],[97,1,'coffin'],[100,0,'trash'],[104,0,'rats']
];
// The ordinary road gives way to five marked tail strikes. Each strike
// commits to ONE lane as it wakes, never follows a late dodge. The hearse
// is earlier on a clear stretch: even the latest exhaust wears off first.
export const FINAL_END=END*1.25,TAIL_LEAD=7.9;
const third=[
 [5,0,'trash'],[10,0,'coffin'],[16,-1,'smoke'],[19,1,'trash'],
 [28,1,'coffin'],[31,-1,'trash'],
 [47,0,'tail'],[49,0,'trash'],[57.6,0,'tail'],[59.6,1,'trash'],
 [68.2,0,'tail'],[70.2,0,'trash'],[78.8,0,'tail'],[80.8,-1,'trash'],
 [89.4,0,'tail'],[91.4,0,'trash'],[99,0,'rats'],[104,-1,'trash'],
 [109,-1,'coffin'],[113,1,'trash'],[119,0,'pit'],[125,1,'coffin'],[130,0,'trash']
];
// The stage-two pipe stops before center. Stage three reaches the right
// edge of the middle lane. Both use one continuous region, no seam.
export const smokeEdge=stage=>stage===2?-1.17:1.08;
export const hitFlash=s=>Math.max(0,1-(s.seconds-s.lastHit)/.24);
export const ratQuips=['Eek! Rats!','It had to be rats.',"Where’s a cat when you need one?",'Do I look like cheese to you?'];
// One simulation clock per row, not per mesh. Cross the trigger once, even
// if a ghost pit throws you back over it. A warning can't collide.
export const WAKE=8.95, CRACK=.305, SOLID=.625, SETTLE=.785;
export function graveState(s,item){
 const age=item.wake==null?-1:s.seconds-item.wake;
 const phase=age<0?'buried':age<CRACK?'crack':age<SOLID?'rise':age<SETTLE?'settle':'up';
 return {age,phase,solid:age>=SOLID&&!item.spent}
}
function wakeGraves(s,notify){
 let lastCrack=-1,lastRise=-1;
 for(const m of s.course){
  if(m.kind!=='coffin'||m.spent)continue;
  if(m.wake==null&&m.at-s.distance<=WAKE){
   m.wake=s.seconds;
   if(m.at!==lastCrack)notify('crack',m);
   lastCrack=m.at
  }
  if(m.wake!=null&&!m.up&&s.seconds-m.wake>=CRACK){
   m.up=true;
   if(m.at!==lastRise)notify('stone',m);
   lastRise=m.at
  }
 }
}
export const PIT_HALF=.74;
export const pitSites=course.filter(t=>t[2]==='pit').map(t=>t[0]);
export const trashCount=course.filter(t=>t[2]==='trash').length;
export function create(stage=1,startGut=0,quip=0,randomize=false){
 const route=stage===3?third:stage===2?second:course;
 return {stage,end:stage===3?FINAL_END:END,total:route.filter(x=>x[2]==='trash').length,lastHit:-2,startGut,tailHits:0,tailClears:0,smokeHits:0,invert:0,assist:false,lastSmoke:-4,lastSmack:-3,gut:startGut,extra:0,belches:0,burp:0,hot:false,ratHits:0,ratClears:0,
  lastRat:-5,ratLine:'',quip,randomize,phase:'ready',distance:0,lane:0,x:0,jump:0,vy:0,queue:0,seconds:0,boost:0,speed:0,stun:0,
  lastMeal:-3,falls:0,clears:0,recoil:null,pickups:0,hits:0,streak:0,metres:0,course:route.map(([at,lane,kind])=>({at,lane,kind,spent:false}))};
}
export function control(s,cmd){
 if(cmd==='pause'){if(s.phase==='play')s.phase='paused';else if(s.phase==='paused')s.phase='play';s.queue=0;return;}
 if(s.phase!=='play'||s.recoil)return;
 if(cmd==='jump')s.queue=.15;
 if(cmd==='left'||cmd==='right')s.lane=Math.min(1,Math.max(-1,s.lane+(cmd==='left'?-1:1)*(s.invert>0?-1:1)));
}
// The open road remains a real gap: sinking below the lip earns a backward
// launch, not a "spent" obstacle. Only crossing its far lip completes a pit.
function drop(s,pit,notify){
 s.falls++;s.hits++;s.lastHit=s.seconds;s.streak=0;
 s.recoil={time:0,start:s.distance,centre:pit.at,reset:pit.at-4.85,part:'drop'};
 s.speed=s.stun=s.boost=s.queue=s.jump=s.vy=0;
 pit.misses=(pit.misses||0)+1;
 notify('drop',pit)
}
function rebound(s,notify){
 const q=s.recoil;
 q.time+=STEP;
 if(q.time<.36){
  const u=q.time/.36;
  s.jump=-1.63*u*u;
  s.distance=q.start+(q.centre-q.start)*Math.sin(u*Math.PI*.5)
 }else{
  if(q.part==='drop'){q.part='launch';notify('launch')}
  const u=Math.min(1,(q.time-.36)/.855);
  const w=Math.max(0,(u-.125)/.875);
  s.distance=q.centre+(q.reset-q.centre)*(1-Math.pow(1-w,1.4));
  s.jump=-1.63*(1-u)+11.35*u*(1-u);
  if(u>=1){
   s.jump=0;s.distance=q.reset;s.recoil=null;s.speed=1.8;
   notify('safe');notify('land')
  }
 }
}
export function advance(s,notify=()=>{}){
 if(s.phase!=='play')return;
 const dt=STEP;
 s.seconds+=dt;
 if(s.recoil){rebound(s,notify);wakeGraves(s,notify);return}
 for(const f of ['queue','boost','stun','burp','invert'])s[f]=Math.max(0,s[f]-dt);
 if(s.queue>0&&s.jump<=0&&s.stun<.24){s.vy=7.1;s.queue=0;notify('jump')}
 s.x+=(s.lane*WIDTH-s.x)*(1-Math.exp(-13.8*dt));
 s.vy-=20.3*dt;s.jump+=s.vy*dt;
 if(s.jump<=0){if(s.vy<-1)notify('land');s.jump=s.vy=0;}
 const target=s.stun>0?.7:s.burp>0?1.65:s.boost>0?(s.hot?5.25:5.05):3.15+.34*s.distance/s.end;
 s.speed+=(target-s.speed)*(1-Math.exp(-8*dt));
 const ds=s.speed*dt;s.distance+=ds;s.metres+=ds;
 wakeGraves(s,notify);
 for(const item of s.course){
  if(item.spent)continue;
  const dz=item.at-s.distance,dx=Math.abs(item.lane*WIDTH-s.x);
  if(item.kind==='tail'){
   if(dz<=TAIL_LEAD&&item.alert==null){
    item.lane=s.lane;item.alert=s.seconds;notify('target',item)
   }
   if(dz<=.38&&item.impact==null){
    item.impact=s.seconds;notify('slam',item)
   }
   if(dz<-.47){item.spent=true;s.tailClears++;notify('dodged',item)}
   else if(dz<=.38&&Math.abs(item.lane*WIDTH-s.x)<1.09){
    item.spent=true;item.hit=true;s.tailHits++;s.hits++;s.lastHit=s.seconds;s.lastSmack=s.seconds;
    s.stun=.53;s.speed=.79;s.streak=s.boost=0;notify('flattened',item)
   }
   continue
  }
  if(item.kind==='smoke'){
   if(dz<=6.74&&item.alert==null){item.alert=s.seconds;notify('hiss',item)}
   if(dz<-.44)item.spent=true;
   else if(dz<=.4&&s.x<smokeEdge(s.stage)&&s.jump<.96){
    item.spent=true;s.lastSmoke=s.seconds;s.hits++;s.lastHit=s.seconds;s.smokeHits++;
    s.invert=s.assist?0:1.015;s.boost=0;notify('fumes',item)
   }
   continue
  }
  if(item.kind==='pit'){
   // Model the big shoes: a toe still on either rim is safe.
   const margin=.19+Math.min(.16,(item.misses||0)*.08);
   if(dz<-PIT_HALF){item.spent=true;s.clears++;notify('clear',item)}
   else if(Math.abs(dz)<PIT_HALF-margin&&s.jump<=0){drop(s,item,notify);return}
   continue
  }
  if(item.kind==='rats'&&dz<=8.7&&item.alert==null){item.alert=s.seconds;notify('squeak',item)}
  if(dz<-.5){
   item.spent=true;
   if(item.kind==='rats'){s.ratClears++;notify('jumpedRats',item)}
   continue
  }
  if(dz>.38)continue;
  if(item.kind==='takeout'){
   if(dx<.88&&s.jump<.94){
    s.extra++;item.spent=true;
    if(s.gut>80){
     s.belches++;s.burp=.79;s.gut=62;s.hot=false;s.boost=0;
     notify('burp',item)
    }else{
     s.lastMeal=s.seconds;s.gut+=20;s.hot=true;s.boost=2.68;s.stun=0;
     notify('takeout',item);notify('growl',item)
    }
   }
  }else if(item.kind==='trash'){
   if(dx<1.04&&s.jump<1.04){
    item.spent=true;s.lastMeal=s.seconds;s.pickups++;s.streak++;
    if(s.boost<1.95){s.hot=false;s.boost=1.95}
    s.stun=0;
    const old=s.gut;
    s.gut=Math.min(100,s.gut+(s.stage===1?5:4));
    if(old<=80&&s.gut>80||old<40&&s.gut>=40)notify('growl',item);
    notify('trash',item);
   }
  }else{
   if(item.kind==='rats'){
    if(s.jump>.44)continue;
    item.spent=true;s.lastRat=s.seconds;s.ratHits++;
    // Live: pick any first line, then a random offset of 1..N-1. The
    // previous index + 1 carries through retries and the stage transition.
    // QA uses the same impacts but cycles so captures remain reproducible.
    const n=ratQuips.length;
    if(s.randomize)s.quip=(s.quip+Math.floor(Math.random()*(s.quip?n-1:n)))%n;
    s.ratLine=ratQuips[s.quip++%n];
    s.boost=s.streak=s.queue=0;s.speed=.84;s.stun=.64;s.hits++;s.lastHit=s.seconds;
    notify('swarm',item);continue
   }
   if(item.kind==='coffin'&&(dx>1.07||!graveState(s,item).solid))continue;
   item.spent=true;
   if(s.stun>0)continue;
   if(item.kind==='coffin')item.smashed=s.seconds;
   s.boost=0;s.streak=0;s.hits++;s.lastHit=s.seconds;s.stun=.62;s.speed=.45;notify('bonk',item);
  }
 }
 if(s.distance>=s.end){
  s.phase='done';s.distance=s.end;s.jump=s.vy=s.speed=s.stun=s.boost=0;notify('done');
 }
}
// Private, deterministic QA route. Uses the very same controls as the keyboard.
export function pilot(s,miss=false,rats=0,snacks=0,smoke=false,slams=0){
 if(s.recoil)return;
 const aim=s.stage===3?
  [[7,smoke&&smoke!=='middle'?-1:1],[12,smoke?(smoke==='middle'?0:-1):1],[16.64,1],[23.5,-1],[42,0],[52.6,1],[63.2,0],[73.8,-1],[84.4,0],[95,-1],[106,1],[120.5,0]]:
  s.stage===2?[[smoke?5.25:7.86,-1],[18.3,snacks?0:1],[22.6,1],[35.6,-1],[44.6,1],[56.3,snacks>1?0:-1],[63,0],[71.1,1],[79.1,snacks>2?0:-1],[82.3,-1],[90.2,0]]:[[8.5,-1],[22.8,0],[31.9,1],[46.4,-1],[61.4,0],[69.4,1],[83,-1],[97.5,0]];
 let lane=0;for(const [at,next] of aim)if(s.distance>=at)lane=next;
 if(s.stage===3&&slams>s.tailHits){
  const m=s.course.find(m=>m.kind==='tail'&&!m.spent&&m.alert!=null);
  if(m)lane=m.lane
 }
 if(lane!==s.lane)control(s,(lane>s.lane)!==(s.invert>0)?'right':'left');
 if(s.jump===0&&s.course.some(item=>(item.kind==='rats'&&s.ratHits>=rats||item.kind==='pit'&&(!miss||s.falls>0))&&item.at-s.distance>0&&item.at-s.distance<.36*Math.max(3.4,s.speed)))control(s,'jump');
}
