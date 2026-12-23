
// ================= play the room =================
// Three layers: 0 ceiling, 1 crowd, 2 floor. Tap a rhythm on one and its lights repeat it every two bars, where you touched.
const STEPS=32,LAY=[{name:'CEILING'},{name:'CROWD'},{name:'FLOOR'}],HGT=[16,12,8.4,13.5,22];
let hits=[],press=new Map(),lastStep=null,pulse=[0,0,0],back=0,touched=0,ripples=[],lastPull=0;
LAB.flare=true;
const stepLen=()=>SPB/4;
const zone=y=>y<VH*.36?0:y<VH*.62?1:2;
LAB.reset=()=>{hits=[];press.clear();Call.reset();LAY.forEach(l=>{l.hits=[];l.last=-99;l.seen=l.seen||false});back=0;lastStep=null};
LAB.reset();
// nearest eighth note if you are close to one, otherwise the sixteenth in between
const snap=t=>{const s=(t-T0)/stepLen(),e=Math.round(s/2)*2;return Math.abs(s-e)<.62?e:Math.round(s)};
const mod=(a,n)=>((a%n)+n)%n;
// where a touch lands in the room
const _ro=new THREE.Vector3(),_rd=new THREE.Vector3(),_ri=new THREE.Matrix4();
function spot(l,x,y,wi){_ri.compose(labRoot.position,labRoot.quaternion,_ls.set(1,1,1)).invert();_rd.set(x/VW*2-1,1-y/innerHeight*2,.5).unproject(cam).applyMatrix4(_ri);_ro.copy(cam.position).applyMatrix4(_ri);_rd.sub(_ro).normalize();
  let k;if(l===0)k=(HGT[wi]-_ro.y)/Math.max(.02,_rd.y);else if(l===2)k=(-.3-_ro.y)/Math.min(-.02,_rd.y);else k=(-30-_ro.z)/Math.min(-.1,_rd.z);k=Math.max(3,Math.min(l===0?52:60,k));
  return{x:_ro.x+_rd.x*k,y:l===0?HGT[wi]:l===2?0:Math.max(.6,_ro.y+_rd.y*k),z:_ro.z+_rd.z*k}}
const curW=()=>worldAt(gt());
function light(l,p,k,big){hits.push({l,p,k,big,life:1});if(hits.length>44)hits.shift();pulse[l]=Math.max(pulse[l],k)}
function play(l,x,y,t,draw){const s=snap(t),L=LAY[l],p=spot(l,x,y,curW());L.seen=true;touched++;ripples.push({x,y,life:1,l});light(l,p,1,true);if(!playing||t<T0)return;
  if(s-L.last>STEPS+4&&!draw)L.hits=[]; // a new rhythm after a rest replaces the old one
  L.last=s;const step=mod(s,STEPS);L.hits=L.hits.filter(h=>h.step!==step);L.hits.push({step,p,from:s,w:curW()})}
cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(x){}if(over)return;const t=gt(),y=e.clientY;if(y>VH)return;const l=zone(y);press.set(e.pointerId,{l,keep:LAY[l].hits.slice(),last:LAY[l].last,x:e.clientX,y,x0:e.clientX,y0:y,t0:now(),draw:false,step:snap(t)});play(l,e.clientX,y,t)});
cv.addEventListener('pointermove',e=>{const p=press.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=Math.min(e.clientY,VH-2);if(!p.hold&&Math.hypot(p.x-p.x0,p.y-p.y0)>22)p.draw=true});
const up=e=>{const p=press.get(e.pointerId);if(!p)return;press.delete(e.pointerId);if(!p.hold)return;const t=gt();if(Call.on&&Call.id===e.pointerId&&(quietPart(t)||sinceDropF(t)<1.7)){Call.release(t);return}Call.on=false;Call.id=null;
  // held during the groove: the light comes back with a punch
  const k=Math.min(1,LAB.hold*1.6);back=Math.max(back,k);flash=Math.max(flash,.08*k);laserBoost=Math.max(laserBoost,.6*k);LAY.forEach(L=>L.hits.forEach(h=>light(LAY.indexOf(L),h.p,.6+.6*k,true)))};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
