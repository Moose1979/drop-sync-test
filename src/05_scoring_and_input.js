// ================= game state =================
let score=0,combo=0,mult=1,hype=0.7,over=false,judged=0,acc=0,perfStreak=0,charge=1;
let flash=0,fovPunch=0,laserBoost=0,burst=0,gateFlash=0,lastT=-1,rollStart=-99,litBoost=0,warp=0;
const [W_PERF,W_GREAT,W_OK]=DF.w;
const TIM={early:0,late:0,sum:0,n:0};
const elD=document.createElement('div');elD.style.cssText='position:absolute;left:0;right:0;top:calc(33% + 32px);text-align:center;font:800 13px system-ui;letter-spacing:.2em;pointer-events:none;opacity:0;transition:opacity .15s;z-index:3';document.body.appendChild(elD);let elT=0;
function tdev(d){TIM.sum+=d;TIM.n++;if(Math.abs(d)<=W_PERF)return;if(d<0)TIM.early++;else TIM.late++;elD.textContent=d<0?'◀ EARLY':'LATE ▶';elD.style.color=d<0?'#7ad7ff':'#ff9a5a';elD.style.opacity=1;clearTimeout(elT);elT=setTimeout(()=>elD.style.opacity=0,380)}
const feverMult=t=>inFinale(t)?3*charge:sinceDropF(t)<8*BAR?2*charge:1;
const PAINT=[];
function hud(){$('score').textContent=score;$('spd').textContent=combo;$('mult').textContent='×'+(Math.round(mult*feverMult(gt())*10)/10);$('hypeb').style.width=Math.round(hype*100)+'%';$('hypeb').style.background=hype<0.25?'#ff5a3a':'linear-gradient(90deg,#ff9a3c,#fff1dc)'}
function reset(){TIM.early=TIM.late=TIM.sum=TIM.n=0;score=0;combo=0;mult=1;hype=0.7;over=false;judged=0;acc=0;perfStreak=0;charge=1;notes.forEach(n=>{n.done=false;n.res=null;n.holding=false;n.active=false;n.hits=null;if(n.type==='charge')n.heldT=0});PAINT.length=0;
  for(const k in PHSTAT){PHSTAT[k].perf=0;PHSTAT[k].miss=0}
  TURNS.forEach(T=>{if(T.fork){T.dir=0;T.chosen=false}});ORBS.forEach(o=>{o.got=false;o.gone=false});breaks.forEach(b=>b.got=0);$('end').style.display='none';hud()}
let mt=0;function show(text,color,ms=700){const m=$('msg');m.textContent=text;m.style.color=color;m.style.opacity=1;clearTimeout(mt);mt=setTimeout(()=>m.style.opacity=0,ms)}
let jt=0;function judge(text,color){$('hint').style.opacity=0;const j=$('judge');j.textContent=text;j.style.color=color;j.style.opacity=1;clearTimeout(jt);jt=setTimeout(()=>j.style.opacity=0,260)}
const grade=d=>{d=Math.abs(d);return d<=W_PERF?'PERFECT':d<=W_GREAT?'GREAT':'OK'};
const worse=(a,b)=>['PERFECT','GREAT','OK'].indexOf(a)>['PERFECT','GREAT','OK'].indexOf(b)?a:b;
function award(n,g){n.done=true;n.res=g;combo++;mult=Math.min(4,1+Math.floor(combo/16));
  const base=g==='PERFECT'?300:g==='GREAT'?200:100;const kind=n.type==='drop'||n.type==='hold'||n.type==='charge'?10:n.type==='slide'?3:n.lane===2?2:1;
  score+=Math.round(base*kind*mult*feverMult(n.t)*(n.branch==='R'?2:1));hype=Math.min(1,hype+(g==='PERFECT'?0.02:0.012));judged++;acc+=g==='PERFECT'?1:g==='GREAT'?0.75:0.45;
  const st=PHSTAT[n.ph];if(st&&g==='PERFECT')st.perf++;
  if(g==='PERFECT'){perfStreak++;if(perfStreak%16===0){laserBoost=1;show(perfStreak+' PERFECT','#fff3e2',700)}if(perfStreak%32===0){burst=1;show('OVERDRIVE','#fff3e2',900)}
    if(n.type==='kick'||n.type==='hat'){PAINT.push({s:D(n.t)+HITZ,lane:n.lane,c:null});if(PAINT.length>160)PAINT.shift()}}else perfStreak=0;
  judge(g,g==='PERFECT'?'#fff3e2':g==='GREAT'?'#ffd9a8':'#c9a77d');gateFlash=g==='PERFECT'?1:0.6;fovPunch=Math.max(fovPunch,g==='PERFECT'?1.5:0.8);hitFx(n,g);hud()}
