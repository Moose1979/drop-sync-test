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
  if(Math.abs(adv)>.004){lastMove=now();if(stalled&&playing&&adv>0){stalled=false;tries=0;basePos=rep;baseNow=now();graceT=Math.max(graceT,gt()+1);$('nextbtn').style.display='none'}}
  else if(playing&&!stalled&&now()-lastMove>1100){basePos=rep;stalled=true;stuckFrom=now()}
  return !stalled}
// after a seek, answers about the old position can still arrive: ignore them
let staleUntil=0;const toStart=()=>{basePos=0;baseNow=now();staleUntil=now()+2000};
// unhit notes before graceT (song time) are skipped, not missed
let graceT=-1;const calibrating=()=>$('panel').classList.contains('on');
function sync(ms){if(now()<staleUntil&&ms>3000)return;const rep=ms/1000;if(playing&&!moving(rep))return;const err=rep-pos();if(!playing||Math.abs(err)>0.25){basePos=rep;baseNow=now()}else basePos+=err*0.15}
// only the player you hear moves the clock, and not while the next song is about to take over
const mine=d=>d===deck&&!(coming&&coming.at);
function wire(d){const E=SC.Widget.Events,on=(e,f)=>d.w.bind(e,x=>{if(mine(d))f(x)});
  on(E.PLAY,()=>{userPaused=false;if(!playing){baseNow=now();playing=true;lastRep=-1;if(stalled)stuckFrom=now();graceT=Math.max(graceT,gt()+1)}d.w.getPosition(ms=>{if(mine(d))sync(ms)});$('play').textContent='❚❚';setTimeout(()=>$('hint').style.opacity=0,9000)});
  on(E.PAUSE,()=>{basePos=pos();playing=false;$('play').textContent='▶ Play'});
  on(E.FINISH,()=>{if(over||(setPlayed>1&&(stalled||pos()<10)))return;if(SETMODE)goNext();else{playing=false;$('play').textContent='▶ Play';endSet(true)}}); // SoundCloud can say "finished" twice, which skipped a song
  on(E.SEEK,e=>{basePos=e.currentPosition/1000;baseNow=now()});
  on(E.PLAY_PROGRESS,e=>sync(e.currentPosition))}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)hush()});
let setIdx=0,setPlayed=1,lead=0,userPaused=false;
const ORDER=(()=>{const v=shown(),all=SONGS.filter(s=>s===SONG||v.includes(s)),at=all.indexOf(SONG),o=all.slice(at).concat(all.slice(0,at));if(SHUF){const r=o.slice(1);for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return [o[0]].concat(r)}return o})();
// ---- one song into the next, without a stop
// `coming` = the next song, loading or about to start. The old song's clock, and with it the whole game, runs on until the new sound really moves.
let coming=null,oneDeck=false;
// single_active: without it SoundCloud pauses the old song the moment the new one is asked for, half a second before it sounds
const OPT={single_active:false,visual:false,show_artwork:false,hide_related:true,show_comments:false,show_user:true};
// the list never ends: when every song has had its turn it goes round again
function upNext(){while(ORDER[setIdx+1]&&hiddenIds().includes(ORDER[setIdx+1].id)&&shown().length<SONGS.length)ORDER.splice(setIdx+1,1);
  if(!ORDER[setIdx+1]){let v=[...shown()];if(SHUF){for(let i=v.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[v[i],v[j]]=[v[j],v[i]]}}else{const k=SONGS.indexOf(ORDER[setIdx]);v=v.filter(s=>SONGS.indexOf(s)>k).concat(v.filter(s=>SONGS.indexOf(s)<=k))}if(v.length>1&&v[0]===ORDER[setIdx])v.push(v.shift());ORDER.push(...v)}
  return ORDER[setIdx+1]}
