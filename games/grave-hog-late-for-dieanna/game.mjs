import {bend,slope} from './curve.mjs';
import {music} from './score.mjs';
import {soundBank,watch,drawSnarl} from './roar.mjs';
import {showing} from './media.mjs';
import {meet,dateDolly} from './date.mjs';
import {pullback,threat} from './chase.mjs';
import * as THREE from 'three';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {bandstand} from './band.mjs';
import {build} from './world.mjs';
import {graveState,create,control,pilot,advance,STEP,END,WIDTH,STEP_METRES,hitFlash} from './run.mjs';
const el=id=>document.getElementById(id),camera=new THREE.PerspectiveCamera(52,innerWidth/innerHeight,.1,116);
const args=new URLSearchParams(location.search),qa=location.hostname==='127.0.0.1'&&args.get('qa')==='1',demo=qa&&args.has('demo'),manual=qa&&args.has('manual');
let scene=new THREE.Scene();const sets=new Map();
let s=create(),renderer,actor,mixer,clip,world,loaded=false,acc=0,t=0,last=0,notice=0,sound=true,audio,stomp=0,finished=0;
let assist=matchMedia('(prefers-reduced-motion: reduce)').matches,dinner;
function assistButton(){
 el('assist').textContent=assist?'ASSIST ON':'ASSIST OFF';
 el('assist').setAttribute('aria-pressed',String(assist));
 s.assist=assist;if(assist)s.invert=0
}
el('assist').onclick=()=>{assist=!assist;assistButton()};
const clock=n=>n.toFixed(2).padStart(5,'0')+' s';
function tone(freq,dur=.12,type='square',level=.04,t0=0,bend=1){
 if(!sound||!audio)return;
 const a=audio.currentTime+t0,osc=audio.createOscillator(),vol=audio.createGain();
 osc.type=type;osc.frequency.setValueAtTime(freq,a);osc.frequency.exponentialRampToValueAtTime(freq*bend,a+dur);
 vol.gain.setValueAtTime(level,a);vol.gain.exponentialRampToValueAtTime(.0001,a+dur);
 osc.connect(vol);vol.connect(bus);osc.start(a);osc.stop(a+dur+.01)
}
const tracks=music();
let complete=0,perfect=false;
function nowPlaying(){tracks.tick(s,sound&&!showing())}
let bus,bank,ears,score=watch();const pin=new THREE.Vector3();
function wake(){
 if(!sound||!window.AudioContext)return;
 if(!audio){
  audio=new AudioContext();bus=audio.createGain();bus.connect(audio.destination);bank=soundBank(audio);tracks.init(audio,bus)
 }
 audio.resume().catch(()=>{})
}
function effect(name,duration){if(sound&&bank)bank.play(name,bus,duration)}
function announce(msg,hold){el('toast').textContent=msg;notice=hold}
// A tiny filtered puff for falling soil and the accelerating rush of a pickup.
let rustle;
function puff(freq,ratio,length,gain){
 if(!sound||!audio)return;
 if(!rustle){
  rustle=audio.createBuffer(1,Math.floor(audio.sampleRate*.46),audio.sampleRate);
  const samples=rustle.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 }
 const t0=audio.currentTime,src=audio.createBufferSource(),eq=audio.createBiquadFilter(),amp=audio.createGain();
 src.buffer=rustle;eq.type='bandpass';eq.Q.value=.8;
 eq.frequency.setValueAtTime(freq,t0);eq.frequency.exponentialRampToValueAtTime(freq*ratio,t0+length);
 amp.gain.setValueAtTime(.0001,t0);amp.gain.linearRampToValueAtTime(gain,t0+.028);
 amp.gain.exponentialRampToValueAtTime(.0001,t0+length);
 src.connect(eq);eq.connect(amp);amp.connect(bus);src.start(t0);src.stop(t0+length+.01)
}
function growl(){
 tone(112,.56,'triangle',.096,0,.52);tone(62,.28,'sawtooth',.044,.165,1.43);puff(212,.38,.395,.16)
}
function squeaks(n){
 for(let i=0;i<n;i++)tone(880+(i%3)*297,.095,'triangle',.065,i*.079,i%2?.54:1.89)
}
function fx(event,item){
 switch(event){
  case 'target':tone(178,.18,'triangle',.088,0,.46);break;
  case 'slam':break; // synchronized impact is played by the rat's sound tracker
  case 'flattened':announce('TAIL WHACK!',.66);break;
  case 'dodged':tone(638,.091,'triangle',.064);break;
  case 'hiss':puff(280,4,.436,.148);break;
  case 'fumes':announce(s.assist?'FUMES!   ASSIST ON':'STEERING REVERSED',1.015);tone(180,.49,'triangle',.098,0,2.2);break;
  case 'squeak':squeaks(3);break;
  case 'swarm':squeaks(8);puff(1050,.5,.33,.15);notice=0;break;
  case 'jumpedRats':tone(720,.096,'sine',.05);break;
  case 'takeout':world.burst(s);announce('HOT LEFTOVERS!  +20',.88);
   tone(174,.41,'triangle',.12,0,5.65);puff(380,6.34,.44,.24);break;
  case 'burp':announce('BURP!  TOO MUCH',.99);growl();tone(142,.47,'sawtooth',.06,.15,.27);break;
  case 'growl':growl();break;
  case 'crack':if(item.at===12)announce('CRACKS = RISING GRAVES',1.15);puff(1100,.3,.22,.12);tone(146,.15,'triangle',.046,0,.5);break;
  case 'stone':puff(620,.22,.42,.24);tone(112,.3,'sine',.115,0,.39);break;
  case 'drop':stomp=0;notice=0;tone(285,.39,'triangle',.16,0,.18);break;
  case 'launch':announce('SPIT BACK OUT!',.75);tone(79,.41,'sawtooth',.06,0,7.8);break;
  case 'safe':announce('JUMP FROM THE ARROWS',.88);break;
  case 'clear':tone(675,.1,'triangle',.08);break;
  case 'jump':tone(140,.19,'triangle',.1,0,3.5);break;
  case 'land':stomp=LAND;tone(100,.1,'sine',.07,0,.29);break;
  case 'trash':
   world.burst(s);announce(item.at===6&&s.lane===0?'BOOST!   DODGE LEFT':'TRASH BOOST!  +1',.85);
   puff(410,6.8,.415,.19);tone(128,.33,'triangle',.052,0,4.27);
   [329,494,659,988].forEach((n,i)=>tone(n,.122,'square',.038,i*.047));break;
  case 'bonk':announce('OOF!   KEEP MOVING',.64);tone(142,.33,'sawtooth',.07,0,.18);break;
  case 'done':
   if(!s.hits&&complete===s.stage-1)complete=s.stage;
   perfect=s.stage===3&&complete===3&&s.hits===0;
   [220,261.63,329.6,440,523,660].forEach((n,i)=>tone(n,.29,'triangle',.15,i*.116));
   notice=0;finished=0;
   try{
    if(!qa){const last=+(localStorage.getItem('gravehog.stage0'+s.stage)||999);
     if(s.seconds<last)localStorage.setItem('gravehog.stage0'+s.stage,String(s.seconds))}
   }catch{}
   panels();break;
 }
}
function panels(){
 const playing=s.phase==='play',pause=s.phase==='paused',done=s.phase==='done';
 el('clean').hidden=!done||!perfect;
 el('panel').hidden=playing||(done&&finished<lastBeat);el('panel').dataset.mode=playing&&el('panel').dataset.mode==='ready'?'ready':s.phase;
 el('hud').hidden=!playing;el('pad').hidden=!playing;el('pause').hidden=!playing;
 const row=s.stage===2,final=s.stage===3;
 el('prologue').hidden=s.phase!=='ready';el('credits').hidden=!(final&&done&&finished>=lastBeat);el('assist').hidden=!((row||final)&&(playing||pause));
 el('stageNo').textContent=final?'Stage 03':row?'Stage 02':'Stage 01';
 el('stage').textContent=final?'The Last Mile':row?'Carrion Row':'Graveyard Dimension';
 if(pause){
  el('chapter').textContent='The JURN   /   Stage 0'+s.stage;
  el('title').textContent='Pit stop';el('name').textContent='The clock is stopped';
  el('pitch').textContent=final?'Right lane only past the hearse. Assist disables reversed steering and color effects. Leave the marked lane before the rat strikes.':row?'The hearse fills the left lane. Assist keeps steering normal. Jump rats and pits. Skip takeout above 80%!':'Dodge tombstones. Jump rat packs and green pits. Save room in your stomach for Stage 2.';
  el('start').textContent='Resume';el('note').textContent='R to restart the stage'
 }else if(done){
  el('chapter').textContent=final?'Stage 03  /  The Cracked Coffin':row?'Stage 02  /  Carrion Row':'Stage 01  /  Band practice';
  el('title').textContent='Wrong gig!';
  el('name').textContent=final?'Date night!':row?'Out cold!':'Tambourine duty';
  el('pitch').textContent='';
  el('start').textContent=final?'Play again':row?'Stage 3   →':'Stage 2   →';
  el('help').textContent=clock(s.seconds)+'   /   '+s.pickups+' of '+s.total+' cans   /   '+s.hits+' hits   /   '+s.falls+' falls'+(row?'   /   '+s.belches+' burps':'');
  el('note').textContent='';if(!qa)try{el('note').textContent='Fastest trip: '+clock(+localStorage.getItem('gravehog.stage0'+s.stage)||s.seconds)}catch{}
 }
}
function begin(stage=s.stage,carry=s.startGut){
 if(!loaded)return;
 openCast();
 const first=s.phase==='ready'||s.phase==='done'&&stage===1;
 if(stage===1)complete=0;else complete=Math.min(complete,stage-1);
 perfect=false;
 tracks.reset(stage,first&&stage===1);
 const row=stage===2,final=stage===3;
 s=create(final?3:row?2:1,row?carry:0,s.quip,!qa);s.phase='play';assistButton();bank?.stop();score=watch();
 if(!sets.has(s.stage)){
  const next=new THREE.Scene();sets.set(s.stage,{scene:next,world:build(next,s)})
 }
 ({scene,world}=sets.get(s.stage));scene.add(actor);actor.visible=true;if(final&&dinner)scene.add(dinner.root);ears=final?scene.getObjectByName('RatHead'):null;
 lines=final?date:row?rest:practice;lastBeat=final?10.77:row?8.7:8.02+THINK;cue=-1;soundBeat=0;
 el('bubble').hidden=el('skip').hidden=true;acc=0;finished=0;stomp=0;notice=0;
 actor.rotation.set(0,Math.PI,0);camera.position.set(0,3.05,4.66);
 nowPlaying();panels();announce(final?'THE LAST MILE   /   DIEANNA AWAITS':row?'CARRION ROW   /   MIND YOUR GUT':'EAT TRASH FOR SPEED',1.25);el('screen').focus({preventScroll:true})
}
function command(key){
 if(!loaded)return;
 if(s.phase==='done'&&finished<lastBeat&&key==='start'){
  finished=lastBeat;soundBeat=4;cutscene();return
 }
 if(key==='start'&&s.phase!=='play'){
   if(s.phase==='paused')command('pause');else if(s.phase==='done')begin(s.stage%3+1,s.gut);else begin();
 }else if(key==='pause'){control(s,key);if(s.phase==='paused')bank?.stop();nowPlaying();panels()}
 else if(key==='retry')begin();
 else control(s,key)
}
const keyMap={KeyA:'left',KeyD:'right',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump',KeyW:'jump',KeyP:'pause',Escape:'pause',KeyR:'retry'};
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||showing())return;
 if(['prologue','credits','assist'].includes(e.target.id)&&(e.code==='Enter'||e.code==='Space')&&s.phase!=='play')return;
 if(e.code==='KeyR'&&s.phase==='ready')return;
 const k=e.code==='Space'?(s.phase==='play'?'jump':'start'):e.code==='Enter'?'start':keyMap[e.code];
 if(!k)return;e.preventDefault();if(e.repeat)return;
 wake();command(k)
});
el('skip').onclick=()=>command('start');
el('start').onclick=()=>{wake();command('start')};
el('pause').onclick=()=>command('pause');
el('sound').onclick=()=>{sound=!sound;if(sound)wake();else bank?.stop();if(bus)bus.gain.value=sound?1:0;nowPlaying();el('sound').textContent='SOUND '+(sound?'ON':'OFF');el('screen').focus()};
for(let b of document.querySelectorAll('[data-action]'))b.onpointerdown=e=>{e.preventDefault();command(b.dataset.action)};
let down=null;
el('screen').addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
el('screen').addEventListener('pointerup',e=>{if(!down)return;const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;
 if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy))command(dx>0?'right':'left');else if(dy<20)command('jump')
});
addEventListener('blur',()=>{if(s.phase==='play'&&!qa)command('pause')});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&s.phase==='play'&&!qa)command('pause')});
function resize(){
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5,Math.sqrt(1940000/(innerWidth*innerHeight))));
 renderer.setSize(innerWidth,innerHeight,false);
}
function sim(dt){
 if(s.phase==='paused')return;
 t+=dt;notice-=dt;
 if(s.phase==='done')finished+=dt;
 if(s.phase!=='play')return;
 acc+=dt;
 while(acc+1e-9>=STEP){
  if(demo)pilot(s,args.has('miss'),+args.get('rats')||0,+args.get('snacks')||0,args.get('smoke')==='middle'?'middle':args.has('smoke'),+args.get('slam')||0);
  stomp=Math.max(0,stomp-STEP);
  advance(s,fx);score.track(s,effect);acc-=STEP;
  if(s.phase==='done'){finished=Math.max(0,acc);acc=0;break}
 }
 nowPlaying();
}
// Stage 1 Heavy Run — keeping simulated movement separate from animation.
const LAND=.205, RUN_STRIDE=1.98;
const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
const straight=new THREE.Quaternion();
let actions={},back,animState='PanicRun';
function prepareMotion(glb){
 mixer=new THREE.AnimationMixer(actor);
 for(const name of ['PanicRun','HeavyRun','Vault','Stomp']){
  const c=glb.animations.find(a=>a.name===name);
  if(!c)throw Error('Missing Grave Hog pose: '+name);
  const action=mixer.clipAction(c);
  action.setLoop(THREE.LoopOnce,1);
  action.clampWhenFinished=true;action.paused=true;action.play();actions[name]=action;
 }
 back=actor.getObjectByName('Spine');if(back)straight.copy(back.quaternion)
}
function applyMotion(s,intro,done,shift){
 const present=intro||done, airborne=s.jump>0;
 const cycle=(s.metres/RUN_STRIDE)%1;
 // Contact must follow distance even when boost, stun or low frame rates alter speed.
 // Time through the airborne arc comes from vertical velocity, not the run clock.
 const arc=airborne?Math.min(1,Math.max(0,(7.1-s.vy)/14.2)):0;
 const age=1-stomp/LAND;
 const crouch=airborne?smooth((arc-.806)/.18):stomp>0?1-smooth((age-.3)/.7):0;
 const vault=airborne?smooth(arc/.165)*(1-crouch):0;
 function set(name,t,weight){
  const a=actions[name];a.time=a.getClip().duration*Math.min(t,.999999);
  a.setEffectiveWeight(weight)
 }
 const settle=Math.min(1,Math.max(0,crouch));
 set('PanicRun',intro?.09:.16,present?1:0);
 set('HeavyRun',cycle,present?0:Math.max(0,1-vault-settle));
 set('Vault',arc,present?0:vault);
 set('Stomp',airborne?0:age,present?0:settle);
 if(back)back.quaternion.copy(straight);
 mixer.update(0);
 if(back)straight.copy(back.quaternion);
 // Bank from the spine, not the shoe soles. Never roll the whole body below ground.
 if(!present&&back){
  back.rotateZ(Math.max(-.13,Math.min(.13,shift*.072)));
  if(s.seconds-s.lastRat<1.26)back.rotateZ(.166*Math.sin(s.seconds*27));
  if(s.burp>0)back.rotateX(.147*Math.sin(s.burp*7));
  if(s.stun>0)back.rotateX(-.19*Math.sin(s.stun*13));
 }
 animState=present?'PanicRun':settle>.5?'Stomp':vault>.5?'Vault':'HeavyRun'
}

