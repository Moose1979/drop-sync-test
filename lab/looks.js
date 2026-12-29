// ================= the looks of the rooms (v49) =================
// One big thing per room, a floor that stands still and is full of people, and nothing on it. What used to run all the time is kept for moments:
// lit tiles = Hands Up · neon arches = the eight bars after a drop · racing dashes = everything pays double · all of it at once = PSYCHEDELIC.
// Only the kick's own light moves on the beat; rings, rigs, ball and neons take their own time (the user's rule).
// WILD: psychedelic all the time, a choice in the settings. The room then glides and moves as it did up to v48, in colours that keep changing.
// a drop opens the moment one bar later, as the smoke clears (the user's idea)
const psyMoment=t=>!OPEN&&!calm(t)&&t>=psyAt+BAR&&t<psyAt+9*BAR;
const archTime=t=>afterDrop(t-BAR)&&!calm(t)&&!OPEN;
const PAL3=(()=>{const A=[0xffc040,0x7a3cff,0xffa420,0xc030ff,0xff2c9c].map(x=>new THREE.Color(x));return(wi,cols)=>[cols[0],A[wi],cols[1]]})();
// the three colours of a room take turns, and the light, the floor and the arches change together
const turnCols=(t,wi,cols)=>{const P=PAL3(wi,cols),u=beatAt(t)/(CALM?16:4),i=((Math.floor(u)%3)+3)%3,f=Math.min(1,(u-Math.floor(u))*3),L=n=>P[(i+n)%3].clone().lerp(P[(i+n+1)%3],f);return[L(0),L(2),cols[2]]};
const MK={hv:1};
{const soft1=(frag,u={})=>new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,uniforms:{uK:{value:0},uT:{value:0},uA:{value:new THREE.Color()},uB:{value:new THREE.Color()},...u},vertexShader:'varying vec2 vU;varying vec3 vP;varying float vZ;void main(){vU=uv;vP=position;vec4 q=modelViewMatrix*vec4(position,1.);vZ=-q.z;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform float uK,uT;uniform vec3 uA,uB;varying vec2 vU;varying vec3 vP;varying float vZ;void main(){'+frag+'}'});
 // Pacha Ibiza: 37 hexagonal screens on motors, one even honeycomb that curves from over your head down behind the DJ
 {const R=3.02,CW=5.5,pos=[],loc=[],cen=[],nor=[],bar=[],rows=[4,5,6,7,6,5,4];const Q=[],N=400;for(let k=0;k<=N;k++){const u=k/N;Q.push([15.4-1.2*u-2.6*Math.max(0,u-.6)**2/.16,-7-36*u])}const len=[0];for(let k=1;k<=N;k++)len.push(len[k-1]+Math.hypot(Q[k][0]-Q[k-1][0],Q[k][1]-Q[k-1][1]));
  const at=u=>{const L=u*len[N];let k=1;while(k<N&&len[k]<L)k++;return k};
  rows.forEach((n,r)=>{const k0=Math.min(N-6,Math.max(6,at((r+.5)/7))),[y,z]=Q[k0],dy=Q[k0+5][0]-Q[k0-5][0],dz=Q[k0+5][1]-Q[k0-5][1],L=Math.hypot(dy,dz),ty=dy/L,tz=dz/L;
  for(let c=0;c<n;c++){const x=(c-(n-1)/2)*CW;for(let k=0;k<6;k++)for(const q of[-1,k,k+1]){const a=q<0?0:q*Math.PI/3+Math.PI/6,m=q<0?0:R,lx=Math.cos(a)*m,lv=Math.sin(a)*m;pos.push(x+lx,y+lv*ty,z+lv*tz);loc.push(x+lx,lv+r*4.75);cen.push(x,r);nor.push(0,tz,-ty);bar.push(q<0?0:1)}}});
  const g=new THREE.BufferGeometry(),A=(n,a,k)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));A('position',pos,3);A('aL',loc,2);A('aC',cen,2);A('aN',nor,3);A('aE',bar,1);
  const U={uK:{value:0},uT:{value:0},uV:{value:1},uS:{value:0},uF:{value:0},uM:{value:1},uG:{value:new THREE.Color()},uV2:{value:new THREE.Color()}},mk=mir=>new THREE.ShaderMaterial({side:THREE.DoubleSide,depthTest:!mir,depthWrite:!mir,uniforms:U,vertexShader:'attribute vec2 aL,aC;attribute vec3 aN;attribute float aE;uniform float uT,uK;varying vec2 vL,vC;varying float vE,vZ;void main(){vL=aL;vC=aC;vE=aE;float w=sin(uT*.3+aC.x*.21+aC.y*.75);vec3 p=position+vec3(0.,w*.8-uK*.25,0.);'+(mir?'p.y=-p.y;':'')+'vec4 q=modelViewMatrix*vec4(p,1.);vZ=-q.z;gl_Position=projectionMatrix*q;}',
  fragmentShader:`uniform float uK,uT,uV,uS,uF,uM;uniform vec3 uG,uV2;varying vec2 vL,vC;varying float vE,vZ;
#define HX vE
#define PH (uF*.3+vC.y*.35+abs(vC.x)*.03)
// hexagons in hexagons, running outwards
vec3 tun(float d,float ph){float x=fract(d*2.-ph),l=smoothstep(.0,.10,x)*(1.-smoothstep(.22,.5,x));float n=floor(d*2.-ph),k=fract(n*.5)*2.,m=mod(n,3.);vec3 V=uV2,G=uG,P=vec3(.80,.06,.95);
 vec3 a=uM<.5?mix(vec3(.05,.13,1.),vec3(.75,.06,1.),k):mix(V,G*.9,k);return (uM<.5?vec3(.012,.012,.09):vec3(.022,.010,.075))+a*l*1.25;}
void main(){vec3 c=tun(HX,PH);
 float ph=fract(uF*.36),dd=length(vec2(vC.x*.16,6.6-vC.y))-ph*9.;float w=exp(-dd*dd*.55)*(1.-ph*.35);
 float px=fwidth(vE)*1.1+.002,fill=1.-smoothstep(.905-px,.905,vE),ln=smoothstep(.945-px,.945,vE)*(1.-smoothstep(.985,.985+px,vE));
 vec3 o=(c*(.55+1.5*w*smoothstep(8.,22.,vZ))+vec3(.1,.12,1.)*w*.3)*fill*uV*(1.-.35*vE*vE)*mix(.42,1.,smoothstep(9.,21.,vZ))+vec3(.42,.5,1.)*ln*(.55+.55*w+.5*uK+uS*2.2)*mix(1.5,1.,uV)+vec3(.004,.004,.014);
 gl_FragColor=vec4(o${mir?'*.30*exp(-max(0.,vZ-14.)*.02)*(.8+.2*sin(gl_FragCoord.y*.22+sin(gl_FragCoord.x*.05)*2.))':''},1.);}`});
  {const wg=new THREE.PlaneGeometry(30,8.4,24,1),wp=wg.attributes.position;for(let i=0;i<wp.count;i++)wp.setZ(i,Math.pow(Math.abs(wp.getX(i))/15,2)*5);const wm=new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 vL,vU;void main(){vU=uv;vL=vec2(position.x*1.1,36.-position.y*1.6);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float uK,uT,uV,uF,uM;uniform vec3 uG,uV2;varying vec2 vL,vU;
// honey: two currents that bend each other, and streams that fold along them. Slow, in its own time; only the outline takes the kick
void main(){vec2 v=(vU-.5)*vec2(30.,8.4),a=abs(v),u=v*vec2(.20,.30)+vec2(.10,-.05)*uF;float t=uF;
 u+=.62*sin(u.yx*1.3+vec2(t*.33,-t*.27));u+=.30*sin(u.yx*2.3+vec2(-t*.21,t*.29));
 float f=.5+.27*sin(u.x*2.+u.y-t*.30)+.23*sin(u.y*2.-u.x-t*.24),q=6.2832*(f*1.45-t*.19),s=.5+.5*cos(q),g=s*s*s;
 vec3 G=uG,P=mix(G,vec3(1.,.16,.62),.62);
 vec3 c=mix(uV2*vec3(.19,.14,.24),mix(G*G*vec3(.60,.48,.50),G*.80,g),smoothstep(.12,.70,s));c+=P*smoothstep(.55,1.,cos(q-1.75))*.13+(G+.10)*smoothstep(.93,1.,cos(q+1.0))*.26+uV2*smoothstep(.25,1.,cos(q-3.3))*.20;
 float d=max(a.y-3.95,a.x*.866+a.y*.5-12.75);gl_FragColor=vec4(c*uV*.80*smoothstep(-.22,-.42,d)+vec3(.42,.5,1.)*(1.-smoothstep(.04,.10,abs(d+.10)))*(.55+.4*uK)+vec3(.004,.004,.014),1.);}`});MK.wall=mesh(wg,wm,0,7.4,-58);PA.still.add(MK.wall)}
  MK.hexM=mk(0);MK.hex=mesh(g,MK.hexM);PA.still.add(MK.hex);MK.hex2=mesh(g,mk(1));MK.hex2.renderOrder=-1;MK.hex2.frustumCulled=false;PA.still.add(MK.hex2);
  // the terraces behind the crowd: thin warm lines
  MK.warm=hot(new THREE.MeshBasicMaterial({color:0xffa850,fog:false}));const it=[];for(const [y,w] of[[4.3,17],[5.5,20],[6.7,23]])for(const s of[-1,1])it.push([s*(w/2+3),y,-56-y,w-3,.09,.09]);PA.still.add(MK.warmO=mkInst(BOX,MK.warm,it));
  MK.disc=soft1('float g=exp(-abs(vP.x)*.35);gl_FragColor=vec4(vec3(.006,.006,.022)+vec3(.05,.03,.2)*g*(.12+.18*uK)*exp(-vZ*.02),1.);',{uS:{value:0}});MK.disc.transparent=false;MK.disc.depthWrite=true;
  const f=new THREE.PlaneGeometry(6.2,66).rotateX(-Math.PI/2).translate(0,0,-30);MK.round=mesh(f,MK.disc,0,.05,0);MK.round.renderOrder=-2;PA.still.add(MK.round)}
 // Hall: light that falls through the windows on both sides
 MK.win=soft1('float e=smoothstep(0.,.25,vU.x)*smoothstep(1.,.75,vU.x);gl_FragColor=vec4(vec3(1.,.8,.55)*e*(.16+.05*uK)*vU.y*vU.y,1.);');MK.win.blending=THREE.AdditiveBlending;
 for(let i=0;i<7;i++)for(const s of[-1,1]){const g=new THREE.PlaneGeometry(4,1);const p=g.attributes.position,z=-10-i*12;for(let k=0;k<4;k++){const u=p.getX(k),v=p.getY(k)+.5;p.setXYZ(k,s*(v?19:7.5),v?16:.2,z+u+(v?0:4))}HALL.still.add(mesh(g,MK.win))}
 // Hall floor: dark and polished, the disc's light lies on it in long streaks and moves as the disc leans
 {const m=soft1('vec2 p=vP.xz;float d=length(vec2((p.x-uL.x)*.55,(p.y-uL.y)*.16));float n=.5+.5*sin(p.y*2.3+sin(p.x*1.7+uT*.5)*1.4);float g=exp(-d*d*.55)*(.75+.25*n),w=exp(-abs(p.x)*.16)*smoothstep(-20.,-62.,p.y);float seam=smoothstep(.03,.0,abs(fract(p.y/4.+uS)-.5)*4.)*.10;vec3 c=uA*(g*(.42+.18*uK)+w*.3+.055*(.6+.8*uK)*exp(-abs(p.x)*.22)*(.7+.3*n))+uB*.05*n;gl_FragColor=vec4((c+vec3(.008,.005,.004))*(1.-seam*4.),1.);',{uS:{value:0},uL:{value:new THREE.Vector2(0,-30)}});m.fragmentShader='uniform float uS;uniform vec2 uL;'+m.fragmentShader;MK.hf=m;MK.hfo=mesh(new THREE.PlaneGeometry(6.2,66).rotateX(-Math.PI/2).translate(0,0,-30),m,0,.05,0);MK.hfo.renderOrder=1;HALL.still.add(MK.hfo)}
 // Stereo: tiles of the ball that catch a spotlight flash white, a few at a time
 {const n=26,p=[];for(let i=0;i<n;i++){const a=(hash(i*2.3)-.5)*2.3,b=(hash(i*4.7)-.42)*1.9,r=5.12;p.push(Math.sin(a)*Math.cos(b)*r,9.6+Math.sin(b)*r,-42+Math.cos(a)*Math.cos(b)*r)}
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.13,'#fff');g.addColorStop(.24,'rgba(255,255,255,.06)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);x.globalCompositeOperation='lighter';for(const [w,h] of[[64,4],[4,64]]){const q=w>h?x.createLinearGradient(0,0,64,0):x.createLinearGradient(0,0,0,64);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,'#fff');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(32-w/2,32-h/2,w,h)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(n*3),3));MK.gl=new THREE.Points(G,new THREE.PointsMaterial({map:new THREE.CanvasTexture(c),size:3.8,vertexColors:true,transparent:true,depthWrite:false,depthTest:false,fog:false,blending:THREE.AdditiveBlending}));MK.gl.renderOrder=3;ROOMS[3].still.add(MK.gl);MK.gv=new Float32Array(n)}
  // Hi: a real LED wall in a frame closes the room behind the rigs; the equaliser is a picture on it: seven lines that grow from the middle (the user's choice over columns)
  {const o=instOf(HI.still,byMat(HI.blueM))[0],z=-104,U={cB:{value:new THREE.Color(.95,.10,2.)},uT:{value:0},uK:{value:0}},W=31,H=11.5;
   const m=new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float uK,uT;uniform vec3 cB;varying vec2 vU;void main(){vec2 p=(vU-vec2(.02,.045))/vec2(.96,.91);vec3 c=vec3(.004,.007,.02);vec2 e=min(vU,1.-vU)*vec2(34.,12.);float ed=min(e.x,e.y);
    if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.){float y=p.y*2.-1.,x=p.x*2.-1.,aa=fwidth(y),am=.74+.18*sin(uT*.9)+.14*uK,en=.12+.88*sqrt(max(0.,1.-x*x)),y0=0.,y2=0.;vec3 l=vec3(0.),h=cB; // the sound wave: one bright line, two thinner ones after it, and a veil between them
     for(int i=0;i<3;i++){float f=float(i),a=p.x*10.-uT*2.6+f*1.15,b=p.x*19.-uT*4.1+f*2.3,m=am*en*(1.-.2*f),yy=m*(.70*sin(a)+.30*sin(b)),sl=m*(7.*cos(a)+5.7*cos(b))*.175,d=abs(y-yy)/sqrt(1.+sl*sl),th=i==0?.045:.020;
      if(i==0)y0=yy;if(i==2)y2=yy;l+=(i==0?h*1.25:cB*.95)*(1.-smoothstep(th,th+aa*1.2,d))+cB*exp(-max(d-th,0.)*(i==0?11.:22.))*(i==0?.40:.12);}
     float in9=clamp(min(y-min(y0,y2),max(y0,y2)-y)*14.,0.,1.);l+=cB*in9*.16;c+=cB*.010+l*(.90+.45*uK);}
    c+=vec3(.3,.45,1.)*(1.-smoothstep(.25,.4,ed))*.8;gl_FragColor=vec4(c,1.);}`});
   const w=mesh(new THREE.PlaneGeometry(W,H),m,0,8.6,z);HI.still.add(w);MK.eq={o,U,w}}
 // DC10: thirteen small neon scribbles that stay where they are, are drawn, held, rubbed out, and come back elsewhere. Their paths are the old ones
 {const g9=DC.scroll.children.filter(o=>o.material===DC.doodM[0]||o.material===DC.doodM[1]);g9.forEach(o=>o.layers.disableAll());MK.dd=[...Array(13)].map((_,i)=>{const k=[2,3,6,4,2,3,1,6,5,4,3,2,6][i],m=new THREE.ShaderMaterial({uniforms:{color:{value:new THREE.Color()},a:{value:0},b:{value:1},w:{value:0}},vertexShader:'uniform float w;varying vec3 n,e;varying float u;void main(){u=uv.x;vec3 p=position;vec4 q=modelViewMatrix*vec4(p,1.);n=normalMatrix*normal;e=-q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform vec3 color;uniform float a,b;varying vec3 n,e;varying float u;void main(){if(u<a||u>b)discard;float f=abs(dot(normalize(n),normalize(e))),tip=exp(-(b-u)*28.)*step(b,.995);gl_FragColor=vec4(color*(.75+.35*f+1.6*tip)+vec3(dot(color,vec3(.33)))*(pow(f,8.)*.08+tip*.6),1.);}'}),o=mesh(new THREE.TubeGeometry(g9[k].geometry.parameters.path,90,k===5?.13:.11,6),m),c=[0xff7a08,0x24ff10,0xff3a10][i%5===4?2:i&1],h=mkPoints([0,0,0],c,6,.4);h.material.fog=false;DC.still.add(o,h);return{m,o,h,pt:o.geometry.parameters.path.getPoints(56),c:new THREE.Color(c),i}});}
}
// the old game's square gates over the track
MK.old=[];scene.traverse(o=>{if(o.isInstancedMesh&&o.material.isMeshBasicMaterial&&o.instanceMatrix.count===144)MK.old.push(o)});
HI.levels.forEach(L=>tint(L.mesh)); // ready before play: a colour added later makes a phone stop for a moment
// what a room looks like, on top of what it does by itself
function roomLook(t,dF,wi,q,kick,hat,cols,ten){const bt=beatAt(t);MK.win.uniforms.uK.value=MK.disc.uniforms.uK.value=kick;MK.win.uniforms.uT.value=MK.disc.uniforms.uT.value=bt;
 for(const o of MK.old)o.visible=WILD||(!q&&(!!psyMoment(t)||levelNow()===3));
 if(wi===0){MK.hf.uniforms.uK.value=kick;MK.hf.uniforms.uT.value=beatAt(t);MK.hf.uniforms.uA.value.set(q?0xffa040:0xffd9a8);MK.hf.uniforms.uB.value.set(0x2a6cff);MK.hf.uniforms.uS.value=0;MK.hf.uniforms.uL.value.set(3.5*Math.sin(beatAt(t)*Math.PI/24+.6),-30+6*Math.sin(beatAt(t)*Math.PI/14));// the disc lies in the air over the dance floor: it sinks and rises, and leans one way and then the other
  const bt=beatAt(t),A=q?.8:1.1,y=1.6*Math.sin(bt*Math.PI/24)*A,rx=.16*Math.sin(bt*Math.PI/14)*A,rz=.13*Math.cos(bt*Math.PI/24)*A/* one swing in about 25 s (v51; it was 8 s, on the beat) */;HALL.disc.visible=HALL.rim.visible=!HALL.lava.visible;
  for(const o of[HALL.disc,HALL.rim]){o.position.set(0,(o===HALL.disc?15.4:15.3)+y,-50);o.rotation.set(rx,0,rz);o.scale.setScalar(1)}HALL.rim.material.color.multiplyScalar(1.5);HALL.discGlow.position.z=14;HALL.discGlow.material.opacity*=1.5;
  mv.gyro.forEach((o,k)=>{o.visible=true;o.position.set(0,13.6+y*.6,-48);o.rotation.set(Math.PI/2+Math.sin(bt*Math.PI/(8+k*4)+k)*1.25*A,Math.cos(bt*Math.PI/(6+k*3)+k*2)*.9*A,0);o.scale.setScalar(1);o.material.color.set(k===1?0xff9a3a:0xffc070).multiplyScalar((q?.8:1.3)+.35*kick)})}
 if(wi===3&&pairOn()){ST.bulbs.material.color.copy(pairC(3,0,_pw));}if(wi===1){if(pairOn())MK.eq.U.cB.value.copy(pairC(1,0,_pw)).multiplyScalar(1.7);const sz=HI.scroll.position.z,row0=MK.row=(MK.row||0)+(sz<(MK.sz||0)-7?1:0);
  // every rig hangs from its own motors and moves by itself, never on the beat (the user's rule)
  MK.sz=sz;HI.blueGlow.material.opacity*=.3;HI.spineM.color.multiplyScalar(.3);const P=[];HI.levels.forEach((L,k)=>{L.m.color.set(pairOn()?0xffffff:0xff6af0).multiplyScalar(q?.8:1.5);const o=L.mesh,a=o.instanceMatrix.array;for(let i=0;i<o.count;i++){const c=i>>2,id=(row0+(c>>1))*2+(c&1);if(P[c]===undefined){const h=hash(id*1.37+3),h2=hash(id*2.91+7),per=5+3.5*h;P[c]=[Math.max(-1,Math.min(1,1.25*Math.sin((t/per+h2)*2*Math.PI))),Math.sin((t/(per*1.45)+h)*2*Math.PI)]}const w=P[c][0],z0=15-(c>>1)*15-7.5+sz,cr=metalU.uCam.value/* the camera inside the room. Up to v50 its place along the track stood here, which grows all song long, and the rigs were pressed flat within a minute */,u0=Math.min(1,Math.max(0,(cr.z-z0)/(cr.z+104))),lo=cr.y+(14.6-cr.y)*u0,/* v51: the whole rig travels, the top frame too, and the frames under it fan out and fold up; up to v50 a limit ate most of it. All of it stays above the line to the screen */D9=Math.min(9,(15-lo)*.92),off=D9*.3*(.5+.5*P[c][1]),st=Math.max(.05,(D9-off)/3.45*(.5+.46*w));a[i*16+13]=z0<-88||k>3?300:-off-k*st*1.15;o.setColorAt(i,(pairOn()?pairC(1,1,_lc).lerp(WHITE,.12).multiplyScalar(1.25):_lc.setRGB(1.,.5,.9)).multiplyScalar(Math.exp(Math.min(0,z0+8)*.016)*.4+.85*Math.max(0,w)))}o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true});
  {const E=MK.eq;E.o.visible=false;E.U.uK.value=CALM?kick*.4:kick;E.U.uT.value=bt}}
 if(wi===2){// the room stays as it is: only the neon scribbles change
  // small scribbles that live on their own: each draws itself, drifts, turns and wriggles, rubs itself out and starts again elsewhere. None of it waits for the beat
  comp.exposure*=1.3;
  for(const d of MK.dd){const i=d.i,L=2.6+2.2*hash(i*2.7),T=t/L+hash(i*5.9),n=Math.floor(T),p=T-n,s1=hash(i*3.3+n*1.7),s2=hash(i*7.1+n*2.9),z=-15-20*((i*.382+n*.27)%1),wx=3+(-z)*.24,x0=(((i*.618+n*.31)%1)*2-1)*wx,y0=5+3.4*s2,sn=s1>.5?1:-1,up=Math.min(1,p/.34),dn=Math.max(0,(p-.62)/.34);
   d.o.position.set(x0,y0,z);d.o.rotation.set(0,0,(s1-.5)*2.4);d.o.scale.setScalar((.72+.4*s2)*(-z)/22);d.m.uniforms.a.value=dn;d.m.uniforms.b.value=up;d.m.uniforms.w.value=t+i;
   const fl=!CALM&&hash(Math.floor(t*11)+i*9.7)>.93?.45:1,v=(q?.5:1)*fl*(1.9+.15*kick);d.m.uniforms.color.value.copy(d.c).multiplyScalar(v);d.h.position.copy(d.o.position);d.h.material.opacity=.3*v*up*(1-dn)}
}
 if(wi===3){// v51: the cages hang from motors, rise, sink, turn and tilt; the beams over your head sweep slowly. Each takes its own time, never the beat
  if(!MK.cage){MK.cage=ST.still.children.filter(o=>o.material===ST.wireM).map(o=>({o,y:o.position.y,r:o.rotation.y}));MK.bm=ST.still.children.filter(o=>o.material===ST.beamM).map(o=>({o,d:o.position.clone().sub(ST.ball.position)}))}
  MK.cage.forEach((c,i)=>{const h=hash(i*3.7+1),p=7+4*h,a=Math.sin((t/p+h)*6.2832),b=Math.sin((t/(p*1.37)+h*2.3)*6.2832);c.o.position.y=c.y+1.9*a;c.o.rotation.set(.1*b,c.r+.32*b,.09*a)});
  MK.bm.forEach((c,i)=>{const h=hash(i*5.3+2),a=.3*Math.sin((t/(9+4*h)+h)*6.2832);_lp.copy(c.d).applyAxisAngle(_U,a);c.o.position.copy(ST.ball.position).add(_lp);c.o.quaternion.setFromUnitVectors(_U,_lp.normalize())});
  comp.exposure*=.8;{const A=MK.gl.geometry.attributes.color;for(let i=0;i<MK.gv.length;i++){const f=hash(i*3.1+Math.floor(t*2.3+i*.37)*1.37)>.91?1:0;MK.gv[i]=Math.max(f,MK.gv[i]*Math.exp(-dF*(CALM?2.5:5)));const v=.05+4*MK.gv[i]*(q?.6:1);A.setXYZ(i,v,v,v*1.05)}A.needsUpdate=true}}
 if(wi===4){for(const o of PA.scroll.children)if(o.material===PA.barM||o===PA.halo||(o.isInstancedMesh&&o.count<200&&!o.userData.keep&&!PA.crowd.children.includes(o)))o.visible=false;PA.stage.material.opacity*=.6;PA.still.children.forEach(o=>{if(o.geometry&&o.geometry.parameters&&o.geometry.parameters.width===56)o.visible=false});
  const u=MK.hexM.uniforms;u.uK.value=kick;u.uM.value=1;{let c=COL();if(PSYONE&&psyB>.02)c=psyAll(c,bt);const f=(o,x)=>{o.copy(x);const m=Math.max(o.r,o.g,o.b,.01);o.multiplyScalar(1/m)};f(u.uG.value,c[0]);f(u.uV2.value,c[1])}u.uT.value=bt;u.uF.value=t;MK.hv+=((q?.12:1)-MK.hv)*Math.min(1,dF*2);u.uV.value=MK.hv*(1-.4*archK*(1-PSY));u.uS.value=q?ten:0;MK.warm.color.set(0xffa850).multiplyScalar(.75+.3*kick)}
}
// blocks that swell in a slow wave, for the tiles on the board
const swellP=(bt,c,r)=>psyG&&!CALM?psyG*(.07+.21*Math.sin(bt*PI/2-Math.hypot(c-3.5,r-6)*.85)):0;
// every block takes part: solids run through the warm colours, rings through the cool ones, so the two can never be mixed up
const PSW=[0,1].map(k=>[...Array(24)].map((_,i)=>{const w=.5+.5*Math.sin(i/24*PI*2);return new THREE.Color().setHSL(k?.49+.2*w:(.90+.22*w)%1,1,k?.52:.5)})),psA=[WHITE,WHITE,WHITE];
// a finished patch has one colour, that of its lowest left block, so it says "this matched" at a glance (both judges)
let psyAtT=-1;const psyRoot=new Map(),psyRoots=t=>{if(psyAtT===t)return;psyAtT=t;psyRoot.clear();for(let c=0;c<N;c++)for(let r=M-1;r>=0;r--){const k0=r*N+c;if(!mark.has(k0)||psyRoot.has(k0)||!grid[k0])continue;const st=[k0];psyRoot.set(k0,k0);while(st.length){const k=st.pop(),x=k%N;for(const n of[x?k-1:-1,x<N-1?k+1:-1,k-N,k+N])if(n>=0&&n<N*M&&mark.has(n)&&!psyRoot.has(n)&&grid[n]&&grid[n].c===grid[k0].c){psyRoot.set(n,k0);st.push(n)}}}};
const PSYONE=true,GOLD=new THREE.Color(0xffc02a),psyAll=(cols,bt)=>{const u=((bt/32%1)+1)%1*24,i=Math.floor(u);for(const k of[0,1])psA[k]=_pc[k].copy(cols[k]).lerp(_px.copy(PSW[k][i]).lerp(PSW[k][(i+1)%24],u-i),psyB);psA[2]=cols[2];return psA},_px=new THREE.Color();
const psyCols=(cols,bt,c,r)=>{if(psyB<.02||PSYONE)return cols;psyRoots(bt);const k0=psyRoot.get(r*N+c);if(k0!==undefined){c=k0%N;r=Math.floor(k0/N)}const i=((Math.floor((Math.hypot(c-3.5,r-6)*.05-bt/12)*24)%24)+24)%24;for(const k of[0,1])psA[k]=_pc[k].copy(cols[k]).lerp(PSW[k][i],psyB);psA[2]=cols[2];return psA},_pc=[new THREE.Color(),new THREE.Color()];
let psyHold=1;const ARCH=[[0xffa020,0x18a0ff],[0xff20c8,0x2060ff],[0xff3a10,0x18e0c0],[0xff2080,0x2060ff],[0xff20a0,0x1870ff]].map(a=>a.map(x=>new THREE.Color(x)));
// the moments: how far each one is up, and what it does
function moments(t,dF,wi,q,kick,cols){const bt=beatAt(t),on=(playing||OPEN)&&t>T0&&!q,m=psyMoment(t),go=(v,k,u=4,d=1.6)=>v+((k?1:0)-v)*Math.min(1,dF*(k?u:d));
 PSY=go(PSY,m,1.6,1.2);psyG=Math.max(PSY,WILD&&on?.6:0);{const to=coach||(tw&&tw.k==='third')||(cur2&&[cur2,...queue].some(b=>b.k.some(o=>o&&o.c===2)))||grid&&grid.some(o=>o&&o.c===2)?0:1;psyHold+=(to-psyHold)*Math.min(1,dF*3)} // while a third colour is about, the stack keeps the plain colours: a changing one could look just like it
 psyB=coach?0:(WILD&&!OPEN?1:PSY)*psyHold;
 if(bt<tileAt||bt<dashAt||bt<archAt)tileAt=dashAt=archAt=bt-64;
 const T=on&&!OPEN&&(m||levelNow()===3),A=on&&!m&&archTime(t),S2=on&&!PSY&&(dbl()||encOn);
 if(T&&tileK<.02)tileAt=bt;if(A&&archK<.02)archAt=bt;if(S2&&dashK<.02)dashAt=bt;tileK=go(tileK,T);archK=go(archK,A,5);dashK=go(dashK,S2);
 if(psyG>0)comp.sat*=1+(.35*PSY+(WILD?.15*(1-PSY):0));
 danceF.renderOrder=4;danceF.position.y=.05;if(tileK>.02&&!WILD){const u=tileK*(1-PSY);comp.exposure*=1+.22*u;comp.sat*=1+.18*u}
 if(WILD){halo.visible=wi!==4;return}
 danceF.visible=tileK>.02;const HU=on&&!PSY&&levelNow()===3;const PS=on&&!!m;halo.visible=dashK>.02||HU||(PS&&wi!==4);eq.visible=floorL.visible=PS;frames3.forEach((o,i)=>o.visible=(archK>.02||HU||PS)&&i===wi); // Hands Up: the big frames fly at you as up to v48, one a beat (the user missed them)
 // the floor lights up row by row, from your blocks to the stage
 if(danceF.visible){const sa=bt-tileAt,F=danceF.instanceColor.array;for(let k=0;k<TRW;k++){const lit=Math.max(0,Math.min(1,sa*7-k))*tileK*1.35,e=Math.exp(-((sa*7-k)**2)*.18);for(let c=0;c<TC;c++){const i=(k*TC+c)*3;for(let j=0;j<3;j++)F[i+j]=(F[i+j]+.015)*lit+e*(j===2?1.1:.9)}}danceF.instanceColor.needsUpdate=true}
 // light runs round the stage; in Pacha round a hexagon, like the ceiling
 if(halo.visible&&!HU&&!PS){const sa=bt-dashAt,z=(1+.9*Math.exp(-sa*1.4))*dashK,F=halo.instanceColor.array,run=(bt*.5)%1,R=wi===4?8.4:6.9;
  for(let i=0;i<HN*2;i++){const inn=i>=HN,u=(i%HN)/HN,a=u*PI*2,d=((u-run*(inn?-1:1))%1+1)%1,v=(.05+7*Math.exp(-d*9)+7*Math.exp(-((d+.5)%1)*9))*z*(.8+.5*kick),c=cols[inn?1:0],s=(Math.floor((a-PI/6)/(PI/3))+.5)*PI/3+PI/6,r=(wi===4?R*Math.cos(PI/6)/Math.cos(a-s):R)*(inn?.88:1);
   F[i*3]=c.r*v;F[i*3+1]=c.g*v;F[i*3+2]=c.b*v;_lq.setFromAxisAngle(_zx,(wi===4?s:a)-PI/2);halo.setMatrixAt(i,_lm.compose(_lp.set(Math.cos(a)*r,HY[wi]+Math.sin(a)*r,-34),_lq,_ls.set(PI*2*R/HN*.8,inn?.5:1+.5*kick,1)))}halo.instanceColor.needsUpdate=halo.instanceMatrix.needsUpdate=true}
 // arches come towards you, one on every bar: few, in full colour, brighter as they near. The first two bars come faster
 if(archK>.02&&!PS&&!HU){const o=frames3[wi],sp=32,sa=bt-archAt,far=bt*8+32*(1-Math.exp(-sa*.4)),off=((far%sp)+sp)%sp,idx=Math.floor(far/sp),P=PSY>.3?PAL3(wi,cols):ARCH[wi],z=1+.8*Math.exp(-sa*.3);
  for(let j=0;j<o.count;j++){const d=j*sp-off+2;if(j>4){o.setMatrixAt(j,HIDE);continue}const r=6.8*(1+.04*kick),n=((j+idx)%6+6)%6;o.setMatrixAt(j,_lm.compose(_lp.set(0,wi===1||wi===2?6:7,-d),_lq.identity(),_ls.set(r,r*1.12,1)));
   o.setColorAt(j,_lc.copy(P[n%P.length]).multiplyScalar((1.5+1.6*kick)*z*archK*(.7+2*Math.exp(-d*.03))*Math.min(1,d/6)*Math.min(1,Math.max(0,(134-d)/40))))}o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true}
}

// the neon scribbles of DC10 shine through the dark glass: along each line the glass is taken away, softly
function neonHoles(){const w=innerWidth;if(!(MK.dd&&worldAt(gt())===2))return;cx.save();cx.globalCompositeOperation='destination-out';cx.lineCap=cx.lineJoin='round';
 for(const d of MK.dd){const U=d.m.uniforms,a=Math.max(0,U.a.value),b=Math.min(1,U.b.value),n=d.pt.length-1;if(b-a<.02||!d.o.visible)continue;d.o.updateWorldMatrix(true,false);cx.beginPath();let on=0;
  for(let i=Math.floor(a*n);i<=Math.ceil(b*n);i++){NH.copy(d.pt[i]).applyMatrix4(d.o.matrixWorld).project(cam);const x=(NH.x*.5+.5)*VW,y=(.5-NH.y*.5)*innerHeight;on++?cx.lineTo(x,y):cx.moveTo(x,y)}
  for(const [z,k] of[[26,.12],[17,.2],[10,.55]]){cx.lineWidth=z;cx.strokeStyle='rgba(0,0,0,'+k+')';cx.stroke()}}cx.restore()}
const NH=new THREE.Vector3();
