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
  const m=new THREE.PointsMaterial({map:dotTex,color:col,size,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending});const p=new THREE.Points(g,m);p.frustumCulled=false;return p}
function seeded(s){return()=>(s=(s*16807)%2147483647)/2147483647}
// tile helper: runs fn(z0, rnd) for K copies of one period, same pattern each time
function ctiles(P,K,fn){for(let k=0;k<K;k++){const r=seeded(97);fn(P-k*P,r)}}
function crowdInst(P,K,perTile,xmin,xmax,col){const body=[],head=[],arm=[];
  ctiles(P,K,(z0,r)=>{for(let i=0;i<perTile;i++){const s=r()<.5?-1:1;const x=s*(xmin+r()*(xmax-xmin)),z=z0-r()*P,h=0.85+r()*0.3;body.push([x,0.55*h,z,h,h,h,0,r()*6,0]);head.push([x,1.45*h,z,h,h,h]);
    if(r()<0.45)for(const sd of[-1,1])arm.push([x+sd*0.26*h,1.25*h,z,h,h,h,0,0,-sd*(0.15+r()*0.35)])}});
  const m=new THREE.MeshBasicMaterial({color:col});const g=new THREE.Group();
  g.add(mkInst(new THREE.CapsuleGeometry(0.28,0.95,3,8),m,body));g.add(mkInst(new THREE.SphereGeometry(0.22,8,6),m,head));g.add(mkInst(new THREE.BoxGeometry(0.1,0.75,0.1).translate(0,0.37,0),m,arm));g.userData.mat=m;return g}
function hazePts(n,box,col,size,op){const a=[];const r=seeded(31);for(let i=0;i<n;i++)a.push(box[0]+r()*(box[1]-box[0]),box[2]+r()*(box[3]-box[2]),box[4]+r()*(box[5]-box[4]));return mkPoints(a,col,size,op)}
function clubBase(P){const root=new THREE.Group(),scroll=new THREE.Group(),still=new THREE.Group();root.add(scroll);root.add(still);root.visible=false;scene.add(root);return {root,scroll,still,P}}

// ---------- Hï Theatre ----------
{const C=clubBase(15),K=13;const {scroll,still}=C;
  const wallM=new THREE.MeshStandardMaterial({color:0x2a262c,roughness:0.85});
  still.add(mkInst(BOX,wallM,[[-24,10,-80,1,22,220],[24,10,-80,1,22,220]]));
  still.add(mkInst(BOX,new THREE.MeshStandardMaterial({color:0x0c060c,roughness:0.6,metalness:0.3}),[[0,-0.62,-80,48,0.3,220]]));
  still.add(mkInst(BOX,new THREE.MeshBasicMaterial({color:0x050206}),[[0,21,-80,48,0.5,220],[0,14.6,-80,2.2,1.4,220]]));
  // nested frame levels: one instanced mesh per level, so a level can move as a whole
  const CW=20,CD=15,th=0.12;C.levels=[];
  for(let k=0;k<5;k++){const it=[];const f=1-k*0.16;ctiles(15,K,(z0)=>{for(const s of[-1,1]){const cx=s*(1.8+CW/2),cz=z0-CD/2;const w=CW*f,d=CD*f;
      it.push([cx,0,cz+d/2,w,th,th],[cx,0,cz-d/2,w,th,th],[cx+w/2,0,cz,th,th,d],[cx-w/2,0,cz,th,th,d])}});
    const m=new THREE.MeshBasicMaterial({color:0xff6af0});const mesh=mkInst(BOX,m,it);mesh.position.y=15;scroll.add(mesh);C.levels.push({mesh,m})}
  {const it=[];ctiles(15,K,(z0)=>{for(const s of[-1,1]){const cx=s*(1.8+CW/2),cz=z0-CD/2;it.push([cx,15.6,cz+CD/2,CW,0.35,0.35],[cx,15.6,cz-CD/2,CW,0.35,0.35],[cx+CW/2,15.6,cz,0.35,0.35,CD],[cx-CW/2,15.6,cz,0.35,0.35,CD])}});scroll.add(mkInst(BOX,new THREE.MeshStandardMaterial({color:0x0c0a0e,metalness:0.6,roughness:0.5}),it))}
  {const it=[];ctiles(30,7,(z0)=>{for(const s of[-1,1])it.push([s*22,6,z0-15,3,12,3])});scroll.add(mkInst(BOX,new THREE.MeshStandardMaterial({color:0x161418,roughness:0.7}),it))}
  C.spineM=new THREE.MeshBasicMaterial({color:0xff6af0});still.add(mkInst(BOX,C.spineM,[[-1.4,14.6,-80,0.2,0.2,220],[1.4,14.6,-80,0.2,0.2,220]]));
  // the blue stepped line-stack over the far stage
  C.blueM=new THREE.MeshBasicMaterial({color:0x6ac8ff});{const it=[];for(let k=0;k<12;k++){const w=26-k*1.7;for(const s of[-1,1])it.push([s*(w/4+0.3),12.5-k*0.75,-112-k*0.3,w/2-0.6,0.22,0.22])}still.add(mkInst(BOX,C.blueM,it))}
  still.add(mkInst(BOX,new THREE.MeshStandardMaterial({color:0x14121a}),[[0,8,-118,28,16,1]]));
  C.crowd=crowdInst(15,K,60,2.9,22,0x5a2a5a);scroll.add(C.crowd);
  {const a=[];ctiles(15,K,(z0,r)=>{for(let i=0;i<5;i++)a.push((r()<.5?-1:1)*(3+r()*19),2.3+r()*0.4,z0-r()*15)});C.phones=mkPoints(a,0xffffff,0.35,0.9);scroll.add(C.phones)}
  still.add(hazePts(40,[-22,22,1,13,-150,-8],0x5a1a6a,16,0.08));
  C.update=(st)=>{const target=st.br?0:st.drop?2.5:0.6+st.build*1.6;C.step=(C.step||0.6)+(target+st.kick*0.25-(C.step||0.6))*Math.min(1,st.dF*4);
    C.levels.forEach((L,k)=>{L.mesh.position.y=15-k*C.step;L.m.color.copy(st.br?C2.set(0x7a2a80):st.hi).multiplyScalar((0.75+0.5*st.kick+(st.drop?0.4:0))*st.lit*(1+k*0.05))});
    C.spineM.color.copy(st.hi).multiplyScalar(st.lit);C.blueM.color.set(0x6ac8ff).multiplyScalar((0.7+0.6*st.kick)*st.lit);C.crowd.userData.mat.color.set(0x5a2a5a).multiplyScalar(0.5+0.6*st.lit)};
  CLUB.push(C)}

