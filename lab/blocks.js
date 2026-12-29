
// ================= falling blocks =================
// Two-colour 2x2 blocks fall. Squares of one colour light up, and the sweep (8 columns = 8 beats) clears them as it passes.
// In a breakdown the sweep stops and the stack sinks into a store; the drop sets everything off at once.
let lastC=null;const N=8,M=12,CLEAR=[1,1.5,2,2.5,3,4];
const store2={get:(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
// calm lights: the same show without the flashing. On by default if the phone asks for reduced motion
let WILD=!!store2.get('htb-wild',0),PSY=0,psyAt=-99,psyG=0,psyB=0,tileK=0,tileAt=-99,dashK=0,dashAt=-99,archK=0,archAt=-99;
let CALM=store2.get('htb-calm',!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches));
// stars: points for every second of the song, against what a steady player makes on that song (par), so every song asks the same of you
// two levels (v47, the user's wish: the game was too easy for a player of some weeks, but not for friends). Hard falls half as fast again, all song long at one speed, gives no easy blocks after a drop, and its bombs are shorter. It pays more, and has its own best scores and stars. A new choice counts from the next song; a shared link carries its level
const HARD_STAR=1.5;let lvl=+qs.get('lv')===1||!qs.get('beat')&&store2.get('htb-level',0)===1?1:0;const HARD_PAY=1.5,KID=(id,l=lvl)=>(l?'h-':'')+id,LVN=['Normal','Hard'];
const starAt=s=>[.5,1.3,2.1].map(k=>k*(s.par||88)*(lvl?HARD_STAR:1)),starsFor=(sc,s)=>starAt(s).filter(k=>sc>=k*s.dur).length,starRow=n=>'★'.repeat(n)+'<span style="color:#5b4d3e">'+'★'.repeat(3-n)+'</span>',bestOf=(s,l=lvl)=>+store2.get('htb-best4-'+KID(s.id,l),0)||0,starsOf=(s,l=lvl)=>+store2.get('htb-stars4-'+KID(s.id,l),0)||0;
// every TOO HIGH takes one of the three stars out of this run. The music and the game go on, and the points stay
let burnt=0,burntIn=[];const third=()=>Math.max(0,Math.min(2,Math.floor(3*(gt()-T0)/(END-T0))));const starsNow=()=>Math.min(3-burnt,starsFor(score,curSong)),saveStars=()=>{if(curSong&&starsNow()>starsOf(curSong))store2.set('htb-stars4-'+KID(curSong.id),starsNow())};
// a friend's score to beat, from a shared link
const RIVAL={id:qs.get('s'),n:Math.min(1e6,Math.max(0,Math.floor(+qs.get('beat'))||0)),lv:+qs.get('lv')===1?1:0,won:false,seed:Math.max(0,Math.floor(+qs.get('seed'))||0)};
// every run has a seed: blocks, twists and surprises come from it, so a friend's challenge deals the same game
const dice=a=>()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
let seed=1,rb=dice(1),rp=dice(2),rm=dice(3);
const deal=n=>{seed=n;rb=dice(n);rp=dice(n^0x5bd1e995);rm=dice(n^0x1b873593)};
let hardL=0,hardB=0,rowN=null;const HARD_ROW=11; // 8 in v47: with that Hard paid less than Normal to every kind of player
let curSong=null,prevBest=0,ghost=null,line=[],results=[],starN=0,twists=[],tw=null,ringB=null,ringDue=false,rings=0,rowAt=0,fanned=false; // fanned: this pass has had its lasers
// twists: 16 bars each, from 4 bars after a drop and then every 24 bars, never in a quiet part or the last 8 bars of a song
const stretches=()=>[...(SECS.some(x=>x.kind==='intro'&&x.a<T0+BAR)?[]:[T0]),...SECS.map(x=>x.drop)].sort((a,b)=>a-b);
// which one comes is a weighted draw: the music sets the weights, chance does the rest. A song never opens the same way twice in a row
const loud=(a,b)=>{const w=SONG.w,n=w.length/SONG.dur,x=w.slice(Math.max(0,Math.floor(a*n)),Math.floor(b*n));return x.length?x.reduce((p,q)=>p+q,0)/x.length:0};
let darks=[];
// a new player's first songs ever: 0 only squares, the light and the drop; 1 encircling joins; 2 bombs join; 3 everything, with HOLD as the new thing; 4 = nothing to introduce any more. A song counts once a minute of it was played, or two when the page is left. Players from before v47 have no `htb-new` and start at 4
let nu=store2.get('htb-new',4),grown=false;const grow=min=>{if(nu<4&&!grown&&!coach&&line.length*2>=min){grown=true;store2.set('htb-new',nu+1)}};
// a new player's first songs reach a drop within a minute or so: most songs take far longer
if(nu<3&&ORDER.length>2){const e=s=>{const d=s.secs.find(x=>x.kind!=='intro');return d&&d.drop>=35&&d.drop<=80},o=ORDER.slice(1),a=o.filter(e);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}ORDER.splice(1,1e9,...a,...o.filter(x=>!e(x)))}
const NEW=['','SURROUND 3 OF ONE COLOUR · WALLS COUNT','NEW · BOMBS: CLEAR THEM IN TIME',''];
// the second song ever: encircling is learned by doing it once (v48; two judges out of two preferred it to a line of text). Three blocks against the wall, nearly closed in, and a piece of two that closes them.
// It never touches what the player has built: it needs four empty columns on one side, and a piece that has just come in. The one exception is a stack from the song before: that bursts behind the result card. Spoiled, it comes once more
let ringL=null;const ringGap=L=>[(M-2)*N+L.x,(M-2)*N+L.x+1];
function ringLesson(t){if(nu!==1)return;if(!ringL||ringL.s!==SONG){ringL={s:SONG,on:false,n:0,b:null};if(card&&grid.some(Boolean)){grid.forEach((o,k)=>{if(o)dying.push({k,c:o.c,life:1})});grid.fill(null);settle()}}
  const L=ringL,free=a=>!grid.some((o,k)=>o&&k%N>=a&&k%N<a+4);
  if(!L.on&&L.n<2&&!rings&&!calm(t)&&!quietSoon(t)&&!fuse&&!ringB&&cur2.r<=0&&(free(4)||free(0))){const m=!free(4),X=c=>m?N-1-c:c;L.on=true;L.n++;L.b=null;L.x=m?1:5;L.in=[5,6,7].map(c=>(M-1)*N+X(c));for(const k of L.in)grid[k]={c:0,hot:1};for(const [r,c] of[[M-1,4],[M-2,4],[M-2,7]])grid[r*N+X(c)]={c:1,hot:1};ringDue=false;settle()}
  if(!L.on)return;if(rings||calm(t)||ringGap(L).some(k=>grid[k])||L.in.some(k=>!grid[k]||grid[k].c)){L.on=false;return}
  if(L.b!==cur2){L.b=cur2;cur2.k=[null,null,{c:1,hot:0},{c:1,hot:0}]}}
function firstSongs(){ringLesson(gt());if(nu>2)return;if(nu<2){twists=[];hold=0}else if(!twists.nu){const room=w=>{const n=SECS.find(x=>x.a>w.a+.5);return Math.min(w.a+16*BAR,n?n.a:1e9,END-8*BAR)};const f=twists.find(w=>room(w)-w.a>=12*BAR);if(f){f.k='defuse';f.b=room(f)}twists=twists.filter(w=>w.k==='defuse');twists.nu=true}hold=0;darks=[]}
function planTwists(){twists=[];const slots=[];stretches().forEach((a,i)=>{const nq=SECS.find(x=>x.a>a+.5),end=Math.min(nq?nq.a:1e9,END-8*BAR),from=SECS.find(x=>x.drop===a);for(let t=a+(i?4:24)*BAR,k=0;t+6*BAR<=end;t+=24*BAR,k++)slots.push({a:t,b:Math.min(end,t+16*BAR),big:!k&&from&&from.kind!=='intro'&&from.drop-from.a>=12*BAR,v:loud(t,t+8*BAR)})});
  const vs=slots.map(x=>x.v).sort((x,y)=>x-y);
  slots.forEach((x,i)=>{const L=vs.length>1?vs.indexOf(x.v)/(vs.length-1):.5,used=twists.slice(-2).map(w=>w.k),W={double:1+3*L,defuse:x.b-x.a>=12*BAR?2:0,shift:x.big?4:1,third:(1+2*(1-L))*(lvl?2.5:1)};for(const k in W)if(used.includes(k))W[k]=0;
    let r=rp()*Object.values(W).reduce((p,q)=>p+q,0),k='third';for(const n in W)if(W[n]&&(k=n,(r-=W[n])<0))break;twists.push({a:x.a,b:k==='double'?Math.min(x.b,x.a+8*BAR):x.b,k})});
  // blackout: the room goes dark for the last bars before a drop, once or twice a song, and not always before the same one
  darks=[];const B=SECS.filter(x=>x.kind!=='intro'&&x.drop-x.a>=8*BAR).map(x=>[rp(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);B.slice(0,B.length>3?2:1).forEach((x,i)=>{if(i||B.length>1||rp()<.6)darks.push({a:x.drop-Math.min(7,(x.drop-x.a)/BAR/2)*BAR,b:x.drop})})}
const TWN={defuse:['DEFUSE','CLEAR THE BOMB BEFORE IT REACHES ZERO'],shift:['COLOUR SHIFT','SAME BLOCKS, NEW COLOURS EVERY 4 BARS'],double:['DOUBLE TIME','TWICE THE SPEED, TWICE THE POINTS'],third:['THIRD COLOUR','A THIRD COLOUR JOINS IN']};
function songBegin(){nu=store2.get('htb-new',4);grown=false;burnt=0;burntIn=[];lvl=RIVAL.n&&RIVAL.id===SONG.id?RIVAL.lv:nu<1?0:store2.get('htb-level',0)?1:0;goalMsg=-99;grace=0;bestChain=chains=chainPts=idle=0;landAt=landed;glowB=null;topOpen=encOn=encDone=false;coldN=enc=0;csA=-99;csN=csK=topN=capN=0;cap=3;bestHold=bestFree=fullBreak=goalDone=0;bestMult=1;bombFree=0;curSong=SONG;score=0;streak=0;bd=null;endFuse();starN=0;prevBest=best=bestOf(SONG);ghost=store2.get('htb-line4-'+KID(SONG.id),null);line=[];endTwist(true);{const same=RIVAL.n&&RIVAL.seed&&RIVAL.id===SONG.id,key='htb-tw-'+SONG.id,last=store2.get(key,'');for(let i=0;i<20;i++){deal(same?RIVAL.seed:1+Math.floor(Math.random()*1e9));planTwists();if(same||!twists.length||twists[0].k!==last)break}if(twists.length)store2.set(key,twists[0].k)}
  ringB=null;rowAt=rings=0;hardL=landed||0;rowN=null;fanned=false;sinceSpark=dealt=noSmall=0;queue=[newBlock(),newBlock(),newBlock()];climb=climbT=0;hold=0;held=rel=null;try{off=+(localStorage.getItem('htb9-off-'+SONG.id)||0)}catch(e){}$('lnv').textContent=(off>0?'+':'')+off+' ms'}
function saveLine(){if(score>0&&score>=best&&score>prevBest)store2.set('htb-line4-'+KID(curSong.id),line)}
// three goals a song, drawn from its name so they are always the same ones. Marks stay once earned
const GOAL={hold:[n=>`Clear ${n} squares in one hold`,[12,18,24],()=>bestHold],mult:[n=>`Reach ×${n}`,[6,7,8],()=>bestMult],full:[n=>n>99?'Fill every round of a breakdown':n>50?'Fill two thirds of a breakdown':'Fill a third of a breakdown',[33,66,100],()=>Math.round(100*fullBreak)],drops:[n=>n>99?'Set off every drop':n>50?'Set off two thirds of the drops':'Set off a third of the drops',[33,66,100],()=>Math.round(100*dropHits/Math.max(1,SECS.filter(x=>x.kind!=='intro').length))],free:[n=>`Clear ${n} squares in one pass, no hold`,[6,8,11],()=>bestFree],streak:[n=>`A streak of ${n}`,[12,20,32],()=>bestStreak]};
const goalsOf=s=>{let h=7;for(const c of s.id)h=(h*31+c.charCodeAt(0))>>>0;const rounds=s.secs.some(x=>x.kind==='break'),none=!s.secs.some(x=>x.kind!=='intro');/* a song with no drop: no goal about drops */return [h&1?'hold':'mult',none?(h&1?'mult':'hold'):rounds&&h&2?'full':'drops',h&4?'free':'streak']},goalGot=s=>{const v=store2.get('htb-goals2-'+s.id,0);return Array.isArray(v)?v:[0,0,0]},goalSum=s=>goalGot(s).reduce((a,x)=>a+x,0),goalAll=()=>SONGS.reduce((a,s)=>a+goalSum(s),0),goalRow=n=>'◆ '+n+' of 9';
function goalCheck(){const got=goalGot(SONG);let up=false;goalsOf(SONG).forEach((g,i)=>{const [,T,v]=GOAL[g],n=T.filter(x=>v()>=x).length;if(n>got[i]){got[i]=n;up=true}});if(up){const was=styles().length;store2.set('htb-goals2-'+SONG.id,got);goalMsg=gt();if(styles().length>was)show('NEW BLOCKS · '+STYLE[styles().length-1][0],'#ffe9a8',2200)}}
// looks for the blocks, earned with goals. Solids stay solid and rings stay rings
const STYLE=[['NEON',0],['GOLD EDGE',10],['VINYL',30],['MIRROR',60],['HOLOGRAM',110]],styles=()=>{const n=goalAll();return STYLE.filter(x=>n>=x[1])};let look=store2.get('htb-look',0);
const lookBtn=()=>{const b=document.createElement('button');b.id='look';b.className='extra';b.style.cssText='background:#1c140e;color:#eadfce;border:1px solid #3a2c20;font-size:15px;padding:10px 18px;margin:0 8px 8px 0';b.sync=()=>{const l=styles(),nx=STYLE[l.length];b.innerHTML=`Blocks: <b>${STYLE[Math.min(look,l.length-1)][0].toLowerCase()}</b>`+(nx?` <span style="color:#b9a994">next at ${nx[1]} ◆, you have ${goalAll()}</span>`:'')};b.sync();b.onclick=()=>{look=(look+1)%styles().length;store2.set('htb-look',look);b.sync()};$('set').addEventListener('click',b.sync);return b};
let goalMsg=-99;const goalList=(s,done)=>goalsOf(s).map((g,i)=>{const [name,T,v]=GOAL[g],k=goalGot(s)[i],x=Math.floor(v()),n=T[Math.min(2,k)];return `<div style="display:flex;gap:8px;text-align:left;padding:2px 0;color:${k===3?'#ffe08a':'#d8c4aa'}"><span style="white-space:nowrap;color:#ffe08a">${'◆'.repeat(k)}${'◇'.repeat(3-k)}</span><span>${name(n)}${done&&k<3&&x>0?` <b style="color:#fff3e2">${T[2]===100?x+'%':x+' / '+n}</b>`:''}</span></div>`}).join('');
function commit(){if(!curSong||line.length<4)return null;keep();saveLine();saveStars();grow(60);const x={s:curSong,lv:lvl,seed,score,stars:starsNow(),goals:goalSum(curSong),isBest:score>prevBest};results.push(x);return x}
function endTwist(all){if(tw&&tw.k==='third'&&grid){ // the third colour melts into its neighbours
    grid.forEach((o,k)=>{if(o&&o.c===2){let v=0;for(const [x,y] of[[1,0],[-1,0],[0,1],[0,-1]]){const n=at(k%N+x,((k/N)|0)+y);if(n&&n.c<2)v+=n.c?1:-1}o.c=v>0?1:v<0?0:rnd();o.hot=1}});for(const b of[cur2,...queue])b.k.forEach(o=>{if(o&&o.c===2)o.c=rnd()});scan()}
  if(all&&grid)grid.forEach(o=>{if(o)o.bomb=false});tw=null} // a bomb outlives its twist: up to v46 it vanished without a word
// defuse: a bomb counts down 24 beats from landing. Clear it any way you like; if it goes off it mixes up the blocks around it and costs some of the streak
const FUSE0=[24,16];let bombFree=0;
function bombTick(t){grid.forEach((o,k)=>{if(!o||!o.bomb)return;o.fuse=(o.fuse||0)+1;if(o.fuse<FUSE0[lvl])return;const c=k%N,r=(k/N)|0,[px,py]=cellXY(c,r);o.bomb=false;bombFree=t;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const n=at(c+x,r+y);if(n&&!n.lit){n.c=rnd();n.hot=1}}const m0=mult();streak=Math.max(0,streak-3);const m1=mult();rings2.push({x:px,y:py,life:1});boomAt={x:px,y:py,t};for(let i=0;i<26;i++)bits.push({x:px,y:py,vx:(Math.random()-.5)*620,vy:-120-Math.random()*380,c:i&1,life:.9+Math.random()*.4});show('BOOM · '+(m1<m0?`×${m0} TO ×${m1}`:'COLOURS MIXED'),'#ff8a6a',1300);shake=Math.max(shake,.6);bombQuiet();scan()});
  {const L=grid.reduce((a,o)=>o&&o.bomb?Math.min(a,FUSE0[lvl]-(o.fuse||0)):a,99);if(L===99)bombQuiet();else bombSound(L-1)}
  if((tw&&tw.k==='defuse'&&tw.b-t>7*BAR&&t-bombFree>BAR||nu>1&&rule()===2&&t-bombFree>10*BAR&&!quietSoon(t+3*BAR))&&!fuse&&![cur2,...queue].some(b=>b.k.some(o=>o&&o.bomb))&&!grid.some(o=>o&&o.bomb)&&cellsOf(queue[0]).length>1){const z=cellsOf(queue[0]),o=z[Math.floor(rm()*z.length)];o.spark=false;o.bomb=true}}
// a quiet part begins: the light stops, so a bomb could not be cleared any more. It is called off, and it says so
function callOff(t){let k=-1;grid.forEach((o,i)=>{if(o&&o.bomb){o.bomb=false;k=i}});for(const b of[cur2,...queue])b.k.forEach(o=>{if(o)o.bomb=false});bombQuiet();if(k>=0){bombFree=t;const [x,y]=cellXY(k%N,(k/N)|0);numPop={x,y,n:0,txt:'SAFE',life:1.2}}}
function defused(k){bombQuiet();const pts=Math.round(100*(lvl?HARD_PAY:1)*mult());score+=pts;bombFree=gt();const [x,y]=cellXY(k%N,(k/N)|0);rings2.push({x,y,life:1},{x,y,life:.8});show('DEFUSED · +'+pts,'#ffe9a8',1100);hits.push({t:gt(),c:1,k:1.6});hits.push({t:gt(),c:1,k:1.6})}
// colour shift: room and blocks turn to new colours together. Offsets that would make the pair red and green or the room a muddy yellow are skipped, and the blue room stays away from red
let hueT=0,hueA=0,hueI=-1,boomAt=null;
function shiftHue(t,dF){if(tw&&tw.k==='shift'){const i=Math.floor((t-tw.a)/(4*BAR));if(i!==hueI){hueI=i;const c=COL().map(x=>x.getHSL({}).h),near=(h,x)=>{const d=Math.abs(((h%1)+1)%1-x);return Math.min(d,1-d)<.09},swap=h=>{const f=(a,b)=>{const d=Math.abs((((a-b)%1)+1)%1);return Math.min(d,1-d)};return f(c[0]+h,c[1])<.13&&f(c[1]+h,c[0])<.13}, /* never a turn that makes the two colours change places (v48) */ok=h=>!swap(h)&&!near(c[0]+h,.17)&&!near(c[1]+h,.17)&&!((near(c[0]+h,0)&&near(c[1]+h,.35))||(near(c[1]+h,0)&&near(c[0]+h,.35)));const o=(worldAt(t)===4?[-.13,.07,-.07,.1]:[.3,.68,.17,.83,.4,.6]).filter(h=>Math.abs(h-hueT)>.1&&ok(h));hueT=o.length?o[Math.floor(rm()*o.length)]:hueT?0:.3;pulse[1]=1}}else{hueT=0;hueI=-1}
  hueA+=(hueT-hueA)*Math.min(1,dF*(CALM?1.5:9));if(Math.abs(hueA-hueT)<.002)hueA=hueT;comp.hue=hueA}
// ---- breakdowns come in rounds of 8 bars: build enough squares before a round ends and the drop gets stronger
// ---- the party grows: a streak of good sweeps fills the floor and turns the show up, one level at a time
const PARTY=[['WARM-UP',0],['GROOVE',3],['PEAK',7],['HANDS UP',12]],levelOf=n=>PARTY.reduce((a,x,i)=>n>=x[1]?i:a,0);let partyK=0,lastLv=0,lvDue=0;
// the party comes in waves: eight good sweeps at the top bring on eight bars of centre stage. One thing in the room takes over and the rest steps back,
// so the phone draws less, not more. Then the room settles at Peak and climbs again. Points and multiplier are untouched
// the top level has to be earned: it opens at ×7 and closes after four sweeps under ×6
const levelNow=()=>Math.min(topOpen?cap:2,levelOf(streak)),onStage=t=>t>=csA&&t<csA+8*BAR;
function goodSweep(t){const m=mult();if(m>=7){topOpen=true;coldN=0}else if(m>=6)coldN=0;else if(topOpen&&++coldN>=4){topOpen=false;coldN=0}if(levelNow()===3){if(!onStage(t)&&++topN>=8&&!fuse&&!quietSoon(t)){topN=0;csA=t;csN++;hits.push({t,c:1,k:1.4})}}else if(cap<3&&streak>=PARTY[3][1]&&++capN>=6)cap=3}
function party(t,dF,q){if(csA>0&&cap===3&&t>=csA+8*BAR){cap=2;capN=0;csA=-99;if(!q)hits.push({t,c:1,k:1.4})}const on=onStage(t)&&!q;csK+=((on?1:0)-csK)*Math.min(1,dF*(on?1.6:3));const l=levelNow();partyK+=(l-partyK)*Math.min(1,dF*1.4);if(l<lastLv)lastLv=l;if(l>lastLv&&!q&&t-blastT>1.8&&playing){lastLv=l;if(l===3)show(PARTY[l][0],'#ffe9a8',1300);else multPop=1;hits.push({t,c:1,k:1.4});pulse[1]=1;laserBoost=Math.max(laserBoost,.6);}}
// foil, not paper: small, some near and some far, it sinks at its own pace, sways and catches the light as it turns. Only for a star and the end of a song: at a drop it lay on top of the smoke and looked cheap (the user)
const shower=n=>{for(let i=0;i<n;i++){const z=.55+Math.random()**2*1.1;bits.push({x:VW*Math.random(),y:-10-VH*.45*Math.random(),vx:0,vy:(150+Math.random()*90)*z,z,w:(5+Math.random()*5)*(Math.random()<.5?1:-1),c:i&1,life:2.6+Math.random()*1.4,conf:.1+Math.random()*6})}};
let msgN=0,passSq=0,passUp=false,multPop=0,myPace=3,landAt=0,idle=0,passN=1,glowB=null,dropPts=0,liftPts=0,topOpen=false,coldN=0,enc=0,encOn=false,encDone=false,grace=0,csA=-99,csN=0,csK=0,topN=0,cap=3,capN=0,bestHold=0,bestChain=0,chains=0,chainPts=0,bestMult=1,bestFree=0,fullBreak=0,goalDone=0,rel=null,dealt=0,climb=0,climbT=0,hold=0,held=null,fresh=false,bd=null,fuse=null,blastT=-99,blastK=0,dropHits=0,dropAll=0,growG=0;
// a breakdown is for gathering: grow one joined patch of a single colour. Three sizes a round, each worth ×0.1 on the drop.
// A full patch lifts off at once and hangs over the stage until the drop; what is there at the end of a round goes up too, if it is big enough
// the drop is worth ×1 to ×2: each round adds its share as its patch grows, so the number is seen to rise with every block
const POWER=()=>bd?Math.round(10*(1+bd.R.reduce((a,R)=>a+(R.p||0),0)/bd.R.length))/10:1,power=POWER;
function planRounds(s,t){const bars=(s.drop-s.a)/BAR,n=Math.max(1,Math.round(bars/8)),len=(bars>=6?2:1)*BAR,R=[];let a=s.a;for(let j=n-1;j>=0;j--){const b=j?s.drop-8*BAR*j:s.drop-len,k=Math.min(1,Math.max(.55,(b-a)/BAR/8)),T=[13,21,29].map(x=>Math.round(x*k));R.push({b,T,need:T[2],lv:0,res:0,p:0});a=b}
  let k=0;while(k<n&&t>=R[k].b)R[k++].res=-1;return {s,R,k,len,hits:0}}
let patch={n:0,ks:[]},lifts=[],comps=[];
function findPatch(){comps=[];const seen=new Set();for(let k=0;k<N*M;k++){if(!grid[k]||seen.has(k))continue;const st=[k],ks=[],c=grid[k].c;while(st.length){const q=st.pop();if(seen.has(q))continue;seen.add(q);ks.push(q);const x=q%N,y=(q/N)|0;for(const [u,v] of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){const n=at(u,v);if(n&&n.c===c&&!seen.has(v*N+u))st.push(v*N+u)}}comps.push({n:ks.length,ks,c})}
  comps.sort((a,b)=>b.n-a.n);patch=comps[0]||{n:0,ks:[]}}
const flyUp=ks=>ks.forEach((k,i)=>{if(!grid[k]||lifts.length>90)return;const [x,y]=cellXY(k%N,(k/N)|0);lifts.push({x,y,c:grid[k].c,u:-.012*i,ph:i})});
// the last eight bars: everything pays double, at once. What is cleared gathers over the stage and bursts as the song ends (up to v44 it was paid a second time at the end, which nobody could follow)
function encore(t){const on=!encDone&&!calm(t)&&t>END-8*BAR&&!coach;if(on&&!encOn){encOn=true;enc=0;lifts=[];show('LAST 8 BARS · DOUBLE POINTS','#ffe9a8',1900);hits.push({t,c:1,k:1.6})}if(encOn&&t>END-1.6){encOn=false;encDone=true;const pts=Math.round(15*sq.length*Math.min(4,mult()));score+=pts;enc+=pts;if(enc){keep();wipe(mark);settle();show('DOUBLE POINTS · +'+enc,'#ffe9a8',1500)}lifts=[];throwCubes(.7);blastT=t;blastK=.6;boom=CALM?.3:.9;wave=1;pulse=[1,1,1];shower(80)}}
function liftPatch(){const ks=new Set(patch.ks),n=sq.filter(([c,r])=>ks.has(r*N+c)&&ks.has(r*N+c+1)&&ks.has((r+1)*N+c)&&ks.has((r+1)*N+c+1)).length;{const v=Math.max(n,Math.round(ks.size/3)),kept=Math.min(Math.floor(v/2),Math.max(0,24-store)),pts=Math.round(11*(v-kept)*mult()*power()*ease());store+=kept;score+=pts;liftPts+=pts;numPop={x:VW/2,y:BY+S*M*.42,n:pts,txt:'',life:1.1}} // half is paid at once, half waits for the drop, never more than 24 squares of it: one drop must not decide a song
  let i=0;for(const k of ks){const [x,y]=cellXY(k%N,(k/N)|0);lifts.push({x,y,c:grid[k].c,u:-.012*i++,ph:i});grid[k]=null}pulse=[1,1,1];laserBoost=Math.max(laserBoost,.6);hits.push({t:gt(),c:1,k:1.6});rings2.push({x:VW/2,y:BY+S*M*.5,life:1});settle()}
function rounds(t,q){if(!bd||bd.s!==q)bd=planRounds(q,t);
  while(bd.k<bd.R.length){const R=bd.R[bd.k],last=bd.k===bd.R.length-1;R.p=Math.max(R.p,Math.min(1,Math.max(0,(patch.n-4)/(R.T[2]-4))));let up=0;while(R.lv<3&&patch.n>=R.T[R.lv]){R.lv++;up++}
    if(up){R.res=1;bd.hits+=up/3;score+=up*50;keep();if(R.lv===3){bd.full=(bd.full||0)+1;fullBreak=Math.max(fullBreak,bd.full/bd.R.length);if(power()===2)hold=Math.min(1,hold+.25)}pulse=[1,1,1];laserBoost=Math.max(laserBoost,.5);hits.push({t,c:1,k:1.2+.2*R.lv})}
    if(patch.n>=R.T[2]&&t<q.drop-bd.len-BAR)liftPatch();
    if(t<R.b)break;if(!R.res)R.res=-1;else if(!last&&patch.n>=R.T[0])liftPatch();bd.k++;findPatch()}
  if(!fuse&&t>=q.drop-bd.len&&t<q.drop){fuse={s:q,keep:cur2,t0:t,hit:null,wait:false,at:0,no:0};cur2={k:[0,1,1,0].map(c=>({c,hot:0})),c:3,r:0,y:0,x:3,wait:0};bigMsg=null}}
// ---- the drop is yours: flick the glowing block down as it lands
const DROP_OK=.26,DROP_TOP=.11; // seconds either side; a flick takes about .05 s to be seen as one
function endFuse(){if(!fuse)return;const b=fuse.keep;fuse=null;b.c=Math.min(6,b.c);b.wait=0;cur2=b;enter(b)}
// swipe the waiting block down any time: it lands, loads, and goes off with the music. Right on the drop pays a little more
function fireFuse(){if(fuse.hit!==null)return;const t=gt(),e=t-fuse.s.drop-.05;
  fuse.e=e;fuse.at=t;store2.set('htb-swipes',store2.get('htb-swipes',0)+1);fuse.hit=Math.abs(e)<=DROP_TOP?2:e<=DROP_OK?1:0;if(e<-DROP_TOP){show('LOADED','#ffe9a8',900);pulse[2]=1.2;shake=Math.max(shake,.3)}if(fuse.wait)detonate(fuse.s)}
let jetsF=[],jets2=[],hits=[],lastPh=null,grid,cur2,queue,mark,sq,lastE8,lastB,fallAcc,streak,score,best=0,bestSweep,bestDrop,bestStreak,landed,cleared,swept,sweepN,store,sinkY,drops,bits=[],rings2=[],pulse=[0,0,0],fire=0,fireN=0,fireK=1,shake=0,wasQuiet=false,sinceSpark,noSmall=0,numPop=null,slam=0,boom=0,fallId,beamsL=[];
const at=(c,r)=>r>=0&&r<M&&c>=0&&c<N?grid[r*N+c]:null;
const calm=t=>{const s=quietPart(t);return s&&s.kind!=='intro'?s:null};
const rnd=()=>Math.random()<.5?0:1;
// tension and release, as in the music: from 8 bars before a quiet part until its drop the pieces are mixed and take care; for 8 bars after a drop (or a new room) they are generous, mostly one colour, so the big clears come while the music is at its fullest.
// Never announced, never faster. Each piece has its own dice, so a friend's pieces stay in step
const tense=t=>SECS.some(x=>x.kind!=='intro'&&t>=x.a-8*BAR&&t<x.drop),lastTurn=t=>Math.max(-1e9,...SECS.map(x=>x.drop).filter(x=>x<=t),...roomTurns().filter(x=>x<=t)),easy=t=>!coach&&!lvl&&t-lastTurn(t)<6*BAR; // 6 bars of dealing: three pieces are always waiting in line
function free(b){if(!b||coach)return;const z=b.k.filter(Boolean);if(z.some(o=>o.c===2))return;const u=dice((seed^Math.imul((b.n||0)+1,0x85EBCA6B))>>>0)();if(u<.62)z.forEach(o=>o.c=z[0].c);else if(z.length===4){b.k[1].c=b.k[0].c;b.k[2].c=b.k[3].c=1-b.k[0].c}}
function newBlock(){const b=rawBlock();b.n=dealt;if(easy(gt()))free(b);return b}
function rawBlock(){const rb=dice((seed^Math.imul(dealt+1,0x9E3779B1))>>>0);rb();const p=Math.min(1,dealt++/(DUR*.6)),tn=!coach&&(tense(gt())||lvl&&rb()<.5),f=()=>rb()<.5?0:1;let k;do k=[f(),f(),f(),f()];while((rb()<(tn?0:.35*(1-p))&&k[0]!==k[1]&&k[0]===k[3]&&k[1]===k[2])||(k.every(c=>c===k[0])&&rb()<(tn?.9:.75*Math.max(0,p-.4)))); // the blocks get trickier through a song, never faster: more chequers, fewer of one colour
  const d=[rb(),rb(),rb(),rb()],u=rb(),u2=rb();if(tw&&tw.k==='third'&&d[0]<.62){const a=d[1]<.5?0:1;k=k.map(c=>c===a?2:c)}
  const b={k:k.map(c=>({c,hot:0})),c:3,r:-2,y:-2,x:3,wait:0};if(++sinceSpark>=(grid&&rule()===3?5:11)&&d[2]<.4){sinceSpark=0;if(nu>2)b.k[Math.floor(d[3]*4)].spark=true}
  // about one piece in five is a small one, in every room alike: two blocks or a corner of three, and very rarely a single star. Never two running, never more than nine big ones between them, none at the start or in the lesson
  if(coach||dealt<8){noSmall=0;return b}
  if(++noSmall<2||(u>.25&&noSmall<10))return b;noSmall=0;
  if(u2<.07&&dealt>20&&nu>2){b.k=[null,null,{c:b.k[2].c<2?b.k[2].c:0,hot:0,spark:true},null]}else if(u2<.53)b.k=[null,null,b.k[2],b.k[3]];else b.k[1]=null;return b}
const cellsOf=b=>b.k.filter(Boolean);
// cells of a block: 0 top left, 1 top right, 2 bottom left, 3 bottom right
const clash=(c,r,k=cur2.k)=>{for(let i=0;i<4;i++){if(!k[i])continue;const x=c+(i&1),y=r+(i>>1);if(x<0||x>=N||y>=M||at(x,y))return true}return false};
const enter=b=>{const ok=grid&&![0,1].some(r=>at(b.c,r)||at(b.c+1,r));b.r=ok?0:-2;b.y=ok?-.6:-2;fallAcc=ok?-2:0};
function next(){cur2=queue.shift();queue.push(newBlock());enter(cur2);if(coach)coachDeal()}
// ---- the first 20 seconds teach the game while the music plays: slide, turn, drop, make a square. The block waits until each move is made
const LEARN=[['SLIDE','to move the block'],['TAP','to turn it'],['SWIPE DOWN','to drop it'],['MAKE A SQUARE','Four of one colour. Drop it where it glows'],['THE LIGHT CLEARS IT','It crosses in time with the music'],['YOU’VE GOT IT','']];
let coach=qs.get('learn')==='1'||(!store2.get('htb-learned',false)&&!Object.keys(localStorage).some(k=>/^htb-best\d?-/.test(k)))?{i:0,at:0,c:3,k:null,clr:0,shown:-1}:null;
if(coach&&qs.get('learn')!=='1'&&store2.get('htb-new',-1)<0){store2.set('htb-new',0);nu=0}
const coachEl=document.createElement('div');coachEl.id='coach';coachEl.innerHTML='<i></i><b></b><span></span><button>Skip</button>';$('game').appendChild(coachEl);coachEl.querySelector('button').onclick=()=>coachEnd();
function coachDeal(){coach.hand=false;const f=coach.i<3?[0,1,0,1]:coach.k;if(!f||coach.i>3)return;cur2.k=f.map(c=>({c,hot:0}));if(coach.i<3)cur2.r=cur2.y=3}
// half a square lies on the floor, off to the right: the block has to be moved there
function coachHalf(a){grid.fill(null);for(const c of[5,6])grid[(M-1)*N+c]={c:a,hot:.6};settle();coach.c=5;coach.k=[1-a,1-a,a,a]}
function coachStep(i){coach.i=i;coach.at=now()}
function coachLand(b){if(coach.i>3)return;const [p,q]=b.k;coach.c=b.c;const a=(p||q||cellsOf(b)[0]).c;/* missed twice: a block of one colour is a square wherever it lands *//* a square that made itself teaches nothing (v48): the board is cleared and it asks again */if(coach.i===3&&!coach.hand){coach.idle=true;coach.miss=0;coachHalf(a);coach.shown=-1;coachStep(3);return}else{coach.idle=false;if(coach.i===3&&!sq.length)coach.miss=(coach.miss||0)+1;else if(coach.i===3)coach.gift=(coach.miss||0)>1&&!coach.gift?1:2}coach.k=p&&q&&p.c===q.c&&(coach.miss||0)<2?[1-a,1-a,a,a]:[a,a,a,a];coach.clr=cleared;coach.shown=-1;coachStep(sq.length?4:3)}
function coachEnd(){if(top()<M-4){grid.fill(null);settle()}coach=null;coachEl.style.display='none';store2.set('htb-learned',true)}
// the swipe that sets off a drop, asked for in plain words every time. The second line says what it does until the player has done it a few times
const swipeEl=document.createElement('div');swipeEl.id='swipe';swipeEl.innerHTML='<i></i><b>SWIPE DOWN</b><span></span>';$('game').appendChild(swipeEl);let swipeOn=false;
function swipeFrame(){const on=!!(fuse&&fuse.hit===null&&!fuse.wait&&playing&&!over&&!$('panel').classList.contains('on'));if(on===swipeOn)return;swipeOn=on;swipeEl.style.display=on?'block':'none';if(on)swipeEl.children[2].textContent=store2.get('htb-swipes',0)<6?'Blow up the whole board on the drop':''}
const holdEl=document.createElement('button');holdEl.id='hold';holdEl.innerHTML='HOLD<small>the light</small>';$('game').appendChild(holdEl);holdEl.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();held?held.go||letGo():holdLight()});let holdOn=0;
function holdFrame(){const on=held&&playing&&!over?held.go?3:top()<=M-8?2.5:2:canHold()?1:0;holdEl.classList.toggle('hot8',on===2.5);if(on===3){const l='GOING<small>in '+Math.max(1,Math.ceil(held.b-beatAt(gt())))+'</small>';if(holdEl.innerHTML!==l)holdEl.innerHTML=l}if(on===holdOn)return;holdOn=on;holdEl.style.display=on?'block':'none';if(on&&on<3)holdEl.innerHTML=on===2.5?'LET GO<small>too high soon</small>':on===2?'LET GO<small>or keep building</small>':'HOLD<small>the light</small>';holdEl.classList.toggle('go2',on===2||on===2.5)}
function coachFrame(t,q){swipeFrame();holdFrame();if(!coach)return;const hide=!playing||over||fuse||$('panel').classList.contains('on');coachEl.style.display=hide?'none':'block';if(hide)return;
  if(coach.i===4&&(q||cleared>coach.clr||now()-coach.at>9000))coachStep(5);if(coach.i===5&&coach.gift===1){/* that one was a gift: now one of your own */coach.miss=0;coach.gift=3;coachHalf(rnd());coach.shown=-1;coachStep(3);cur2.c=3;cur2.r=cur2.y=0;coachDeal()}if(coach.i===5&&now()-coach.at>1600)return coachEnd();
  if(coach.shown!==coach.i){coach.shown=coach.i;coachEl.className='s'+coach.i;coachEl.children[1].textContent=LEARN[coach.i][0];coachEl.children[2].textContent=coach.i===3&&coach.idle?'Your turn: slide it to the glow, then swipe down':coach.i===3&&coach.gift===3&&!coach.miss?'Well done. Now one of your own':coach.i===3&&coach.miss?'Not yet: put the same colours together':LEARN[coach.i][1]}}
