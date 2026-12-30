// ================= three.js: three worlds that change on every drop =================
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
const DPR=Math.min(2,devicePixelRatio||1)*0.8;renderer.setPixelRatio(DPR);renderer.setSize(innerWidth,innerHeight);
renderer.toneMapping=THREE.NoToneMapping; // the lens pass does it
$('game').prepend(renderer.domElement);
const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x2a0800,0.011);scene.background=new THREE.Color(0x0a0200);
const cam=new THREE.PerspectiveCamera(74,innerWidth/innerHeight,0.05,1200);
const comp=makePipeline(renderer,scene,cam);comp.setSize(innerWidth,innerHeight);
// if the phone can't keep up: resolution, then multisampling, then occlusion and motion blur, then resolution again
let slowN=0,slowT=0,slowStep=0;function pace(ms){comp.dt=ms;if(document.hidden||!playing||ms>200)return;slowT+=ms;if(++slowN<90)return;const avg=slowT/slowN;slowN=slowT=0;if(avg<21||slowStep>3)return;lowerQuality()}
function lowerQuality(){slowStep++;if(slowStep===2){comp.main.samples=0;comp.main.dispose()}else if(slowStep===3){comp.Q.ao=comp.Q.blur=0}else renderer.setPixelRatio(DPR*(slowStep===1?0.84:0.66));comp.setSize(innerWidth,innerHeight)}
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);comp.setSize(innerWidth,innerHeight)});
// palettes: [world][0 groove | 1 breakdown]
const PALS=[[{fog:0x3a1006,bg:0x0c0302,hi:0xff8436,b:0xffe0b8,a:'#ff8436',bb:'#ffe0b8',c:'#3a1006'},{fog:0x2e1b06,bg:0x070401,hi:0xffb648,b:0xfff0c4,a:'#ffb648',bb:'#fff0c4',c:'#241504'}],
            [{fog:0x1e0620,bg:0x060208,hi:0xff5ae8,b:0xffb0f8,a:'#ff4ae0',bb:'#ffb0f8',c:'#2a0a2a'},{fog:0x0a0414,bg:0x020106,hi:0x7a3aff,b:0xc0a0ff,a:'#7a3aff',bb:'#c0a0ff',c:'#100820'}],
            [{fog:0x541206,bg:0x0c0201,hi:0xff5426,b:0xffb070,a:'#ff3a1a',bb:'#ffa070',c:'#3a0802'},{fog:0x300604,bg:0x080101,hi:0xc02a1a,b:0xff7a50,a:'#c02a1a',bb:'#ff7a50',c:'#200402'}],
            [{fog:0x050608,bg:0x010101,hi:0xff4a3a,b:0xdfe8ff,a:'#ff3a2a',bb:'#dfe8ff',c:'#101018'},{fog:0x070c4a,bg:0x010210,hi:0xffb43c,b:0x9ab0ff,a:'#ffb43c',bb:'#9ab0ff',c:'#080c2a'}],
            [{fog:0x0b1236,bg:0x02030a,hi:0xff9c3c,b:0xcbb8ff,a:'#ff9c3c',bb:'#cbb8ff',c:'#0b1030'},{fog:0x080a28,bg:0x010208,hi:0x8a5aff,b:0xffc890,a:'#8a5aff',bb:'#ffc890',c:'#080a20'}]];