// ---------- DC10 / CircoLoco ----------
{const C=clubBase(12),K=15;const {scroll,still}=C;
  const conT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#2a0e08';x.fillRect(0,0,256,256);for(let i=0;i<500;i++){x.fillStyle=`rgba(${10+Math.random()*40},0,0,.45)`;x.fillRect(Math.random()*256,Math.random()*256,4+Math.random()*30,2+Math.random()*8)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(30,2);t.colorSpace=THREE.SRGBColorSpace;return t})();
  const wallM=new THREE.MeshStandardMaterial({map:conT,roughness:1});
  still.add(mkInst(BOX,wallM,[[-14,4.5,-90,1,10,200],[14,4.5,-90,1,10,200]]));still.add(mkInst(BOX,new THREE.MeshBasicMaterial({color:0x0a0303}),[[0,9.4,-90,30,0.4,200]]));
  still.add(mkInst(BOX,new THREE.MeshStandardMaterial({color:0x140604,roughness:0.6,metalness:0.3}),[[0,-0.62,-90,30,0.3,200]]));
  {const it=[],tr=[];ctiles(12,K,(z0)=>{it.push([-12.8,4.5,z0-6,1.2,10,1.2],[12.8,4.5,z0-6,1.2,10,1.2]);tr.push([0,8.9,z0-6,26,0.45,0.45])});scroll.add(mkInst(BOX,wallM,it));scroll.add(mkInst(BOX,new THREE.MeshStandardMaterial({color:0x140806,metalness:0.7,roughness:0.5}),tr))}
  C.tubeM=new THREE.MeshBasicMaterial({color:0xff9a5a});{const it=[];ctiles(12,K,(z0)=>{for(const x of[-6,6])for(let k=0;k<4;k++)it.push([x,9.05,z0-2+(k-1.5)*0.6,7,0.12,0.12])});scroll.add(mkInst(BOX,C.tubeM,it))}
  // floating doodles: 7 shapes, each an instanced tube placed through the room; dice dots and sparks as points
  const tubeG=(pts,r)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,(r||0.05)*0.55,5);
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
  C.strobe=mkPoints((()=>{const a=[];ctiles(12,K,(z0)=>{for(let k=-3;k<=3;k+=2)a.push(k*3.2,8.6,z0-6)});return a})(),0xffffff,1.2,0);scroll.add(C.strobe);
  C.crowd=crowdInst(12,K,55,2.9,12.6,0x3a0804);scroll.add(C.crowd);still.add(hazePts(60,[-13,13,1,8.5,-90,-6],0xa01a08,12,0.12));
  still.add(mkPoints([0,4,-70],0xffb07a,22,0.45));
  C.update=(st)=>{const hatPh=st.hatPh;C.doodM[0].color.copy(st.b).multiplyScalar((hatPh?1.4:0.55)*st.lit);C.doodM[1].color.copy(st.b).multiplyScalar((hatPh?0.55:1.4)*st.lit);
    C.tubeM.color.set(0xff9a5a).multiplyScalar((st.br?0.35:0.7+0.5*st.kick)*st.lit);C.dots.material.opacity=0.6+0.4*st.kick;C.strobe.material.opacity=st.drop?st.kick:0;C.crowd.userData.mat.color.set(0x3a0804).multiplyScalar(0.6+0.6*st.lit)};
  CLUB.push(C)}