LAB.reset=()=>{lastLv=partyK=0;fuse=bd=null;blastT=psyAt=-99;dropHits=dropAll=0;growG=0;jets2=[];jetsF=[];hits=[];lastPh=null;lifts=[];patch={n:0,ks:[]};grid=Array(N*M).fill(null);queue=[];mark=new Set();sq=[];lastE8=null;lastB=lastC=null;streak=0;score=0;bestSweep=bestDrop=bestStreak=landed=cleared=swept=0;sweepN=0;store=0;sinkY=0;drops=[];fire=0;fallId=0;beamsL=[];wasQuiet=false;songBegin();next()};
LAB.reset();
const keep=()=>{if(score>best){best=score;try{localStorage.setItem('htb-best4-'+KID(SONG.id),best);localStorage.setItem('htb-seed-'+KID(SONG.id),seed)}catch(e){}}};
// every single-colour 2x2 is marked; a spark inside one also marks all its colour that touches it
function scan(){sq=[];const m=new Set();for(let r=0;r<M-1;r++)for(let c=0;c<N-1;c++){const a=at(c,r);if(!a)continue;const b=at(c+1,r),d=at(c,r+1),e=at(c+1,r+1);if(b&&d&&e&&a.c===b.c&&a.c===d.c&&a.c===e.c){sq.push([c,r]);for(const k of[r*N+c,r*N+c+1,(r+1)*N+c,(r+1)*N+c+1])m.add(k)}}
  for(const k of[...m])if(grid[k].spark){const st=[k],col=grid[k].c,seen=new Set();while(st.length){const q=st.pop();if(seen.has(q))continue;seen.add(q);m.add(q);const c=q%N,r=(q/N)|0;for(const [x,y] of[[c+1,r],[c-1,r],[c,r+1],[c,r-1]]){const n=at(x,y);if(n&&n.c===col)st.push(y*N+x)}}}
  for(const k of m)if(!mark.has(k))grid[k].hot=1;mark=m;ringDue=true;findPatch();lookAhead()}
function settle(){for(let c=0;c<N;c++){let w=M-1;for(let r=M-1;r>=0;r--){const o=grid[r*N+c];if(!o)continue;if(w!==r){o.fell=fallId;grid[w*N+c]=o;grid[r*N+c]=null;o.dy=(o.dy||0)+(w-r)}w--}}scan()}
const top=()=>{for(let r=0;r<M;r++)for(let c=0;c<N;c++)if(at(c,r))return r;return M};
function burst2(k,n=5){const [x,y]=cellXY(k%N,(k/N)|0),c=grid[k].c;for(let i=0;i<n;i++){const a=Math.random()*6.28,v=60+Math.random()*220;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,c,life:1})}}
function wipe(keys){const a=[...keys];a.forEach(k=>{if(grid[k]){if(grid[k].bomb)defused(k);if(dying.length<110)dying.push({k,c:grid[k].c,life:1,h:grid[k].h});burst2(k,a.length>30?3:8);grid[k]=null}});if(bits.length>260)bits.splice(0,bits.length-260)}
// ---- chain reactions: blocks that fall into new squares after a clear are marked with the pass they belong to. At the end of the pass a second glow runs back
// and clears just those, for ×2; what falls into place after that goes at ×3, then ×4. It counts with the pass for the climb. Nothing to time: it is all in how the stack was built
const quadAt=([c,r])=>[grid[r*N+c],grid[r*N+c+1],grid[(r+1)*N+c],grid[(r+1)*N+c+1]],CHAIN=[3,4,5];
function fallMark(go,g){const was=sq.map(quadAt);fallId++;go();settle();for(const s of sq){const Q=quadAt(s);if(Q.some(o=>o.fell===fallId)&&!was.some(B=>B[0]===Q[0]&&B[1]===Q[1]&&B[2]===Q[2]&&B[3]===Q[3]))Q.forEach(o=>{o.ch=g})}}
// a clear is worth a touch more to a relaxed player, who has fewer blocks to make it with. Up to v46 this went from ×1.9 down to ×.85, and a good player cleared half as much again for no more points
const ease=()=>(lvl?HARD_PAY:1)*Math.min(1.2,Math.max(1,Math.pow(3/Math.max(.5,myPace),.4)));
// what would fall into a new square if everything marked now were cleared: worked out only when the board changes, and outlined before it happens
let ahead=[];const lookAhead=()=>{ahead=[];if(!sq.length)return;const G=grid.map((o,k)=>o&&!mark.has(k)?{c:o.c,k}:null);let fell=false;for(let c=0;c<N;c++){let w=M-1;for(let r=M-1;r>=0;r--){const v=G[r*N+c];if(!v)continue;if(w!==r){G[r*N+c]=null;G[w*N+c]=v;v.f=true;fell=true}w--}}if(!fell)return;
  const l=new Set();for(let r=0;r<M-1;r++)for(let c=0;c<N-1;c++){const Q=[r*N+c,r*N+c+1,(r+1)*N+c,(r+1)*N+c+1].map(i=>G[i]);if(Q.every(v=>v&&v.c===Q[0].c)&&Q.some(v=>v.f))for(const v of Q)l.add(v.k)}ahead=[...l]};
const chained=g=>sq.filter(s=>quadAt(s).every(o=>o.ch===g&&!o.lit&&!(ringB&&ringB.all.has(o))));
function startGlow(k){const g=k?glowB.g:passN;if(!k)passN++;glowB=k<3&&chained(g).length&&!calm(gt())?{g,k,t:gt()}:null;if(glowB)bestChain=Math.max(bestChain,k+1)}
function glowStep(t,q){if(!glowB)return;if(q||over||t<glowB.t-1){glowB=null;return}if(t-glowB.t<SPB)return;const {g,k}=glowB,S0=chained(g),n=S0.length;if(!n){glowB=null;return}
  const ks=new Set();for(const [c,r] of S0)for(const i of[r*N+c,r*N+c+1,(r+1)*N+c,(r+1)*N+c+1])ks.add(i);const pts=Math.round(10*n*(1+Math.min(n,12)/4)*mult()*CHAIN[k])*(encOn?2:1);score+=pts;passSq+=n;if(!passUp&&streak>=5&&climb<4){climb++;passUp=true;multPop=1}hold=Math.min(1,hold+(held?0:1.5*n/HOLD));chainPts+=pts;chains++;if(encOn){enc+=pts;flyUp([...ks])}cleared+=n;climbT=0;
  fallMark(()=>wipe(ks),g);numPop={x:VW/2,y:BY+S*Math.max(1.4,Math.min(M*.42,top()-1.1)),n:pts,txt:'CHAIN',life:1.25};pulse=[1,1,1];laserBoost=Math.max(laserBoost,.5+.25*k);hits.push({t,c:k&1,k:1.2+.4*k});jumpK=.45+.4*k;jumpT=t;rings2.push({x:VW/2,y:BY+S*M*.6,life:1});keep();startGlow(k+1)}
// ---- encircling: three or more blocks of one colour fully closed in by the other, and both go. No gaps, corners included (the user's rule); the walls and the floor count, or it would come less than once a song.
// It is seen the moment the last block lands. Then a light runs round the ring, faster and faster, in time with a snare roll that speeds up with it: 2, 4 and 6 hits in
// three beats (`ROLL`, in beats before the smoke). The song plays on under it and dips for the last quarter beat; the line is closed, everything waits, and it all goes on the beat.
// Not in quiet parts, and not while the light is held. The user chose every part of this by ear (rounds 71 to 74 of sounds/). A ring of any size shares the same steps
// two versions: the one of v46 starts a quarter beat early, so its loud hits fall between the beats; the other has every hit on the grid (2, 4 and 5: the last one is left out, that is the gap). ONGRID chooses, and waits for the user, who hears both on sounds/ first
const ONGRID=false,ROLL=ONGRID?[-3,-2.5,-2,-1.75,-1.5,-1.25,-1,-5/6,-4/6,-3/6,-2/6]:[-3.25,-2.75,-2.25,-2,-1.75,-1.5,-1.25,-1.25+1/6,-1.25+2/6,-.75,-.75+1/6,-.75+2/6],LOUD=ONGRID?[1,1,1,0,1,0,1,0,0,1,0]:[1,1,1,0,1,0,1,0,0,1,0,0],RN=ROLL.length;
const RING_IN=3; // what it pays grows with what is inside: three blocks, mostly luck, pay half of what they did up to v46; six pay the same, more pay more
function findRing(){const seen=new Set();let best=null;for(let i=0;i<N*M;i++){if(!grid[i]||seen.has(i))continue;const col=grid[i].c,q=[i],g=new Set([i]),nb=new Set();let open=false;
  while(q.length){const k=q.pop(),r=(k/N)|0,c=k%N;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){if(!x&&!y)continue;const R=r+y,C=c+x;if(C<0||C>=N||R>=M)continue;const z=R*N+C,o=R<0?null:grid[z];if(!o)open=true;else if(o.c===col){if(!g.has(z)){g.add(z);q.push(z)}}else nb.add(z)}}
  g.forEach(x=>seen.add(x));const n=g.size+nb.size;if(open||g.size<RING_IN||!nb.size||best&&n<=best.n)continue;const a=[...nb];if(a.some(z=>grid[z].c!==grid[a[0]].c))continue;
  const v=new Set([a[0]]),st=[a[0]];while(st.length){const k=st.pop();for(const z of a)if(!v.has(z)&&Math.abs(((z/N)|0)-((k/N)|0))<2&&Math.abs(z%N-k%N)<2){v.add(z);st.push(z)}}if(v.size===nb.size)best={n,core:[...g],rim:a}}return best}
function ringStep(t,bt,q){if(roll&&!ringB)rollQuiet();if(q||fuse){ringB=null;return}if(ringDue&&!ringB&&!held&&!rel&&!coach&&t>T0){ringDue=false;const f=nu&&findRing();if(f){const mx=f.core.reduce((a,k)=>a+k%N,0)/f.core.length,my=f.core.reduce((a,k)=>a+((k/N)|0),0)/f.core.length,an=k=>Math.atan2(((k/N)|0)-my,k%N-mx);f.rim.sort((a,b)=>an(a)-an(b));
    ringB={n:f.n,rim:f.rim.map(k=>grid[k]),core:f.core.map(k=>grid[k]),b:Math.ceil(bt-ROLL[0]-.05)};ringB.all=new Set([...ringB.rim,...ringB.core]);rollGo(ringB.b-bt)}}
  if(!ringB)return;const B=ringB,x0=bt-B.b,L=B.rim.length;if(x0<ROLL[0]-1.6){ringB=null;return}{let j=-1;while(j<RN-1&&x0>=ROLL[j+1]-1e-6)j++;const at=i=>L*i/RN,w=j<0?0:Math.min(1,(x0-ROLL[j])/((j<RN-1?ROLL[j+1]:0)-ROLL[j])*3);B.u=j<RN-1?-1:Math.min(1,(x0-ROLL[RN-1])/-ROLL[RN-1]);B.n=j<0?0:at(j)+(at(j+1)-at(j))*w;B.rim.forEach((o,i)=>{o.hot=j>=0&&i<at(j+1)-1e-6?1:Math.max(o.hot||0,.3)});if(B.u>0)B.core.forEach(o=>o.hot=1)}if(x0<0)return;
  ringB=null;const ks=new Set();grid.forEach((o,k)=>{if(o&&B.all.has(o))ks.add(k)});if(ks.size<4){rollQuiet();return}rollDone();const pts=Math.round(B.core.length*B.all.size*mult()*ease())*(encOn?2:1),c=CALM?.3:1,[x,y]=cellXY([...ks].reduce((a,k)=>a+k%N,0)/ks.size,[...ks].reduce((a,k)=>a+((k/N)|0),0)/ks.size);score+=pts;if(encOn){enc+=pts;flyUp([...ks])}cleared+=Math.round(B.all.size/4);if(!held)hold=Math.min(1,hold+B.all.size/4/HOLD);grace=Math.max(grace,1);rings++;
  fallMark(()=>wipe(ks),passN);if(!grid.some(o=>o&&o.lit))grid.lit=grid.bonus=0;rings2.push({x,y,life:1},{x,y,life:.8});hits.push({t,c:1,k:2*c});cannons(t,1);boom=Math.max(boom,.7*c);shake=Math.max(shake,.35*c);pulse=[1,1,1];laserBoost=Math.max(laserBoost,.7);show('ENCIRCLED · +'+pts,'#ffe9a8',1200);keep()}
// the sweep has passed the end of a lit group: it goes
function flush(){const ks=[];grid.forEach((o,k)=>{if(o&&o.lit)ks.push(k)});if(!ks.length)return;const n=grid.lit||1;grid.lit=0;sweepN+=n;cleared+=n;const extra=grid.bonus||0;grid.bonus=0;const extraT=extra||encOn?'×2':'';const col=grid[ks[0]].c&1,x=ks.reduce((a,k)=>a+k%N,0)/ks.length;const [px,py]=cellXY(x,ks.reduce((a,k)=>a+((k/N)|0),0)/ks.length);
  if(encOn)flyUp(ks);for(const k of ks)if(grid[k])passCol[grid[k].c]++;fallMark(()=>wipe(ks),passN);const m=mult();{const pay=Math.round(10*(n+extra)*(1+Math.min(n,12)/4)*m*ease())*(encOn?2:1);if(encOn)enc+=pay;score+=pay}numPop={x:px,y:py,n:sweepN,txt:extraT,life:1};pulse[1]=1;laserBoost=Math.max(laserBoost,Math.min(1,.2+n*.09));flash=Math.max(flash,Math.min(.09,.012*n));beamsL.push({x:(x-3.5)/3.5,c:col,k:Math.min(1.6,.5+n*.13),life:1});keep()}
// two rooms play a little differently: bombs turn up in room 2, more stars in room 3. Nothing else depends on the room (up to v44 each paid a hidden bonus; nobody could play for it)
function rule(){return coach||tw||calm(gt())||encOn?-1:worldAt(gt())}
// double time: the light crosses in 4 beats. An empty crossing only counts every other time
const dbl=()=>!!(tw&&tw.k==='double');let dblN=0;
// the climb: past ×4 the multiplier only grows on big sweeps, and slips back when they stop
// what a step asks for: 3, 5, 6 and 8 squares, less for a relaxed player (1.1, 1.5, 2 and 2.6 for every block landed between two passes of the light, never under 2). Being quick never makes it harder: up to v46 it did, to 5, 7, 9 and 12
const TOPR=[3,5,6,8,8],PERB=[1.1,1.5,2,2.6,2.6];const rung=i=>Math.max(2,Math.min(TOPR[i],Math.round(myPace*PERB[i])));
const mult=()=>CLEAR[Math.min(CLEAR.length-1,streak)]+(streak>=5?climb:0);
function climbUp(n){if(streak<5||n<rung(climb))return false;climbT=0;const was=climb;climb=Math.min(4,climb+(n>=12?2:1));return climb>was}
// hold the light: good play fills a meter; one press parks the light for 12 to 20 beats, until the music comes round, and then it crosses a full board
const HOLD=26,PAY=[[5,1.2],[7,1.3],[10,1.4],[16,1.6],[22,1.8],[30,2]],
 holdPay=n=>PAY.reduce((a,x)=>n>=x[0]?x[1]:a,1);
const quietSoon=t=>SECS.some(x=>x.a>t&&x.a-t<5*BAR)||t>END-10*BAR;
function letGo(){if(!held)return;held.b=Math.min(held.b,Math.ceil((beatAt(gt())+.35)/N)*N);held.go=true;holdOn=-1}
// from the moment you let go until the light has crossed nothing can be lost: a piece without room waits at the top
const safe=()=>!!(rel||held&&held.go);
const canHold=()=>hold>=1&&sinceDropF(gt())>2*BAR&&!quietSoon(gt())&&!rel&&!held&&playing&&!over&&!fuse&&!coach&&nu>2&&!dbl()&&!calm(gt());
function holdLight(){if(!canHold())return;flush();if(sweepN)endSweep();const b=beatAt(gt());hold=0;rowN=null; /* no row is promised while the light is held */held={a:b,b:Math.ceil((b+24)/N)*N};store2.set('htb-holds',store2.get('htb-holds',0)+1);pulse[1]=1;hits.push({t:gt(),c:1,k:1.2})}
// ---- a clear answers like a DJ at the mixer: 1 = the lights flick once, 2 = the colour drains for two beats, 4 = the lights chop for four beats and the room slams back on.
// Seen (and heard) only; the music plays on. Long ones are rare on purpose, or a good player would sit in a dark room: a big one every 32 beats at most, a middle one every 16. Never more than three flashes a second
let dj=null,djLast=-99,djLog=[],wave=0;
let passCol=[0,0,0]; // what colour this pass cleared: the lasers take it
const djL=(n,b)=>n>=8&&b-djLast>=32&&!dbl()?4:n>=4&&b-djLast>=16?2:1;
function djGo(n){const cl=passCol.indexOf(Math.max(...passCol));passCol=[0,0,0];const t=gt(),b=Math.round(beatAt(t));if(calm(t)||fuse||t>=blastT&&t-blastT<2*BAR||t<T0||darks.some(d=>t>d.a-2*SPB&&t<d.b)||roomTurns().some(x=>x>t-SPB&&x-t<6*SPB)||SECS.some(x=>x.a>t-SPB&&x.a-t<6*SPB)||t>END-6*SPB)return;if(b<djLast-1)djLast=-99;
  const L=djL(n,b);if(L>1)djLast=b;dj={t:T0+b*SPB,L,hit:false,c:cl};djLog.push([b,L,n]);if(djLog.length>200)djLog.shift();}
function djShow(t){comp.sat=1;if(!dj)return;const u=(t-dj.t)/SPB,L=dj.L,c=CALM?.35:1;if(u<-2||u>L+4||calm(t)){dj=null;return}
  if(u<L){if(L===1){if(!CALM)comp.exposure*=u<.5?.35:1.2}else if(L===2||CALM){const s=Math.min(1,Math.max(0,u)*(CALM?1:8))*Math.min(1,(L-u)*(CALM?1:20));if(L===2)comp.exposure*=1-(CALM?.45:.9)*s;else{comp.sat=1-.55*s;comp.exposure*=1-.5*s*c}}else{const off=u<1?u>=.5:u<3?u>=1.5:u*2%1>=.5;comp.exposure*=off?.08:1.15; /* back on at 1, 3, 3.5 and 4: one long dark, then quicker */comp.sat=1-.5*Math.min(1,Math.max(0,u)/3)}return}
  if(!dj.hit){dj.hit=true;if(L>1){hits.push({t,c:1,k:(L===4?2.2:2)*(CALM?.2:1)});boom=Math.max(boom,(L===4?.9:.7)*c);if(L===4){blastT=t;blastK=.5*c;throwCubes(.45*c);shake=Math.max(shake,.4*c)}}}comp.exposure*=1+(L===4?.7:L===2?.45:.15)*c*Math.exp(-(u-L)*2.2)}
// 4 to 7 squares: the room goes black and a fan of lasers in the colour you cleared opens from the stage, a step every half beat, until the lights slam back on
const FAN=13;function djFan(t,cols,kick){if(!dj||dj.L!==2)return;const u=(t-dj.t)/SPB,k=(u<0?0:u<2?1:Math.exp(-(u-2)*1.5))*(CALM?.45*Math.min(1,Math.max(0,u)*1.5):1);if(k<.05)return;
  const h=u*2,open=u>=2?1:CALM?u/2:(Math.floor(h)+Math.min(1,h%1*3))/4,x=VW/2,y=BY+S*4.4,c1=cols[dj.c],c2=cols[dj.c?0:1];
  for(let i=0;i<FAN;i++){const a=-Math.PI/2+(i/(FAN-1)*2-1)*(.5+1.85*open)+Math.sin(u*2.2+i)*.04,cs=Math.cos(a),sn=Math.sin(a);{const q=Math.min(VW/2/Math.max(.01,Math.abs(cs)),(sn<0?y:VH-y)/Math.max(.01,Math.abs(sn)))+S;lz(5,x+cs*S*.5,y+sn*S*.5,x+cs*q,y+sn*q,S*.36,k*(.75+.35*kick),0,i%4===2?c2:c1)}}lz(1,x-.5,y,x+.5,y,S*.95,k,S*2,c1)}
function endSweep(){flush();const n=sweepN,dl=Math.max(0,landed-landAt);landAt=landed;if(n)grace=0;let relT='';const big=!!rel,k0=big&&holdPay(n)>1;if(rel){const k=holdPay(n),was=bestHold;grace=1;bestHold=Math.max(bestHold,n);if(k>1){const b=Math.round((score-rel.s)*(k-1));score+=b;streak+=k>=1.6?2:k>=1.4?1:0}const rec=store2.get('htb-hold-'+SONG.id,0);relT=n?`HELD ${n}`+(k>1?` · PAYS ×${k}`:n>rec&&rec?' · YOUR RECORD':rec?` · RECORD ${rec}`:''):'';if(n>store2.get('htb-hold-'+SONG.id,0)){store2.set('htb-hold-'+SONG.id,n)}rel=null}if(!fanned&&n)djGo(n);fanned=false;passCol=[0,0,0];if(n){if(n>1||streak<7)streak++;goodSweep(gt());bestMult=Math.max(bestMult,mult());if(!big)bestFree=Math.max(bestFree,n);bestStreak=Math.max(bestStreak,streak);bestSweep=Math.max(bestSweep,sweepN);if(!held&&!big)hold=Math.min(1,hold+n/HOLD);const up=climbUp(n);passUp=up;if(!up&&n>=rung(climb)-1)climbT=0;else if(!up&&climb&&++climbT>=4){climb--;climbT=0}if(n>=6)hits.push({t:gt(),c:1,k:n>=12?2:1.4});if(relT)show(relT,k0?'#ffe9a8':'#ffffff',1300);else if(n>=12||up&&climb===4)show((n>=12?n+' SQUARES':'')+(up&&climb===4?(n>=12?' · ':'')+'×8':''),'#ffe9a8',1000);if(up)multPop=1;if(n>=12&&!(dj&&dj.L===4&&!dj.hit)){blastT=gt();blastK=.35;throwCubes(.4);shake=Math.max(shake,.5);boom=Math.max(boom,CALM?.2:.5)}}else if((idle+=dl)<2);else if(grace>0)grace--;else if(streak&&!(dbl()&&(dblN++&1))){streak=Math.max(0,streak-1);climb=Math.max(0,climb-1)}if(n||idle>=2)idle=0;if(!big&&!held&&!dbl())myPace+=(Math.min(6,dl)-myPace)*.3;passSq=n;if(!n)passUp=false;sweepN=0;startGlow(0)}
// a full board costs a star, one party level and half the stack, never the music
let starPop=0,warnK=0;
function overflow(){if(coach){grid.fill(null);mark=new Set();coach.miss=2;coach.k=[0,0,0,0];coach.c=3;coach.shown=-1;coachStep(3);settle();return}let lost=false;rowN=null;hardL=landed;ringB=null;if(rel)endSweep();if(held){held=null;lastC=null;fresh=true;lost=true}climb=climbT=0;for(let r=0;r<M/2;r++)for(let c=0;c<N;c++)grid[(M-1-r)*N+c]=null;{const l=levelOf(streak);streak=l?PARTY[l-1][1]:0}shake=1;{/* at most one star in each third of the song, so there is something to play for to the end, in a song of two minutes as in one of eight (v48). A lost star stays lost */const cost=!burntIn[third()]&&nu>0&&gt()>T0+8*BAR;if(cost){burntIn[third()]=true;burnt++;starPop=1}show('TOO HIGH'+(cost?' · STAR LOST':'')+(lost?' · HOLD LOST':''),'#ffb09c',1500)}settle();/* and no tower is left where the next blocks come in (v48) */for(const [c,h] of [[2,4],[3,3],[4,3],[5,4]])for(let r=0;r<M-h;r++){const k=r*N+c;if(grid[k]){if(dying.length<110)dying.push({k,c:grid[k].c,life:1});grid[k]=null}}settle()} // not in the first 8 bars: that stack may come from the song before
function sink(){for(const [,r] of sq)if(r>=M-3)store++;for(let r=M-1;r>=2;r--)for(let c=0;c<N;c++)grid[r*N+c]=grid[(r-2)*N+c];for(let k=0;k<2*N;k++)grid[k]=null;sinkY=2;scan()}
function lock(hard){const b=cur2;let over2=false;b.k.forEach((o,i)=>{if(!o)return;const x=b.c+(i&1),y=b.r+(i>>1);o.hot=.6;if(y<0){o.hi=y;(b.up=b.up||[]).push([x,o])}else grid[y*N+x]=o});
  settle();if(b.up)for(const [x,o] of b.up){let y=-1;while(y+1<M&&!at(x,y+1))y++;if(y>=0){grid[y*N+x]=o}else over2=true}
  if(b.up)settle();if(coach)coachLand(b);landed+=cellsOf(b).length/4; /* a small piece counts for its size, so it never makes the climb harder */pulse[2]=Math.max(pulse[2],hard?1:.6);slam=Math.max(slam,hard?1:.4);const [x,y]=cellXY(b.c+.5,b.r+1.5);rings2.push({x,y,life:1});hits.push({t:gt(),c:cellsOf(b)[0].c,k:hard?1:.45});
  if(calm(gt())){let g=0;while((top()<5||over2)&&g++<3){if(patch.ks.length>=8&&bd)liftPatch();else sink();over2=false}}else if((over2||top()<1)&&!safe()){overflow();next();fallAcc-=1;return}next()}
// ---- sounds. Few on purpose, and every one chosen by the user by ear on sounds/ (rounds 1 to 74): gas for an encircling and for a drop, a snare roll while the line runs round the ring,
// a snare for the bomb. Nothing for lasers, chains, moves or landing. Real recordings (`lab/snd`, CC0 or made here), played at the song's own tempo. FXM: 0 off, 1 on
let FXM=Math.min(1,store2.get('htb-fx2',1)),ac=null,acAt=0,acOut=null;
const SND='../snd/',WAV=['gasE','gasD','ba','bb','bc','hit','soft'],raw={},fetchSnd=(l=WAV)=>{if(FXM)for(const k of l)raw[k]=raw[k]||fetch(SND+k+'.wav').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>{raw[k]=null;return null})};
setTimeout(fetchSnd,1500);
let kit={};const kitUp=(l=WAV)=>{const c=ac;fetchSnd(l);for(const k of l)raw[k].then(b=>b&&new Promise((y,x)=>{const q=c.decodeAudioData(b.slice(0),y,x);if(q&&q.catch)q.catch(x)})).then(b=>{if(b&&ac===c)kit[k]=b}).catch(()=>{})};
// softer where the song itself is softer, hardly ever louder. SNARE_: how loud our snares are per style of song (`kit` in data/songs.json)
const full=t=>{const x=SONG.w;if(!x||!x.length)return 1;const s=x.mid||(x.mid=[...x].sort((a,b)=>a-b)[x.length>>1]||1),d=SONG.dur/x.length,i=Math.max(0,Math.floor((t-1)/d)),j=Math.min(x.length,Math.ceil((t+3)/d));if(j<=i)return 1;let m=0;for(let q=i;q<j;q++)m+=x[q];return Math.pow(Math.max(.55,Math.min(1.06,m/(j-i)/s)),1.4)};
const SNARE_={tech:1,classic:.5},snareK=()=>SNARE_[SONG.kit]??1;
// `at` in beats from now. On slow headphones the sound sets off earlier by their delay where there is time for it
// One set of sounds per group of songs (`kit` in data/songs.json), never per song: the user's wish, "simplify and keep consistent within each group". Tech house: our snares. Classic house: the same, softer (`SNARE_`).
// Deep and afro house: no drums of ours, but air: one long breath for the build-up (`breath`) and pulses for the bomb (`puffs`).
// The air is made at 119.99 BPM and played at the song's own tempo: `breath` ends a quarter beat before the smoke; `puffs` holds the bomb's eight beats one after the other, 1.25 beats each, with .13 of a beat before each. Fetched only when such a song plays
const AIR={deep:{up:'breath',bomb:'puffs'}},own=()=>AIR[SONG.kit]||{};
let ownAc=null;const ownUp=()=>{if(!own().up||!ac||!FXM||ownAc===ac)return;ownAc=ac;const l=[own().up,own().bomb].filter(k=>!kit[k]);if(l.length)kitUp(l)};
function playAir(k,at,off,len){if(!canSnd()||!kit[k])return null;const s=ac.createBufferSource(),g=ac.createGain(),A=60/119.99,r=A/SPB,d=at*SPB-lat/1000,late=Math.max(0,-d)*r,l=len*A-late;if(l<=0)return null;s.buffer=kit[k];s.playbackRate.value=r;g.gain.value=full(gt()+at*SPB);s.connect(g);g.connect(acOut);s.start(ac.currentTime+Math.max(0,d),off*A+late,l);s.vol=g.gain;return s}
function play(k,at,vol,rate=1){if(!canSnd()||!kit[k]||!vol)return null;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=kit[k];s.playbackRate.value=rate;g.gain.value=vol*full(gt()+at*SPB);s.connect(g);g.connect(acOut);s.start(ac.currentTime+Math.max(0,at*SPB-lat/1000));s.vol=g.gain;return s}
// a sound that is cut off fades within a few hundredths of a second, or it clicks
const hush1=s=>{try{s.vol.cancelScheduledValues(ac.currentTime);s.vol.setTargetAtTime(0,ac.currentTime,.012);s.stop(ac.currentTime+.08)}catch(e){}};
const gasRate=spb=>Math.max(.85,Math.min(1.15,.4627/spb));
// the short gas (encircling, the kick after an intro) was 4 dB louder than the long one of a drop; now it is 2 dB under it, so the drop is the bigger moment (v48, the user's choice)
// it sounds only while the cannon fires (v48, the user's rule): it shuts within .13 s as the jet stops, and the smoke hangs in the room without a sound, like the real one at Amnesia
const JET={gasE:.85,gasD:.96},gas=(k,at)=>{const s=play(k,at,k==='gasE'?.5:1,gasRate(SPB));if(s){const e=ac.currentTime+Math.max(.05,at*SPB-lat/1000+JET[k]);s.vol.setValueAtTime(s.vol.value,ac.currentTime);s.vol.setValueAtTime(s.vol.value,e);s.vol.linearRampToValueAtTime(0,e+.13);s.stop(e+.15)}return s};
// the song dips for a moment: pause and play again within .12 s. SoundCloud then only turns its own fader down and up (.15 s each way) and never really stops, so nothing drifts.
// `at` = seconds until the song must be back in full. Only soon after a touch, because a phone may refuse to start the sound again; if it ever does, there are no more dips
let dipBad=false,dipIds=[];const dipOff=()=>{dipIds.forEach(clearTimeout);dipIds=[];if(dipping.on){dipping.on=false;if(playing&&!userPaused)dipping.w.play()}};
function dip(at){if(dipBad||at<.29||!canSnd())return;const t0=now(),go=(s,f)=>dipIds.push(setTimeout(f,s*1000));
  go(at-.27,()=>{if(!playing||stalled||limp||userPaused||coming&&coming.at||now()-touchAt>8000||pos()>END-4||now()-t0>(at-.23)*1000)return; /* running late: better no dip than one that lasts too long and really stops the song */dipping.w=w;dipping.on=true;dipping.at=now();w.pause();go(.12,()=>{if(!dipping.on)return;dipping.on=false;if(!userPaused&&playing)dipping.w.play()})});
  go(at+.5,()=>{const d=dipping.w;if(!d||d!==w||now()-dipping.at>1500||userPaused||!playing)return;d.isPaused&&d.isPaused(p=>{if(p&&d===w&&playing&&!userPaused){dipBad=true;d.play()}})})}
// the roll of an encircling, set up in one go the moment the ring is seen. `L` = beats until the smoke
let roll=null;function rollGo(L){rollQuiet();roll={n:[]};const u=own().up,v=u?0:snareK();if(u)roll.n.push(playAir(u,L-3.75,0,3.75));ROLL.forEach((b,i)=>{if(v&&L+b>-.02)roll.n.push(play(LOUD[i]?'hit':'soft',L+b,(LOUD[i]?.55:.36)*v))});roll.gas=gas('gasE',L);if(roll.gas)dip(L*SPB-lat/1000)}
function rollQuiet(){if(!roll)return;for(const s of [...roll.n,roll.gas])if(s)hush1(s);roll=null;dipOff()}
function rollDone(){if(!roll||!roll.gas)gas('gasE',0);roll=null}
// the gas of a drop is set a little ahead, so it opens exactly on it, swiped or not
let gasOf=null;function gasAhead(t){if(gasOf&&(t<gasOf.t-1||t>gasOf.s.drop+2))gasOf=null;if(gasOf||!canSnd())return;const s=SECS.find(x=>x.drop>t&&x.drop-t<.12+lat/1000);if(s)gasOf={s,t,n:gas(s.kind==='intro'?'gasE':'gasD',(s.drop-t)/SPB)}}
// the bomb: one snare for its last eight beats, twice as fast every two beats and never louder, then nothing. Three takes in turn, so it is not one recording over and over. Each beat is set one ahead
let fizz=null,takeN=0;function bombQuiet(){if(!fizz)return;const f=fizz;fizz=null;for(const s of f.n)hush1(s)}
function bombSound(left){if(left>8||left<1||!own().bomb&&!snareK())return;const at=1-(((beatAt(gt())%1)+1)%1),i=8-left,m=1<<(i>>1);if(!canSnd()||!kit.ba)return;if(!fizz){fizz={n:[]};takeN=0}if(own().bomb){fizz.n.push(playAir('puffs',at-.13,i*1.25,1.25));fizz.n=fizz.n.filter(Boolean);return}
  for(let k=0;k<m;k++)fizz.n.push(play(['ba','bb','bc','bb'][takeN++%4],at+k/m,.5*snareK()));fizz.n=fizz.n.filter(Boolean)}
