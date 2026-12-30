// ================= track analysis (rebuilt for each song, so a set can flow from one track to the next) =================
// OPEN: the opening screen's own clock (lab/intro.js). While it is set, every question about the song's time gets a steady groove as its answer
let OPEN=null,DUR,END,BPM,T0,W,dt,SPB,BAR,HI,sm16,SECS=[],breaks=[],EVENTS=[],NS,Dist,TURNS=[],ORBS=[],LASTDROP=-999,DOFF=0;
const TURNS_ALL=[],notes=[],PHSTAT={},HITZ=9,DSTEP=0.01;
const eAt=t=>{if(OPEN)return .92;const i=Math.max(0,Math.min(W.length-1,Math.round(t/dt)));return sm16[i]/HI};
const inBreak=t=>OPEN?undefined:breaks.find(b=>t>=b.a&&t<b.drop);
const inLift=t=>SECS.find(b=>b.kind!=='break'&&t>=b.a&&t<b.drop);
const nextSec=t=>OPEN?undefined:SECS.find(b=>b.drop>t-0.35);
const dropsBefore=t=>SECS.filter(s=>t>=s.drop).length;
const sinceDropF=t=>{if(OPEN)return 999;let m=999;for(const s of SECS)if(t>=s.drop)m=Math.min(m,t-s.drop);return m};
const hatsOn=t=>!!OPEN||!inBreak(t)&&!inLift(t)&&t>T0+2*BAR&&eAt(t)>0.86;
const evAt=t=>OPEN?undefined:EVENTS.find(e=>t>=e.a&&t<e.b);
const baseSpeed=t=>{let s=40*(0.85+0.4*Math.min(1.2,Math.max(0,eAt(t)-0.6)));const b=inBreak(t);if(b){const k=Math.min(1,(t-b.a)/(2*BAR));s*=1-0.4*k}
  if(sinceDropF(t)<8*BAR)s*=1.3;const e=evAt(t);if(e&&e.type==='surge'){const k=Math.min(1,(t-e.a)/SPB,(e.b-t)/SPB);s*=1+0.9*Math.max(0,k)}if(t<T0)s*=0.6;return s};
