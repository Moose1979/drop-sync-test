
// ================= the light puzzle =================
// 8 columns = 8 beats. A light sweeps across them in time. Fill a row or a column and it becomes a beam; all beams fire on the drop.
const N=8,SHAPES=[[[0,0],[1,0]],[[0,0],[1,0],[2,0]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[2,0],[0,1]],[[0,0],[1,0],[2,0],[2,1]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[1,1],[2,1]],[[1,0],[2,0],[0,1],[1,1]],[[0,0]]],WEIGHT=[3,4,4,3,3,3,3,4,2,2,1];
let grid,tray,beams,drops,pid,dealt,due,drag=null,lastCol=-1,pulse=0,fire=0,fireN=0,fireK=1,fireCol=[],sparksL=[],best=0,placed=0,lifted=0,rot=0;
const cell=(c,r)=>grid[r*N+c];const inGrid=(c,r)=>c>=0&&r>=0&&c<N&&r<N;
const fits=(sh,c,r)=>sh.every(([x,y])=>inGrid(c+x,r+y)&&!cell(c+x,r+y));
const anywhere=sh=>{for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(fits(sh,c,r))return true;return false};
const turned=sh=>{const m=Math.max(...sh.map(p=>p[1]));return sh.map(([x,y])=>[m-y,x])};
const anyTurn=sh=>{let s=sh;for(let i=0;i<4;i++){if(anywhere(s))return true;s=turned(s)}return false};
function newShape(){let n=Math.random()*WEIGHT.reduce((a,b)=>a+b),i=0;while((n-=WEIGHT[i])>0)i++;let s=SHAPES[i];for(let k=Math.floor(Math.random()*4);k--;)s=turned(s);return{sh:s,col:Math.floor(Math.random()*3),pop:0}}
function deal(){let any=false;for(let i=0;i<3;i++)if(!tray[i]&&!(drag&&drag.slot===i)){let s=newShape();for(let k=0;k<12&&!anyTurn(s.sh);k++)s=newShape();tray[i]=s;any=true}
  return any}
LAB.reset=()=>{grid=Array(N*N).fill(null);tray=[null,null,null];beams=[];drops=[];pid=1;dealt=-1;due=[];drag=null;fire=0;placed=0;lifted=0;Call.reset();deal();try{best=+(localStorage.getItem('lab-puzzle-best')||0)}catch(e){}};
LAB.reset();
// a full board never ends the game: the two fullest rows and columns simply go out
function makeRoom(){const cnt=(f)=>[...Array(N).keys()].map(i=>[i,[...Array(N).keys()].filter(j=>f(i,j)).length]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);
  for(const r of cnt((r,c)=>cell(c,r)))for(let c=0;c<N;c++)grid[r*N+c]=null;for(const c of cnt((c,r)=>cell(c,r)))for(let r=0;r<N;r++)grid[r*N+c]=null;show('THE BOARD BREATHES OUT','#d8c4aa',1100)}
function checkLines(){for(let i=0;i<N;i++)for(const row of[true,false]){const ids=[...Array(N).keys()].map(j=>row?i*N+j:j*N+i);if(due.some(d=>d.row===row&&d.i===i)||!ids.every(k=>grid[k]))continue;due.push({row,i,ids})}}
// full lines turn into beams on the beat
function cash(){if(!due.length)return;const all=new Set();for(const d of due){const cs=d.ids.map(k=>grid[k]).filter(Boolean),gold=cs.filter(c=>c.gold).length>=4;beams.push({x:d.row?0:(d.i-3.5)/3.5,y:d.row?1-d.i/7:.5,col:cs[0]?cs[0].col:0,gold,born:0});d.ids.forEach(k=>all.add(k));const [x,y]=cellXY(d.row?3.5:d.i,d.row?d.i:3.5);sparksL.push({x,y,row:d.row,life:1})}
  all.forEach(k=>grid[k]=null);due=[];laserBoost=Math.max(laserBoost,.35);flash=Math.max(flash,.05)}
