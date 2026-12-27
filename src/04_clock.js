// ================= SoundCloud clock =================
// Two players take turns, so the music never waits: the next song loads on the other one while this one is still playing.
// The other one is made when it is first needed. `w` is always the player you hear.
let deck={el:$('sc')};deck.w=SC.Widget(deck.el);let spare=null,w=deck.w;
let playing=false,basePos=0,baseNow=0,ready=false;
const now=()=>performance.now();
// stalled: the player may say it is playing before any sound moves (a new song loading, a blocked start, a lost connection).
// The clock waits until the reported position really advances, so the game never runs ahead of the sound or jerks back.
let stalled=true,lastRep=-1,lastMove=0,stuckFrom=0,tries=0;
const pos=()=>playing&&!stalled?basePos+(now()-baseNow)/1000:basePos;
const stall=()=>{stalled=true;lastRep=-1;stuckFrom=now()};
function moving(rep){const adv=rep-lastRep,first=lastRep<0;lastRep=rep;if(first){lastMove=now();return !stalled}
  if(Math.abs(adv)>.004){lastMove=now();if(stalled&&playing&&adv>0){stalled=starting=false;tries=0;basePos=rep;baseNow=now();graceT=Math.max(graceT,gt()+1);$('nextbtn').style.display='none'}}
  else if(playing&&!stalled&&now()-lastMove>1100){basePos=rep;stalled=true;stuckFrom=now()}
  return !stalled}
// after a seek, answers about the old position can still arrive: ignore them
let staleUntil=0;const toStart=()=>{basePos=0;baseNow=now();staleUntil=now()+2000};
// unhit notes before graceT (song time) are skipped, not missed
let graceT=-1;const calibrating=()=>$('panel').classList.contains('on');
function sync(ms){if(limp){if(limpAt>=0&&ms>limpAt+4){limp=0;basePos=ms/1000;baseNow=now();lastRep=basePos;lastMove=now();stalled=false}limpAt=ms;return}if(now()<staleUntil&&ms>3000)return;const rep=ms/1000;if(playing&&!moving(rep))return;const err=rep-pos();if(!playing||Math.abs(err)>0.25){basePos=rep;baseNow=now()}else basePos+=err*0.15}
// only the player you hear moves the clock, and not while the next song is about to take over
const mine=d=>d===deck&&!(coming&&coming.at);
let starting=false; // the player pressed Play and nothing has sounded yet: the tap may have come before SoundCloud was ready
let limp=0,limpAt=-1,tookAt=-1e9; // limp = the game runs on without sound since then
// A phone only allows sound within a second of a touch, and SoundCloud first has to fetch a song: about 0.7 s, more on a slow line. So the first song is
// fetched before the tap: play and pause in one breath makes no sound and leaves it ready. `priming` = the answers to that are not the player's doing
let priming=false;const prime=()=>{priming=true;w.play();w.pause();setTimeout(()=>priming=false,1500)};
// a dip of the song (pause and play in one breath, see `dip()` in lab/blocks.js): the answers to that are not the player's doing either
const dipping={on:false,at:-1e9,w:null};
function wire(d){const E=SC.Widget.Events,on=(e,f)=>d.w.bind(e,x=>{if(mine(d))f(x)});
  on(E.PLAY,()=>{if(priming)return;userPaused=false;if(!playing){baseNow=now();playing=true;lastRep=-1;if(stalled)stuckFrom=now();graceT=Math.max(graceT,gt()+1)}d.w.getPosition(ms=>{if(mine(d))sync(ms)});$('play').textContent='❚❚';setTimeout(()=>$('hint').style.opacity=0,9000)});
  // a phone may stop a new song it did not want to start by itself: the game goes on, and the next touch brings the sound back
  on(E.PAUSE,()=>{if(priming){priming=false;return}if(playing&&!userPaused&&now()-dipping.at<900)return;if(playing&&!userPaused&&!document.hidden&&(limp||now()-tookAt<8000)){if(!limp){limp=now();limpAt=-1;d.w.play()}return}basePos=pos();playing=false;$('play').textContent='▶ Play'});
  on(E.FINISH,()=>{if(over||(setPlayed>1&&(stalled||pos()<10)))return;if(SETMODE)goNext();else{playing=false;$('play').textContent='▶ Play';endSet(true)}}); // SoundCloud can say "finished" twice, which skipped a song
  on(E.SEEK,e=>{basePos=e.currentPosition/1000;baseNow=now()});
  on(E.PLAY_PROGRESS,e=>sync(e.currentPosition))}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)hush()});
