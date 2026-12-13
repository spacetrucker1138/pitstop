// Original synthesis. No samples or recordings; stereo mix stays with the game's
// Sound button. Build at a fixed rate for a consistent voice across devices.
export const RATE=32000;
const tau=2*Math.PI,sin=Math.sin,exp=Math.exp;
function ramp(t){return t<0?0:t>1?1:t*t*(3-2*t)}
function windowed(x,attack,release){return ramp(x/attack)*ramp((1-x)/release)}
export function makeCue(name){
 const span={roar:.807,breath:.192,whistle:.394,thump:.386}[name];
 const data=new Float32Array(Math.round(span*RATE));
 let seed=18857,p=0,g=0,w=0,h=0,k=0,low=0,mid=0,air=0,bass=0;
 for(let n=0;n<data.length;n++){
  const t=n/RATE,u=t/span;
  seed=(1664525*seed+1013904223)>>>0;
  const noise=seed/2147483648-1;
  low+=.034*(noise-low);mid+=.154*(noise-mid);air+=.413*(noise-air);
  const hiss=air-mid,grain=mid-low;
  let out;
  if(name==='roar'){
   // Two throats: subharmonic chest pulse and frayed upper rasp.
   const lung=windowed(u,.072,.42);
   const hz=67+43*sin(3.1*u+.4)+3.7*sin(58*t)+2.1*sin(176*t)+low*64;
   p+=tau*hz/RATE;g+=tau*(hz*.545+sin(44*t)*3.3)/RATE;
   const chop=.67+.3*sin(g)+.19*sin(t*108);
   const chest=.83*sin(p)+.53*sin(2*p+1.3)+.43*sin(3*p+.6)+.28*sin(4*p+1.2)+.45*sin(g);
   const rasp=(1.8*low+2.47*grain+.29*hiss)*chop;
   const rumble=Math.tanh(chop*chest+rasp)*.236;
   // Rat yowl peels out above the low growl, cracks once, then drops.
   const wet=windowed((t-.067)/.592,.135,.47);
   const pitch=563+643*sin(3.68*t+.022)+91*sin(46*t)+41*sin(119*t)+84*low;
   w+=tau*pitch/RATE;
   const yelp=(sin(w+.14*sin(2*w))+.22*sin(w*2+.85)+.46*hiss)*(.088+.018*sin(211*t));
   out=lung*rumble+wet*yelp*(1-.66*exp(-2000*(t-.338)**2))
  }else if(name==='breath'){
   out=windowed(u,.58,.23)*(.19*grain+.205*hiss+.12*low)*(.82+.17*sin(83*t))
  }else if(name==='whistle'){
   w+=tau*(540+649*ramp(u/.53)-1032*ramp((u-.49)/.51))/RATE;
   out=(.064*sin(w)+.016*sin(2*w)+.147*hiss+.139*grain)*windowed(u,.54,.18)
  }else{
   k+=tau*(46+149*exp(-t*37))/RATE;
   h+=tau*(113+177*exp(-t*21))/RATE;
   const knock=.278*sin(k)*exp(-t*10)+.172*sin(h)*exp(-t*24);
   const dirt=.47*grain*exp(-t*16)+.34*hiss*exp(-t*52)+.19*low*exp(-t*8);
   out=windowed(u,.007,.19)*(knock+dirt)
  }
  bass+=.0028*(out-bass);data[n]=out-bass
 }
 return data
}
export function soundBank(audio){
 const cues={},active=new Set();
 for(const name of ['roar','breath','whistle','thump']){
  const data=makeCue(name),b=audio.createBuffer(1,data.length,RATE);
  b.copyToChannel(data,0);cues[name]=b
 }
 return {
  play(name,bus,duration){
   const voice=audio.createBufferSource();voice.buffer=cues[name];
   if(duration)voice.playbackRate.value=voice.buffer.duration/duration;
   voice.connect(bus);active.add(voice);voice.onended=()=>{active.delete(voice);voice.disconnect()};
   voice.start()
  },
  stop(){for(const a of active){a.stop();a.disconnect()}active.clear()}
 }
}

// Sound only follows the live distance and locked target states. No timers,
// no new game-state fields, no changes to input, hit timing or jump physics.
export function watch(){
 const hit=new Set(),played={roar:0,breath:0,whistle:0,thump:0};
 function event(name,fire,duration){played[name]++;fire(name,duration)}
 return {played,track(s,fire){
  if(s.stage!==3)return;
  if(!played.roar&&s.distance>=33.46)event('roar',fire);
  if(!played.breath&&s.distance>=37.81)event('breath',fire);
  for(const m of s.course){
   if(m.kind!=='tail'||m.alert==null)continue;
   const dz=m.at-s.distance;
   if(!hit.has(m)&&dz<=1.96){
    hit.add(m);event('whistle',fire,Math.min(.495,Math.max(.295,(dz-.41)/s.speed)))
   }
   if(m.impact===s.seconds)event('thump',fire)
  }
 }}
}
// Anchor the word balloon at the ears. Keep it in sky space, away from
// steering cues. Disappear before the first lane becomes marked.
export function drawSnarl(s,camera,head,p,tag,reduce){
 const on=s.stage===3&&s.phase==='play'&&s.distance>=33.46&&s.distance<37.81;
 tag.style.display=on?'block':'none';
 if(!on||!head)return;
 head.localToWorld(p.set(0,1.74,.68));camera.updateMatrixWorld();p.project(camera);
 const w=innerWidth,h=innerHeight,r=w/h;
 const ease=Math.max(0,Math.min(1,(s.distance-33.46)*3.7,(37.81-s.distance)*4));
 const size=Math.min(w*(r<1?.5:.339),h*.441)*((reduce?1:.78+.22*ease));
 const x=Math.min(w-size*.54,Math.max(size*.54,w*(.5+p.x*.5)));
 const y=Math.max(size*.388+h*.025,Math.min(h*.34,h*(.5-p.y*.5)));
 tag.style.left=x+'px';tag.style.top=y+'px';tag.style.width=size+'px';
 tag.style.opacity=reduce?'1':String(Math.min(1,ease*2.5))
}
