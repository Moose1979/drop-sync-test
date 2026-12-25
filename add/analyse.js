// Finds the tempo, the bar line and the drops of a song from its SoundCloud waveform (1800 loudness values).
// The browser's version of tools/add_song.py, with two things added: drops go to whole bars, and a break split in two is put back together.
const ANALYSE=(()=>{
const BIAS=-.047; // onset peaks sit this far after the real beat
function beat(s,dur,lo=115,hi=136.5){const n=s.length,d=dur/n,on=s.map((v,i)=>i?Math.max(0,v-s[i-1]):0),sum=on.reduce((a,b)=>a+b,0)||1;
  const fold=(b,i0=0,i1=n)=>{let x=0,y=0;const k=2*Math.PI*b/60;for(let i=i0;i<i1;i++)if(on[i]){const p=k*(i+.5)*d;x+=on[i]*Math.cos(p);y+=on[i]*Math.sin(p)}return [x,y]},abs=z=>Math.hypot(z[0],z[1]),ang=z=>Math.atan2(z[1],z[0]);
  let c=lo,cm=-1;for(let b=lo;b<hi;b+=.05){const m=abs(fold(b));if(m>cm){cm=m;c=b}}
  let best=null;const h=n>>1;for(let b=c-.3;b<c+.3;b+=.01){const a=fold(b,0,h),e=fold(b,h,n),z=[a[0]+e[0],a[1]+e[1]],drift=Math.abs((((ang(e)-ang(a))/(2*Math.PI)+.5)%1+1)%1-.5),conf=abs(z)/sum,v=drift-conf*.5;if(!best||v<best.v)best={v,b,drift,conf,z}}
  const bpm=+best.b.toFixed(2),spb=60/bpm;return {bpm,phase:(((ang(best.z)/(2*Math.PI)%1+1)%1*spb+BIAS)%spb+spb)%spb,drift:best.drift,conf:best.conf}}
const pct=(a,p)=>{const s=[...a].sort((x,y)=>x-y),k=(s.length-1)*p/100,i=Math.floor(k);return s[i]+((s[i+1]??s[i])-s[i])*(k-i)};
function quiet(s,dur){const n=s.length,d=dur/n,r=Math.round(.85/d),mean=(i,j)=>{let a=0;for(let k=i;k<j;k++)a+=s[k];return a/Math.max(1,j-i)},sm=s.map((_,i)=>mean(Math.max(0,i-r),Math.min(n,i+r+1))),hi=pct(sm.slice(0,Math.floor(n*.97)),85),out=[],end=Math.floor(n*.95);
  let i=0;while(i<end){if(sm[i]>=.9*hi){i++;continue}let j=i;while(j<n&&sm[j]<.96*hi)j++;
    if((j-i)*d>7&&j<end){const w=Math.floor(1/d);let q=j,a=i;for(let k=Math.max(1,j-w);k<Math.min(n-1,j+w);k++)if(s[k]-s[k-1]>12&&s[k]>.95*hi){q=k;break}for(let k=i;k<j;k++)if(sm[k]<.86*hi){a=k;break}if(q-a<Math.floor(6/d))a=i;out.push({a:a*d,drop:q*d})}
    i=j}
  return out}
const loud=(s,dur,a,b)=>{const d=dur/s.length,i=Math.floor(a/d),j=Math.max(i+1,Math.floor(b/d));return s.slice(i,j).reduce((x,y)=>x+y,0)/(j-i)/pct(s,85)};
const kindOf=(s,dur,a,b)=>a<1?'intro':loud(s,dur,a,b)<.82?'break':'lift';
function song(s,dur,range){const {bpm,phase,drift,conf}=beat(s,dur,...(range||[])),spb=60/bpm,bar=4*spb,raw=quiet(s,dur);
  // which beat is the "one": parts of a house track change on bar lines, mostly every 4 or 8 bars. For every beat: how much louder or softer is it after than before?
  const sq=s.map(v=>v/pct(s,85)),cum=[0];for(const v of sq)cum.push(cum[cum.length-1]+v);const dt=dur/s.length,I=t=>{const x=Math.max(0,Math.min(s.length,t/dt)),i=Math.min(s.length-1,Math.floor(x));return cum[i]+(cum[i+1]-cum[i])*(x-i)},m=(p,q)=>(I(q)-I(p))/((q-p)/dt);
  const at=i=>phase+i*spb,NB=Math.floor((dur-phase)/spb),chg=[];for(let i=0;i<NB;i++){const t=at(i);chg.push(t<bar||t>dur-bar?0:m(t+.04,t+bar)-m(t-bar,t-.02))}
  // sharp changes only: a change is where it is strongest among its neighbours
  const pk=chg.map((v,i)=>{const w=Math.abs(v);for(let k=-3;k<=3;k++)if(k&&Math.abs(chg[i+k]||0)>w)return 0;return w>.05?Math.min(w,.4):0});
  const sum=(n,o)=>{let r=0;for(let i=o;i<NB;i+=n)r+=pk[i]||0;return r};const vote=[0,0,0,0];for(const q of raw){let v=0,r=0;const n=Math.round((q.drop-phase)/spb);for(let i=n-1;i<=n+1;i++){const j=(s[Math.min(s.length-1,Math.round(at(i)/dt))]-s[Math.max(0,Math.round(at(i)/dt)-2)]);if(j>v){v=j;r=i}}vote[((r%4)+4)%4]+=1/raw.length}
  let one=0,bs=-1;for(let o=0;o<4;o++){const v=sum(4,o)+.8*Math.max(...[0,4,8,12].map(k=>sum(16,o+k)))+.3*vote[o];if(v>bs){bs=v;one=o}}
  let T0=phase+one*spb;while(T0>=bar)T0-=bar;const f0=Math.round((T0-phase)/spb);
  let o4=0;bs=-1;for(let o=0;o<4;o++){const v=sum(16,((f0+4*o)%16+16)%16);if(v>bs){bs=v;o4=o}}
  // a place in the song, on the bar line near it where the change is clearest; lines that start a group of four count for more
  const ch=b=>chg[Math.round((T0+b*bar-phase)/spb)]||0,barOf=t=>(t-T0)/bar,place=(t,sg)=>{const c=barOf(t);let r=Math.round(c),v=-9;for(let b=Math.ceil(c-1.6);b<=c+1.6;b++){const w=sg*ch(b)-.09*Math.abs(b-c)+(((b-o4)%4+4)%4===0?.1:0);if(w>v){v=w;r=b}}return r};
  let secs=raw.map(q=>({A:q.a<1?null:place(q.a,-1),B:place(q.drop,1)}));
  // one break with a short loud bit in the middle is one break
  for(let i=secs.length-1;i>0;i--)if(secs[i].A!==null&&secs[i].A-secs[i-1].B<4){secs[i-1].B=secs[i].B;secs.splice(i,1)}
  secs=secs.filter(q=>q.A===null||q.B-q.A>=3).map(q=>{const drop=+(T0+q.B*bar).toFixed(3),a=q.A===null?0:+Math.max(0,T0+q.A*bar).toFixed(2);return {a,drop,kind:kindOf(s,dur,a,drop)}}).filter(q=>q.drop>q.a+2*bar&&q.drop<dur-8*bar);
  return {bpm,T0:+T0.toFixed(3),secs,drift,conf}}
// star target, fitted to the 32 songs whose targets came from bot runs (off by about 8 points out of 90)
const par=(s,dur)=>{const m=s.secs.filter(q=>q.kind!=='intro'),br=s.secs.filter(q=>q.kind==='break').reduce((a,q)=>a+q.drop-q.a,0)/dur;return Math.round(Math.max(62,Math.min(116,76.2+.09*s.bpm-7.63*m.length+3.57*dur/60-5.8*br)))};
return {song,beat,par,kindOf,loud}})();
if(typeof module!=='undefined')module.exports=ANALYSE;
