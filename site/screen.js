const $=selector=>document.querySelector(selector);
const video=$('#movie'), still=$('.curtain'), chapters=$('#chapters'), index=$('#index'), cc=$('#captions'), error=$('.err');
const cues=[...document.querySelectorAll('#index button')];
const sections=[...document.querySelectorAll('nav a')];
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
function moveToMovie(){
 const rect=video.getBoundingClientRect();
 if(rect.top < -2 || rect.bottom > innerHeight+2) video.scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});
}
function toggleList(open){
 chapters.setAttribute('aria-expanded',String(open));
 index.hidden=!open;
}
function updateCaptions(){cc.setAttribute('aria-pressed', String(video.textTracks[0]?.mode==='showing'))}
function showPlayer(){
 still.hidden=true;
 video.controls=true;
 video.removeAttribute('tabindex');
}
function playerError(){showPlayer();error.hidden=false}
async function playAt(t){
 showPlayer();
 error.hidden=true;
 if(t!==undefined) video.currentTime=t;
 try{await video.play();}catch(e){if(e.name!=='AbortError'&&e.name!=='NotAllowedError') playerError()}
}
video.controls=false;
video.tabIndex=-1;
still.hidden=false;
video.addEventListener('error',playerError);
if(video.error)playerError();
video.addEventListener('play',()=>{showPlayer();error.hidden=true});
video.addEventListener('ended',()=>{
 video.controls=false;video.tabIndex=-1;
 still.hidden=false;
 $('#play').lastChild.nodeValue='Play again';
});
still.addEventListener('click',()=>{playAt(0);video.focus({preventScroll:true});moveToMovie()});
video.textTracks.addEventListener('change',updateCaptions);
updateCaptions();
cc.onclick=()=>{
 const t=video.textTracks[0]; if(!t)return;
 t.mode=t.mode==='showing'?'disabled':'showing';
 updateCaptions();
};
chapters.onclick=()=>{
 toggleList(index.hidden);
 if(!index.hidden&&index.getBoundingClientRect().top>innerHeight-90) chapters.scrollIntoView({block:'start'});
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!index.hidden){toggleList(false);chapters.focus()}
});
let active;
video.addEventListener('timeupdate',()=>{
 const next=cues.filter(btn=>Number(btn.dataset.time)<=video.currentTime).pop();
 if(active===next)return;
 active?.removeAttribute('aria-current');next?.setAttribute('aria-current','true');active=next;
});
for(const button of cues)button.onclick=()=>{
 toggleList(false);playAt(Number(button.dataset.time));video.focus({preventScroll:true});moveToMovie()
};
function mark(place){for(const a of sections) a.hash===place?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current')}
for(const link of document.querySelectorAll('a[href="#family"],a.expand'))link.addEventListener('click',()=>video.pause());
window.addEventListener('scroll',()=>mark($('#family').getBoundingClientRect().top<innerHeight*.37?'#family':'#film'),{passive:true});
