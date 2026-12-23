// Death Drive P1: original tour bus art and render-only polish.
// Gameplay physics, road dimensions, car count, controls and leaderboard remain intact.
(function(){
  'use strict';
  var poses=[{"x":42,"y":7,"w":426,"h":314,"lights":[0.6174,0.9249,0.6815],"pivot":0.7711,"name":"PLAYER_R3"},{"x":575,"y":8,"w":377,"h":310,"lights":[0.5358,0.9072,0.6774],"pivot":0.7215,"name":"PLAYER_R2"},{"x":1129,"y":10,"w":301,"h":309,"lights":[0.3389,0.8638,0.6764],"pivot":0.6013,"name":"PLAYER_R"},{"x":135,"y":347,"w":246,"h":310,"lights":[0.1667,0.8293,0.6677],"pivot":0.498,"name":"PLAYER_CENTER"},{"x":620,"y":346,"w":297,"h":311,"lights":[0.1279,0.6667,0.6688],"pivot":0.3973,"name":"PLAYER_L"},{"x":1099,"y":344,"w":360,"h":313,"lights":[0.0972,0.5111,0.6709],"pivot":0.3042,"name":"PLAYER_L2"},{"x":71,"y":686,"w":398,"h":324,"lights":[0.0829,0.4322,0.6852],"pivot":0.2575,"name":"PLAYER_L3"},{"x":622,"y":683,"w":290,"h":329,"lights":[0.1655,0.831,0.535],"pivot":0.4983,"name":"PLAYER_UP"},{"x":1150,"y":691,"w":260,"h":317,"lights":[0.1615,0.8385,0.7098],"pivot":0.5,"name":"PLAYER_DOWN"}], sheet=null, chainSheet=null, lastYaw=0, motion=0, hill=0;
  var savedReady=window.DD_ON_READY;
  window.DD_EXTRA_IMAGES=(window.DD_EXTRA_IMAGES||[]).concat(['veh/hero-tourbus.webp','veh/hero-chains.webp']);
  window.DD_ON_READY=function(imgs){ if(savedReady)savedReady(imgs); var im=imgs['veh/hero-tourbus.webp']; if(im&&im.naturalWidth){sheet=im;chainSheet=imgs['veh/hero-chains.webp'];poses.forEach(function(p){p.sheet=im})} };

  // Muted worn asphalt and purple-black ground. Keep the old start/finish markers.
  COLORS.SKY='#0b0917'; COLORS.FOG='#202338';
  COLORS.LIGHT.road='#292931'; COLORS.DARK.road='#25252d';
  COLORS.LIGHT.grass='#211e2c'; COLORS.DARK.grass='#201d2a';
  COLORS.LIGHT.rumble='#866b37'; COLORS.DARK.rumble='#5e4b2c';
  COLORS.LIGHT.lane='#77747a';
  COLORS.START.grass=COLORS.LIGHT.grass; COLORS.FINISH.grass=COLORS.DARK.grass;
  COLORS.START.rumble=COLORS.LIGHT.rumble; COLORS.FINISH.rumble=COLORS.DARK.rumble;

  // Break the repeating street-lamp wall without moving traffic or road boundaries.
  var sceneryReset=window.resetSprites;
  window.resetSprites=function(){
    if(!sceneryReset)return;
    sceneryReset();
    for(var i=10;i<Math.min(200,segments.length);i++){
      if(Math.floor((i-10)/6)%3!==0)segments[i].sprites=segments[i].sprites.filter(function(p){return p.source!==SPRITES.GY_LAMP});
    }
  };

  // The original engine stretched ALL three layers to full screen height.
  // Keep the sky filled at every grade; scale distant buildings around the horizon.
  Render.background=function(ctx,img,w,h,layer,rotation,offset){
    var sky=layer===BACKGROUND.SKY, distant=layer===BACKGROUND.HILLS;
    var hh=sky?h*1.12:distant?h*.54:h*.66;
    var yy=sky?-h*.06:distant?h*.27:h*.18;
    yy+=Util.limit((offset||0)*(sky?.18:.38),-h*(sky?.035:.09),h*(sky?.035:.09));
    var aspect=1058/(1487/3),tw=hh*aspect;
    if(sky){
      // Single oversized panorama, bounded pan: no repeated moons or sky-tile seams.
      tw=Math.max(tw,w*1.20);hh=tw/aspect;
      yy=-(hh-h)*.5+Util.limit((offset||0)*.18,-h*.035,h*.035);
      var pan=(.5+.5*Math.sin((rotation||0)*Math.PI*2))*(tw-w);
      ctx.drawImage(img,layer.x,layer.y,layer.w,layer.h,-pan,yy,tw,hh);return;
    }
    var xx=-((rotation||0)*tw)%tw;if(xx>0)xx-=tw;
    for(;xx<w;xx+=tw-1)ctx.drawImage(img,layer.x,layer.y,layer.w,layer.h,Math.floor(xx),Math.floor(yy),Math.ceil(tw)+1,Math.ceil(hh)+1);
  };

  // Road markings are stable in world space, not random flickering screen noise.
  var baseSegment=Render.segment;
  function randomAt(seed){var n=Math.imul(seed+29,0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296;}
  Render.segment=function(ctx,w,lanes,x1,y1,a,x2,y2,b,fog,color,index){
    baseSegment(ctx,w,lanes,x1,y1+0.35,a,x2,y2-0.35,b,fog,color);
    if(color===COLORS.START||color===COLORS.FINISH){
      var cells=12;
      for(var i=0;i<cells;i++){
        var u=-1+2*i/cells,v=-1+2*(i+1)/cells;Render.polygon(ctx,x1+a*u,y1,x1+a*v,y1,x2+b*v,y2,x2+b*u,y2,((i+(index||0))%2)?'#292931':'#d6d3c7');
      }return;
    }
    if(index===undefined||y1-y2<2.8||b<4)return;
    ctx.save();
    var thick=Math.max(.45,Math.min(2.3,a*.004)); var r=randomAt(index*17);
    // Short discontinuous crack, constrained to the asphalt and projected to distance.
    if(r<0.31){
      var off=(randomAt(index*17+1)*1.64-.82), bend=(randomAt(index*17+2)-.5)*.14;
      ctx.globalAlpha=.55*fog;ctx.strokeStyle='#0f1018';ctx.lineWidth=thick;ctx.beginPath();
      ctx.moveTo(x2+b*off,y2+.4);
      ctx.lineTo((x1+x2)/2+(a+b)/2*(off+bend),(y1+y2)/2);
      ctx.lineTo(x1+a*(off+bend*.45),y1-.3);ctx.stroke();
      ctx.globalAlpha=.17*fog;ctx.strokeStyle='#77747d';ctx.lineWidth=thick*.55;ctx.beginPath();
      ctx.moveTo(x2+b*off+thick,y2+.4);ctx.lineTo((x1+x2)/2+(a+b)/2*(off+bend)+thick,(y1+y2)/2);ctx.stroke();
    }
    // Weathered shoulder patches, stable as the road streams towards the camera.
    if(r>.19&&r<.87){
      var side=randomAt(index*17+4)<.5?-1:1, o=1.18+randomAt(index*17+5)*1.2, sz=.10+randomAt(index*17+6)*.28;
      ctx.globalAlpha=.58*fog;Render.polygon(ctx,x1+side*a*o,y1,x1+side*a*(o+sz),y1,x2+side*b*(o+sz*.7),y2,x2+side*b*(o+sz*.35),y2,'#302b3b');
    }
    // Project tiny irregular grass tufts and dirt flecks into nearby shoulder geometry.
    if(y1-y2>4.5){
      for(var side=-1;side<=1;side+=2){
        for(var k=0;k<2;k++){
          var seed=index*83+k*5+(side===1?31:0),t=.15+randomAt(seed)*.75;
          var ww=a+(b-a)*t, gx=x1+(x2-x1)*t+side*ww*(1.23+randomAt(seed+1)*1.7),gy=y1+(y2-y1)*t;
          if(gx<-20||gx>w+20)continue;
          var sz=Math.min(14,Math.max(1.5,ww*.030)), tone=randomAt(seed+2)>.45?'#565060':'#424a4c';
          ctx.globalAlpha=.42*fog;ctx.strokeStyle=tone;ctx.lineWidth=Math.max(.5,sz*.10);ctx.beginPath();
          ctx.moveTo(gx,gy);ctx.lineTo(gx-sz*.55,gy-sz*.42);ctx.moveTo(gx,gy);ctx.lineTo(gx-sz*.11,gy-sz*.62);ctx.moveTo(gx,gy);ctx.lineTo(gx+sz*.41,gy-sz*.39);ctx.stroke();
        }
      }
    }
    // Flecks on near asphalt only, sparse, no animated screen overlay.
    if(y1-y2>8&&r>.78){
      ctx.globalAlpha=.19*fog;ctx.fillStyle='#b2a89b';var f=randomAt(index*17+8)*1.64-.82;
      ctx.fillRect((x1+x2)/2+(a+b)/2*f,(y1+y2)/2,Math.max(1,a*.005),Math.max(.6,(y1-y2)*.08));
    }
    ctx.restore();
  };

  // The previous hero was width 129 x scale .667 while traffic used 200–213.
  // Traffic now uses one stable visual normalization; collision data is untouched.
  var spriteBase=Render.sprite;
  Render.sprite=function(ctx,w,h,res,rw,sheets,spr,sc,dx,dy,ox,oy,clip,tint){
    var n=spr.name||'', vehicle=/^(HEARSE|MUSCLE|SEDAN|HOTROD|SEMI|ICE|GHOST)(_|$)/.test(n), ghost=/^GHOST/.test(n);
    var visual=vehicle?(/^SEMI/.test(n)?0.88:ghost?0.70:0.79):1;
    if(vehicle&&!ghost&&(!clip||dy<=clip+1)){
      var sw=spr.w*sc*XS*SPRITES.SCALE*rw*(spr.scale||1)*visual;
      if(sw>5){ctx.save();ctx.globalAlpha=.42;ctx.fillStyle='#09080d';ctx.beginPath();ctx.ellipse(dx,dy-1,sw*.54,Math.max(1,sw*.075),0,0,Math.PI*2);ctx.fill();ctx.restore()}
    }
    return spriteBase(ctx,w,h,res,rw,sheets,spr,sc*visual,dx,dy,ox,oy,clip,tint);
  };

  // Smoothed steering pose, independent from the original gameplay steering.
  var stepUpdate=update;
  update=function(dt){
    stepUpdate(dt);
    var target=DD.state==='racing'?((keyLeft?-1:keyRight?1:0)*(0.48+0.52*Math.min(1,speed/maxSpeed))):0;
    // Gentle banking into bends even without a steering key.
    if(DD.state==='racing'&&trackLength){var c=findSegment(position+playerZ).curve;target=Util.limit(target-c*.06*(speed/maxSpeed),-1,1)}
    lastYaw+=(target-lastYaw)*(1-Math.exp(-dt*(target===0?9:7)));
    motion+=dt*(3.2+speed/maxSpeed*13);
    if(trackLength){var q=findSegment(position+playerZ);var rise=q.p2.world.y-q.p1.world.y;hill+=(Util.limit(rise/100,-1,1)-hill)*(1-Math.exp(-dt*6))}
  };
  var baseReset=DD.resetRace;
  DD.resetRace=function(){baseReset();lastYaw=0;motion=0;hill=0;};

  // Headlights and contact shadow are separate from the sprite.
  var lightBeam=null;
  function getBeam(){
    if(lightBeam)return lightBeam;
    var c=document.createElement('canvas');c.width=128;c.height=160;var x=c.getContext('2d');
    // layered translucent cones, faded at edges and distance
    for(var i=0;i<7;i++){var t=i/7;var g=x.createLinearGradient(0,160,0,0);g.addColorStop(0,'rgba(244,231,183,.023)');g.addColorStop(1,'rgba(244,231,183,0)');
      x.fillStyle=g;x.beginPath();x.moveTo(57-t*4,160);x.lineTo(71+t*4,160);x.lineTo(100+t*19,0);x.lineTo(28-t*19,0);x.closePath();x.fill();}
    return lightBeam=c;
  }
  FX.beforePlayer=function(ctx,x,y,sc,sp){
    var H=height,py=Math.min(y,H*.968),bh=H*.40,bw=H*.37;
    ctx.save();
    ctx.fillStyle='rgba(0,0,0,.62)';ctx.beginPath();ctx.ellipse(x,py-3,H*.13,H*.018,0,0,Math.PI*2);ctx.fill();
    ctx.globalCompositeOperation='lighter';
    var beam=getBeam();ctx.globalAlpha=.74;
    ctx.drawImage(beam,x-bw*.56+lastYaw*bw*.10,py-H*.26-bh,bw,bh);
    ctx.restore();
  };
  var basePlayer=Render.player;
  var flame=null;
  function getFlame(){
    if(flame)return flame;
    var c=document.createElement('canvas');c.width=48;c.height=48;var x=c.getContext('2d'),g=x.createRadialGradient(24,24,0,24,24,24);
    g.addColorStop(0,'rgba(130,241,255,.9)');g.addColorStop(.35,'rgba(20,170,255,.36)');g.addColorStop(1,'rgba(20,170,255,0)');x.fillStyle=g;x.fillRect(0,0,48,48);return flame=c;
  }
  function pickPose(yaw,slope){
    var idx=3+Math.round(Util.limit(yaw,-1,1)*3);
    // Keep genuine hill views for near-centre steering; other poses use a subtle vertical pitch.
    if(idx===3&&Math.abs(slope)>.46)idx=slope>0?7:8;
    return poses[idx];
  }
  Render.player=function(ctx,w,h,res,rw,sheets,sp,sc,x,y,steer,slope){
    if(!sheet)return basePlayer.apply(Render,arguments);
    var p=pickPose(lastYaw,hill);
    var topSize=h*.318; // tour bus visibly taller than roadsters, still clear of the HUD and road
    var scale=topSize/p.h*(1-.045*Math.max(0,(sp-.65)/.35));
    var dw=p.w*scale,dh=p.h*scale;
    var yBase=Math.min(y,h*.963)-Math.sin(motion)*h*.0018*sp;
    var xBase=x+lastYaw*h*.018;
    var dx=xBase-dw*p.pivot,dy=yBase-dh;
    // A readable wheel contact and shadow below the RV; the RV never clips off the screen.
    ctx.save();ctx.globalAlpha=.48;ctx.fillStyle='#07070a';ctx.beginPath();
    ctx.ellipse(xBase,yBase-1,Math.max(3,dh*.34),Math.max(1,dh*.055),0,0,Math.PI*2);ctx.fill();ctx.restore();
    var pitch=Math.abs(hill)*.018, roll=lastYaw*.018;
    ctx.save();ctx.translate(xBase,yBase);ctx.rotate(roll);ctx.scale(1,1-pitch);
    if(DD.damage>=3){ctx.filter='brightness(.86) saturate(.78)';}
    ctx.drawImage(sheet,p.x,p.y,p.w,p.h,-dw*p.pivot,-dh,dw,dh);
    if(chainSheet&&chainSheet.naturalWidth){
      var sway=dh*.007*Math.sin(motion*1.2)*Math.max(.2,sp)+dh*.005*lastYaw;
      ctx.drawImage(chainSheet,p.x,p.y,p.w,p.h,-dw*p.pivot+sway,-dh,dw,dh);
    }
    if(DD.damage>=3)ctx.filter='none';
    // Lantern flare varies independently of the body and follows its roof corners.
    var gl=getFlame(), lampY=-dh*.91, f=dh*.14*(.92+.12*Math.sin(motion*1.9));
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.28+.13*Math.sin(motion*2.8);
    [p.lights[0],p.lights[1]].forEach(function(q){ctx.drawImage(gl,-dw*p.pivot+dw*q-f/2,lampY-f*.6,f,f)});
    ctx.restore();
    DD.playerSprite=p;
    return {x:dx,y:dy,w:dw,h:dh,drawH:dh};
  };
  // New art doesn't affect track geometry, collision or score submissions.
})();