// ---------- Stereo ----------
{const C=clubBase(8),K=14;const {scroll,still}=C;
  const blk=new THREE.MeshStandardMaterial({color:0x080808,roughness:0.9});
  still.add(mkInst(BOX,blk,[[0,-0.62,-50,44,0.3,140],[-22,7,-50,1,16,140],[22,7,-50,1,16,140],[0,15,-50,44,0.6,140],[0,7,-112,44,16,1]]));
  {const it=[];ctiles(8,K,(z0)=>{it.push([0,14.2,z0-4,42,0.25,0.25])});for(let x=-18;x<=18;x+=6)it.push([x,14.2,-50,0.25,0.25,140]);scroll.add(mkInst(BOX,new THREE.MeshStandardMaterial({color:0x1a1a1c,metalness:0.7,roughness:0.5}),it))}
  // the mirror ball, its sparkles and the dots it throws, all slowly turning
  C.ballG=new THREE.Group();C.ballG.position.set(2,8.5,-44);still.add(C.ballG);
  C.ball=new THREE.Mesh(new THREE.IcosahedronGeometry(3.4,3),new THREE.MeshStandardMaterial({color:0xaaaab4,metalness:1,roughness:0.06,flatShading:true,emissive:0x202028,envMapIntensity:3.2}));C.ballG.add(C.ball);
  {const p=new THREE.IcosahedronGeometry(3.43,3).attributes.position,a=[];const r=seeded(5);for(let i=0;i<p.count;i+=3)if(r()<0.32)a.push(p.getX(i),p.getY(i),p.getZ(i));C.spark=mkPoints(a,0xffffff,0.6,0.95);C.ball.add(C.spark)}
  {const a=[],r=seeded(7);for(let i=0;i<1100;i++){const v=new THREE.Vector3(r()-0.5,r()-0.5,r()-0.5).normalize().multiplyScalar(8+r()*55);a.push(v.x,v.y,v.z)}C.dotsG=new THREE.Group();C.ballG.add(C.dotsG);C.dots=mkPoints(a,0xffffff,0.3,0.9);C.dotsG.add(C.dots)}
  C.ballGlow=mkPoints([0,0,0],0xdfe8ff,12,0.3);C.ballG.add(C.ballGlow);
  // beams fanning toward you from behind the ball
  C.beamM=new THREE.MeshBasicMaterial({color:0xdfe8ff,transparent:true,opacity:0.05,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
  {const g=new THREE.CylinderGeometry(1.6,0.05,60,10,1,true);for(let i=0;i<14;i++){const a=i/14*Math.PI*2;const dir=new THREE.Vector3(Math.cos(a)*0.45,Math.sin(a)*0.3+0.05,1).normalize();const m=new THREE.Mesh(g,C.beamM);m.position.set(1,7.5,-62).addScaledVector(dir,30);m.quaternion.setFromUnitVectors(_U,dir);still.add(m)}}
  // bare red bulbs on cords
  {const cords=[],b=[];ctiles(8,K,(z0,r)=>{for(let i=0;i<6;i++){const x=(r()-0.5)*40,z=z0-r()*8,y=6+r()*7;cords.push([x,(14.2+y)/2,z,0.03,14.2-y,0.03]);b.push(x,y,z)}});scroll.add(mkInst(BOX,new THREE.MeshBasicMaterial({color:0x2a2a2a}),cords));C.bulbs=mkPoints(b,0xff4a2a,1.1,0.9);scroll.add(C.bulbs)}
  {const wf=new THREE.LineBasicMaterial({color:0xf0f0ff});for(const [x,y,z,s] of[[-12,8,-30,5],[13,9,-38,6],[-9,10,-60,5],[15,8,-70,4],[-16,9,-48,4],[8,11,-24,3]]){const e=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(s*1.6,s*0.9,s)),wf);e.position.set(x,y,z);e.rotation.y=(x%3)*0.2;still.add(e)}}
  {const cone=new THREE.MeshStandardMaterial({color:0x2a2a30,roughness:0.4,metalness:0.5});const it=[];for(const s of[-1,1])for(let k=0;k<4;k++)it.push([s*10,0.9+k*2.9,-98,6,2.8,4]);still.add(mkInst(BOX,new THREE.MeshStandardMaterial({color:0x18181c,roughness:0.7}),it))}
  C.crowd=crowdInst(8,K,32,2.9,21,0x0a0a0c);scroll.add(C.crowd);still.add(hazePts(25,[-20,20,1,13,-100,-10],0x141420,12,0.1));
  C.update=(st)=>{C.ball.rotation.y+=st.dF*0.5;C.dotsG.rotation.y+=st.dF*0.5;C.dots.material.opacity=(0.55+0.45*st.kick)*st.lit;C.dots.material.color.copy(st.drop&&st.hatPh?C2.copy(st.hi):C2.set(0xffffff));
    C.beamM.opacity=(st.br?0.02:0.04+0.06*st.kick)*st.lit;C.bulbs.material.color.copy(st.hi);C.bulbs.material.opacity=(0.5+0.5*st.kick)*st.lit;C.crowd.userData.mat.color.set(0x0a0a0c).multiplyScalar(0.6+0.8*st.lit)};
  CLUB.push(C)}