const NWORLD=5;
const cur={fog:new THREE.Color(0x2a0800),bg:new THREE.Color(0x0a0200),hi:new THREE.Color(0xff7a2a),b:new THREE.Color(0xffd28a)};
// rooms change on every drop, and once more after every 64 bars of groove without one, on an 8-bar line and well clear of the next quiet part
let MOVEAT=[],roomsOf=null;function roomTurns(){if(roomsOf!==SECS){roomsOf=SECS;MOVEAT=[];for(const st of[T0,...SECS.map(x=>x.drop)]){const nx=SECS.find(x=>x.a>st+.5),end=Math.min(nx?nx.a0:1e9,DUR)-16*BAR;if(SECS.some(x=>st>=x.a&&st<x.drop))continue;const last=!nx&&SECS.length;/* after a song's last drop the rooms change sooner: 32 bars, then every 48 (v51) */for(let t=st+(last?32:64)*BAR;t<=end+(last?4*BAR:0);t+=(last?48:64)*BAR)MOVEAT.push(t)}}return MOVEAT}
const worldAt=t=>OPEN?OPEN.w:(SONG.world+dropsBefore(t)+roomTurns().filter(x=>t>=x).length)%NWORLD;
// ---- the path in distance s
let dropS=SECS.map(b=>({s0:D(b.drop-8*BAR),s1:D(b.drop)}));
function pathY(s){let y=Math.sin(s*0.006)*5;for(const d of dropS){if(s>d.s0&&s<=d.s1){const k=(s-d.s0)/(d.s1-d.s0);y+=k*k*18}else if(s>d.s1&&s<d.s1+90){const k=(s-d.s1)/90;y+=18*(1-k)*(1-k)*(1-k)}}return y}
const sstep=k=>k<=0?0:k>=1?1:k*k*(3-2*k);
const TURNX=26,TURNL=50;
function turnOff(s){let x=0;for(const T of TURNS_ALL)if(T.dir)x+=T.dir*TURNX*sstep((s-T.s0)/TURNL);return x}
const pathX=s=>Math.sin(s*0.011)*7+Math.sin(s*0.027)*2+turnOff(s);
const _U=new THREE.Vector3(0,1,0);
function F(s,extra){const ex=extra||0;const x0=pathX(s)+ex,x1=pathX(s+0.6)+(extra?extraAt(s+0.6):0);const p=new THREE.Vector3(x0,pathY(s),-s);const q=new THREE.Vector3(x1,pathY(s+0.6),-s-0.6);const t=q.sub(p).normalize();
  const sd=new THREE.Vector3().crossVectors(t,_U).normalize();sd.applyAxisAngle(t,-(pathX(s+8)-pathX(s))*0.04);const up=new THREE.Vector3().crossVectors(sd,t).normalize();return {p,t,sd,up}}
let ghostDir=0,ghostT=null;const extraAt=s=>ghostT?ghostDir*TURNX*sstep((s-ghostT.s0)/TURNL):0;
function FG(s,T,dir){ghostT=T;ghostDir=dir;const f=F(s,extraAt(s));ghostT=null;return f}
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_s=new THREE.Vector3(),_v=new THREE.Vector3(),_back=new THREE.Vector3(),_rz=new THREE.Quaternion(),_Z=new THREE.Vector3(0,0,1);
function place(mesh,i,f,off,scl,spin){_back.copy(f.t).negate();_m.makeBasis(f.sd,f.up,_back);_q.setFromRotationMatrix(_m);if(spin){_rz.setFromAxisAngle(_Z,spin);_q.multiply(_rz)}
  _v.copy(f.p);if(off)_v.addScaledVector(f.sd,off[0]).addScaledVector(f.up,off[1]);_s.set(scl[0],scl[1],scl[2]);_m.compose(_v,_q,_s);mesh.setMatrixAt(i,_m)}