// A leg in transition follows a curved path through joint rotations, not a
// straight line between two world-space soles. Resolve that tiny error only
// during the landing blend, preserving the run's suspended flight phase.
const soles=[],probeFoot=new THREE.Vector3();
function prepareSoles(actor){
 actor.traverse(mesh=>{
  if(!mesh.isSkinnedMesh)return;
  const attr=mesh.geometry.attributes.position,ids=[];
  for(let i=0;i<attr.count;i++)if(attr.getY(i)<.025)ids.push(i);
  soles.push({mesh,ids,attr})
 })
}
function settleFeet(){
 actor.updateMatrixWorld(true);
 let floor=.0028;
 for(const {mesh,ids,attr} of soles)for(const i of ids){
  probeFoot.fromBufferAttribute(attr,i);
  mesh.applyBoneTransform(i,probeFoot).applyMatrix4(mesh.matrixWorld);
  floor=Math.min(floor,probeFoot.y)
 }
 actor.position.y+=.0028-floor
}

// A side destination is a camera beat, not a wall across the road.
// Snapshot the existing chase framing, rotate physically toward stage right.
const THINK=2.52,practice=[
 {at:1.45,to:3.18,who:'VOX',text:'Hog! You’re late for practice!'},
 {at:3.28,to:5.18,who:'GRAVE HOG',text:'I’ve got a date with Dieanna!'},
 {at:5.25,to:7.97,who:'VOX',text:'Great. You’re on tambourine.'}
];
const date=[
 {at:1.43,to:3.09,who:'DIEANNA',text:'You made it.'},
 {at:3.17,to:5.81,who:'GRAVE HOG',text:'I brought you a flower. It survived… mostly.'},
 {at:5.95,to:8.91,who:'DIEANNA',text:'That makes two of you. Come on in.'}
];
const rest=[
 {at:1.26,to:3.43,who:'GRAVE HOG',text:'One quick pit stop.'},
 {at:4.23,to:5.87,who:'GRAVE HOG',text:'Just gonna rest my eyes…'},
 {at:6.17,to:8.63,who:'GRAVE HOG',text:'Zzz… save me a fry…'}
].map(c=>({...c,at:c.at+1.77,to:c.to+1.77}));
let lines=practice,lastBeat=8.02,soundBeat=0;
let cue=-1,band=null,angle=0;
const sceneClock=()=>s.stage===1?Math.max(0,finished-THINK):finished;
const thinking=()=>s.stage===1&&s.phase==='done'&&finished<THINK;
function cutscene(){
 const active=s.phase==='done',end=active&&finished>=lastBeat;
 const secs=sceneClock();el('thought').hidden=!thinking();
 const next=active?lines.findIndex(l=>secs>=l.at&&secs<l.to):-1;
 if(active&&s.stage===2){
  if(finished>=1.33&&soundBeat===0){soundBeat=1;growl();tone(283,.48,'triangle',.065,0,1.9)}
  if(finished>=4.15&&soundBeat===1){soundBeat=2;puff(550,.23,.27,.23);tone(101,.23,'sine',.14,0,.31)}
  if(finished>=5.46&&soundBeat===2){soundBeat=3;tone(68,.68,'triangle',.086,0,1.45);puff(345,.47,.444,.11)}
  if(finished>=6.97&&soundBeat===3){soundBeat=4;tone(156,.72,'sine',.064,0,2.64);puff(270,2.34,.4,.1)}
 }
 if(next!==cue){
  cue=next;const msg=lines[cue];
  if(msg){
   el('bubble').dataset.actor=msg.who;
   el('who').textContent=msg.who;el('words').textContent=msg.text;
   const voice=msg.who==='VOX'?173:msg.who==='DIEANNA'?255:86;
   // Short character chirps, not a generated voice or network TTS.
   [1,1.18,1.05,.9,1.28,.94].forEach((q,i)=>tone(voice*q,.105,'triangle',.072,i*.082,1.34));
   if(cue===2&&s.stage===1)for(let i=0;i<7;i++)tone(3030+(i%2)*650,.108,'triangle',.045,.77+i*.046,.79)
  }
 }
 el('bubble').hidden=cue<0;
 const speaking=s.phase==='play'&&s.seconds-s.lastRat<1.52;
 el('reaction').hidden=!speaking;if(speaking)el('quip').textContent=s.ratLine;
 el('skip').hidden=!active||end;
 if(active&&el('panel').hidden===end)panels();
}
function panToSide(portrait,finished){
 const u=smooth((finished-.16)/1.2),arc=u*Math.PI*.5;
 const fromX=s.x*.76,fromZ=portrait?5.55:4.77;
 const radius=fromZ+(3.28-fromZ)*u,side=fromX*(1-u);
 angle=u*90;
 camera.position.set(side-radius*Math.sin(arc),3.17-1.08*u,-END+radius*Math.cos(arc));
 const tan=Math.max(.344,4.87/(9.2*camera.aspect));
 const endFov=Math.min(107,Math.atan(tan)*360/Math.PI),f0=portrait?66:53;
 camera.fov=f0+(endFov-f0)*u;
 const yaw=arc-(1-u)*Math.atan2(s.x*.28,fromZ+3.47);
 camera.lookAt(camera.position.x+Math.sin(yaw)*9,camera.position.y-2.21*(1-u)+.145*u,camera.position.z-Math.cos(yaw)*9);
 camera.updateProjectionMatrix();
 const glide=smooth(finished/1.18);
 actor.position.set(s.x+(1.67-s.x)*glide,0,-END-1.95*glide);
 actor.rotation.set(0,Math.PI-.5*Math.PI*glide+.038*Math.sin(t*3)*glide,0);
 if(s.stage===2){
  const u=smooth((finished-2.1)/1.66);
  actor.position.x+=5.66*u;actor.position.z+=1.95*smooth(u*2.17);
  actor.rotation.y-=.82*Math.sin(Math.min(1,u*2.17)*Math.PI);
  actor.position.y=.114*smooth((u-.58)/.23);
  actor.visible=finished<4.18;
  const dolly=smooth((finished-2.14)/2.73);
  camera.position.x+=3*dolly;camera.position.y-=.19*dolly;
  if(dolly>0)camera.lookAt(camera.position.x+9,camera.position.y+.145-.365*dolly,camera.position.z)
 }
}
function endingBeat(){
 return s.phase!=='done'?null:thinking()?'thought':finished>=lastBeat?'result':s.stage===3?'date':sceneClock()<1.45?'turn':'dialogue'
}

