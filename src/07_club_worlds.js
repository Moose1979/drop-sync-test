// ================= club worlds: Hï, DC10, Stereo, Pacha — built as scrolling rooms that follow you =================
// Each room is a group placed on your spot on the track every frame. Repeating parts sit in a "scroll" group that
// slides toward you by (distance mod period), so the room appears endless; unique parts (stages) stay far ahead.
const CLUB=[],WHITE=new THREE.Color(0xffffff);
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
function crowdInst(P,K,perTile,xmin,xmax,col,opt){const set=[[],[],[],[],[],[]],bl=[];K=Math.min(K,Math.ceil(105/P)+1); // solid bodies, nearest first, simpler far away, none where fog and heads hide them
  for(let k=0;k<K;k++){const r=seeded(97),z0=P-k*P,row=[];let gx=0,gz=0;for(let i=0;i<perTile;i++){if(i%5===0){gx=(r()<.5?-1:1)*(xmin+.4+Math.pow(r(),1.75)*(xmax-xmin-.4));gz=r()*P} // people stand in small groups
      const s=Math.sign(gx);let x,z,n=0;do{const w=1.9+n*.35;x=s*Math.min(xmax,Math.max(xmin,Math.abs(gx+(r()-.5)*w)));z=z0-((gz+(r()-.5)*w+P)%P)}while(++n<9&&row.some(q=>(q[0]-x)**2+(q[2]-z)**2<.55)); // nobody shares a body
      row.push([x,0,z,.9+r()*.34,0,0,(r()-.5)*.12,(r()-.5)*1.6,(r()-.5)*.16,r()])}
    row.sort((a,b)=>b[2]-a[2]).forEach(q=>{const far=q[2]<-32?3:0;if(q[2]<-60&&q[9]*13%1>.6)return;q[4]=q[3]*(.94+.12*((q[9]*7)%1));q[5]=q[3];set[(q[9]<.52?0:q[9]<.78?1:2)+far].push(q);if(!far)bl.push([q[0],-.41,q[2],1.5,1,1.3])})}
  const m=crowdMat(col,opt),g=new THREE.Group();g.add(mkInst(blobG,blobM,bl));for(const i of[0,1,2,3,4,5])if(set[i].length)g.add(mkInst(personG[i],m,set[i]));g.children[0].renderOrder=-2;g.userData.mat=m;return g}
const blobG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
function hazePts(n,box,col,size,op){const a=[];const r=seeded(31);for(let i=0;i<n;i++)a.push(box[0]+r()*(box[1]-box[0]),box[2]+r()*(box[3]-box[2]),box[4]+r()*(box[5]-box[4]));return mkPoints(a,col,size,op)}
function clubBase(P){const root=new THREE.Group(),scroll=new THREE.Group(),still=new THREE.Group();root.add(scroll);root.add(still);root.visible=false;scene.add(root);return {root,scroll,still,P}}