const power=()=>beams.reduce((a,b)=>a+(b.gold?2:1),0);
const COLS=()=>[cur.hi.clone(),cur.b.clone(),ACCENT[worldAt(gt())].clone()];
LAB.drop=s=>{cash();const r=Call.take(s);fireNow(r,s)};
function fireNow(r,s){const n=power(),k=r?[1,1.25,1.5,2][r.q]:1,size=Math.round(n*k);fire=1;fireN=Math.max(beams.length,3);fireK=.7+.3*k;fireCol=beams.slice(-16);
  const d={size,n,r};drops.push(d);fireNow.last=d;fireNow.t=s.drop;beams=[];if(size>best){best=size;try{localStorage.setItem('lab-puzzle-best',best)}catch(e){}}
  show(n?`${n} BEAM${n>1?'S':''}${r?' ×'+k+' · '+Call.words(r):''}`:'THE DROP','#ffffff',2600)}
// let go after the drop landed: add the call to the drop that just fired
LAB.called=r=>{const d=fireNow.last;if(!d||d.r||sinceDropF(gt())>1.7)return;d.r=r;const k=[1,1.25,1.5,2][r.q];d.size=Math.round(d.n*k);fire=1;fireK=.7+.3*k;flash=Math.max(flash,.12);laserBoost=1;if(d.size>best){best=d.size;try{localStorage.setItem('lab-puzzle-best',best)}catch(e){}}show(`${d.n} BEAMS ×${k} · ${Call.words(r)}`,'#ffffff',2200)};
// ---- layout, in screen pixels
let S=0,BX=0,BY=0,TY=0,TH=0,PY=0,PH=0;
function layout(){const top=54,pad=PH=Math.max(50,VH*.1);TH=Math.max(84,VH*.17);S=Math.min((VW-20)/N,(VH-top-TH-pad-34)/N);BX=(VW-S*N)/2;const free=VH-top-S*N-TH-pad-30;BY=top+Math.max(0,free*.25);TY=BY+S*N+8+Math.max(0,free*.3);PY=VH-pad-28}
const cellXY=(c,r)=>[BX+(c+.5)*S,BY+(r+.5)*S];
const slotX=i=>VW*(i+.5)/3;
const size=sh=>[Math.max(...sh.map(p=>p[0]))+1,Math.max(...sh.map(p=>p[1]))+1];
const target=()=>{const [w2,h2]=size(drag.sh);return[Math.round((drag.x-BX)/S-w2/2),Math.round((drag.y-BY)/S-h2/2)]};
const LIFT=e=>e.pointerType==='mouse'?0:S*1.6;
cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(x){}const t=gt(),x=e.clientX,y=e.clientY;if(over)return;
  if(playing&&Call.open(t)&&!Call.on&&y>PY-6&&y<VH){Call.press(e.pointerId,t);return}
  if(drag)return;
  if(y>TY-6&&y<TY+TH+10){const i=Math.min(2,Math.floor(x/VW*3)),p=tray[i];if(p)drag={id:e.pointerId,slot:i,p,sh:p.sh,x,y:y-S*.4,x0:x,y0:y,t0:now(),moved:false,lift:LIFT(e)};return}
  // in a quiet part you can pick up lamps you already placed
  if(quietPart(t)){const c=Math.floor((x-BX)/S),r=Math.floor((y-BY)/S);if(!inGrid(c,r)||!cell(c,r))return;const id=cell(c,r).id,seen=[],st=[[c,r]];while(st.length){const [a,b]=st.pop();if(!inGrid(a,b)||!cell(a,b)||cell(a,b).id!==id||seen.some(q=>q[0]===a&&q[1]===b))continue;seen.push([a,b]);st.push([a+1,b],[a-1,b],[a,b+1],[a,b-1])}
    if(seen.some(([a,b])=>due.some(d=>d.ids.includes(b*N+a))))return;const mx=Math.min(...seen.map(q=>q[0])),my=Math.min(...seen.map(q=>q[1])),cells=seen.map(([a,b])=>cell(a,b));seen.forEach(([a,b])=>grid[b*N+a]=null);
    drag={id:e.pointerId,slot:-1,p:{col:cells[0].col},sh:seen.map(([a,b])=>[a-mx,b-my]),back:[mx,my],cells,x,y:y-LIFT(e)*.6,x0:x,y0:y,t0:now(),moved:true,lift:LIFT(e)*.6}}});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)>9)drag.moved=true;if(drag.moved){drag.x=e.clientX;drag.y=e.clientY-drag.lift}});