const D=t=>{if(t<=0)return DOFF+t*30;const f=t/DSTEP,i=Math.min(NS-1,Math.floor(f));return DOFF+Dist[i]+(Dist[i+1]-Dist[i])*(f-i)};
const turnAt=t=>TURNS.find(T=>Math.abs(T.t-t)<0.01);
const forkSpan=t=>TURNS.find(T=>T.fork&&t>=T.t+2*BAR&&t<T.t+8*BAR);
const inFinale=t=>!OPEN&&t>=LASTDROP&&t<LASTDROP+16*BAR;
function loadSong(S,doff){SONG=S;DOFF=doff||0;
  DUR=S.dur;BPM=S.bpm;T0=S.T0;W=S.w;dt=DUR/W.length;SPB=60/BPM;BAR=4*SPB;
  HI=[...W].sort((a,b)=>a-b)[Math.floor(W.length*0.85)];
  sm16=W.map((_,i)=>{let a=0,c=0;for(let j=i-16;j<=i+16;j++)if(j>=0&&j<W.length){a+=W[j];c++}return a/c});
  // END: where the music itself ends. Files often fade out or stay silent for some seconds after it
  {let i=W.length-1;while(i>W.length*.9&&(W[i]+W[i-1]+W[i-2])/3<HI*.4)i--;
    // a song that fades out over some bars ends with its last full bar, at most four bars sooner, or the finale plays over near silence (v51: noend, missing, baiao)
    const n=Math.max(3,Math.round(BAR/dt)),full=j=>{let a=0;for(let x=j-n+1;x<=j;x++)a+=W[x];return a/n>=HI*.7};let j=i;while(j>i-4*n&&!full(j))j--;if((i-j)*dt>1.5*BAR)i=j;
    END=Math.min(DUR-.3,(i+1)*dt)}
  SECS=S.secs.map(s=>Object.assign({a0:s.a},s));breaks=SECS.filter(s=>s.kind==='break').map(s=>Object.assign({},s));
  // in a long quiet part the game goes on and only its last 16 bars or so are the build-up (v51, the user's idea): up to 20 bars it stays whole,
  // else it begins on the 4-bar line, 12 to 20 bars before the drop, where the music itself changes most; 16 if nothing stands out. The room (`breaks`) still rests as long as the music does
  {const lv=(a,b)=>{let v=0,n=0;for(let i=Math.max(0,Math.round(a/dt));i<b/dt&&i<W.length;i++){v+=W[i];n++}return n?v/n/HI:0};
   for(const s of SECS)if(s.kind!=='intro'&&s.drop-s.a>20.5*BAR){const ch=[12,16,20].map(k=>{const t=s.drop-k*BAR;return Math.abs(lv(t,t+2*BAR)-lv(t-2*BAR,t))});let k=16,m=ch[1]+.06;if(ch[0]>m){k=12;m=ch[0]}if(ch[2]>m)k=20;s.a=s.drop-k*BAR}}
  EVENTS=[];{let alt=0,last=-999;for(let p=2;;p++){const a=T0+p*8*BAR,b=a+8*BAR;if(b>DUR-10)break;
  if(SECS.some(s=>b>s.a-2*BAR&&a<s.drop+8*BAR))continue;if(a-last<32*BAR||EVENTS.length>=3)continue;EVENTS.push({a,b,type:alt++%2?'blackout':'surge'});last=a}}
  NS=Math.ceil((DUR+20)/DSTEP);Dist=new Float32Array(NS+1);for(let i=1;i<=NS;i++)Dist[i]=Dist[i-1]+baseSpeed(i*DSTEP)*DSTEP;
  TURNS=[];{let k=0,forks=0;for(let q=4;;q++){const tb=T0+q*4*BAR;if(tb>DUR-12)break;
  if(SECS.some(s=>tb>s.a-2*BAR&&tb<s.drop+2*BAR))continue;if(EVENTS.some(e=>tb>=e.a-BAR&&tb<e.b+BAR))continue;if(TURNS.length&&tb-TURNS[TURNS.length-1].t<(TURNS[TURNS.length-1].fork?9*BAR:4*BAR))continue;
  const m=k++%3;const forkOk=forks<2&&!SECS.some(s=>s.a<tb+9*BAR&&s.drop>tb)&&!EVENTS.some(e=>e.a<tb+9*BAR&&e.b>tb)&&tb+9*BAR<DUR-8;
  if(m===2&&forkOk){forks++;TURNS.push({t:tb,dir:0,fork:true,chosen:false})}else if(m!==1)TURNS.push({t:tb,dir:TURNS.length%2?1:-1,fork:false})}}
  TURNS.forEach(T=>T.s0=D(T.t)+HITZ);TURNS_ALL.push(...TURNS);
  ORBS=[];breaks.forEach(b=>{b.total=0;b.got=0});if(0)breaks.forEach(b=>{b.total=0;b.got=0;for(let t=b.a+4*SPB;t<b.drop-2*BAR;t+=2*SPB){ORBS.push({t,lat:3.4*Math.sin((t-b.a)*0.55+b.a)*(0.6+0.4*Math.sin((t-b.a)*0.13)),b,got:false,gone:false});b.total++}});
  notes.length=0;for(const k in PHSTAT)delete PHSTAT[k];
  LASTDROP=SECS.length?Math.max(...SECS.map(s=>s.drop)):-999;
  {const add=(t,type,ex)=>{const n=Object.assign({t,type,done:false,res:null,lane:0},ex||{});notes.push(n);return n};
   const MODES=DIFF==='chill'?['K','K','KH','K','KH','KH','K','KH']:DIFF==='peak'?['KH','KHF','H','KHF','KH','KHF','H','KHF']:['K','K','KH','H','KH','KHF','H','KH','KHF','K'];
   const ECHO=[];window.__ECHO=ECHO;
   const nearDrop=t=>SECS.some(s=>Math.abs(s.drop-t)<SPB*0.6);
   // lane patterns (i = note index inside the phrase, bar = bar inside the phrase)
   const PATS=[(i,b)=>b%2,(i)=>Math.floor(i/2)%2,(i)=>i%2,(i)=>i%4===3?1:0,(i)=>[0,0,1,0,1,1,0,1][i%8],(i)=>i%3===2?1:0];
   const pickPat=lvl=>lvl<=0?0:lvl===1?1:lvl===2?2:lvl===3?3:2+((lvl-4)%4);
   SECS.forEach(s=>{if(s.kind==='break')add(Math.max(Math.min(s.a+BAR,s.drop-2*BAR),s.drop-8*BAR),'charge',{end:s.drop,sec:s,lane:2,heldT:0});else add(s.drop,'drop',{sec:s,lane:2})});
   let lvl=DF.lv,curPh=-1,idx=0,ph_memo=new Map();
   for(let bar=2;;bar++){const tb=T0+bar*BAR;if(tb>DUR-4)break;
    // a section can end a rounding error after the bar line: that bar belongs to the drop
    const EPS=SPB/8,br0=inBreak(tb),br=br0&&br0.drop-tb>EPS?br0:null;
    if(br){lvl=DF.lv;if(tb>=br.a+BAR&&tb<br.drop-8*BAR-EPS){const bi=Math.round((tb-br.a)/BAR);const beats=DIFF==='chill'?[0]:DIFF==='peak'?[0,1,2,3]:[0,2];
      for(const b of beats){const kt=tb+b*SPB;if(kt>br.drop-8*BAR-EPS)continue;add(kt,'kick',{lane:DIFF==='peak'?(b+bi)%2:bi%2,soft:true})}}continue}
    const lf0=inLift(tb),lf=lf0&&lf0.drop-tb>EPS?lf0:null;if(lf){const lb=Math.round((tb-T0)/BAR),left=Math.round((lf.drop-tb)/BAR);
      const e8=DIFF==='chill'?2:4,e16=DIFF==='chill'?-1:DIFF==='peak'?2:1;
      const step=left<=e16?SPB/4:left<=e8?SPB/2:SPB;let k=0;
      for(let x=tb;x<tb+BAR-1e-6;x+=step){if(nearDrop(x))continue;const onB=Math.abs((x-tb)/SPB-Math.round((x-tb)/SPB))<1e-3;
        if(x>lf.drop){if(onB)add(x,'kick',{lane:Math.round((x-tb)/SPB)%2});continue} // drop inside this bar: the roll stops there
        add(x,onB?'kick':'hat',{lane:step<SPB?(k++)%2:lb%2,roll:step<SPB/2})}continue}
    const ph=Math.floor((tb-T0)/(8*BAR)),bip=Math.round(((tb-T0)-ph*8*BAR)/BAR);
    if(ph!==curPh){curPh=ph;idx=0;lvl++}
    const fin=inFinale(tb);const L=fin?Math.max(lvl,5):lvl;const pat=PATS[pickPat(L)];const flip=(ph%2===1&&L>=3)?1:0;
    const call=bip<4,resp=bip>=4&&bip<=6;if(bip===0)ph_memo=new Map();if(bip===4)ECHO.push(tb);
    const laneFor=(key)=>{if(resp&&key&&ph_memo.has(key))return ph_memo.get(key);const v=pat(idx,bip)^flip;idx++;if(call&&key)ph_memo.set(key,v);return v};
    const kk=(b,s)=>(bip%4)+'.'+b+'.'+s;
    const T=turnAt(tb);const fs=forkSpan(tb);
    if(fs){for(const side of['L','R']){let j=0;for(let b=0;b<4;b++){const kt=tb+b*SPB;if(nearDrop(kt))continue;
        add(kt,'kick',{branch:side,fork:fs,lane:side==='L'?bip%2:(j++)%2});if(side==='R'&&hatsOn(kt+SPB/2))add(kt+SPB/2,'hat',{branch:side,fork:fs,lane:(j++)%2})}}continue}
    if(bip===7&&!fin){if(!nearDrop(tb))add(tb,'kick',{lane:laneFor()});add(tb+2*SPB,'kick',{lane:laneFor()});continue}
    let m=hatsOn(tb+SPB)?MODES[ph%MODES.length]:'K';if(m==='KHF'&&bip%4>=2&&DIFF!=='peak')m='KH';if(T&&T.fork)m='K';if(fin&&hatsOn(tb+SPB))m=bip%4<2?'KHF':'KH';
    // a slide across the lanes once a phrase from level 2
    if(bip===6&&!nearDrop(tb)&&L>=(DIFF==='chill'?3:2)&&!T&&(ph%2===1||fin)){const from=ph%4<2?0:1;add(tb,'slide',{end:tb+2*SPB,lane:from,to:1-from});
      add(tb+3*SPB,'kick',{lane:1-from});if(m!=='K'&&m!=='H')add(tb+3.5*SPB,'hat',{lane:from});continue}
    for(let b=0;b<4;b++){const kt=tb+b*SPB;if(nearDrop(kt))continue;
      if(b===0&&T){add(kt,T.fork?'fork':'turn',{turn:T})}
      else if(m!=='H'){const dbl=(b===0&&bip%4===0&&L>=1)||(fin&&b===0);const n=add(kt,'kick',{lane:dbl?2:laneFor(fin?null:kk(b,'k'))});if(!dbl&&DIFF!=='chill'&&L>=3&&(bip%4)===2&&b===2)n.move=true}
      if(m==='H'||m==='KHF'||(m==='KH'&&(b===1||b===3))){const n=add(kt+SPB/2,'hat',{lane:laneFor(fin?null:kk(b,'h'))});if(DIFF!=='chill'&&L>=4&&(bip%4)===1&&b===3)n.move=true}}
   }
   notes.sort((a,b)=>a.t-b.t);notes.forEach(n=>{const p=Math.floor((n.t-T0)/(8*BAR));n.ph=p;if(n.type!=='turn'&&n.type!=='fork'){PHSTAT[p]=PHSTAT[p]||{tot:0,perf:0,miss:0};PHSTAT[p].tot++}})}
  
  
  if(window.__sceneReady)onSongLoaded();
}
loadSong(SONG,0);
{let lastE=-1,shown=0,songE=null;setInterval(()=>{if(!playing||over)return;const t=gt();const E=window.__ECHO;if(E!==songE){songE=E;shown=0;lastE=-1}
  const i=E.findIndex(x=>x<=t&&t-x<0.4);if(i>=0&&i!==lastE){lastE=i;if(shown<3&&!inBreak(t)){shown++;show('↺ REPEAT','#ffd9a8',800)}}},60)}