const canSnd=()=>FXM&&ac&&ac.state==='running'&&playing&&!over;
const sndWake=()=>{if(!FXM)return;try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A({latencyHint:'interactive'});acAt=now();acOut=ac.createDynamicsCompressor();acOut.threshold.value=-3;acOut.ratio.value=12;acOut.attack.value=.002;acOut.release.value=.1;acOut.connect(ac.destination);kitUp()}else if(ac.state!=='running')ac.resume()}catch(e){FXM=0}};
document.addEventListener('click',sndWake,true);document.addEventListener('pointerup',sndWake,true);document.addEventListener('visibilitychange',()=>{if(ac&&document.hidden)ac.suspend()});
// if a phone stops the music when the sounds start, the sounds go and the music comes back
{const d0=deck;d0.w.bind(SC.Widget.Events.PAUSE,()=>{if(mine(d0)&&!priming&&!(now()-dipping.at<900)&&!stalled&&ac&&FXM&&!userPaused&&!over&&now()-acAt<2500){sndOff();w.play()}})}
const sndOff=keep=>{FXM=0;if(keep)store2.set('htb-fx2',0);fizz=roll=gasOf=null;dipOff();kit={};if(ac){ac.close();ac=null}document.querySelectorAll('button.snd').forEach(x=>x.sync())};
const sndBtn=()=>{const b=document.createElement('button');b.className='snd';b.sync=()=>{b.innerHTML=`Sounds: <b>${FXM?'on':'off'}</b>`};b.sync();b.style.cssText='background:#1c140e;color:#eadfce;border:1px solid #3a2c20;font-size:15px;padding:10px 18px;margin:0 8px 8px 0';b.onclick=()=>{if(FXM)sndOff(true);else{FXM=1;store2.set('htb-fx2',1);sndWake();b.sync()}};return b};
// a block that can't go there leans a little instead, so every slide is answered
const lean=d=>{cur2.lean=d*.3};
function move(d){if(fuse)return false;if(coach)coach.hand=true;const b=cur2;if(!clash(b.c+d,b.r)){b.c+=d;b.wait=Math.max(0,b.wait-1);if(coach&&coach.i===0)coachStep(1);return true}return false}
function turn(){if(fuse||(coach&&coach.i===0))return;if(coach)coach.hand=true;if(coach&&coach.i===1)coachStep(2);const o=cur2.k;let k=[o[2],o[0],o[3],o[1]];
  // a small piece stays at the bottom left of its square, and steps aside when a wall or the stack is in the way
  if(!k[2]&&!k[3])k=[null,null,k[0],k[1]];if(!k[0]&&!k[2])k=[k[1],null,k[3],null];
  if(cellsOf(cur2).length<4){const z=[[0,0],[-1,0],[1,0],[0,-1],[-1,-1]].find(([c,r])=>!clash(cur2.c+c,cur2.r+r,k));if(!z)return;cur2.c+=z[0];cur2.r+=z[1]}cur2.k=k;cur2.spin=1;cur2.wait=Math.max(0,cur2.wait-1)}
function fallTo(){let r=cur2.r;while(!clash(cur2.c,r+1))r++;return r}
function hard(){if(fuse){fireFuse();return}if(coach&&coach.i<2)return;if(coach)coach.hand=true;const r=fallTo();/* the light is on its way after a hold: a block without room waits, it can't be thrown away (v48) */if(safe()&&r<0){cur2.lean=.18;return}const [x]=cellXY(cur2.c+.5,0);for(let i=cur2.r;i<r;i+=2){const [,y]=cellXY(0,i+1);bits.push({x,y,vx:0,vy:0,c:cellsOf(cur2)[0].c,life:.5,trail:true})}cur2.r=r;lock(true)}
// one step down per tick
function step(){if(card||fuse||calibrating()||(coach&&coach.i<3))return;const b=cur2;if(safe()&&b.r<0&&clash(b.c,b.r+1))return;if(!clash(b.c,b.r+1)){b.r++;b.wait=0}else if(++b.wait>=2)lock(false)}
// for eight bars after a real drop (the end of an opening is not one)
const afterDrop=t=>!OPEN&&!calm(t)&&SECS.some(s=>s.kind!=='intro'&&t>=s.drop&&t-s.drop<8*BAR);
// how fast blocks fall: it goes with the music and never creeps up through a song (up to v29 it did, by 70%; v30 to v39 were .5 throughout)
// v48: every step falls on a beat or halfway between two, on both levels. Half beats in four beats: quiet, groove, after a drop; Hard in a quiet part, Hard. Within 1% of the old speeds, 6% slower after a drop. `?fall=2` is the old, even fall, to compare
let stepE8=null;const ONBEAT=qs.get('fall')!=='2',STEPS=[[0,4],[0,2,4,6,7],[0,2,3,4,6,7],[0,3,6],[0,1,2,3,4,5,6,7]];
const rate=t=>lvl?calm(t)?.38:1:calm(t)?.25:afterDrop(t)?.8:.62;
LAB.drop=s=>{/* the kick comes in after an intro: always the thin smoke, with or without a square on the board (v47, the user's choice). The big white one is for real drops */if(s.kind==='intro'&&!mark.size&&gt()-s.drop<3){cannons(gt(),1);if(!gasOf||gasOf.s!==s||!gasOf.n)gas('gasE',0);boom=CALM?.35:1;hits.push({t:gt(),c:1,k:2.2});return}if((s.kind==='intro'&&!mark.size)||gt()-s.drop>3)return;dropShow(s);if(fuse&&fuse.s===s&&fuse.hit===null){fuse.wait=true;return}detonate(s)};
// smoke, gas and lights always come exactly on the drop. Only what the board pays may wait for a late swipe (up to v46 everything waited, .4 s behind the music)
function dropShow(s){const n=sq.length+store,g=bd&&bd.s===s?bd.hits/bd.R.length:0,ql=fuse&&fuse.s===s&&fuse.hit||0;jets2=[];jetsF=[];const thin=s.kind==='intro';cannons(gt(),thin?1:2);if(!gasOf||gasOf.s!==s||!gasOf.n)gas(thin?'gasE':'gasD',0);hits.push({t:gt(),c:1,k:2.2});fire=1;fireN=Math.min(16,4+n);fireK=.8+Math.min(.7,n/40);boom=CALM?.35:1;wave=1;blastT=gt();blastK=.45+.25*g+.15*ql;throwCubes(blastK);pulse=[1,1,1];shake=Math.min(1,.3+n/30)}
function detonate(s){const f=fuse&&fuse.s===s?fuse:null,ql=f?f.hit||0:0,pw=bd&&bd.s===s?power():1;grid.forEach(o=>{if(o)o.lit=false});grid.lit=0;scan();const n=sq.length+store,m=mult(),any=grid.some(Boolean);if(f&&f.wait&&ql){blastK+=.15*ql;throwCubes(blastK)}
  if(ql&&any&&s.kind!=='intro'&&(ql===2||bd&&bd.s===s&&bd.hits>=bd.R.length/2))psyAt=s.drop;const pts=Math.round(11*n*m*pw*[1,1.25,1.5][ql]*ease());score+=pts;dropPts+=pts;grace=3;cleared+=sq.length;drops.push(n);bestDrop=Math.max(bestDrop,n);if(f){dropAll++;if(ql)dropHits++}
  wipe(ql?new Set(grid.map((o,k)=>o?k:-1).filter(k=>k>=0)):mark); // set off by the player, it takes the whole board. Left alone, only the squares
  store=0;pulse=[1,1,1];shake=Math.min(1,.3+n/30+.2*ql);if(n)streak++;climb=climbT=coldN=0;topOpen=false;settle();keep(); // the drop pays the climb out in full, and the next part of the song starts its own from ×4
  show([ql&&any?ql===2?'PERFECT DROP':'BOARD CLEARED':f&&f.hit===0?'TOO LATE':'',n&&!ql?n+(n===1?' SQUARE':' SQUARES'):'',n?'+'+pts:''].filter(Boolean).join(' · ')||'THE DROP',ql===2?'#ffe9a8':'#ffffff',1500);for(const b of[f?f.keep:cur2,...queue])free(b);endFuse();rowAt=ql?gt()+BAR:0}
// a bar after the board has been cleared a fresh row comes up through the floor, in pairs of one colour: the next few blocks clear at once, and the fullest part of the song is never spent over an empty board
// Hard: for every eleven blocks you land a mixed row comes up through the floor, on the next bar line. A faster fall alone changes nothing for someone who drops every block at once; this does. Not in quiet parts, near a drop, in the last bars, or while something is running over the board
// It is seen a bar ahead, waiting under the floor (`rowN`), and it never comes up under a stack of nine rows or more, through smoke, or while a ring, a glow or a held light is at work: then it waits, in sight, for the next bar line. After TOO HIGH the count starts again (v47, after judges lost a star to a row nobody could see coming)
let rowUp=0;function hardRow(t,bt,q){const b=Math.floor(bt/4);if(b===hardB)return;hardB=b;if(landed<hardL)hardL=landed;if(!lvl||q||coach||fuse||encOn||held||rel||quietSoon(t)){rowN=null;return}
  if(rowN){if(b<rowN.b||ringB||glowB||fogOn||top()<4)return;hardL+=HARD_ROW;if(landed-hardL>HARD_ROW)hardL=landed-HARD_ROW;const r=rowN.row;rowN=null;rowUp=t;store2.set('htb-rows',store2.get('htb-rows',0)+1);riseRow(r)}
  else if(landed-hardL>=HARD_ROW&&!quietSoon(t+BAR)&&sinceDropF(t)>=3*BAR&&top()>=4){const d=dice((seed^Math.imul(1e3+hardL+1,0x51ED270B))>>>0);d();const a=d()<.5?0:1;rowN={b:b+1,t,row:[...Array(N)].map((_,c)=>(c+(d()<.3?1:0)+a)&1)}}}
function freshRow(){rowAt=0;if(top()<4)return;const d=dice((seed^Math.imul(drops.length+1,0x51ED270B))>>>0);d();const a=[0,1,2,3].map(()=>d()<.5?0:1);if(a.every(x=>x===a[0]))a[1+Math.floor(d()*2)]^=1;riseRow([...Array(N)].map((_,c)=>a[c>>1]))}
function riseRow(row){if(mark.size)mark=new Set([...mark].map(k=>k-N));for(let r=0;r<M-1;r++)for(let c=0;c<N;c++){const o=grid[r*N+c]=grid[(r+1)*N+c];if(o)o.dy=(o.dy||0)-1}for(let c=0;c<N;c++)grid[(M-1)*N+c]={c:row[c],hot:1,dy:-1};if(clash(cur2.c,cur2.r)){cur2.r--;cur2.y=cur2.r}pulse[2]=1;hits.push({t:gt(),c:row[0],k:.8});scan()}
// ================= the show: everything in the room that moves with the song =================
// neon frames fly at you and pass on the beat, one shape per room
const PI=Math.PI,hash=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
const FR=12,tubeM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  vertexShader:'attribute float aR;varying float vR;varying vec3 vC;varying float vY;void main(){vR=aR;vC=instanceColor;vY=(instanceMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'varying float vR,vY;varying vec3 vC;void main(){if(vY<1.8)discard;float d=abs(vR-.5)*2.,f=(1.-d)*(1.-d);float m=max(vC.r,max(vC.g,vC.b));gl_FragColor=vec4(vC*(f*f*.55+1.6*smoothstep(.2,.1,d))+vec3(m)*smoothstep(.09,.03,d)*.45+vC*.7*smoothstep(.05,.02,abs(d-.52)),1.);}'}),
 frames3=[48,4,3,48,6].map(n=>{const g=new THREE.RingGeometry(.8,1.12,n,1);g.setAttribute('aR',new THREE.Float32BufferAttribute(Array.from({length:(n+1)*2},(_,i)=>i<=n?0:1),1));g.rotateZ(n===4?Math.PI/4:n===3?Math.PI/2:0);const o=lights(g,tubeM,FR);o.visible=false;return o});
// walls of level meters: the song's own loudness runs away from you down both sides
const EQN=22,eq=lights(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),new THREE.ShaderMaterial({uniforms:{uK:{value:0}},
  vertexShader:'varying vec3 vC,vN;varying float vY,vT,vX;void main(){vC=instanceColor;vT=length(instanceMatrix[1].xyz);vY=position.y*vT;vX=abs(position.x)>.49?position.z:position.x;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  // stacked lamps: dark gaps, bright edges, a white cap that rides on top
  fragmentShader:'uniform float uK;varying vec3 vC,vN;varying float vY,vT,vX;void main(){float s=vY*1.7,f=fract(s),g=smoothstep(.0,.12,f)*smoothstep(1.,.8,f),e=smoothstep(.5,.3,abs(vX)),k=vY/max(vT,.1),cap=smoothstep(vT-.62,vT-.55,vY);float face=abs(vN.x)>.5?1.:.55;vec3 c=vC*(.12+.95*k*k+.35*uK)*(.55+.75*e)+vec3(1.)*cap*(.35+.7*uK);gl_FragColor=vec4(c*g*face*1.5+vC*.03,1.);}'}),EQN*2);
// the centrepiece: a ring of light bars over the stage. It plays the last bars of the song outwards, beat by beat
const HN=56,halo=lights(new THREE.PlaneGeometry(1,1).translate(0,.5,0),new THREE.ShaderMaterial({depthTest:false,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  vertexShader:'varying vec2 vU;varying vec3 vC;void main(){vU=uv;vC=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vU;varying vec3 vC;void main(){float x=abs(vU.x-.5)*2.,g=(1.-x)*(1.-x),c=smoothstep(.34,.2,x);float m=max(vC.r,max(vC.g,vC.b));float e=smoothstep(0.,.03,vU.y)*smoothstep(1.,.93,vU.y);gl_FragColor=vec4((vC*(g*.6+c*(1.5-.7*vU.y))+vec3(m)*c*smoothstep(.75,.95,vU.y)*.9)*e,1.);}'}),HN*2);
const HY=[10,10,10,10.5,10],_zx=new THREE.Vector3(0,0,1);let haloK=0,haloR=0,showA=1,showB=1;
function ringShow(t,dF,wi,q,kick,hat,cols,ten,zone,lv,sc,on){const bt=beatAt(t);haloK+=((on?(q?.42+1.6*ten:1.35+1.15*lv+.6*zone):.25)-haloK)*Math.min(1,dF*3);haloR+=dF*(q?.08+2.2*ten*ten:.12+.25*lv+.5*zone)*((sc&1)?-1:1);
  const R=(6.6+.7*kick)*(1-.45*ten*ten)+18*boom*(boom>0?1-boom:0)*2;
  for(let i=0;i<HN;i++){const u=i/HN,f=Math.abs(u*2-1),tt=t-f*SPB*2,p=((beatAt(tt)%1)+1)%1,e=Math.min(1.1,Math.max(0,eAt(Math.max(0,tt)))),v=on*(q?.12+.25*e+.8*ten*Math.random():Math.exp(-p*4)*(.35+.65*e)*(.6+.4*Math.sin(i*1.7+Math.floor(bt)*2.1))+(i&1?.35*hat:0)),a=u*Math.PI*2+haloR,c=Math.cos(a),n=Math.sin(a);
    _lq.setFromAxisAngle(_zx,a-Math.PI/2);const w=Math.PI*2*R/HN*.95,h=.9+v*(5.5+2*zone);_lc.copy(cols[1]).lerp(cols[0],Math.min(1,v*1.3)).multiplyScalar(haloK*showA*(.6+1.5*v)*(1+.8*boom));
    halo.setMatrixAt(i,_lm.compose(_lp.set(c*R,HY[wi]+n*R,-34),_lq,_ls.set(w,h,1)));halo.setColorAt(i,_lc);
    // a shorter ring inside points inwards and turns the other way
    const a2=u*Math.PI*2-haloR*1.6,R2=R*.9;_lq.setFromAxisAngle(_zx,a2+Math.PI/2);_lc.multiplyScalar(.7);halo.setMatrixAt(HN+i,_lm.compose(_lp.set(Math.cos(a2)*R2,HY[wi]+Math.sin(a2)*R2,-34),_lq,_ls.set(w*.7,.25+v*1.5,1)));halo.setColorAt(HN+i,_lc)}
  halo.instanceMatrix.needsUpdate=halo.instanceColor.needsUpdate=true}
// screens down both walls: lit panels above the crowd, a new pattern every two bars, one step per beat
const FC=5,FD=20,floorL=lights(new THREE.PlaneGeometry(1,1).rotateY(Math.PI/2),new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:'varying vec2 vU;varying vec3 vC;void main(){vU=uv;vC=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vU;varying vec3 vC;void main(){vec2 a=abs(vU-.5)*2.;float m=max(a.x,a.y),i=smoothstep(.94,.86,m),r=i*smoothstep(.7,.88,m);gl_FragColor=vec4(vC*(i*(.35+.35*(1.-m))+r*1.1),1.);}'}),FC*2*FD);
function floorShow(t,q,kick,cols,ten,zone,lv,on){const bt=beatAt(t),b=Math.floor(bt),ph=bt-b,pat=((Math.floor(b/8)%5)+5)%5,dec=Math.exp(-ph*2.6)*(CALM?.25:1);
  const f=(n,s,c,z)=>pat===0?((c+z+n)&1):pat===1?(((z-n*2)%6+6)%6<2?1:0):pat===2?(((c*2+z+n)%4+4)%4===0?1:0):pat===3?(((Math.floor(Math.hypot(c+1,z-FD*.4))-n)%4+4)%4===0?1:0):(Math.abs(Math.sin(c*12.9+z*78.2+s*3.1+n*4.7)*43758.5)%1>.66?1:0);
  for(let s=0;s<2;s++)for(let c=0;c<FC;c++)for(let z=0;z<FD;z++){const i=(s*FC+c)*FD+z,on1=f(b,s,c,z),was=f(b-1,s,c,z),k=on*(q?.05+ten*ten*(z%4===Math.floor(t*14)%4?1.2:.1):(.1+on1*(.35+1.1*dec)+was*.35*Math.exp(-ph*5))*(.32+1.05*lv+.6*zone))+boom*.8;
    floorL.setMatrixAt(i,_lm.compose(_lp.set((s?1:-1)*(11.5+c*.5),4.4+c*2.3,-8-z*2.6),_li,_ls.set(1,2.1,2.4)));floorL.setColorAt(i,_lc.copy(cols[(c+z)&1]).multiplyScalar(k*Math.exp(-z*.05)))}
  floorL.instanceMatrix.needsUpdate=floorL.instanceColor.needsUpdate=true}
// the dance floor, in place of the main game's track: lit glass tiles from under your blocks to the stage.
// They stay put in the room as you glide over them. A block that lands sends a ring of light down the floor.
const TW=1.5,TC=4,TRW=44,danceF=lights(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{uK:{value:0},uE:{value:new THREE.Color()}},
  vertexShader:'varying vec2 vU;varying vec3 vC;varying float vZ;void main(){vU=uv;vC=instanceColor;vec4 q=modelViewMatrix*instanceMatrix*vec4(position,1.);vZ=-q.z;gl_Position=projectionMatrix*q;}',
  // a lamp under frosted glass: bright in the middle, a bevel that catches light, dark steel seams
  fragmentShader:'uniform float uK;uniform vec3 uE;varying vec2 vU;varying vec3 vC;varying float vZ;void main(){vec2 p=abs(vU-.5)*2.;float m=max(p.x,p.y),r=length(p),i=smoothstep(.95,.9,m),bev=i*smoothstep(.74,.9,m);vec3 c=vC*(.5+.75*exp(-r*r*1.5))*i+vC*bev*.7+uE*bev*.1*(1.+uK)+vec3(.012,.011,.016)*i;gl_FragColor=vec4(c*exp(-vZ*.009),1.);}'}),TC*TRW);
const tileH=[...Array(TC*TRW)].map(()=>new THREE.Color());let tileT=0;
function danceFloor(t,q,kick,hat,cols,ten,zone,lv,on){for(const o of[tiles,rails,railGlow,paint,beatL,...ghosts,...ghostRail,beads,links])o.visible=false;lasers.visible=laserM.opacity>.01; // the old game's track and notes: empty here, so don't draw them
  const bt=beatAt(t),b=Math.floor(bt),ph=bt-b,go=floorZ,/* three tiles a beat, six in psychedelic: nine (up to v48) raced, one felt sleepy */off=((go%TW)+TW)%TW,r0=Math.floor(go/TW),pat=((Math.floor(b/8)%6)+6)%6,dec=Math.exp(-ph*2.4)*(CALM?.25:1);hits=hits.filter(h=>t-h.t<1.6&&t>=h.t);
  const f=(n,c,z)=>pat===0?(((c+z+n)&1)?1:0):pat===1?(((z-n*2)%8+8)%8<2?1:0):pat===2?(((Math.abs(c-1.5)+.5+z-n)%4+4)%4<1?1:0):pat===3?(((c+n)&3)===(z&3)?1:0):pat===4?(((z>>2)+n+(c>>1))&1?1:0):(hash(c*3.1+z*7.7+n*1.3)>.62?1:0);
  if(!WILD&&tileK<.02&&!(levelNow()===3||psyMoment(t)))return;const n9=now(),ez=Math.min(1,(n9-tileT)/(CALM?400:110));tileT=n9;danceF.material.uniforms.uK.value=kick;danceF.material.uniforms.uE.value.copy(cols[1]);
  for(let k=0;k<TRW;k++){const z=r0+k,rz=3-k*TW+off;
   for(let c=0;c<TC;c++){const i=k*TC+c,v0=on?(q?.07+.06*Math.sin(z*.5-bt*PI/4)+ten*ten*((((z+Math.floor(t*16))%5)+5)%5===0?1.4:.1):(.05+f(b,c,z)*(.28+1.05*dec)+f(b-1,c,z)*.4*Math.exp(-ph*5)+.12*hat)*(.85+.35*lv+.4*zone)):.06,nr=q?0:Math.min(1,Math.max(0,(rz+9)/4)),v=v0*(1-nr)+nr*.45*on; /* the nearest row keeps one steady light, or the strip under the board flashes; its edges and glow stay */
    _lc.copy(cols[(z+c)&1]).lerp(cols[c&1],nr).multiplyScalar(v);for(const h of hits){const d=-rz-(t-h.t)*34*(h.k>1?1.4:1),w=Math.exp(-d*d*.12)*Math.exp(-(t-h.t)*1.6)*h.k;if(w>.02)_lc.add(C.copy(cols[h.c]).lerp(WHITE,.35).multiplyScalar(w*1.6*(1-nr)))}
    const H=tileH[(((z%TRW)+TRW)%TRW)*TC+c];_lc.copy(H.lerp(_lc,ez));danceF.setMatrixAt(i,_lm.compose(_lp.set((c-1.5)*TW,.03,rz),_li,_ls.set(TW,1,TW)));danceF.setColorAt(i,_lc)}}
  danceF.instanceMatrix.needsUpdate=danceF.instanceColor.needsUpdate=true}
// people on the floor between you and the stage. They dance on the tiles and step aside to both edges as you come near
const DN=132,DL=78,danceMat=(()=>{const m=crowdMat(0x50505a,{free:1,floor:1}),f=m.onBeforeCompile;m.onBeforeCompile=x=>{f(x);const a='sin(instanceMatrix[3].x*12.9898)';if(!x.vertexShader.includes(a))console.error('error: crowd shader changed');x.vertexShader=x.vertexShader.replace(a,'sin(float(gl_InstanceID)*12.9898+3.)')};return m})(),
 dancers=[3,4,5].map(i=>{const o=lights(personG[i],danceMat,DN/3);o.instanceColor=null;return o}),
 dSpot=[...Array(DN)].map((_,i)=>[(hash(i)*2-1)*2.75,(i+.7*hash(i*3.3))/DN*DL,.92+.3*hash(i*5.1),(hash(i*9.1)-.5)*1.5]);
let crowdAt=false;
function danceCrowd(t,wi,q){const go=floorZ,C1=ROOMS[wi].crowd;danceMat.color.copy(C1.userData.mat.color);for(const v of metalU.uBend.value)v.set(0,0); // the floor is straight, so the crowd's edge is too
  if(!WILD){danceMat.color.multiplyScalar(wi===0?.4:.6);if(crowdAt)return;crowdAt=true; // the room stands still and so do they: placed once
    for(let i=0;i<DN;i++){const row=Math.floor(i/6),z=-13-row*2.1-1.1*hash(i*3.3),x=((i%6)-2.5)*1.02+(hash(i*1.7)-.5)*.8;dancers[i%3].setMatrixAt((i/3)|0,_lm.compose(_lp.set(x,-.02,z),_lq.setFromAxisAngle(_U,(hash(i*9.1)-.5)*1.5),_ls.setScalar(.92+.3*hash(i*5.1))))}for(const o of dancers)o.instanceMatrix.needsUpdate=true;return}
  crowdAt=false;for(let i=0;i<DN;i++){const [x0,z0,s,r]=dSpot[i],z=((go+z0)%DL+DL)%DL-DL+4,k=Math.min(1,Math.max(0,(z+27)/13)),e=k*k*(3-2*k),sg=x0<0?-1:1,x=x0+(sg*(3.25+Math.abs(x0)*.55)-x0)*e,g=Math.min(1,(z+DL-4)/5)*(q?1:Math.min(1,Math.max(0,(.42+.2*partyK-hash(i*7.7))*8))); // the floor fills up as the party grows
    
    dancers[i%3].setMatrixAt((i/3)|0,_lm.compose(_lp.set(x,-.02,z),_lq.setFromAxisAngle(_U,r+sg*.5*e*(1-e)*4),_ls.setScalar(s*g)))}
  for(const o of dancers)o.instanceMatrix.needsUpdate=true}
// Each effect in the room means one thing (the user's wish, v45): CO2 = encircled, or a drop; the laser fan = 4 squares or more; the crowd jumps = a chain, higher each step;
// lights rising from the stage = the light is held, more of them the more it will pay; phone lights = the patch grows in a breakdown; confetti = a star, or the end of a song (never a drop). Everything else only sends a wave of light over the floor
let jumpT=-99,jumpK=0,holdG=0;
function holdShow(t,dF,cols,kick){const v=held?.15+.85*Math.min(1,sq.length/24):0;holdG+=(v-holdG)*Math.min(1,dF*(v>holdG?3:7));{const u=(beatAt(t)-beatAt(jumpT))/3;FX.uJump.value=u>=0&&u<1?jumpK*(1-u*u):0}if(holdG<.03)return;
  const n=2*Math.ceil(holdG*5);for(let i=0;i<n;i++){const s=i&1?1:-1,j=(i>>1)+1;beam(s*(j-.5)*2.6,0,-44,s*j*.09*(1+.12*Math.sin(beatAt(t)*PI/4+j)),1,.12,40,2.2,cols[(i>>1)&1],Math.min(1,holdG*10-(i>>1)*2)*(1.1+(CALM?.4:1.5)*kick))}glowAt(0,3,-46,14+34*holdG,cols[1],.12+.3*holdG)}
// The cannon stands at the stage and fires straight at the screen, at you on the dancefloor (the user's wish, after the one in Amnesia): out of the room, over the board and into your face, while fog fills the screen
let nozY=9;const FOG0=.24;
// quick: after an encircling you play on, so its smoke clears in about half the time (the user's wish); only a drop gets the long one, and only a drop turns the screen white: the other is half as thick, so the stack stays in view
function jetShow(t,cols){jetsF=jetsF.filter(j=>t-j.t0<4.4&&t-j.t0>-4);for(const j of jetsF){let a=t-j.t0;if(j.quick&&a>.75)a+=.95*(a-.75)**2;else if(!j.quick&&a>1.35)a+=1.1*(a-1.35)**2; /* a drop: all white, then the new room is back soon (v47, the user's choice from a film) */if(a<=FOG0||a>4.4)continue;lz(6,VW/2,-S,VW/2,VH+S,VW*.6,(CALM?.5:1)*(j.quick?.5:1),a,cols[1])}
  fogOn=jetsF.some(j=>{const a=t-j.t0;return a>FOG0&&a<(j.quick?2.2:3)})}
// CO2 cannons: white plumes blasted up from both sides of the track
const CP=26,CJ=8,co2=lights(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms:{uTop:{value:99},tN:{value:CLOUD.value||CLOUD},uTint:{value:new THREE.Color(1,1,1)}},
  vertexShader:'varying vec2 vU;varying vec3 vC;varying float vY,vX;void main(){vU=uv;vC=instanceColor;vec4 q=instanceMatrix*vec4(position,1.);vY=q.y;gl_Position=projectionMatrix*modelViewMatrix*q;vX=gl_Position.x/gl_Position.w;}',
  // r = how thick, g = which puff, b = how fresh
  fragmentShader:'uniform sampler2D tN;uniform vec3 uTint;uniform float uTop;varying vec2 vU;varying vec3 vC;varying float vY,vX;void main(){vec2 p=vU*2.-1.;float r=length(p);if(r>1.||vC.r<.004)discard;float n=texture2D(tN,vU*.42+vec2(vC.g*7.3,vC.g*3.1)).g,m=texture2D(tN,vU*.9-vec2(vC.g*2.3,vC.b*.3)).g;float a=smoothstep(1.,.15,r+(n-.5)*1.1)*(.55+.9*m)*vC.r;float l=.5+.5*dot(normalize(vec3(p,.8)),normalize(vec3(-.3,.8,.5)));gl_FragColor=vec4(mix(uTint,vec3(1.),.1+.45*vC.b)*(.55+.75*l)*(.8+.7*vC.b),clamp(a,0.,1.)*smoothstep(uTop+2.2,uTop-1.5,vY+(n-.5)*3.)*smoothstep(-.2,.8,vY)*smoothstep(-.35,.5,abs(vX)));}'}),CP*CJ);co2.renderOrder=5;
// t = the moment of the blast, may lie ahead: nothing is seen before it, because smoke before the sound made the air feel late. size 1 = a burst, 2 = the drop: four a side, one after another down the room
function cannons(t,size){if(jets2.length&&t-jets2[jets2.length-1].t0<.4)return;for(let k=0;k<(size>1?4:2);k++)for(const s of[-1,1])jets2.push({t0:t+k*.07,x:s*(1+k*1.2),z:-30+k*2,s,size,id:hash(k*3+s+t)});if(jets2.length>CJ)jets2.splice(0,jets2.length-CJ);jetsF.push({t0:t-FOG0,quick:size<2});if(jetsF.length>8)jetsF.splice(0,jetsF.length-8)}
function co2Show(t,cols,kick,wi){const low=wi===2?.42:1;nozY=wi===2?5:9;co2.material.uniforms.uTop.value=wi===2?6:99;jets2=jets2.filter(j=>t-j.t0<2.6&&t-j.t0>-4);co2.visible=jets2.length>0;if(!co2.visible)return;co2.material.uniforms.uTint.value.copy(cols[0]).lerp(cols[1],.3).lerp(WHITE,.1);
  for(let j=0;j<CJ;j++){const J=jets2[j];for(let i=0;i<CP;i++){const n=j*CP+i,a=J?t-J.t0-i*.022*J.size:-1;if(a<=0||a>1.9){co2.setMatrixAt(n,HIDE);continue}
    const e=1-Math.exp(-3.1*a),h=hash(i+J.id*9),h2=hash(i*3.7+J.id),v=(17+4*J.size)*(.72+.4*h),y=nozY*(1-.35*e)+(h-.5)*3*e*low,x=J.x-J.s*e*(1.5+h2)+(h-.5)*2.6*e,z=J.z+v*.6*e,sz=.7+8*e*(.7+.5*h)*(.75+.25*J.size)*(.35+.65*low);
    _lq.setFromAxisAngle(_zx,h*6+a*(h2-.5)*1.5);co2.setMatrixAt(n,_lm.compose(_lp.set(x,y,z),_lq,_ls.set(sz,sz*1.15,1)));co2.setColorAt(n,_lc.setRGB(.8*Math.exp(-a*3.2)*(1-a/1.9)*Math.min(1,a*30),h,Math.exp(-a*3)))}}
  co2.instanceMatrix.needsUpdate=co2.instanceColor.needsUpdate=true}
// the stack bursts out into the room: cubes that fly on the beat for two bars, then fall
const NCU=90,cubeT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#4a4a4a';x.fillRect(0,0,128,128);const g=x.createRadialGradient(64,64,4,64,64,60);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);x.strokeStyle='#fff';x.lineWidth=9;x.strokeRect(9,9,110,110);for(const [r,w] of[[36,6],[12,8]]){x.lineWidth=w;x.beginPath();x.arc(64,64,r,0,7);x.stroke()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t})(),cubeG=(()=>{const g=new THREE.BoxGeometry(1,1,1),a=[];for(const v of[.6,.8,1.3,.35,1.05,.4])for(let i=0;i<4;i++)a.push(v,v,v);g.setAttribute('color',new THREE.Float32BufferAttribute(a,3));return g})(),cubes=lights(cubeG,new THREE.MeshBasicMaterial({fog:false,vertexColors:true,map:cubeT}),NCU),cuB=[...Array(NCU)].map((_,i)=>{const d=8+hash(i*7.1)*22;return {x:(hash(i)*2-1)*.42*d,y:1+(.05+.62*hash(i*5.7))*d*.62,z:-d,s:(.35+.4*hash(i*3.9))*(.7+d*.03),r:hash(i*9.3)*6,x0:(hash(i*1.7)-.5)*4,y0:.5+hash(i*4.3)*5}});let cuN=0;
const throwCubes=k=>{cuN=Math.round(NCU*Math.min(1,k))};
function cubeShow(t,cols,kick){const a=(t-blastT)/BAR;cubes.visible=a>=0&&a<2.6&&cuN>0;if(!cubes.visible)return;const b=a*4,go2=(1-Math.exp(-1.1*a))*1.02+.05*Math.sin(Math.min(1,(b%1)*1.6)*PI),dn=Math.max(0,a-1.3),out=Math.min(1,Math.max(0,(2.6-a)/.7));cubes.count=cuN;
  for(let i=0;i<cuN;i++){const c=cuB[i];cubes.setMatrixAt(i,_lm.compose(_lp.set(c.x0+(c.x-c.x0)*go2,Math.max(.2,c.y0+(c.y-c.y0)*go2-dn*dn*9),-6+(c.z+6)*go2),_lq.setFromAxisAngle(_ld.set(Math.sin(i),Math.cos(i),.4).normalize(),c.r+a*(2+i%3)),_ls.setScalar(c.s*out*(1+.35*kick))));cubes.setColorAt(i,_lc.copy(cols[i&1]).multiplyScalar(1.25+(CALM?.3:1.1)*kick))}
  cubes.instanceMatrix.needsUpdate=cubes.instanceColor.needsUpdate=true}
const NPH=150,phones=lights(new THREE.PlaneGeometry(1,1),addM({map:glowTex}),NPH),phB=[...Array(NPH)].map((_,i)=>[(i&1?1:-1)*(4+hash(i*1.3)*8),2+hash(i*2.9)*1.9,-8-hash(i*4.7)*52,hash(i*6.1)]);let phK=0;
function phoneShow(t,q,dF){phK+=((q?.12+.88*growG:0)-phK)*Math.min(1,dF*(q?1.2:6));phones.visible=phK>.02;if(!phones.visible)return;const n=phones.count=Math.ceil(NPH*phK),sw=beatAt(t)*PI/4;
  for(let i=0;i<n;i++){const [x,y,z,h]=phB[i];phones.setMatrixAt(i,_lm.compose(_lp.set(x+Math.sin(sw+z*.06)*.45,y+Math.abs(Math.cos(sw+z*.06))*.2,z),_li,_ls.setScalar(.36+.3*h)));phones.setColorAt(i,_lc.setRGB(1,.72,.38).multiplyScalar((1.1+1.1*h)*Math.min(1,phK*NPH-i)))}
  phones.instanceMatrix.needsUpdate=phones.instanceColor.needsUpdate=true}