// ---------- Pacha Brooklyn ----------
{const C=clubBase(20),K=8;const {scroll,still}=C;
  const dark=new THREE.MeshStandardMaterial({color:0x1a0804,roughness:0.9});
  still.add(mkInst(BOX,dark,[[-30,16,-70,1,34,180],[30,16,-70,1,34,180]]));still.add(mkInst(BOX,new THREE.MeshStandardMaterial({color:0x100402,roughness:0.5,metalness:0.4}),[[0,-0.62,-70,60,0.3,180]]));
  still.add(mkInst(BOX,new THREE.MeshBasicMaterial({color:0x0a0201}),[[0,32,-70,60,0.5,180]]));
  // stage wall of glowing lines bending into a wave
  const wallT=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle='#2a0602';x.fillRect(0,0,1024,512);x.lineWidth=5;for(let i=0;i<46;i++){x.strokeStyle=i%2?'#ff8a4a':'#ffd0a0';x.beginPath();for(let px=0;px<=1024;px+=8){const e=Math.exp(-Math.pow((i-22)/9,2))*60;const y=i*11+6-e*(Math.exp(-Math.pow((px-430)/90,2))+Math.exp(-Math.pow((px-594)/90,2)));px?x.lineTo(px,y):x.moveTo(px,y)}x.stroke()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
  C.wallM=new THREE.MeshBasicMaterial({map:wallT,fog:false});const wall=new THREE.Mesh(new THREE.PlaneGeometry(46,24),C.wallM);wall.position.set(0,12,-140);still.add(wall);still.add(mkInst(BOX,new THREE.MeshStandardMaterial({color:0x0a0302}),[[0,0.5,-137,48,2,6]]));
  still.add(mkPoints([0,12,-138],0xff6a2a,110,0.3));
  // repeating tiers of LED bars at ceiling level on both sides and in the middle
  C.barM=new THREE.MeshBasicMaterial({color:0xffa060});{const it=[];ctiles(20,K,(z0)=>{for(const s of[-1,1])for(let k=0;k<7;k++)it.push([s*15,27-k*0.75,z0-6-k*0.4,11,0.22,0.22]);for(let k=0;k<5;k++)it.push([0,24-k*0.7,z0-14-k*0.4,7,0.2,0.2])});scroll.add(mkInst(BOX,C.barM,it))}
  {const it=[],sp=[];ctiles(40,4,(z0)=>{for(const s of[-1,1]){it.push([s*17,14,z0-20,2,30,2]);for(let k=0;k<5;k++)sp.push([s*17,10-k,z0-18.6,2.6,0.9,1.6])}});scroll.add(mkInst(BOX,new THREE.MeshStandardMaterial({color:0x0a0504,roughness:0.8}),it));scroll.add(mkInst(BOX,new THREE.MeshStandardMaterial({color:0x141010}),sp))}
  C.colM=new THREE.MeshBasicMaterial({color:0xffd8c8});{const it=[];ctiles(20,K,(z0)=>{for(const s of[-1,1])it.push([s*29.4,10,z0-10,0.3,16,0.3])});scroll.add(mkInst(BOX,C.colM,it))}
  C.crowd=crowdInst(20,K,90,2.9,28,0x3a0e06);scroll.add(C.crowd);still.add(hazePts(60,[-28,28,2,26,-135,-8],0xa03a10,18,0.08));
  C.update=(st)=>{C.barM.color.copy(st.b).multiplyScalar((st.br?0.3:0.55+0.8*st.kick)*st.lit);C.colM.color.copy(st.b).multiplyScalar((0.5+0.5*st.kick)*st.lit);C.wallM.color.setScalar((0.6+0.5*st.kick+(st.drop?0.3:0))*st.lit);
    C.crowd.userData.mat.color.set(0x3a0e06).multiplyScalar(0.6+0.7*st.lit)};
  CLUB.push(C)}