const coats=[];
function damage(){
 const w=hitFlash(s),mix=(s.assist?.59:.96)*w;
 for(const {material,color,emission} of coats){
  material.color.copy(color);material.color.g*=1-mix;material.color.b*=1-mix;
  material.emissive.copy(emission);material.emissive.r+=1.34*mix
 }
}
function draw(dt){
 const intro=s.phase==='ready',done=s.phase==='done',portrait=camera.aspect<.92;
 const shift=s.lane*WIDTH-s.x;
 const presentation=intro||done;
 cutscene();
 const entering=done&&s.stage===2&&finished>2.1&&finished<3.76;
 const ft=sceneClock();
 const walkingOff=done&&!thinking()&&((s.stage===3?ft>.22&&ft<2.88:ft<.84)||entering);
 const action=s.recoil?{...s,jump:1,vy:s.recoil.part==='drop'?4:7.1-14.2*Math.min(1,(s.recoil.time-.36)/.855)}:
  walkingOff?{...s,metres:s.metres+(entering?5.94*smooth((finished-2.1)/1.66):s.stage===3?(7.35+s.x)*smooth((ft-.22)/2.66):ft*2.84)}:s;
 applyMotion(action,intro,done&&!walkingOff,done?0:shift);
 const arc=s.stage===1?bend(s.distance):0,tangent=s.stage===1?slope(s.distance):0;
 let x=s.x+arc,y=s.jump,z=-s.distance;
 let turn=Math.PI-shift*.18-Math.atan(tangent);
 if(presentation)turn=done?-.32+.04*Math.sin(t*7):-.39+.1*Math.sin(t*1.6);
 actor.position.set(x,y+(presentation?.022+.019*Math.sin(t*3):0),z);
 const spring=s.recoil?.part==='launch'?Math.sin(Math.PI*(s.recoil.time-.36)/.855):0;
 actor.rotation.set(s.recoil?-.43*spring:0,turn,presentation?.035*Math.sin(t*2):spring*.17);
 if(!presentation&&stomp>0&&s.jump===0)settleFeet();
 camera.fov=presentation?44:portrait?66:53+(s.boost>0?3:0);
 camera.updateProjectionMatrix();
 if(done){if(s.stage===3)angle=dateDolly(camera,actor,s,t,ft);else panToSide(portrait,ft)}
 else if(presentation){
  const push=portrait?-.23:-Math.min(1.7,camera.aspect*.61);
  camera.position.set(x+push,portrait?1.7:1.16,z+(portrait?5.2:3.38));
  camera.lookAt(x+push,portrait?1.79:1.03,z);
 }else{
  const camY=s.recoil?Math.max(0,s.jump)*.52:s.jump;
  const shake=s.assist?0:s.stun*.132*Math.sin(t*63),wide=s.stage===3?pullback(s.distance):0;
  camera.position.set(s.x*.76+shake+arc-tangent*(portrait?4.88:4.22),3.17+camY*.37+shake*.34+1.07*wide,z+(portrait?5.55:4.77)+1.48*wide);
  camera.lookAt(s.x*.48+arc+tangent*3.07,1.1+camY*.22+.43*wide,z-3.47-1.4*wide);
 }
 if(!done)angle=0;
 if(s.stage===1)band?.update(s,dt,ft);
 if(s.stage===3)dinner?.update(s,dt,ft);
 world.render(s,camera,t,dt,ft,actor.position);
 drawSnarl(s,camera,ears,pin,el('snarl'),assist);
 el('boost').style.opacity=s.phase==='play'?Math.min(1,s.boost*3):0;
 const close=s.phase==='play'&&!s.recoil&&s.jump===0;
 const rats=close&&s.course.find(a=>a.kind==='rats'&&!a.spent&&a.at>s.distance&&a.at-s.distance<Math.max(3.15,Math.min(6.1,s.speed*1.17)));
 if(rats){
  el('toast').textContent=rats.at-s.distance<=Math.max(1.39,s.speed*.437)?'JUMP!':'RATS AHEAD';notice=.112
 }else if(close&&s.course.some(a=>a.kind==='takeout'&&!a.spent&&a.at>s.distance&&a.at-s.distance<3.91)){
  el('toast').textContent=s.gut>80?'TOO FULL!  SKIP THE BOX':'TAKEOUT  +20   /   TURBO';notice=.1
 }
 const near=s.phase==='play'&&!s.recoil&&s.jump===0?s.course.find(c=>!c.spent&&c.kind==='pit'&&c.at-s.distance>0&&c.at-s.distance<Math.max(3.3,s.speed*.83)):null;
 if(near){el('toast').textContent=near.at-s.distance<=Math.max(1.59,s.speed*.43)?'JUMP!':'GHOST PIT';notice=.115}
 const target=s.stage===3?threat(s):null;
 if(target&&target.impact==null){
  el('toast').textContent=Math.abs(s.x-target.lane*WIDTH)<1.09?'TAIL!   CHANGE LANES':'HOLD YOUR LANE';
  notice=.08
 }else if(s.stage===2&&s.distance>1.4&&s.distance<5.95){
  el('toast').textContent='HEARSE SMOKE   /   AVOID LEFT';notice=.15
 }else if(s.stage===3&&s.distance>10.55&&s.distance<15.6){
  el('toast').textContent='HEARSE SMOKE   /   KEEP RIGHT';notice=.15
 }
 if(s.invert>0&&s.phase==='play'){el('toast').textContent=rats?'REVERSED   /   JUMP RATS!':'STEERING REVERSED';notice=.11}
 damage();
 const smoke=s.invert>0&&s.phase==='play'?Math.sin(Math.PI*s.invert/1.015):0;
 el('screen').style.filter=smoke>0?'hue-rotate('+44*smoke*(1-hitFlash(s))+'deg) saturate(1.37)':'';
 el('toast').hidden=notice<=0||s.phase!=='play'||s.seconds-s.lastRat<1.52;
 el('gut').style.transform='scaleX('+s.gut/100+')';el('gut').style.background=s.gut>80?'#ff5b4e':s.gut>=50?'#ffca50':'#baf24a';
 el('full').textContent=s.gut+'%';el('belly').classList.toggle('alarm',s.gut>80);
 el('progress').style.transform='scaleX('+(s.distance/s.end)+')';
 el('count').textContent=s.pickups+' / '+s.total;
 el('timer').textContent=clock(s.seconds)+'   '+Math.round(s.speed*3.6)+' KM/H';
 renderer.render(scene,camera)
}