function prep(){if(coming||!SETMODE||over)return;const c=coming={s:upNext(),d:null,at:0,since:0,ready:false,asked:false,own:false,ask:0,late:false,last:-1};if(oneDeck){c.d=deck;return}
  const ok=()=>{if(coming===c&&!c.own){c.ready=true}};
  if(!spare){const el=document.createElement('iframe');el.id='sc2';el.allow='autoplay';el.scrolling='no';el.src=playerUrl(c.s);el.style.display='none';deck.el.after(el);spare={el};spare.w=SC.Widget(el);spare.w.bind(SC.Widget.Events.READY,ok);wire(spare)}
  else spare.w.load(c.s.url,{...OPT,auto_play:false,callback:ok});c.d=spare}
// ask for the next song: at the end of this one, or when the player skips
function goNext(){if(!SETMODE||over||(coming&&coming.at))return;prep();const c=coming;c.at=c.since=now();c.last=-1;c.asked=false;c.late=false;userPaused=false;$('nextbtn').style.display='none';$('play').textContent='❚❚';if(!playing||stalled){basePos=pos();baseNow=now();playing=true;stalled=false}if(oneDeck)ownDeck(c)}
// the way that always worked on a phone: load it on the player that has already played
function ownDeck(c){if(c.d!==deck)c.d.w.pause();c.own=true;c.d=deck;c.asked=true;c.since=now();c.last=-1;deck.w.load(c.s.url,{...OPT,auto_play:true})}
setInterval(()=>{if(!SETMODE||over)return;const c=coming;if(!c||!c.at){if(playing&&!stalled&&!oneDeck&&pos()>END-30)prep();if(playing&&!stalled&&pos()>=END)goNext();return}
  if(!c.asked&&c.ready){c.asked=true;c.since=now();c.d.w.play()}
  if(c.asked){const d=c.d,k=c.ask;d.w.getPosition(ms=>{if(coming!==c||!c.at||c.d!==d||c.ask!==k||ms>20000)return;if(c.last>=0&&ms>c.last+4)takeOver(ms/1000);else c.last=ms})}
  if(!c.own&&now()-c.since>(c.asked?2800:7000)){if(c.asked)oneDeck=true;c.ask++;ownDeck(c)}
  else if(c.own&&!c.late&&now()-c.since>7000){c.late=true;basePos=pos();playing=false;$('nexttitle').textContent=c.s.title+' — '+c.s.artist;$('nextgo').textContent=c.ask>2?'Skip this one ▶':'Drop it ▶';$('nextbtn').style.display='grid'}},100);
function takeOver(rep){const c=coming,old=deck,camNow=D(gt())+lead;setSnap=snapshot();coming=null;setIdx++;setPlayed++;
  if(c.d!==old){spare=old;deck=c.d;w=deck.w;old.w.pause();old.el.style.display='none';deck.el.style.display=''}
  playing=true;stalled=false;tries=0;lead=-30;graceT=-1;lastRep=rep;lastMove=now();basePos=rep;baseNow=now();staleUntil=0;loadSong(c.s,camNow+30);$('nextbtn').style.display='none';$('play').textContent='❚❚';$('cuet').textContent=c.s.title+' · '+c.s.artist}
const resume=()=>{if(coming&&coming.held){coming.held=false;goNext()}else w.play()};
// pause, also in the moment between two songs
function hush(){if(!coming||!coming.at){w.pause();return}basePos=pos();playing=false;w.pause();coming.d.w.pause();coming.at=0;coming.held=true;$('nextbtn').style.display='none';$('play').textContent='▶ Play'}
const loadUrl=s=>w.load(s.url,{...OPT,auto_play:true});
// no sound for a while: offer a button. First tap restarts the player, the second loads the song again, the third moves on
setInterval(()=>{if(over||!stalled||(coming&&coming.at)||document.hidden||$('nextbtn').style.display==='grid'||!(playing||setPlayed>1)||userPaused)return;if(now()-stuckFrom<(playing?4000:3000))return;
  $('nexttitle').textContent=SONG.title+' — '+SONG.artist;$('nextgo').textContent=tries>1&&SETMODE?'Skip this one ▶':'Drop it ▶';$('nextbtn').style.display='grid'},250);
