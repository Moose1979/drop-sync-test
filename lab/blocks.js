
// ================= falling blocks =================
// Two-colour 2x2 blocks fall. Squares of one colour light up, and the sweep (8 columns = 8 beats) clears them as it passes.
// In a breakdown the sweep stops and the stack sinks into a store; the drop sets everything off at once.
const N=8,M=12,CLEAR=[1,1.5,2,2.5,3,4];
let grid,cur2,queue,mark,sq,lastE8,lastB,fallAcc,streak,score,best=0,bestSweep,bestDrop,bestStreak,landed,cleared,swept,sweepN,store,sinkY,drops,bits=[],rings2=[],pulse=[0,0,0],fire=0,fireN=0,fireK=1,shake=0,wasQuiet=false,sinceSpark,numPop=null,slam=0,boom=0,beatHit=0,fallN,beamsL=[];
const at=(c,r)=>r>=0&&r<M&&c>=0&&c<N?grid[r*N+c]:null;
const calm=t=>{const s=quietPart(t);return s&&s.kind!=='intro'?s:null};
const rnd=()=>Math.random()<.5?0:1;
function newBlock(){let k;do k=[rnd(),rnd(),rnd(),rnd()];while(Math.random()<.35&&k[0]!==k[1]&&k[0]===k[3]&&k[1]===k[2]); // fewer chequers
  const b={k:k.map(c=>({c,hot:0})),c:3,r:-2,y:-2,x:3,wait:0};if(++sinceSpark>=11&&Math.random()<.4){sinceSpark=0;b.k[Math.floor(Math.random()*4)].spark=true}return b}
// cells of a block: 0 top left, 1 top right, 2 bottom left, 3 bottom right
const clash=(c,r)=>{for(let i=0;i<4;i++){const x=c+(i&1),y=r+(i>>1);if(x<0||x>=N||y>=M||at(x,y))return true}return false};
function next(){cur2=queue.shift();queue.push(newBlock());fallAcc=0}
LAB.reset=()=>{grid=Array(N*M).fill(null);sinceSpark=0;queue=[newBlock(),newBlock(),newBlock()];mark=new Set();sq=[];lastE8=null;lastB=null;streak=0;score=0;bestSweep=bestDrop=bestStreak=landed=cleared=swept=0;sweepN=0;store=0;sinkY=0;drops=[];fire=0;fallN=0;beamsL=[];wasQuiet=false;next();
  try{best=+(localStorage.getItem('lab-blocks-best-'+SONG.id)||0)}catch(e){}};
LAB.reset();
const keep=()=>{if(score>best){best=score;try{localStorage.setItem('lab-blocks-best-'+SONG.id,best)}catch(e){}}};
// every single-colour 2x2 is marked; a spark inside one also marks all its colour that touches it
function scan(){sq=[];const m=new Set();for(let r=0;r<M-1;r++)for(let c=0;c<N-1;c++){const a=at(c,r);if(!a)continue;const b=at(c+1,r),d=at(c,r+1),e=at(c+1,r+1);if(b&&d&&e&&a.c===b.c&&a.c===d.c&&a.c===e.c){sq.push([c,r]);for(const k of[r*N+c,r*N+c+1,(r+1)*N+c,(r+1)*N+c+1])m.add(k)}}
  for(const k of[...m])if(grid[k].spark){const st=[k],col=grid[k].c,seen=new Set();while(st.length){const q=st.pop();if(seen.has(q))continue;seen.add(q);m.add(q);const c=q%N,r=(q/N)|0;for(const [x,y] of[[c+1,r],[c-1,r],[c,r+1],[c,r-1]]){const n=at(x,y);if(n&&n.c===col)st.push(y*N+x)}}}
  for(const k of m)if(!mark.has(k))grid[k].hot=1;mark=m}
function settle(){for(let c=0;c<N;c++){let w=M-1;for(let r=M-1;r>=0;r--){const o=grid[r*N+c];if(!o)continue;if(w!==r){grid[w*N+c]=o;grid[r*N+c]=null;o.dy=(o.dy||0)+(w-r)}w--}}scan()}
const top=()=>{for(let r=0;r<M;r++)for(let c=0;c<N;c++)if(at(c,r))return r;return M};
function burst2(k,n=5){const [x,y]=cellXY(k%N,(k/N)|0),c=grid[k].c;for(let i=0;i<n;i++){const a=Math.random()*6.28,v=60+Math.random()*220;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,c,life:1})}}
function wipe(keys){const a=[...keys];a.forEach(k=>{if(grid[k]){burst2(k,a.length>30?3:8);grid[k]=null}});if(bits.length>260)bits.splice(0,bits.length-260)}
// the sweep has passed the end of a lit group: it goes
function flush(){const ks=[];grid.forEach((o,k)=>{if(o&&o.lit)ks.push(k)});if(!ks.length)return;const n=grid.lit||1;grid.lit=0;sweepN+=n;cleared+=n;const col=grid[ks[0]].c,x=ks.reduce((a,k)=>a+k%N,0)/ks.length;const [px,py]=cellXY(x,ks.reduce((a,k)=>a+((k/N)|0),0)/ks.length);
  wipe(ks);const m=CLEAR[Math.min(CLEAR.length-1,streak)];score+=Math.round(10*n*(1+n/4)*m);numPop={x:px,y:py,n:sweepN,life:1};pulse[1]=1;laserBoost=Math.max(laserBoost,Math.min(1,.2+n*.09));flash=Math.max(flash,Math.min(.09,.012*n));beamsL.push({x:(x-3.5)/3.5,c:col,k:Math.min(1.6,.5+n*.13),life:1});settle();keep()}
