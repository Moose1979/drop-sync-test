// ================= SoundCloud clock =================
const w=SC.Widget($('sc'));
let playing=false,basePos=0,baseNow=0,ready=false;
const now=()=>performance.now();
const pos=()=>playing?basePos+(now()-baseNow)/1000:basePos;
function sync(ms){const rep=ms/1000,err=rep-pos();if(!playing||Math.abs(err)>0.25){basePos=rep;baseNow=now()}else basePos+=err*0.15}
w.bind(SC.Widget.Events.READY,()=>{ready=true});
w.bind(SC.Widget.Events.PLAY,()=>{playing=true;$('nextbtn').style.display='none';w.getPosition(sync);$('play').textContent='❚❚';setTimeout(()=>$('hint').style.opacity=0,9000)});
w.bind(SC.Widget.Events.PAUSE,()=>{playing=false;$('play').textContent='▶ Play'});
let setIdx=0,setPlayed=1,waitTimer=0;
const ORDER=(()=>{const o=SONGS.slice(SONGS.indexOf(SONG)).concat(SONGS.slice(0,SONGS.indexOf(SONG)));if(SHUF){const r=o.slice(1);for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return [o[0]].concat(r)}return o})();
function nextSong(){setIdx=(setIdx+1)%ORDER.length;const nx=ORDER[setIdx];setPlayed++;
  const camNow=D(gt());playing=false;basePos=0;baseNow=now();loadSong(nx,camNow+6);
  show('NEXT · '+nx.title.toUpperCase(),'#fff3e2',2200);$('cuet').textContent=nx.title+' · '+nx.artist;
  w.load(nx.url,{auto_play:true,visual:false,show_artwork:false,hide_related:true,show_comments:false,show_user:true,callback:()=>{}});
  clearTimeout(waitTimer);waitTimer=setTimeout(()=>{if(!playing){$('nexttitle').textContent=nx.title+' — '+nx.artist;$('nextbtn').style.display='grid'}},3500)}
$('nextgo').onclick=()=>{$('nextbtn').style.display='none';w.play()};
w.bind(SC.Widget.Events.FINISH,()=>{playing=false;$('play').textContent='▶ Play';if(over)return;if(SETMODE&&setPlayed<SONGS.length)nextSong();else endSet(true)});
w.bind(SC.Widget.Events.SEEK,e=>{basePos=e.currentPosition/1000;baseNow=now()});
w.bind(SC.Widget.Events.PLAY_PROGRESS,e=>sync(e.currentPosition));
setInterval(()=>{if(ready&&playing)w.getPosition(sync)},500);
let lat=0,off=0;try{lat=+(localStorage.getItem('rider-lat')||0);off=+(localStorage.getItem('htb9-off-'+SONG.id)||0)}catch(e){}
const setLat=v=>{v=Math.max(0,Math.min(500,v));lat=v;$('lat').value=v;$('latv').textContent=v+' ms';try{localStorage.setItem('rider-lat',v)}catch(e){}};setLat(lat);
const setOff=v=>{off=Math.max(-300,Math.min(300,v));$('lnv').textContent=(off>0?'+':'')+off+' ms';try{localStorage.setItem('htb9-off-'+SONG.id,off)}catch(e){}};setOff(off);
$('ln').onclick=()=>setOff(off-10);$('lp').onclick=()=>setOff(off+10);
$('lat').oninput=e=>setLat(+e.target.value);
$('play').onclick=()=>w.toggle();
$('restart').onclick=()=>{if(SETMODE){if(SHUF){location.search=shufQ();return}location.reload();return}reset();w.seekTo(0);w.play()};
$('set').onclick=()=>$('panel').classList.toggle('on');
$('close').onclick=()=>$('panel').classList.remove('on');
let taps=[];
$('tap').onpointerdown=e=>{e.preventDefault();if(!playing)return;let ph=((pos()-T0)%SPB+SPB)%SPB;if(ph>SPB/2)ph-=SPB;taps.push(ph);if(taps.length>24)taps.shift();
  if(taps.length>=8){const s=[...taps].sort((a,b)=>a-b),ms=Math.round(s[s.length>>1]*1000);$('tapinfo').textContent=`your taps land ${ms} ms after the beat`;if(ms>=0&&ms<=500)setLat(Math.round(ms/5)*5)}
  else $('tapinfo').textContent=taps.length+' taps…'};
const gt=()=>pos()-(lat+off)/1000;