function drop(e,cancel){if(Call.on&&e.pointerId===Call.id){Call.release(gt());return}if(!drag||e.pointerId!==drag.id)return;const d=drag;
  if(!cancel&&!d.moved){d.p.sh=turned(d.p.sh);d.p.pop=1;drag=null;return} // a tap turns the shape
  const [c,r]=target();drag=null;const ok=!cancel&&fits(d.sh,c,r);const b=beatAt(gt()),off=Math.abs(b-Math.round(b))*SPB,gold=ok&&playing&&d.slot>=0&&off<.07;
  if(ok){const id=pid++;d.sh.forEach(([x,y],i)=>grid[(r+y)*N+c+x]=d.cells?{...d.cells[i],id,hot:1}:{id,col:d.p.col,gold,hot:1});if(d.slot>=0){tray[d.slot]=null;placed++}else lifted++;if(gold){const [x,y]=[BX+(c+size(d.sh)[0]/2)*S,BY+(r+size(d.sh)[1]/2)*S];sparksL.push({x,y,ring:true,life:1})}checkLines();if(!playing){cash()}}
  else if(d.back)d.sh.forEach(([x,y],i)=>grid[(d.back[1]+y)*N+d.back[0]+x]=d.cells[i])}
cv.addEventListener('pointerup',e=>drop(e));cv.addEventListener('pointercancel',e=>drop(e,true));
// ---- the room answers the board: the column being swept drives its lamps
LAB.k=(l,kick)=>Math.min(1.3,kick*(.45+.5*fire)+pulse*.8);
LAB.cue=t=>{if(!playing)return '';if(quietPart(t))return '';if(placed<2)return 'DRAG A SHAPE UP · TAP IT TO TURN IT';if(placed<5&&!beams.length&&!drops.length)return 'FILL A ROW OR A COLUMN TO MAKE A BEAM';return ''};
LAB.end=()=>{const l=drops.map((d,i)=>`Drop ${i+1}: <b>${d.size}</b>${d.r?' · '+Call.words(d.r).toLowerCase():''}`).join('<br>');endCard('SET OVER',`${SONG.title}<br>${l||'No drops this time'}<br>Biggest drop ever: ${best}${callLine()}`)};
function lamp(x,y,s,c,k,o={}){const q=s*.4;if(k>.12){cx.globalCompositeOperation='lighter';cx.globalAlpha=Math.min(1,k*.75);cx.drawImage(glowOf(css(c)),x-s*1.05,y-s*1.05,s*2.1,s*2.1);cx.globalCompositeOperation='source-over'}
  cx.globalAlpha=Math.min(1,.34+k*.7)*(o.a??1);cx.fillStyle=css(c);pill(x-q,y-q,q*2,q*2,s*.2);cx.fill();
  if(k>.3){cx.globalAlpha=Math.min(1,(k-.3)*1.1)*(o.a??1);cx.fillStyle='#fff';pill(x-q*.62,y-q*.62,q*1.24,q*1.24,s*.14);cx.fill()}
  if(o.gold){cx.globalAlpha=.95*(o.a??1);cx.strokeStyle='#ffe9a8';cx.lineWidth=2;pill(x-q,y-q,q*2,q*2,s*.2);cx.stroke()}cx.globalAlpha=1}