const HIDE=new THREE.Matrix4().makeScale(0,0,0);
const chrome=new THREE.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:0.1,envMapIntensity:1});
const dark=new THREE.MeshStandardMaterial({color:0x707070,metalness:1,roughness:0.3,envMapIntensity:0.6});
const add=o=>(scene.add(o),o);
const inst=(g,m,n)=>{const o=add(new THREE.InstancedMesh(g,m,n));o.frustumCulled=false;return o};
const dotTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(0.12,'rgba(255,255,255,.75)');g.addColorStop(0.3,'rgba(255,255,255,.22)');g.addColorStop(0.6,'rgba(255,255,255,.05)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const WID=2.0,TS=1.2,NT=150;
const tiles=inst(new THREE.BoxGeometry(WID*2,0.12,TS*0.985),tileM,NT);
const floorR=add(new THREE.Mesh(new THREE.PlaneGeometry(1,1,1,32).rotateX(-Math.PI/2),floorR_M));floorR.frustumCulled=false;
const railG=(()=>{const s=new THREE.Shape();[[-.19,-.12],[-.19,.06],[-.1,.17],[-.05,.17],[-.05,.13],[.05,.13],[.05,.17],[.1,.17],[.19,.06],[.19,-.12]].forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const L=TS*1.08;return new THREE.ExtrudeGeometry(s,{depth:L,bevelEnabled:false}).translate(0,0,-L/2)})();
const rails=inst(railG,pbr('steel',{color:0x8a8a92,metalness:1,scale:.5,bump:.6,env:.8,emit:'uB*(.5+.7*uKick)*uLit*(exp(-abs(vO.x)*24.)*step(.1,vO.y)*1.6+.05*exp(-abs(abs(vO.x)-.1)*60.))'}),NT*2);
const railGlowM=hot(new THREE.MeshBasicMaterial({color:0xffd28a}));const railGlow=inst(new THREE.BoxGeometry(1,1,1),railGlowM,NT*2);
// fork ghost branches
const NG=70;const ghostM=[0x5aa0ff,0xff5a5a].map(c=>pbr('steel',{color:c,metalness:1,transparent:true,emissive:c,emissiveIntensity:.05}));
const ghosts=ghostM.map(m=>inst(new THREE.BoxGeometry(WID*2,0.12,TS*0.94),m,NG));
const ghostRail=ghostM.map((m,k)=>inst(new THREE.BoxGeometry(0.06,0.06,TS*1.02),new THREE.MeshBasicMaterial({color:k?0xff7a7a:0x7ab8ff,transparent:true}),NG*2));
// beat lines
const NB=48;const beatL=inst(new THREE.BoxGeometry(WID*2,0.03,0.1),new THREE.MeshBasicMaterial({color:0xffffff}),NB);beatL.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(NB*3),3);
// --- world 0: chrome octagon tunnel + shards
const NR=34;const rings=inst(new THREE.TorusGeometry(6.4,0.32,8,8),chrome,NR);
const ringG=inst(new THREE.TorusGeometry(5.95,0.05,4,8),new THREE.MeshBasicMaterial({color:0xffffff}),NR);ringG.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(NR*3),3);
const NSH=60;const shGeo=[new THREE.OctahedronGeometry(1,0),new THREE.TetrahedronGeometry(1.2,0),new THREE.ConeGeometry(0.45,3,4)];
const shards=shGeo.map((g,k)=>inst(g,k===1?dark:chrome,NSH/3));
const shD=[];for(let k=0;k<NSH;k++){shD.push({s:Math.random()*240,x:(Math.random()<.5?-1:1)*(13+Math.random()*36),y:-8+Math.random()*30,sc:1.5+Math.random()*6,r:[Math.random()*6,Math.random()*6,Math.random()*6],w:(Math.random()-0.5)*1.5})}
// --- world 1: the UNVRS hall — warm light frames, dark floor, the crowd
const HW=10.6,HH=13;
const frameM=hot(new THREE.MeshBasicMaterial({color:0xffffff})),NFR=24;const frames=inst(new THREE.BoxGeometry(1,1,1),frameM,NFR*6);frames.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(NFR*18),3);
// --- world 2: sea of light below, a huge halo ahead
const GN=64,GS=3.2;const seaG=new THREE.BufferGeometry();const seaP=new Float32Array(GN*GN*3);seaG.setAttribute('position',new THREE.BufferAttribute(seaP,3));
const seaM=new THREE.PointsMaterial({map:dotTex,size:0.9,color:0x9af0ff,transparent:true,opacity:0.9,depthWrite:false,blending:THREE.AdditiveBlending});const sea=add(new THREE.Points(seaG,seaM));sea.frustumCulled=false;
const haloM=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.6,fog:false});const halo=add(new THREE.Group());[60,44,30].forEach((r,k)=>halo.add(new THREE.Mesh(new THREE.TorusGeometry(r,0.6-k*0.15,8,120),haloM)));
// shared: lasers, far glow, stars, sparks, shockwaves
const laserM=soft(new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));const NL=14;
const lasers=inst(new THREE.CylinderGeometry(5,0.4,700,10,1,true),laserM,NL);
const farGlowM=new THREE.SpriteMaterial({map:glowTex,color:0xffffff,transparent:true,opacity:0.5,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});const farGlow=add(new THREE.Sprite(farGlowM));
const starG=new THREE.BufferGeometry();{const a=new Float32Array(900*3);for(let i=0;i<900;i++){const v=new THREE.Vector3().randomDirection().multiplyScalar(120+Math.random()*200);a.set([v.x,v.y,v.z],i*3)}starG.setAttribute('position',new THREE.BufferAttribute(a,3))}
const starM=new THREE.PointsMaterial({map:dotTex,size:1.6,color:0xdfe8ff,transparent:true,opacity:0.2,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});const stars=add(new THREE.Points(starG,starM));stars.frustumCulled=false;
const NSP=700;const spG=new THREE.BufferGeometry();const spP=new Float32Array(NSP*3).fill(9999),spV=new Float32Array(NSP*3),spL=new Float32Array(NSP);spG.setAttribute('position',new THREE.BufferAttribute(spP,3));
const spM=new THREE.PointsMaterial({map:dotTex,size:0.3,color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});spM.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <fog_vertex>','gl_PointSize=min(gl_PointSize*(.35+1.5*pow(fract(float(gl_VertexID)*.618),3.)),'+(26*DPR).toFixed(1)+');\n#include <fog_vertex>')};const sparks=add(new THREE.Points(spG,spM));sparks.frustumCulled=false;let spI=0;
function spark(pos,n,sp,dir){for(let k=0;k<n;k++){const i=spI++%NSP;spP[i*3]=pos.x;spP[i*3+1]=pos.y;spP[i*3+2]=pos.z;const v=new THREE.Vector3().randomDirection().multiplyScalar(sp*(0.4+Math.random()));if(dir)v.addScaledVector(dir,sp*0.8);spV[i*3]=v.x;spV[i*3+1]=v.y;spV[i*3+2]=v.z;spL[i]=1}}
// short tails behind every spark, and the core the charge gathers into
const tlP=new Float32Array(NSP*6).fill(9999),tlG=new THREE.BufferGeometry();tlG.setAttribute('position',new THREE.BufferAttribute(tlP,3));{const c=new Float32Array(NSP*6);for(let i=0;i<NSP;i++)c.fill(.8,i*6,i*6+3);tlG.setAttribute('color',new THREE.BufferAttribute(c,3))}
const tails=add(new THREE.LineSegments(tlG,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})));tails.frustumCulled=false;
const coreM=new THREE.SpriteMaterial({map:glowTex,color:0xffffff,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),chargeCore=add(new THREE.Sprite(coreM)),chargeCore2=add(new THREE.Sprite(coreM));
const NW=8;const waves=[];for(let k=0;k<NW;k++){const m=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});const r=add(new THREE.Mesh(new THREE.TorusGeometry(1,0.018,4,48),m));r.visible=false;r.matrixAutoUpdate=false;waves.push({r,m,life:0,s:0,str:1})}let wI=0;
function wave(s,str){const w=waves[wI++%NW];w.s=s;w.life=1;w.str=str;w.r.visible=true}
// notes
const KP=26,HP=26,TP=4;
const bevelRing=(r0,r1,d)=>{const w=(r1-r0)*.28;let g=new THREE.LatheGeometry([[r0,0],[r0+w*.5,d],[r1-w,d],[r1,0],[r1-w,-d],[r0+w*.5,-d],[r0,0]].map(p=>new THREE.Vector2(...p)),8).rotateX(Math.PI/2).toNonIndexed();g.computeVertexNormals();return g};
const rimM=pbr('steel',{color:0xb8b8c0,metalness:1,scale:.7,bump:.5,env:1.5,emit:'mix(uHi,uB,.35)*(.35+.4*uKick)*uLit*exp(-(length(vO.xy)-.62)*7.)*step(length(vO.xy),1.2)'});const kickG=bevelRing(0.66,1.0,0.15),coreG=new THREE.CircleGeometry(0.68,8),hatG=new THREE.OctahedronGeometry(0.34,0);
const kickPool=[],hatPool=[],turnPool=[];
for(let k=0;k<KP;k++){const g=new THREE.Group();g.add(new THREE.Mesh(kickG,rimM));const cm=lens(new THREE.MeshBasicMaterial({color:0xff7a2a,side:THREE.DoubleSide}));g.add(new THREE.Mesh(coreG,cm));g.userData.cm=cm;g.visible=false;add(g);kickPool.push(g)}
for(let k=0;k<HP;k++){const m=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true});const g=new THREE.Mesh(hatG,m);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:0xffffff,transparent:true,opacity:0.8,depthWrite:false,blending:THREE.AdditiveBlending}));sp.scale.setScalar(1.6);g.add(sp);g.userData.m=m;g.visible=false;add(g);hatPool.push(g)}
const chevShape=new THREE.Shape();chevShape.moveTo(-0.5,1.0);chevShape.lineTo(0.55,0);chevShape.lineTo(-0.5,-1.0);chevShape.lineTo(-0.1,-1.0);chevShape.lineTo(0.95,0);chevShape.lineTo(-0.1,1.0);chevShape.closePath();
const chevG=new THREE.ShapeGeometry(chevShape);
for(let k=0;k<TP;k++){const g=new THREE.Group();const mats=[];for(let j=0;j<3;j++){const m=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide,transparent:true});const c=new THREE.Mesh(chevG,m);c.position.x=j*0.75;g.add(c);mats.push(m)}
  const g2=g.clone();g2.children.forEach(c=>c.material=c.material);const both=new THREE.Group();both.add(g);both.userData={a:g,mats};both.visible=false;add(both);turnPool.push(both)}
