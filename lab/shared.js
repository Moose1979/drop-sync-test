
// ================= lab: what both prototypes share =================
// LAB is how a prototype talks to the engine: how lit the room is, what makes it pulse, what happens on a drop
const LAB={party:false,energy:.6,bob:.6,hold:0,flare:false,k:(l,kick)=>kick,cue:()=>'',reset(){},drop(){},tick(){},end(){}};
const cv=$('lab'),cx=cv.getContext('2d');let VW=0,VH=0; // VH = height above the player bar
const fitLab=()=>{const d=Math.min(2,devicePixelRatio||1);VW=innerWidth;VH=innerHeight-$('bar').offsetHeight;cv.width=VW*d;cv.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0)};
fitLab();addEventListener('resize',fitLab);if(window.ResizeObserver)new ResizeObserver(fitLab).observe($('bar'));
// a second colour for each room, for lights that must stand apart from it
const ACCENT=[0x38b8ff,0x2aa4ff,0xa8ff30,0x4a78ff,0xffa62e].map(c=>new THREE.Color(c));
const beatAt=t=>(t-T0)/SPB;
const css=(c,a=1)=>{const f=v=>Math.round(255*Math.pow(Math.min(1,Math.max(0,v)),1/2.2));return `rgba(${f(c.r)},${f(c.g)},${f(c.b)},${a})`};
// a soft glow in any colour, drawn once per colour and reused
const glowOf=(()=>{const m=new Map();return key=>{key=key.replace(/\d+(?=,)/g,v=>Math.min(255,Math.round(v/16)*16)); // near-identical colours share one picture, or a colour fade paints a new one every frame
  let c=m.get(key);if(!c){if(m.size>60)m.clear();c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);for(let i=0;i<=8;i++){const r=i/8;g.addColorStop(r,key.replace(/[\d.]+\)$/,(Math.exp(-r*r*4)*(1-r*r)).toFixed(3)+')'))}x.fillStyle=g;x.fillRect(0,0,64,64);m.set(key,c)}return c}})();
const pill=(x,y,w,h,r)=>{cx.beginPath();cx.roundRect?cx.roundRect(x,y,w,h,r):cx.rect(x,y,w,h)};
// a quiet part that ends in a drop, if we are in one
const quietPart=t=>OPEN?undefined:SECS.find(s=>t>=s.a&&t<s.drop);

// ---- "Call it": hold when you feel the drop coming, let go when it lands
const Call={on:false,id:null,at:0,res:null,pend:null,list:[],
  open(t){return !!quietPart(t)||this.on},
  press(id,t){this.on=true;this.id=id;this.at=t},
  release(t){if(!this.on)return;this.on=false;this.id=null;const s=SECS.reduce((m,s)=>Math.abs(s.drop-t)<Math.abs(m.drop-t)?s:m,SECS[0]);if(!s)return;const d=t-s.drop,a=Math.abs(d);
    if(a>1.6){if(d<0)show('NOT YET','#d8c4aa',700);return}
    const q=a<=.12?3:a<=.35?2:1,r={q,d,sec:s};this.list.push(r);if(d<0)this.pend=r;else{this.pend=null;LAB.called(r)}},
  // on the drop: true if a call made just before it counts now
  take(s){const r=this.pend;this.pend=null;return r&&r.sec===s?r:null},
  tick(t,dF){if(this.on&&!quietPart(t)&&sinceDropF(t)>1.5)this.release(t);const v=this.on?Math.min(1,(t-this.at)/(4*BAR))*.8+.2:0;LAB.hold+=(v-LAB.hold)*Math.min(1,dF*4)},
  words:r=>r.q===3?'RIGHT ON IT':r.q===2?(r.d<0?'JUST BEFORE':'JUST AFTER'):(r.d<0?'EARLY':'LATE'),
  reset(){this.on=false;this.pend=null;this.list=[];LAB.hold=0}};

// ---- lights placed in the room itself: beams, glows and rings on the floor, all additive
const labRoot=add(new THREE.Group());const ringTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);for(const [o,a] of[[0,.12],[.55,.1],[.8,.35],[.88,1],[.94,.4],[1,0]])g.addColorStop(o,`rgba(255,255,255,${a})`);x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
const addM=o=>new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,fog:false,side:THREE.DoubleSide,...o});
const lights=(g,m,n)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);for(let i=0;i<n;i++)o.setMatrixAt(i,HIDE);labRoot.add(o);o.used=0;return o};
const NLB=120,LB=lights(new THREE.CylinderGeometry(1,.12,1,12,1,true).translate(0,.5,0),soft(addM({opacity:.5})),NLB),LG=lights(new THREE.PlaneGeometry(1,1),addM({map:glowTex}),NLB),LR=lights(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),addM({map:ringTex}),NLB);
const _lp=new THREE.Vector3(),_ld=new THREE.Vector3(),_lq=new THREE.Quaternion(),_ls=new THREE.Vector3(),_lm=new THREE.Matrix4(),_lc=new THREE.Color(),_li=new THREE.Quaternion();
const put=(o,x,y,z,q,sx,sy,sz,col,k)=>{if(o.used>=NLB||k<.004)return;const i=o.used++;o.setMatrixAt(i,_lm.compose(_lp.set(x,y,z),q,_ls.set(sx,sy,sz)));o.setColorAt(i,_lc.copy(col).multiplyScalar(k))};
const beam=(x,y,z,dx,dy,dz,len,w,col,k)=>put(LB,x,y,z,_lq.setFromUnitVectors(_U,_ld.set(dx,dy,dz).normalize()),w,len,w,col,k);
const glowAt=(x,y,z,s,col,k)=>put(LG,x,y,z,_li,s,s,1,col,k);
const ringAt=(x,y,z,s,col,k)=>put(LR,x,y,z,_li,s,1,s,col,y<7?k*(.12+.88*Math.min(1,Math.max(0,Math.abs(.44*s+z)-4)/4)):k); // a ring is faint while it passes under your feet, or the strip below the board flashes with it
const lightsStart=wi=>{labRoot.position.copy(ROOMS[wi].root.position);labRoot.quaternion.copy(ROOMS[wi].root.quaternion);for(const o of[LB,LG,LR])o.used=0};
const lightsEnd=()=>{for(const o of[LB,LG,LR]){o.count=o.used;o.visible=o.used>0;o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true}
  gate.visible=false;for(const m of laneTgt)m.visible=false};
// ---- start card and end card
function startCard(title,lines){const d=document.createElement('div');d.id='labstart';d.innerHTML=`<div><h1>${title}</h1>${lines.map(l=>`<p>${l}</p>`).join('')}<button class="go">▶ Play</button></div>`;$('game').appendChild(d);
  const go=()=>d.remove();d.querySelector('button').onclick=()=>{go();starting=true;if(!playing)w.play()};w.bind(SC.Widget.Events.PLAY,go)}
function endCard(title,html){$('endt').textContent=title;$('grade').textContent='';$('grade').style.margin='0';$('ends').innerHTML=html;$('resetset').style.display='none';$('nexttrk').style.display='';$('end').style.display='grid'}
const callLine=()=>{const l=Call.list;if(!l.length)return '';const b=l.reduce((m,r)=>Math.abs(r.d)<Math.abs(m.d)?r:m);return `<br>Closest call: ${Math.round(Math.abs(b.d)*1000)} ms ${b.d<0?'before':'after'} the drop`};