// laser sheets: flat fans of light that ripple through the smoke over your head
const sheets=[-1,1].map(s=>{const g=new THREE.PlaneGeometry(90,90).rotateX(-PI/2).translate(0,0,45),m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{tN:{value:CLOUD.value||CLOUD},uC:{value:new THREE.Color()},uT:{value:0},uW:{value:.6},uK:{value:0}},
  vertexShader:'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D tN;uniform vec3 uC;uniform float uT,uW,uK;varying vec2 vP;void main(){float r=length(vP),a=atan(vP.x,vP.y);float e=smoothstep(uW,uW-.02,abs(a));float n=texture2D(tN,vP*.035+vec2(uT*.05,-uT*.09)).g,q=texture2D(tN,vP*.011+vec2(-uT*.03,uT*.02)).g;float smoke=smoothstep(.25,.85,n*.65+q*.6);float ray=.65+.35*sin(a*90.+q*8.);float rim=smoothstep(.03,.0,abs(abs(a)-uW+.012));gl_FragColor=vec4(uC*(e*(.06+1.1*smoke*smoke)*ray+rim*1.3)*uK*exp(-r*.012)*smoothstep(1.,5.,r),1.);}'}));m.frustumCulled=false;m.position.set(s*8,3.4,-52);m.rotation.order='ZXY';m.visible=false;m.userData.s=s;labRoot.add(m);return m});
function sheetShow(t,cols,k,bq,kick){sheets.forEach((m,i)=>{m.visible=k>.02;if(!m.visible)return;const s=m.userData.s,u=m.material.uniforms;u.uT.value=t;u.uK.value=k*(.3+.5*kick);u.uC.value.copy(cols[1]);u.uW.value=.34+.2*Math.sin(bq*PI/4+i);m.rotation.set(-.13-.09*Math.sin(bq*PI/4+i*PI),-s*(.16+.14*Math.sin(bq*PI/8)),s*(.3+.28*Math.sin(bq*PI/8+i)))})}
let sheetK=0;
// sparks in the air, thrown at you by every kick
const EM=420,emP=new Float32Array(EM*3),emB=[...Array(EM)].map(()=>[(Math.random()-.5)*34,Math.random()*15,Math.random()*80,.5+Math.random()]),emG=new THREE.BufferGeometry();emG.setAttribute('position',new THREE.BufferAttribute(emP,3));
const ember=new THREE.Points(emG,new THREE.PointsMaterial({map:dotTex,color:0xffffff,size:.42,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));ember.frustumCulled=false;labRoot.add(ember);
let travel=0,spinF=0,eqV=0;
// ================= the rooms move: each has its own machinery, driven by the beat =================
// Everything is a smooth function of where a part is in the room, so nothing jumps when the room's repeating strip wraps round.
const instOf=(g,f)=>g.children.filter(o=>o.isInstancedMesh&&f(o)).map(o=>{if(!o.userData.m0){o.userData.m0=o.instanceMatrix.array.slice();o.instanceMatrix.setUsage(THREE.DynamicDrawUsage)}return o});
const tint=o=>{if(!o.instanceColor)o.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(o.count*3).fill(1),3);return o};
const ptsOf=o=>{const a=o.geometry.attributes.position;if(!o.userData.p0){o.userData.p0=a.array.slice();a.setUsage(THREE.DynamicDrawUsage)}return a};
const byMat=m=>o=>o.material===m,byHex=h=>o=>o.material.color&&o.material.color.getHex()===h&&o.material.isMeshBasicMaterial;
const _e=new THREE.Euler(),_p0=new THREE.Vector3(),_q0=new THREE.Quaternion(),_s0=new THREE.Vector3(),_m0=new THREE.Matrix4();
// run f(position, rotation, scale, index) on every copy, starting from where it was built
const moveAll=(o,f)=>{for(let i=0;i<o.count;i++){_m0.fromArray(o.userData.m0,i*16).decompose(_p0,_q0,_s0);_e.set(0,0,0);f(_p0,_e,_s0,i);_q0.multiply(_lq.setFromEuler(_e));o.setMatrixAt(i,_m0.compose(_p0,_q0,_s0))}o.instanceMatrix.needsUpdate=true};
// a tired neon tube: mostly on, with short fits of flicker, more of them on the kick
const flick=(t,id,k)=>{if(CALM)return 1;const fit=hash(Math.floor(t*1.7+id*3.3)+id*17)<.3+.25*k;return fit&&hash(Math.floor(t*19)+id*7.7)<.5?.12:1};
const [HI,DC,ST,PA]=CLUB,mv={};
{ // extra machinery that the rooms did not have
  const hotM=()=>hot(new THREE.MeshBasicMaterial({color:0xffffff,fog:false}));
  // hall: rings inside the disc, each turning on its own axis
  mv.gyro=[11,8.2,5.4].map(R=>{const m=mesh(new THREE.TorusGeometry(R,.13,6,80),hotM(),0,14.5,-52);HALL.still.add(m);return m});
  // mirror ball: patches of light that travel over walls, ceiling and floor as it turns
  mv.NS=190;mv.spots=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),addM({map:glowTex}),mv.NS);mv.spots.material.depthTest=true;mv.spots.frustumCulled=false;mv.spots.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(mv.NS*3),3);ST.still.add(mv.spots);
  mv.dir=[...Array(mv.NS)].map((_,i)=>[Math.asin(Math.max(-.93,Math.min(.8,1-2*(i+.5)/mv.NS))),i*2.39996,.6+.8*hash(i)]);mv.qN=[[0,PI/2,0],[0,-PI/2,0],[-PI/2,0,0],[PI/2,0,0],[0,0,0]].map(a=>new THREE.Quaternion().setFromEuler(new THREE.Euler(...a)));
}
let ballA=0;
function roomMoves(t,dF,wi,q,kick,hat,cols,ten,zone,lv){const bt=beatAt(t),b=Math.floor(bt),ph=bt-b,go=(playing||OPEN)&&t>T0,
  bq=q||!go?bt:b+1-(1-ph)**3,          // machinery snaps to each beat and eases out; in a breakdown it glides
  A=(q?.65+.5*ten:1+.25*lv+.35*zone+(csN&1?.2:1.1)*csK),R=ROOMS[wi],sz=R.scroll.position.z,wob=ten*ten;
  // the whole room breathes with the kick
  const br=(q?.012*Math.sin(bt*PI/4):.022*kick*(1+.4*zone))*(go?1:.2);if(WILD)R.root.scale.set(1+br,1+br*1.3,1);else R.root.scale.set(1,1,1);
  if(wi===0){const D=HALL;
    // spotlights on the trusses sweep the crowd in waves
    for(let k=0;k<5;k++){const z=-3.5-16*k+sz-16;for(const x of[-9,-5.4,5.4,9]){const a=Math.sin(bq*PI/4+z*.06+(x>0?1.6:0))*.75*A,c=Math.cos(bq*PI/8+x)*.35;beam(x,14,z,a,-1,c,17,1.7,cols[(k+(x>0?1:0))&1],(q?.35:.5+1.1*kick)*1.5)}}
    for(const o of instOf(D.scroll,byMat(D.edgeM))){tint(o);for(let i=0;i<o.count;i++){const z=o.userData.m0[i*16+14]+sz;o.setColorAt(i,_lc.setScalar(.35+2.4*Math.max(0,Math.cos(z*.1+bq*PI/2))**4))}o.instanceColor.needsUpdate=true}}
  if(wi===2){ // the lamps swing on their cords (the neon is in looks.js)
    const sw=z=>.62*A*Math.sin(bq*PI/2+z*.09),hang=(p,z)=>{const a=sw(z),l=9.1-p.y;p.x+=Math.sin(a)*l;p.y=9.1-Math.cos(a)*l;return a};
    for(const o of instOf(DC.scroll,o=>o.geometry.type==='CylinderGeometry'&&o.geometry.parameters.radiusBottom===.62))moveAll(o,(p,e)=>{e.z=hang(p,p.z+sz)});
    for(const o of instOf(DC.scroll,byHex(0x0c0302)))moveAll(o,(p,e)=>{e.z=hang(p,p.z+sz)});
    {const a=ptsOf(DC.strobe),p0=DC.strobe.userData.p0;for(let i=0;i<p0.length;i+=3){const g=sw(p0[i+2]+sz),l=9.1-p0[i+1];a.array[i]=p0[i]+Math.sin(g)*l;a.array[i+1]=9.1-Math.cos(g)*l}a.needsUpdate=true}
    for(const o of instOf(DC.scroll,byMat(DC.coneM)))moveAll(o,(p,e)=>{const a=sw(p.z+sz);p.x-=Math.sin(a)*2.4;e.z=a});
    for(const o of instOf(DC.scroll,byMat(DC.tubeM))){tint(o);for(let i=0;i<o.count;i++){const z=o.userData.m0[i*16+14]+sz;o.setColorAt(i,_lc.setScalar((.25+2*Math.max(0,Math.sin(z*.13+bq*PI/2+(i&3)*.5))**2)*flick(t,(i&3)+20,kick*.6)))}o.instanceColor.needsUpdate=true}
    // light leaks through the smoke from the lamps as they swing
    for(let k=0;k<5;k++){const z=-6-12*k+sz-12;for(const x of[-9.6,-3.2,3.2,9.6]){const a=sw(z);beam(x+Math.sin(a)*1.5,9.1-Math.cos(a)*1.5,z,Math.sin(a),-Math.cos(a),0,8,1.5,cols[k&1],(q?.2:.25+.8*kick)*1.3)}}}
  if(wi===3){ // the ball turns, with a push on every kick, and its light travels over the whole room
    const turn=dF*(go?(q?.35+3*wob:.42+1.5*kick+.6*zone):.2);ballA+=turn;RM.uBallA.value=(RM.uBallA.value+turn)%(2*PI);ST.ball.rotation.y=ST.dotsG.rotation.y=RM.uBallA.value;
    for(let i=0;i<mv.NS;i++){const [la,lo,z0]=mv.dir[i],a=lo+ballA,c=Math.cos(la),dx=c*Math.cos(a),dy=Math.sin(la),dz=c*Math.sin(a),ox=0,oy=9.6,oz=-42;
      const tx=Math.abs((dx>0?21.3:-21.3)/(dx||1e-6)),ty=dy>0?6.9/dy:9.4/-(dy||-1e-6),tz=dz<0?68/-dz:1e9,d=Math.min(tx,ty,tz),n=d===tx?(dx>0?1:0):d===ty?(dy>0?3:2):4,s=(.55+d*.03)*z0*(1+.3*kick);
      mv.spots.setMatrixAt(i,_lm.compose(_lp.set(ox+dx*d,oy+dy*d,oz+dz*d),mv.qN[n],_ls.set(s*1.5,s*1.5,1)));mv.spots.setColorAt(i,_lc.copy(i%3===0?cols[0]:i%3===1?cols[1]:WHITE).multiplyScalar(oz+dz*d>-3?0:(q?.7:.45+.95*kick)*z0*1.7))}
    mv.spots.instanceMatrix.needsUpdate=mv.spots.instanceColor.needsUpdate=true;
    // bulbs ride up and down on their cords like a wave; the cages tumble
    const ride=(x,z)=>1.5*A*Math.sin(z*.16+bq*PI/2+(x>0?1.4:0))+(Math.random()-.5)*.3*wob;
    const bo=instOf(ST.scroll,byMat(bulbM)),cp=instOf(ST.scroll,o=>o.geometry.type==='CylinderGeometry'&&o.geometry.parameters.radiusTop===.1),cd=instOf(ST.scroll,byHex(0x1a0a0a));
    if(bo[0]&&cd[0]){const a=ptsOf(ST.bulbs);for(let i=0;i<bo[0].count;i++){const m=bo[0].userData.m0,x=m[i*16+12],z=m[i*16+14]+sz,y0=m[i*16+13],y=Math.max(4,Math.min(14.5,y0+ride(x,z)));bo[0].instanceMatrix.array[i*16+13]=y;if(cp[0])cp[0].instanceMatrix.array[i*16+13]=y+.44;const c=cd[0].instanceMatrix.array;c[i*16+13]=(17+y)/2+.4;c[i*16+5]=17-y-.4;a.array[i*3+1]=y}
      for(const o of[bo[0],cd[0],cp[0]])if(o)o.instanceMatrix.needsUpdate=true;a.needsUpdate=true}
    if(!mv.cage)mv.cage=ST.still.children.filter(byMat(ST.wireM)).map(o=>({o,y:o.position.y,r:o.rotation.y}));
    mv.cage.forEach((c,i)=>{c.o.rotation.set(Math.sin(bq*PI/8+i)*.4*A,c.r+Math.sin(bq*PI/16+i*2)*.6*A,Math.sin(bq*PI/4+i*1.3)*.2*A);c.o.position.y=c.y+Math.sin(bq*PI/4+i*1.1)*1.1*A})}
  if(wi===4){ // the light bars beat like wings; the columns on the walls jump with the song
    for(const o of instOf(PA.scroll,byMat(PA.barM))){tint(o);moveAll(o,(p,e,sc,i)=>{const z=p.z+sz,j=i%19,side=Math.sign(p.x),lvl=j<14?j%7:j-14,w=Math.sin(z*.08+bq*PI/2-lvl*.35);p.y+=(-.5-lvl*.12)*Math.max(-.3,w)*2*A;e.z=side*w*.26*A+(side?0:Math.sin(z*.08+bq*PI/4)*.3*A);sc.x*=1+.08*kick;
        o.setColorAt(i,_lc.setScalar(.35+1.5*Math.max(0,Math.sin(bq*PI/2+lvl*.8+z*.08))**2+.5*kick))});o.instanceColor.needsUpdate=true}
    for(const o of instOf(PA.scroll,byMat(PA.colM))){tint(o);moveAll(o,(p,e,sc,i)=>{const z=p.z+sz,w=.5+.5*Math.sin(z*.17+bq*PI);sc.y*=.35+1.1*w*(.5+.7*kick);sc.x=sc.z=.5;o.setColorAt(i,_lc.setScalar(.5+1.8*w))});o.instanceColor.needsUpdate=true}
    for(let k=0;k<4;k++){const z=-12-20*k+sz-20;for(const s of[-1,1]){const a=Math.sin(bq*PI/4+k*.9)*.7*A;beam(s*15,22,z,-s*(.25+a*.6),-1,.2,24,2.4,cols[(k+(s>0?1:0))&1],(q?.3:.4+1.1*kick)*1.4)}}}
}
//__LOOKS__
const GLIDE=9;let glideB=0,glideW=-1,roomZ=0,floorZ=0;
function theShow(t,dF,wi,q,kick,hat,cols,ten){const cols0=cols;const SHOW=WILD||(!!playing&&!!psyMoment(t)); /* psychedelic is the show of v45 (the user's wish): the ring, the frames and the lights all move with the floor, at two thirds of its speed then */{const P=ROOMS[wi].P,b9=Math.max(0,beatAt(t)),db=Math.min(1,Math.max(0,b9-glideB)),rest=[6,5,4,6,6][wi];glideB=b9;floorZ+=db*(SHOW?GLIDE:GLIDE/2);if(wi!==glideW){glideW=wi;if(!SHOW)roomZ=rest}roomZ=(roomZ+(SHOW?db*GLIDE:Math.min(db*GLIDE,(((rest-roomZ)%P)+P)%P)))%P;ROOMS[wi].scroll.position.z=roomZ}if(psyG>0)cols=turnCols(t,wi,cols);const bt=beatAt(t),b=Math.floor(bt),ph=bt-b,on=(playing||OPEN)&&t>T0?1:0,lv=partyK/3*(1-.85*csK),zone=fire>0?1:0,e=Math.min(1.1,Math.max(0,eAt(Math.max(0,t))))**2,sc=((Math.floor(b/32)%4)+4)%4; // the show has four figures and changes every 8 bars
  if(sc&1)cols=[cols[1],cols[0],cols[2]];// effects take turns, so the room itself stays in view: 0 the ring, 1 frames, 2 lasers and the ring, 3 frames and lasers
  const mixA=Math.min(1,dF*2.5),W=[[1,.22],[.25,1],[.9,.12],[.3,.8]][sc];showA+=((q?1:W[0])-showA)*mixA;showB+=((q?.5:Math.max(W[1],zone*.7))-showB)*mixA;
  {const kd=csN%2*2;showA*=1-.9*csK*mixA*3;showB*=1-.95*csK*mixA*3;sheetK+=((on&&!q&&(csK>.3?kd===2:(sc>1&&lv>.5)||zone)?1:q?.9*ten:0)-sheetK)*mixA;if(csK>.02){comp.exposure*=1-csK*(kd===1?.2:.05);if(kd!==1){glowAt(0,HY[wi],-46,(30+22*kick)*csK,wi===0?SUN:cols[b&1],.5*csK*(CALM?.6:1));for(let j=0;j<3;j++){const a=((ph+j)/3);ringAt(0,HY[wi],-44+a*10,6+a*44,cols[j&1],csK*(1-a)*(1-a)*(.9+.8*kick)*(CALM?.5:1))}}cam.fov-=9*csK*(1-.25*kick);cam.updateProjectionMatrix();if(kd!==2)for(const s of[-1,1]){const y=HY[wi];beam(s*13,24,-30,-s*.55,-.75,.15,34,3.2,WHITE,csK*(2.4+4*kick)*(CALM?.5:1));beam(s*5,26,-34,-s*.16,-1,.1,34,2.4,cols[s>0?1:0],csK*(2.2+3.6*kick)*(CALM?.5:1))}}}sheetShow(t,cols,sheetK,q?bt:b+1-(1-ph)**3,kick);
  const pn=Math.floor(b/32);if(pn!==lastPh){if(lastPh!==null&&pn===lastPh+1&&on&&!q&&(lv>.25||zone))hits.push({t,c:1,k:1.4});lastPh=pn}co2Show(t,cols,kick,wi);
  const HU=on&&!q&&!PSY&&levelNow()===3;if(HU&&!SHOW)ringShow(t,dF,wi,q,kick,hat,cols,ten,zone,lv,sc,on); /* Hands Up has the ring of light on stage, as up to v48 */if(SHOW){ringShow(t,dF,wi,q,kick,hat,cols,ten,zone,lv,sc,on);floorShow(t,q,kick,cols,ten,zone,lv,on)}holdShow(t,dF,cols,kick);danceFloor(t,q,kick,hat,cols,ten,zone,lv,on);danceCrowd(t,wi,q);roomMoves(t,dF,wi,q,kick,hat,cols,ten,zone,lv);
  // frames
  const sp=GLIDE,bright=(q?.24+2.4*ten:(.65+1.35*lv+1.*zone))*showB;spinF+=dF*(.05+.25*lv+.5*zone);if(SHOW||HU)frames3.forEach((o,i)=>{o.visible=i===wi;if(i!==wi)return;for(let j=0;j<FR;j++){const n=b+1+j-1,d=(n-bt)*sp;if(d<-4||!on){o.setMatrixAt(j,HIDE);continue}
      const big=((n%4)+4)%4===0,k=bright*Math.exp(-d*.012)*Math.min(1,Math.max(.08,(d-3)/7))*Math.min(1,(FR*sp-sp-d)/30)*(1+1.6*kick*(j<3?1:.4)),r=(big?1.15:1)*(1+.05*kick);
      _lq.setFromAxisAngle(_ld.set(0,0,1),sc===1?spinF*(n&1?1.4:-1.4):sc===2?n*.21+spinF*.6:Math.sin(spinF+n*.35)*.22*(lv+zone));const sw=sc===3?Math.min(1,d/50):0;o.setMatrixAt(j,_lm.compose(_lp.set(Math.sin(n*.5+spinF)*7*sw,6+Math.cos(n*.37+spinF)*3*sw,-d),_lq,_ls.set(6.6*r,(sc===1||sc===2?7.2:9.4)*r,1)));o.setColorAt(j,_lc.copy(cols[big?1:((n%2)+2)%2]).lerp(WHITE,big?.35:0).multiplyScalar(Math.max(0,k)))}
    o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true});
  // level meters
  if(SHOW)for(let i=0;i<EQN;i++){const tt=t-i*.045,p=((beatAt(tt)%1)+1)%1,v=on*(q?.12+.5*ten*Math.random():(.16+.84*Math.exp(-p*4.5)*Math.min(1,.45+e*.6)+(hatsOn(tt)?.35*Math.exp(-(((p+.5)%1))*7):0))),h=.4+v*(10+4*zone)*(.75+.25*Math.sin(i*2.4+b));for(const s of[0,1]){eq.setMatrixAt(i*2+s,_lm.compose(_lp.set((s?1:-1)*(7.6+i*.1),-.2,-20-i*2.5),_li,_ls.set(.62,h,.62)));eq.setColorAt(i*2+s,_lc.copy(cols[1]).lerp(cols[0],Math.min(1,v)).multiplyScalar(.5+1.3*v))}}
  eq.material.uniforms.uK.value=kick;eq.instanceMatrix.needsUpdate=eq.instanceColor.needsUpdate=true;
  // sparks: forward with the kick, sucked in while the drop builds
  travel+=dF*(q?3-46*ten*ten:7+34*kick*on+70*Math.max(0,fire-.7));for(let i=0;i<EM;i++){const m=emB[i],z=(((m[2]-travel*m[3])%80)+80)%80,w=1-.75*ten*(1-z/80);emP[i*3]=m[0]*w+Math.sin(t*.5+i)*.5;emP[i*3+1]=(m[1]-5)*w+5+Math.sin(t*.8+i*1.7)*.4+(i&1?kick:hat)*.7;emP[i*3+2]=-z}
  emG.attributes.position.needsUpdate=true;comp.exposure*=1+(.18+.12*zone)*kick*on;comp.strength+=.12*kick*on;ember.material.color.copy(cols[1]).lerp(cols[0],.5+.5*Math.sin(bt*Math.PI/4)).multiplyScalar(.5+1.3*kick+.8*ten);ember.material.size=.45+.5*kick+.3*zone;
  // beams from both sides of the stage: a new figure every two bars, a new pose every beat
  if(on&&(!q||ten>0)){const fig=((Math.floor(b/8)%4)+4)%4,A=Math.min(1,ph*3),ease=1-(1-A)*(1-A),nB=3+Math.round(3*lv)+zone,K=(q?.6*ten:.4+1.*lv+.6*zone)*(.3+.9*Math.exp(-ph*2.4));
    const pose=(n,i,s)=>{const u=i/(nB-1)-.5;return fig===0?s*(.25+u*1.5)*((n&1)?1:.45):fig===1?-s*(.55+.3*u)+((n&1)?.35:-.35)*u*3:fig===2?Math.sin(n*.9+i*1.1)*.9:s*(((n+i)&1)?.9:.15)+u*.3};
    for(const s of[-1,1])for(let i=0;i<nB;i++){const a=pose(b-1,i,s)*(1-ease)+pose(b,i,s)*ease;beam(s*(5+i*.8),2,-42,Math.sin(a),Math.cos(a),.35,70,2.4+zone,cols[(i+b)&1],K*6)}}
  if(on&&!q&&((sc>1&&lv>.25)||zone)){const k=(.25+1.1*hat+.5*zone*kick);for(const s of[-1,1])for(let i=0;i<(lv>.9?5:7);i++){const a=s*(.35+i*.17+.16*Math.sin(t*.7+i*.4));beam(s*11,1,-50,Math.sin(a),Math.cos(a)*.8,.55,95,.2,cols[(i+(b&1))&1],k*7)}}
  if(!WILD&&tileK<.02)for(const h of hits){const a=(t-h.t)/1.6;if(a>=0&&a<1)ringAt(0,.12,-3,16+a*76,cols[h.c],(1-a)**2*h.k*1.1)} // a wave of light over the floor: what the lit tiles used to carry
  // the kick rolls out across the floor
  if(on&&!q&&lv>.9&&!CALM)for(const s of[-1,1])for(let i=0;i<3;i++){const a=s*(.2+.38*i)+.35*Math.sin(bt*PI/8+i*1.3);beam(s*3,3,-47,Math.sin(a),Math.cos(a),.35,90,1.5,cols[i&1],1.6+3.4*kick)}
  if(on&&!q)for(let j=0;j<2;j++){const a=(ph+j)/2;ringAt(0,.12,-4,4+a*64,cols[j?1:0],Math.exp(-a*3.4)*(.5+.6*lv+.6*zone))}
  if(boom>0){const f=1-boom;for(let j=0;j<4;j++)ringAt(0,.3+j*1.6,-30,6+f*(130-j*18),cols[j&1],boom*boom*1.1);glowAt(0,6,-44,24+70*f,cols[0],boom**4*1.1);comp.exposure*=1-.5*Math.min(1,f*5)*boom;flash*=Math.pow(.02,dF);scene.fog.color.multiplyScalar(1-.6*boom);scene.background.multiplyScalar(1-.6*boom)}
  // the camera nods with the kick and leans with the bars
  const lean=(Math.sin(bt*Math.PI/8)*.022+((b&1)?1:-1)*.012*kick*on)*(q?.4:1);cam.rotateZ(lean);cam.position.y+=on*(q?0:-.16*kick)+(Math.random()-.5)*.12*ten*ten;cam.fov+=on*(q?-13*ten*ten:-(2.6+2.4*zone)*kick)+16*Math.max(0,boom-.3);cam.updateProjectionMatrix();
  roomLook(t,dF,wi,q,kick,hat,cols0,ten);moments(t,dF,wi,q,kick,cols0);
}
// ---- layout
let S=0,BX=0,BY=0;
function layout(){const t=64,b=34;S=Math.min((VW-16)/N,(VH-t-b)/M);BX=(VW-S*N)/2;BY=t+Math.max(0,(VH-t-b-S*M)*.5)}
const cellXY=(c,r)=>[BX+(c+.5)*S,BY+(r+.5)*S];
// ---- touch: slide to move, tap to turn, flick down to drop, drag down slowly to lower
// every finger is followed on its own, so a resting thumb or a lift the phone never reported can't block the others
const fingers=new Map();
// The strip with the buttons counts too: that is where a thumb rests. A slide may even begin on a button; then the button is not pressed
const bar=$('bar');let eat=0;
const down=e=>{const btn=!!(e.target.closest&&e.target.closest('button'));if(e.currentTarget===cv)try{cv.setPointerCapture(e.pointerId)}catch(x){}if(over||!playing||OPEN)return;if(card&&card.age>1.2)card.age=Math.max(card.age,CARD-.5);
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t0:now(),moved:false,btn,b:cur2,vy:0,ly:e.clientY,lt:now()})};
// the first step comes at half a column, so a slide answers at once. A quick swipe can cross several columns between two pictures: all of them count
const slide=(tc,x,y)=>{let q;while(Math.abs(x-tc.x)>(q=S*(tc.moved?.72:.5))){const d=Math.sign(x-tc.x);tc.moved=true;tc.x+=d*q;tc.y=y;if(!move(d)){lean(d);tc.x=x;break}}};
const drag=e=>{const tc=fingers.get(e.pointerId);if(!tc||over||!playing)return;const x=e.clientX,y=e.clientY,n=now();
  if(n>tc.lt){tc.vy=tc.vy*.4+.6*(y-tc.ly)/(n-tc.lt);tc.ly=y;tc.lt=n}
  if(tc.b!==cur2){tc.b=cur2;tc.y=y;tc.used=true} // a new block never inherits the push that dropped the last one
  const down=y-tc.y,side=x-tc.x;if(!tc.used&&down>S*.7&&down>Math.abs(side)*1.4&&tc.vy>.55){tc.moved=true;hard();tc.b=cur2;tc.used=true;tc.y=y;tc.x=x;return}
  if(tc.used&&tc.vy<.15){tc.used=false;tc.y=y}
  if(Math.abs(side)>S*(tc.moved?.72:.5))slide(tc,x,y);
  else if(!tc.used&&down>S*.9&&down>Math.abs(side)){tc.moved=true;tc.y+=S*.9;if(!fuse&&!(coach&&coach.i<3)&&!clash(cur2.c,cur2.r+1))cur2.r++}};
// a tap may wobble or linger a little: up to the first step of a slide it still turns, so no touch is lost in between
const lift=e=>{const p=fingers.get(e.pointerId);if(!p)return;fingers.delete(e.pointerId);if(e.type==='pointerup'&&!over&&playing){
  if(Math.abs(e.clientX-p.x)>Math.abs(e.clientY-p.y))slide(p,e.clientX,e.clientY); // the last bit of a quick swipe may come only with the lift
  if(!p.moved&&!p.btn&&Math.hypot(e.clientX-p.x0,e.clientY-p.y0)<S*.5&&now()-p.t0<500)turn()}if(p.moved&&p.btn)eat=now()};
for(const el of[cv,bar]){el.addEventListener('pointerdown',down);el.addEventListener('pointermove',drag);el.addEventListener('pointerup',lift);el.addEventListener('pointercancel',lift)}
bar.addEventListener('click',e=>{if(now()-eat<400){eat=0;e.stopPropagation();e.preventDefault()}},true);
// While the music plays only Pause and Next are there; restart, songs and settings come with Pause, where a thumb can't hit them by mistake.
// SoundCloud's player works out of sight. Its rules ask for this line: who uploaded the song, their logo, and a link to it
const credit=document.createElement('a');credit.id='credit';credit.target='_blank';credit.rel='noopener';credit.innerHTML='<span></span><i role="img" aria-label="SoundCloud"></i>';bar.append(credit);
let credOf=null,credAt=0,credOk=false;const credSay=(title,by,url)=>{credit.firstChild.textContent=title+' · '+by;credit.href=/^https:\/\/(www\.|m\.)?soundcloud\.com\//.test(url||'')?url:'https://soundcloud.com'};
setInterval(()=>{const on=playing&&!over;if(on!==bar.classList.contains('through'))bar.classList.toggle('through',on);
  if(credOf!==SONG){credOf=SONG;credOk=false;credAt=now();credSay(SONG.title,SONG.artist,SONG.url)}
  if(!credOk&&playing&&!stalled&&!(coming&&coming.at)&&now()-credAt>1500&&w.getCurrentSound){credAt=now();const s=SONG,d=deck;w.getCurrentSound(x=>{if(!x||!x.user||s!==SONG||d!==deck)return;credOk=true;credSay(SONG.title,x.user.username||SONG.artist,x.permalink_url)})}},200);
addEventListener('touchend',e=>{if(!e.touches.length)fingers.clear()});addEventListener('blur',()=>fingers.clear());
addEventListener('keydown',e=>{if(!playing||over)return;const f={ArrowLeft:()=>move(-1),ArrowRight:()=>move(1),ArrowUp:turn,ArrowDown:hard}[e.key];if(f){e.preventDefault();f()}});
// ---- the room follows the board
LAB.k=(l,kick)=>(CALM?.4:1)*Math.min(1.7,kick*(.95+.09*Math.min(5,streak)+.35*fire)+.6*pulse[l]);
LAB.cue=t=>{if(!playing)return userPaused&&!OPEN&&!over&&t>0?'PAUSED':'';const q9=calm(t);/* while the light is held only the hold speaks (v48) */if(held&&!q9&&!fuse&&!coach){const n=sq.length,b=store2.get('htb-hold-'+SONG.id,0);const nx=PAY.find(x=>n<x[0]);return n+(n===1?' SQUARE · ':' SQUARES · ')+(nx?nx[0]+' PAYS ×'+nx[1]:'PAYS ×'+PAY[PAY.length-1][1])+(b>=5?' · RECORD '+b:'')}if(!q9&&warnK>.5&&!safe()&&!held)return 'TOO HIGH SOON · CLEAR SOME';if(tw&&t-tw.a<5*BAR&&!(tw.k==='defuse'&&bombFree>tw.a))return TWN[tw.k][1];if(fuse||coach)return '';if(encOn)return 'EVERYTHING PAYS DOUBLE';if(rowN&&store2.get('htb-rows',0)<5)return 'A ROW IS COMING UP';if(nu===1&&ringB)return 'BOTH COLOURS GO';if(ringL&&ringL.on)return 'SURROUND THESE 3 · WALLS COUNT';if(landed<3)return 'SLIDE · TAP TO TURN · SWIPE DOWN';if(calm(t)&&bd&&bd.k<bd.R.length){return 'GROW ONE BIG PATCH FOR THE DROP'}if(grid.some(o=>o&&o.bomb))return 'CLEAR THE BOMB BEFORE IT REACHES ZERO';if(nu>3&&t>=goalMsg&&t-goalMsg<4)return '◆ GOAL REACHED';if(canHold()&&store2.get('htb-holds',0)<4)return nu===3?'NEW · HOLD STOPS THE LIGHT: BUILD MORE, EARN MORE':'PRESS HOLD, THEN BUILD';if(nu>0&&nu<3&&t>T0&&((t-T0)/BAR)%32>1&&((t-T0)/BAR)%32<8&&!(nu===1&&rings))return NEW[nu];if(nu>3&&results.length&&t<T0+7*BAR&&t>T0+BAR)return '◇ '+(()=>{const i=Math.min(2,Math.floor((t-T0-BAR)/(2*BAR))),G=GOAL[goalsOf(SONG)[i]];return G[0](G[1][Math.min(2,goalGot(SONG)[i])]).toUpperCase()})();if(!cleared)return sq.length?'NOW THE LIGHT CLEARS IT':psyB>.5?'4 SPEAKERS OR 4 LAMPS MAKE A SQUARE':'MAKE 2×2 SQUARES OF ONE COLOUR';return ''};
// share a score: the link opens the same song with this score to beat
const plain=n=>Math.round(n).toLocaleString('en-US');
async function share(text,query,btn){const url=new URL('../',location.href.split('?')[0]).href+query,was=btn.textContent;try{if(navigator.share)await navigator.share({title:'Block Party',text,url});else{await navigator.clipboard.writeText(text+' '+url);btn.textContent='Link copied'}}catch(e){if(e&&e.name==='AbortError')return;btn.textContent='Could not share'}if(btn.textContent!==was)setTimeout(()=>btn.textContent=was,2500)}
// a song the player added travels inside the link: the friend's phone fetches the rest from SoundCloud
const songQ=s=>s.mine?`add/?u=${s.id.slice(1)}&b=${s.bpm}&t=${s.T0}&p=${s.par}&r=${s.world}&k=${s.secs.map(q=>q.kind[0]+q.a+'-'+q.drop).join('_')}`:'?s='+s.id;
const shareSong=(x,btn)=>share(`I scored ${plain(x.score)} ${'★'.repeat(x.stars)+'☆'.repeat(3-x.stars)} on ${x.s.title}${(x.lv??lvl)?' (Hard)':''}. Can you beat it?`,songQ(x.s)+`&beat=${x.score}&seed=${x.seed||seed}${(x.lv??lvl)?'&lv=1':''}`,btn);
const endShare=document.createElement('button');endShare.id='endshare';endShare.textContent='Share my score';$('again').after(endShare);
LAB.end=()=>{commit();if(coach)coachEl.style.display='none';endShare.style.display=results.some(y=>y.score>0)?'':'none';endShare.onclick=()=>{const l=results,x=l[l.length-1];if(l.length===1)shareSong(x,endShare);else share(`I scored ${plain(l.reduce((a,y)=>a+y.score,0))} over ${l.length} songs. Can you beat it?`,'',endShare)};const l=results,x=l[l.length-1];if(!x){endCard('SET OVER','');return}
  const row=y=>`<div style="display:flex;justify-content:space-between;gap:14px;padding:5px 0"><span style="text-align:left">${y.s.title}</span><b style="color:#ffe08a;white-space:nowrap">${starRow(y.stars)}</b></div>`;
  endCard(l.length>1?'SET COMPLETE':x.isBest?'NEW BEST':'SONG COMPLETE',l.length>1?`<b style="font-size:30px;color:#fff3e2">${l.reduce((a,y)=>a+y.score,0)}</b><div style="width:270px;margin:8px auto 0;max-height:34vh;overflow:auto">${l.map(row).join('')}</div>`:`${x.s.title}${RIVAL.n&&RIVAL.id===x.s.id?`<br><b style="color:#fff3e2">${x.score>RIVAL.n?'You beat your friend’s':'Your friend is ahead with'} ${plain(RIVAL.n)}</b>`:''}<div style="font-size:52px;line-height:1.3;color:#ffe08a">${starRow(x.stars)}</div><b style="font-size:26px;color:#fff3e2">${x.score}</b><br>Best on this song: ${bestOf(x.s)}<div style="display:inline-block;margin:10px 0 6px;font-size:14px;padding:0 14px">${goalList(x.s,true)}</div><br>Biggest drop: ${bestDrop} squares${dropAll?`<br>Drops you set off: ${dropHits} of ${dropAll}`:''}<br>Biggest sweep: ${bestSweep} · Longest streak: ${bestStreak}`)};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&curSong&&!over){saveLine();saveStars();grow(120)}});
