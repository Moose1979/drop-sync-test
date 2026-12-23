// ================= club worlds: Hï, DC10, Stereo, Pacha — built as scrolling rooms that follow you =================
// Each room is a group placed on your spot on the track every frame. Repeating parts sit in a "scroll" group that
// slides toward you by (distance mod period), so the room appears endless; unique parts (stages) stay far ahead.
const CLUB=[];
const _o=new THREE.Object3D();
function mkInst(geo,mat,items,colors){const m=new THREE.InstancedMesh(geo,mat,Math.max(1,items.length));m.frustumCulled=false;
  items.forEach((it,i)=>{_o.position.set(it[0],it[1],it[2]);_o.rotation.set(it[6]||0,it[7]||0,it[8]||0);_o.scale.set(it[3]||1,it[4]||1,it[5]||1);_o.updateMatrix();m.setMatrixAt(i,_o.matrix)});
  if(colors){m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(items.length*3),3);colors.forEach((c,i)=>m.setColorAt(i,c))}return m}
const BOX=new THREE.BoxGeometry(1,1,1);
function mkPoints(pos,col,size,op){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  const m=new THREE.PointsMaterial({map:size>=6?glowTex:dotTex,color:col,size,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending});const p=new THREE.Points(g,m);p.frustumCulled=false;return p}
function seeded(s){return()=>(s=(s*16807)%2147483647)/2147483647}
// tile helper: runs fn(z0, rnd) for K copies of one period, same pattern each time
function ctiles(P,K,fn){for(let k=0;k<K;k++){const r=seeded(97);fn(P-k*P,r)}}
function crowdInst(P,K,perTile,xmin,xmax,col){const set=[[],[],[],[],[],[]],bl=[];K=Math.min(K,Math.ceil(105/P)+1); // solid bodies, nearest first, simpler far away, none where fog and heads hide them
  for(let k=0;k<K;k++){const r=seeded(97),z0=P-k*P,row=[];let gx=0,gz=0;for(let i=0;i<perTile;i++){if(i%5===0){gx=(r()<.5?-1:1)*(xmin+.4+Math.pow(r(),1.3)*(xmax-xmin-.4));gz=r()*P} // people stand in small groups
      const s=Math.sign(gx);let x,z,n=0;do{const w=1.9+n*.35;x=s*Math.min(xmax,Math.max(xmin,Math.abs(gx+(r()-.5)*w)));z=z0-((gz+(r()-.5)*w+P)%P)}while(++n<9&&row.some(q=>(q[0]-x)**2+(q[2]-z)**2<.55)); // nobody shares a body
      row.push([x,0,z,.9+r()*.34,0,0,(r()-.5)*.12,(r()-.5)*1.6,(r()-.5)*.16,r()])}
    row.sort((a,b)=>b[2]-a[2]).forEach(q=>{const far=q[2]<-32?3:0;if(q[2]<-60&&q[9]*13%1>.6)return;q[4]=q[3]*(.94+.12*((q[9]*7)%1));q[5]=q[3];set[(q[9]<.52?0:q[9]<.78?1:2)+far].push(q);if(!far)bl.push([q[0],-.41,q[2],1.5,1,1.3])})}
  const m=crowdMat(col),g=new THREE.Group();g.add(mkInst(blobG,blobM,bl));for(const i of[0,1,2,3,4,5])if(set[i].length)g.add(mkInst(personG[i],m,set[i]));g.children[0].renderOrder=-2;g.userData.mat=m;return g}
const blobG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
function hazePts(n,box,col,size,op){const a=[];const r=seeded(31);for(let i=0;i<n;i++)a.push(box[0]+r()*(box[1]-box[0]),box[2]+r()*(box[3]-box[2]),box[4]+r()*(box[5]-box[4]));return mkPoints(a,col,size,op)}
function clubBase(P){const root=new THREE.Group(),scroll=new THREE.Group(),still=new THREE.Group();root.add(scroll);root.add(still);root.visible=false;scene.add(root);return {root,scroll,still,P}}

