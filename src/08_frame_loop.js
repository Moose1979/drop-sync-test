// lights that travel with you
const L1=add(new THREE.PointLight(0xff7a2a,14,40,2)),L2=add(new THREE.PointLight(0xffffff,6,30,2));add(new THREE.HemisphereLight(0xffffff,0x000000,0.06));
function hitFx(n,g){const f=F(D(gt())+HITZ);const p=f.p.clone().addScaledVector(f.up,n.type==='hat'?2.0:1.2).addScaledVector(f.sd,n.lane===2?0:n.type==='slide'?LANEX(n.to):LANEX(n.lane||0));spark(p,g==='PERFECT'?40:20,7,f.t.clone().negate());wave(D(n.t)+HITZ,n.type==='drop'?4:g==='PERFECT'?2:1.2);if(n.type==='drop')burst=1}
let chargeGlow=0,lastPh=-1,lastBeat=-1,lastHat=-1,lastNow=now(),fov=74,craftLat=0,craftVis=0,dim=0,evDim=0,popT=-99,lastWorld=-1,lastEv=null;
const smooth01=sstep;const C=new THREE.Color(),C2=new THREE.Color();
function frame(){
  const n0=now();pace(n0-lastNow);const dF=Math.min(0.05,(n0-lastNow)/1000);lastNow=n0;
  const t=OPEN?OPEN.t():gt();if(lastT!==-1&&Math.abs(t-lastT)>0.5&&!over)clockJump(lastT,t);if(calibrating())graceT=t+2;if(lead){lead*=Math.exp(-dF);if(lead>-.03)lead=0}const camS=D(t)+lead;const br=inBreak(t),ns=nextSec(t);
  const climb=(ns&&t>=ns.a&&ns.drop-t<4*BAR&&ns.kind==='break')?1-(ns.drop-t)/(4*BAR):0;
  const bp=(((t-T0)/SPB)%1+1)%1;const kick=t<T0?0:(br&&!climb?0.15:1)*Math.exp(-bp*7);
  const sinceDrop=sinceDropF(t);const dropZone=sinceDrop<8*BAR;const ev=evAt(t);const wi=worldAt(t);
  const hit=t<T0?0:Math.exp(-sinceDrop*1.7); // 1 on the drop, gone after a few beats
  // drop: charge from the breakdown sets the fever multiplier
  for(const s of SECS)if(lastT<s.drop&&t>=s.drop&&lastT>0){flash=Math.max(flash,0.12);popT=t;chargeGlow=0;for(let i=0;i<NSP;i++)if(spL[i]>0){spL[i]=0;spP[i*3+1]=9999}burst=1;fovPunch=8;{const cn=notes.find(n=>n.type==='charge'&&n.sec===s);const fr=cn?Math.min(1,cn.heldT/Math.max(0.1,cn.end-cn.t)):0;charge=s.kind==='break'?1+Math.round(2*fr*10)/10:1}const oc=hype>=0.95;if(oc)charge+=0.5;
    show(s.drop===LASTDROP?'FINALE ×'+Math.round(3*charge*10)/10:(oc?'OVERCHARGED · ':'')+'FEVER ×'+Math.round(2*charge*10)/10,'#ffffff',1600)}
  if(ev!==lastEv){if(ev)show(ev.type==='surge'?'SPEED SURGE':'BLACKOUT · PLAY BY EAR','#fff3e2',1400);lastEv=ev}
  const newRoom=wi!==lastWorld;lastWorld=wi;
  {const ph=Math.floor((t-T0)/(8*BAR));if(ph!==lastPh){const st=PHSTAT[lastPh];if(st&&st.tot>=8&&st.miss===0&&st.perf>=0.8*st.tot){litBoost=1;show('PHRASE LIT','#fff3e2',900)}lastPh=ph}}
  litBoost=Math.max(0,litBoost-dF/(8*BAR));
  {const nx=SECS.find(s=>s.drop>t-BAR);const wc=nx&&worldAt(nx.drop+0.01)!==worldAt(nx.drop-0.01);let wv=0;if(nx&&wc){const d=nx.drop-t;wv=d>0?(d<BAR?1-d/BAR:0):Math.max(0,1+d/BAR)}warp+=(wv*wv-warp)*Math.min(1,dF*10)}
  const bi=Math.floor((t-T0)/SPB);if(bi!==lastBeat){lastBeat=bi;if(t>T0&&(!br||climb>0)){wave(camS+HITZ+2,dropZone?2.2:1);if((dropZone&&bi%32===0)||(inFinale(t)&&bi%16===8))rollStart=t}}
  const hi=Math.floor((t-T0)/SPB-0.5);if(hi!==lastHat){lastHat=hi;if(hatsOn(t)){const f=F(camS+HITZ);for(const x of[-1,1])spark(f.p.clone().addScaledVector(f.sd,x*(WID+0.2)).addScaledVector(f.up,0.3),8,4,f.up)}}
  lastT=t;
  const lapse=n=>n.t<graceT||(n.end&&n.end<graceT)?skipNote(n):miss(n);
  if(playing&&!over)for(const n of notes){if(n.t>t)break;if(n.done)continue;if(n.branch&&!n.fork.chosen)continue;
    if(n.type==='hold'){if(n.holding){if(t>n.end+W_OK){held.delete(n.pid);miss(n)}}else if(t-n.t>W_OK)lapse(n);continue}
    if(n.type==='charge'){if(n.holding&&t<n.end)n.heldT+=dF;if(t>n.end+W_OK){if(n.holding){held.delete(n.pid);n.holding=false;award(n,'OK')}else lapse(n)}continue}
    if(n.type==='slide'){if(n.active){if(t>=n.end){const x=ptrX.get(n.pid);held.delete(n.pid);if(x!=null&&laneOf(x)===n.to)award(n,n.startG);else miss(n)}}else if(t-n.t>W_OK)lapse(n);continue}
    if(t-n.t>W_OK){if(n.lane===2&&n.hits)award(n,'OK');else lapse(n)}}
  // palette and blackout
  const P=PALS[wi][br&&(!climb||wi===0||wi===3)?1:0],k=newRoom?1:Math.min(1,dF*3);if(newRoom)comp.cut();scene.environment=(br&&PROBESB[wi])||PROBES[wi];
  cur.fog.lerp(C.set(P.fog),k);cur.bg.lerp(C.set(P.bg),k);cur.hi.lerp(window.__pairHi&&window.__pairHi(wi,C)||C.set(P.hi),k);cur.b.lerp(C.set(P.b),k);
  evDim+=((ev&&ev.type==='blackout'?1:0)-evDim)*Math.min(1,dF*4);const toDrop=ns?ns.drop-t:9;const dark=toDrop>0&&toDrop<SPB/2?Math.min(1,(SPB/2-toDrop)/0.06):0;dim=Math.max(evDim,dark);const energy=0.5+0.5*Math.min(1,hype/0.8);const lit=(1-dim*0.88)*energy*(1+litBoost*0.25);$('vig').style.opacity=Math.max(0,Math.min(1,(0.75-hype)/0.6))*0.85;
  scene.fog.color.copy(cur.fog).multiplyScalar((1+kick*0.6+flash*2)*lit);scene.background.copy(cur.bg).multiplyScalar((1+kick*0.5+flash*3)*lit);scene.fog.density=[0.011,0.011,0.026,0.016,0.013][wi]*(br&&!climb?0.7:1);
  // fly mode
  const flying=false;craftVis+=((flying?1:0)-craftVis)*Math.min(1,dF*3);
  if(flying){const target=(steerX/innerWidth-0.5)*2*4.2;craftLat+=(target-craftLat)*Math.min(1,dF*8)}else craftLat*=Math.pow(0.1,dF);
  // camera
  const f0=F(camS),fl=F(camS+26);
  let roll=0;const rk=(t-rollStart)/(2*SPB);if(rk>=0&&rk<=1)roll=smooth01(rk)*Math.PI*2;
  cam.position.copy(f0.p).addScaledVector(f0.up,2.4+craftVis*0.6).addScaledVector(f0.sd,craftLat*0.45);if(dropZone){cam.position.addScaledVector(f0.sd,(Math.random()-0.5)*0.12*kick).addScaledVector(f0.up,(Math.random()-0.5)*0.12*kick)}
  cam.up.copy(f0.up).applyAxisAngle(f0.t,roll-craftLat*0.03);cam.lookAt(fl.p.clone().addScaledVector(fl.up,1.0).addScaledVector(fl.sd,craftLat*0.3));
  fovPunch*=0.88;const tf=74+fovPunch-climb*14+(dropZone?6:0)+(ev&&ev.type==='surge'?14:0)+(mult-1)*3+warp*26;fov+=(tf-fov)*Math.min(1,dF*6);cam.fov=fov-kick*(dropZone?2.2:1.1);cam.updateProjectionMatrix();
  {const a=F(camS+16);L1.color.copy(cur.hi);L1.position.copy(a.p).addScaledVector(a.up,9).addScaledVector(a.sd,8);L1.intensity=(5+kick*8)*lit;const c=F(camS+34);L2.position.copy(c.p).addScaledVector(c.up,6).addScaledVector(c.sd,-5);L2.intensity=(6+hit*22+chargeGlow*26)*lit}
  // shared light levels for the finishes
  FX.uHi.value.copy(cur.hi);FX.uB.value.copy(cur.b);FX.uKick.value=kick;FX.uBeat.value=(t-T0)/SPB;FX.uT.value=t;FX.uLit.value=lit;FX.uPunch.value=Math.min(1,flash*2+kick*(dropZone?0.3:0.1));
  FX.uBob.value+=((br&&!climb?0.15:Math.min(1.25,0.35+hype*0.5+(dropZone?0.4:0)))-FX.uBob.value)*Math.min(1,dF*3);
  // slow moods: sun and gold rise through a breakdown and vanish on the drop, fire burns for the 8 bars after it
  {const up=(u,v,a,b)=>{u.value=newRoom?v:u.value+(v-u.value)*Math.min(1,dF*(v>u.value?a:b))},mood=br?1:0;up(RM.uSun,wi===0?mood:0,1.1,9);up(RM.uGold,wi===3?mood:0,1.3,14);up(RM.uFire,dropZone?Math.min(1,(8*BAR-sinceDrop)/BAR):0,30,4);
   RM.uCharge.value=chargeGlow;RM.uHat.value=Math.floor((t-T0)/SPB-0.5)&1;RM.uAge.value=Math.min(99,sinceDrop);RM.uPl.value=dropZone?sinceDrop%(4*BAR):99}
  // surfaces are lit by the room's own HDR probe, which breathes with its lamps
  {const e=(br&&!climb?.75:1.1+1.5*kick+1.8*hit)*lit;for(const m of PBRS)m.envMapIntensity=m.userData.env*e;TRAVEL.value=comp.travel=camS;comp.still=wi===3?1:0;comp.mist=(br&&!climb?.6:.9+.5*hit);comp.exposure=1.5*(1+.16*hit*(1-dim))}
  // which fork is in view
  const FK=TURNS.find(T=>T.fork&&T.s0>camS-90&&T.s0<camS+220);
  // track
  const s0=Math.floor(camS/TS)*TS-4*TS;railGlowM.color.copy(cur.b).multiplyScalar((1.05+kick*1.1+gateFlash)*(dim>0.5?kick*1.5:1));
  for(let i=0;i<NT;i++){const s=s0+i*TS;if(FK&&!FK.chosen&&s>FK.s0){tiles.setMatrixAt(i,HIDE);rails.setMatrixAt(i*2,HIDE);rails.setMatrixAt(i*2+1,HIDE);railGlow.setMatrixAt(i*2,HIDE);railGlow.setMatrixAt(i*2+1,HIDE);continue}
    const f=F(s);place(tiles,i,f,null,[1,1,1]);for(const x of[0,1]){const sg=x?1:-1;place(rails,i*2+x,f,[sg*(WID+0.17),0.1],[1,1,1]);place(railGlow,i*2+x,f,[sg*(WID+0.17),0.235],[.085,.05,TS*1.08])}}
  tiles.instanceMatrix.needsUpdate=rails.instanceMatrix.needsUpdate=railGlow.instanceMatrix.needsUpdate=true;
  // ghost branches at a fork
  for(let g=0;g<2;g++){const dir=g?1:-1;const show=FK&&(!FK.chosen||FK.dir!==dir);let op=1;if(FK&&FK.chosen)op=Math.max(0,1-(camS-FK.s0+30)/50);ghostM[g].opacity=op;ghostRail[g].material.opacity=op;
    for(let i=0;i<NG;i++){if(!show||op<=0){ghosts[g].setMatrixAt(i,HIDE);ghostRail[g].setMatrixAt(i*2,HIDE);ghostRail[g].setMatrixAt(i*2+1,HIDE);continue}
      const s=FK.s0+i*1.6;const f=FG(s,FK,FK.chosen?dir-FK.dir:dir);place(ghosts[g],i,f,null,[1,1,1.3]);place(ghostRail[g],i*2,f,[-(WID+0.15),0.2],[1,1,1.5]);place(ghostRail[g],i*2+1,f,[WID+0.15,0.2],[1,1,1.5])}
    ghosts[g].instanceMatrix.needsUpdate=ghostRail[g].instanceMatrix.needsUpdate=true}
  // beat lines
  {let j=0;for(let b=Math.max(0,bi-2);j<NB;b++){const bt=T0+b*SPB;const s=D(bt)+HITZ;if(s>camS+170)break;if(FK&&!FK.chosen&&s>FK.s0)break;const f=F(s);place(beatL,j,f,[0,0.08],[1,1,1]);
      const bar=b%4===0;const ib=inBreak(bt)&&!(nextSec(bt)&&nextSec(bt).drop-bt<2*BAR);C.copy(bar?C.set(0xffffff):cur.hi).multiplyScalar((ib?0.15:bar?1.6:0.8)*(1-dim*0.95));beatL.setColorAt(j,C);j++}
    for(;j<NB;j++)beatL.setMatrixAt(j,HIDE);beatL.instanceMatrix.needsUpdate=true;beatL.instanceColor.needsUpdate=true}
  // ---- world 0: tunnel rings and shards
  const w0=false,w1=wi===0,w2=false;
  {let j=0;if(w0){const step=climb>0?SPB:2*SPB;const r0=Math.floor((t-T0)/step)-1;
    for(let r=r0;j<NR;r++){const rt=T0+r*step;const s=D(rt)+HITZ;if(s>camS+190)break;const rb=inBreak(rt);const rc=rb&&nextSec(rt)&&nextSec(rt).drop-rt<4*BAR;
      let sc=(rb&&!rc)?0:1;if(rc)sc=0.78;const f=F(s);const pul=1+kick*0.06*(dropZone?2:1);const spin=r*0.2+(dropZone?t*0.8:0);
      place(rings,j,f,[0,2.4],[sc*pul,sc*pul,sc],spin);place(ringG,j,f,[0,2.4],[sc*pul,sc*pul,sc],spin);
      C.copy(r%4===0||litBoost>0.3?C.set(0xffffff):cur.hi).multiplyScalar((0.8+kick*1.2+flash+litBoost*0.8)*(1-dim*0.9)*energy);ringG.setColorAt(j,C);j++}}
    for(;j<NR;j++){rings.setMatrixAt(j,HIDE);ringG.setMatrixAt(j,HIDE)}rings.instanceMatrix.needsUpdate=ringG.instanceMatrix.needsUpdate=ringG.instanceColor.needsUpdate=true}
  burst*=Math.pow(0.35,dF);
  for(let k2=0;k2<NSH;k2++){const d=shD[k2];if(d.s<camS-10)d.s+=240;if(!w0&&!w2){shards[k2%3].setMatrixAt(Math.floor(k2/3),HIDE);continue}const f=F(d.s);d.r[0]+=dF*(d.w+kick*0.5)*(0.4+hype*1.6);d.r[1]+=dF*d.w*0.7*(0.4+hype*1.6);
    const out=1+burst*1.6;const sc=d.sc*(br&&!climb?1.6:1)*(1+kick*0.08)*(w2?0.6:1);_q.setFromEuler(new THREE.Euler(d.r[0],d.r[1],d.r[2]));
    _v.copy(f.p).addScaledVector(f.sd,d.x*out).addScaledVector(f.up,(w2?d.y+12:d.y)*out+(br&&!climb?Math.sin(t*0.4+k2)*3:0));_s.setScalar(sc);_m.compose(_v,_q,_s);shards[k2%3].setMatrixAt(Math.floor(k2/3),_m)}
  shards.forEach(m=>m.instanceMatrix.needsUpdate=true);
  // ---- the hall's light portals, one per beat
  {let j=0;if(w1){const r0=Math.floor((t-T0)/SPB/2)*2-2;for(let r=r0;j<NFR*6;r+=2){ // every second beat
      const rt=T0+r*SPB;const s=D(rt)+HITZ;if(s>camS+190)break;const f=F(s);const rb=inBreak(rt)&&!(nextSec(rt)&&nextSec(rt).drop-rt<4*BAR);const big=r%4===0?1.35:1;
      C.copy(r%4===0?cur.b:cur.hi).multiplyScalar((rb?0.12:0.45+kick*0.9+flash+litBoost*0.6)*big*(1-dim*0.92)*energy);const w=Math.max(.34*big,(s-camS)*.0042),dpt=.3;
      for(const [x,y,a,b2] of[[0,HH,2*HW,w],[-HW,HH/2,w,HH],[HW,HH/2,w,HH]]){place(frames,j,f,[x,y-.4],[a,b2,dpt]);frames.setColorAt(j,C);j++}}}
    for(;j<NFR*6;j++)frames.setMatrixAt(j,HIDE);frames.instanceMatrix.needsUpdate=true;frames.instanceColor.needsUpdate=true}
  // ---- world 2: the sea of light
  sea.visible=w2;halo.visible=w2;if(w2){const fc=F(camS);const gx=Math.round(fc.p.x/GS)*GS,gz=Math.round(fc.p.z/GS)*GS;const by=fc.p.y-9;let i=0;
    for(let a=0;a<GN;a++)for(let b=0;b<GN;b++){const x=gx+(b-GN/2)*GS,z=gz-a*GS-GS*3;const r=Math.hypot(x-fc.p.x,z-fc.p.z);seaP[i++]=x;const amp=0.4+hype*1.1;seaP[i++]=by+(Math.sin(x*0.15+t*1.2)*0.8+Math.sin(z*0.11-t)*0.8)*amp+kick*1.6*amp*Math.exp(-r*0.02)*Math.sin(r*0.25-t*6);seaP[i++]=z}
    seaG.attributes.position.needsUpdate=true;seaM.color.copy(cur.b);seaM.opacity=(0.5+0.4*kick)*(1-dim*0.85);seaM.size=0.7+kick*0.4;
    const fh=F(camS+330);halo.position.copy(fh.p).addScaledVector(fh.up,20);halo.lookAt(cam.position);halo.scale.setScalar(1+kick*0.04+flash*0.3);haloM.color.copy(cur.hi);haloM.opacity=(0.5+0.4*kick)*(1-dim*0.9)}
  // V1 skyline: one tower per beat on each side, height = the song's energy at that moment
  sky.visible=false;if(0){let j=0;const ox=w1?30:w2?22:20;for(let b=Math.max(0,bi-4);j<NSK-1;b++){const bt=T0+b*SPB;const s=D(bt)+HITZ;if(s>camS+230)break;if(s<camS-10)continue;const f=F(s);
      const e=Math.max(0,Math.min(1,(eAt(bt)-0.6)/0.48));const h=2+46*Math.pow(e,1.5)*(1+(b%4===0?0.15:0)+ (Math.abs(bt-t)<SPB?kick*0.15:0));const by=w2?-9:-7;
      for(const sg of[-1,1]){if(j>=NSK)break;place(sky,j,f,[sg*(ox+(b*7%5)*3),by],[1,h,1]);C.copy(cur.hi).lerp(C2.copy(cur.b),e*0.6).multiplyScalar((0.35+0.9*e)*lit*(1+litBoost*0.5));sky.setColorAt(j,C);j++}}
    for(;j<NSK;j++)sky.setMatrixAt(j,HIDE);sky.instanceMatrix.needsUpdate=true;sky.instanceColor.needsUpdate=true}
  // V2 paint
  {let j=0;for(const p of PAINT){if(p.s<camS-8||p.s>camS+200)continue;if(j>=NPA)break;place(paint,j,F(p.s),[LANEX(p.lane),0.075],[p.lane===2?2.6:1,1,1]);C.copy(cur.b).multiplyScalar(0.55*lit+litBoost*0.4);paint.setColorAt(j,C);j++}
    for(;j<NPA;j++)paint.setMatrixAt(j,HIDE);paint.instanceMatrix.needsUpdate=true;paint.instanceColor.needsUpdate=true}
  // G3 speed streaks (your multiplier) and the warp into a new world
  {const sp=Math.max((mult-1)/3*0.5,ev&&ev.type==='surge'?0.6:0,warp);stM.opacity=sp*0.8;stM.color.copy(cur.b);const len=2+sp*9+warp*30;
    for(let i=0;i<NST;i++){const d=stD[i];d.z+=dF*(40+sp*120)*d.v;if(d.z>2)d.z=-60;const k=i*6;stP[k]=d.x;stP[k+1]=d.y;stP[k+2]=d.z;stP[k+3]=d.x;stP[k+4]=d.y;stP[k+5]=d.z-len}stG.attributes.position.needsUpdate=true;streaks.visible=sp>0.02}
  // lane targets
  {const f=F(camS+HITZ);for(const l of[0,1]){laneFlash[l]*=0.82;const m=laneTgt[l];m.position.copy(f.p).addScaledVector(f.up,1.2).addScaledVector(f.sd,LANEX(l));_back.copy(f.t).negate();m.quaternion.setFromRotationMatrix(_m.makeBasis(f.sd,f.up,_back));laneTgtM[l].color.copy(cur.b);laneTgtM[l].opacity=0.5+0.25*kick+laneFlash[l]*0.6;m.scale.setScalar(1+laneFlash[l]*0.25)}}
  // the charge: light gathers toward the centre while you hold, the room swells
  {const cn=notes.find(n=>n.type==='charge'&&!n.done&&t>=n.t-0.2&&t<=n.end+0.3);chargeGlow+=(((cn&&cn.holding)?Math.min(1,cn.heldT/Math.max(0.1,cn.end-cn.t)):0)-chargeGlow)*Math.min(1,dF*3);
   if(cn&&cn.holding){const fc2=F(camS+HITZ+6);const c0=fc2.p.clone().addScaledVector(fc2.up,3.6);for(let q=0;q<4+chargeGlow*7;q++){const i=spI++%NSP;const a=Math.random()*Math.PI*2,r=5+Math.random()*4;const p=c0.clone().addScaledVector(fc2.sd,Math.cos(a)*r).addScaledVector(fc2.up,Math.sin(a)*r*0.8);
     spP[i*3]=p.x;spP[i*3+1]=p.y;spP[i*3+2]=p.z;const v=c0.clone().sub(p).multiplyScalar(1.25+chargeGlow*.8);v.addScaledVector(fc2.sd,-Math.sin(a)*r*.9).addScaledVector(fc2.up,Math.cos(a)*r*.75);spV[i*3]=v.x;spV[i*3+1]=v.y+3;spV[i*3+2]=v.z;spL[i]=0.9}
     gateFlash=Math.max(gateFlash,0.25+chargeGlow*0.6)}
   const vis=chargeGlow>.01;chargeCore.visible=chargeCore2.visible=vis;if(vis){const fc3=F(camS+HITZ+10);chargeCore.position.copy(fc3.p).addScaledVector(fc3.up,wi===3?2.6:3.9);chargeCore2.position.copy(chargeCore.position);coreM.color.copy(cur.b).multiplyScalar(1.2+chargeGlow*2.5);coreM.opacity=Math.min(1,.25+chargeGlow);const s=1+chargeGlow*(wi===3?.7:wi===0?1.5:2.6)+Math.sin(t*22)*.12*chargeGlow;chargeCore.scale.set(s*1.3,s*1.3,1);chargeCore2.scale.set(s*9*chargeGlow+.01,s*.55,1)}}
  // club worlds follow you
  {const hatPh=(((Math.floor((t-T0)/SPB-0.5))%2)+2)%2===0;const st={br:!!(br&&!climb),drop:dropZone||inFinale(t),build:climb,kick,dF,hi:cur.hi,b:cur.b,lit,hatPh,hit,brk:br,sun:RM.uSun.value,fire:RM.uFire.value,gold:RM.uGold.value,charge:chargeGlow,age:sinceDrop};const fc=F(camS);
   ROOMS.forEach((Cl,i)=>{const on=wi===i;Cl.root.visible=on;if(!on)return;Cl.root.position.copy(fc.p);_back.copy(fc.t).negate();Cl.root.quaternion.setFromRotationMatrix(_m.makeBasis(fc.sd,fc.up,_back));Cl.scroll.position.z=((camS%Cl.P)+Cl.P)%Cl.P;Cl.update(st)})}
  // the metal track mirrors that room: same place, same scroll, same light levels
  {const u=metalU,fc=F(camS),quiet=br&&!climb;_back.copy(fc.t).negate();u.uRoom.value.makeBasis(fc.sd,fc.up,_back).setPosition(fc.p).invert();u.uCam.value.copy(cam.position).applyMatrix4(u.uRoom.value);
   u.uW.value=wi;u.uScroll.value=ROOMS[wi].scroll.position.z;u.uS0.value=((Math.round(s0/TS)%64)+64)%64;u.uPulse.value=quiet||t<T0?1:Math.min(1,bp*1.15);
   for(let i=0;i<NBEND;i++){_v.copy(F(camS+i*7).p).applyMatrix4(u.uRoom.value);u.uBend.value[i].set(_v.x,_v.y)}u.uWall.value=FLOORW[wi]/2-1.2;u.uFork.value=FK&&!FK.chosen?FK.s0-camS-6:999;
   floorR.position.copy(fc.p).addScaledVector(fc.up,-0.44).addScaledVector(fc.t,72);floorR.quaternion.copy(ROOMS[wi].root.quaternion);floorR.scale.set(FLOORW[wi],1,190);u.uStep.value=CLUB[0].step||0.6;u.uHit.value=sinceDrop;
   if(wi===0){const r=Math.ceil((t-T0)/SPB/2)*2,a=D(T0+r*SPB),b=D(T0+(r+2)*SPB);u.uFr.value.set(Math.max(4,b-a),-(a+HITZ-camS)-u.uScroll.value)}
   u.uHi.value.copy(cur.hi);u.uB.value.copy(cur.b);u.uLit.value=lit;u.uLamp.value=(quiet?0.35:0.65+0.95*kick+.8*hit)*lit*(1+flash);u.uRail.value=(0.5+0.6*kick+gateFlash*0.5)*lit}
  // lasers
  laserBoost=Math.max(0,laserBoost-dF/(2*BAR));const las=Math.max(inFinale(t)?0.9:0,dropZone?Math.max(0.5,1-sinceDrop/(8*BAR)):0,laserBoost,climb*0.3,w1&&!br?0.25:0)*(1-dim);
  {const ff=F(camS+260);laserM.color.copy(cur.b);laserM.opacity=las*(0.35+0.25*kick);farGlowM.color.copy(cur.hi);farGlowM.opacity=(0.25+las*0.5+flash)*(1-dim*0.8);farGlow.position.copy(ff.p).addScaledVector(ff.up,8);farGlow.scale.setScalar(160+kick*40+flash*200);
    for(let i=0;i<NL;i++){const a=i/NL*Math.PI*2+t*0.3;const dir=new THREE.Vector3().addScaledVector(ff.sd,Math.cos(a)).addScaledVector(ff.up,Math.sin(a)).addScaledVector(ff.t,-0.45).normalize();
      _q.setFromUnitVectors(_U,dir);_v.copy(ff.p).addScaledVector(ff.up,8).addScaledVector(dir,350);_s.set(1,las>0.01?1:0,1);_m.compose(_v,_q,_s);lasers.setMatrixAt(i,_m)}lasers.instanceMatrix.needsUpdate=true}
  stars.visible=false;
  for(let i=0;i<NSP;i++){if(spL[i]<=0)continue;spL[i]-=dF*1.6;spP[i*3]+=spV[i*3]*dF;spP[i*3+1]+=spV[i*3+1]*dF;spP[i*3+2]+=spV[i*3+2]*dF;spV[i*3+1]-=6*dF;if(spL[i]<=0)spP[i*3+1]=9999}
  for(let i=0;i<NSP;i++){const k=i*6,q=i*3,on=spL[i]>0,l=on?.055*Math.min(1,spL[i]*2):0;tlP[k]=spP[q];tlP[k+1]=spP[q+1];tlP[k+2]=spP[q+2];tlP[k+3]=spP[q]-spV[q]*l;tlP[k+4]=spP[q+1]-spV[q+1]*l;tlP[k+5]=spP[q+2]-spV[q+2]*l}tlG.attributes.position.needsUpdate=true;tails.material.color.copy(cur.b);
  spG.attributes.position.needsUpdate=true;spM.color.copy(cur.b);
  for(const w of waves){if(w.life<=0){w.r.visible=false;continue}w.life-=dF*2.2;const f=F(w.s);_m.makeBasis(f.sd,f.t,f.up);_q.setFromRotationMatrix(_m);_v.copy(f.p).addScaledVector(f.up,0.12);const sc=1+(1-w.life)*3.5*w.str;_s.set(sc,sc,1);w.r.matrix.compose(_v,_q,_s);w.r.matrixWorldNeedsUpdate=true;
    w.m.color.copy(cur.b);w.m.opacity=Math.max(0,w.life)**2*0.4*(dim>0.5?1.3:1)}
  // the track plunges at a drop: keep the tap targets visible through the crest
  {const solid=!(toDrop>0&&toDrop<SPB);for(const m of[...laneTgtM,gateM,dropN.children[1].material])m.depthTest=solid}
  // the hit line
  {const f=F(camS+HITZ);gate.position.copy(f.p);_back.copy(f.t).negate();gate.quaternion.setFromRotationMatrix(_m.makeBasis(f.sd,f.up,_back));gateFlash*=0.85;gateM.color.copy(cur.b).lerp(C.set(0xffffff),0.5);gateM.opacity=0.45+0.3*kick+gateFlash*0.5;gate.scale.setScalar(1+gateFlash*0.15)}
  // craft and orbs
  craft.visible=craftVis>0.02;if(craft.visible){const f=F(camS+7);craft.position.copy(f.p).addScaledVector(f.up,1.1+Math.sin(t*2)*0.08).addScaledVector(f.sd,craftLat);_back.copy(f.t).negate();craft.quaternion.setFromRotationMatrix(_m.makeBasis(f.sd,f.up,_back));craft.rotateZ(-(craftLat-(craft.userData.pl||0))*4);craft.userData.pl=craftLat;craft.scale.setScalar(craftVis)}
  {let j=0;for(const o of ORBS){if(o.t<t-0.6)continue;if(o.t>t+3)break;if(!o.got&&!o.gone&&t>=o.t){if(Math.abs(o.lat-craftLat)<1.4){o.got=true;o.b.got++;const f=F(camS+7);spark(f.p.clone().addScaledVector(f.sd,o.lat).addScaledVector(f.up,1.1),24,5);gateFlash=0.5}else o.gone=true}
      if(o.got||j>=OP)continue;const g=orbPool[j++];g.visible=true;const f=F(D(o.t)+7);g.position.copy(f.p).addScaledVector(f.sd,o.lat).addScaledVector(f.up,1.1);g.material.color.copy(cur.b);g.material.opacity=o.gone?0.25:0.95;g.scale.setScalar(1.6+kick*0.5)}
    for(;j<OP;j++)orbPool[j].visible=false}
  // notes
  {let nr=0;const NT8=metalU.uNt.value;const mirror=(p,w)=>{if(nr<NREF){const v=NT8[nr++];_v.copy(p).applyMatrix4(metalU.uRoom.value);v.set(_v.x,_v.y,_v.z,w)}};if(chargeGlow>.02)mirror(chargeCore.position,chargeGlow*2.2);let ki=0,hj=0,tj=0,bj=0,lj=0;dropN.visible=false;forkSign.visible=false;const nf=1-evDim*0.7;
    const kickAt=(f,x,near,missed,col)=>{if(ki>=KP)return;const g=kickPool[ki++];g.visible=true;g.position.copy(f.p).addScaledVector(f.up,1.2).addScaledVector(f.sd,x);g.quaternion.copy(_q);g.scale.setScalar((missed?0.55:0.8+(1-near)*0.15));g.userData.cm.color.copy(missed?C.set(0x401008):col).multiplyScalar(missed?1:(0.7+near*0.8)*nf);if(!missed)mirror(g.position,(.5+.5*near)*nf)};
    const bead=(f,x,y,col,sc)=>{if(bj>=NBD)return;place(beads,bj,f,[x,y],[sc,sc,sc]);beads.setColorAt(bj,col);bj++};
    for(const n of notes){const tEnd=n.end||n.t;if(tEnd<t-0.3)continue;if(n.t>t+3.2)break;if(n.res==='SKIP')continue;if(n.done&&n.res!=='MISS')continue;if(n.branch&&!n.fork.chosen)continue;const s=D(n.t)+HITZ;const f=F(s);_back.copy(f.t).negate();_q.setFromRotationMatrix(_m.makeBasis(f.sd,f.up,_back));
      const near=Math.max(0,Math.min(1,1-(n.t-t)/2.5));const missed=n.res==='MISS';
      let x=LANEX(n.lane);if(n.move&&!missed){const k=sstep(near*1.4-0.4);x=LANEX(1-n.lane)*(1-k)+LANEX(n.lane)*k}
      if(n.type==='kick'){if(n.lane===2){if(n.t>=t-0.05||missed){kickAt(f,LANEX(0),near,missed,cur.hi);kickAt(f,LANEX(1),near,missed,cur.hi);if(lj<8){place(links,lj,f,[0,1.2],[.36,.07,.07]);links.setColorAt(lj,C.copy(cur.b).multiplyScalar(nf));lj++}}}else kickAt(f,x,near,missed,cur.hi)}
      else if(n.type==='hat'&&hj<HP){const g=hatPool[hj++];g.visible=true;g.position.copy(f.p).addScaledVector(f.up,1.9).addScaledVector(f.sd,x);g.quaternion.copy(_q);g.rotateY(t*4);g.scale.setScalar(missed?0.5:0.9);g.userData.m.color.copy(missed?C.set(0x402010):C.set(0xffffff));g.userData.m.opacity=nf;if(!missed)mirror(g.position,.45*nf)}
      else if(n.type==='slide'){const on=n.active?1.6:1;for(let k=0;k<=14;k++){const tt=n.t+(n.end-n.t)*k/14;if(tt<t-0.05)continue;const ff=F(D(tt)+HITZ);const xx=LANEX(n.lane)+(LANEX(n.to)-LANEX(n.lane))*sstep(k/14);bead(ff,xx,1.2,C.copy(missed?C2.set(0x401008):cur.b).multiplyScalar(1.6*on*nf),k===0||k===14?2.4:1.3)}}
      else if(n.type==='hold'){const on=n.holding?1.8:1;for(let k=0;k<=20;k++){const tt=n.t+(n.end-n.t)*k/20;if(tt<t-0.05)continue;const ff=F(D(tt)+HITZ);bead(ff,LANEX(0),1.2,C.copy(cur.b).multiplyScalar(1.6*on*nf),k===0?2.4:1.3);bead(ff,LANEX(1),1.2,C.copy(cur.b).multiplyScalar(1.6*on*nf),k===0?2.4:1.3)}
        const fe=F(D(n.end)+HITZ);dropN.visible=true;dropN.position.copy(fe.p).addScaledVector(fe.up,1.8);_back.copy(fe.t).negate();dropN.quaternion.setFromRotationMatrix(_m.makeBasis(fe.sd,fe.up,_back));dropN.scale.setScalar(1+0.1*kick+(n.holding?0.2:0))}
      else if(n.type==='turn'&&tj<TP){const g=turnPool[tj++];g.visible=true;g.position.copy(f.p).addScaledVector(f.up,1.6);g.quaternion.copy(_q);g.userData.a.scale.set(n.turn.dir*1.3,1.3,1);g.userData.a.position.x=-n.turn.dir*0.8;g.userData.mats.forEach((m,q)=>{m.color.copy(missed?C.set(0x401008):cur.b);m.opacity=(0.5+0.5*((((t-T0)/SPB*3-q)%1+1)%1<0.5?1:0.4))*nf})}
      else if(n.type==='fork'){forkSign.visible=true;forkSign.position.copy(f.p).addScaledVector(f.up,2.9);forkSign.quaternion.copy(_q);forkSign.scale.setScalar(1.3+kick*0.1)}
      else if(n.type==='drop'){dropN.visible=true;dropN.position.copy(f.p).addScaledVector(f.up,1.8);dropN.quaternion.copy(_q);dropN.scale.setScalar(1+0.1*kick)}}
    for(;nr<NREF;nr++)NT8[nr].w=0;for(;ki<KP;ki++)kickPool[ki].visible=false;for(;hj<HP;hj++)hatPool[hj].visible=false;for(;tj<TP;tj++)turnPool[tj].visible=false;
    for(;bj<NBD;bj++)beads.setMatrixAt(bj,HIDE);for(;lj<8;lj++)links.setMatrixAt(lj,HIDE);beads.instanceMatrix.needsUpdate=beads.instanceColor.needsUpdate=links.instanceMatrix.needsUpdate=links.instanceColor.needsUpdate=true}
  // screen flash and climb strobe
  flash*=Math.pow(0.08,dF);let strobe=0;if(climb>0){const div=climb>0.75?4:climb>0.5?2:1;strobe=((((t-T0)/(SPB/div))%1)<0.15)?0.05+0.1*climb:0}
  $('strobe').style.opacity=dark?0:Math.max(Math.min(0.4,flash*0.8)+strobe,t>=popT&&t-popT<0.09?0.7*(1-(t-popT)/0.09):0);
  comp.strength=(0.42+0.22*kick*(dropZone?1.4:1)+0.3*flash+0.5*chargeGlow)*(1-dim*0.3);
  // cue line
  {let txt='',pct=0;const fork=TURNS.find(T=>T.fork&&!T.chosen&&T.t>t&&T.t-t<2*BAR);
    if(fork){txt='◀ EASY  ·  FORK  ·  HARD ×2 ▶'}
    else if(notes.some(n=>n.type==='hold'&&!n.done&&n.t-t<2*BAR&&n.end>t)){const h=notes.find(n=>n.type==='hold'&&!n.done&&n.t-t<2*BAR&&n.end>t);txt=h.holding?'HOLD… RELEASE ON THE DROP':'HOLD BOTH THUMBS · RELEASE ON THE DROP';pct=h.holding?100*(t-h.t)/(h.end-h.t):0}
    else if(br){const cn=notes.find(n=>n.type==='charge'&&n.sec===br);const fr=cn?Math.min(1,cn.heldT/Math.max(0.1,cn.end-cn.t)):0;txt=cn&&cn.holding?'CHARGING '+Math.round(fr*100)+'% · RELEASE ON THE DROP':(t<(cn?cn.t:0)-1.2*BAR?'BREAKDOWN · RIDE THE BEAT':t<(cn?cn.t:0)?'GET READY TO HOLD':'HOLD TO CHARGE THE DROP');pct=fr*100}
    else if(ev){txt=ev.type==='surge'?'SPEED SURGE':'BLACKOUT';pct=100*(t-ev.a)/(ev.b-ev.a)}
    $('cuet').textContent=txt;$('cueb').style.width=pct+'%';$('cue').style.opacity=txt?1:0}
  comp.render();requestAnimationFrame(frame);
}
const gateM=hot(new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.8}));const gate=add(new THREE.Group());
gate.add(mkInst(BOX,gateM,[[0,0.1,0,WID*2+0.6,0.1,0.1],[-WID-0.3,0.5,0,0.08,0.9,0.08],[WID+0.3,0.5,0,0.08,0.9,0.08]]));
function onSongLoaded(){dropS=SECS.map(b=>({s0:D(b.drop-8*BAR),s1:D(b.drop)}));lastT=-1;lastBeat=-1;lastHat=-1;lastPh=-1;flash=Math.max(flash,0.5);fovPunch=10}
// one HDR light probe per room, captured from its own fixtures at true brightness, filtered for every roughness
const probes=(k,which)=>{const pm=new THREE.PMREMGenerator(renderer);const out=ROOMS.map((Rm,i)=>{if(!which.includes(i))return null;const P=PALS[i][k],s=new THREE.Scene(),hidden=[];const hi=new THREE.Color(P.hi),b=new THREE.Color(P.b);
  FX.uHi.value.copy(hi);FX.uB.value.copy(b);FX.uKick.value=.5;RM.uSun.value=k&&i===0?1:0;RM.uGold.value=k&&i===3?1:0;RM.uFire.value=0;Rm.update({brk:!!k,sun:RM.uSun.value,gold:RM.uGold.value,fire:0,charge:0,age:99,br:false,drop:false,build:0,kick:.5,dF:0,hi,b,lit:1,hatPh:true,hit:0});
  s.fog=new THREE.FogExp2(P.fog,.006);s.background=new THREE.Color(P.fog).multiplyScalar(.2).lerp(b,.05);
  Rm.root.traverse(o=>{if(o.isLineSegments||(o.material&&o.material.isMeshStandardMaterial)||o===Rm.crowd){if(o.visible){o.visible=false;hidden.push(o)}}});
  if(i===0)for(let q=0;q<5;q++)s.add(mkInst(BOX,new THREE.MeshBasicMaterial({color:hi.clone().multiplyScalar(k?.5:1.4)}),[[0,9,4-q*14,21,.3,.3],[-10.6,3,4-q*14,.3,13,.3],[10.6,3,4-q*14,.3,13,.3]]));
  Rm.root.visible=true;Rm.root.position.set(0,-3.5,0);s.add(Rm.root);const tx=pm.fromScene(s,.01,.1,400).texture;Rm.root.position.set(0,0,0);Rm.root.visible=false;hidden.forEach(o=>o.visible=true);scene.add(Rm.root);return tx});pm.dispose();return out};
const PROBES=probes(0,[0,1,2,3,4]),PROBESB=probes(1,[0,3]); // the hall and the mirror-ball room also have a breakdown light
// compile everything now, so no room stutters the first time a drop opens it
scene.environment=PROBES[0];renderer.setRenderTarget(comp.main);renderer.compile(scene,cam);renderer.setRenderTarget(null);
window.__sceneReady=true;
$('load').remove();hud();requestAnimationFrame(frame);