let setIdx=0,setPlayed=1,lead=0,userPaused=false;
const ORDER=(()=>{const v=shown(),all=SONGS.filter(s=>s===SONG||v.includes(s)),at=all.indexOf(SONG),o=all.slice(at).concat(all.slice(0,at));if(SHUF){const r=o.slice(1);for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return [o[0]].concat(r)}return o})();
// ---- one song into the next, without a stop
// `coming` = the next song, loading or about to start. The old song's clock, and with it the whole game, runs on until the new sound really moves.
// A phone only lets sound start from a touch. The player touches the board all the time, so every touch asks again (`nudge`).
let coming=null,ownFirst=false,touchAt=-1e9,chLog='';
const OPT={single_active:false,visual:false,show_artwork:false,hide_related:true,show_comments:false,show_user:true}; // single_active: without it SoundCloud pauses the old song the moment the new one is asked for, half a second before it sounds
// the list never ends: when every song has had its turn it goes round again
function upNext(){while(ORDER[setIdx+1]&&hiddenIds().includes(ORDER[setIdx+1].id)&&shown().length<SONGS.length)ORDER.splice(setIdx+1,1);
  if(!ORDER[setIdx+1]){let v=[...shown()];if(SHUF){for(let i=v.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[v[i],v[j]]=[v[j],v[i]]}}else{const k=SONGS.indexOf(ORDER[setIdx]);v=v.filter(s=>SONGS.indexOf(s)>k).concat(v.filter(s=>SONGS.indexOf(s)<=k))}if(v.length>1&&v[0]===ORDER[setIdx])v.push(v.shift());ORDER.push(...v)}
  return ORDER[setIdx+1]}
// the waiting player stays on the page at its own size, unseen: phones may put a hidden one to sleep
const tuck=(el,on)=>{el.style.cssText=on?'position:absolute;left:10px;bottom:8px;width:300px;height:80px;flex:none;opacity:.01;pointer-events:none;z-index:-1':''};
// each way in: d = the player, ready = the song is loaded there, last = where it said it was
function prep(){if(coming||!SETMODE||over)return;const c=coming={s:upNext(),at:0,since:0,ways:[],own:null,late:false,held:false,taps:0};const y={d:null,ready:false,last:-1};
  const ok=()=>{if(coming!==c)return;y.ready=true;if(c.at){c.since=now();y.d.w.play()}};
  if(!spare){const el=document.createElement('iframe');el.id='sc2';el.allow='autoplay';el.scrolling='no';el.src=playerUrl(c.s);tuck(el,true);deck.el.after(el);spare=y.d={el};spare.w=SC.Widget(el);spare.w.bind(SC.Widget.Events.READY,ok);wire(spare)}
  else{y.d=spare;spare.w.load(c.s.url,{...OPT,auto_play:false,callback:ok})}c.ways.push(y)}
// ask for the next song: at the end of this one, or when the player skips
function goNext(){if(!SETMODE||over||(coming&&coming.at))return;prep();const c=coming;c.at=c.since=now();c.taps=0;c.late=c.held=false;limp=0;userPaused=false;$('nextbtn').style.display='none';$('play').textContent='❚❚';for(const y of c.ways){y.last=-1;if(y.ready)y.d.w.play()}
  if(!playing||stalled){basePos=pos();baseNow=now();playing=true;stalled=false}if(ownFirst&&!c.own)ownDeck(c)}