const forkSign=add(new THREE.Group());{const mk=(col,dir)=>{const g=new THREE.Group();for(let j=0;j<3;j++){const c=new THREE.Mesh(chevG,new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide}));c.position.x=j*0.75*dir;c.scale.x=dir;g.add(c)}g.position.x=dir*1.6;return g};forkSign.add(mk(0x7ab8ff,-1));forkSign.add(mk(0xff7a7a,1));forkSign.visible=false}
const dropN=add(new THREE.Group());{dropN.add(new THREE.Mesh(bevelRing(1.35,1.85,0.22),rimM));dropN.add(new THREE.Mesh(new THREE.CircleGeometry(1.38,8),lens(new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,side:THREE.DoubleSide}))))}dropN.visible=false;
// the craft you fly in breakdowns, and the orbs of light
const craft=add(new THREE.Group());{const sh=new THREE.Shape();sh.moveTo(0,1.2);sh.lineTo(0.62,-0.55);sh.lineTo(0.18,-0.35);sh.lineTo(0,-0.6);sh.lineTo(-0.18,-0.35);sh.lineTo(-0.62,-0.55);sh.closePath();
  const geo=new THREE.ExtrudeGeometry(sh,{depth:0.22,bevelEnabled:false});const body=new THREE.Mesh(geo,chrome);body.rotation.x=-Math.PI/2;craft.add(body);
  const ed=new THREE.LineSegments(new THREE.EdgesGeometry(geo),new THREE.LineBasicMaterial({color:0xffffff}));ed.rotation.x=-Math.PI/2;craft.add(ed);
  for(const x of[-0.2,0.2]){const e=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:0xffb46a,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));e.scale.setScalar(0.6);e.position.set(x,0.12,0.45);craft.add(e)}craft.visible=false}