function miss(n){n.done=true;n.res='MISS';n.holding=false;n.active=false;combo=0;mult=1;perfStreak=0;hype=Math.max(0,hype-DF.pen);judged++;judge('MISS','#ff7a4a');const st=PHSTAT[n.ph];if(st)st.miss++;
  if(n.type==='fork'&&!n.turn.chosen)chooseFork(n.turn,-1);hud();if(hype<=0&&!over)endSet(false)}
// notes the player never had a chance at (clock jump, resume, delay panel open)
function skipNote(n){n.done=true;n.res='JUMP';n.holding=n.active=false;held.delete(n.pid);if(n.type==='fork'&&!n.turn.chosen)chooseFork(n.turn,-1)}
function clockJump(from,t){graceT=t+1;
  if(t>from){for(const n of notes){if(n.t>t)break;if(n.done||(n.end||n.t)>t||(n.branch&&!n.fork.chosen))continue;skipNote(n)}return}
  for(const n of notes)if(n.res==='JUMP'&&n.t>t){n.done=false;n.res=null;if(n.type==='fork'){n.turn.chosen=false;n.turn.dir=0;notes.forEach(m=>{if(m.fork===n.turn&&m.res==='SKIP'){m.done=false;m.res=null}})}}}
// a set can retry the track you failed with the score you brought into it
let setSnap=null;const snapshot=()=>({score,judged,acc,tim:{...TIM}});
function chooseFork(T,dir){T.dir=dir;T.chosen=true;const keep=dir<0?'L':'R';notes.forEach(m=>{if(m.fork===T&&m.branch!==keep){m.done=true;m.res='SKIP'}});show(dir<0?'EASY ROUTE':'HARD ROUTE · ×2','#fff3e2',900)}
function endSet(finished){over=true;try{w.pause()}catch(e){}const p=judged?acc/judged:0;const g=!finished?'—':p>0.93?'S':p>0.85?'A':p>0.72?'B':p>0.55?'C':'D';
  const bk=(SETMODE?'htb11-set':'htb9-best-'+SONG.id)+'-'+DIFF;let best=0;try{best=+(localStorage.getItem(bk)||0);if(finished&&score>best){localStorage.setItem(bk,score);best=score}}catch(e){}
  $('endt').textContent=finished?'SET COMPLETE':'YOU LOST THE ROOM';$('grade').textContent=g;$('ends').innerHTML=`${SETMODE?(SHUF?'Shuffled set · ':'Full set · ')+setPlayed+' tracks':SONG.title}<br>Score ${score}<br>Accuracy ${Math.round(p*100)}% · Best ${best}<br><span style="font-size:14px;opacity:.85">${DF.name} · Timing: ${TIM.early} early · ${TIM.late} late${TIM.n>8?' · avg '+Math.abs(Math.round(TIM.sum/TIM.n*1000))+' ms '+(TIM.sum<0?'early':'late'):''}</span>${TIM.n>8&&Math.abs(TIM.sum/TIM.n)>0.03?'<br><span style="font-size:13px;color:#ffb46a">'+(TIM.sum<0?'You rush the beat. Wait for the kick to land.':'You drag behind the beat. Tap a touch sooner, or nudge sync −.')+'</span>':''}`;const inSet=SETMODE&&!finished;$('again').textContent=inSet&&setPlayed>1?'Retry this track':'Play again';$('resetset').style.display=inSet&&setPlayed>1?'':'none';$('nexttrk').style.display=SETMODE?'none':'';$('end').style.display='grid'}