LAB.drop=s=>{back=1;const r=Call.take(s);LAY.forEach((L,l)=>L.hits.forEach(h=>light(l,h.p,1.3,true)));if(r)LAB.called(r)};
LAB.called=r=>{back=1+.5*r.q;laserBoost=1;flash=Math.max(flash,.05*r.q);LAY.forEach((L,l)=>L.hits.forEach(h=>light(l,h.p,1+.3*r.q,true)));show(Call.words(r),'#ffffff',1500)};
// each part of the room pulses with your rhythm; without one it only breathes with the kick
LAB.k=(l,kick)=>(LAY[l].hits.length?.12*kick+1.35*pulse[l]:.4*kick)*(1-.75*LAB.hold)+back*.4*kick;
LAB.cue=t=>{if(!playing)return '';if(quietPart(t))return Call.on?'LET GO WHEN IT DROPS':'HOLD WHEN YOU FEEL THE DROP COMING';const n=LAY.filter(l=>l.hits.length).length;if(!n)return 'TAP A RHYTHM ON THE CEILING';if(n===1&&touched<14)return 'NOW LISTEN. IT KEEPS GOING';if(n<3&&touched<40)return LAY.filter(l=>!l.hits.length).map(l=>l.name).join(' AND ')+(n===2?' IS':' ARE')+' STILL FREE';return ''};
LAB.end=()=>endCard('SET OVER',`${SONG.title}<br>Touches: ${touched}${callLine()}`);
// clear button in place of the timing nudges
{const b=document.createElement('button');b.textContent='✕ Lights';b.id='labclear';$('set').after(b);b.onclick=()=>{LAY.forEach(l=>{l.hits=[];l.last=-99})}}
LAB.tick=(t,dF,wi,quiet,kick)=>{
  // a still finger pulls the light out of the room, a moving one draws with it
  for(const [id,p] of press){if(p.draw){const s=snap(t);if(playing&&s!==p.step&&mod(s,2)===0){p.step=s;play(zone(p.y),p.x,p.y,t,true)}}else if(!p.hold&&playing&&now()-p.t0>380&&!Call.on){p.hold=true;Call.press(id,t);
      const L=LAY[p.l];L.hits=p.keep;L.last=p.last}} // the touch that began a hold is not part of a rhythm
  if(Call.on&&!quietPart(t)&&sinceDropF(t)>1.5){const v=Math.min(1,(t-Call.at)/(2*BAR))*.8+.2;LAB.hold+=(v-LAB.hold)*Math.min(1,dF*4)}else Call.tick(t,dF);
  if(Call.on&&!press.has(Call.id)){Call.on=false;Call.id=null}
  // replay
  const st=Math.floor((t-T0)/stepLen()),q=quietPart(t);if(playing&&t>T0&&st!==lastStep){if(lastStep!==null&&st>lastStep&&st-lastStep<8)for(let s=lastStep+1;s<=st;s++){const m=mod(s,STEPS),pass=Math.floor(s/STEPS);LAY.forEach((L,l)=>{for(const h of L.hits)if(h.step===m&&s>h.from){const mir=pass%4===3&&L.hits.length>1;light(l,{x:mir?-h.p.x:h.p.x,y:l===0?HGT[wi]:h.p.y,z:h.p.z},(q?.3:1)*(1-.8*LAB.hold))}})}lastStep=st}
  for(let l=0;l<3;l++)pulse[l]*=Math.pow(.004,dF);back=Math.max(0,back-dF/(4*BAR));
  const n=LAY.filter(l=>l.hits.length).length;const e=((q?.42:.5)+.17*n+.3*Math.min(1.5,back))*(1-.55*LAB.hold*(q?.2:1));LAB.energy+=(e-LAB.energy)*Math.min(1,dF*3);LAB.bob=.3+.25*(LAY[1].hits.length?1:0)+.1*n+.2*back;
  // ---- the lights themselves
  lightsStart(wi);const col=[cur.b,cur.hi,ACCENT[wi]];
  const live=[0,1,2].map(l=>1/Math.sqrt(Math.max(1,hits.filter(h=>h.l===l&&h.life>.35).length))); // many at once share the light instead of burning out
  for(const h of hits){h.life-=dF*(h.l===2?1.35:1.5);const k=Math.max(0,h.life),k2=k*k*Math.min(1.3,h.k)*(h.big?1.1:.85)*live[h.l],p=h.p,c=col[h.l],g=1-k;
    if(h.l===0){const s=p.x<0?-1:1;for(const a of[-.34,0,.34])beam(p.x,p.y,p.z,a+s*.1,-1,.1+Math.abs(a)*.3,HGT[wi]*1.05,2.6,c,k2*2.6);glowAt(p.x,p.y-.4,p.z,8+5*g,c,k2*2.4);ringAt(p.x,p.y-.5,p.z,5+24*g,c,k2*2)}
    else if(h.l===1){glowAt(p.x,Math.min(4,p.y),p.z,16+8*g,c,k2*1.6);for(const a of[-.4,0,.4])beam(p.x,.3,p.z,a+p.x*.015,1,.15,17,1.9,c,k2*2.2)}
    else{ringAt(p.x,.16,p.z,2+22*g,c,k2*1.1);ringAt(p.x,.14,p.z,1+11*g,c,k2*.9);ringAt(p.x,.12,p.z,1+4*g,c,k2*.8);glowAt(p.x,.5,p.z,4,c,k2*.7)}}
  hits=hits.filter(h=>h.life>0);lightsEnd();
  // ---- touches and the three loops
  cx.clearRect(0,0,VW,innerHeight);cx.globalCompositeOperation='lighter';for(const r of ripples){r.life-=dF*2.4;const k=Math.max(0,r.life);cx.globalAlpha=k*.8;cx.strokeStyle=css(cur.b);cx.lineWidth=2;cx.beginPath();cx.arc(r.x,r.y,18+46*(1-k),0,7);cx.stroke();cx.drawImage(glowOf(css(cur.hi)),r.x-50,r.y-50,100,100)}ripples=ripples.filter(r=>r.life>0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
  const W2=Math.min(VW-40,360),x0=(VW-W2)/2,y0=VH-62,ps=playing&&t>T0?mod((t-T0)/stepLen(),STEPS):-1;
  if(playing)LAY.forEach((L,l)=>{const zy=[VH*.17,VH*.49,VH*.78][l];if(!L.seen){cx.globalAlpha=.5+.25*kick;cx.fillStyle='#fff';cx.font='700 13px system-ui';cx.textAlign='center';cx.fillText(L.name,VW/2,zy);cx.globalAlpha=1}
    if(L.hits.length||L.seen)for(let s=0;s<STEPS;s++){const on=L.hits.some(h=>h.step===s),x=x0+(s+.5)*W2/STEPS,near=ps>=0&&mod(ps-s,STEPS)<1.5;cx.fillStyle=on?css(col[l]):'#fff';cx.globalAlpha=on?(near?1:.75):(s%4===0?.3:.12)+(near?.35:0);cx.beginPath();cx.arc(x,y0+l*11,on?(near?4.6:3.2):1.3,0,7);cx.fill()}cx.globalAlpha=1});
};
startCard('Play the room',['Tap a rhythm on the <b>ceiling</b>, the <b>crowd</b> or the <b>floor</b>. The lights learn it and keep it going, so you can let go and listen.','Tap that part again later for a new rhythm. Slide to draw.','Keep a finger still to pull the light out of the room. Let go to bring it back, best of all right on a drop.','There is nothing to miss.']);
window.__lab={get LAY(){return LAY},get hits(){return hits},Call,get pulse(){return pulse},get VH(){return VH}};
