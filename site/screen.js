const $=selector=>document.querySelector(selector);
const video=$('#movie'), still=$('.curtain'), chapters=$('#chapters'), index=$('#index'), cc=$('#captions'), error=$('.err');
const playFull=$('#play-full'), expandFilm=$('#go-full'), exitFit=$('#exit-fit');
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
 expandFilm.hidden=false;
 video.controls=true;
 video.removeAttribute('tabindex');
}
function playerError(){
 endFit();
 showPlayer();
 expandFilm.hidden=true;
 error.hidden=false;
}
async function playAt(t){
 showPlayer();
 error.hidden=true;
 if(t!==undefined) video.currentTime=t;
 try{await video.play();}catch(e){if(e.name!=='AbortError'&&e.name!=='NotAllowedError') playerError()}
}
// Keep native media controls, AirPlay and captions on the same video element.
const root=document.documentElement;
const nativePlayer=video.webkitEnterFullscreen || video.webkitEnterFullScreen;
const webkitPhone=/iPhone|iPod/.test(navigator.userAgent);
let pendingNative=false;
function endFit(){
 pendingNative=false;
 video.playsInline=true;
 if(!root.classList.contains('film-fit'))return;
 root.classList.remove('film-fit');
 exitFit.hidden=true;
 expandFilm.focus({preventScroll:true});
}
function fitWindow(){
 if(document.fullscreenElement || document.webkitFullscreenElement || video.webkitDisplayingFullscreen || video.error || !still.hidden)return;
 root.classList.add('film-fit');
 exitFit.hidden=false;
 exitFit.focus({preventScroll:true});
}
function confirmNative(){
 if(!pendingNative)return;
 window.setTimeout(()=>{
  if(!pendingNative)return;
  pendingNative=false;
  fitWindow();
 },1100);
}
function enterMovie(start){
 const standard=video.requestFullscreen && document.fullscreenEnabled!==false;
 const useWebKit=nativePlayer && (webkitPhone || !standard);
 // A cold iPhone may need the native player before metadata is available.
 if(useWebKit && start && !video.readyState)video.playsInline=false;
 if(start)playAt(0);
 // Do not await play(). Both calls need the activation from the same tap.
 try{
  if(useWebKit){
   pendingNative=true;
   nativePlayer.call(video);
   confirmNative();
  }else if(standard){
   Promise.resolve(video.requestFullscreen()).catch(fitWindow);
  }else if(video.webkitRequestFullscreen){
   Promise.resolve(video.webkitRequestFullscreen()).catch(fitWindow);
  }else fitWindow();
 }catch(e){
  if(!video.playsInline && !video.readyState){
   video.addEventListener('playing',confirmNative,{once:true});
  }else fitWindow();
 }
}
playFull.addEventListener('click',e=>{e.stopPropagation();enterMovie(true)});
expandFilm.addEventListener('click',()=>enterMovie(false));
exitFit.addEventListener('click',endFit);
video.addEventListener('webkitbeginfullscreen',()=>{
 pendingNative=false;
 root.classList.remove('film-fit');
 exitFit.hidden=true;
});
video.addEventListener('webkitendfullscreen',endFit);
video.addEventListener('fullscreenerror',fitWindow);
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement) endFit()});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!exitFit.hidden)endFit()});
video.controls=false;
video.tabIndex=-1;
still.hidden=false;
video.addEventListener('error',playerError);
if(video.error)playerError();
video.addEventListener('play',()=>{showPlayer();error.hidden=true});
video.addEventListener('ended',()=>{
 if(document.fullscreenElement===video) document.exitFullscreen().catch(()=>{});
 else if(document.webkitFullscreenElement===video) document.webkitExitFullscreen?.();
 else if(video.webkitDisplayingFullscreen) video.webkitExitFullscreen?.();
 endFit();
 expandFilm.hidden=true;
 video.controls=false;video.tabIndex=-1;
 still.hidden=false;
 playFull.querySelector('span').textContent='Replay full screen';
 $('#play').lastChild.nodeValue='Replay here';
 $('#play').setAttribute('aria-label','Replay here');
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