const newSet=()=>{if(SHUF)location.search=shufQ();else location.reload()};
$('again').onclick=()=>{if(SETMODE){if(setPlayed<2||$('resetset').style.display==='none'){newSet();return}restartSong();if(setSnap){score=setSnap.score;judged=setSnap.judged;acc=setSnap.acc;Object.assign(TIM,setSnap.tim);hud()}return}restartSong()};
$('resetset').onclick=newSet;$('endpick').onclick=openPicker;
$('nexttrk').onclick=()=>{location.search='?s='+SONGS[(SONGS.indexOf(SONG)+1)%SONGS.length].id+'&d='+DIFF};
// ---- auto-sync: if your hits are consistently early or late, shift the timing
const SYNC=[];function syncNote(d){SYNC.push(d);if(SYNC.length>=12){const s=[...SYNC].sort((a,b)=>a-b),med=s[6];SYNC.length=0;if(Math.abs(med)>0.012){const ch=Math.round(med*600);setOff(off+ch);$('lnv').style.color='#ffb46a';setTimeout(()=>$('lnv').style.color='',800)}}}
// ---- input: left/right taps, doubles, swipes on turns/forks, holds, slides, drag to fly
let pend=null,steerId=null,steerX=innerWidth/2;const held=new Map();const ptrX=new Map();
const laneOf=x=>x<innerWidth/2?0:1;
function onDown(e){if(e.target&&e.target.closest&&e.target.closest('#bar,#panel,#end,#pick'))return;if(over||!playing||calibrating())return;const t=gt(),L=laneOf(e.clientX);ptrX.set(e.pointerId,e.clientX);
  if(steerId===null){steerId=e.pointerId;steerX=e.clientX}
  {const ch=notes.find(n=>n.type==='charge'&&!n.done&&t>=n.t-W_OK&&t<=n.end+W_OK);if(ch&&!ch.holding){ch.holding=true;ch.pid=e.pointerId;held.set(e.pointerId,ch);gateFlash=0.6;return}}
  let best=null,bd=9;for(const n of notes){if(n.t>t+0.4)break;if(n.done||n.holding||n.active||n.type==='charge')continue;if(n.branch&&!n.fork.chosen)continue;
    const ok=n.type==='turn'||n.type==='fork'||n.type==='hold'||n.lane===2||n.lane===L;if(!ok)continue;if(n.lane===2&&n.hits&&n.hits[L]!=null)continue;const d=Math.abs(n.t-t);if(d<bd){bd=d;best=n}}
  if(!best||bd>W_OK)return;const g=grade(t-best.t);
  if(best.type==='turn'||best.type==='fork'){pend={n:best,t,x:e.clientX,id:e.pointerId};return}
  if(best.type==='hold'){best.holding=true;best.pid=e.pointerId;best.startG=g;held.set(e.pointerId,best);gateFlash=0.6;return}
  if(best.type==='slide'){best.active=true;best.pid=e.pointerId;best.startG=g;held.set(e.pointerId,best);gateFlash=0.6;syncNote(t-best.t);return}
  if(best.lane===2){best.hits=best.hits||{};best.hits[L]=t;tdev(t-best.t);best.g=best.g?worse(best.g,g):g;if(best.hits[0]!=null&&best.hits[1]!=null)award(best,best.g);syncNote(t-best.t);return}
  syncNote(t-best.t);tdev(t-best.t);award(best,g)}
function onMove(e){ptrX.set(e.pointerId,e.clientX);if(e.pointerId===steerId)steerX=e.clientX;
  if(pend&&e.pointerId===pend.id){const dx=e.clientX-pend.x;if(Math.abs(dx)>28){const dir=dx>0?1:-1,n=pend.n,g=grade(pend.t-n.t);pend=null;if(n.done)return;
    if(n.type==='turn'){if(dir===n.turn.dir)award(n,g);else miss(n)}else{chooseFork(n.turn,dir);award(n,g)}}}}
function onUp(e){const t=gt();if(e.pointerId===steerId)steerId=null;if(pend&&e.pointerId===pend.id)pend=null;
  const n=held.get(e.pointerId);if(n){held.delete(e.pointerId);
    if(n.type==='hold'&&!n.done){const d=t-n.end;if(Math.abs(d)<=W_OK)tdev(d);if(Math.abs(d)<=W_OK)award(n,grade(d));else miss(n)}
    if(n.type==='charge'&&!n.done){const d=t-n.end;if(Math.abs(d)<=W_OK)tdev(d);if(Math.abs(d)<=W_OK){n.holding=false;award(n,grade(d))}else if(d<0)n.holding=false;else{n.holding=false;award(n,'OK')}}
    if(n.type==='slide'&&!n.done){if(t>=n.end-0.15&&laneOf(e.clientX)===n.to)award(n,n.startG);else if(playing)miss(n);else skipNote(n)}}
  ptrX.delete(e.pointerId)}
addEventListener('pointerdown',onDown,true);addEventListener('pointermove',onMove,true);addEventListener('pointerup',onUp,true);addEventListener('pointercancel',onUp,true);

