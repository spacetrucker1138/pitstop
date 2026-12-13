// Original JURN instrumentals. One shared audio context, no autoplay.
// Recreate a source at its saved sample position after pause or mute.
export function music(){
 const files=['title-sting.mp3','run-loop.ogg'],buffers=[null,null],sources=[null,null],levels=[];
 let context,master,active=false,stage=0,stamp=0,elapsed=0,opening=false,duck=false,problem=false;
 const blend=2.95;
 function clock(){return elapsed+(active?context.currentTime-stamp:0)}
 function launch(i){
  if(!active||sources[i]||!buffers[i])return;
  const elapsed=clock(),intro=opening&&buffers[0]!==false;
  if(!i&&(!intro||elapsed>=buffers[0].duration))return;
  const t=context.currentTime,delay=i&&intro?blend:0,offset=Math.max(0,elapsed-delay);
  const voice=context.createBufferSource(),gain=levels[i].gain;
  voice.buffer=buffers[i];voice.loop=i===1;voice.connect(levels[i]);sources[i]=voice;
  gain.cancelScheduledValues(t);gain.setValueAtTime(.00001,t);
  if(!i){
   const remain=buffers[0].duration-elapsed;
   gain.linearRampToValueAtTime(.47,t+Math.min(.06,remain*.4));
   gain.linearRampToValueAtTime(.47,t+Math.max(remain*.4,remain-.54));
   gain.linearRampToValueAtTime(0,t+remain)
  }else{
   const start=t+Math.max(0,delay-elapsed);
   gain.setValueAtTime(0,start);gain.linearRampToValueAtTime(duck?.066:.27,start+(elapsed<=delay?.54:.082))
  }
  voice.start(t+Math.max(0,delay-elapsed),offset%voice.buffer.duration)
 }
 function silence(){
  if(!active)return;
  elapsed=clock();active=false;
  for(let i=0;i<2;i++)if(sources[i]){
   sources[i].stop();sources[i].disconnect();sources[i]=null
  }
 }
 return {
  init(audio,bus){
   if(context)return;
   context=audio;master=bus;
   files.forEach((name,i)=>{
    const gain=context.createGain();gain.connect(master);levels.push(gain);
    fetch('./'+name).then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()})
     .then(bytes=>context.decodeAudioData(bytes)).then(b=>{buffers[i]=b;launch(i)})
     .catch(()=>{buffers[i]=false;problem=true})
   })
  },
  reset(which,first){silence();stage=which;opening=first;elapsed=0;duck=false},
  tick(s,enabled){
   if(!context||!enabled||s.phase!=='play'){silence();return}
   const hush=stage===3&&s.distance>=32.3&&s.distance<39.75;
   if(!active){
    stamp=context.currentTime;active=true;duck=hush;
    launch(0);launch(1)
   }else if(duck!==hush){
    duck=hush;const gain=levels[1].gain,t=context.currentTime;
    gain.cancelScheduledValues(t);gain.setTargetAtTime(duck?.066:.27,t,duck?.037:.13)
   }
  },
  snapshot(){return {active,duck,problem,opening,clock:clock(),ready:buffers.map(Boolean),level:levels[1]?.gain.value||0,sting:levels[0]?.gain.value||0}}
 }
}