const OP=18;const orbPool=[];for(let k=0;k<OP;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(1.8);const c=new THREE.Mesh(new THREE.IcosahedronGeometry(0.22,0),new THREE.MeshBasicMaterial({color:0xffffff}));s.add(c);s.visible=false;add(s);orbPool.push(s)}
// lanes
const LANEX=l=>l===2?0:(l-0.5)*2.1;
// V2: perfect hits paint the track
const NPA=160;const paintM=pad(new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.5,blending:THREE.AdditiveBlending,depthWrite:false}));const paint=inst(new THREE.BoxGeometry(1.5,0.02,0.9),paintM,NPA);paint.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(NPA*3),3);
// V1: a skyline of light whose heights are the song's energy ahead
const NSK=150;const skG=new THREE.BoxGeometry(2.4,1,2.4).translate(0,0.5,0);{const p=skG.attributes.position,c=[];for(let i=0;i<p.count;i++){const y=p.getY(i);const v=0.08+0.92*Math.pow(y,2.2);c.push(v,v,v)}skG.setAttribute('color',new THREE.Float32BufferAttribute(c,3))}
const skM=new THREE.MeshBasicMaterial({vertexColors:true,color:0xffffff});const sky=inst(skG,skM,NSK);sky.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(NSK*3),3);
// G3/V3: speed streaks and the warp, in camera space
scene.add(cam);const NST=46;const stP=new Float32Array(NST*6),stD=[];for(let i=0;i<NST;i++){const a=Math.random()*Math.PI*2,r=5.2+Math.random()*6;stD.push({x:Math.cos(a)*r,y:Math.sin(a)*r*1.4,z:-Math.random()*60,v:0.6+Math.random()*0.8})}
const stG=new THREE.BufferGeometry();stG.setAttribute('position',new THREE.BufferAttribute(stP,3));{const c=new Float32Array(NST*6);for(let i=0;i<NST;i++)c.fill(1,i*6,i*6+3);stG.setAttribute('color',new THREE.BufferAttribute(c,3))} // bright head, fading tail
const stM=new THREE.LineBasicMaterial({vertexColors:true,color:0xffffff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
const streaks=new THREE.LineSegments(stG,stM);streaks.frustumCulled=false;cam.add(streaks);
// beads for slides and holds
const NBD=60;const beadM=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.9,blending:THREE.AdditiveBlending,depthWrite:false});const beads=inst(new THREE.SphereGeometry(0.3,10,8),beadM,NBD);beads.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(NBD*3),3);
const linkM=hot(new THREE.MeshBasicMaterial({color:0xffffff}));const links=inst(new THREE.BoxGeometry(1,1,1),linkM,8);links.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(8*3),3);
// lane targets on the hit line
const tgtG=new THREE.RingGeometry(0.6,0.84,8);tgtG.setAttribute('aR',new THREE.Float32BufferAttribute(Array.from({length:18},(_,i)=>i<9?0:1),1));
const laneTgtM=[0,1].map(()=>target(new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.5,side:THREE.DoubleSide,depthWrite:false})));const laneTgt=[0,1].map(l=>{const m=new THREE.Mesh(tgtG,laneTgtM[l]);add(m);return m});const laneFlash=[0,0];
addEventListener('pointerdown',e=>{if(e.target&&e.target.closest&&e.target.closest('#bar,#panel,#end,#pick'))return;laneFlash[laneOf(e.clientX)]=1},true);
for(const m of[rings,ringG,...shards,sky])m.visible=false; // earlier versions' scenery, not drawn
