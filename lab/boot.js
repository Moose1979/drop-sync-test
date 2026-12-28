// ================= the loading page =================
// Runs before anything else on the page. The name is built from falling blocks while the game loads: plain page elements moved by the
// phone's own animations, so they keep falling even while the game itself is busy getting ready. lab/intro.js then takes over, in the
// same spot, with the same blocks in the real room.
window.INTRO=(()=>{const WORLDS=__WORLDS__,q=new URLSearchParams(location.search),get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
try{for(const s of get('htb-mine',[]))if(/^u\d+$/.test(s.id))WORLDS[s.id]=[0,1,2,3,4].includes(s.world)?s.world:0}catch(e){} // songs the player added
// which room, and with it which song: the one asked for, or any song that starts in the next room
let id=q.get('s'),w=WORLDS[id];const asked=w!==undefined;if(!asked){const away=get('htb-hidden',[]),last=get('htb-room',1);/* the very first song: one that reaches a drop within a minute or so */let fresh=false;try{fresh=get('htb-new',0)<1&&!get('htb-learned',false)&&!Object.keys(localStorage).some(k=>/^htb-best\d?-/.test(k))}catch(e){}const EARLY=__EARLY__;for(let i=1;i<6&&w===undefined;i++){const r=(last+2*i)%5,l=Object.keys(WORLDS).filter(k=>WORLDS[k]===r&&!away.includes(k)&&(!fresh||EARLY.includes(k)));if(l.length){w=r;id=l[Math.floor(Math.random()*l.length)]}}if(w===undefined){id=Object.keys(WORLDS)[0];w=WORLDS[id]}}
try{localStorage.setItem('htb-room',w)}catch(e){}
const COLS=[['#ff7a22','#2ab4ff'],['#ff35dc','#2a9cff'],['#ff2a1a','#2ad4ff'],['#ff2a22','#4a70ff'],['#ff9a34','#5a3cff']][w];
// ---- the faces: solid blocks and rings, as in the game, plain or with a letter
const hsl=h=>{const [r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m||1e-6;return [60*(M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4),100*d/(1-Math.abs(M+m-1)||1)]};
const face=(x,Z,ch,ring,col)=>{const [H,St]=hsl(col),C=(l,a=1)=>`hsla(${H},${St}%,${l}%,${a})`,k=Z/512;x.save();x.scale(k,k);x.fillStyle='#000';x.fillRect(0,0,512,512);x.lineJoin='round';
 const gr=x.createRadialGradient(256,230,10,256,256,350);if(ring){gr.addColorStop(0,C(17));gr.addColorStop(1,C(4))}else{gr.addColorStop(0,C(50));gr.addColorStop(.55,C(36));gr.addColorStop(1,C(15))}x.fillStyle=gr;x.fillRect(0,0,512,512);
 const box=(o,r)=>{x.beginPath();x.roundRect?x.roundRect(o,o,512-2*o,512-2*o,r):x.rect(o,o,512-2*o,512-2*o)};
 if(ring){x.shadowColor=C(55);x.shadowBlur=44*k;x.lineWidth=24;x.strokeStyle=C(62);box(50,66);x.stroke();x.shadowBlur=0;x.lineWidth=7;x.strokeStyle=C(92);x.stroke()}else{x.lineWidth=9;x.strokeStyle=C(72,.8);box(48,66);x.stroke()}
 if(ch){x.font='900 345px system-ui,-apple-system,sans-serif';x.textAlign='center';x.shadowColor=ring?C(60):C(12,.9);x.shadowBlur=(ring?46:30)*k;x.fillStyle='#fff';x.fillText(ch,256,380);x.shadowBlur=0;x.fillText(ch,256,380)}
 // without a letter: a speaker or a round lamp, as in the game
 else{const o=(r,c,w)=>{x.beginPath();x.arc(256,256,r,0,7);if(w){x.lineWidth=w;x.strokeStyle=c;x.stroke()}else{x.fillStyle=c;x.fill()}};
 if(ring){x.fillStyle=gr;x.fillRect(0,0,512,512);x.lineWidth=8;x.strokeStyle=C(45,.55);box(34,62);x.stroke();x.shadowColor=C(55);x.shadowBlur=44*k;o(146,C(62),26);x.shadowBlur=0;o(146,C(92),8);x.shadowColor=C(70);x.shadowBlur=30*k;o(26,C(80))}
 else{const g=x.createRadialGradient(256,256,60,256,256,186);g.addColorStop(0,C(5));g.addColorStop(1,C(22));o(190,g);for(const r of[108,134,160])o(r,C(30,.7),5);x.shadowColor=C(60);x.shadowBlur=26*k;o(190,C(70),13);x.shadowBlur=34*k;const h=x.createRadialGradient(236,230,6,256,256,84);h.addColorStop(0,C(90));h.addColorStop(1,C(52));o(80,h)}}x.restore()};
const LET='BLOCKPARTY',CELL=256,atlas=document.createElement('canvas');atlas.width=atlas.height=CELL*4;const ax=atlas.getContext('2d'),at=i=>[(i%4)*CELL,(i>>2)*CELL];
for(let i=0;i<12;i++){const [x,y]=at(i),ring=i===1||i>6?1:0;ax.save();ax.translate(x,y);ax.beginPath();ax.rect(0,0,CELL,CELL);ax.clip();face(ax,CELL,i>1?LET[i-2]:'',ring,COLS[ring]);ax.restore()}
// ---- where every block stands, in the room's own measure. d = when it starts to fall
const h=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)},B=[];
const add=(ch,ring,x,y,z,s,k,d)=>B.push({cell:ch<0?ring:ch,ring,x,y,z,s,ry:(h(B.length+20)-.5)*(ch<0?.36:.26),rz:(h(B.length+31)-.5)*.03,k,d});
const ORDER=[7,5,9,6,8,2,0,4,1,3];
for(let c=-4;c<=4;c++)add(-1,h(c*3.3+8)<.5?0:1,c*1.06-.03,.5,-7+(h(c+9)-.5)*.3,1,'base',.02+h(c+4.5)*.26);
for(const row of[1,2])for(let i=0;i<5;i++){const n=(row===2?0:5)+i;add(2+n,row===1?1:0,(i-2)*1.06+(row===1?.1:-.03),row*1.03+.5,-7+(h(n+3)-.5)*.22,1,'name',.4+ORDER.indexOf(n)*.1)}
for(const [x,z,s] of[[-1.75,-2.6,.62],[1.9,-2.9,.7],[-2.35,-4.1,.8],[2.5,-4.6,.85]])add(-1,h(x*9.7)<.5?0:1,x,s/2,z,s,'front',.1+h(x)*.5);
const NBOOT=B.length;
for(const sd of[-1,1])for(const [x,z,n] of[[3.4,-8.3,2],[4.45,-9,4],[3.9,-10.6,3],[5,-11,5],[4.6,-13,4],[5.9,-13.2,6]])for(let j=0;j<n-(sd>0&&h(x*7)<.5?1:0);j++)add(-1,h(x*3.1+j*5.7+sd*2.3)<.5?0:1,sd*x+(h(B.length)-.5)*.12,j*1.02+.5,z,1,'pile',j*.09+h(B.length+.7)*.35);
for(let i=0;i<18;i++){add(-1,i&1,0,6.1,-11,.4+.42*h(i+11),'air',.5+h(i+.3)*.5);Object.assign(B[B.length-1],{a:i/18*6.283,R:3.3+1.5*h(i+3)})}
// ---- the picture is laid out on a sheet 390 wide, held to the bottom of the screen, whatever the phone's shape
const CAM=[0,2.7,2.4],AIM=[0,3.4,-7],F=560,TALL=844;let sab=0;const size=()=>{const W=innerWidth,H=innerHeight,s=Math.min(W/390,H/640);return {W,H,s,cy:H-sab-(TALL/2)*s}};
const el=document.createElement('div');el.id='boot';let gate=true;try{gate=!sessionStorage.getItem('htb-skip');sessionStorage.removeItem('htb-skip')}catch(e){}if(gate)el.className='gate';document.getElementById('game').appendChild(el);
{const p=document.createElement('div');p.style.cssText='position:absolute;height:env(safe-area-inset-bottom);width:0';el.append(p);sab=p.offsetHeight*.6;p.remove()}
const pic=[...Array(12)].map((_,i)=>{const c=document.createElement('canvas');c.width=c.height=CELL;const [x,y]=at(i);c.getContext('2d').drawImage(atlas,x,y,CELL,CELL,0,0,CELL,CELL);return c.toDataURL()});
const G=size(),P=F*G.s,U=P/9.4,tilt=Math.atan2(AIM[1]-CAM[1],CAM[2]-AIM[2]),css=(...a)=>a.join(';');
el.style.cssText+=css(`perspective:${P}px`,`perspective-origin:50% ${G.cy}px`);
el.innerHTML=`<div class="w" style="top:${G.cy}px;transform:translateZ(${P}px) rotateX(${tilt}rad) translate3d(${-CAM[0]*U}px,${CAM[1]*U}px,${-CAM[2]*U}px)">`+B.slice(0,NBOOT).map(b=>{const z=U*b.s,o=`width:${z}px;height:${z}px;margin:${-z/2}px`,sd=b.x>0?-1:1;
 return `<div class="b" style="transform:translate3d(${b.x*U}px,${-b.y*U}px,${b.z*U}px)"><div class="f" style="--h:${-11*U}px;--o:${-.13*U}px;animation-delay:${b.d}s"><div class="b" style="transform:rotateY(${b.ry}rad) rotateZ(${-b.rz}rad)"><i style="${o};transform:rotateY(${sd*90}deg) translateZ(${z/2-1}px);background-image:url(${pic[b.ring]});filter:brightness(.5)"></i><i style="${o};transform:translateZ(${z/2}px);background-image:url(${pic[b.cell]})"></i></div></div></div>`}).join('')+`</div><p>loading…</p><div class="g" style="--k:${COLS[0]};--j:${COLS[1]}"><i style="background-image:url(${pic[0]})"></i><b>LOADING</b></div>`;
// the game waits for the first picture of this page, or a phone that has everything stored would freeze on a black screen
let seen;const shown=new Promise(r=>seen=r);el.addEventListener('animationstart',()=>{const c=new MessageChannel();c.port1.onmessage=()=>seen();c.port2.postMessage(0)},{once:true});setTimeout(()=>seen(),700);
return {id,w,asked,COLS,B,NBOOT,atlas,CAM,AIM,F,TALL,size,el,shown,gate,t0:gate?Infinity:performance.now(),BUILT:1750}})();