// ---------- Hï Theatre ----------
{const C=clubBase(15),K=13;const {scroll,still}=C;
  const wallM=pbr('concrete',{color:0x5a5060,scale:.11,slide:true});
  still.add(mkInst(BOX,wallM,[[-24,10,-80,1,22,220],[24,10,-80,1,22,220]]));
  still.add(mkInst(BOX,new THREE.MeshBasicMaterial({color:0x050206}),[[0,21,-80,48,0.5,220],[0,14.6,-80,2.2,1.4,220]]));
  // nested frame levels: one instanced mesh per level, so a level can move as a whole
  const CW=20,CD=15,th=0.15;C.levels=[];
  for(let k=0;k<5;k++){const it=[];const f=1-k*0.16;ctiles(15,K,(z0)=>{for(const s of[-1,1]){const cx=s*(1.8+CW/2),cz=z0-CD/2;const w=CW*f,d=CD*f;
      it.push([cx,0,cz+d/2,w,th,th],[cx,0,cz-d/2,w,th,th],[cx+w/2,0,cz,th,th,d],[cx-w/2,0,cz,th,th,d])}});
    const m=hot(new THREE.MeshBasicMaterial({color:0xff6af0}));const mesh=mkInst(BOX,m,it);mesh.position.y=15;scroll.add(mesh);C.levels.push({mesh,m})}
  {const it=[];ctiles(15,K,(z0)=>{for(const s of[-1,1]){const cx=s*(1.8+CW/2),cz=z0-CD/2;it.push([cx,15.6,cz+CD/2,CW,0.35,0.35],[cx,15.6,cz-CD/2,CW,0.35,0.35],[cx+CW/2,15.6,cz,0.35,0.35,CD],[cx-CW/2,15.6,cz,0.35,0.35,CD])}});scroll.add(mkInst(BOX,pbr('steel',{color:0x6a6472,metalness:1,scale:.3}),it))}
  {const it=[];ctiles(30,7,(z0)=>{for(const s of[-1,1])it.push([s*22,6,z0-15,3,12,3])});scroll.add(mkInst(BOX,pbr('concrete',{color:0x4a4450,scale:.16}),it))}
  C.spineM=hot(new THREE.MeshBasicMaterial({color:0xff6af0}));still.add(mkInst(BOX,C.spineM,[[-1.4,14.5,-80,0.28,0.28,220],[1.4,14.5,-80,0.28,0.28,220]]));
  // the blue stepped line-stack over the far stage
  C.blueM=hot(new THREE.MeshBasicMaterial({color:0x6ac8ff,fog:false}));{const it=[];for(let k=0;k<15;k++){const w=31-k*1.75;for(const s of[-1,1])it.push([s*(w/4+0.3),14-k*0.78,-104-k*0.3,w/2-0.6,0.3,0.22])}still.add(mkInst(BOX,C.blueM,it))}
  still.add(C.blueGlow=mkPoints([0,9,-100],0x2a7aff,95,.5));C.blueGlow.material.fog=false;still.add(C.gold=mkPoints([-13,4,-92,-5,2.5,-92,5,2.5,-92,13,4,-92],0xffa040,34,.4));C.gold.material.fog=false;
  still.add(mkInst(BOX,pbr('steel',{color:0x4a4656,metalness:.8,scale:.12}),[[0,8,-118,28,16,1]]));
  C.crowd=crowdInst(15,K,135,3.05,22,0x8a5a8a,{stage:'1.,.62,.24'});scroll.add(C.crowd);
  {const a=[];ctiles(15,K,(z0,r)=>{for(let i=0;i<9;i++)a.push((r()<.5?-1:1)*(3+r()*19),2.3+r()*0.4,z0-r()*15)});C.phones=mkPoints(a,0xffffff,0.35,0.9);scroll.add(C.phones)}
  // the ceiling panels catch the light of the frames below them
  C.ceilM=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),FX,{uStep:{value:.6}}),fog:true,vertexShader:`varying vec3 vP;
#include <fog_pars_vertex>
void main(){vP=position;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`uniform vec3 uHi;uniform float uKick,uLit,uStep;varying vec3 vP;
#include <fog_pars_fragment>
void main(){float x=abs(vP.x)-11.8,d=mod(vP.z,15.)-7.5,g=0.;for(int i=0;i<4;i++){float f=1.-float(i)*.16,b=.7+float(i)*uStep*1.1,e=max(abs(x)-10.*f,abs(d)-7.5*f);g+=exp(-e*e/(b*b))/(1.+b);}
 float seam=min(1.,min(abs(mod(vP.x,2.5)-1.25),abs(mod(vP.z,2.5)-1.25))*14.);
 gl_FragColor=vec4(uHi*g*(.045+.11*uKick)*uLit*(.55+.45*seam)+vec3(.004,.002,.005),1.);
#include <fog_fragment>
}`});{const g=new THREE.PlaneGeometry(46,15*K).rotateX(Math.PI/2).translate(0,15.9,15-7.5*K);scroll.add(new THREE.Mesh(g,C.ceilM))}
  still.add(hazePts(26,[-22,22,1,13,-150,-14],0x5a1a6a,24,0.13));still.add(mkPoints([0,5,-112],0xb04ac8,95,0.42));
  C.update=(st)=>{const target=st.br?0:st.drop?2.5:0.6+st.build*1.6;C.step=(C.step||0.6)+(target+st.kick*0.25-(C.step||0.6))*Math.min(1,st.dF*4);
    C.ceilM.uniforms.uStep.value=C.step;C.levels.forEach((L,k)=>{L.mesh.position.y=15-k*C.step;L.m.color.copy(st.br?C2.set(0x7a2a80):C2.copy(st.hi).lerp(WHITE,.22)).multiplyScalar((0.72+0.8*st.kick+(st.drop?0.3:0))*st.lit*(1-k*0.07)*(1+st.hit))});
    C.spineM.color.copy(st.hi).multiplyScalar(st.lit);C.blueM.color.set(0x4ab4ff).multiplyScalar((0.95+0.6*st.kick+.5*st.hit)*st.lit);C.blueGlow.material.opacity=(.42+.25*st.kick)*st.lit;C.gold.material.opacity=(st.br?.12:.22+.22*st.kick)*st.lit;C.crowd.userData.mat.color.set(0x8a5a8a).multiplyScalar(0.5+0.6*st.lit)};
  CLUB.push(C)}

// ---------- DC10 / CircoLoco ----------
{const C=clubBase(24),K=15;const {scroll,still}=C;
  const conT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#36100f';x.fillRect(0,0,256,256);for(let i=0;i<500;i++){x.fillStyle=`rgba(${10+Math.random()*40},8,4,.35)`;x.fillRect(Math.random()*256,Math.random()*256,4+Math.random()*30,2+Math.random()*8)}for(let i=0;i<40;i++){const a=Math.random()*256,g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(a,0,3+Math.random()*9,80+Math.random()*170)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(12,1);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;return t})();
  const wallM=pbr('ribbed',{map:conT,scale:.16,metalness:.35,slide:true}),colM=pbr('ribbed',{map:conT,scale:.16,metalness:.35});
  still.add(mkInst(BOX,wallM,[[-14,4.5,-90,1,10,200],[14,4.5,-90,1,10,200]]));still.add(mkInst(BOX,pbr('ribbed',{color:0x3a1812,scale:.16,metalness:.4,env:.9,slide:true}),[[0,9.4,-90,30,0.4,200]]));
  {const it=[],tr=[];ctiles(12,K,(z0)=>{it.push([-12.8,4.5,z0-6,1.2,10,1.2],[12.8,4.5,z0-6,1.2,10,1.2]);tr.push([0,8.9,z0-6,26,0.45,0.45])});scroll.add(mkInst(BOX,colM,it));scroll.add(mkInst(BOX,pbr('steel',{color:0x9a5a40,metalness:.9,scale:.35,env:1.4}),tr))}
  C.tubeM=hot(new THREE.MeshBasicMaterial({color:0xff9a5a}));{const it=[];for(let q=0;q<K;q++)for(let k=0;k<4;k++)it.push([q%2?-6:6,9.0,12-q*12-2+(k-1.5)*0.6,7,0.12,0.12]);scroll.add(mkInst(BOX,C.tubeM,it));const tray=[];for(let q=0;q<K;q++)tray.push([q%2?-6:6,9.17,12-q*12-2,7.3,0.08,2.7]);scroll.add(mkInst(BOX,pbr('steel',{color:0x8a4a30,metalness:.8,emissive:0x240a03}),tray))}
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
  shapes.forEach((g,si)=>{const it=[];ctiles(12,K,(z0,r)=>{for(let i=0;i<7;i++){const x=(r()-0.5)*22,y=4.2+r()*3.9,z=z0-r()*12,s=0.36+r()*r()*0.75,rz=(r()-0.5)*0.8,ry=(r()-0.5)*0.6;if(i%7===si)it.push([x,y,z,s,s,s,0,ry,rz])}});scroll.add(mkInst(g,C.doodM[si%2],it))});
  {const A=[],B=[],H=[];ctiles(12,K,(z0,r)=>{for(let i=0;i<4;i++){const cx=(i%2?1:-1)*(3.4+r()*8.4),cy=5.2+r()*2.7,cz=z0-r()*12,n=5+Math.floor(r()*8);H.push(cx,cy,cz);for(let k=0;k<n;k++){const a=r()*6.28,q=.25+r()*1.15;(r()<.6?A:B).push(cx+Math.cos(a)*q,cy+Math.sin(a)*q*.9,cz+(r()-.5)*1.4)}}});
    C.bA=mkPoints(A,0xffb060,.62,.95);C.bB=mkPoints(B,0xffd09a,1.15,.95);C.bH=mkPoints(H,0xff6a20,6.5,.3);scroll.add(C.bA,C.bB,C.bH);}
  // layers of lit smoke: this is what you see most of
  still.add(mesh(plane(28,12),smokeM(.6,.13,.45),0,5.6,-17),mesh(plane(28,12),smokeM(.8,.47,.8),0,5.4,-34),mesh(plane(28,12),smokeM(.9,.81,1.1),0,5.2,-52),mesh(plane(28,12),smokeM(1.,.29,1.5),0,5.2,-74));
  {const a=[],g=[];ctiles(12,K,(z0,r)=>{for(let i=0;i<2;i++){const cx=(r()-0.5)*22,cy=4+r()*4.2,cz=z0-r()*12,n=1+Math.floor(r()*6),sp=0.3;for(let k=0;k<n;k++)a.push(cx+((k%2)-0.5)*sp*2,cy+(Math.floor(k/2)-1)*sp,cz)}
    for(let i=0;i<8;i++)g.push(-12.5+r()*25,8.2-r()*1.2,z0-r()*12)});C.dots=mkPoints(a,0xffd8b0,0.55,0.95);C.bulbs=mkPoints(g,0xffb06a,0.35,0.9);scroll.add(C.dots);scroll.add(C.bulbs)}
  C.strobe=mkPoints((()=>{const a=[];ctiles(12,K,(z0)=>{for(let k=-3;k<=3;k+=2)a.push(k*3.2,7.35,z0-6)});return a})(),0xffffff,1.1,0);scroll.add(C.strobe);
  {const sh=[],cord=[],cone=[];ctiles(12,K,(z0)=>{for(let k=-3;k<=3;k+=2){sh.push([k*3.2,7.6,z0-6]);cord.push([k*3.2,8.4,z0-6,0.04,1.4,0.04])}if(z0>-60)for(const x of[-9.6,9.6])cone.push([x,4.7,z0-6,1,1,1,Math.PI,0,0])});
    scroll.add(mkInst(new THREE.CylinderGeometry(0.12,0.62,0.5,14,1,true),pbr('steel',{color:0xa04a28,metalness:.9,side:THREE.DoubleSide,scale:1}),sh));scroll.add(mkInst(BOX,new THREE.MeshBasicMaterial({color:0x0c0302}),cord));
    C.coneM=soft(new THREE.MeshBasicMaterial({color:0xff7a3a,transparent:true,opacity:0.2,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));scroll.add(mkInst(new THREE.CylinderGeometry(2.6,0.4,5.4,16,1,true),C.coneM,cone))}
  C.crowd=crowdInst(12,K,100,3.05,12.6,0x4a3034);scroll.add(C.crowd);still.add(C.haze=hazePts(22,[-13,13,1,6,-90,-22],0x701208,17,0.07));
  still.add(C.far=mkPoints([0,5,-74],0xff5a1c,62,0.45));
  C.update=(st)=>{const hatPh=st.hatPh;C.bA.material.opacity=(.6+.15*Math.sin(FX.uT.value*.9))*st.lit;/* v51: lamps and neon breathe in their own time, only a little of the kick is left */C.bB.material.opacity=(.65+.2*Math.sin(FX.uT.value*.7+2.))*st.lit;C.bH.material.opacity=(.28+.07*st.kick+.3*st.hit)*st.lit;C.doodM[0].color.set(0xff9a4a).multiplyScalar((2.3+.7*Math.sin(FX.uT.value*.8))*st.lit);C.doodM[1].color.set(0xb6ff3a).multiplyScalar((2.3+.7*Math.sin(FX.uT.value*.6+2.6))*st.lit);
    C.tubeM.color.set(0xff9a5a).multiplyScalar((st.br?0.3:1.15+.25*st.kick+2.2*st.hit)*st.lit);C.haze.material.opacity=0.09+0.16*st.hit+.05*st.kick;C.far.material.opacity=0.4+0.4*st.hit;C.dots.material.opacity=0.75+0.12*st.kick;C.strobe.material.opacity=0.35+(st.drop?0.65*st.kick:0.15*st.kick);C.coneM.opacity=(st.br?0.06:0.2+0.06*st.kick+0.6*st.hit)*st.lit;C.crowd.userData.mat.color.set(0x4a3034).multiplyScalar(0.6+0.6*st.lit)};
  CLUB.push(C)}

// ---------- Stereo ----------
{const C=clubBase(8),K=14;const {scroll,still}=C;
  const blk=pbr('concrete',{color:0x1c1c22,scale:.12,slide:true,flecks:true});
  still.add(mkInst(BOX,blk,[[-22,8,-50,1,18,140],[22,8,-50,1,18,140],[0,17,-50,44,0.6,140],[0,-13,-112,44,60,1]]));
  {const it=[],lamps=[];ctiles(8,K,(z0)=>{it.push([0,16.2,z0-4,42,0.25,0.25]);for(let x=-15;x<=15;x+=6)lamps.push([x,15.8,z0-4,.42,.55,.42])});for(let x=-18;x<=18;x+=6)it.push([x,16.2,-50,0.25,0.25,140]);scroll.add(mkInst(BOX,pbr('steel',{color:0x5a5a62,metalness:1}),it));scroll.add(mkInst(BOX,pbr('steel',{color:0x2a2a30,metalness:.8,scale:1}),lamps))}
  // the mirror ball; the beams, wall spots and reflections all know where it hangs (0, 9.6, -42)
  C.ball=mesh(new THREE.SphereGeometry(5,64,40),mirrorM,0,9.6,-42);still.add(C.ball,mesh(new THREE.CylinderGeometry(.06,.06,3,6),blk,0,16,-42),mesh(plane(80,40),fanM,0,9.6,-43.5));
  {const a=[],r=seeded(7);for(let i=0;i<260;i++){const v=new THREE.Vector3(r()-0.5,(r()-0.5)*.7,r()-0.5).normalize().multiplyScalar(9+r()*34);a.push(v.x,v.y,v.z)}C.dotsG=new THREE.Group();C.dotsG.position.copy(C.ball.position);still.add(C.dotsG);C.dots=mkPoints(a,0xffffff,0.3,0.9);C.dotsG.add(C.dots)}
  // a few beams that come over your head, for depth
  C.beamM=soft(new THREE.MeshBasicMaterial({color:0xdfe8ff,transparent:true,opacity:0.05,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
  {const g=new THREE.CylinderGeometry(1.5,0.12,46,14,1,true);for(const [x,y] of[[-.5,.12],[-.26,.2],[-.08,.13],[.12,.2],[.3,.13],[.52,.17]]){const dir=new THREE.Vector3(x,y,1).normalize(),m=new THREE.Mesh(g,C.beamM);m.position.copy(C.ball.position).addScaledVector(dir,28);m.quaternion.setFromUnitVectors(_U,dir);still.add(m)}}
  // bare red bulbs on cords, hung at every height
  {const cords=[],b=[],caps=[],hal=[];ctiles(8,K,(z0,r)=>{for(let i=0;i<6;i++){const s=i%2?1:-1,x=s*(2.2+r()*15),z=z0-r()*8,y=(Math.abs(x)>6?4.4:6.4)+r()*7;cords.push([x,(17+y)/2+.4,z,0.035,17-y-.4,0.035]);b.push([x,y,z,1,1.2,1]);caps.push([x,y+.44,z,1,1,1]);hal.push(x,y,z)}});
    scroll.add(mkInst(BOX,new THREE.MeshBasicMaterial({color:0x1a0a0a}),cords),mkInst(new THREE.CylinderGeometry(.1,.14,.3,8),pbr('steel',{color:0x2a1412,metalness:.6,scale:2}),caps),mkInst(new THREE.SphereGeometry(.3,12,10),bulbM,b));C.bulbs=mkPoints(hal,0xff2a1a,2.6,0.6);scroll.add(C.bulbs)}
  // white wire cages: open boxes, only their edges
  C.wireM=hot(new THREE.MeshBasicMaterial({color:0xdfe8f4}));for(const [x,y,z,ry,n] of[[-12.5,8.2,-34,.3,5],[12.8,7.6,-37,-.28,5],[-13,12.4,-58,.2,6],[14,11.6,-60,-.2,6],[-15,10.6,-17,.4,4],[15.4,11.4,-20,-.4,4]]){const w=2.3,h=3.4,d=3.2,t=.085,L=n*w,it=[];for(const a of[-1,1])for(const c of[-1,1])it.push([0,a*h/2,c*d/2,L,t,t]);
    for(let k=0;k<=n;k++){const q=-L/2+k*w;for(const c of[-1,1]){it.push([q,0,c*d/2,t,h,t],[q,c*h/2,0,t,t,d])}}const o=mkInst(BOX,C.wireM,it);o.position.set(x,y,z);o.rotation.y=ry;still.add(o)}
  {const it=[];for(const s of[-1,1])for(let k=0;k<4;k++)it.push([s*10,0.9+k*2.9,-98,6,2.8,4]);still.add(mkInst(BOX,pbr('steel',{color:0x3a3a42,metalness:.6}),it))}
  C.crowd=crowdInst(8,K,66,3.05,20.5,0x50505a,{flecks:true});scroll.add(C.crowd);still.add(C.haze=hazePts(25,[-20,20,1,14,-100,-12],0x141420,16,0.12));
  C.update=(st)=>{const g=st.gold;C.ball.rotation.y=RM.uBallA.value=(RM.uBallA.value+st.dF*(.32-.14*g))%6.28318;C.dotsG.rotation.y=C.ball.rotation.y;C.dots.material.opacity=(0.68+0.14*st.kick)*(1-.5*g)*st.lit;C.dots.material.color.set(0xe8f2ff).lerp(C2.set(0xffb040),g);
    C.beamM.opacity=(1-g)*(0.19+0.07*st.kick+0.6*st.hit)*st.lit;C.bulbs.material.color.copy(st.hi);C.bulbs.material.opacity=(0.44+0.12*st.kick)*(1-g)*st.lit;C.wireM.color.set(0xdfe8f4).lerp(C2.set(0x1c2a80),g).multiplyScalar((.3+.07*st.kick+.6*st.hit)*st.lit);
    C.haze.material.color.set(0x141420).lerp(C2.set(0x0c1a9a),g);C.haze.material.opacity=.12+.2*g;C.crowd.userData.mat.color.set(0x50505a).lerp(C2.set(0x2a34a0),g).multiplyScalar(0.55+0.8*st.lit)};
  CLUB.push(C)}

// ---------- Pacha Brooklyn ----------
{const C=clubBase(20),K=8;const {scroll,still}=C;
  const dark=pbr('concrete',{color:0x2a3454,scale:.09,env:1.1,slide:true});
  still.add(mkInst(BOX,dark,[[-30,16,-70,1,34,180],[30,16,-70,1,34,180]]));
  still.add(mkInst(BOX,pbr('concrete',{color:0x161c30,scale:.09,slide:true}),[[0,32,-70,60,0.5,180],[0,-4,-143,60,72,1]]));
  // stage wall of glowing lines that swell with the bass, over a row of white lamps
  still.add(mesh(plane(56,29),waveM,0,16,-140));still.add(mkInst(BOX,pbr('steel',{color:0x2a3046,metalness:.6}),[[0,0.5,-137,48,2,6]]));
  C.blindM=hot(new THREE.MeshBasicMaterial({color:0xffffff,fog:false}));{const it=[];for(let k=-7;k<=7;k++)if(k)it.push([k*2.6,1.9,-133,1.7,.55,.3]);still.add(mkInst(BOX,C.blindM,it))}
  still.add(C.stage=mkPoints([-10,2.4,-130,10,2.4,-130],0xdfe6ff,44,.5));C.stage.material.fog=false;still.add(C.wallGlow=mkPoints([0,13,-134],0x5a30ff,140,0.4));
  {const r=seeded(19),it=[];for(let i=0;i<620;i++)it.push([(r()<.5?-1:1)*(3.6+r()*15),11+r()*17,-r()*74,1,1,1]);C.conf=mkInst(plane(1,1),confM,it);still.add(C.conf)}
  // repeating tiers of LED bars at ceiling level on both sides and in the middle
  C.barM=hot(new THREE.MeshBasicMaterial({color:0xb8a0ff}));{const it=[];ctiles(20,K,(z0)=>{for(const s of[-1,1])it.push([s*15,24.9,z0-7.6,11.8,5.9,0.5]);it.push([0,22.7,z0-15.2,7.7,4.1,0.5])});scroll.add(mkInst(BOX,pbr('steel',{color:0x3a4060,metalness:.85,scale:.25,env:1.3,emissive:0x04030c}),it))}{const it=[];ctiles(20,K,(z0)=>{for(const s of[-1,1])for(let k=0;k<7;k++)it.push([s*15,27-k*0.75,z0-6-k*0.4,11,0.3,0.3]);for(let k=0;k<5;k++)it.push([0,24-k*0.7,z0-14-k*0.4,7,0.28,0.28])});scroll.add(mkInst(BOX,C.barM,it))}
  {const it=[],sp=[];ctiles(40,4,(z0)=>{for(const s of[-1,1]){it.push([s*17,14,z0-20,2,30,2]);for(let k=0;k<5;k++)sp.push([s*17,10-k,z0-18.6,2.6,0.9,1.6])}});scroll.add(mkInst(BOX,pbr('concrete',{color:0x2c3450,scale:.16,env:1.2}),it));scroll.add(mkInst(BOX,pbr('steel',{color:0x20222c,metalness:.6}),sp))}
  C.colM=hot(new THREE.MeshBasicMaterial({color:0x8a5aff}));{const it=[];ctiles(20,K,(z0)=>{for(const s of[-1,1])it.push([s*29.4,10,z0-10,0.3,16,0.3])});scroll.add(mkInst(BOX,C.colM,it))}
  {const a=[];ctiles(20,K,z0=>{for(const s of[-1,1])for(const x of[-3.6,0,3.6])a.push(s*15+x,24.8,z0-6.6);a.push(0,22.6,z0-14.4)});C.halo=mkPoints(a,0x5a34ff,15,.2);scroll.add(C.halo)}
  C.wash=mkPoints([-22,3,-120,-11,2,-118,0,2,-116,11,2,-118,22,3,-120],0xff8a30,40,.3);still.add(C.wash);
  C.crowd=crowdInst(20,K,190,3.05,28,0x2c2440,{stage:'1.,.5,.16'});scroll.add(C.crowd);still.add(hazePts(34,[-28,28,2,26,-135,-14],0x1a2470,28,0.16));
  C.update=(st)=>{C.conf.visible=st.age<11;C.blindM.color.setScalar((st.br?.1:.25+1.5*st.kick+2*st.hit)*st.lit);C.stage.material.opacity=(st.br?.08:.12+.4*st.kick+.4*st.hit)*st.lit;C.wallGlow.material.opacity=(.25+.25*st.kick+.3*st.hit)*st.lit;C.barM.color.set(0x9a78ff).lerp(WHITE,.18).multiplyScalar((st.br?0.2:0.5+1.05*st.kick+1.5*st.hit)*st.lit);C.halo.material.opacity=(st.br?.08:.2+.22*st.kick+.3*st.hit)*st.lit;C.wash.material.opacity=(.3+.3*st.kick+.3*st.hit)*st.lit;C.colM.color.set(0x7a4cff).multiplyScalar((0.5+0.5*st.kick)*st.lit);
    C.crowd.userData.mat.color.set(0x2c2440).multiplyScalar(0.6+0.7*st.lit)};
  CLUB.push(C)}

// ---------- the hall (world 0): a theatre with tall windows, balconies, a disc of light over the stage and a ceiling that melts at the drop ----------
const HALL=clubBase(16);
{const C=HALL,K=11;const {scroll,still}=C;
  const wall=pbr('concrete',{color:0x7a3a1c,scale:.13,slide:true,portal:true}),dk=pbr('steel',{color:0x2a1c14,metalness:.8,scale:.4,env:.8});
  still.add(mkInst(BOX,wall,[[-20,11,-60,1,24,150],[20,11,-60,1,24,150]]));still.add(mkInst(BOX,pbr('concrete',{color:0x20100a,scale:.13,slide:true}),[[0,22.6,-60,42,0.5,150]]));still.add(mkInst(BOX,pbr('concrete',{color:0x8a4a24,scale:.13,portal:true}),[[0,-8,-114,42,62,1]]));
  // side walls: columns with a tall window between them; five more windows behind the stage
  const col=[],win=[],bal=[],rail=[],pan=[],edge=[],tr=[],lamp=[],sh=[],ppl=[[],[],[]];
  ctiles(16,K,(z0,r)=>{for(const s of[-1,1]){for(let k=0;k<2;k++){col.push([s*19,11,z0-k*8,1.4,24,1.8]);win.push([s*19.42,13,z0-4-k*8,3.8,9,1,0,-s*Math.PI/2,0])}
      bal.push([s*15.6,4.95,z0-8,8,.7,16],[s*11.75,4.7,z0-8,.4,1.1,16]);edge.push([s*11.52,4.35,z0-8,.07,.07,16]);rail.push([s*11.65,6.72,z0-8,.16,.1,16],[s*11.65,5.42,z0-8,.12,.08,16]);for(let k=0;k<8;k++){rail.push([s*11.65,6.05,z0-k*2,.09,1.3,.09]);pan.push([s*11.65,6.06,z0-1-k*2,1.86,1.2,1,0,-s*Math.PI/2,0])}
      for(let k=0;k<13;k++)ppl[Math.floor(r()*2.99)].push([s*(12.25+r()*r()*3.4),5.72,z0-r()*16,1+r()*.2,1+r()*.2,1+r()*.2,0,s*(-.9+r()*1.2),0])}
    for(const z of[z0-3])for(const y of[14.7,16])tr.push([0,y,z,38,.18,.18],[0,y,z-1.1,38,.18,.18]);for(let k=0;k<19;k++)tr.push([-18+k*2,15.35,z0-3,.1,1.7,.1,0,0,k%2?.8:-.8]);for(const x of[-14.5,14.5])tr.push([x,15.6,z0-8,.22,.22,16],[x,17,z0-8,.22,.22,16]);
    for(const x of[-9,-5.4,5.4,9])lamp.push([x,14.05,z0-3.5,.7,.9,.7])});
  scroll.add(mkInst(BOX,pbr('concrete',{color:0x9a5024,scale:.2,env:1.2,portal:true}),col),mkInst(BOX,pbr('concrete',{color:0x5a2414,scale:.2,portal:true}),bal),mkInst(BOX,dk,rail),mkInst(BOX,dk,tr),mkInst(BOX,dk,lamp),mkInst(plane(1,1),windowM(.8),win));
  C.edgeM=hot(new THREE.MeshBasicMaterial({color:0xff8436}));scroll.add(mkInst(BOX,C.edgeM,edge));
  {const c=document.createElement('canvas');c.width=192;c.height=128;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,192,128);x.strokeStyle='#fff';x.lineWidth=5;for(let i=0;i<7;i++){x.beginPath();x.moveTo(96,128);x.lineTo(i*32,0);x.stroke()}for(const q of[40,74,108]){x.beginPath();x.arc(96,128,q,Math.PI,0);x.stroke()}for(const X of[0,192])for(const q of[26,52]){x.beginPath();x.arc(X,0,q,0,Math.PI*2);x.stroke()}
    const t=new THREE.CanvasTexture(c);t.anisotropy=4;scroll.add(mkInst(plane(1,1),pbr('steel',{color:0x6a4426,metalness:.9,scale:.6,alphaMap:t,alphaTest:.4,side:THREE.DoubleSide}),pan))}
  C.folk=crowdMat(0x1c0f0a,{free:1});ppl.forEach((l,i)=>scroll.add(mkInst(personG[3+i],C.folk,l)));
  still.add(mkInst(plane(1,1),windowM(1.15),[-2,-1,0,1,2].map(k=>[k*6.6,9.5,-112,4.9,13,1])));
  // the disc and the molten screen share the ceiling over the stage
  C.disc=mesh(new THREE.CircleGeometry(13.5,72).rotateX(Math.PI/2),discM(),0,17.2,-58);C.rimM=new THREE.MeshBasicMaterial({color:0xffd8a0});still.add(C.disc,mesh(plane(39,146).rotateX(Math.PI/2),ringM(),0,21.6,-60));still.add(C.rim=mesh(new THREE.TorusGeometry(13.6,.16,6,90).rotateX(Math.PI/2),C.rimM,0,17.1,-58));
  still.add(C.discGlow=mkPoints([0,16,-58],0xffb068,46,.3));C.lava=mesh(plane(19,46).rotateX(Math.PI/2),lavaM(),0,17.4,-40);still.add(C.lava);
  C.jets=[-1,1].map(s=>{const m=mesh(plane(9.5,17),jetM(),s*9,9,-46);m.userData.s=s;m.material.uniforms.uPl=RM.uPl;still.add(m);return m});
  // hot lamps either side of the stage
  {const a=[],b=[];for(const s of[-1,1])for(let i=0;i<3;i++)for(let j=0;j<4;j++)a.push(s*(13.6+i*1.6),6+j*1.7,-106);C.lampP=mkPoints(a,0xffd090,2.4,.9);C.lampG=mkPoints([-14.5,8.5,-104,14.5,8.5,-104,0,3,-108],0xff7a26,52,.5);C.lampP.material.fog=C.lampG.material.fog=false;still.add(C.lampP,C.lampG)}
  // sun shafts from the left-hand windows, ending well before the lane
  {const m=shaftM(),g=plane(1,1),d=new THREE.Vector3(12.5,-15.5,3).normalize(),z=new THREE.Vector3(0,0,1),n=new THREE.Vector3().crossVectors(z,d).normalize(),im=new THREE.InstancedMesh(g,m,14),M=new THREE.Matrix4(),L=21;z.crossVectors(d,n);for(let i=0;i<14;i++){M.makeBasis(z.clone().multiplyScalar(4.2),d.clone().multiplyScalar(-L),n).setPosition(-19.2+d.x*L/2,14.5+d.y*L/2,12-i*8+d.z*L/2);im.setMatrixAt(i,M)}im.frustumCulled=false;C.shafts=im;scroll.add(im)}
  C.crowd=crowdInst(16,K,150,3.05,18,0x7a4026,{stage:'1.,.56,.2'});scroll.add(C.crowd);still.add(C.haze=hazePts(26,[-17,17,2,15,-108,-14],0x8a3410,24,0.12));
  C.update=st=>{const q=(1-st.fire)*(1-.9*st.sun);C.disc.visible=C.rim.visible=st.fire<.98;C.lava.visible=st.fire>.01;C.rimM.color.set(0xffd8a0).multiplyScalar((.7+.8*st.kick)*q*st.lit);C.discGlow.material.opacity=(.2+.25*st.kick)*q*st.lit;C.edgeM.color.copy(st.hi).multiplyScalar((st.brk?.12:.28+.7*st.kick+st.hit)*st.lit);C.shafts.visible=st.sun>.02;
    for(const j of C.jets){j.visible=RM.uPl.value<4.4;j.position.x=metalU.uBend.value[6].x+j.userData.s*9.4}
    C.lampP.material.opacity=(st.brk?.03:.45+.55*st.kick)*st.lit;C.lampG.material.color.set(0xff7a26).lerp(C2.set(0xffa838),st.sun);C.lampG.material.opacity=(st.brk?.32+.35*st.charge:.32+.25*st.kick+.3*st.hit)*st.lit;C.haze.material.color.set(0x8a3410).lerp(C2.set(0x7a4a10),st.sun);C.haze.material.opacity=.11+.06*st.sun+.12*st.hit;
    C.crowd.userData.mat.color.set(0x7a4026).multiplyScalar((.6+.7*st.lit)*(1-.55*st.sun))}}
const ROOMS=[HALL,...CLUB],FLOORW=[39,47,27,43,59];