const lvlBtn=document.createElement('button');lvlBtn.sync=()=>{const l=store2.get('htb-level',0)?1:0;lvlBtn.innerHTML=`Level: ${l!==lvl?'<span style="color:#b9a994">from the next song</span>':''}<b>${LVN[l].toLowerCase()}</b>`};lvlBtn.onclick=()=>{store2.set('htb-level',store2.get('htb-level',0)?0:1);lvlBtn.sync()};
const wildBtn=document.createElement('button');wildBtn.sync=()=>{wildBtn.innerHTML=`Look: <b>${WILD?'psychedelic':'clean'}</b>`};wildBtn.sync();wildBtn.onclick=()=>{WILD=!WILD;store2.set('htb-wild',WILD);wildBtn.sync()};
const calmBtn=()=>{const b=document.createElement('button');b.className='calm';const f=()=>{b.innerHTML=`Calm lights: <b>${CALM?'on':'off'}</b>`};f();b.style.cssText='background:#1c140e;color:#eadfce;border:1px solid #3a2c20;font-size:15px;padding:10px 18px';b.onclick=()=>{CALM=!CALM;store2.set('htb-calm',CALM);document.querySelectorAll('button.calm').forEach(x=>x.sync())};b.sync=f;return b};
// the rooms a song goes through, in order: a wider picture means you stay longer (v48, the user's choice out of three). Same rule as roomTurns()
const PIC='../rooms/',visits=s=>{const B=240/s.bpm,sc=s.secs,T=[0,...sc.map(x=>x.drop)];for(const st of[s.T0,...sc.map(x=>x.drop)]){const nx=sc.find(x=>x.a>st+.5),end=Math.min(nx?nx.a:1e9,s.dur)-16*B;if(sc.some(x=>st>=x.a&&st<x.drop))continue;for(let t=st+64*B;t<=end;t+=64*B)T.push(t)}T.sort((a,b)=>a-b);return T.map((t,i)=>[((s.world||0)+i)%NWORLD,(T[i+1]||s.dur)-t])},
 strip=s=>`<span style="display:flex;gap:2px">${visits(s).map(([w,d])=>`<span style="flex:${Math.max(.12,d/s.dur).toFixed(3)} 1 0;height:30px;background:url(${PIC}r${w}.jpg) 50% 54%/cover"></span>`).join('')}</span>`;
// the song list: pick one and the music carries on from there
showPicker=()=>{$('pickclose').nextElementSibling.nextElementSibling.textContent=lvl?'Choose a song. Stars and scores are for Hard':'Choose a song';const len=s=>Math.floor(s.dur/60)+':'+String(Math.floor(s.dur%60)).padStart(2,'0');
  $('plist').innerHTML=`<button data-q="shuf" style="display:block;width:100%;text-align:left;margin:0 0 14px;padding:16px;background:#ff9a3c;color:#1a0d02;border-radius:12px"><span style="font:800 18px system-ui;display:block">▶ Shuffle everything</span><span style="font-weight:600;font-size:14px">${shown().length} tracks, one after another</span></button><button data-add="1" style="display:block;width:100%;text-align:left;margin:0 0 14px;padding:14px 16px;background:#1c140e;color:#fff3e2;border:1px solid #ff9a3c88;border-radius:12px"><span style="font:800 17px system-ui;display:block">+ Add a song from SoundCloud</span></button><div style="font:600 14px system-ui;color:#ffe08a;margin:0 2px 14px">◆ ${goalAll()} of ${SONGS.length*9} goals</div>`+shown().map(s=>{const b=bestOf(s);return `<button data-q="${s.id}" style="display:block;width:100%;text-align:left;margin:0 0 10px;padding:0;overflow:hidden;background:#17110d;border:1px solid #3a2c20;border-radius:12px">${strip(s)}<span style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:9px 14px 11px"><span><span style="font:800 17px system-ui;color:#fff3e2;display:block">${s.title}</span><span style="font:600 13px system-ui;color:#b9a994">${s.artist} · ${len(s)}</span></span><span style="text-align:right;white-space:nowrap"><span style="font-size:18px;color:#ffe08a;display:block">${starRow(starsOf(s))}</span><span style="font-size:12px;color:#ffe08a;display:block;letter-spacing:.02em">${goalRow(goalSum(s))}</span><span style="font:600 13px system-ui;color:#b9a994">${b||'not played'}</span></span></span></button>`}).join('');
  {const h=hiddenIds().map(id=>SONGS.find(s=>s.id===id)).filter(Boolean);if(h.length&&shown().length<SONGS.length)$('plist').innerHTML+='<div style="margin:26px 0 10px;font:700 14px/1.35 system-ui;color:#b9a994">Put away</div>'+h.map(s=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0 0 10px;padding:8px 8px 8px 16px;border:1px solid #3a2c20;border-radius:12px"><span style="font:600 15px system-ui;color:#b9a994">${s.title}</span><button data-back="${s.id}" style="background:#1c140e;color:#eadfce;border:1px solid #3a2c20;font-size:14px;padding:9px 14px;white-space:nowrap">Bring back</button></div>`).join('')}
  $('plist').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.add){location.href='../add/';return}if(b.dataset.back){store2.set('htb-hidden',hiddenIds().filter(x=>x!==b.dataset.back));const y=$('pick').scrollTop;showPicker();$('pick').scrollTop=y;return}SKIP();location.search=b.dataset.q==='shuf'?shufQ():'?s='+b.dataset.q+'&set=1'});$('pick').style.display='block'};
$('nexttrk').onclick=()=>{const v=SONGS.filter(s=>s===SONG||shown().includes(s));location.search='?s='+v[(v.indexOf(SONG)+1)%v.length].id+'&set=1'};
// skip a song, or put it away for good (the list can bring it back)
const skipSong=()=>{if(over)return;userPaused=false;if(SETMODE)goNext();else{w.pause();playing=false;endSet(true)}};
if(SETMODE){$('skip').style.display='';$('skip').onclick=skipSong}
{const b=document.createElement('button');b.id='putaway';b.textContent="Don't play this song again";b.style.cssText='background:#1c140e;color:#eadfce;border:1px solid #3a2c20;font-size:15px;padding:10px 18px;margin-top:10px';b.onclick=()=>{store2.set('htb-hidden',[...new Set([...hiddenIds(),SONG.id])]);$('panel').classList.remove('on');skipSong()};$('panel').appendChild(b)}
$('again').onclick=()=>{if(SETMODE&&setPlayed>1)location.reload();else{results=[];restartSong()}};$('restart').onclick=()=>restartSong();
$('panel').querySelector('.row:last-of-type').prepend(calmBtn(),sndBtn(),lookBtn());
// everything played since the page was opened, in the settings panel, for whoever wants to look
{const d=document.createElement('div');d.id='played';d.className='extra';d.style.cssText='display:none;margin:12px 0 0;padding:10px 12px;border:1px solid #3a2c20;border-radius:12px;font-size:14px;color:#d8c4aa';$('putaway').before(d);
  $('set').addEventListener('click',()=>{const l=results;d.style.display=l.length?'':'none';if(!l.length)return;const sum=l.reduce((a,y)=>a+y.score,0);d.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><b style="color:#fff3e2">${l.length===1?'1 song':l.length+' songs'} so far · ${plain(sum)}</b><button style="background:#1c140e;color:#eadfce;border:1px solid #3a2c20;font-size:14px;padding:7px 12px">Share</button></div><div style="max-height:18vh;overflow:auto;margin-top:6px">${[...l].reverse().map(y=>`<div style="display:flex;gap:10px;padding:3px 0"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${y.s.title}</span><span style="color:#ffe08a;white-space:nowrap">${starRow(y.stars)}</span><span style="min-width:60px;text-align:right">${plain(y.score)}</span></div>`).join('')}</div>`;
    const b=d.querySelector('button');b.onclick=()=>l.length===1?shareSong(l[0],b):share(`I scored ${plain(sum)} over ${l.length} songs. Can you beat it?`,'',b)})}
{const b=document.createElement('button');b.id='sharebest';b.className='extra';b.style.cssText='background:#1c140e;color:#eadfce;border:1px solid #3a2c20;font-size:15px;padding:10px 18px;margin:0 8px 0 0';b.onclick=()=>{const n=Math.max(score,bestOf(SONG));shareSong({s:SONG,score:n,seed:store2.get('htb-seed-'+KID(SONG.id),seed),stars:Math.max(starsOf(SONG),starsNow())},b)};$('putaway').before(b);$('set').addEventListener('click',()=>{const n=Math.max(score,bestOf(SONG));b.style.display=n>0?'':'none';b.textContent='Share my best here: '+plain(n)})}
// the two kinds of block must never look alike: if the room's own colour drifts to the accent, use its opposite
const HARD=[0xff8436,0xff4ae0,0xff3a24,0xff3a2a,0x7a4cff].map(c=>new THREE.Color(c)),_h1={},_h2={},_h3={},THIRD=[0xffd21a,0x14f0a0,0xff3ad0,0x9a4cff,0x20c8ff].map(c=>new THREE.Color(c));
const SUN=new THREE.Color(0xff7a18),ICE=new THREE.Color(0x2ad4ff),AMBER=new THREE.Color(0xff9a24),BACK=[.44,.44,.6,.42,.46]; // BACK: how dark the glass behind the blocks is, per room
// the speakers (solid blocks) always have the warm colour and the lamps (rings) the cool one, in every room: up to v46 it was the other way round in the violet room, so orange changed sides when the room did
const COL=()=>{const w=worldAt(gt()),a=cur.hi.clone(),b=(w===2?ICE:ACCENT[w]).clone();a.getHSL(_h1);b.getHSL(_h2);const d=Math.abs(_h1.h-_h2.h),g=Math.min(d,1-d);if(g<.16)a.lerp(HARD[w],1-Math.max(0,(g-.1)/.06));
  // the third colour: whichever candidate is furthest from both
  a.getHSL(_h1);const gap=(x,y)=>{const e=Math.abs(x-y);return Math.min(e,1-e)};let bc=null,bg=-1;for(const c of THIRD){c.getHSL(_h3);if((gap(_h3.h,.38)<.11||gap(_h3.h,.88)<.07)&&(gap(_h1.h,0)<.07||gap(_h2.h,0)<.07))continue;const v=Math.min(gap(_h3.h,_h1.h),gap(_h3.h,_h2.h));if(v>bg){bg=v;bc=c}}return w===4?[b,a,bc.clone()]:[a,b,bc.clone()]};
// ================= blocks: glass and neon, drawn by their own small shader above the room =================
// layers from the back: the room, the board (cx), the blocks (GL), light effects and text (tx)
const layer=()=>{const c=document.createElement('canvas');c.className='layer';c.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none';cv.parentNode.insertBefore(c,$('msg'));return c};
const gcv=layer(),tcv=layer(),tx=tcv.getContext('2d'),gl=gcv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false});
const FL=22,MAXT=260,tb=new Float32Array(MAXT*FL);let tn=0,glr=1;
const PR=(()=>{const mk=(a,b)=>{const p=gl.createProgram(),s=[a,b].map((x,i)=>{const o=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(o,x);gl.compileShader(o);gl.attachShader(p,o);return o});gl.linkProgram(p);return{p,s}},VS=`#version 300 es
#ifndef RM
#define RM -1
#endif
layout(location=0) in vec2 q;layout(location=1) in vec4 aP;layout(location=2) in vec4 aC;layout(location=3) in vec4 aS;layout(location=4) in vec4 aM;layout(location=5) in vec4 aB;layout(location=6) in vec2 aE;
uniform vec2 uR;uniform float uPass;out vec2 p,w;flat out vec4 vC,vS,vM,vB,vG,vX,vY,vQ[4];flat out vec2 vE;flat out vec3 vH;uniform float uK,uAmp,uT2,uCa,uBt;float hit(float x,float d){return smoothstep(0.,.10,x)*exp(-max(x-.1,0.)*d)*smoothstep(1.,.86,x);}vec3 hue(vec3 c,float a){vec3 k=vec3(.57735);return c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a));}
void main(){
#if RM>=0
if(max(int(aM.z+.5),0)!=RM){gl_Position=vec4(2.,2.,2.,1.);return;} // a block of another room
#endif
p=q*(uPass>.5?1.12:1.75);float c=cos(aP.w),s=sin(aP.w);vec2 o=p*vec2(1.+.05*aS.y,1.-.03*aS.y)*aP.z*.5;o.x*=aM.w;w=aP.xy+vec2(o.x*c-o.y*s,o.x*s+o.y*c);vC=aC;vS=aS;vM=aM;vB=aB;vE=aE;int m=int(aM.x+.5);vec4 J=vec4(m&1,(m>>1)&1,(m>>2)&1,(m>>3)&1);vec2 lo=-.9-.7*J.xz,hi=.9+.7*J.yw;vG=vec4((lo+hi)*.5,(hi-lo)*.5);
 vec3 c_=aC.rgb;c_=max(vec3(0),mix(vec3(dot(c_,vec3(.3,.55,.15))),c_,1.45));vC.rgb=c_;vH=sqrt(c_+.02);
 bool sl=aS.w>.5;float g_=sl?smoothstep(0.,.5,aB.w):0.,he=sl?.42+.45*uK:aS.x,lf=aS.z>.985&&aS.z<.995?.55:1.,am=min(1.,uAmp*2.)*(1.-.6*uCa)*lf,KP=fract(uBt),bI=uBt*(1.-.5*uCa),Z=mix(.5,aB.z,g_),T=uT2,ag=aB.w;vX=vec4(g_,he,.6+.6*he,Z);vY=vec4(uK*(.3+he),am,hit(KP,3.4)*am,lf);
 int Rm=int(aM.z+.5);bool lamp=aC.w>.5;vQ[0]=vQ[1]=vQ[2]=vQ[3]=vec4(0.);
 if(Rm==1&&lamp){for(int i=0;i<2;i++){float f=float(i),on=i==0?1.:g_*(sl?smoothstep(.15,.65,ag):0.),tn=bI*.7854+f*2.4,an=.42*sin(tn),ir=1./(.76+.04*g_-.27*f);vQ[i]=vec4(cos(an)*ir,sin(an)*ir,.25+.03*sin(bI*.3927)-(i==0?.09*g_:.9-1.13*on),on);vQ[2+i]=vec4(1./(mix(.42,.36,g_)+.10*cos(tn)),ir,0.,0.);}} // the hall's rings: cos and sin over size, height, there or not; 1/slant, 1/size
 if(Rm==2&&lamp){float n=4.+2.*g_,fo=fract(.5*(bI+.14*sin(6.2832*uBt)*(1.-uCa))),rd=fract(bI*.5)*7.5-.6;vQ[3].w=pow(.62,fo); // frames: how bright each of the seven is, and how much of the racing light it has (0-6, 7-13); the size of the first one that sinks
  for(int i=0;i<7;i++){float dp=i==0?0.:float(i)-1.+fo,ra=(dp-rd)/.62;vQ[i/4][i%4]=exp(-dp*.5)*smoothstep(n-.02,n-1.1,dp);vQ[(i+7)/4][(i+7)%4]=exp(-ra*ra)*lf*smoothstep(n,n-1.,dp);}}
 if(Rm==3&&!lamp){float an=-.13/(1.+max(aE.x,aE.y)*g_*2.);vQ[0]=vec4(cos(an),sin(an),0.,0.);} // snake: its slant
 if(Rm==3&&lamp){float n=1.50+.16*sin(bI*.7854)*(1.-g_)+(sl?max(0.,ag-.2)*5.:0.),e1=(n-.62)*6.2832,k1=1./(1.+.06*vY.z);vQ[0]=vec4(cos(-bI*.7854)*k1,sin(-bI*.7854)*k1,n,0.);vQ[1]=vec4((mix(.37,.36*.75/Z,g_)+n*mix(.27,.47*.75/Z,g_))*vec2(cos(e1),sin(e1)),0.,0.);} // spiral: its turn, its length, where it ends
 if(Rm==5&&!lamp){vec3 cor=hue(c_,-.27);cor=max(cor-.75*min(cor.r,min(cor.g,cor.b)),0.)+.03;vQ[0]=vec4(cor,0.);vQ[1]=vec4(max(hue(c_,.16),0.),am*exp(-KP*2.6)*sin(KP*9.4248));} // liquid: its two other colours, how it slops over
gl_Position=vec4(w/uR*vec2(2,-2)+vec2(-1,1),0,1);}`,FS=`#version 300 es
#ifndef RM
#define RM -1
#endif
precision highp float;
#if RM==4
uniform sampler2D uCube;
#endif
in vec2 p,w;flat in vec4 vC,vS,vM,vG,vX,vY,vQ[4];flat in vec3 vH;out vec4 o;uniform float uT,uK,uS,uSw,uTen,uPass,uPh,uAmp,uLook;uniform vec3 uRoom;
uniform float uT2;flat in vec4 vB;flat in vec2 vE;
float ln(float x,float w,float q){float t=clamp((w+q-abs(x))*(1./(1.3*q)),0.,1.);return t*t*(3.-2.*t);}
// smoothstep whose reach (1/(b-a)) is already known
float sr(float x,float a,float r){float t=clamp((x-a)*r,0.,1.);return t*t*(3.-2.*t);}
float tn(float y,float x){vec2 q=abs(vec2(x,y));float a=min(q.x,q.y)/max(max(q.x,q.y),1e-9),s=a*a,r=(((-.0464964749*s+.15931422)*s-.327622764)*s*a+a)*.1591549;r=q.y>q.x?.25-r:r;r=x<0.?.5-r:r;return y<0.?-r:r;}
float hx(vec2 p){p=abs(p);return max(p.x*.866+p.y*.5,p.y);}
vec4 comb(vec2 p){vec2 s=vec2(1.732,1.),a=mod(p,s)-s*.5,b=mod(p-s*.5,s)-s*.5,g=dot(a,a)<dot(b,b)?a:b;return vec4(g,p-g);}
float rnd(vec2 i){return fract(sin(dot(i,vec2(12.9,78.2)))*43758.5);}
vec2 turn(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x+s*p.y,-s*p.x+c*p.y);}
// a hoop hanging in the air, seen at a slant: x = how far from its line, y > 0 where it passes in front
vec2 hoop(vec2 p,float R,float a,float k){p=turn(p,a);vec2 e=vec2(R,R*k);float m=length(p/e);return vec2(m*(m-1.)/(length(p/(e*e))+.001),p.y);}
uniform float uCa,uBt;float gE;vec3 hue(vec3 c,float a){vec3 k=vec3(.57735);return c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a));} // the same colour, a little further round the circle
float hit(float x,float d){return smoothstep(0.,.10,x)*exp(-max(x-.1,0.)*d)*smoothstep(1.,.86,x);} // up fast, down softly, and at rest when the next kick comes
// distance to the block's edge; sides that touch the same patch run on without a gap or a round corner
vec3 box(vec2 p){p-=vG.xy;float r=.27;vec2 k=abs(p)-vG.zw+r,o=max(k,0.),s=vec2(p.x<0.?-1.:1.,p.y<0.?-1.:1.);float l=length(o);
 return vec3(l+min(max(k.x,k.y),0.)-r,l>0.?s*o/l:k.x>k.y?vec2(s.x,0.):vec2(0.,s.y));}
void main(){float ty=vC.w,heat=vS.x,al=vS.z,st=vS.w;bool rest=al>.985&&al<.995;vec3 c=vC.rgb;vec3 bx=box(p);float d=bx.x,px=fwidth(p.x)*1.1;vec2 g=bx.yz;
#if RM<0
int F=int(vM.z+.5);
#else
const int F=RM;
#endif

 // where slabs join, the block stops exactly at its own cell
 float cell=(st>.5)?step(max(abs(p.x),abs(p.y)),1.03):1.,in_=smoothstep(px,-px,d)*cell;
 if(uPass<.5){float sq=max(abs(p.x),abs(p.y)),gk=st>1.5?.8:st>.5?.3+.5*uK:.05+.62*heat,glow=exp(-max(d,0.)*4.2)*gk*(rest?.45:1.)*smoothstep(1.75,1.1,sq)*(1.-in_)*(st>.5?step(d,2.)*step(-.0,d):1.);o=vec4(pow(max(1.-exp(-c*glow*1.2),0.),vec3(1./1.6))*(1.-in_)*al,0.);return;} // the glow around it, drawn first: nothing else is worked out for it
 if(in_<=0.){o=vec4(0);return;}
 float h=smoothstep(0.,.36,-d);vec3 n=normalize(vec3(g*(1.-h)*1.25,.3+h));
 vec3 L=normalize(vec3(-.45,-.8,.6));float dif=max(dot(n,L),0.),sp=pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),26.);
 float sx=(uSw-w.x)/uS,sd=exp(-abs(sx)*.55)*step(0.,uSw);vec3 L2=normalize(vec3(sign(sx)*1.2,0.,.5));float sw=max(dot(n,L2),0.)*sd*(1.-h*.8);
 float up=max(dot(n,normalize(vec3(0,.9,.35))),0.)*(1.-h); // the floor lights the undersides on the kick
 vec3 col;float r=length(p),sq=max(abs(p.x),abs(p.y));
 if(F>0&&ty<1.5){
 bool sl=st>.5,tr=sl&&vB.w<.5;int Rm=F;float T=uT2,ag=vB.w,g_=vX.x,he=vX.y,lit=vX.z,Z=vX.w,K=vY.x,px1=px*.5/Z,lw=mix(1.,.62,g_);vec3 H=vH,acc=vec3(0.); // lines (lw) grow less than the object does
 float lf=vY.w,am=vY.y,KP=fract(uBt),hk=vY.z,bI=uBt*(1.-.5*uCa); // blocks lying in the stack are calmer; hk = the kick, bI = beats for everything that goes on by itself (half as fast with Calm lights)
 float bE=-99.;for(int cp=0;cp<4;cp++){gE=-99.; // for the half second in which four become one, all four are drawn whole, so no cut shows where they meet
 vec2 s0=tr?abs(vB.xy)*vec2((cp&1)>0?1.:-1.,cp>1?1.:-1.):vB.xy;vec2 q=p*.5+(sl?vB.xy-s0*(1.-g_):vec2(0.)),v=q/Z;if(ty<.5)v/=1.+(sl?.045:.09)*K;


#if RM<0||RM==1
 for(int o_=(Rm==1&&ty<.5)?0:1;o_<1;o_++){vec4 J=vec4(0.,0.,mod(floor(vM.x/4.),2.),mod(floor(vM.x/8.),2.))*(sl?g_:0.);vec2 u=sl?p:p/(1.+.07*K); // the tall windows at the end of the hall: pale daylight in a fine grid, glowing out over the orange wall; a light goes past behind the glass
   float hw=mix(.43,.62,g_),wd=sl?vB.z+vE.x:.5,lo=sl?q.y/(vB.z+vE.y):q.y*2.,d0=max(abs(u.x)-hw,max(-u.y-mix(.81,1.2,J.z),u.y-mix(.81,1.2,J.w)));
   vec2 pe=vec2(hw*.6667,mix(.324,.4,g_)),b2=abs(fract(u/pe)-.5)*pe;float bar=min(b2.x,b2.y),s=(q.x+q.y*.4)/wd-mix(-1.6,1.6,fract(bI*.25)),L=exp(-s*s*5.);
   if(sl){float s3=(q.x-q.y*.3)/wd-mix(1.9,-1.9,min(ag/.9,1.));L+=.8*exp(-s3*s3*9.);} // four become one: a light runs back along the whole wall
   col=mix(c*c,c,.45)*(.17+.10*dif+.10*hk)+(c*.95+H*.22)*exp(-max(d0,0.)*6.5)*(.80+.35*L+.25*hk)*lit; // the wall, and the daylight that spills onto it
   vec3 pa=(mix(H*.36+.46,H*.80+.16,smoothstep(-.3,1.1,lo))+c*.06)*(.86+.30*he+.35*hk)+vec3(1.25,1.2,1.1)*L;
   pa*=1.-(.62-.30*min(L,1.))*smoothstep(.036,.008,bar);
   col=mix(col,pa,smoothstep(.045,-.035,d0));}
#endif

#if RM<0||RM==1
 for(int o_=(Rm==1&&ty>.5)?0:1;o_<1;o_++){if(sl){vec2 L=1.+vE*g_/Z,m=floor(L+.02),W=2.*L/m,u=mod(v+L,W)-W*.5;v=vec2(m.x>1.5?u.x:v.x,m.y>1.5?u.y:v.y);} // a long patch holds several side by side
   // as in the hall: the pale round disc up at the ceiling, and below it a thin ring that hangs at a slant and slowly turns. A light runs round it; on the kick the disc lights up and its light falls through the ring
   vec2 b=(v-vec2(0.,-.80))/vec2(.90,.27);float D2=length(b),t=(v.y+.55)/1.35,f=(t-KP*2.6)/.24;
   col=c*(.025+.045*dif)+c*exp(-max(D2-1.,0.)*2.2)*(.20+.45*hk)*lit+c*exp(-f*f)*sr(t,0.,8.33)*sr(-abs(v.x),-.62,2.7)*am*.42;
   col=mix(col,(c*.60+.38+.14*b.y)*(.80+1.1*hk)*lit,sr(-D2,-1.-px1*2.5,1./(px1*5.)));
   {const int i=0;vec4 Q4=vQ[i],Q5=vQ[2+i];float on=Q4.w;float uy=v.y-Q4.z;vec2 s=vec2(Q4.x*v.x+Q4.y*uy,Q4.x*uy-Q4.y*v.x);float ty2=s.y;s.y*=Q5.x;float m1=length(s),ox=abs(m1*(m1-1.)/(Q5.y*length(vec2(s.x,s.y*Q5.x))+.001)),fr=sr(ty2,-.1*Q5.y,5./Q5.y),ph=fract(tn(s.y,s.x)-bI*.5-float(i)*.33),ru=exp(-(1.-ph)*3.6)*sr(1.-ph,0.,10.);
    float wd=(.055+.030*fr)*mix(1.,.58,g_)*(1.+.35*ru);col+=((c+.20)*ln(ox,wd,.03)*(.74+.26*fr)+1.6*ru*ln(ox,wd*.9,.04)*lf+c*exp(-ox*(12.-4.*ru))*(.38+.7*ru*lf))*lit*on;}
   for(int o2=sl?0:1;o2<1;o2++){{const int i=1;vec4 Q4=vQ[i],Q5=vQ[2+i];float on=Q4.w;float uy=v.y-Q4.z;vec2 s=vec2(Q4.x*v.x+Q4.y*uy,Q4.x*uy-Q4.y*v.x);float ty2=s.y;s.y*=Q5.x;float m1=length(s),ox=abs(m1*(m1-1.)/(Q5.y*length(vec2(s.x,s.y*Q5.x))+.001)),fr=sr(ty2,-.1*Q5.y,5./Q5.y),ph=fract(tn(s.y,s.x)-bI*.5-float(i)*.33),ru=exp(-(1.-ph)*3.6)*sr(1.-ph,0.,10.);
    float wd=(.055+.030*fr)*mix(1.,.58,g_)*(1.+.35*ru);col+=((c+.20)*ln(ox,wd,.03)*(.74+.26*fr)+1.6*ru*ln(ox,wd*.9,.04)*lf+c*exp(-ox*(12.-4.*ru))*(.38+.7*ru*lf))*lit*on;}
   }}
#endif

#if RM<0||RM==2
 for(int o_=(Rm==2&&ty<.5)?0:1;o_<1;o_++){vec2 w=v.yx;float s=mix(.335,.335*.5/Z*1.35,g_),n=w.x/s,i0=floor(n+.5),jm=mix(.32,.26,g_),far=.80+vE.y*g_/Z,is=1./s,mx=1.+vE.x*g_/Z*.95;col=c*(.085+.05*dif)+c*(.20+.14*hk)*exp(-dot(v,v)*2.2)*lit; // bars that jump like an equaliser, each with a mark that stays up and sinks slowly
   {const int i=0;float j=i==0?i0:i0+(n>i0?1.:-1.),x=w.x-j*s,od=mod(abs(j),2.),bb=uBt-abs(j)*.13*g_-od*.5*(1.-g_),fb=floor(bb),ph=bb-fb,am2=am*(1.-od*.25*(1.-g_))*(.72+.28*sin(j*2.4+fb*2.1))*jm,ht=hit(ph,3.0),
     on=abs(j*s)<=far?1.:0.,h2=(mix(.28,.40,g_)+.14/(1.+j*j*s*s*2.2)+.03*sin(bI*1.5708+j)+am2*ht)*mx,y=abs(w.y),d0=length(vec2(x,max(y-h2+.34*s,0.)))-.34*s,al2=y/h2,co=clamp(-d0*is*2.94118,0.,1.);
    if(sl&&ag<1.2){float r2=(y/mx-ag*1.3)*4.;col+=c*exp(-r2*r2-max(d0,0.)*is*4.)*.5*on;}
    col+=c*exp(-max(d0,0.)*is*3.6)*(.32+.22*(1.-al2))*lit*on;
    if(i==0){col=mix(col,mix(c*(.62+.35*he),H*(1.65+1.0*he)+.34,co*(1.6-.6*co)*mix(1.,.35,sr(al2,.15,1./.9))),smoothstep(px1,-px1*2.,d0)*on);
     float pk=h2+.075+am2*.55*(1.-sr(ph,.45,1./.55))*(1.-ht),m2=max(abs(y-pk)-.030,abs(x)-.25*s);col+=(c*.8+H*.5)*sr(.03-m2,0.,25.)*on*lit*(.6+.6*hk);}}
   {const int i=1;float j=i==0?i0:i0+(n>i0?1.:-1.),x=w.x-j*s,od=mod(abs(j),2.),bb=uBt-abs(j)*.13*g_-od*.5*(1.-g_),fb=floor(bb),ph=bb-fb,am2=am*(1.-od*.25*(1.-g_))*(.72+.28*sin(j*2.4+fb*2.1))*jm,ht=hit(ph,3.0),
     on=abs(j*s)<=far?1.:0.,h2=(mix(.28,.40,g_)+.14/(1.+j*j*s*s*2.2)+.03*sin(bI*1.5708+j)+am2*ht)*mx,y=abs(w.y),d0=length(vec2(x,max(y-h2+.34*s,0.)))-.34*s,al2=y/h2,co=clamp(-d0*is*2.94118,0.,1.);
    if(sl&&ag<1.2){float r2=(y/mx-ag*1.3)*4.;col+=c*exp(-r2*r2-max(d0,0.)*is*4.)*.5*on;}
    col+=c*exp(-max(d0,0.)*is*3.6)*(.32+.22*(1.-al2))*lit*on;
    if(i==0){col=mix(col,mix(c*(.62+.35*he),H*(1.65+1.0*he)+.34,co*(1.6-.6*co)*mix(1.,.35,sr(al2,.15,1./.9))),smoothstep(px1,-px1*2.,d0)*on);
     float pk=h2+.075+am2*.55*(1.-sr(ph,.45,1./.55))*(1.-ht),m2=max(abs(y-pk)-.030,abs(x)-.25*s);col+=(c*.8+H*.5)*sr(.03-m2,0.,25.)*on*lit*(.6+.6*hk);}}
   }
#endif

#if RM<0||RM==2
 for(int o_=(Rm==2&&ty>.5)?0:1;o_<1;o_++){vec2 e=vE*g_/Z;col=c*(.025+.04*dif);float dO=0.,z1=vQ[3].w,iz=1./z1,ip=1./(3.*px1);vec2 van=vec2(0.,.06); // frames born at the rim that sink into the dark, pushed on by every kick; every other beat a light races in through them
   {const int i=0;float z=1.,zi=1.;if(i>0){z=z1;zi=iz;z1*=.62;iz*=1.612903;}vec2 w=abs(v-van*(1.-z))-e*mix(1.,z,.5)-.61*z;float d0=length(max(w,0.))+min(max(w.x,w.y),0.)-.16*z;if(i==0)dO=d0;float b=vQ[i/4][i%4],rc=vQ[(i+7)/4][(i+7)%4],up=clamp(v.y*zi*.649351+.5,0.,1.),lx=abs(d0+.02);
    col=mix(col,c*((.012+.12*up*up)*b),sr(px1-d0,0.,ip));
    col+=(mix(c*1.25,c*.7+.62,i==0?1.:.30+.65*b)*(ln(lx,.032*z*lw+.004+.02*rc*z,.030)*(.50+.55*up)*b*1.45)+.9*rc*ln(lx,.030*z+.006,.03)+c*(exp(-lx*(23.-14.*z))*b*(.40+.55*rc)))*lit;}
   {const int i=1;float z=1.,zi=1.;if(i>0){z=z1;zi=iz;z1*=.62;iz*=1.612903;}vec2 w=abs(v-van*(1.-z))-e*mix(1.,z,.5)-.61*z;float d0=length(max(w,0.))+min(max(w.x,w.y),0.)-.16*z;if(i==0)dO=d0;float b=vQ[i/4][i%4],rc=vQ[(i+7)/4][(i+7)%4],up=clamp(v.y*zi*.649351+.5,0.,1.),lx=abs(d0+.02);
    col=mix(col,c*((.012+.12*up*up)*b),sr(px1-d0,0.,ip));
    col+=(mix(c*1.25,c*.7+.62,i==0?1.:.30+.65*b)*(ln(lx,.032*z*lw+.004+.02*rc*z,.030)*(.50+.55*up)*b*1.45)+.9*rc*ln(lx,.030*z+.006,.03)+c*(exp(-lx*(23.-14.*z))*b*(.40+.55*rc)))*lit;}
   {const int i=2;float z=1.,zi=1.;if(i>0){z=z1;zi=iz;z1*=.62;iz*=1.612903;}vec2 w=abs(v-van*(1.-z))-e*mix(1.,z,.5)-.61*z;float d0=length(max(w,0.))+min(max(w.x,w.y),0.)-.16*z;if(i==0)dO=d0;float b=vQ[i/4][i%4],rc=vQ[(i+7)/4][(i+7)%4],up=clamp(v.y*zi*.649351+.5,0.,1.),lx=abs(d0+.02);
    col=mix(col,c*((.012+.12*up*up)*b),sr(px1-d0,0.,ip));
    col+=(mix(c*1.25,c*.7+.62,i==0?1.:.30+.65*b)*(ln(lx,.032*z*lw+.004+.02*rc*z,.030)*(.50+.55*up)*b*1.45)+.9*rc*ln(lx,.030*z+.006,.03)+c*(exp(-lx*(23.-14.*z))*b*(.40+.55*rc)))*lit;}
   {const int i=3;float z=1.,zi=1.;if(i>0){z=z1;zi=iz;z1*=.62;iz*=1.612903;}vec2 w=abs(v-van*(1.-z))-e*mix(1.,z,.5)-.61*z;float d0=length(max(w,0.))+min(max(w.x,w.y),0.)-.16*z;if(i==0)dO=d0;float b=vQ[i/4][i%4],rc=vQ[(i+7)/4][(i+7)%4],up=clamp(v.y*zi*.649351+.5,0.,1.),lx=abs(d0+.02);
    col=mix(col,c*((.012+.12*up*up)*b),sr(px1-d0,0.,ip));
    col+=(mix(c*1.25,c*.7+.62,i==0?1.:.30+.65*b)*(ln(lx,.032*z*lw+.004+.02*rc*z,.030)*(.50+.55*up)*b*1.45)+.9*rc*ln(lx,.030*z+.006,.03)+c*(exp(-lx*(23.-14.*z))*b*(.40+.55*rc)))*lit;}
   {const int i=4;float z=1.,zi=1.;if(i>0){z=z1;zi=iz;z1*=.62;iz*=1.612903;}vec2 w=abs(v-van*(1.-z))-e*mix(1.,z,.5)-.61*z;float d0=length(max(w,0.))+min(max(w.x,w.y),0.)-.16*z;if(i==0)dO=d0;float b=vQ[i/4][i%4],rc=vQ[(i+7)/4][(i+7)%4],up=clamp(v.y*zi*.649351+.5,0.,1.),lx=abs(d0+.02);
    col=mix(col,c*((.012+.12*up*up)*b),sr(px1-d0,0.,ip));
    col+=(mix(c*1.25,c*.7+.62,i==0?1.:.30+.65*b)*(ln(lx,.032*z*lw+.004+.02*rc*z,.030)*(.50+.55*up)*b*1.45)+.9*rc*ln(lx,.030*z+.006,.03)+c*(exp(-lx*(23.-14.*z))*b*(.40+.55*rc)))*lit;}
   for(int o2=sl?0:1;o2<1;o2++){{const int i=5;float z=1.,zi=1.;if(i>0){z=z1;zi=iz;z1*=.62;iz*=1.612903;}vec2 w=abs(v-van*(1.-z))-e*mix(1.,z,.5)-.61*z;float d0=length(max(w,0.))+min(max(w.x,w.y),0.)-.16*z;if(i==0)dO=d0;float b=vQ[i/4][i%4],rc=vQ[(i+7)/4][(i+7)%4],up=clamp(v.y*zi*.649351+.5,0.,1.),lx=abs(d0+.02);
    col=mix(col,c*((.012+.12*up*up)*b),sr(px1-d0,0.,ip));
    col+=(mix(c*1.25,c*.7+.62,i==0?1.:.30+.65*b)*(ln(lx,.032*z*lw+.004+.02*rc*z,.030)*(.50+.55*up)*b*1.45)+.9*rc*ln(lx,.030*z+.006,.03)+c*(exp(-lx*(23.-14.*z))*b*(.40+.55*rc)))*lit;}
   {const int i=6;float z=1.,zi=1.;if(i>0){z=z1;zi=iz;z1*=.62;iz*=1.612903;}vec2 w=abs(v-van*(1.-z))-e*mix(1.,z,.5)-.61*z;float d0=length(max(w,0.))+min(max(w.x,w.y),0.)-.16*z;if(i==0)dO=d0;float b=vQ[i/4][i%4],rc=vQ[(i+7)/4][(i+7)%4],up=clamp(v.y*zi*.649351+.5,0.,1.),lx=abs(d0+.02);
    col=mix(col,c*((.012+.12*up*up)*b),sr(px1-d0,0.,ip));
    col+=(mix(c*1.25,c*.7+.62,i==0?1.:.30+.65*b)*(ln(lx,.032*z*lw+.004+.02*rc*z,.030)*(.50+.55*up)*b*1.45)+.9*rc*ln(lx,.030*z+.006,.03)+c*(exp(-lx*(23.-14.*z))*b*(.40+.55*rc)))*lit;}
   }
   if(dO>.22)col+=(c*.8+.25)*ln(abs(fract(dO/.34)-.5)*.34,.022,.03)*exp(-dO*.35)*.75*lit*g_;}
#endif

#if RM<0||RM==3
 for(int o_=(Rm==3&&ty<.5)?0:1;o_<1;o_++){vec2 w=v+.02*vec2(sin(v.y*5.+1.),sin(v.x*5.+2.));if(vE.y>vE.x)w=w.yx;w=vec2(vQ[0].x*w.x+vQ[0].y*w.y,vQ[0].x*w.y-vQ[0].y*w.x);w.x+=mix(.075,.05,g_)*sin(w.y*mix(2.8,4.,g_)-bI*1.5708); // a neon that winds along, a light running through its tube
   float s2=mix(.52,.52*.5/Z*1.35,g_),A=mix(.80,.88,g_),le=1.02*s2+(sl?min(3.5,max(0.,ag-.2)*2.8):0.),d0=9.,m=floor(le/s2),h=A-s2*.80,k=clamp(floor(w.x/s2+.5),-m,m),y=abs(w.y)-h,o2=w.y>0.?-.5:.5;
   {float ct=clamp(floor((w.x/s2-o2)*.5+.5)*2.+o2,o2-2.*floor((m+o2)*.5),o2+2.*floor((m-o2)*.5)),x0=w.x-k*s2;d0=y<0.?abs(x0):min(abs(k)>=m?length(vec2(x0,y)):9.,abs(length(vec2(w.x-ct*s2,y))-s2*.5));} // only the nearest bend counts
   float sg=mod(abs(k),2.)>.5?1.:-1.,al2=k+.5*sg*clamp(w.y/A,-1.,1.),P=mix(4.,6.,g_),pf=fract((al2+1.5)/P-bI*.5),ru=exp(-(1.-pf)*P*.95)*lf,wd=s2*.300*(1.+.16*hk),tb=clamp(d0/wd,0.,1.);
   ru=max(ru,smoothstep(.06,.0,pf)*.6*lf);col=c*(.40+.12*dif+.10*hk)+c*exp(-max(d0-wd,0.)*9.)*(.45+.5*ru)*lit;
   col=mix(col,mix(H*(1.15+1.0*he)+.10+.5*hk+vec3(2.)*ru,mix(c,H,.45)*(1.0+.7*he+.7*ru),smoothstep(.10,1.,tb)),smoothstep(wd+px1,wd-px1*1.5,d0));}
#endif

#if RM<0||RM==3
 for(int o_=(Rm==3&&ty>.5)?0:1;o_<1;o_++){vec2 w=v+.03*vec2(sin(v.y*5.+1.),sin(v.x*5.+2.));w=vec2(vQ[0].x*w.x+vQ[0].y*w.y,vQ[0].x*w.y-vQ[0].y*w.x);float a0=atan(w.y,w.x);w*=1.+.035*sin(a0*3.+.6);float a=fract(a0/6.2832+.62),pi_=mix(.27,.47*.75/Z,g_),r0=mix(.37,.36*.75/Z,g_),R=length(w),n=vQ[0].z,k=floor((R-r0)/pi_-a+.5),tu; // a line that winds itself up, again and again
   k=clamp(k,a>n?-9.:0.,floor(n-a));tu=k+a;float l=k<0.?9.:abs(R-r0-tu*pi_);l=min(l,min(length(w-r0*vec2(cos(-3.8956),sin(-3.8956))),length(w-vQ[1].xy)));if(k<0.)tu=0.;
   float P=mix(2.6,4.5,g_),fr=fract(tu/P+bI*.5),ru=(exp(-fr*P*1.5)*smoothstep(0.,.03,fr)+smoothstep(.97,1.,fr))*lf;col=c*(.014+.035*dif)+((c*1.0+.16)*ln(l,.052*mix(1.,.85*.75/Z,g_)*(1.+.3*ru),.035)*(.90+.3*hk)+vec3(1.5)*ru*ln(l,.045*mix(1.,.85*.75/Z,g_),.04)+c*exp(-l*mix(11.,13.*Z,g_))*(.45+.7*ru))*lit;}
#endif

#if RM<0||RM==4
 for(int o_=(Rm==4&&ty<.5)?0:1;o_<1;o_++){float rb=mix(.77,.84,g_);vec2 z2=v/rb;float d2=dot(z2,z2),sz=mix(.46,vB.z<1.2?.36:.27,g_),Q=length(q);col=c*(.10+.05*dif); // the mirror ball turns, and its spots of light go round it
   float rw=mix(.21,.40,g_),w=(Q-rb*Z)/rw;for(int o2=w>=0.&&w<(sl?99.:1.001)?0:1;o2<1;o2++){float a=atan(q.y,q.x),i=floor(w),n=9.+i*5.,f1=a/6.283*n+T*mix(1.1,.8,g_),j=mod(floor(f1),n),f2=(fract(f1)-.5)*6.283/n*Q;col+=c*.07*g_+(c*.8+H*.9)*smoothstep(mix(.085,.15,g_),mix(.03,.08,g_),length(vec2(f2*.75,(fract(w)-.5)*rw)))*(.35+.9*rnd(vec2(j,i))+.7*hk)*lf*(sl?g_*g_:step(w,1.));}
   if(d2<1.){float z=sqrt(1.-d2);vec3 N=vec3(z2,z);vec2 m=vec2(atan(z2.x,z)-T*.60,asin(z2.y))/sz+vec2(0.,.5*(1.-g_)),i=floor(m),f=abs(fract(m)-.5);float n=rnd(i),gr=1.-.7*smoothstep(.39,.47,max(f.x,f.y));
     float s=max(dot(N,vec3(-.45,-.55,.70)),0.);s=s*s*1.1+.06;col=mix(col,(mix(c,H,.12+.55*s)*(.27+2.1*s*(.50+.8*n))*(.95+.5*he)+(H*.5+.95)*smoothstep(.62,.90,n)*(s+.10)*(.9+.5*he+.9*hk))*gr,smoothstep(1.,.95,d2));}}
#endif

#if RM<0
 for(int o_=(Rm==4&&ty>.5)?0:1;o_<1;o_++){if(sl){vec2 L=1.+vE*g_/Z,m=floor(L+.02),W=2.*L/m,u=mod(v+L,W)-W*.5;v=vec2(m.x>1.5?u.x:v.x,m.y>1.5?u.y:v.y);} // a long patch holds several side by side
   v/=1.+.05*hk; // the open cube that hangs beside the ball: it turns, and a light walks along its edges
   float ya=T*.70,cy=cos(ya),sy=sin(ya),cx=.9287,sx=.3709,wk=mix(-2.6,2.6,fract(bI*.5));col=c*(.03+.05*dif)+c*exp(-dot(v,v)*3.)*.10;
   for(int m=0;m<2;m++){float sz=m==0?.50:.26*smoothstep(.3,.8,g_);if(sz<.02)break;if(m==1){cy=cos(-ya*1.5);sy=sin(-ya*1.5);}for(int i=0;i<12;i++){float a=float(i&1)*2.-1.,b=float((i>>1)&1)*2.-1.;int ax=i/4;vec3 A=ax==0?vec3(-1.,a,b):ax==1?vec3(a,-1.,b):vec3(a,b,-1.),B=ax==0?vec3(1.,a,b):ax==1?vec3(a,1.,b):vec3(a,b,1.);
     A=vec3(cy*A.x+sy*A.z,A.y,cy*A.z-sy*A.x);A=vec3(A.x,cx*A.y-sx*A.z,sx*A.y+cx*A.z);B=vec3(cy*B.x+sy*B.z,B.y,cy*B.z-sy*B.x);B=vec3(B.x,cx*B.y-sx*B.z,sx*B.y+cx*B.z);vec2 P=A.xy*sz/(1.-.14*A.z),Q=B.xy*sz/(1.-.14*B.z)-P,w=v-P;float t=clamp(dot(w,Q)/dot(Q,Q),0.,1.),l=length(w-Q*t),z=clamp(mix(A.z,B.z,t)*.5+.5,0.,1.),wd=mix(.030,.062,z)*mix(1.,.72,g_);vec3 M=mix(A,B,t);float r3=(M.x+M.y*.8-wk)/.55,ru=exp(-r3*r3)*lf;
     col=max(col,((c*.85+.45+vec3(.9)*ru)*smoothstep(wd+.03,wd-.01,l)*1.35+c*exp(-l*13.)*(.40+.8*ru))*mix(.40,1.1,z)*lit);}}}
#elif RM==4
 for(int o_=(Rm==4&&ty>.5)?0:1;o_<1;o_++){if(sl){vec2 L=1.+vE*g_/Z,m=floor(L+.02),W=2.*L/m,u=mod(v+L,W)-W*.5;v=vec2(m.x>1.5?u.x:v.x,m.y>1.5?u.y:v.y);} // a long patch holds several side by side
   v/=1.+.05*hk; // the open cube that hangs beside the ball: it turns, and a light walks along its edges
   vec2 t0=(v*(.5/1.1)+.5)*vec2(144./400.,144./256.),t1=(clamp(v,-1.44,1.44)*(.5/1.45)+.5)*vec2(256./400.,1.)+vec2(144./400.,0.);
   vec4 X=textureLod(uCube,g_>.999?t1:t0,0.);if(g_>0.&&g_<=.999)X=mix(X,textureLod(uCube,t1,0.),g_);X.zw*=X.zw;X*=1.1*lit;
   col=max(c*(.03+.05*dif)+c*exp(-dot(v,v)*3.)*.10,((c*.85+.45)*X.x+.9*lf*X.y)*1.35+c*(.40*X.z+.80*lf*X.w));}
#endif

#if RM<0||RM==5
 for(int o_=(Rm==5&&ty<.5)?0:1;o_<1;o_++){float sz=mix(.80,.62,g_);vec2 w0=(sl?q:q/(1.+.09*K))/sz;vec4 h4=comb(w0+vec2(.866,.5));float D=length(h4.zw-vec2(.866,.5)),e=.5-hx(h4.xy),on=D<.1?1.:g_*(sl?smoothstep(D*.16+.05,D*.16+.35,ag):0.),pw=px*.5/sz; // thick liquid light that rises, joins and parts, and slops over on the kick
   float so=vQ[1].w;vec2 u=w0*mix(3.7,2.5,g_)+vec2(.6,.9);float t=T*1.5;u+=vec2(.55,.0)*so+vec2(0.,.85)*so*sin(w0.x*2.6);u.y+=t*.30;u+=.45*vec2(sin(u.y*.9+t*.5),sin(u.x*.8-t*.6));float a1=sin(u.x+t*.45),b1=sin(u.y*1.05+.7*sin(u.x*.6+t*.3)),c1=sin(u.x*.75+u.y*.7+t*.4+2.),f1=.5+.30*(a1+b1),f2=.5+.32*(c1-a1*.7);
   vec3 cor=vQ[0].rgb,gol=vQ[1].rgb;float bl=smoothstep(.54,.64,f1);vec3 li=mix(c*.62,cor*1.05,smoothstep(.32,.62,f2));li=mix(li,mix(gol*1.15,gol*1.85+.42,smoothstep(.60,1.0,f1)),bl);li+=gol*.45*smoothstep(.08,.0,abs(f1-.56));
   li*=(.84+.45*he+.35*hk)*mix(1.,.80+.35*smoothstep(.4,-.4,h4.y),.7);li+=vec3(.55)*smoothstep(.10,.0,length((h4.xy+vec2(.10,.27))*vec2(.55,1.6))-.03)*.40;
   col=c*(.12+.05*dif)+c*exp(-max(.02-e,0.)*12.)*.40*lit;col=mix(col,mix(li,mix(c*.30,li,.30),g_*smoothstep(.055,.02,e)),(sl?mix(smoothstep(.0,pw*3.,e),1.,g_):smoothstep(.0,pw*3.,e))*mix(on,1.,g_));gE=e-(D<.1?0.:(1.-on)*1.5)-(cp>0&&D>.1?5.:0.);}
#endif

#if RM<0||RM==5
 for(int o_=(Rm==5&&ty>.5)?0:1;o_<1;o_++){float sz=mix(.80,.62,g_);vec4 h4=comb((sl?q:q)/sz+vec2(.866,.5));float D=length(h4.zw-vec2(.866,.5)),e=.5-hx(h4.xy),on=D<.1?1.:g_*(sl?smoothstep(D*.16+.05,D*.16+.35,ag):0.),pw=px*.5/sz; // an empty cell; once a beat a ring of light runs outwards and lights its frame
   float ph=fract(KP-D*.24),x=min(ph/.46,1.),po=.47*(1.-(1.-x)*(1.-x)),x2=(.5-e-po)/(.035+.03*x),ri=exp(-x2*x2)*smoothstep(.0,.25,x)*smoothstep(1.,.80,x),fr=ph>.30?exp(-(ph-.30)*4.2)*smoothstep(.30,.42,ph):0.,am_=max(am,.25);
   col=c*(.03+.05*dif);float de=mix(.095,.080,g_)*(1.+.25*fr*am_);vec3 b=c*(.012+.05*smoothstep(-.2,.5,h4.y));b+=c*exp(-max(e-de,0.)*16.)*(.22+.45*fr*am_)*lit;b+=(c*.95+.40)*ri*am_*1.15;
   b=mix(b,mix(c*.75+.12,c*1.05+.70,.30+.85*fr*am_)*lit*(h4.y<0.?.85:1.10),smoothstep(de+pw*2.,de-pw,e)*smoothstep(.0,pw*3.,e-.012));col=mix(col,b,D<.1?1.:on*smoothstep(.55,.95,g_));}
#endif
 if(gE>-90.){float sE=gE-(cp>0?smoothstep(.25,.75,g_)*.9:0.);acc=cp==0?col:mix(acc,col,smoothstep(-.10,.10,sE-bE)*smoothstep(.80,.45,g_));bE=max(bE,sE);}else acc=max(acc,cp>0?col*smoothstep(.85,.40,g_):col);if(!tr)break;}
 col=acc;
 if(sl){float rim=exp(-abs(d+.05)*(15.-7.*uK));col+=(c*.3+.8)*rim*(.45+.6*uK)*(.4+.6*g_);if(st>1.5)col=col*.55+c*.85+.08+vec3(.6)*rim;}
 }else if(ty<.5||F>0){ // the third kind is the speaker of before, in every room. Solid: a speaker, its cone pushed out by the kick
  vec2 pp=p;float ht=heat;if(F>0&&st>.5){float k=smoothstep(0.,.5,vB.w);pp=(p*.5+vB.xy*k)/mix(.5,vB.z,k);r=length(pp);ht=.42+.45*uK;}float R=r/(1.+.07*uK*(.3+ht));col=c*(.55+.3*dif+.1*(-pp.y));sp*=.25;
  vec3 cone=c*(.03+.2*smoothstep(.25,.7,R))*(.8+.5*dot(normalize(pp+1e-4),vec2(-.4,-.8)));{float a=sin(R*24.);a*=a;a*=a;cone+=c*.12*a*a;}
  col=mix(col,cone,smoothstep(.76,.72,R));col+=(c*.9+.25)*smoothstep(.07,.02,abs(R-.74))*(.55+.7*ht);
  vec3 cap=c*(.7+.8*ht)+vec3(.35)*smoothstep(.22,.0,length(pp+vec2(.08,.1)));col=mix(col,cap,smoothstep(.34,.30,R));
 }else if(ty>1.5){ // diamond: the third colour
  float q=(abs(p.x)+abs(p.y))*.72,l=abs(q-.5);col=c*(.08+.16*dif+.08*(-p.y))+c*exp(-l*8.)*(.35+.8*heat)+(c*.8+.3)*smoothstep(.5,.42,q)*(.45+.75*heat);
 }else{ // ring: a round neon lamp in dark glass
  float l=abs(r-.56-.03*uK*heat);col=c*(.05+.08*dif)+uRoom*.03*(1.-h);col+=c*exp(-l*7.5)*(.5+1.1*heat)+(c*.9+.4)*smoothstep(.12,.03,l)*(.8+.9*heat);col+=c*exp(-r*r*40.)*(.25+.5*heat);
 }
 if(F==0||ty>1.5){float q=r-uPh*1.5;col+=(ty<.5?.35:1.)*(c*1.1+.25)*exp(-q*q*70.)*uAmp*(1.-uPh)*(1.-uPh)*1.5;} // each kick sends a ring of light out of the core
 if(st>.5&&F>0&&ty>1.5){float rim=exp(-abs(d+.05)*(15.-7.*uK));col+=(c*.3+.8)*rim*(.45+.6*uK);if(st>1.5)col=col*.55+c*.85+.08+vec3(.6)*rim;}