function frame(now){
 const dt=last?Math.max(0,Math.min(.1,(now-last)/1000)):0;last=now;
 if(showing()){nowPlaying();requestAnimationFrame(frame);return}
 sim(dt);draw(s.phase==='paused'?0:dt);requestAnimationFrame(frame)
}
function snapshot(){
 const {phase,distance,speed,pickups,boost,lane,x,jump,hits,seconds}=s;
 const graves=s.course.filter(a=>a.kind==='coffin'&&a.at-distance<12&&a.at-distance>-2).map(a=>({at:a.at,lane:a.lane,distance:a.at-distance,spent:a.spent,...graveState(s,a)}));
 const swarm=Math.max(0,1-(s.seconds-s.lastRat)/1.37),quip=s.seconds-s.lastRat<1.52?s.ratLine:null;
 const tail=threat(s);
 return {curve:s.stage===1?bend(distance):0,heroX:actor?.position.x,perfect,music:tracks.snapshot(),sfx:{...score.played},sound,bus:bus?.gain.value??null,voice:audio?.state??null,snarl:el('snarl').style.display==='block',end:s.end,total:s.total,hitFlash:hitFlash(s),cheese:s.stage===2&&distance>98&&finished<.93,tailHits:s.tailHits,tailClears:s.tailClears,smokeHits:s.smokeHits,assist:s.assist,invert:s.invert,target:tail?{lane:tail.lane,at:tail.at,age:s.seconds-tail.alert,impact:tail.impact??null}:null,thought:thinking(),date:s.stage===3&&s.phase==='done',stage:s.stage,gut:s.gut,startGut:s.startGut,extra:s.extra,belches:s.belches,swarm,quip,ratHits:s.ratHits,ratClears:s.ratClears,sleeping:s.stage===2&&finished>=5.4,graves,boostFlash:Math.max(0,1-(seconds-s.lastMeal)/.23),phase,distance,speed,pickups,boost,lane,x,jump,hits,seconds,loaded,clip:animState,frame:renderer?.info.render.frame,falls:s.falls,clears:s.clears,recoil:s.recoil?.part||null,turn:angle,ending:endingBeat(),speaker:lines[cue]?.who||null,line:lines[cue]?.text||null,band:s.stage===1?band?.count:0,endingTime:finished}
}
if(qa)window.graveHogDebug={state:snapshot,command,begin,advance:(ms=16.6666666667)=>{
 if(!manual||!loaded||!Number.isFinite(ms)||ms<0||ms>60000)return snapshot();
 const dt=ms/1000;sim(dt);draw(dt);return snapshot()
}};
let castStarted=false;
function openCast(){
 if(castStarted)return;
 castStarted=true;
 bandstand(sets.get(1).scene).then(c=>{band=c}).catch(e=>console.warn('Band cutaway models unavailable',e));
 meet().then(c=>{dinner=c;if(s.stage===3)scene.add(c.root)}).catch(e=>console.warn('Date cutaway model unavailable',e))
}
async function load(){
 renderer=new THREE.WebGLRenderer({canvas:el('screen'),antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:manual});
 resize();addEventListener('resize',resize);
 const glb=await new GLTFLoader().loadAsync('./GraveHog.glb');
 actor=glb.scene;clip=glb.animations.find(clip=>clip.name==='PanicRun');
 if(!clip)throw Error('PanicRun clip missing');
 actor.traverse(n=>{if(n.isSkinnedMesh){n.frustumCulled=false;n.material.roughness=.9;if(!coats.some(m=>m.material===n.material))coats.push({material:n.material,color:n.material.color.clone(),emission:n.material.emissive.clone()})}});
 prepareMotion(glb);prepareSoles(actor);scene.add(actor);
 world=build(scene,s);sets.set(1,{scene,world});loaded=true;
 if(qa){band=await bandstand(scene);dinner=await meet();castStarted=true}
 el('start').textContent='Start run';el('start').disabled=false;el('note').textContent='';
 if(demo||qa&&args.has('stage')){const stage=+[1,2,3].find(n=>String(n)===args.get('stage'))||1;begin(stage,stage===2?45:0)}
 draw(0);if(!manual)requestAnimationFrame(frame);
}
load().catch(err=>{console.error(err);el('start').textContent='Not loaded';el('note').textContent='Grave Hog needs WebGL 2. Try a current browser with graphics acceleration enabled.'});