function endSweep(){flush();if(sweepN){streak++;bestStreak=Math.max(bestStreak,streak);bestSweep=Math.max(bestSweep,sweepN);if(sweepN>=6)show(sweepN+' SQUARES','#ffffff',900)}else if(streak){streak=Math.max(0,streak-1)}sweepN=0}
// a full board costs the streak and half the stack, never the music
function overflow(){for(let r=0;r<M/2;r++)for(let c=0;c<N;c++)grid[(M-1-r)*N+c]=null;streak=0;shake=1;show('TOO HIGH · STREAK LOST','#d8c4aa',1100);settle()}
function sink(){for(const [,r] of sq)if(r>=M-3)store++;for(let r=M-1;r>=2;r--)for(let c=0;c<N;c++)grid[r*N+c]=grid[(r-2)*N+c];for(let k=0;k<2*N;k++)grid[k]=null;sinkY=2;scan()}
function lock(hard){const b=cur2;let over2=false;b.k.forEach((o,i)=>{const x=b.c+(i&1),y=b.r+(i>>1);o.hot=.6;if(y<0){o.hi=y;(b.up=b.up||[]).push([x,o])}else grid[y*N+x]=o});
  settle();if(b.up)for(const [x,o] of b.up){let y=-1;while(y+1<M&&!at(x,y+1))y++;if(y>=0){grid[y*N+x]=o}else over2=true}
  if(b.up)settle();landed++;pulse[2]=Math.max(pulse[2],hard?1:.6);slam=Math.max(slam,hard?1:.4);const [x,y]=cellXY(b.c+.5,b.r+1.5);rings2.push({x,y,life:1});
  if(calm(gt())){let g=0;while((top()<5||over2)&&g++<3){sink();over2=false}}else if(over2||top()<1)overflow();next()}
function move(d){const b=cur2;if(!clash(b.c+d,b.r)){b.c+=d;b.wait=Math.max(0,b.wait-1);return true}return false}
function turn(){const k=cur2.k;cur2.k=[k[2],k[0],k[3],k[1]];cur2.spin=1;cur2.wait=Math.max(0,cur2.wait-1)}
function fallTo(){let r=cur2.r;while(!clash(cur2.c,r+1))r++;return r}
// dropped right on the kick: a harder slam and a few points
function onBeat(){const b=beatAt(gt());if(calm(gt())||Math.abs(b-Math.round(b))*SPB>.075)return;score+=10+5*streak;pulse[2]=1.3;shake=Math.max(shake,.25);beatHit=1;const [x,y]=cellXY(cur2.c+.5,cur2.r+.5);for(let i=0;i<16;i++){const a=i/16*6.28;bits.push({x,y,vx:Math.cos(a)*330,vy:Math.sin(a)*330,c:i&1,life:.7})}}
function hard(){const r=fallTo();const [x]=cellXY(cur2.c+.5,0);for(let i=cur2.r;i<r;i+=2){const [,y]=cellXY(0,i+1);bits.push({x,y,vx:0,vy:0,c:cur2.k[0].c,life:.5,trail:true})}cur2.r=r;onBeat();lock(true)}
// one step down per tick, on the eighth notes of the song
function step(){const b=cur2;if(!clash(b.c,b.r+1)){b.r++;b.wait=0}else if(++b.wait>=2)lock(false)}
const rate=t=>calm(t)?.25:.5+.35*Math.min(1,t/DUR)+(sinceDropF(t)<8*BAR?.2:0);
LAB.drop=s=>{if(s.kind==='intro'&&!mark.size)return;grid.forEach(o=>{if(o)o.lit=false});grid.lit=0;scan();const n=sq.length+store,m=CLEAR[Math.min(CLEAR.length-1,streak)];fire=1;fireN=Math.min(16,4+n);fireK=.8+Math.min(.7,n/40);boom=1;const pts=Math.round(15*n*(1+Math.min(n,40)/40)*m);score+=pts;cleared+=n;drops.push(n);bestDrop=Math.max(bestDrop,n);wipe(mark);for(let i=0;i<110;i++)bits.push({x:VW*Math.random(),y:VH*(.55+.4*Math.random()),vx:(Math.random()-.5)*420,vy:-350-Math.random()*650,c:i&1,life:1.6,conf:Math.random()*6});store=0;pulse=[1,1,1];shake=Math.min(1,.3+n/30);if(n)streak++;settle();keep();
  show(n?n+' SQUARES · +'+pts:'THE DROP','#ffffff',2200)};