// ---------- Hï Theatre ----------
{const C=clubBase(15),K=13;const {scroll,still}=C;
  const wallM=pbr('concrete',{color:0x5a5060,scale:.11,slide:true});
  still.add(mkInst(BOX,wallM,[[-24,10,-80,1,22,220],[24,10,-80,1,22,220]]));
  still.add(mkInst(BOX,new THREE.MeshBasicMaterial({color:0x050206}),[[0,21,-80,48,0.5,220],[0,14.6,-80,2.2,1.4,220]]));
  // nested frame levels: one instanced mesh per level, so a level can move as a whole
  const CW=20,CD=15,th=0.17;C.levels=[];
  for(let k=0;k<5;k++){const it=[];const f=1-k*0.16;ctiles(15,K,(z0)=>{for(const s of[-1,1]){const cx=s*(1.8+CW/2),cz=z0-CD/2;const w=CW*f,d=CD*f;
      it.push([cx,0,cz+d/2,w,th,th],[cx,0,cz-d/2,w,th,th],[cx+w/2,0,cz,th,th,d],[cx-w/2,0,cz,th,th,d])}});
    const m=hot(new THREE.MeshBasicMaterial({color:0xff6af0}));const mesh=mkInst(BOX,m,it);mesh.position.y=15;scroll.add(mesh);C.levels.push({mesh,m})}
  {const it=[];ctiles(15,K,(z0)=>{for(const s of[-1,1]){const cx=s*(1.8+CW/2),cz=z0-CD/2;it.push([cx,15.6,cz+CD/2,CW,0.35,0.35],[cx,15.6,cz-CD/2,CW,0.35,0.35],[cx+CW/2,15.6,cz,0.35,0.35,CD],[cx-CW/2,15.6,cz,0.35,0.35,CD])}});scroll.add(mkInst(BOX,pbr('steel',{color:0x6a6472,metalness:1,scale:.3}),it))}
  {const it=[];ctiles(30,7,(z0)=>{for(const s of[-1,1])it.push([s*22,6,z0-15,3,12,3])});scroll.add(mkInst(BOX,pbr('concrete',{color:0x4a4450,scale:.16}),it))}
  C.spineM=hot(new THREE.MeshBasicMaterial({color:0xff6af0}));still.add(mkInst(BOX,C.spineM,[[-1.4,14.5,-80,0.28,0.28,220],[1.4,14.5,-80,0.28,0.28,220]]));
  // the blue stepped line-stack over the far stage
  C.blueM=hot(new THREE.MeshBasicMaterial({color:0x6ac8ff}));{const it=[];for(let k=0;k<12;k++){const w=26-k*1.7;for(const s of[-1,1])it.push([s*(w/4+0.3),12.5-k*0.75,-112-k*0.3,w/2-0.6,0.22,0.22])}still.add(mkInst(BOX,C.blueM,it))}
  still.add(mkInst(BOX,pbr('steel',{color:0x4a4656,metalness:.8,scale:.12}),[[0,8,-118,28,16,1]]));
  C.crowd=crowdInst(15,K,135,3.05,22,0x8a5a8a);scroll.add(C.crowd);
  {const a=[];ctiles(15,K,(z0,r)=>{for(let i=0;i<5;i++)a.push((r()<.5?-1:1)*(3+r()*19),2.3+r()*0.4,z0-r()*15)});C.phones=mkPoints(a,0xffffff,0.35,0.9);scroll.add(C.phones)}
  // the ceiling panels catch the light of the frames below them
  C.ceilM=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),FX,{uStep:{value:.6}}),fog:true,vertexShader:`varying vec3 vP;
#include <fog_pars_vertex>
void main(){vP=position;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`uniform vec3 uHi;uniform float uKick,uLit,uStep;varying vec3 vP;
#include <fog_pars_fragment>
void main(){float x=abs(vP.x)-11.8,d=mod(vP.z,15.)-7.5,g=0.;for(int i=0;i<4;i++){float f=1.-float(i)*.16,b=.7+float(i)*uStep*1.1,e=max(abs(x)-10.*f,abs(d)-7.5*f);g+=exp(-e*e/(b*b))/(1.+b);}
 float seam=min(1.,min(abs(mod(vP.x,2.5)-1.25),abs(mod(vP.z,2.5)-1.25))*14.);
 gl_FragColor=vec4(uHi*g*(.09+.16*uKick)*uLit*(.55+.45*seam)+vec3(.004,.002,.005),1.);
#include <fog_fragment>
}`});{const g=new THREE.PlaneGeometry(46,15*K).rotateX(Math.PI/2).translate(0,15.9,15-7.5*K);scroll.add(new THREE.Mesh(g,C.ceilM))}
  still.add(hazePts(26,[-22,22,1,13,-150,-14],0x5a1a6a,24,0.13));still.add(mkPoints([0,5,-112],0xb04ac8,95,0.42));
  C.update=(st)=>{const target=st.br?0:st.drop?2.5:0.6+st.build*1.6;C.step=(C.step||0.6)+(target+st.kick*0.25-(C.step||0.6))*Math.min(1,st.dF*4);
    C.ceilM.uniforms.uStep.value=C.step;C.levels.forEach((L,k)=>{L.mesh.position.y=15-k*C.step;L.m.color.copy(st.br?C2.set(0x7a2a80):st.hi).multiplyScalar((0.72+0.8*st.kick+(st.drop?0.3:0))*st.lit*(1-k*0.07)*(1+st.hit))});
    C.spineM.color.copy(st.hi).multiplyScalar(st.lit);C.blueM.color.set(0x6ac8ff).multiplyScalar((0.7+0.6*st.kick)*st.lit);C.crowd.userData.mat.color.set(0x8a5a8a).multiplyScalar(0.5+0.6*st.lit)};
  CLUB.push(C)}

// ---------- DC10 / CircoLoco ----------
{const C=clubBase(12),K=15;const {scroll,still}=C;
  const conT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#4c1a16';x.fillRect(0,0,256,256);for(let i=0;i<500;i++){x.fillStyle=`rgba(${10+Math.random()*40},8,4,.35)`;x.fillRect(Math.random()*256,Math.random()*256,4+Math.random()*30,2+Math.random()*8)}for(let i=0;i<40;i++){const a=Math.random()*256,g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(a,0,3+Math.random()*9,80+Math.random()*170)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(12,1);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;return t})();
  const wallM=pbr('ribbed',{map:conT,scale:.16,metalness:.35,slide:true}),colM=pbr('ribbed',{map:conT,scale:.16,metalness:.35});
  still.add(mkInst(BOX,wallM,[[-14,4.5,-90,1,10,200],[14,4.5,-90,1,10,200]]));still.add(mkInst(BOX,pbr('ribbed',{color:0x6a2c20,scale:.16,metalness:.4,env:1.6,slide:true}),[[0,9.4,-90,30,0.4,200]]));
  {const it=[],tr=[];ctiles(12,K,(z0)=>{it.push([-12.8,4.5,z0-6,1.2,10,1.2],[12.8,4.5,z0-6,1.2,10,1.2]);tr.push([0,8.9,z0-6,26,0.45,0.45])});scroll.add(mkInst(BOX,colM,it));scroll.add(mkInst(BOX,pbr('steel',{color:0x9a5a40,metalness:.9,scale:.35,env:1.4}),tr))}
  C.tubeM=hot(new THREE.MeshBasicMaterial({color:0xff9a5a}));{const it=[];ctiles(12,K,(z0)=>{for(const x of[-6,6])for(let k=0;k<4;k++)it.push([x,9.0,z0-2+(k-1.5)*0.6,7,0.13,0.13])});scroll.add(mkInst(BOX,C.tubeM,it));const tray=[];ctiles(12,K,(z0)=>{for(const x of[-6,6])tray.push([x,9.17,z0-2,7.3,0.08,2.7])});scroll.add(mkInst(BOX,pbr('steel',{color:0x8a4a30,metalness:.8,emissive:0x240a03}),tray))}
  // floating doodles: 7 shapes, each an instanced tube placed through the room; dice dots and sparks as points
  const tubeG=(pts,r)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,(r||0.05)*0.8,5);
  const shapes=[];{let p=[];for(let k=0;k<=28;k++){const a=0.5+k/28*Math.PI*1.7;p.push(new THREE.Vector3(Math.cos(a),Math.sin(a),0))}shapes.push(tubeG(p));
    p=[];for(let k=0;k<=30;k++){const a=k/30*Math.PI*2;p.push(new THREE.Vector3(Math.cos(a)*1.1+Math.sin(a*3)*0.08,Math.sin(a)*0.9,0))}shapes.push(tubeG(p));
    p=[];for(let k=0;k<=40;k++){const a=k/40*Math.PI*5,r=0.15+k/40*0.8;p.push(new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,0))}shapes.push(tubeG(p));
    p=[];for(let k=0;k<=24;k++)p.push(new THREE.Vector3(-1.4+k*0.12,Math.sin(k*0.9)*0.25,0));shapes.push(tubeG(p));
    p=[];for(let k=0;k<=14;k++)p.push(new THREE.Vector3(-0.8+k*0.12,(k%2?0.3:-0.3)+k*0.02,0));shapes.push(tubeG(p));
    p=[];for(let k=0;k<=16;k++){const a=k/16*Math.PI*2;p.push(new THREE.Vector3(Math.cos(a)*0.3,Math.sin(a)*0.3,0))}shapes.push(tubeG(p,0.07));
    p=[];for(let k=0;k<=20;k++)p.push(new THREE.Vector3(Math.sin(k*0.7)*0.6,-1+k*0.1,0));shapes.push(tubeG(p))}
  C.doodM=[new THREE.MeshBasicMaterial({color:0xff8a5a}),new THREE.MeshBasicMaterial({color:0xff8a5a})];
  shapes.forEach((g,si)=>{const it=[];ctiles(12,K,(z0,r)=>{for(let i=0;i<7;i++){const x=(r()-0.5)*20,y=4.5+r()*3,z=z0-r()*12,s=0.4+r()*0.45,rz=(r()-0.5)*0.8,ry=(r()-0.5)*0.6;if(i%7===si)it.push([x,y,z,s,s,s,0,ry,rz])}});scroll.add(mkInst(g,C.doodM[si%2],it))});
  {const a=[],g=[];ctiles(12,K,(z0,r)=>{for(let i=0;i<4;i++){const cx=(r()-0.5)*22,cy=4+r()*4.2,cz=z0-r()*12,n=1+Math.floor(r()*6),sp=0.3;for(let k=0;k<n;k++)a.push(cx+((k%2)-0.5)*sp*2,cy+(Math.floor(k/2)-1)*sp,cz)}
    for(let i=0;i<8;i++)g.push(-12.5+r()*25,8.2-r()*1.2,z0-r()*12)});C.dots=mkPoints(a,0xffd8b0,0.55,0.95);C.bulbs=mkPoints(g,0xffb06a,0.35,0.9);scroll.add(C.dots);scroll.add(C.bulbs)}
  C.strobe=mkPoints((()=>{const a=[];ctiles(12,K,(z0)=>{for(let k=-3;k<=3;k+=2)a.push(k*3.2,7.35,z0-6)});return a})(),0xffffff,1.1,0);scroll.add(C.strobe);
  {const sh=[],cord=[],cone=[];ctiles(12,K,(z0)=>{for(let k=-3;k<=3;k+=2){sh.push([k*3.2,7.6,z0-6]);cord.push([k*3.2,8.4,z0-6,0.04,1.4,0.04])}if(z0>-60)for(const x of[-9.6,9.6])cone.push([x,4.7,z0-6,1,1,1,Math.PI,0,0])});
    scroll.add(mkInst(new THREE.CylinderGeometry(0.12,0.62,0.5,14,1,true),pbr('steel',{color:0xa04a28,metalness:.9,side:THREE.DoubleSide,scale:1}),sh));scroll.add(mkInst(BOX,new THREE.MeshBasicMaterial({color:0x0c0302}),cord));
    C.coneM=soft(new THREE.MeshBasicMaterial({color:0xff7a3a,transparent:true,opacity:0.2,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));scroll.add(mkInst(new THREE.CylinderGeometry(2.6,0.4,5.4,16,1,true),C.coneM,cone))}
  C.crowd=crowdInst(12,K,100,3.05,12.6,0x6a4a50);scroll.add(C.crowd);still.add(C.haze=hazePts(22,[-13,13,1,6,-90,-22],0x701208,17,0.07));
  still.add(C.far=mkPoints([0,4,-70],0xff7a30,40,0.3));
  C.update=(st)=>{const hatPh=st.hatPh;C.doodM[0].color.copy(st.b).multiplyScalar((hatPh?2.4:0.9)*st.lit);C.doodM[1].color.copy(st.b).multiplyScalar((hatPh?0.9:2.4)*st.lit);
    C.tubeM.color.set(0xff9a5a).multiplyScalar((st.br?0.35:0.75+0.7*st.kick+2.2*st.hit)*st.lit);C.haze.material.opacity=0.09+0.16*st.hit+.05*st.kick;C.far.material.opacity=0.4+0.4*st.hit;C.dots.material.opacity=0.6+0.4*st.kick;C.strobe.material.opacity=0.35+(st.drop?0.65*st.kick:0.15*st.kick);C.coneM.opacity=(st.br?0.06:0.12+0.26*st.kick+0.6*st.hit)*st.lit;C.crowd.userData.mat.color.set(0x6a4a50).multiplyScalar(0.6+0.6*st.lit)};
  CLUB.push(C)}

// ---------- Stereo ----------
{const C=clubBase(8),K=14;const {scroll,still}=C;
  const blk=pbr('concrete',{color:0x26262c,scale:.12,slide:true});
  still.add(mkInst(BOX,blk,[[-22,7,-50,1,16,140],[22,7,-50,1,16,140],[0,15,-50,44,0.6,140],[0,7,-112,44,16,1]]));
  {const it=[];ctiles(8,K,(z0)=>{it.push([0,14.2,z0-4,42,0.25,0.25])});for(let x=-18;x<=18;x+=6)it.push([x,14.2,-50,0.25,0.25,140]);scroll.add(mkInst(BOX,pbr('steel',{color:0x5a5a62,metalness:1}),it))}
  // the mirror ball, its sparkles and the dots it throws, all slowly turning
  C.ballG=new THREE.Group();C.ballG.position.set(2,8.5,-44);still.add(C.ballG);
  C.ball=new THREE.Mesh(new THREE.SphereGeometry(4.3,64,40),mirrorM);C.ballG.add(C.ball);
  {const p=new THREE.IcosahedronGeometry(4.36,3).attributes.position,a=[];const r=seeded(5);for(let i=0;i<p.count;i+=3)if(r()<0.05)a.push(p.getX(i),p.getY(i),p.getZ(i));C.spark=mkPoints(a,0xffffff,1.3,0.95);C.ball.add(C.spark)}
  {const a=[],r=seeded(7);for(let i=0;i<420;i++){const v=new THREE.Vector3(r()-0.5,r()-0.5,r()-0.5).normalize().multiplyScalar(8+r()*55);a.push(v.x,v.y,v.z)}C.dotsG=new THREE.Group();C.ballG.add(C.dotsG);C.dots=mkPoints(a,0xffffff,0.34,0.9);C.dotsG.add(C.dots)}
  C.ballGlow=mkPoints([0,0,-2],0xdfe8ff,34,0.5);C.ballG.add(C.ballGlow);
  // beams fanning toward you from behind the ball
  C.beamM=soft(new THREE.MeshBasicMaterial({color:0xdfe8ff,transparent:true,opacity:0.05,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
  {const g=new THREE.CylinderGeometry(3.4,0.15,60,18,1,true);for(let i=0;i<14;i++){const a=i/14*Math.PI*2;const dir=new THREE.Vector3(Math.cos(a)*0.45,Math.sin(a)*0.3+0.05,1).normalize();const m=new THREE.Mesh(g,C.beamM);const len=Math.min(60,(dir.y>0?5.6:7.6)/Math.max(.02,Math.abs(dir.y)));m.scale.set(len/60,len/60,1);m.scale.set(len/60,len/60,len/60);m.position.set(2,8.5,-45).addScaledVector(dir,len/2);m.quaternion.setFromUnitVectors(_U,dir);still.add(m)}}
  // bare red bulbs on cords
  {const cords=[],b=[];ctiles(8,K,(z0,r)=>{for(let i=0;i<6;i++){const x=(r()-0.5)*40,z=z0-r()*8,y=6+r()*7;cords.push([x,(14.2+y)/2,z,0.03,14.2-y,0.03]);b.push(x,y,z)}});scroll.add(mkInst(BOX,new THREE.MeshBasicMaterial({color:0x2a2a2a}),cords));C.bulbs=mkPoints(b,0xff4a2a,1.5,0.9);scroll.add(C.bulbs)}
  {const wf=new THREE.LineBasicMaterial({color:0x6a6a80}),cab=pbr('steel',{color:0x3a3a44,metalness:.7,scale:.3,env:1.4});for(const [x,y,z,s] of[[-12,8,-30,5],[13,9,-38,6],[-9,10,-60,5],[15,8,-70,4],[-16,9,-48,4],[8,11,-24,3]]){const e=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(s*1.6,s*0.9,s)),wf);e.position.set(x,y,z);e.rotation.y=(x%3)*0.2;still.add(e);const bx=new THREE.Mesh(new THREE.BoxGeometry(s*1.59,s*0.89,s*.99),cab);bx.position.copy(e.position);bx.rotation.y=e.rotation.y;still.add(bx)}}
  {const it=[];for(const s of[-1,1])for(let k=0;k<4;k++)it.push([s*10,0.9+k*2.9,-98,6,2.8,4]);still.add(mkInst(BOX,pbr('steel',{color:0x3a3a42,metalness:.6}),it))}
  C.crowd=crowdInst(8,K,66,3.05,21,0x50505a);scroll.add(C.crowd);still.add(hazePts(25,[-20,20,1,13,-100,-10],0x141420,12,0.1));
  C.update=(st)=>{C.ball.rotation.y+=st.dF*0.5;C.dotsG.rotation.y+=st.dF*0.5;C.dots.material.opacity=(0.55+0.45*st.kick)*st.lit;C.dots.material.color.copy(st.drop&&st.hatPh?C2.copy(st.hi):C2.set(0xffffff));
    C.beamM.opacity=(st.br?0.1:0.2+0.4*st.kick+0.6*st.hit)*st.lit;C.bulbs.material.color.copy(st.hi);C.bulbs.material.opacity=(0.5+0.5*st.kick)*st.lit;C.crowd.userData.mat.color.set(0x50505a).multiplyScalar(0.6+0.8*st.lit)};
  CLUB.push(C)}

// ---------- Pacha Brooklyn ----------
{const C=clubBase(20),K=8;const {scroll,still}=C;
  const dark=pbr('concrete',{color:0x7a2c18,scale:.09,env:1.3,slide:true});
  still.add(mkInst(BOX,dark,[[-30,16,-70,1,34,180],[30,16,-70,1,34,180]]));
  still.add(mkInst(BOX,pbr('concrete',{color:0x4a1c10,scale:.09,slide:true}),[[0,32,-70,60,0.5,180]]));
  // stage wall of glowing lines bending into a wave
  const wallT=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle='#0c0100';x.fillRect(0,0,1024,512);x.lineWidth=3.4;for(let i=0;i<34;i++){x.strokeStyle=i%2?'#ff8a4a':'#ffd0a0';x.beginPath();for(let px=0;px<=1024;px+=8){const e=Math.exp(-Math.pow((i-17)/7,2))*60;const y=i*15+8-e*(Math.exp(-Math.pow((px-430)/90,2))+Math.exp(-Math.pow((px-594)/90,2)));px?x.lineTo(px,y):x.moveTo(px,y)}x.stroke()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
  C.wallM=new THREE.MeshBasicMaterial({map:wallT,fog:false});const wall=new THREE.Mesh(new THREE.PlaneGeometry(46,24),C.wallM);wall.position.set(0,12,-140);still.add(wall);still.add(mkInst(BOX,pbr('steel',{color:0x5a2a18,metalness:.6}),[[0,0.5,-137,48,2,6]]));
  still.add(mkPoints([0,12,-134],0xff5a20,150,0.5));
  // repeating tiers of LED bars at ceiling level on both sides and in the middle
  C.barM=hot(new THREE.MeshBasicMaterial({color:0xffa060}));{const it=[];ctiles(20,K,(z0)=>{for(const s of[-1,1])it.push([s*15,24.9,z0-7.6,11.8,5.9,0.5]);it.push([0,22.7,z0-15.2,7.7,4.1,0.5])});scroll.add(mkInst(BOX,pbr('steel',{color:0x9a4a28,metalness:.85,scale:.25,env:1.5,emissive:0x200802}),it))}{const it=[];ctiles(20,K,(z0)=>{for(const s of[-1,1])for(let k=0;k<7;k++)it.push([s*15,27-k*0.75,z0-6-k*0.4,11,0.3,0.3]);for(let k=0;k<5;k++)it.push([0,24-k*0.7,z0-14-k*0.4,7,0.28,0.28])});scroll.add(mkInst(BOX,C.barM,it))}
  {const it=[],sp=[];ctiles(40,4,(z0)=>{for(const s of[-1,1]){it.push([s*17,14,z0-20,2,30,2]);for(let k=0;k<5;k++)sp.push([s*17,10-k,z0-18.6,2.6,0.9,1.6])}});scroll.add(mkInst(BOX,pbr('concrete',{color:0x6a3420,scale:.16,env:1.3}),it));scroll.add(mkInst(BOX,pbr('steel',{color:0x4a3a34,metalness:.6}),sp))}
  C.colM=hot(new THREE.MeshBasicMaterial({color:0xffd8c8}));{const it=[];ctiles(20,K,(z0)=>{for(const s of[-1,1])it.push([s*29.4,10,z0-10,0.3,16,0.3])});scroll.add(mkInst(BOX,C.colM,it))}
  {const a=[];ctiles(20,K,z0=>{for(const s of[-1,1])for(const x of[-3.6,0,3.6])a.push(s*15+x,24.8,z0-6.6);a.push(0,22.6,z0-14.4)});C.halo=mkPoints(a,0xff6a28,15,.2);scroll.add(C.halo)}
  C.wash=mkPoints([-22,3,-120,-11,2,-118,0,2,-116,11,2,-118,22,3,-120],0xff6a30,48,.3);still.add(C.wash);
  C.crowd=crowdInst(20,K,190,3.05,28,0x4a2c26);scroll.add(C.crowd);still.add(hazePts(34,[-28,28,2,26,-135,-14],0xa03a10,28,0.13));
  C.update=(st)=>{C.barM.color.copy(st.b).lerp(st.hi,.3).multiplyScalar((st.br?0.35:0.95+1.1*st.kick+1.5*st.hit)*st.lit);C.halo.material.opacity=(st.br?.08:.2+.22*st.kick+.3*st.hit)*st.lit;C.wash.material.opacity=(.3+.3*st.kick+.3*st.hit)*st.lit;C.colM.color.copy(st.b).multiplyScalar((0.5+0.5*st.kick)*st.lit);C.wallM.color.setScalar((0.75+0.7*st.kick+(st.drop?0.3:0))*st.lit);
    C.crowd.userData.mat.color.set(0x4a2c26).multiplyScalar(0.6+0.7*st.lit)};
  CLUB.push(C)}

// ---------- the hall (world 0): warm light portals on the beat, ribbed walls, a glowing gate at the far end ----------
const HALL=clubBase(16);
{const C=HALL,K=11;const {scroll,still}=C;
  const wall=pbr('concrete',{color:0x8a6038,scale:.13,slide:true,portal:true});
  still.add(mkInst(BOX,wall,[[-17,8,-80,1,18,190],[17,8,-80,1,18,190]]));still.add(mkInst(BOX,pbr('concrete',{color:0x7a5030,scale:.13,slide:true,portal:true}),[[0,17,-80,36,0.5,190]]));
  {const rib=[],tr=[];ctiles(16,K,(z0)=>{for(const s of[-1,1])for(let k=0;k<2;k++)rib.push([s*16,7,z0-4-k*8,1.1,17,2.2]);for(let k=0;k<2;k++)tr.push([0,14.2,z0-4-k*8,32,0.7,0.7],[0,15.8,z0-4-k*8,32,0.4,0.4]);for(const x of[-9,-3,3,9])tr.push([x,15,z0-8,0.25,0.25,16])});scroll.add(mkInst(BOX,pbr('concrete',{color:0xb88050,scale:.2,env:1.3,portal:true}),rib));scroll.add(mkInst(BOX,pbr('steel',{color:0xa08468,metalness:.7,portal:true}),tr))}
  C.ribM=hot(new THREE.MeshBasicMaterial({color:0xffb46a}));{const it=[];ctiles(16,K,(z0)=>{for(const s of[-1,1])for(let k=0;k<2;k++)it.push([s*15.35,7.6,z0-8-k*8,0.24,12,0.24])});scroll.add(mkInst(BOX,C.ribM,it))}
  C.gateM=[];for(let k=0;k<6;k++){const m=hot(new THREE.MeshBasicMaterial({color:0xffd8a8}));C.gateM.push(m);const w=25-k*4,h=15.5-k*2.5,z=-108-k*3,t=0.5-k*.04;still.add(mkInst(BOX,m,[[0,h,z,w+t,t,t],[-w/2,h/2,z,t,h,t],[w/2,h/2,z,t,h,t]]))}
  still.add(mkPoints([0,6,-128],0xff8a3a,120,0.85));still.add(mkPoints([0,4,-126],0xffe0b0,34,0.8));
  C.crowd=crowdInst(16,K,120,3.05,14,0x9a6a48);scroll.add(C.crowd);still.add(hazePts(26,[-15,15,2,14,-110,-14],0x8a4a1a,22,0.12));
  C.update=st=>{C.ribM.color.copy(st.hi).multiplyScalar((st.br?.25:.35+.75*st.kick)*st.lit);C.gateM.forEach((m,k)=>m.color.copy(st.b).multiplyScalar((.45+(st.br?.1:.9)*Math.max(0,Math.cos((FX.uBeat.value-k/6)*Math.PI*2)))*st.lit));C.crowd.userData.mat.color.set(0x9a6a48).multiplyScalar(.6+.7*st.lit)}}
const ROOMS=[HALL,...CLUB],FLOORW=[33,47,27,43,59];