// the other way in: load it on the player that has already played. The first one stays ready for the next touch, and whichever sounds first is taken
function ownDeck(c){const d=deck,y={d,ready:false,last:-1};if(c.own)c.ways.splice(c.ways.indexOf(c.own),1);c.own=y;c.ways.push(y);d.w.load(c.s.url,{...OPT,auto_play:true,callback:()=>{y.ready=true;if(coming===c){if(!c.at)d.w.pause()}else if(d!==deck)d.w.pause()}})}
function nudge(){touchAt=now();if(over)return;const c=coming;
  if(c&&c.at){c.taps++;for(const y of c.ways)if(y.ready){y.d.w.play();break}if(c.late){c.late=false;c.since=now();if(!playing){baseNow=now();playing=true}}}
  else if(limp||(starting&&ready&&(!playing||stalled&&now()-stuckFrom>1500)))w.play();
  else if(c===null||!c.held){if(SETMODE&&playing&&!stalled&&!userPaused&&pos()>END-.9)goNext()}} // a touch just before the end: the best moment to ask
document.addEventListener('touchend',nudge,true);document.addEventListener('mouseup',nudge,true);document.addEventListener('keydown',nudge,true);
setInterval(()=>{if(!SETMODE||over)return;const c=coming;
  if(limp&&now()-Math.max(limp,touchAt)>6000){limp=0;basePos=pos();playing=false;$('play').textContent='▶ Play'}
  if(!c||!c.at){if(playing&&!stalled&&!limp&&pos()>END-30)prep();if(playing&&!stalled&&!limp&&pos()>=END)goNext();return}
  for(const y of c.ways)if(y.ready)y.d.w.getPosition(ms=>{if(coming!==c||!c.at||!c.ways.includes(y)||ms>20000)return;if(y.last>=0&&ms>y.last+4)takeOver(y,ms/1000);else y.last=ms});
  if(!c.own&&now()-c.since>(c.ways[0].ready?2800:12000))ownDeck(c);
  else if(!c.late&&now()-c.since>10000&&now()-touchAt>5000){c.late=true;basePos=pos();playing=false;$('nexttitle').textContent=c.s.title+' — '+c.s.artist;$('nextgo').textContent=c.taps>5?'Skip this one ▶':'Drop it ▶';$('nextbtn').style.display='grid'}},100);
function takeOver(y,rep){const c=coming,old=deck,camNow=D(gt())+lead;setSnap=snapshot();coming=null;setIdx++;setPlayed++;
  chLog=`${y===c.own?'same':'second'} player, ${((now()-c.at)/1000).toFixed(1)} s, ${c.taps} touches`;ownFirst=y===c.own&&c.taps<2;
  if(y.d!==old){spare=old;deck=y.d;w=deck.w;old.w.pause();tuck(old.el,true);tuck(deck.el,false)}else spare.w.pause();
  playing=true;stalled=false;tries=0;limp=0;tookAt=now();lead=-30;graceT=-1;lastRep=rep;lastMove=now();basePos=rep;baseNow=now();staleUntil=0;loadSong(c.s,camNow+30);$('nextbtn').style.display='none';$('play').textContent='❚❚';$('cuet').textContent=c.s.title+' · '+c.s.artist}
const resume=()=>{userPaused=false;if(coming&&coming.held)goNext();else w.play()};
// pause, also in the moment between two songs
function hush(){userPaused=true;starting=false;if(limp){limp=0;basePos=pos();playing=false}if(!coming||!coming.at){w.pause();return}basePos=pos();playing=false;w.pause();for(const y of coming.ways)y.d.w.pause();coming.at=0;coming.held=true;$('nextbtn').style.display='none';$('play').textContent='▶ Play'}
const loadUrl=s=>w.load(s.url,{...OPT,auto_play:true});
// no sound for a while: offer a button. First tap restarts the player, the second loads the song again, the third moves on
setInterval(()=>{if(over||!stalled||(OPEN&&!OPEN.wait)||(coming&&coming.at)||document.hidden||$('nextbtn').style.display==='grid'||!(playing||setPlayed>1)||userPaused)return;if(now()-stuckFrom<(playing?4000:3000))return;
  $('nexttitle').textContent=SONG.title+' — '+SONG.artist;$('nextgo').textContent=tries>1&&SETMODE?'Skip this one ▶':'Drop it ▶';$('nextbtn').style.display='grid'},250);