// ================= the show: everything in the room that moves with the song =================
// neon frames fly at you and pass on the beat, one shape per room
const FR=12,frames3=[48,4,3,48,6].map(n=>{const g=new THREE.RingGeometry(1,1.05,n,1);g.rotateZ(n===4?Math.PI/4:n===3?Math.PI/2:0);const o=lights(g,hot(new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,side:THREE.DoubleSide})),FR);o.visible=false;return o});
// walls of level meters: the song's own loudness runs away from you down both sides
const EQN=22,eq=lights(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),new THREE.MeshBasicMaterial({color:0xffffff,fog:false}),EQN*2);
// sparks in the air, thrown at you by every kick
const EM=420,emP=new Float32Array(EM*3),emB=[...Array(EM)].map(()=>[(Math.random()-.5)*34,Math.random()*15,Math.random()*80,.5+Math.random()]),emG=new THREE.BufferGeometry();emG.setAttribute('position',new THREE.BufferAttribute(emP,3));
const ember=new THREE.Points(emG,new THREE.PointsMaterial({map:dotTex,color:0xffffff,size:.42,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));ember.frustumCulled=false;labRoot.add(ember);
let travel=0,spinF=0,eqV=0;
function theShow(t,dF,wi,q,kick,hat,cols,ten){const bt=beatAt(t),b=Math.floor(bt),ph=bt-b,on=playing&&t>T0?1:0,lv=Math.min(1,streak/6),zone=fire>0?1:0,e=Math.min(1.1,Math.max(0,eAt(Math.max(0,t))))**2;
  // frames
  const sp=zone?20:14,bright=q?.12+1.2*ten:1.1+1.1*lv+1.2*zone;spinF+=dF*(.05+.25*lv+.5*zone);frames3.forEach((o,i)=>{o.visible=i===wi;if(i!==wi)return;for(let j=0;j<FR;j++){const n=b+1+j-1,d=(n-bt)*sp;if(d<-4||!on){o.setMatrixAt(j,HIDE);continue}
      const big=((n%4)+4)%4===0,k=bright*Math.exp(-d*.012)*Math.min(1,(FR*sp-sp-d)/30)*(1+1.6*kick*(j<3?1:.4)),r=(big?1.15:1)*(1+.05*kick);
      _lq.setFromAxisAngle(_ld.set(0,0,1),(wi===0||wi===3)?0:Math.sin(spinF+n*.35)*.22*(lv+zone));o.setMatrixAt(j,_lm.compose(_lp.set(0,6,-d),_lq,_ls.set(6.6*r,9.4*r,1)));o.setColorAt(j,_lc.copy(big?WHITE:cols[((n%2)+2)%2]).multiplyScalar(Math.max(0,k)))}
    o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true});
  // level meters
  for(let i=0;i<EQN;i++){const tt=t-i*.045,p=((beatAt(tt)%1)+1)%1,v=on*(q?.12+.5*ten*Math.random():(.16+.84*Math.exp(-p*4.5)*Math.min(1,.45+e*.6)+(hatsOn(tt)?.35*Math.exp(-(((p+.5)%1))*7):0))),h=.4+v*(10+4*zone)*(.75+.25*Math.sin(i*2.4+b));for(const s of[0,1]){eq.setMatrixAt(i*2+s,_lm.compose(_lp.set((s?1:-1)*(7.6+i*.1),-.2,-20-i*2.5),_li,_ls.set(.62,h,.62)));eq.setColorAt(i*2+s,_lc.copy(cols[1]).lerp(cols[0],Math.min(1,v)).multiplyScalar(.22+1.5*v))}}
  eq.instanceMatrix.needsUpdate=eq.instanceColor.needsUpdate=true;
  // sparks: forward with the kick, sucked in while the drop builds
  travel+=dF*(q?3-46*ten*ten:7+34*kick*on+70*Math.max(0,fire-.7));for(let i=0;i<EM;i++){const m=emB[i],z=(((m[2]-travel*m[3])%80)+80)%80,w=1-.75*ten*(1-z/80);emP[i*3]=m[0]*w+Math.sin(t*.5+i)*.5;emP[i*3+1]=(m[1]-5)*w+5+Math.sin(t*.8+i*1.7)*.4+(i&1?kick:hat)*.7;emP[i*3+2]=-z}
  emG.attributes.position.needsUpdate=true;comp.exposure*=1+(.3+.15*zone)*kick*on;comp.strength+=.12*kick*on;ember.material.color.copy(cols[1]).lerp(cols[0],.5+.5*Math.sin(bt*Math.PI/4)).multiplyScalar(.5+1.3*kick+.8*ten);ember.material.size=.45+.5*kick+.3*zone;
  // beams from both sides of the stage: a new figure every two bars, a new pose every beat
  if(on&&(!q||ten>0)){const fig=((Math.floor(b/8)%4)+4)%4,A=Math.min(1,ph*3),ease=1-(1-A)*(1-A),nB=5+Math.round(2*lv)+zone,K=(q?.6*ten:.62+.6*lv+.6*zone)*(.3+.9*Math.exp(-ph*2.4));
    const pose=(n,i,s)=>{const u=i/(nB-1)-.5;return fig===0?s*(.25+u*1.5)*((n&1)?1:.45):fig===1?-s*(.55+.3*u)+((n&1)?.35:-.35)*u*3:fig===2?Math.sin(n*.9+i*1.1)*.9:s*(((n+i)&1)?.9:.15)+u*.3};
    for(const s of[-1,1])for(let i=0;i<nB;i++){const a=pose(b-1,i,s)*(1-ease)+pose(b,i,s)*ease;beam(s*(5+i*.8),2,-42,Math.sin(a),Math.cos(a),.35,70,2.4+zone,cols[(i+b)&1],K*6)}}
  // the kick rolls out across the floor
  if(on&&!q)for(let j=0;j<2;j++){const a=(ph+j)/2;ringAt(0,.12,-4,4+a*64,cols[j?1:0],Math.exp(-a*3.4)*(.5+.6*lv+.6*zone))}
  if(boom>0){const f=1-boom;for(let j=0;j<4;j++)ringAt(0,.3+j*1.6,-30,6+f*(130-j*18),j&1?cols[1]:WHITE,boom*boom*2.4);glowAt(0,6,-44,30+90*f,WHITE,boom*boom*boom*1.8)}
  // the camera nods with the kick and leans with the bars
  const lean=(Math.sin(bt*Math.PI/8)*.022+((b&1)?1:-1)*.012*kick*on)*(q?.4:1);cam.rotateZ(lean);cam.position.y+=on*(q?0:-.16*kick)+(Math.random()-.5)*.12*ten*ten;cam.fov+=on*(q?-13*ten*ten:-(2.6+2.4*zone)*kick)+16*Math.max(0,boom-.3);cam.updateProjectionMatrix();
}
// ---- layout
let S=0,BX=0,BY=0;
function layout(){const t=64,b=34;S=Math.min((VW-16)/N,(VH-t-b)/M);BX=(VW-S*N)/2;BY=t+Math.max(0,(VH-t-b-S*M)*.5)}
const cellXY=(c,r)=>[BX+(c+.5)*S,BY+(r+.5)*S];
// ---- touch: slide to move, tap to turn, flick down to drop, drag down slowly to lower
let tc=null;
cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(x){}if(over||!playing||e.clientY>VH)return;if(tc){turn();return} // a second finger turns
  tc={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t0:now(),moved:false,b:cur2,vy:0,ly:e.clientY,lt:now()}});