#if RM<1
 else if(st>.5&&F==0){ // a finished patch melts into one glowing slab
  vec2 q=w/uS;float f=sin(q.x*1.7+uT*2.1+sin(q.y*2.3-uT*1.3)*1.4)+sin(q.y*2.1-uT*1.7+sin(q.x*1.9+uT)*1.5);f=.5+.25*f;
  float vein=pow(1.-abs(f*2.-1.),5.);vec3 slab=c*(.24+.26*f+.34*uK+.3*uTen)+(c*.7+.3)*vein*(.2+.5*uK);
  float mark=ty>1.5&&F==0?smoothstep(.44,.38,(abs(p.x)+abs(p.y))*.72)*.4:ty<.5||F>0?(smoothstep(.27,.23,r)*.6+smoothstep(.07,.0,abs(r-.62))*.35):smoothstep(.08,.0,abs(r-.56))*.5;slab+=(c*.5+.5)*mark*(.6+uK);
  slab*=.8+.35*dif*(1.-h)+.2*h;col=slab;
  {float q=fract(w.y/uS*.16+uPh)-.5;col+=(c*1.2+.2)*exp(-q*q*60.)*uAmp*(1.-uPh)*.75;} // and a wave of light up through it
  float rim=exp(-abs(d+.05)*(15.-7.*uK));col+=(c*.3+.8)*rim*(.75+.7*uK);
  if(st>1.5){float hot=.62+.38*sin(w.y/uS*5.-uT*22.);col=mix(col,c*1.5+vec3(.06+.13*hot),.75)+vec3(.45)*vein+vec3(.6)*rim;}
 }
 if(uLook>.5&&uLook<1.5)col+=vec3(1.,.7,.24)*exp(-abs(d+.07)*20.)*(.75+.7*uK);
 else if(uLook>1.5&&uLook<2.5){float a=atan(p.y,p.x);col*=.72+.4*sin(r*46.);col+=(c*.5+.4)*pow(abs(cos(a+uT*.9)),14.)*.4*smoothstep(1.,.2,r);}
 else if(uLook>2.5&&uLook<3.5){vec2 q=(st>.5?w/uS*2.:p)*2.5,i=floor(q),f=abs(fract(q)-.5);float k=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5);col=col*(.6+.9*pow(.5+.5*sin(uT*1.6+k*6.28),3.))+(c*.5+.5)*pow(.5+.5*sin(uT*1.1+k*40.),18.)*(.5+.6*uK);col*=1.-.55*smoothstep(.42,.5,max(f.x,f.y));}
 else if(uLook>3.5)col+=.2*(.5+.5*cos(6.28*(dot(p,vec2(.35,.25))+uT*.18+w.y/uS*.12+vec3(0.,.33,.67))))*(1.-.4*h)*(.8+.5*uK);
#endif
 col+=vec3(1)*sp*(.42+.2*uK)*(st>1.5?.3:1.)+(vec3(.55)+c*.6)*sw*.7+uRoom*up*(.2+.8*uK);
 if(vM.y>1.5){float b=.5+.5*uK,br=length(p-vec2(.52,-.52)),bm=max(abs(p.x),abs(p.y));col+=vec3(1.,.96,.88)*smoothstep(.1,.03,abs(bm-.88))*(.35+.5*b);col=mix(col,vec3(.015),smoothstep(.5,.44,br))+vec3(1.,.96,.88)*(smoothstep(.09,.03,abs(br-.45))*(.5+b)+exp(-br*br*70.)*(.8+2.2*b));} // bomb: a small dark ball with a burning fuse in the corner. The middle stays free, because you must see whether it is a speaker or a lamp (v49, a judge)
 else if(vM.y>.5){float a=uT*.8,cs=cos(a),sn=sin(a);vec2 u=abs(p),v=abs(vec2(p.x*cs-p.y*sn,p.x*sn+p.y*cs));float b=exp(-u.x*u.y*70.-r*2.4)*1.6+exp(-v.x*v.y*110.-r*4.2);col+=vec3(1.,.97,.9)*b*(1.1+.8*uK+.3*sin(uT*9.));}
 if(rest)col*=.36; // blocks that only lie in the stack step back, so the falling one, finished squares and the light stand out (v47)
 col=1.-exp(-col*1.7);
 vec3 rgb=pow(max(col,0.),vec3(1./2.2))*in_;float shade=F>0&&st>.5?1.:(ty<.5||st>.5||F>0)?.97:.8;
 o=vec4(rgb*al,in_*shade*al);}`;
// program 0 = the blocks of before (picked looks), 1 to 5 = the rooms, 6 = the open cube, drawn once per frame. All are started first and asked for the result only then, so a phone can prepare them side by side
const L=[0,1,2,3,4,5].map(n=>mk(...[VS,FS].map(x=>x.replace('300 es','300 es\n#define RM '+n))));L.push(mk(`#version 300 es
layout(location=0) in vec2 q;uniform float uT2,uBt,uCa;out vec2 v;flat out vec4 vA,vZ;flat out vec2 vL; // edge by edge: 0-11 the cube on a single block, 12-23 the one on a finished patch, 24-35 the small one inside that
void main(){int n=gl_InstanceID,i=n%12;float ya=uT2*.70*(n>23?-1.5:1.),cy=cos(ya),sy=sin(ya),cx=.9287,sx=.3709,sz=n>23?.26:.50,a=float(i&1)*2.-1.,b=float((i>>1)&1)*2.-1.;int ax=i/4;
 vec3 A=ax==0?vec3(-1.,a,b):ax==1?vec3(a,-1.,b):vec3(a,b,-1.),B=ax==0?vec3(1.,a,b):ax==1?vec3(a,1.,b):vec3(a,b,1.);
 A=vec3(cy*A.x+sy*A.z,A.y,cy*A.z-sy*A.x);A=vec3(A.x,cx*A.y-sx*A.z,sx*A.y+cx*A.z);B=vec3(cy*B.x+sy*B.z,B.y,cy*B.z-sy*B.x);B=vec3(B.x,cx*B.y-sx*B.z,sx*B.y+cx*B.z);
 vec2 P=A.xy*sz/(1.-.14*A.z),Q=B.xy*sz/(1.-.14*B.z)-P;float l=max(length(Q),1e-4);vec2 e=Q/l;float wk=mix(-2.6,2.6,fract(uBt*(1.-.5*uCa)*.5));
 vA=vec4(P,Q);vZ=vec4(A.z,B.z,A.x+A.y*.8-wk,B.x+B.y*.8-wk);vL=n<12?vec2(1.,1.1):vec2(.72,1.45);
 v=P+e*(q.x<0.?-.45:l+.45)+vec2(-e.y,e.x)*q.y*.45;vec2 s=v/vL.y*.5+.5;gl_Position=vec4((n<12?s*144.:vec2(144.,0.)+s*256.)/vec2(400.,256.)*2.-1.,0.,1.);}`,`#version 300 es
precision highp float;in vec2 v;flat in vec4 vA,vZ;flat in vec2 vL;out vec4 o; // line, the light on it, glow, the light in that (glow kept as a root, or eight bits would show steps). Where edges cross, the brightest counts (blendEquation MAX)
void main(){vec2 w=v-vA.xy,Q=vA.zw;float t=clamp(dot(w,Q)/max(dot(Q,Q),1e-8),0.,1.),l=length(w-Q*t),z=clamp(mix(vZ.x,vZ.y,t)*.5+.5,0.,1.),wd=mix(.030,.062,z)*vL.x,r=mix(vZ.z,vZ.w,t)/.55,ru=exp(-r*r),m=mix(.40,1.1,z)/1.1,k=smoothstep(wd+.03,wd-.01,l)*m,g=exp(-l*13.)*m;
 o=max(abs(v.x),abs(v.y))>vL.y?vec4(0.):vec4(k,k*ru,sqrt(g),sqrt(g*ru));}`));
return L.map(({p,s})=>{if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.error('error',s.map(o=>gl.getShaderInfoLog(o)).join(' '),gl.getProgramInfoLog(p));const U={p};for(const k of['uR','uT','uK','uS','uSw','uTen','uPass','uPh','uAmp','uRoom','uLook','uT2','uCa','uBt','uCube'])U[k]=gl.getUniformLocation(p,k);return U})})();
{gl.useProgram(PR[0].p);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,tb.byteLength,gl.DYNAMIC_DRAW);[[1,4,0],[2,4,4],[3,4,8],[4,4,12],[5,4,16],[6,2,20]].forEach(([i,n,f])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,FL*4,f*4);gl.vertexAttribDivisor(i,1)});
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 PR.tx=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,PR.tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,400,256,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const [k,v] of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0);
 PR.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,PR.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,PR.tx,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(PR[4].p);gl.uniform1i(PR[4].uCube,2);gl.useProgram(PR[0].p)}
const fitTop=()=>{const d=Math.min(2,devicePixelRatio||1);glr=d;for(const c of[gcv,tcv]){c.width=VW*d;c.height=innerHeight*d}tx.setTransform(d,0,0,d,0,0)};fitTop();addEventListener('resize',fitTop);
// the board's jump and shake, applied to the blocks as well as to the canvases
const TR={on:false,ox:0,oy:0,mx:0,my:0,sx:1,sy:1};const useTR=c=>{c.translate(TR.ox,TR.oy);c.translate(TR.mx,TR.my);c.scale(TR.sx,TR.sy);c.translate(-TR.mx,-TR.my)};
let BTN=0; // beats since the first bar line, for the pictures on the blocks
// each room has its own two objects. When the room changes, the blocks turn over one column after the other
const FACE={r:-1,was:0,at:-9},H0=[0,0,.5,9,0,0];function face(){const n=window.__face??(look?0:worldAt(gt())+1);if(FACE.r!==n){FACE.was=FACE.r<0?n:FACE.r;FACE.r=n;FACE.at=now()/1000}}
// where a finished patch has its heart: the middle of the largest rectangle in it. It glides there when the patch grows, and is kept from the block it began with, so it falls along with the patch
let patchSig='',patches=[];function hearts(dF){const id=(c,r)=>r*N+c,k=1-Math.exp(-dF*18),is=(c,r)=>c>=0&&c<N&&r>=0&&r<M&&mark.has(id(c,r));let sig='';for(const i of mark)if(grid[i])sig+=i+':'+grid[i].c+(patches.includes(grid[i].P)?' ':'!');
  if(sig!==patchSig){patchSig=sig;const seen=new Set(),used=new Set();patches=[];for(const i of mark){if(seen.has(i)||!grid[i])continue;const col=grid[i].c,l=[i];seen.add(i);for(const j of l){const c=j%N,r=(j/N)|0;for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]]){const n=id(c+a,r+b);if(is(c+a,r+b)&&!seen.has(n)&&grid[n]&&grid[n].c===col){seen.add(n);l.push(n)}}}
    const S2=new Set(l);let best=null;for(const j of l){const c=j%N,r=(j/N)|0;let w=99;for(let b=r;b<M;b++){let n=0;while(n<w&&c+n<N&&S2.has(id(c+n,b)))n++;w=Math.min(w,n);if(!w)break;const g=b-r+1,v=w*g+Math.min(w,g)*.5;if(!best||v>best.v)best={v,c,r,w,g}}}
    const R=Math.min(best.w,best.g)/2,t={x:best.c+best.w/2-.5,y:best.r+best.g/2-.5,R,ex:best.w/2-R,ey:best.g/2-R};
    let P=null,ai=0;for(const j of l){const o=grid[j].P;if(o&&!used.has(o)){ai=l.find(q=>grid[q]===o.a);if(ai!==undefined){P=o;break}}}
    if(P){P.x+=ai%N-P.ax;P.y+=((ai/N)|0)-P.ay}else{ai=i;P={a:grid[i],x:t.x,y:t.y,R,ex:t.ex,ey:t.ey,at:now()/1000}}P.ax=ai%N;P.ay=(ai/N)|0;P.t=t;used.add(P);patches.push(P);for(const j of l)grid[j].P=P}}
  const n=now()/1000;for(const P of patches)for(const q of['x','y','R','ex','ey'])P[q]+=(P.t[q]-P[q])*k;for(const i of mark){const o=grid[i];if(o&&o.P)o.h=[i%N-o.P.x,((i/N)|0)-o.P.y,o.P.R,n-o.P.at,o.P.ex,o.P.ey]}}
function tile(x,y,s,o,cols,heat,a=1,hop=0,st=0,mask=0,rot=0){if(tn>=MAXT)return;const fu=Math.min(1,Math.max(0,(now()/1000-FACE.at)*3-x/VW));if(TR.on){x=(x-TR.mx)*TR.sx+TR.mx+TR.ox;y=(y-TR.my)*TR.sy+TR.my+TR.oy;s*=(TR.sx+TR.sy)/2}const c=cols[o.c],i=tn++*FL;tb.set([x,y,s,rot,c.r,c.g,c.b,o.c,heat,hop,a,st,mask,o.bomb?2:o.spark?1:0,fu<.5?FACE.was:FACE.r,FACE.was===FACE.r?1:Math.max(.04,Math.abs(Math.cos(fu*Math.PI))),...(st&&o.h||H0)],i)}
// ---- the laser: light in haze, drawn on the blocks' own canvas. Smoke stands still in the room and shows only where a beam passes through it
const FOGW=180,FOGH=390,blockP=gl.getParameter(gl.CURRENT_PROGRAM),lzP=(()=>{const sh=(t,x)=>{const o=gl.createShader(t);gl.shaderSource(o,x);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error('error',gl.getShaderInfoLog(o));return o},p=gl.createProgram();
gl.attachShader(p,sh(gl.VERTEX_SHADER,`#version 300 es
layout(location=0) in vec2 q;uniform vec2 uR;uniform vec4 uAB;uniform float uW,uE;out vec2 v,w;out float l;
void main(){vec2 d=uAB.zw-uAB.xy;l=max(length(d),.001);d/=l;float a=mix(-uE,l+uE,q.x*.5+.5);v=vec2(a,q.y*uW);w=uAB.xy+d*a+vec2(-d.y,d.x)*v.y;gl_Position=vec4(w/uR*vec2(2,-2)+vec2(-1,1),0,1);}`));
gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec2 v,w;in float l;out vec4 o;uniform float uT,uK,uPh,uS,uW,uA,uTy,uE;uniform vec3 uC;uniform vec2 uO;
float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
uniform sampler2D uN,uF;uniform vec2 uZ;float n(vec2 p){return texture(uN,p/16.).r;}
float n3(vec2 p,float z){float f=floor(z),g=z-f;g=g*g*(3.-2.*g);return mix(n(p+mod(f,64.)*vec2(5.3,3.7)),n(p+mod(f+1.,64.)*vec2(5.3,3.7)),g);}
float bil(vec2 p,float z){float q=n3(p,z),r=2.*q-1.;return mix(q*1.25-.1,min(1.,sqrt(r*r+.05)*1.45-.12),.42);} // half soft haze, half round lumps: lumps alone looked like a cartoon
// The CO2 cannon, seen from the front: it stands at the stage, a little above your eyes, and fires straight at you. One body of smoke from the first puff to the last shred, after films of the real one at Amnesia: round billows with dark creases, lit from above. It rushes at you while the jet blows, slows down when it shuts, hangs, and tears apart. m = how many times bigger than at the cannon, uE = how old it is
vec4 gas(){
  float t=uE,on=1.2,r0=uS*.3;vec2 p=vec2(v.y,v.x-l*.36),D=vec2(0.,r0*.22);float m=length(p)/r0;for(int i=0;i<3;i++)m=length(p-D*m)/r0;
  if(m*.56>1.3*exp(t*4.7))return vec4(0); // it has not come this far yet
  vec2 dr=normalize(p-D*m+vec2(.01));float go=t<on?t*7.:on*7.+(1.-exp(-(t-on)*2.6))*2.7+(t-on)*.3,L=log(m+.6),z=L*2.1-go;
  vec2 W=dr*1.5;float w0=n3(W*1.3+60.,z*1.2);W+=(w0-.5)*.6;z+=(w0-.5)*.6;
  float a=bil(W,z),b=bil(W*2.2+11.,z*2.2),d=bil(W*4.7+31.,z*4.5);
  vec2 g=p/uS*1.5+vec2(0.,t*.35)+40.;float f=n(g*1.3+w0*2.)*.65+n(g*3.1-w0*2.)*.35; // the finest wisps stand in the room, not in the jet: no streaks near the edge of the screen
  float fine=smoothstep(.6,4.,m);d=mix(.5,d,fine);b=mix(.5,b,.3+.7*fine);float k=a*.42+b*.27+d*.13+f*.26;
  vec2 up=vec2(dr.x*dr.y,-dr.x*dr.x)*.24;float zu=-dr.y*.3;
  float li=(a-bil(W+up,z+zu))*.4+(b-bil((W+up*.6)*2.2+11.,(z+zu*.6)*2.2))*.22;
  float mf=.7*exp(t*4.7)*(.55+.6*a+.6*w0),e=smoothstep(mf,mf*.35,m*(1.+(.55-k)*.8));
  // while it blows everything goes white, as in the films: no holes, hardly a shadow. After that it hangs, and goes slowly: it thins to haze, soft holes open, and the last of it fades
  float u=max(0.,t-on),full=smoothstep(.55,.95,t)*(1.-smoothstep(.35,1.5,u)),th=-1.+smoothstep(.2,2.6,u)*1.45,body=smoothstep(th,th+.8,k+.08*(1.-smoothstep(0.,14.,m)))*(1.-smoothstep(1.3,3.1,u));
  float al=e*body*mix(mix(.62,.92,smoothstep(.15,.7,k)),.95,full);
  al*=mix(mix(.25,.58,full),1.,smoothstep(.9,2.3,length((w-uO)/uS)))*mix(1.,mix(.55,.84,full),smoothstep(1.5,6.,p.y/uS)); // thin around the falling block and over the stack
  float core=exp(-m*.3)*(t<on?1.:exp(-u*3.)),sh=clamp(.12+.7*k+1.05*li+.45*core,0.,1.);
  vec3 col=mix(mix(vec3(.74,.75,.77),vec3(.86,.865,.88),full),vec3(1.),smoothstep(.1,.8,sh))*(.93+.07*uK); // always white, whatever the room (the user's rule); the folds are only a little less white
  al*=uA;return vec4(clamp(col,0.,1.)*al,al);
}
void main(){vec2 s=w/uS;vec3 c=uC,hot=mix(c,vec3(1),.62),r=vec3(0);
 if(uTy>7.5){vec2 e=abs(w-vec2(57.,31.))-vec2(37.,15.);o=texture(uF,vec2(w.x/uZ.x,1.-w.y/uZ.y))*mix(.45,1.,smoothstep(0.,30.,length(max(e,0.))));return;} // thin over the next two blocks, so they can be read. // the smoke, drawn small, laid over the board
 if(uTy>5.5){o=gas();return;}
 if(uTy>4.5){ // one beam of the fan: no smoke, so that thirteen of them stay cheap
  float x=abs(v.y)/uS;r=(c*exp(-x*9.)*.55+c*exp(-x*x/.0052)*.95+hot*exp(-x*x/.0009)*1.3)*smoothstep(uW,uW*.5,abs(v.y));
 }else if(uTy<.5){ // a beam: thin core, coloured sheath, smoke around it, and a pulse that runs down it on the beat
  float x=abs(v.y)/uS,u=v.x/l,k=n(s*1.5+vec2(uT*.22,uT*.35))*.65+n(s*3.7-vec2(uT*.5,-uT*.3))*.35,e=smoothstep(0.,.02,u)*smoothstep(1.004,.985,u),pu=exp(-pow((u-uPh*1.5)*4.5,2.))*uK;
  float wd=.6+.5*u;r=c*exp(-x/(.26*wd))*(.1+3.4*k*k*k)*(.8+.5*uK)+c*exp(-x*x/.0052)*(.75+.5*k+1.1*pu)+hot*exp(-x*x/.0009)*(1.15+1.3*pu);r*=e*smoothstep(uW,uW*.5,abs(v.y));
 }else if(uTy<1.5){ // where it hits: a white-hot point, a long flat flare, a ring on the kick, sparks
  vec2 p=vec2(v.x-l*.5,v.y)/uW,g=vec2(w.x-0.,w.y);float d=length(p);r=c*exp(-d*5.5)+hot*exp(-d*d*260.)*2.4;r+=(c*.8+.12)*exp(-abs(p.y)*34.)*exp(-abs(p.x)*3.2)*(1.+.8*uK);
  r+=c*exp(-pow((d-.12-.6*uPh)*15.,2.))*(1.-uPh)*.55*uK;
  if(d<.62&&uW>uS)for(int i=0;i<5;i++){float f=float(i),q=fract(uT*(1.5+.6*h(vec2(f,3.)))+h(vec2(f,1.))),a=-1.57+(h(vec2(f,floor(uT*1.5+f)))-.5)*2.5;vec2 z=vec2(cos(a),sin(a))*q*.55+vec2(0.,q*q*.5),e2=normalize(vec2(cos(a),sin(a)+1.5*q)),m=p-z;float b=dot(m,e2),y=dot(m,vec2(-e2.y,e2.x));r+=hot*exp(-y*y*9000.-b*b*420.)*(1.-q)*2.2;}
  r*=smoothstep(1.,.6,d);
 }else if(uTy<2.5){ // the cut through the column: a bright edge, and behind it heat that licks upwards and dies away
  float b=v.y/uS+.36,u=v.x/l;float f=n(vec2(s.x*3.2,s.y*2.4+uT*3.4))*.6+n(vec2(s.x*7.,s.y*4.+uT*5.5))*.4;float edge=abs(b);
  r=hot*exp(-b*b/.0011)*1.5+c*exp(-edge/.07)*.9;r+=step(0.,b)*c*exp(-b*1.9)*(.1+1.5*f*f)*(.85+.5*uK)*smoothstep(1.45,.9,b);r*=smoothstep(0.,.06,u+.03)*smoothstep(1.02,.98,u);
 }else if(uTy>3.5){ // where it comes from: a half lamp set into the frame, the same ring of light as the lamp blocks. The frame itself glows hot around it
  vec2 p=vec2(w.x-uO.x,w.y-uO.y)/uS;float d=length(p),dn=smoothstep(-.03,.03,p.y);
  r=hot*exp(-p.y*p.y/.0011)*exp(-p.x*p.x/.55)*1.6+c*exp(-abs(p.y)*11.)*exp(-p.x*p.x/.5)*.9;
  r+=dn*(c*exp(-abs(d-.36)*9.)*.9+hot*smoothstep(.055,.015,abs(d-.36))*(1.+.6*uK)+c*.35*smoothstep(.36,.3,d)+hot*exp(-d*d*38.)*(1.3+1.2*uK));r*=smoothstep(uW/uS,uW/uS*.6,d);
 }else{ // a sheet of light that follows the beam: thin rays through smoke
  float a=atan(v.y,v.x),m=atan(uW,l),z=a/m;float k=n(s*1.3+vec2(uT*.25,uT*.3)),y=n(vec2(z*16.+uT*.4,2.)),ray=pow(y,3.);r=c*(.16+2.4*ray)*(.3+2.2*k*k)*step(0.,z)*smoothstep(1.,.0,z)*step(0.,v.x)*smoothstep(1.,.55,v.x/l)*(.8+.5*uK);}
 r=1.-exp(-r*uA*1.5);o=vec4(pow(r,vec3(1./1.7)),0.);}`));gl.linkProgram(p);{const Z=128,q=new Uint8Array(Z*Z),g=[...Array(256)].map((_,i)=>hash(i*1.7+3)),G=(x,y)=>g[(x&15)+(y&15)*16],m=(a,b,k)=>a+(b-a)*k;for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){const X=x/8,Y=y/8,i=X|0,j=Y|0,e=v=>v*v*(3-2*v),u=e(X-i),v=e(Y-j);q[y*Z+x]=255*m(m(G(i,j),G(i+1,j),u),m(G(i,j+1),G(i+1,j+1),u),v)}gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,Z,Z,0,gl.RED,gl.UNSIGNED_BYTE,q);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)}
 const U={p};for(const k of['uR','uAB','uW','uE','uT','uK','uPh','uS','uA','uTy','uC','uO','uZ','uF'])U[k]=gl.getUniformLocation(p,k);
 // smoke is soft, so it is worked out on a small picture and stretched: at full size it cost seven times the whole board
 U.fog=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,U.fog);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,FOGW,FOGH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const [k,v] of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0);
 U.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,U.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,U.fog,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(p);gl.uniform1i(U.uF,1);gl.useProgram(blockP);return U})();
