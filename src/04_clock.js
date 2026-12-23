// ================= SoundCloud clock =================
const w=SC.Widget($('sc'));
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
w.bind(SC.Widget.Events.READY,()=>{ready=true});
w.bind(SC.Widget.Events.PLAY,()=>{userPaused=false;if(!playing){baseNow=now();playing=true;lastRep=-1;if(stalled)stuckFrom=now();graceT=Math.max(graceT,gt()+1)}w.getPosition(sync);$('play').textContent='❚❚';setTimeout(()=>$('hint').style.opacity=0,9000)});
w.bind(SC.Widget.Events.PAUSE,()=>{basePos=pos();playing=false;$('play').textContent='▶ Play'});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)w.pause()});
let setIdx=0,setPlayed=1,lead=0,userPaused=false;
const ORDER=(()=>{const v=shown(),all=SONGS.filter(s=>(s===SONG||v.includes(s))&&(!GRP||s.set===SONG.set)),at=all.indexOf(SONG),o=all.slice(at).concat(all.slice(0,at));if(SHUF){const r=o.slice(1);for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return [o[0]].concat(r)}return o})();
function nextSong(){setIdx=(setIdx+1)%ORDER.length;const nx=ORDER[setIdx];setPlayed++;
  const camNow=D(gt())+lead;setSnap=snapshot();playing=false;toStart();stall();tries=0;graceT=-1;lead=-30;loadSong(nx,camNow+30); // keep gliding while the next song loads
  show('NEXT · '+nx.title.toUpperCase(),'#fff3e2',2200);$('cuet').textContent=nx.title+' · '+nx.artist;
  loadUrl(nx)}
const loadUrl=s=>w.load(s.url,{auto_play:true,visual:false,show_artwork:false,hide_related:true,show_comments:false,show_user:true,callback:()=>{}});
// no sound for a while: offer a button. First tap restarts the player, the second loads the song again, the third moves on
setInterval(()=>{if(over||!stalled||document.hidden||$('nextbtn').style.display==='grid'||!(playing||setPlayed>1)||userPaused)return;if(now()-stuckFrom<(playing?4000:3000))return;
  $('nexttitle').textContent=SONG.title+' — '+SONG.artist;$('nextgo').textContent=tries>1&&SETMODE&&setPlayed<ORDER.length?'Skip this one ▶':'Drop it ▶';$('nextbtn').style.display='grid'},250);
$('nextgo').onclick=()=>{$('nextbtn').style.display='none';stuckFrom=now();const n=tries++;if(n===0){if(playing)w.pause();w.play()}else if(n===1||!SETMODE||setPlayed>=ORDER.length){const p=basePos;playing=false;stall();loadUrl(SONG);if(p>3)setTimeout(()=>w.seekTo(p*1000),2500)}else nextSong()};
w.bind(SC.Widget.Events.FINISH,()=>{if(over||(setPlayed>1&&(stalled||pos()<10)))return; // SoundCloud can say "finished" twice, which skipped a song
  playing=false;$('play').textContent='▶ Play';if(SETMODE&&setPlayed<ORDER.length)nextSong();else endSet(true)});
w.bind(SC.Widget.Events.SEEK,e=>{basePos=e.currentPosition/1000;baseNow=now()});
w.bind(SC.Widget.Events.PLAY_PROGRESS,e=>sync(e.currentPosition));
setInterval(()=>{if(ready&&playing&&!stalled)w.getPosition(sync)},500);setInterval(()=>{if(ready&&playing&&stalled)w.getPosition(sync)},120);
let lat=0,off=0;try{lat=+(localStorage.getItem('rider-lat')||0);off=+(localStorage.getItem('htb9-off-'+SONG.id)||0)}catch(e){}
const setLat=(v,save=true)=>{v=Math.max(0,Math.min(500,v));lat=v;$('lat').value=v;$('latv').textContent=v+' ms';if(save)try{localStorage.setItem('rider-lat',v)}catch(e){}};setLat(lat,false);
const setOff=v=>{off=Math.max(-300,Math.min(300,v));$('lnv').textContent=(off>0?'+':'')+off+' ms';try{localStorage.setItem('htb9-off-'+SONG.id,off)}catch(e){}};setOff(off);
$('ln').onclick=()=>setOff(off-10);$('lp').onclick=()=>setOff(off+10);
// a new headphone delay replaces whatever auto-sync had learned to make up for it
const newLat=v=>{setLat(v);try{SONGS.forEach(s=>localStorage.removeItem('htb9-off-'+s.id))}catch(e){}setOff(0);SYNC.length=0};
$('lat').oninput=e=>newLat(+e.target.value);
$('play').onclick=()=>{userPaused=playing;w.toggle()};
$('restart').onclick=()=>{if(SETMODE){if(SHUF){location.search=shufQ();return}location.reload();return}restartSong()};
function restartSong(){reset();toStart();graceT=-1;w.seekTo(0);w.play()}
$('set').onclick=()=>$('panel').classList.toggle('on');
$('close').onclick=()=>{$('panel').classList.remove('on');try{localStorage.setItem('htb-delay-seen','1')}catch(e){}};
let taps=[];
$('tap').onpointerdown=e=>{e.preventDefault();if(!playing){$('tapinfo').textContent='Press Play first';return}let ph=((pos()-T0)%SPB+SPB)%SPB;if(ph>SPB-0.08)ph-=SPB;/* delays up to most of a beat */taps.push(ph);if(taps.length>24)taps.shift();
  if(taps.length>=8){const s=[...taps].sort((a,b)=>a-b),ms=Math.round(s[s.length>>1]*1000);$('tapinfo').textContent=`your taps land ${ms} ms after the beat`;newLat(Math.round(ms/5)*5)}
  else $('tapinfo').textContent=taps.length+' taps…'};
try{if(!localStorage.getItem('htb-delay-seen')&&!lat)$('panel').classList.add('on')}catch(e){}
{const b=$('bar'),f=()=>document.documentElement.style.setProperty('--barh',b.offsetHeight+'px');f();if(window.ResizeObserver)new ResizeObserver(f).observe(b);addEventListener('resize',f)}
const gt=()=>pos()-(lat+off)/1000;