LAB.tick=(t,dF,wi,quiet,kick)=>{layout();Call.tick(t,dF);const bt=beatAt(t),b=Math.floor(bt),col=((b%N)+N)%N,ph=bt-b,q=quietPart(t),cols=COLS();
  if(b!==lastCol){lastCol=b;if(playing){cash();const n=[...Array(N).keys()].filter(r=>cell(col,r)).length;pulse=n?.35+.65*Math.min(1,n/5):0;const g=Math.floor(b/16);if(g!==dealt){dealt=g;deal()}
      if(tray.every(p=>!p||!anyTurn(p.sh))&&tray.some(Boolean)&&!drag&&b%4===0&&!due.length)makeRoom()}}
  pulse*=Math.pow(.02,dF);fire=Math.max(0,fire-dF/(8*BAR));rot+=dF*.05;
  LAB.energy=Math.min(1.25,(q?.5:.55)+.045*power()+.55*fire+.15*LAB.hold);LAB.bob=.4+.03*power()+.4*fire;
  // ---- in the room: what you built
  lightsStart(wi);const N2=fire>0?fireN:beams.length,src=fire>0?fireCol:beams;
  for(let i=0;i<Math.min(16,N2);i++){const m=src[i]||{col:i%3},a=((i*.618)%1-.5)*2.5+Math.sin(t*.25+i)*.1,k=fire>0?(.25+.75*kick)*Math.min(1,fire*3)*fireK:(q?.05+.25*LAB.hold:.09+.25*kick);beam(Math.sin(a)*4,2,-62,Math.sin(a),Math.cos(a)*.9,.55,90,fire>0?4.2:2,m.gold?C.set(0xffd27a):cols[m.col],k*(fire>0?3.4:1.6))}
  for(let r=0;r<N;r++){const c0=cell(col,r);if(!c0||!playing)continue;const k=Math.exp(-ph*3.2)*(q?.35:1),x=(col-3.5)*3.6;glowAt(x,3+(N-r)*1.2,-44,9,cols[c0.col],k*.5)}
  lightsEnd();
  // ---- the board
  cx.clearRect(0,0,VW,innerHeight);const bump=1+kick*.006;cx.save();cx.translate(VW/2,BY+S*4);cx.scale(bump,bump);cx.translate(-VW/2,-BY-S*4);
  cx.fillStyle='rgba(4,3,6,.46)';pill(BX-6,BY-6,S*N+12,S*N+12,14);cx.fill();
  if(playing&&t>T0){const x=BX+col*S,g=cx.createLinearGradient(0,BY,0,BY+S*N);g.addColorStop(0,css(cur.b,0));g.addColorStop(.5,css(cur.b,(.3*Math.exp(-ph*2.4)+.05)*(q?.6:1)));g.addColorStop(1,css(cur.b,0));cx.fillStyle=g;cx.fillRect(x,BY,S,S*N)}
  let ghost=null;if(drag&&drag.moved){const [c,r]=target();if(fits(drag.sh,c,r))ghost={c,r}}
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const [x,y]=cellXY(c,r),o=cell(c,r);if(!o){cx.strokeStyle='rgba(255,255,255,.15)';cx.lineWidth=1;pill(x-S*.4,y-S*.4,S*.8,S*.8,S*.2);cx.stroke();continue}
    o.hot=Math.max(0,(o.hot||0)-dF*3);const age=((bt-c)%N+N)%N,sw=playing?Math.exp(-age*1.7):0,line=due.some(d=>d.ids.includes(r*N+c));lamp(x,y,S,cols[o.col],line?1.1:Math.max(o.hot,(q?.05:.22)+sw*(q?.45:.85)+(q?0:kick*.06)),{gold:o.gold})}
  if(ghost)for(const [x0,y0] of drag.sh){const [x,y]=cellXY(ghost.c+x0,ghost.r+y0);cx.globalAlpha=.5;cx.fillStyle=css(cols[drag.p.col]);pill(x-S*.4,y-S*.4,S*.8,S*.8,S*.2);cx.fill();cx.globalAlpha=1}
  cx.restore();
  // on the drop a wall of light climbs the board
  if(fire>0){const f=sinceDropF(t)/SPB;for(let r=0;r<N;r++)for(let c=0;c<N;c++){const d=(N-1-r)*.12+Math.abs(c-3.5)*.06,k=Math.exp(-Math.max(0,f-d)*1.5)*(f>d?1:0)*fireK;if(k>.05&&!cell(c,r)){const [x,y]=cellXY(c,r);lamp(x,y,S,cols[(r+c)%3],k*.8,{a:Math.min(1,k*1.4)})}}}
  // ---- the tray
  cx.fillStyle='rgba(4,3,6,.42)';pill(BX-6,TY-2,S*N+12,TH+4,14);cx.fill();
  const tray1=(p,x,y,s,a)=>{const [w2,h2]=size(p.sh);p.sh.forEach(([a0,b0],i)=>lamp(x+(a0-(w2-1)/2)*s,y+(b0-(h2-1)/2)*s,s,cols[p.col],.3+.12*kick,{a,gold:p.cells&&p.cells[i].gold}))};
  for(let i=0;i<3;i++){const p=tray[i],x=slotX(i),y=TY+TH/2;if(!p){const wait=1-((bt%16)+16)%16/16;cx.strokeStyle='rgba(255,255,255,.22)';cx.lineWidth=2;cx.beginPath();cx.arc(x,y,9,-Math.PI/2,-Math.PI/2+(1-wait)*Math.PI*2);cx.stroke();continue}
    if(drag&&drag.slot===i&&drag.moved)continue;p.pop=Math.max(0,p.pop-dF*6);tray1(p,x,y,Math.min(S*.66,TH/4.9)*(1+.12*p.pop),anyTurn(p.sh)?1:.45)}
  if(drag&&drag.moved)tray1({sh:drag.sh,col:drag.p.col,cells:drag.cells},drag.x,drag.y,S,1);
  // ---- light effects on the board
  for(const s of sparksL){s.life-=dF*2.2;const k=Math.max(0,s.life);cx.globalCompositeOperation='lighter';cx.globalAlpha=k;if(s.ring){cx.strokeStyle='#ffe9a8';cx.lineWidth=3;cx.beginPath();cx.arc(s.x,s.y,S*(1+2*(1-k)),0,7);cx.stroke()}else{const g=glowOf(css(cur.b)),L=S*N*1.5,h=S*(.8+2*(1-k));s.row?cx.drawImage(g,VW/2-L/2,s.y-h/2,L,h):cx.drawImage(g,s.x-h/2,BY+S*4-L/2,h,L)}cx.globalCompositeOperation='source-over';cx.globalAlpha=1}sparksL=sparksL.filter(s=>s.life>0);
  // ---- beams collected so far
  const n=beams.length;if(n&&$('msg').style.opacity!=='1'){const w2=Math.min(12,(VW-60)/n);for(let i=0;i<n;i++){const x=VW/2+(i-(n-1)/2)*w2;cx.globalAlpha=.55+.45*kick;cx.fillStyle=beams[i].gold?'#ffd27a':css(cols[beams[i].col]);pill(x-2,18,4,26,2);cx.fill()}cx.globalAlpha=1}
  // ---- call the drop
  if(playing&&(q||Call.on)){const a=Call.on?1:.75,cy=PY+PH/2;cx.globalAlpha=a;cx.fillStyle=Call.on?css(cur.b,.2+.35*LAB.hold):'rgba(10,8,14,.55)';pill(14,PY,VW-28,PH,PH/2);cx.fill();cx.strokeStyle=css(cur.b,.8);cx.lineWidth=1.5+3*LAB.hold;pill(14,PY,VW-28,PH,PH/2);cx.stroke();cx.fillStyle='#fff';cx.font='700 15px system-ui';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(Call.on?'Let go when it drops':'Hold when you feel the drop coming',VW/2,cy);cx.globalAlpha=1}
};
startCard('Light puzzle',['Drag light shapes onto the board, whenever you like. Tap one to turn it.','A full row or column becomes a beam. All your beams fire on the drop.','Let go of a shape right on the kick and it turns gold. Gold lines count double.','You can’t lose. Take your time.']);
window.__lab={get grid(){return grid},get tray(){return tray},get beams(){return beams},get drops(){return drops},get due(){return due},get geo(){return{S,BX,BY,TY,TH,PY,PH,VW,VH}},Call,fits,set best(v){best=v}};