let LZ=[];const lz=(ty,x0,y0,x1,y1,w,a=1,e=0,cl=null)=>LZ.push([ty,x0,y0,x1,y1,w,a,e,cl]),TRx=x=>(x-TR.mx)*TR.sx+TR.mx+TR.ox,TRy=y=>(y-TR.my)*TR.sy+TR.my+TR.oy;
function drawLaser(t,kk,cols,ph,front){const L=LZ.filter(z=>(z[0]===1&&z[5]>S||z[0]===2||z[0]===4||z[0]>5)===front);if(!L.length)return;const U=lzP;gl.useProgram(U.p);gl.uniform2f(U.uR,VW,gcv.height/glr);gl.uniform1f(U.uT,t%100);gl.uniform1f(U.uK,CALM?.25:Math.min(1,kk));gl.uniform1f(U.uPh,ph);gl.uniform1f(U.uS,S);const FG=front?L.filter(z=>z[0]>5):[];if(FG.length){gl.uniform2f(U.uZ,VW,gcv.height/glr);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.bindFramebuffer(gl.FRAMEBUFFER,U.fb);gl.viewport(0,0,FOGW,FOGH);gl.clear(gl.COLOR_BUFFER_BIT)}
  for(const [ty,a,b,c,d,w,k,e,cl] of FG.length?[...FG,[8,VW/2,0,VW/2,gcv.height/glr,VW/2,1,0,null],...L.filter(z=>z[0]<=5)]:L){if(ty===8){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,U.fog);gl.activeTexture(gl.TEXTURE0);gl.viewport(0,0,gcv.width,gcv.height)}const cc=cl||cols[1];gl.uniform3f(U.uC,cc.r,cc.g,cc.b);gl.uniform1f(U.uTy,ty);if(ty>5&&ty<8&&cur2)gl.uniform2f(U.uO,TRx(BX+S*(cur2.c+1)),TRy(BY+S*(cur2.y+1)));else gl.uniform2f(U.uO,(a+c)/2,(b+d)/2);gl.uniform4f(U.uAB,a,b,c,d);gl.uniform1f(U.uW,w);gl.uniform1f(U.uA,k);gl.uniform1f(U.uE,e);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}if(front)LZ=[];gl.useProgram(blockP)}
function drawTiles(t,kk,ten,sw,cols,bph,amp){const RS=new Set(),T2=(CALM?t*.35:t)%1000,B2=((BTN%64)+64)%64;let cube=0;for(let i=0;i<tn;i++){const r=Math.max(0,tb[i*FL+14]);RS.add(r);if(r===4&&tb[i*FL+7]===1)cube=Math.max(cube,tb[i*FL+11]>.5?36:12)}
  // Stereo: the open cube, once for all blocks. Before the board is begun, because changing the target halfway costs a phone dearly
  if(cube){const U=PR[6];gl.useProgram(U.p);gl.uniform1f(U.uT2,T2);gl.uniform1f(U.uBt,B2);gl.uniform1f(U.uCa,CALM?1:0);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,PR.fb);gl.viewport(0,0,400,256);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.blendEquation(gl.MAX);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,cube);gl.blendEquation(gl.FUNC_ADD);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,PR.tx);gl.activeTexture(gl.TEXTURE0)}
  gl.viewport(0,0,gcv.width,gcv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);if(!tn&&!LZ.length)return;drawLaser(t,kk,cols,bph,false);gl.bufferSubData(gl.ARRAY_BUFFER,0,tb,0,tn*FL);
  for(const q of[0,1])for(const r of RS){const U=PR[r];gl.useProgram(U.p);if(!q){gl.uniform1f(U.uLook,look);gl.uniform1f(U.uT2,T2);gl.uniform1f(U.uCa,CALM?1:0);gl.uniform1f(U.uBt,B2);gl.uniform2f(U.uR,VW,gcv.height/glr);gl.uniform1f(U.uT,t%1000);gl.uniform1f(U.uK,kk);gl.uniform1f(U.uTen,ten);gl.uniform1f(U.uPh,bph);gl.uniform1f(U.uAmp,amp);gl.uniform1f(U.uS,S);gl.uniform1f(U.uSw,sw);gl.uniform3f(U.uRoom,cols[0].r,cols[0].g,cols[0].b)}gl.uniform1f(U.uPass,q);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,tn)}
  gl.useProgram(PR[0].p);tn=0;drawLaser(t,kk,cols,bph,true)}
// how the last song went: a card in front of the board while the next song is already playing. The block waits in the air meanwhile (`step`); a touch after the first second sends the card away, but nothing has to be tapped
const CARD=4.5;
// one message at a time, behind the blocks. While smoke is over the board it stands in front of the smoke, with a dark edge
function drawMsg(x,dF,kk,fog){if(!bigMsg)return;const m=bigMsg;m.age+=dF;const k=Math.min(1,m.age*7)*Math.min(1,Math.max(0,(m.len-m.age)*4));if(m.age>m.len)bigMsg=null;else{const L=m.text.split(' · ');m.n=L.length;const fs=l=>{x.font='900 100px system-ui';return Math.min(S*1.45,100*S*(N-1.4)/x.measureText(l).width)};x.save();x.textAlign='center';x.textBaseline='middle';x.fillStyle=m.color;const by=cur2?cur2.y:-2,ty=fuse?.75:by>=4.2?1.7:Math.max(3.4,Math.min(7,by+3.2));if(m.y!==undefined&&Math.abs(ty-m.y)>1.6)m.y=ty;/* past the falling block in one jump, never across it */m.y=m.y===undefined||fuse?ty:m.y+(ty-m.y)*Math.min(1,dF*12);const hid=cur2&&!fuse&&playing&&by+1.55>m.y-.75&&by-.55<m.y+1.6*(L.length-1)+.75;m.a=(m.a??1)+((hid?.22:1)-(m.a??1))*Math.min(1,dF*(hid?30:9));/* behind the blocks where the board is empty; in front of them, with a dark edge, as soon as they would run into the stack (v48) */if(m.y+1.6*(L.length-1)+.7>top())m.front=true;x.globalAlpha=k*m.a;let y=BY+S*m.y;for(const l of L){const z=Math.min(fs(l)*(1+.35*Math.exp(-m.age*9)+.05*kk),(x.font='900 100px system-ui',100*(VW-22)/x.measureText(l).width));x.font=`900 ${z}px system-ui`;x.lineJoin='round';x.lineWidth=z*(fog?.2:.12);x.strokeStyle=`rgba(4,3,7,${fog?.92:.75})`;x.strokeText(l,BX+S*N/2,y);x.fillText(l,BX+S*N/2,y);y+=S*1.6}x.restore()}}
let fogOn=false;const say2=(l,x,y)=>{if(fogOn){tx.lineJoin='round';tx.lineWidth=5;tx.strokeStyle='rgba(4,3,8,.85)';tx.strokeText(l,x,y)}tx.fillText(l,x,y)};
function drawCard(cx,dF,cols){const c=card,x=c.x;c.age+=dF;if(c.age>CARD||!playing&&c.age>CARD-1){card=null;return}
  const a=Math.min(1,c.age*3)*Math.min(1,(CARD-c.age)*1.6),mx=BX+S*N/2,w=S*(N-.7),h=S*5.1,y=BY+S*2.6+(1-Math.min(1,c.age*3))*S*.5,fit=(l,z,wt)=>{cx.font=wt+' 100px system-ui';const k=Math.min(z,100*(w-S*.5)/cx.measureText(l).width);cx.font=wt+' '+k+'px system-ui'},ride=RIVAL.n&&RIVAL.id===x.s.id;
  cx.save();cx.globalAlpha=a;cx.fillStyle='rgba(6,4,10,.93)';cx.beginPath();cx.roundRect?cx.roundRect(mx-w/2,y,w,h,S*.3):cx.rect(mx-w/2,y,w,h);cx.fill();cx.strokeStyle=css(cols[1],.6);cx.lineWidth=1.5;cx.stroke();cx.textAlign='center';cx.textBaseline='middle';
  cx.fillStyle='#fff3e2';{const l=x.s.title+(x.lv?' · HARD':'');fit(l,S*.42,800);cx.fillText(l,mx,y+S*.55)}
  for(let i=0;i<3;i++){const on=i<x.stars,p=on&&!CALM?Math.max(0,1-Math.abs(c.age-.5-i*.28)*5):0;cx.font=`900 ${S*(1.15+.35*p)}px system-ui`;cx.fillStyle=on?'#ffe08a':'rgba(255,255,255,.2)';cx.fillText('★',mx+(i-1)*S*1.25,y+S*1.55)}
  cx.fillStyle='#fff';cx.font=`900 ${S*.8}px system-ui`;cx.fillText(plain(x.score*(1-Math.pow(1-Math.min(1,c.age/1.2),3))),mx,y+S*2.75);
  const best=ride?(x.score>RIVAL.n?'YOU BEAT YOUR FRIEND’S ':'YOUR FRIEND IS AHEAD WITH ')+plain(RIVAL.n):x.isBest?'NEW BEST':bestOf(x.s,x.lv)?'YOUR BEST '+plain(bestOf(x.s,x.lv)):' ';cx.fillStyle=ride||x.isBest?'#ffe08a':'#d8c4aa';fit(best,S*.36,800);cx.fillText(best,mx,y+S*3.45);
  cx.fillStyle='#d8c4aa';const now2='NOW'+(nu>0?' ON '+LVN[lvl].toUpperCase():'')+' · '+SONG.title;fit(now2,S*.34,700);cx.fillText(now2,mx,y+S*4.4);cx.restore()}