$('nextgo').onclick=()=>{$('nextbtn').style.display='none';stuckFrom=now();const c=coming;if(c&&c.at){c.late=false;c.since=now();c.last=-1;if(++c.ask>3){setIdx++;coming=null;goNext()}else if(c.ask===2)c.d.w.play();else{ownDeck(c)}return}const n=tries++;if(n===0){if(playing)w.pause();w.play()}else if(n===1||!SETMODE){const p=basePos;playing=false;stall();loadUrl(SONG);if(p>3)setTimeout(()=>w.seekTo(p*1000),2500)}else goNext()};
wire(deck);deck.w.bind(SC.Widget.Events.READY,()=>{ready=true});
{const ask=()=>{const d=deck;d.w.getPosition(ms=>{if(mine(d))sync(ms)})};setInterval(()=>{if(ready&&playing&&!stalled)ask()},500);setInterval(()=>{if(ready&&playing&&stalled)ask()},120)}
let lat=0,off=0;try{lat=+(localStorage.getItem('rider-lat')||0);off=+(localStorage.getItem('htb9-off-'+SONG.id)||0)}catch(e){}
const setLat=(v,save=true)=>{v=Math.max(0,Math.min(500,v));lat=v;$('lat').value=v;$('latv').textContent=v+' ms';if(save)try{localStorage.setItem('rider-lat',v)}catch(e){}};setLat(lat,false);
const setOff=v=>{off=Math.max(-300,Math.min(300,v));$('lnv').textContent=(off>0?'+':'')+off+' ms';try{localStorage.setItem('htb9-off-'+SONG.id,off)}catch(e){}};setOff(off);
$('ln').onclick=()=>setOff(off-10);$('lp').onclick=()=>setOff(off+10);
// a new headphone delay replaces whatever auto-sync had learned to make up for it
const newLat=v=>{setLat(v);try{SONGS.forEach(s=>localStorage.removeItem('htb9-off-'+s.id))}catch(e){}setOff(0);SYNC.length=0};
$('lat').oninput=e=>newLat(+e.target.value);
$('play').onclick=()=>{userPaused=playing;if(coming&&coming.at)hush();else if(coming&&coming.held)resume();else w.toggle()};
$('restart').onclick=()=>{if(SETMODE){if(SHUF){location.search=shufQ();return}location.reload();return}restartSong()};
function restartSong(){if(coming&&(coming.at||coming.held)){if(coming.own)return;coming.d.w.pause();coming.at=0;coming.held=false}reset();toStart();graceT=-1;w.seekTo(0);w.play()}
$('set').onclick=()=>$('panel').classList.toggle('on');
$('close').onclick=()=>{$('panel').classList.remove('on');try{localStorage.setItem('htb-delay-seen','1')}catch(e){}};
let taps=[];
$('tap').onpointerdown=e=>{e.preventDefault();if(!playing){$('tapinfo').textContent='Press Play first';return}let ph=((pos()-T0)%SPB+SPB)%SPB;if(ph>SPB-0.08)ph-=SPB;/* delays up to most of a beat */taps.push(ph);if(taps.length>24)taps.shift();
  if(taps.length>=8){const s=[...taps].sort((a,b)=>a-b),ms=Math.round(s[s.length>>1]*1000);$('tapinfo').textContent=`your taps land ${ms} ms after the beat`;newLat(Math.round(ms/5)*5)}
  else $('tapinfo').textContent=taps.length+' taps…'};
{const b=$('bar'),f=()=>document.documentElement.style.setProperty('--barh',b.offsetHeight+'px');f();if(window.ResizeObserver)new ResizeObserver(f).observe(b);addEventListener('resize',f)}
const gt=()=>pos()-(lat+off)/1000;