cv.addEventListener('pointermove',e=>{if(!tc||e.pointerId!==tc.id||over||!playing)return;const x=e.clientX,y=e.clientY,q=S*.72,n=now();if(n>tc.lt){tc.vy=tc.vy*.4+.6*(y-tc.ly)/(n-tc.lt);tc.ly=y;tc.lt=n}
  if(tc.b!==cur2){tc.b=cur2;tc.y=y;tc.used=true} // a new block never inherits the push that dropped the last one
  const down=y-tc.y,side=x-tc.x;if(!tc.used&&down>S*.7&&down>Math.abs(side)*1.4&&tc.vy>.55){tc.moved=true;hard();tc.b=cur2;tc.used=true;tc.y=y;tc.x=x;return}
  if(tc.used&&tc.vy<.15){tc.used=false;tc.y=y}
  if(Math.abs(side)>q){tc.moved=true;const d=Math.sign(side);tc.x+=d*q;if(!move(d))tc.x=x;tc.y=y}
  else if(!tc.used&&down>S*.9&&down>Math.abs(side)){tc.moved=true;tc.y+=S*.9;if(!clash(cur2.c,cur2.r+1))cur2.r++}});
const lift=e=>{if(!tc||e.pointerId!==tc.id)return;const p=tc;tc=null;if(e.type==='pointerup'&&!over&&playing&&!p.moved&&Math.hypot(e.clientX-p.x0,e.clientY-p.y0)<14&&now()-p.t0<350)turn()};
cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);
addEventListener('keydown',e=>{if(!playing||over)return;const f={ArrowLeft:()=>move(-1),ArrowRight:()=>move(1),ArrowUp:turn,ArrowDown:hard}[e.key];if(f){e.preventDefault();f()}});
// ---- the room follows the board
LAB.k=(l,kick)=>Math.min(1.7,kick*(.95+.09*Math.min(5,streak)+.35*fire)+.6*pulse[l]);
LAB.cue=t=>{if(!playing)return '';if(landed<3)return 'SLIDE · TAP TO TURN · FLICK TO DROP';if(calm(t))return store||sq.length?'STACK IT UP FOR THE DROP':'NO SWEEP NOW · STACK UP SQUARES';if(!cleared)return sq.length?'NOW THE LIGHT CLEARS IT':'MAKE 2×2 SQUARES OF ONE COLOUR';return ''};
LAB.end=()=>{keep();endCard('SET OVER',`${SONG.title}<br><b style="font-size:26px;color:#fff3e2">${score}</b><br>Best on this song: ${best}<br>Biggest drop: ${bestDrop} squares<br>Biggest sweep: ${bestSweep} · Longest streak: ${bestStreak}`)};
const COL=()=>[cur.hi.clone(),ACCENT[worldAt(gt())].clone()];
// one cell: colour 0 is solid with a white heart, colour 1 is a ring, so they differ by shape as well as by colour
function tile(x,y,s,o,cols,k,a=1,hop=0){const c=cols[o.c],q=s*(.44+.05*hop),f=o.c===0;y-=s*.1*hop;cx.globalAlpha=a*(.62+.38*k);cx.fillStyle=css(c,f?1:.42);pill(x-q,y-q,q*2,q*2,s*.16);cx.fill();
  if(!f){cx.strokeStyle=css(c);cx.lineWidth=Math.max(2,s*.1);pill(x-q*.86,y-q*.86,q*1.72,q*1.72,s*.13);cx.stroke()}
  else{cx.fillStyle='#fff';cx.globalAlpha=a*(.2+.5*k);pill(x-q*.5,y-q*.5,q,q,s*.1);cx.fill()}
  if(o.spark){cx.globalAlpha=a;cx.fillStyle='#fff';cx.beginPath();for(let i=0;i<8;i++){const r=i%2?s*.1:s*.34,g=i*Math.PI/4;cx.lineTo(x+Math.cos(g)*r,y+Math.sin(g)*r)}cx.fill()}cx.globalAlpha=1}