let dying=[],bigMsg=null,bigN={v:'',age:9},card=null,darkA=0,lastMove=0;
show=(text,color,ms=700)=>{if(text)msgN++;bigMsg=text?{text,color,len:Math.max(.9,ms/1000+.15),age:0}:null}; // drawn on the board, behind the blocks, so it never hides anything
// where the light is, in columns. In double time it starts from the column it was at, and ends where normal time picks it up
let laserY=null; // how high the laser hits, smoothed
let twoK=0; // 0: one lamp in the middle, 1: two that cross, while a drop is fresh
const sweepAt=bt=>{if(held)return 0;const m=x=>((x%N)+N)%N;if(!dbl())return m(bt);const a=Math.round(beatAt(tw.a));return m(a+2*(bt-a))};
LAB.tick=(t,dF,wi,quiet,kick)=>{layout();
  if(fizz&&(!playing||over||calm(t)))bombQuiet();if(roll&&(!playing||over))rollQuiet();ownUp();gasAhead(t);coachFrame(t,calm(t));if(RIVAL.n&&!RIVAL.won&&curSong===SONG&&SONG.id===RIVAL.id&&score>RIVAL.n){RIVAL.won=true;show('YOU BEAT THEM','#ffe9a8',2000);hits.push({t,c:1,k:1.8})}
  if(SONG!==curSong){const x=commit();songBegin();blastT=psyAt=-99;lifts=[];lastE8=lastB=lastC=lastPh=null;fire=boom=0;jets2=[];jetsF=[];hits=[];card=x&&x.score?{x,age:0}:null} // the board and the streak carry over into the next song
  if(CALM){kick*=.4;flash=Math.min(flash,.02);shake=0;}const bt=beatAt(t),q=calm(t);let cols=COL();shiftHue(t,dF);
  if(OPEN&&!OPEN.wait){streak=8;partyK=2}
  if(playing&&!OPEN&&!over){const e8=Math.floor(bt*32);if(lastE8===null||e8<lastE8||e8>lastE8+128)lastE8=e8;while(lastE8<e8){lastE8++;if(lvl&&!q&&!ONBEAT){/* Hard: two steps a beat, on the beat and halfway */fallAcc=0;if(lastE8%16===0)step();continue}if(ONBEAT){if(lastE8%16===0&&lastE8!==stepE8&&STEPS[lvl?q?3:4:q?0:afterDrop(t)?2:1].includes((lastE8/16)&7)){stepE8=lastE8; /* the clock may slip back a hair: never two steps for one beat */if(fallAcc<0)fallAcc=Math.min(0,fallAcc+1);else step()}continue}fallAcc+=rate(t)/16;while(fallAcc>=1){fallAcc--;step()}} // counted in small slices of a beat, so the steps come evenly at any speed
   
    if(q&&!wasQuiet){/* a hold let go in time is always paid, also when the quiet part cuts the light short; with nothing cleared yet the full line comes back (v48) */if(rel){if(sweepN+(grid.lit||0))endSweep();else{rel=null;hold=1}}flush();grid.forEach(o=>{if(o)o.lit=false});grid.lit=0;sweepN=0;callOff(t)}wasQuiet=!!q;
    if(rowAt&&t>=rowAt){if(q||t>rowAt+4)rowAt=0;else freshRow()}hardRow(t,bt,q);encore(t);glowStep(t,q);ringStep(t,bt,q);firstSongs();const w=twists.find(w=>t>=w.a&&t<w.b)||null;if(w!==tw){endTwist();tw=w;if(w){show(TWN[w.k][0],'#ffffff',1700);hits.push({t,c:1,k:1.4});queue[1]=newBlock();if(w.k==='third')for(const x of[queue[1],queue[2]]){const z=cellsOf(x);if(z.length>1)z[0].c=z[1].c=2}}}
    if(q)rounds(t,q);if(fuse&&(t<fuse.s.a||t>fuse.s.drop+SPB)){if(fuse.wait)detonate(fuse.s);else endFuse()}
    const li=Math.floor(t/2);while(line.length<=li){line.push(score);goalCheck()}const sn=starsNow();if(sn<starN)starN=sn;if(sn>starN){starN=sn;show('★'.repeat(sn),'#ffe9a8',1500);shower(60)}
    const b=Math.floor(bt);if(b!==lastB){lastB=b;bombTick(t)}if(held&&(q||bt>=held.b||bt<held.a-1)){if(q||bt<held.a-1)hold=1;held=null;lastC=null;fresh=true;rel=q?null:{s:score};}const c=Math.floor(sweepAt(bt));if(!held&&c!==lastC){lastC=c;if(!q&&t>T0){if(c===0&&!fresh)endSweep();fresh=false;
      const rg=o=>ringB&&ringB.all.has(o),free=k=>mark.has(k)&&!(glowB&&grid[k].ch===glowB.g)&&!rg(grid[k]);let any=false;for(let r=0;r<M;r++)if(free(r*N+c))any=true;if(!any)flush();else{for(let r=0;r<M;r++)if(free(r*N+c)){const o=grid[r*N+c];o.lit=true;o.hot=1}const ns=sq.filter(s=>s[0]===c&&!(glowB&&quadAt(s).every(o=>o.ch===glowB.g))&&!quadAt(s).some(rg)).length;grid.lit=(grid.lit||0)+ns;if(dbl())grid.bonus=(grid.bonus||0)+ns;
        // the lasers go off the moment the light touches the fourth square, not at the end of the pass. If eight or more are coming, they wait: that one gets the big answer
        {const n=sweepN+grid.lit;if(!fanned&&n>=4&&n+sq.filter(s=>s[0]>c).length<8&&djL(n,Math.round(bt))===2){fanned=true;const was=[...passCol];grid.forEach(o=>{if(o&&o.lit)passCol[o.c]++});djGo(n);passCol=was}}
        pulse[0]=Math.max(pulse[0],.8)}}}}
  const ph=bt-Math.floor(bt),sx=sweepAt(bt);for(let l=0;l<3;l++)pulse[l]*=Math.pow(.02,dF);fire=Math.max(0,fire-dF/(8*BAR));shake*=Math.pow(.01,dF);boom=Math.max(0,boom-dF*.9);wave=Math.max(0,wave-dF*.9);slam*=Math.pow(.0005,dF);sinkY*=Math.pow(.005,dF);
  let rcols=wi===2?[cols[0],AMBER,cols[2]]:cols;const s0=q,ten=(s0?Math.max(0,1-(s0.drop-t)/(4*BAR)):0)*(CALM?.4:1),hush=!CALM&&!fuse&&s0&&s0.drop-t<SPB/2?1:0,on=(playing||OPEN)&&t>T0,kk=on&&!q?kick:0,hat=(on&&!q&&hatsOn(t)?Math.exp(-((ph+.5)%1)*7):0)*(CALM?.35:1),zone=fire>0?1:0;
  const bl=Math.max(0,1-Math.max(0,t-blastT)/(2*BAR))*(t>=blastT?1:0),gR=q&&bd?bd.R[Math.min(bd.k,bd.R.length-1)]:null;growG+=((gR?Math.min(1,(bd.hits+(gR.lv<3&&!fuse?.3*Math.min(1,patch.n/gR.need):0))/bd.R.length):0)-growG)*Math.min(1,dF*2.5);
  const heat=q?growG:Math.min(1,streak/5);LAB.hold+=((q?heat:0)-LAB.hold)*Math.min(1,dF*2);
  LAB.energy=Math.min(1.4,(q?.5:1)+.3*heat+.4*fire);LAB.bob=q?.3:.8+.35*heat+.3*fire;party(t,dF,q);LAB.party=!q&&partyK>1.6;if(!q&&!fire)comp.exposure*=.86+.05*partyK+.08*Math.max(0,partyK-2);if(LAB.party)laserBoost=Math.max(laserBoost,.35);
  // ---- in the room
  lightsStart(wi);beamsL=beamsL.filter(b=>(b.life-=dF*1.1)>0);for(const b of beamsL)for(const a of[-.22,0,.22])beam(b.x*13,-1,-46,b.x*.35+a,1,.3,70,2.4,rcols[b.c],b.life*b.life*b.k*2.4);
  if(fire>0)for(let i=0;i<fireN;i++){const a=((i*.618)%1-.5)*2.5+Math.sin(t*.25+i)*.1;beam(Math.sin(a)*4,2,-62,Math.sin(a),Math.cos(a)*.9,.55,90,4.2,cols[i%2],(.25+.75*kick)*Math.min(1,fire*3)*fireK*3)}
  if(q)glowAt(0,5,-46,12+46*heat,wi===0||wi===3?SUN:cols[1],.1+.26*heat+.12*heat*kick);if(ST.ball)ST.ball.scale.setScalar(1+.45*growG+(OPEN?.28:0));if(fuse)comp.exposure*=1-.4*Math.min(1,(t-fuse.t0)/BAR)*(fuse.wait?0:1);
  comp.mist*=1-.8*Math.min(1,bl*2);if(!q)comp.exposure*=1-.3*Math.min(1,bl*1.6);
  if(bl>0){const k=bl*blastK*(CALM?.35:1);for(let i=0;i<3;i++)ringAt(0,.4+i*3,-28,8+(((bt%1)+1)%1)*70,rcols[(Math.floor(bt)+i)&1],k*(1-(((bt%1)+1)%1))*.8);glowAt(0,6,-44,40+34*kick,rcols[Math.floor(bt)&1],k*(.2+.5*kick));comp.exposure*=1+(CALM?.03:.1)*bl*blastK}cubeShow(t,cols,kick);phoneShow(t,q,dF);theShow(t,dF,wi,q,kk,hat,rcols,ten);if(dj&&dj.L===2&&t>=dj.t){const u=(t-dj.t)/SPB;glowAt(0,3,-46,30,rcols[dj.c],(u<2?CALM?.4:3.5:.35*Math.exp(-(u-2)*1.5)))}lightsEnd();
  {const mv=!OPEN&&roomTurns().find(x=>Math.abs(t-x)<BAR);if(mv)comp.exposure*=1-.95*Math.pow(1-Math.abs(t-mv)/BAR,1.5);if(mv&&t>=mv&&lastMove!==mv){lastMove=mv;if(playing){queue.forEach(free);if(climb){const c=climb*150;score+=c;climb=climbT=coldN=0;topOpen=false;keep();show('NEW ROOM · +'+c,'#ffe9a8',1300)}hits.push({t,c:1,k:1.6});pulse=[1,1,1]}}const d=!OPEN&&darks.find(d=>t>=d.a&&t<d.b);darkA+=((d?1:0)-darkA)*Math.min(1,dF*(d?2.2:30));if(d&&!d.said){d.said=true;show('LIGHTS OUT','#ffffff',1300)}comp.exposure*=1-.93*darkA}
  djShow(t);
  if(OPEN||now()<introEnd){openShow(t,cols);if(!introOn.tap){cx.clearRect(0,0,VW,innerHeight);tx.clearRect(0,0,VW,innerHeight);tn=0;drawTiles(t,0,0,-1e4,cols,0,0);return}}else sign.g.visible=false;
  // ---- the board
  if(hueA){const h=c=>c.clone().offsetHSL(hueA,0,0);cols=cols.map(h);rcols=rcols.map(h)}if(PSYONE&&psyB>.02)cols=psyAll(cols,bt); // the room is turned as a whole in the last step of the picture
  cx.clearRect(0,0,VW,innerHeight);
  // the edges of the screen breathe with the kick
  if(kk>.03){for(const s of[0,1]){const w=VW*.16,g=cx.createLinearGradient(s?VW:0,0,s?VW-w:w,0),a=kk*(.28+.3*zone);g.addColorStop(0,css(rcols[Math.floor(bt)&1],a));g.addColorStop(1,css(rcols[Math.floor(bt)&1],0));cx.fillStyle=g;cx.fillRect(s?VW-w:0,0,w,VH)}}
  const jit=14*shake+5*ten*ten,jj=kk*(1+.5*zone),bm=.05*Math.max(0,boom-.6);Object.assign(TR,{on:true,ox:(Math.random()-.5)*jit,oy:slam*S*.12+(Math.random()-.5)*jit,mx:BX+S*4,my:BY+S*M,sx:1+.012*jj+bm,sy:1+.026*jj+bm});
  tx.clearRect(0,0,VW,innerHeight);cx.save();useTR(cx);tx.save();useTR(tx);
  cx.globalAlpha=1-.75*hush;
  C.copy(q?(wi===0||wi===3?SUN:rcols[0]):WHITE).multiplyScalar(q?.16:.02);cx.fillStyle=`rgba(${[C.r,C.g,C.b].map(v=>Math.round(v*255)).join()},${((BACK[wi]||.44)+(q?0:.05*Math.min(2,partyK)-.2*Math.max(0,partyK-2)))*(1-.25*bl*blastK)-.08*kk-.3*Math.min(1,boom*1.5)})`;pill(BX-5,BY-5,S*N+10,S*M+10,12);cx.fill();cx.strokeStyle=css(dashK>.02?C.copy(cols[1]).lerp(GOLD,dashK):cols[1],Math.min(1,.4+.6*kk+.5*ten+.4*dashK)); /* gold while everything pays double */cx.lineWidth=1.5+3.5*kk+2*ten;pill(BX-5,BY-5,S*N+10,S*M+10,12);cx.stroke();
  cx.strokeStyle='rgba(255,255,255,.06)';cx.lineWidth=1;cx.beginPath();for(let c=1;c<N;c++){cx.moveTo(BX+c*S,BY);cx.lineTo(BX+c*S,BY+S*M)}cx.stroke();
  // a meter behind the stack, one bar per column, driven by the beat and the song's loudness
  if(on&&!q)for(let c=0;c<N;c++){const e=Math.min(1,eAt(t)),h=S*M*(.1+.5*e*kk*(.55+.45*Math.sin(c*1.9+Math.floor(bt)*2.3))+.22*hat*(c&1)),g=cx.createLinearGradient(0,BY+S*M,0,BY+S*M-h);g.addColorStop(0,css(rcols[c&1],.3));g.addColorStop(1,css(rcols[c&1],.03));cx.fillStyle=g;cx.fillRect(BX+c*S+2,BY+S*M-h,S-4,h)}
  const front=fogOn||!!(bigMsg&&bigMsg.front);if(!front&&!card)drawMsg(cx,dF,kk,false);
  // a number to play for, big and behind the blocks: what a hold pays so far, what the drop is worth. It pops when it grows, then steps back so the room stays in view
  {const hp=held&&!held.go?holdPay(sq.length):0,v=bigMsg?'':held&&!held.go&&M-top()>=8?'LET GO NOW':hp>1?'×'+hp.toFixed(1):q&&!fuse&&bd&&bd.s===q&&power()>1?'DROP ×'+power().toFixed(1):'';if(v!==bigN.v){bigN.v=v;bigN.age=0}bigN.age+=dF;if(v){const X=v[0]==='L'?tx:cx,pop=Math.exp(-bigN.age*7),z0=v[0]==='L'?S*1.35:held?Math.min(S*(1.9+1.2*(hp-1)),S*Math.max(1.1,top()-1.6)):S*1.35;X.save();X.textAlign='center';X.textBaseline='middle';X.font='900 100px system-ui';const z=Math.min(z0,100*S*(N-.8)/X.measureText(v).width)*(1+.18*pop+.03*kk);X.font=`900 ${z}px system-ui`;X.globalAlpha=Math.min(1,.55+.45*Math.max(0,1-(bigN.age-1.2)*.8));X.lineJoin='round';X.lineWidth=z*.12;X.strokeStyle='rgba(4,3,7,.75)';X.fillStyle=v[0]==='L'?'#ffffff':'#ffe9a8';if(v[0]==='L')X.globalAlpha=1;const x=BX+S*N/2,cy=cur2?cur2.y:9,ny2=Math.max(.8,Math.min(v[0]==='L'?99:top()-.55-z/S*.42,cy<3.6?Math.max(2.2,cy+3):2.2));bigN.y=bigN.y===undefined||Math.abs(ny2-bigN.y)>1.5?ny2:bigN.y+(ny2-bigN.y)*Math.min(1,dF*12);const y=BY+S*bigN.y;if(v[0]==='L'&&cy+1.5>bigN.y-.6&&cy-.5<bigN.y+.6)X.globalAlpha=.3; /* never over the falling block */X.strokeText(v,x,y);X.fillText(v,x,y);X.restore()}}
  cx.fillStyle='rgba(255,255,255,.045)';cx.fillRect(BX+cur2.c*S,BY,S*(cur2.k[1]||cur2.k[3]?2:1),S*M); // the column you are over
  if(q){const g=cx.createLinearGradient(0,BY+S*M,0,BY+S*M*.55),k=.12+.4*heat*(.6+.4*kick);g.addColorStop(0,css(cols[1],k));g.addColorStop(1,css(cols[1],0));cx.fillStyle=g;cx.fillRect(BX,BY,S*N,S*M)}
  // every column leaps off the floor on the kick, the middle first; small hop on the hat, a nervous shiver before the drop
  const hop=[...Array(N)].map((_,c)=>{const l=(((bt-Math.abs(c-3.5)*.03)%1)+1)%1;return S*(on&&!q?(.26+.12*zone)*Math.max(0,Math.sin(Math.min(1,l*2.1)*Math.PI))*(1-l)+.07*hat*(c&1):.14*ten*ten*Math.random())});
  // the heartbeat: once a beat; in a breakdown every two beats, then faster and faster into the drop. A streak makes it stronger
  const left=s0?(s0.drop-t)/BAR:9,hbR=!q?1:left>4?.5:left>2?1:left>1?2:4,hbP=on?((bt*hbR)%1+1)%1:.99,amp=on?(q?.35+.65*ten:Math.min(1.5,.8+.09*streak)+.3*zone):0,hb=Math.exp(-hbP*5)*amp*(CALM?.6:1);BTN=bt;
  // size: a breath in just before the beat, then a punch out
  const swell=l=>amp*(.15*Math.exp(-l*5.5)*Math.min(1,l*16+.35)-.055*Math.max(0,(l-.78)/.22));
  // blocks that land send a shockwave through the stack
  const quake=(x,y)=>{let v=0;for(const w of rings2){const d=Math.hypot(x-w.x,y-w.y)/S-(1-w.life)*9;v+=Math.exp(-d*d*.9)*w.life}return Math.min(1.2,v)};
  face();hearts(dF);const patchSet=new Set(q?patch.ks:[]);for(let r=0;r<M;r++)for(let c=0;c<N;c++){const o=at(c,r);if(!o)continue;o.hot=Math.max(0,(o.hot||0)-dF*3);o.dy=o.dy?o.dy*Math.pow(.0002,dF):0;if(Math.abs(o.dy)<.01)o.dy=0;const [x,y0]=cellXY(c,r),y=y0-(o.dy+sinkY)*S-(o.dy>.3?0:mark.has(r*N+c)?hop[3]:hop[c]),m=mark.has(r*N+c),inP=q&&!fuse&&patch.n>=4&&patchSet.has(r*N+c),same=(a,b)=>a>=0&&a<N&&b>=0&&b<M&&mark.has(b*N+a)&&grid[b*N+a].c===o.c&&Math.abs((grid[b*N+a].dy||0)-(o.dy||0))<.06&&!!grid[b*N+a].lit===!!o.lit;{ // solid blocks jump on the kick, rings on the hat between kicks; it ripples out from the middle of the board
      const hbP2=.5+.5*Math.sin(t*5);const lag=((((bt-Math.abs(c-3.5)*.022-(M-1-r)*.012)%1)+1)%1),hk=on&&!q?(o.c!==1||!hatsOn(t)?Math.exp(-lag*6):Math.exp(-((lag+.5)%1)*6)+.25*Math.exp(-lag*6)):Math.max(hb,ten*ten*Math.random()*.8);if(hush)continue;const qk=quake(x,y),ll=q?hbP:o.c===1&&hatsOn(t)?(lag+.5)%1:lag;if(inP)o.hot=Math.max(o.hot,.55+.4*hbP2);const rest=!(m||o.lit||o.bomb||o.spark||psyB>.5);tile(x,y+(m?0:qk*S*.16),m?S:S*(1+swell(ll)+.1*qk+swellP(bt,c,r)),o,psyCols(cols,bt,c,r),o.lit?1:Math.min(1.3,Math.max(o.hot,(m?.4:.06)+.95*hk*(rest?.45:1)*Math.max(.8,amp)+.8*qk)),rest?.99:1,m?0:hk*(1+.3*zone),o.lit?2:m?1:0,m?(same(c-1,r)?1:0)+(same(c+1,r)?2:0)+(same(c,r-1)?4:0)+(same(c,r+1)?8:0):0)}
    }
  // Hard: the next row, small and dim under the floor, pushing up as its bar line comes
  if(rowN&&playing){const u=Math.min(1,(t-rowN.t)/BAR),p=u*u,wt=t-rowN.t>BAR*1.1;for(let c=0;c<N;c++){const [x]=cellXY(c,0);tile(x,BY+S*(M+.62-.2*p),S*(.6+.22*p),{c:rowN.row[c]},cols,wt?.1:.15+.5*p*kick,Math.min(1,u*4)*(wt?.45:.5+.35*p),0)}}
  // what has been lifted flies to the stage and waits there, turning slowly, until the drop
  djFan(t,cols,kick);jetShow(t,cols);
  if(lifts.length){if(!q&&!encOn)lifts=[];const nn=lifts.length;lifts.forEach((d,i)=>{d.u=Math.min(1,d.u+dF*1.1);const u=Math.max(0,d.u),e=u*u*(3-2*u),a=i/nn*6.283*(1+Math.floor(nn/18))+t*.5,R=S*(1.5+.8*(i%3)),hx=VW/2+Math.cos(a)*R*1.25,hy=BY+S*2.3+Math.sin(a)*R*.42;tile(d.x+(hx-d.x)*e,d.y+(hy-d.y)*e-Math.sin(u*Math.PI)*S,S*(1-.68*e)*(1+.15*kick+.12*Math.exp(-hbP*5)),{c:d.c},cols,.9,(1-.35*e)*(bigMsg?.3:1),0,1,0,t*.8+i)})}
  // cleared blocks flare and vanish
  for(const d of dying){d.life-=dF*3.4;if(d.life<=0)continue;const [x,y]=cellXY(d.k%N,(d.k/N)|0);tile(x,y-(1-d.life)*S*.35,S*(1+.45*(1-d.life)),d,cols,1,d.life*d.life,0,2)}dying=dying.filter(d=>d.life>0);
  // the drop: a wall of light runs up the board
  // the wave of blocks across the empty cells: only on a drop or as the song ends. After any other clear it hides the stack
  if(wave>0&&!CALM){const f=(1-wave)*2.2;for(let r=0;r<M;r++)for(let c=0;c<N;c++){if(at(c,r))continue;const d=(M-1-r)*.05+Math.abs(c-3.5)*.04,k=f>d?Math.exp(-(f-d)*4):0;if(k>.04){const [x,y]=cellXY(c,r);tile(x,y,S,{c:(r+c)&1},cols,1,k)}}}
  // where it will land, each half on its own column
  const b=cur2;if(!over&&fuse){ // the block that sets off the drop, and a ring that closes on it as the drop comes
    const F2=fuse,left2=F2.s.drop-t,f=F2.hit!==null?Math.min(1,(t-F2.at)/.2):0,near=F2.hit!==null?1-Math.min(1,Math.max(0,left2)/(2*BAR)):0;F2.no=Math.max(0,F2.no-dF*3);const y0=BY+S*3.1,[,yT]=cellXY(0,Math.min(M-1,top())),mx=BX+S*4+Math.sin(F2.no*25)*6*F2.no,my=y0+(yT-y0)*f*f,pop=Math.exp(-(((bt%1)+1)%1)*5),z=S*(1.12+.14*pop+.22*near*pop);
    b.k.forEach((o,i)=>tile(mx+((i&1)-.5)*z,my+((i>>1)-.5)*z,z,o,cols,1.3,1,pop,0,0,0));cx.globalCompositeOperation='lighter';cx.globalAlpha=Math.min(1,.4+.4*pop+.5*near);cx.drawImage(glowOf('rgba(255,235,180,1)'),mx-S*3,my-S*3,S*6,S*6);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
    if(F2.hit===null||left2>.1){const rr=S*(1.75+1.7*Math.min(1,Math.max(0,left2)/(2*BAR)));tx.lineWidth=3;tx.strokeStyle='rgba(255,255,255,.45)';tx.beginPath();tx.arc(mx,my,S*1.75,0,7);tx.stroke();tx.lineWidth=5+3*pop;tx.strokeStyle=left2<=.1?'#fff':'#ffe08a';tx.beginPath();tx.arc(mx,my,rr,0,7);tx.stroke()}
    // the last four beats are counted on the block itself, whether it has been swiped or not
    {const bl4=left2/SPB;if(bl4>.02&&bl4<=4){const f4=1-(bl4%1||1),z4=S*(1.9+.7*Math.exp(-f4*6)),n4=Math.ceil(bl4);tx.font=`900 ${z4}px system-ui`;tx.textAlign='center';tx.textBaseline='middle';tx.lineJoin='round';tx.lineWidth=z4*.16;tx.strokeStyle='rgba(4,3,7,.9)';tx.fillStyle='#ffe9a8';tx.strokeText(n4,mx,my+z4*.05);tx.fillText(n4,mx,my+z4*.05)}}
  }else if(!over){if(coach&&coach.i===3||ringL&&ringL.on){const [x]=cellXY(coach?coach.c:ringL.x,0),p=.5+.5*Math.sin(t*7);cx.fillStyle=`rgba(255,240,200,${.1+.12*p})`;cx.fillRect(x-S*.5,BY,S*2,S*M);cx.strokeStyle=`rgba(255,240,200,${.5+.4*p})`;cx.lineWidth=2;cx.strokeRect(x-S*.5,BY,S*2,S*M);if(!coach){const [a,y]=cellXY(Math.min(...ringL.in.map(k=>k%N)),M-1);if(!ringB){tx.save();tx.strokeStyle=`rgba(255,240,200,${.6+.4*p})`;tx.lineWidth=3;tx.setLineDash([7,5]);tx.strokeRect(a-S*.5+1.5,y-S*.5+1.5,S*3-3,S-3);tx.restore()}}}
    for(const side of[0,1]){const lo=b.k[2+side]?1:0;if(!b.k[lo*2+side])continue;let r=b.r+lo;while(r+1<M&&!at(b.c+side,r+1))r++;for(const up of[1,0]){const o=b.k[up*2+side];if(!o)continue;const w=r-(lo-up),[x,y]=cellXY(b.c+side,w);if(w>b.r+up){cx.globalAlpha=.55;cx.strokeStyle=css(cols[o.c]);cx.lineWidth=2;pill(x-S*.38,y-S*.38,S*.76,S*.76,S*.14);cx.stroke();cx.globalAlpha=1}}}
    b.x+=(b.c-b.x)*Math.min(1,dF*45);b.y+=(b.r-b.y)*Math.min(1,dF*26);b.spin=(b.spin||0)*Math.pow(1e-8,dF);b.lean=(b.lean||0)*Math.exp(-dF*14);const [mx,my]=cellXY(b.x+b.lean+.5,b.y+.5),zs=cellsOf(b).length;cx.save();cx.translate(mx-(b.k[1]||b.k[3]?0:S*.5),my+(b.k[0]||b.k[1]?0:S*.5));if(zs<4)cx.scale(.6+.1*zs,.6+.1*zs);cx.globalCompositeOperation='lighter';cx.globalAlpha=.35;cx.drawImage(glowOf('rgba(255,255,255,1)'),-S*2,-S*2,S*4,S*4);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.restore();if(!hush){const an=-b.spin*Math.PI/2,ca=Math.cos(an),sa=Math.sin(an);b.k.forEach((o,i)=>{if(!o)return;const u=((i&1)-.5)*S,v=((i>>1)-.5)*S;const g=1+swell(hbP)*.8;tile(mx+(u*ca-v*sa)*g,my+(u*sa+v*ca)*g,S*g,o,cols,.45+.7*(q?hb:o.c?Math.max(hat,kk*.4):kk),1,o.c?hat:kk,0,0,an)})}}
  cx.restore();
  // the sweep: a club laser. Its lamp is set into the frame, the beam swings across in time and burns where it meets the stack; from there it cuts straight down through the column it is on. Never straight down from the top: that is another game's line
  if(playing&&!q&&t>T0){const x=BX+sx*S,yb=BY+S*M,lc=Math.max(0,Math.min(N-1,Math.floor(sx))),hot=cols[1],oy=BY;let tr=0;while(tr<M&&!at(lc,tr))tr++;const yt=BY+S*tr;laserY=laserY===null?yt:laserY+(yt-laserY)*Math.min(1,dF*16);const yh=Math.max(BY+S*1.4,Math.min(laserY,yb-3));
 twoK+=((afterDrop(t)?1:0)-twoK)*Math.min(1,dF*7);
 for(const [ox,k] of[[BX+S*N/2,1-twoK],[BX+S*.55,twoK],[BX+S*(N-.55),twoK]])if(k>.02){const an=Math.atan2(yh-oy,x-ox),lx=ox+Math.cos(an)*S*.34,ly=oy+Math.sin(an)*S*.34;
  lz(0,TRx(lx),TRy(ly),TRx(x),TRy(yh),S*.6,k*(1-.2*twoK));
  lz(4,TRx(ox)-.5,TRy(BY),TRx(ox)+.5,TRy(BY),S*1.7,k,S*1.7)}
 lz(2,TRx(x-S*.36),TRy(yh),TRx(x-S*.36),TRy(yb),S*1.15);lz(1,TRx(x)-.5,TRy(yh),TRx(x)+.5,TRy(yh),S*1.35,1,S*1.35);
 if(sweepN+(grid.lit||0)){tx.font='800 17px system-ui';tx.textAlign='center';tx.textBaseline='alphabetic';tx.lineWidth=4;tx.strokeStyle='rgba(4,3,7,.8)';const nx=Math.max(BX+14,Math.min(BX+S*N-14,x)),ny=Math.max(BY+20,yh-S*.62);tx.fillStyle='#fff';tx.strokeText(sweepN+(grid.lit||0),nx,ny);tx.fillText(sweepN+(grid.lit||0),nx,ny)}}
  if(ahead.length&&playing&&!q&&!coach){tx.strokeStyle='#ffe08a';tx.lineWidth=3;tx.setLineDash([S*.2,S*.12]);tx.lineDashOffset=CALM?0:-t*14;for(const k of ahead){const o=grid[k];if(!o||o.dy>.3)continue;const [x,y]=cellXY(k%N,(k/N)|0);tx.strokeRect(x-S*.46,y-S*.46,S*.92,S*.92)}tx.setLineDash([]);tx.lineDashOffset=0}
  // the light that runs round a closed ring, then pulls tight
  if(ringB&&ringB.n>0){const u=ringB.u>0?.8+.2*ringB.u:0,at2=new Map();grid.forEach((o,k)=>{if(o&&ringB.all.has(o))at2.set(o,k)});const P=ringB.rim.filter(o=>at2.has(o)).map(o=>cellXY(at2.get(o)%N,(at2.get(o)/N)|0)),C2=ringB.core.filter(o=>at2.has(o)).map(o=>cellXY(at2.get(o)%N,(at2.get(o)/N)|0));if(P.length>2&&C2.length){const mx=C2.reduce((a,p)=>a+p[0],0)/C2.length,my=C2.reduce((a,p)=>a+p[1],0)/C2.length,sh=1-.55*Math.max(0,(u-.8)/.2),n=Math.min(P.length,ringB.n),X=p=>mx+(p[0]-mx)*sh,Y=p=>my+(p[1]-my)*sh;tx.save();tx.lineJoin=tx.lineCap='round';for(const [w,a] of[[S*.5,.28],[S*.2,.6],[S*.08,1]]){tx.strokeStyle=`rgba(255,${a<1?224:250},${a<1?138:225},${a})`;tx.lineWidth=w;tx.beginPath();tx.moveTo(X(P[0]),Y(P[0]));for(let i=1;i<n;i++){const p=P[i],h=P[i-1],f=Math.min(1,n-i),far=Math.hypot(p[0]-h[0],p[1]-h[1])>S*1.6;tx[far?'moveTo':'lineTo'](far?X(p):X(h)+(X(p)-X(h))*f,far?Y(p):Y(h)+(Y(p)-Y(h))*f)}if(u>.87&&Math.hypot(P[0][0]-P[P.length-1][0],P[0][1]-P[P.length-1][1])<S*1.6)tx.lineTo(X(P[0]),Y(P[0]));tx.stroke()}tx.restore()}}
  if(glowB){const u=Math.min(1,(t-glowB.t)/SPB),x=BX+S*N*(1-u),g=tx.createLinearGradient(x,0,x+S*2.4,0);for(const s of chained(glowB.g))for(const o of quadAt(s))o.hot=Math.max(o.hot,u);g.addColorStop(0,'rgba(255,224,138,.6)');g.addColorStop(1,'rgba(255,224,138,0)');tx.fillStyle=g;tx.fillRect(x,BY,Math.min(S*2.4,BX+S*N-x),S*M);tx.fillStyle='#ffe08a';tx.fillRect(x-1.5,BY,3,S*M);for(const s of chained(glowB.g)){const [a,b]=cellXY(s[0]+.5,s[1]+.5);tx.strokeStyle=`rgba(255,240,200,${.4+.6*u})`;tx.lineWidth=3;tx.strokeRect(a-S,b-S,S*2,S*2)}}
  // the hold meter under the board, and the time left while the light is parked
  {const y=BY+S*M+9,w=S*N,f=held?Math.max(0,(held.b-bt)/(held.b-held.a)):hold,full=held||hold>=1;tx.fillStyle='rgba(255,255,255,.16)';tx.fillRect(BX,y,w,4);tx.fillStyle=full?'#ffe08a':'rgba(255,255,255,.75)';tx.fillRect(BX,y,w*f,4);if(held){const g=tx.createLinearGradient(BX,0,BX+S*2.2,0),a=.35+.3*(1-ph);g.addColorStop(0,`rgba(255,240,200,${a})`);g.addColorStop(1,'rgba(255,240,200,0)');tx.fillStyle=g;tx.fillRect(BX,BY,S*2.2,S*M);
    // how high is too high: a line at 8 rows, which warms up as the stack gets near it
    const lh=M-top(),ny=Math.max(0,Math.min(1,(lh-4)/4)),hot8=lh>=8&&!held.go,yl=BY+S*(M-8),pu=CALM?.8:.6+.4*(1-ph);tx.globalAlpha=(.3+.7*ny)*(hot8?pu:1);tx.strokeStyle=hot8?'#ff6a4a':'#ffe08a';tx.lineWidth=hot8?4:2;tx.setLineDash([S*.28,S*.2]);tx.beginPath();tx.moveTo(BX,yl);tx.lineTo(BX+S*N,yl);tx.stroke();tx.setLineDash([]);tx.globalAlpha=1}}
  // the stack is nearly too high: the top of the board warms up red, from nine rows on
  {const w=playing&&!q&&!over&&!fuse&&!coach&&!card&&M-top()>=9;warnK+=((w?1:0)-warnK)*Math.min(1,dF*(w?8:4));if(warnK>.02){const a=warnK*(CALM?.4:.28+.3*(1-ph)),hu=levelNow()===3?.7:3,/* at Hands Up only a thin edge: the best moment must not look like an alarm */g=tx.createLinearGradient(0,BY,0,BY+S*hu);g.addColorStop(0,`rgba(255,60,30,${a})`);g.addColorStop(1,'rgba(255,60,30,0)');tx.fillStyle=g;tx.fillRect(BX,BY,S*N,S*hu);tx.fillStyle=`rgba(255,96,64,${Math.min(1,a*2)})`;tx.fillRect(BX,BY-2,S*N,4)}}
  // ---- bits, rings, numbers
  tx.globalCompositeOperation='lighter';for(const p of bits){p.life-=dF*1.5;p.x+=p.vx*dF;p.y+=p.vy*dF;if(!p.trail)p.vy+=520*dF;const k=Math.max(0,p.life),z=p.trail?S*2.6:S*.75*Math.min(1,k);if(p.conf){const u=p.life*p.w+p.conf,fl=Math.cos(u),g=Math.max(0,Math.cos(u*2+.6))**10;p.vy-=520*dF;p.x+=Math.sin(p.life*2.1+p.conf*3)*26*p.z*dF;tx.globalCompositeOperation='source-over';tx.globalAlpha=Math.min(1,k*1.5)*(.55+.45*Math.abs(fl));tx.fillStyle=g>.45?'#fff':css(cols[p.c]);tx.save();tx.translate(p.x,p.y);tx.rotate(p.conf+Math.sin(u*.31)*1.3);tx.fillRect(-3.4*p.z,-2.2*p.z*Math.abs(fl)-.4,6.8*p.z,4.4*p.z*Math.abs(fl)+.8);if(g>.45){tx.globalCompositeOperation='lighter';tx.globalAlpha=(g-.45)*k;const q=15*p.z;tx.drawImage(glowOf('rgba(255,255,255,1)'),-q,-q,q*2,q*2)}tx.restore();tx.globalCompositeOperation='lighter';continue}if(!p.trail){if(p.a===undefined){p.a=Math.random()*6.28;p.w=(Math.random()-.5)*16;p.z=.12+Math.random()*.2}p.a+=p.w*dF;const z2=S*p.z*(.5+.5*Math.min(1,k*1.5)),f=Math.cos(p.a*1.7);tx.save();tx.translate(p.x,p.y);tx.rotate(p.a);tx.scale(1,.25+.75*Math.abs(f));tx.globalAlpha=Math.min(1,k*1.6);tx.fillStyle=css(f>.75?C.copy(cols[p.c]).lerp(WHITE,.8):cols[p.c]);tx.beginPath();tx.moveTo(z2,0);tx.lineTo(-z2*.6,z2*.75);tx.lineTo(-z2*.4,-z2*.8);tx.fill();tx.restore();if(p.z<.2)continue}tx.globalAlpha=Math.min(1,p.trail?k*.7:k*.35);tx.drawImage(glowOf(css(cols[p.c])),p.x-z/2,p.y-z/2,z,z)}bits=bits.filter(p=>p.life>0);
  for(const r of rings2){r.life-=dF*2.4;const k=Math.max(0,r.life);tx.globalAlpha=k*.6;tx.strokeStyle='#fff';tx.lineWidth=2;tx.beginPath();tx.ellipse(r.x,r.y,S*(1+1.6*(1-k)),S*.3*(1+(1-k)),0,0,7);tx.stroke()}rings2=rings2.filter(r=>r.life>0);tx.globalCompositeOperation='source-over';tx.globalAlpha=1;
  // a bomb that went off: the three by three around it goes dark for half a second while a red ring runs out (v48)
  if(boomAt){const u=(t-boomAt.t)/.6;if(u<0||u>1)boomAt=null;else{const z=S*3*(.7+.3*Math.min(1,u*5));tx.fillStyle=`rgba(8,2,2,${.72*(1-u)})`;tx.fillRect(boomAt.x-z/2,boomAt.y-z/2,z,z);tx.strokeStyle=`rgba(255,112,74,${1-u})`;tx.lineWidth=S*.28*(1-u)+1;tx.beginPath();tx.arc(boomAt.x,boomAt.y,S*(.5+2.6*Math.sqrt(u)),0,7);tx.stroke()}}
  // the bomb's countdown, in beats
  grid.forEach((o,k)=>{if(!o||!o.bomb)return;const left=FUSE0[lvl]-(o.fuse||0),hot=left<=8,[x,y]=cellXY(k%N,(k/N)|0),z=S*(hot?.5+.14*(1-ph):.44),two=left>9?z*.3:0,X=x+S*.3-two,Y=y-S*.27,h=S*.5,f=8*h*left/FUSE0[lvl];tx.textAlign='center';tx.textBaseline='middle';tx.lineJoin='round';tx.strokeStyle='rgba(0,0,0,.6)';tx.lineWidth=5;tx.strokeRect(x-h,y-h,2*h,2*h);tx.strokeStyle=hot?'#ffe08a':'#fff';tx.lineWidth=3;tx.setLineDash([f,99*S]);tx.strokeRect(x-h,y-h,2*h,2*h);tx.setLineDash([]);tx.strokeStyle='#000';tx.lineCap='round';tx.lineWidth=z*1.1;tx.beginPath();tx.moveTo(X-two-.01,Y);tx.lineTo(X+two,Y);tx.stroke();tx.lineCap='butt';tx.font=`900 ${Math.round(z)}px system-ui`;tx.fillStyle=hot?'#ffe08a':'#fff';tx.fillText(left,X,Y+1)});
  if(q&&!fuse&&bd&&bd.k<bd.R.length&&patch.n>=4){{const z=patch;let x=0,y=0;for(const k of z.ks){const [a,b]=cellXY(k%N,(k/N)|0);x+=a;y+=b}x/=z.ks.length;y/=z.ks.length;tx.textAlign='center';tx.textBaseline='middle';tx.lineJoin='round';tx.lineWidth=7;tx.strokeStyle='rgba(4,3,7,.85)';tx.fillStyle='#fff';tx.font=`900 ${Math.round(S*.7)}px system-ui`;const w=z.n;x=Math.max(BX+S*1.4,Math.min(BX+S*(N-1.4),x));tx.strokeText(w,x,y);tx.fillText(w,x,y)}}
  if(numPop&&!(card&&card.age<CARD-.5)){numPop.life-=dF*1.3;const k=numPop.life;if(k<=0)numPop=null;else{tx.globalAlpha=Math.min(1,k*2);tx.fillStyle='#fff';tx.textAlign='center';tx.textBaseline='middle';tx.font=`900 ${Math.round(S*(numPop.txt==='CHAIN'?.8:1)*(1+.35*Math.max(0,Math.min(1,k)-.7)*3))}px system-ui`;tx.lineJoin='round';tx.lineWidth=6;tx.strokeStyle='rgba(4,3,7,.7)';const say=(...a)=>{tx.strokeText(...a);tx.fillText(...a)};const l=numPop.n?'+'+numPop.n+(numPop.txt?' '+numPop.txt:''):numPop.txt,hw=tx.measureText(l).width/2+6;let ny=numPop.y-(1-k)*30;if(bigMsg&&bigMsg.n){const a=BY+S*(bigMsg.y-1.1),b=BY+S*(bigMsg.y+1.6*bigMsg.n-.55);if(ny>a&&ny<b)ny=Math.min(BY+S*(M-.6),b)}say(l,Math.max(BX+hw,Math.min(BX+S*N-hw,numPop.x)),ny); /* never on top of the big words */tx.globalAlpha=1}}
  if(front&&!card)drawMsg(tx,dF,kk,true);if(card)drawCard(tx,dF,cols);tx.restore();cx.restore();TR.on=false;
  // ---- top line: next blocks, score, streak
  {const g=cx.createLinearGradient(0,0,0,84);g.addColorStop(0,'rgba(4,3,8,.72)');g.addColorStop(.7,'rgba(4,3,8,.5)');g.addColorStop(1,'rgba(4,3,8,0)');cx.fillStyle=g;cx.fillRect(0,-60,VW,144)}
  {const s=15;queue.slice(0,2).forEach((n,i)=>n.k.forEach((o,j)=>o&&tile(20+i*44+(j&1)*s,16+(j>>1)*s,s,o,cols,.4,i?.55:1)));tx.fillStyle='#fff';tx.textBaseline='middle';tx.textAlign='right';tx.font='800 24px system-ui';say2(score,VW-12,20);
    {const x=Math.round(VW*.45);tx.textAlign='center';tx.font='700 15px system-ui';starPop=Math.max(0,starPop-dF*.7);for(let i=0;i<3;i++){const gone=i>=3-burnt;tx.fillStyle=gone?'#ff7a5c':i<starN?'#ffe08a':'rgba(255,255,255,.28)';if(gone&&i===3-burnt&&starPop)tx.font=`700 ${15+22*starPop*starPop}px system-ui`;say2(gone?'✕':'★',x+(i-1)*17,17);tx.font='700 15px system-ui'}const SA=starAt(SONG),nx=starN<3-burnt?SA[starN]:0,pv=starN?SA[starN-1]:0;if(nx){const f=Math.min(1,Math.max(0,(score/SONG.dur-pv)/(nx-pv)));tx.fillStyle='rgba(255,255,255,.2)';tx.fillRect(x-25,27,50,3);tx.fillStyle='#ffe08a';tx.fillRect(x-25,27,50*f,3)}
      if(ghost&&playing&&t>8){const g=ghost[Math.min(ghost.length-1,Math.floor(t/2))]||0,d=score-g;tx.font='800 12px system-ui';tx.fillStyle=d>=0?'#9dffb0':'#ffb0a0';say2((d>=0?'▲ ':'▼ ')+Math.abs(d),x,41)}tx.textAlign='right';tx.fillStyle='#fff'}if(q&&bd){const pw=power();tx.font=`900 ${Math.round(16+3*heat+2*kick)}px system-ui`;tx.fillStyle='#ffe08a';if(fuse||bigMsg)say2('DROP ×'+pw.toFixed(1),VW-12,44);
      const n=bd.R.length,w=(S*N-(n-1)*4)/n;for(let i=0;i<n;i++){const R=bd.R[i],x=BX+i*(w+4),f=i===bd.k&&R.lv<3?Math.min(1,patch.n/R.need):0,g=R.lv?R.T[R.lv-1]/R.need:0;tx.fillStyle=R.res<0?'rgba(255,255,255,.1)':'rgba(255,255,255,.28)';tx.fillRect(x,BY-15,w,7);tx.fillStyle='#fff';tx.fillRect(x,BY-15,w*f,7);tx.fillStyle='#ffe08a';tx.fillRect(x,BY-15,w*g,7);tx.fillStyle='rgba(4,3,8,.8)';for(const k of[0,1])tx.fillRect(x+w*R.T[k]/R.need-1,BY-15,2,7)}}
    else if(playing&&t>T0){const m0=mult(),l=levelNow(),nx=levelOf(streak)===3&&l<3?null:PARTY[l+1],f=nx?(streak-PARTY[l][1])/(nx[1]-PARTY[l][1]):l<3?(topOpen?capN/6:Math.max(0,(m0-4)/3)):1,m=mult();tx.font='800 13px system-ui';tx.fillStyle=l===3||m>4?'#ffe08a':'#fff';if(m>4)tx.font=`900 ${15+Math.round(m-4)}px system-ui`;multPop=Math.max(0,multPop-dF*1.4);if(multPop>0&&!CALM){tx.font=`900 ${Math.round((m>4?15+m-4:13)*(1+.45*multPop*multPop))}px system-ui`;tx.fillStyle='#fff'}say2(PARTY[l][0]+(m>1?' · ×'+m:''),VW-12,40);for(let i=0;i<4;i++){const x=VW-12-(4-i)*21+3;tx.fillStyle='rgba(255,255,255,.22)';tx.fillRect(x,50,18,3);const g=i<l||l===3?1:i===l?f:0;tx.fillStyle='#ffe08a';tx.fillRect(x,50,18*g,3)}if(streak>=5&&nu>3){tx.font='700 11px system-ui';tx.fillStyle='#fff';tx.textAlign='left';say2(climb<4?rung(climb)+' SQUARES FOR ×'+(5+climb):'TOP MULTIPLIER',12,47);tx.textAlign='right'}}}
  drawTiles(t,q?hb*.8:kk,ten,playing&&!q&&t>T0?(BX+sx*S-TR.mx)*TR.sx+TR.mx:-1e4,cols,hbP,amp);
};
//__INTRO__
// draw everything once, unseen, before play: the first time a phone meets an effect it stops to prepare it, and that must not happen on a drop
{const was=[];scene.traverse(o=>{was.push([o,o.visible,o.frustumCulled,o.count]);if(o.isMesh||o.isPoints||o.isLine||o.isSprite){o.frustumCulled=false;if(o.isInstancedMesh&&!o.count)o.count=1}});
  ROOMS.forEach((R,i)=>{for(const [o] of was)if(!ROOMS.some(x=>x.root===o))o.visible=true;ROOMS.forEach((x,j)=>x.root.visible=i===j);scene.environment=PROBESB[i]||PROBES[i];comp.render();scene.environment=PROBES[i];comp.render()});
  for(const [o,v,f,n] of was){o.visible=v;o.frustumCulled=f;if(o.isInstancedMesh)o.count=n}scene.environment=PROBES[0];comp.cut();
  for(const r of[1,2,3,4,5,0]){FACE.was=FACE.r=r;for(const c of[0,1,2])tile(50,50,20,{c},[WHITE,WHITE,WHITE],0,1,0,c<2?1:0);if(r)drawTiles(0,0,0,-1e4,[WHITE,WHITE,WHITE],0,0)}FACE.r=-1;for(const ty of[0,1,2,4,5,6,7])lz(ty,40,40,60,60,ty===1?S*2:9);drawTiles(0,0,0,-1e4,[WHITE,WHITE,WHITE],0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
// how it runs on this phone, in the settings panel
const speed=document.createElement('p');$('panel').appendChild(speed);setInterval(()=>{if($('panel').style.display!=='none')speed.textContent=(PACE.n?`Speed: ${Math.round(1000/PACE.avg)} pictures a second · ${PACE.slow} hiccups in the last minute · detail level ${5-slowStep} of 5`:'Speed: play for a moment to measure it')+(opLog?' · opening: '+opLog:'')+(chLog?' · last song change: '+chLog:'')},1000);
// how to play: new players are shown in the song itself, everyone else gets one tip
const TIPS=['Bigger patches of one colour pay more. The more the light clears in one pass, the better.','In a breakdown the light stops. Grow one big patch of a colour to make the drop stronger, then swipe the glowing block down to blow up the whole board on the drop.','Clear something on every pass of the light and your multiplier grows. Past ×4 it takes bigger clears.','A stack that reaches the top costs you a star, at most one in each third of a song.','Dashed blocks will fall together into a new square. A gold glow comes back for it and pays three times.','Good play fills the line under the board. When it is full, you can hold the light and build one huge clear.','Close in three or more blocks of one colour with the other, with no gaps, and both go at once. The walls and the floor count.','A ✦ takes every block of its colour that it touches.','Every song brings different surprises each time you play it.'];
// the way in: Play starts the song that was picked, or any song that opens in this room
const learnBtn=()=>{const b=document.createElement('button');b.textContent='How to play';b.title='Starts a new game with the lesson';b.style.cssText='background:#1c140e;color:#eadfce;border:1px solid #3a2c20;font-size:15px;padding:10px 18px;margin:0 8px 0 0';b.onclick=()=>{if(!OPEN&&score>0&&!b.ask){b.ask=true;b.textContent='Ends this game. Tap again to start';setTimeout(()=>{b.ask=false;b.textContent='How to play'},6000);return}const z=new URLSearchParams(location.search);z.set('s',SONG.id);z.set('learn','1');SKIP();location.search=z.toString()};return b};
{const d=document.createElement('div');d.id='labstart';d.style.setProperty('--k',INTRO.COLS[1]);d.innerHTML=(RIVAL.n?`<p class="rival"><b>Your friend scored ${plain(RIVAL.n)}. Beat it!</b>${RIVAL.lv?'<br>On Hard.':''}${RIVAL.seed?'<br>You get the same blocks.':''}</p>`:'')+'<div class="in">'+(RIVAL.n||coach||nu<1?'':'<div class="lv"></div>')+'<button class="go">PLAY</button><button class="pick"></button><div class="row"></div></div>';$('game').append(d);$('game').classList.add('opening');
  // the level: two buttons over PLAY. Nothing has been played yet, so the first song starts anew with the blocks of that level
  {const e=d.querySelector('.lv');if(e){const f=()=>{e.innerHTML=LVN.map((n,i)=>`<button data-l="${i}" aria-pressed="${lvl===i}">${n}</button>`).join('')+`<p>${lvl?'Faster. Rows push up from below. More points.':'Relaxed. Easy blocks after every drop.'}</p>`};f();e.onclick=x=>{const b=x.target.closest('button');if(!b)return;store2.set('htb-level',+b.dataset.l);lvlBtn.sync();LAB.reset();f()}}}
  const row=d.querySelector('.row'),pk=d.querySelector('.pick'),go=()=>{if(PRE.on||priming)return;d.remove();openGo()};pk.textContent=INTRO.asked?'♫ '+SONG.title:'Choose a song';pk.onclick=()=>{showPicker();$('pickclose').style.display='block'};
  d.querySelector('.go').onclick=()=>{const quiet=!playing||stalled&&now()-PRE.at>1500;PRE.on=false;opened('Play');go();if(stalled)starting=true;if(quiet)w.play()};w.bind(SC.Widget.Events.PLAY,go);
  if(!coach){const b=learnBtn();b.style.cssText='';row.append(b)}if(!lat){const b=document.createElement('button');b.id='hpbtn';b.textContent='Wireless headphones?';b.onclick=()=>{d.querySelector('.go').click();$('panel').classList.add('on');$('delay').open=true};row.append(b)}const c=calmBtn();c.style.cssText='';row.append(c)}
{const z=learnBtn();z.classList.add('extra');$('putaway').classList.add('extra');$('putaway').before(z);if(coach){$('close').addEventListener('click',()=>$('panel').classList.remove('first'))}}
$('pickclose').nextElementSibling.nextElementSibling.textContent='Choose a song';
// the settings in plain rows: what you switch, what you do, and folded away what few people need
{const P=$('panel'),sp=$('close').parentElement,box=(...x)=>{const d=document.createElement('div');d.className='gr';d.append(...x);return d},fold=(id,l,...x)=>{const d=document.createElement('details');d.id=id;const m=document.createElement('summary');m.textContent=l;d.append(m,...x);return d};
  const kids=[...P.children],close=$('close'),tog=[...sp.querySelectorAll('button:not(#close)')],learn=kids.find(x=>x.textContent==='How to play'&&x.tagName==='BUTTON'),old=kids.filter(x=>!['putaway','played','sharebest'].includes(x.id)&&x!==learn&&x!==speed&&x!==sp);
  const head=document.createElement('div');head.className='hd';const h=document.createElement('b');h.textContent='Settings';head.append(h,close);old[0].remove();
  const tips=document.createElement('ul');tips.innerHTML=TIPS.map(x=>`<li>${x}</li>`).join('');speed.className='';
  P.replaceChildren(head,box(lvlBtn,wildBtn,tog[1],tog[0],tog[2]),fold('delay','Sound late on wireless headphones?',...old.slice(1)),box($('sharebest'),learn,$('putaway')),$('played'),fold('tips','Tips',tips),fold('tech','Technical details',speed));
  $('set').addEventListener('click',()=>{for(const d of P.querySelectorAll('details'))d.open=false;P.scrollTop=0;lvlBtn.sync()});for(const d of P.querySelectorAll('#tips,#tech'))d.classList.add('extra')}
// words under the signs in the strip: they come with Pause
for(const [k,i,l] of[['restart','⟲','Restart'],['skip','⏭','Next'],['pickbtn','♫','Songs'],['set','⚙︎','Settings']])$(k).innerHTML=`${i}<small>${l}</small>`;
window.__lab={get psy(){return{PSY,psyAt,tileK,archK,dashK,WILD}},get rowN(){return rowN},get rel(){return rel},pts:n=>{score+=n},set meter(v){hold=v},get coach(){return coach},get open(){return OPEN},intro:introOn,sign,COL,get END(){return END},newBlock,clash,turn,move,cellsOf,land:n=>{landed+=n},get ahead(){return ahead},get chain(){return {chains,chainPts,bestChain,glowB}},get pace(){return myPace},set pace(v){myPace=v},rung,get msgN(){return msgN},startGlow,flush,settle,get snd(){return {FXM,ac}},get roll(){return roll},get gasOf(){return gasOf},get dipBad(){return dipBad},dipping,ROLL,full,get dj(){return dj},get djLog(){return djLog},get burnt(){return burnt},get nu(){return nu},get lvl(){return lvl},rate,get twists(){return twists},get numPop(){return numPop},get bigMsg(){return bigMsg},get starsNow(){return starsNow()},get fogOn(){return fogOn},get rings(){return rings},get ringB(){return ringB},findRing,play,freshRow,WAV,get kit(){return kit},get fizz(){return fizz},get wave(){return wave},djGo,get cs(){return [csA,csN,csK,cap,topN]},set topN(v){topN=v},goodSweep,get goals(){return [goalsOf(SONG),goalGot(SONG),goalAll()]},set look(v){look=v},goalCheck,letGo,get encOn(){return encOn},get enc(){return enc},rule,set hot(v){topOpen=v},get hot(){return topOpen},overflow,get comps(){return comps},get dropPts(){return dropPts},get liftPts(){return liftPts},tense,easy,free,rate,get sweepN(){return sweepN},set sweepN(v){sweepN=v},get seed(){return seed},get patch(){return patch},get lifts(){return lifts},get store2(){return store},get rooms(){return roomTurns()},get climb(){return climb},set climb(v){climb=v;if(v>2)topOpen=true},get mult(){return mult()},get hold(){return hold},set hold(v){hold=v},get held(){return held},holdLight,canHold,endSweep,get darks(){return darks},set darks(v){darks=v},get dark(){return darkA},get hue(){return hueA},plan:songBegin,get coach(){return coach},get rival(){return RIVAL},get off(){return off},get bd(){return bd},get fuse(){return fuse},get hits2(){return [dropHits,dropAll]},get grow(){return growG},set streak(v){streak=v},get level(){return levelOf(streak)},get party(){return partyK},get tw(){return tw},set tw(v){twists=v},get twists(){return twists},get stars(){return starN},get results(){return results},get line(){return line},get ghost(){return ghost},get calmOn(){return CALM},get jets(){return jets2},get grid(){return grid},set grid(v){grid=v},get cur(){return cur2},get queue(){return queue},get sq(){return sq},get mark(){return mark},get store(){return store},get streak(){return streak},get score(){return score},set score(v){score=v},get drops(){return drops},get landed(){return landed},get cleared(){return cleared},get stats(){return{bestSweep,bestDrop,bestStreak,best}},get geo(){return{S,BX,BY,N,M,VW,VH}},scan,settle,calm,move,turn,hard,at,clash};
