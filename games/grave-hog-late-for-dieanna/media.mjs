// Optional, local films. No video src or byte request until explicit choice.
const $=id=>document.getElementById(id);
const overlay=$('cinema'),movie=$('movie');
let origin=null;
export const showing=()=>!overlay.hidden;
function dismiss(){
 if(!showing())return;
 movie.pause();movie.removeAttribute('src');movie.load();overlay.hidden=true;
 origin?.focus({preventScroll:true})
}
function watch(id,title){
 origin=$(id);overlay.hidden=false;$('movieTitle').textContent=title;
 movie.src='./'+id+'.mp4';movie.muted=$('sound').textContent==='SOUND OFF';
 movie.play().catch(()=>{});$('closeMovie').focus({preventScroll:true})
}
$('prologue').onclick=()=>watch('prologue','Graveyard Speed Dating');
$('credits').onclick=()=>watch('credits','Date Night at The Cracked Coffin');
$('closeMovie').onclick=dismiss;movie.addEventListener('ended',dismiss);
addEventListener('keydown',event=>{
 if(!showing())return;
 if(event.key==='Escape'){event.preventDefault();dismiss()}
 event.stopImmediatePropagation()
},true);