LAB.tick=(t,dF,wi,quiet,kick)=>{layout();const bt=beatAt(t),q=calm(t),cols=COL();
  if(playing&&!over){const e8=Math.floor(bt*2);if(lastE8===null||e8<lastE8||e8>lastE8+8)lastE8=e8;while(lastE8<e8){lastE8++;fallAcc+=rate(t);while(fallAcc>=1){fallAcc--;step()}}
    if(q&&!wasQuiet){flush();grid.forEach(o=>{if(o)o.lit=false});grid.lit=0;sweepN=0}wasQuiet=!!q;
    const b=Math.floor(bt);if(b!==lastB){lastB=b;if(!q&&t>T0){const c=((b%N)+N)%N;if(c===0)endSweep();
      let any=false;for(let r=0;r<M;r++)if(mark.has(r*N+c))any=true;if(!any)flush();else{for(let r=0;r<M;r++)if(mark.has(r*N+c)){const o=grid[r*N+c];o.lit=true;o.hot=1}grid.lit=(grid.lit||0)+sq.filter(s=>s[0]===c).length;pulse[0]=Math.max(pulse[0],.8)}}}}
  const ph=bt-Math.floor(bt),sx=((bt%N)+N)%N;for(let l=0;l<3;l++)pulse[l]*=Math.pow(.02,dF);fire=Math.max(0,fire-dF/(8*BAR));shake*=Math.pow(.01,dF);boom=Math.max(0,boom-dF*.9);slam*=Math.pow(.0005,dF);sinkY*=Math.pow(.005,dF);
  const s0=q,ten=s0?Math.max(0,1-(s0.drop-t)/(4*BAR)):0,hush=s0&&s0.drop-t<SPB/2?1:0,on=playing&&t>T0,kk=on&&!q?kick:0,hat=on&&!q&&hatsOn(t)?Math.exp(-((ph+.5)%1)*7):0,zone=fire>0?1:0;beatHit=Math.max(0,beatHit-dF*3);
  const heat=q?Math.min(1,(store+sq.length)/30):Math.min(1,streak/5);LAB.hold+=((q?heat:0)-LAB.hold)*Math.min(1,dF*2);
  LAB.energy=Math.min(1.4,(q?.42:.8)+.3*heat+.4*fire);LAB.bob=q?.3:.8+.35*heat+.3*fire;LAB.party=!q&&streak>=4;if(LAB.party)laserBoost=Math.max(laserBoost,.35);
  // ---- in the room
  lightsStart(wi);beamsL=beamsL.filter(b=>(b.life-=dF*1.1)>0);for(const b of beamsL)for(const a of[-.22,0,.22])beam(b.x*13,-1,-46,b.x*.35+a,1,.3,70,2.4,cols[b.c],b.life*b.life*b.k*2.4);
  if(fire>0)for(let i=0;i<fireN;i++){const a=((i*.618)%1-.5)*2.5+Math.sin(t*.25+i)*.1;beam(Math.sin(a)*4,2,-62,Math.sin(a),Math.cos(a)*.9,.55,90,4.2,cols[i%2],(.25+.75*kick)*Math.min(1,fire*3)*fireK*3)}
  if(q)glowAt(0,3,-46,14+30*heat,cols[1],.25*heat+.2*heat*kick);theShow(t,dF,wi,q,kk,hat,cols,ten);lightsEnd();
  // ---- the board
  cx.clearRect(0,0,VW,innerHeight);
  // the edges of the screen breathe with the kick
  if(kk>.03){for(const s of[0,1]){const w=VW*.16,g=cx.createLinearGradient(s?VW:0,0,s?VW-w:w,0),a=kk*(.28+.3*zone);g.addColorStop(0,css(cols[Math.floor(bt)&1],a));g.addColorStop(1,css(cols[Math.floor(bt)&1],0));cx.fillStyle=g;cx.fillRect(s?VW-w:0,0,w,VH)}}
  const jit=14*shake+5*ten*ten;cx.save();cx.translate((Math.random()-.5)*jit,slam*S*.12+(Math.random()-.5)*jit);
  // the whole board jumps from the floor on every kick
  {const j=kk*(1+.5*zone)+beatHit*.5,mx=BX+S*4,my=BY+S*M;cx.translate(mx,my);cx.scale(1+.012*j+.05*Math.max(0,boom-.6),1+.026*j+.05*Math.max(0,boom-.6));cx.translate(-mx,-my)}
  cx.globalAlpha=1-.75*hush;
  cx.fillStyle=`rgba(4,3,7,${.42-.1*kk-.36*Math.min(1,boom*1.5)})`;pill(BX-5,BY-5,S*N+10,S*M+10,12);cx.fill();cx.strokeStyle=css(cols[1],Math.min(1,.4+.6*kk+.5*ten));cx.lineWidth=1.5+3.5*kk+2*ten;pill(BX-5,BY-5,S*N+10,S*M+10,12);cx.stroke();
  cx.strokeStyle='rgba(255,255,255,.06)';cx.lineWidth=1;cx.beginPath();for(let c=1;c<N;c++){cx.moveTo(BX+c*S,BY);cx.lineTo(BX+c*S,BY+S*M)}cx.stroke();
  // a meter behind the stack, one bar per column, driven by the beat and the song's loudness
  if(on&&!q)for(let c=0;c<N;c++){const e=Math.min(1,eAt(t)),h=S*M*(.1+.5*e*kk*(.55+.45*Math.sin(c*1.9+Math.floor(bt)*2.3))+.22*hat*(c&1)),g=cx.createLinearGradient(0,BY+S*M,0,BY+S*M-h);g.addColorStop(0,css(cols[c&1],.42));g.addColorStop(1,css(cols[c&1],.04));cx.fillStyle=g;cx.fillRect(BX+c*S+2,BY+S*M-h,S-4,h)}
  cx.fillStyle='rgba(255,255,255,.045)';cx.fillRect(BX+cur2.c*S,BY,S*2,S*M); // the column you are over
  if(q){const g=cx.createLinearGradient(0,BY+S*M,0,BY+S*M*.55),k=.12+.4*heat*(.6+.4*kick);g.addColorStop(0,css(cols[1],k));g.addColorStop(1,css(cols[1],0));cx.fillStyle=g;cx.fillRect(BX,BY,S*N,S*M)}
  // every column leaps off the floor on the kick, the middle first; small hop on the hat, a nervous shiver before the drop
  const hop=[...Array(N)].map((_,c)=>{const l=(((bt-Math.abs(c-3.5)*.03)%1)+1)%1;return S*(on&&!q?(.26+.12*zone)*Math.max(0,Math.sin(Math.min(1,l*2.1)*Math.PI))*(1-l)+.07*hat*(c&1):.14*ten*ten*Math.random())});
  // marked patches glow as one sheet
  if(mark.size){cx.globalCompositeOperation='lighter';for(const k of mark){const o=grid[k],[x,y]=cellXY(k%N,(k/N)|0);cx.globalAlpha=o.lit?.95:Math.min(1,.25+.6*kk+.5*ten);const z=S*(2.1+.5*kk);cx.drawImage(glowOf(css(cols[o.c])),x-z/2,y-z/2-sinkY*S-hop[k%N],z,z)}cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
  cx.save();cx.beginPath();cx.rect(BX-4,BY-S*2.2,S*N+8,S*(M+2.2)+4);cx.clip();
  for(let r=0;r<M;r++)for(let c=0;c<N;c++){const o=at(c,r);if(!o)continue;o.hot=Math.max(0,(o.hot||0)-dF*3);o.dy=o.dy?o.dy*Math.pow(.0002,dF):0;if(o.dy<.01)o.dy=0;const [x,y0]=cellXY(c,r),y=y0-(o.dy+sinkY)*S-(o.dy>.3?0:hop[c]),m=mark.has(r*N+c);if(m){cx.fillStyle=css(C.copy(cols[o.c]).lerp(WHITE,.35*kk),.95);cx.fillRect(x-S/2,y-S/2,S+.5,S+.5)}{ // solid blocks jump on the kick, rings on the hat between kicks; it ripples out from the middle of the board
      const lag=((((bt-Math.abs(c-3.5)*.022-(M-1-r)*.012)%1)+1)%1),hk=on&&!q?(o.c===0||!hatsOn(t)?Math.exp(-lag*6):Math.exp(-((lag+.5)%1)*6)+.25*Math.exp(-lag*6)):ten*ten*Math.random()*.8;tile(x,y,S,o,cols,o.lit?1:Math.min(1,Math.max(o.hot,(m?.5:.1)+.6*hk)),1,m?hk*.5:hk*(1+.3*zone))}
    if(o.lit){cx.globalAlpha=.75;cx.fillStyle='#fff';cx.fillRect(x-S/2,y-S/2,S+.5,S+.5);cx.globalAlpha=1}}
  // the drop: a wall of light runs up the board
  if(boom>0){const f=(1-boom)*2.2;for(let r=0;r<M;r++)for(let c=0;c<N;c++){if(at(c,r))continue;const d=(M-1-r)*.05+Math.abs(c-3.5)*.04,k=f>d?Math.exp(-(f-d)*4):0;if(k>.04){const [x,y]=cellXY(c,r);cx.globalCompositeOperation='lighter';cx.globalAlpha=k;cx.drawImage(glowOf(css(cols[(r+c)&1])),x-S,y-S,S*2,S*2);cx.globalCompositeOperation='source-over';tile(x,y,S,{c:(r+c)&1},cols,1,k)}}}
  // squares outlined so a patch reads at once
  cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=2;cx.beginPath();for(const k of mark){const c=k%N,r=(k/N)|0,x=BX+c*S,y=BY+(r-sinkY)*S-hop[c],o=grid[k].c,not=(a,b)=>!(a>=0&&a<N&&b>=0&&b<M&&mark.has(b*N+a)&&grid[b*N+a].c===o);if(not(c-1,r)){cx.moveTo(x,y);cx.lineTo(x,y+S)}if(not(c+1,r)){cx.moveTo(x+S,y);cx.lineTo(x+S,y+S)}if(not(c,r-1)){cx.moveTo(x,y);cx.lineTo(x+S,y)}if(not(c,r+1)){cx.moveTo(x,y+S);cx.lineTo(x+S,y+S)}}cx.stroke();
  // where it will land, each half on its own column
  const b=cur2;if(!over){for(const side of[0,1]){let r=b.r+1;while(r+1<M&&!at(b.c+side,r+1))r++;for(const up of[1,0]){const o=b.k[up*2+side],[x,y]=cellXY(b.c+side,r-(1-up));if(r-(1-up)>b.r+up){cx.globalAlpha=.55;cx.strokeStyle=css(cols[o.c]);cx.lineWidth=2;pill(x-S*.38,y-S*.38,S*.76,S*.76,S*.14);cx.stroke();cx.globalAlpha=1}}}
    b.x+=(b.c-b.x)*Math.min(1,dF*32);b.y+=(b.r-b.y)*Math.min(1,dF*26);b.spin=(b.spin||0)*Math.pow(.00002,dF);const [mx,my]=cellXY(b.x+.5,b.y+.5);cx.save();cx.translate(mx,my);cx.rotate(-b.spin*Math.PI/2);cx.globalCompositeOperation='lighter';cx.globalAlpha=.35;cx.drawImage(glowOf('rgba(255,255,255,1)'),-S*2,-S*2,S*4,S*4);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;b.k.forEach((o,i)=>tile(((i&1)-.5)*S,((i>>1)-.5)*S,S,o,cols,.5+.5*kk,1,o.c?hat:kk));cx.restore()}
  cx.restore();
  // the sweep
  if(playing&&!q&&t>T0){const x=BX+sx*S,g=cx.createLinearGradient(x-S*1.6,0,x,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,`rgba(255,255,255,${.16+.14*(1-ph)})`);cx.fillStyle=g;cx.fillRect(Math.max(BX,x-S*1.6),BY,Math.min(S*1.6,x-BX),S*M);const lc=Math.floor(sx);if(grid.some((o,k)=>o&&o.lit&&k%N===lc)){const g2=cx.createLinearGradient(0,BY+S*M,0,BY);g2.addColorStop(0,`rgba(255,255,255,${.75*(1-ph)})`);g2.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=g2;cx.fillRect(BX+lc*S,BY,S,S*M)}
    cx.fillStyle='#fff';const lw=3+4*kk;cx.fillRect(x-lw/2,BY-9,lw,S*M+14);cx.beginPath();cx.arc(x,BY-9,4+5*kk,0,7);cx.fill();if(sweepN+(grid.lit||0)){cx.font='800 17px system-ui';cx.textAlign='center';cx.textBaseline='alphabetic';cx.fillText(sweepN+(grid.lit||0),Math.max(BX+12,Math.min(BX+S*N-12,x)),BY-13)}}
  // ---- bits, rings, numbers
  cx.globalCompositeOperation='lighter';for(const p of bits){p.life-=dF*1.5;p.x+=p.vx*dF;p.y+=p.vy*dF;if(!p.trail)p.vy+=520*dF;const k=Math.max(0,p.life),z=p.trail?S*2.6:S*.75*Math.min(1,k);if(p.conf){cx.globalAlpha=Math.min(1,k);cx.fillStyle=css(cols[p.c]);cx.save();cx.translate(p.x,p.y);cx.rotate(p.conf+p.life*5);cx.fillRect(-6,-2.5*Math.cos(p.life*14+p.conf)-1,12,5*Math.abs(Math.cos(p.life*14+p.conf))+2);cx.restore();continue}cx.globalAlpha=Math.min(1,p.trail?k*.7:k);cx.drawImage(glowOf(css(cols[p.c])),p.x-z/2,p.y-z/2,z,z)}bits=bits.filter(p=>p.life>0);
  for(const r of rings2){r.life-=dF*3.2;const k=Math.max(0,r.life);cx.globalAlpha=k*.6;cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.ellipse(r.x,r.y,S*(1+1.6*(1-k)),S*.3*(1+(1-k)),0,0,7);cx.stroke()}rings2=rings2.filter(r=>r.life>0);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;
  if(numPop){numPop.life-=dF*1.3;const k=numPop.life;if(k<=0)numPop=null;else{cx.globalAlpha=Math.min(1,k*2);cx.fillStyle='#fff';cx.textAlign='center';cx.textBaseline='middle';cx.font=`900 ${Math.round(S*(1+.35*Math.max(0,k-.7)*3))}px system-ui`;cx.shadowColor='rgba(0,0,0,.8)';cx.shadowBlur=10;cx.fillText('+'+numPop.n,Math.max(BX+S,Math.min(BX+S*(N-1),numPop.x)),numPop.y-(1-k)*30);cx.shadowBlur=0;cx.globalAlpha=1}}
  cx.restore();
  // ---- top line: next blocks, score, streak
  if($('msg').style.opacity!=='1'){const s=15;queue.slice(0,2).forEach((n,i)=>n.k.forEach((o,j)=>tile(20+i*44+(j&1)*s,16+(j>>1)*s,s,o,cols,.4,i?.55:1)));cx.fillStyle='#fff';cx.textBaseline='middle';cx.textAlign='right';cx.font='800 24px system-ui';cx.fillText(score,VW-12,20);if(q){const n=store+sq.length;if(n){cx.font=`900 ${Math.round(17+7*heat+2*kick)}px system-ui`;cx.fillStyle=css(cols[1]);cx.fillText('DROP '+n,VW-12,44)}}else if(streak){cx.font='800 14px system-ui';cx.fillStyle=css(cols[1]);cx.fillText('STREAK '+streak+' · ×'+CLEAR[Math.min(CLEAR.length-1,streak)],VW-12,40)}}
};
startCard('Falling blocks',['Slide to move, tap to turn, flick down to drop.','Build 2×2 squares or bigger patches of <b>one colour</b>. The light sweeps across in time and clears them. The more it clears in one pass, the better.','In a breakdown the light stops. Stack up all you can: the drop sets everything off.','A ✦ takes every block of its colour that it touches. The music never stops.']);
window.__lab={get grid(){return grid},set grid(v){grid=v},get cur(){return cur2},get queue(){return queue},get sq(){return sq},get mark(){return mark},get store(){return store},get streak(){return streak},get score(){return score},get drops(){return drops},get landed(){return landed},get cleared(){return cleared},get stats(){return{bestSweep,bestDrop,bestStreak,best}},get geo(){return{S,BX,BY,N,M,VW,VH}},scan,settle,calm,move,turn,hard,at,clash};