$('nextgo').onclick=()=>{$('nextbtn').style.display='none';stuckFrom=now();const c=coming;if(c&&c.at){if($('nextgo').textContent[0]==='S'){for(const y of c.ways)y.d.w.pause();setIdx++;coming=null;goNext()}else nudge();return}const n=tries++;if(n===0){if(playing)w.pause();w.play()}else if(n===1||!SETMODE){const p=basePos;playing=false;stall();loadUrl(SONG);if(p>3)setTimeout(()=>w.seekTo(p*1000),2500)}else goNext()};
wire(deck);deck.w.bind(SC.Widget.Events.READY,()=>{const first=!ready;ready=true;if(!first)return;if(starting)w.play();else if(!playing&&window.INTRO)prime()});
{const ask=()=>{const d=deck;d.w.getPosition(ms=>{if(mine(d))sync(ms)})};setInterval(()=>{if(ready&&playing&&!stalled)ask()},500);setInterval(()=>{if(ready&&playing&&stalled)ask()},120)}
let lat=0,off=0;try{lat=+(localStorage.getItem('rider-lat')||0);off=+(localStorage.getItem('htb9-off-'+SONG.id)||0)}catch(e){}
const setLat=(v,save=true)=>{v=Math.max(0,Math.min(500,v));lat=v;$('lat').value=v;$('latv').textContent=v+' ms';if(save)try{localStorage.setItem('rider-lat',v)}catch(e){}};setLat(lat,false);
const setOff=v=>{off=Math.max(-300,Math.min(300,v));$('lnv').textContent=(off>0?'+':'')+off+' ms';try{localStorage.setItem('htb9-off-'+SONG.id,off)}catch(e){}};setOff(off);
$('ln').onclick=()=>setOff(off-10);$('lp').onclick=()=>setOff(off+10);
// a new headphone delay replaces whatever auto-sync had learned to make up for it
const newLat=v=>{setLat(v);try{SONGS.forEach(s=>localStorage.removeItem('htb9-off-'+s.id))}catch(e){}setOff(0);SYNC.length=0};
$('lat').oninput=e=>newLat(+e.target.value);
$('play').onclick=()=>{if(playing)hush();else resume()};
$('restart').onclick=()=>{if(SETMODE){if(SHUF){location.search=shufQ();return}location.reload();return}restartSong()};
function restartSong(){if(coming&&(coming.at||coming.held)){if(coming.own)return;for(const y of coming.ways)y.d.w.pause();coming.at=0;coming.held=false}userPaused=false;reset();toStart();graceT=-1;w.seekTo(0);w.play()}
$('set').onclick=()=>$('panel').classList.toggle('on');
$('close').onclick=()=>{$('panel').classList.remove('on');try{localStorage.setItem('htb-delay-seen','1')}catch(e){}};
let taps=[];
$('tap').onpointerdown=e=>{e.preventDefault();if(!playing){$('tapinfo').textContent='Press Play first';return}let ph=((pos()-T0)%SPB+SPB)%SPB;if(ph>SPB-0.08)ph-=SPB;/* delays up to most of a beat */taps.push(ph);if(taps.length>24)taps.shift();
  if(taps.length>=8){const s=[...taps].sort((a,b)=>a-b),ms=Math.round(s[s.length>>1]*1000);$('tapinfo').textContent=`your taps land ${ms} ms after the beat`;newLat(Math.round(ms/5)*5)}
  else $('tapinfo').textContent=taps.length+' taps…'};
{const b=$('bar'),f=()=>document.documentElement.style.setProperty('--barh',b.offsetHeight+'px');f();if(window.ResizeObserver)new ResizeObserver(f).observe(b);addEventListener('resize',f)}
const gt=()=>pos()-(lat+off)/1000;

