// ================= the opening =================
// The name stands on the dance floor of the room the song will start in, with that room in full swing. Play: it bursts, and the board comes up.
// OPEN is the room's own clock while no music plays: everything that asks for the time of the song gets a steady groove instead (see src/03).
const {B:SB,COLS:SC2}=INTRO,sign=(()=>{const g=new THREE.Group();labRoot.add(g);
  // one rounded cube for all of them; its grid is finer at the corners
  const G=[-.5,-.455,-.37,0,.37,.455,.5],R=.13,geo=new THREE.BoxGeometry(1,1,1,6,6,6),p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv,aF=new Float32Array(p.count),v=new THREE.Vector3(),c=new THREE.Vector3(),snap=x=>G[Math.round((x+.5)*6)];
  for(let i=0;i<p.count;i++){v.set(snap(p.getX(i)),snap(p.getY(i)),snap(p.getZ(i)));aF[i]=n.getZ(i)>.5?1:0;uv.setXY(i,snap(uv.getX(i)-.5)+.5,snap(uv.getY(i)-.5)+.5);c.copy(v).clampScalar(-.5+R,.5-R);v.sub(c).normalize();n.setXYZ(i,v.x,v.y,v.z);c.addScaledVector(v,R);p.setXYZ(i,c.x,c.y,c.z)}
  geo.setAttribute('aF',new THREE.BufferAttribute(aF,1));geo.setAttribute('aC',new THREE.InstancedBufferAttribute(new Float32Array(SB.flatMap(b=>[b.cell,b.ring])),2));const aI=new THREE.InstancedBufferAttribute(new Float32Array(SB.length),1);aI.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('aI',aI);
  const tex=new THREE.CanvasTexture(INTRO.atlas);tex.colorSpace=THREE.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter;
  const mat=mir=>new THREE.ShaderMaterial({uniforms:{tA:{value:tex},uM:{value:1}},transparent:true,...mir?{side:THREE.DoubleSide,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending}:{},
    vertexShader:'attribute float aF,aI;attribute vec2 aC;varying vec2 vU;varying vec3 vN,vV;varying float vI,vY;void main(){float c=mix(aC.y,aC.x,aF);vU=(vec2(mod(c,4.),3.-floor(c/4.))+clamp(uv,.004,.996))*.25;vec4 w=instanceMatrix*vec4(position,1.);vY=w.y;vN=normalMatrix*mat3(instanceMatrix)*normal;vec4 m=modelViewMatrix*w;vV=m.xyz;vI=aI;gl_Position=projectionMatrix*m;}',
    fragmentShader:'uniform sampler2D tA;uniform float uM;varying vec2 vU;varying vec3 vN,vV;varying float vI,vY;void main(){vec3 c=texture2D(tA,vU).rgb*vI;'+(mir?'c*=.3*max(0.,1.+vY*.3)*uM;':'vec3 n=normalize(vN);float e=pow(1.-max(0.,dot(n,normalize(-vV))),3.);c+=(vec3(.05)+c)*e*.5+vec3(.03)*max(0.,n.y);')+'gl_FragColor=vec4(c,1.);}'});
  const im=m=>{const o=new THREE.InstancedMesh(geo,m,SB.length);o.frustumCulled=false;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);g.add(o);return o},main=im(mat(0)),mir=im(mat(1));main.renderOrder=6;mir.renderOrder=5.8;
  const veil=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshBasicMaterial({color:0x020104,transparent:true,depthTest:false,depthWrite:false,fog:false}));veil.renderOrder=5.5;veil.frustumCulled=false;veil.position.z=-9.5;g.add(veil);
  const floor=SC2.map((h,i)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),addM({map:glowTex,depthTest:true}));o.renderOrder=5.7;o.position.set(0,.03+.01*i,i?-6.2:-8.5);o.scale.set(i?11:14,1,i?6:9);o.userData.c=new THREE.Color(h);o.frustumCulled=false;g.add(o);return o});
  g.visible=false;return {g,main,mir,veil,floor,aI}})();
// The first tap lets the phone make sound: the song starts, and simply plays on when the board comes up. Never skip around in it here:
// SoundCloud answers a skip with seconds of silence, and each start is asked for once only (v41 did both, and the user heard gaps and jumps)
const PRE={on:false,at:0},opened=x=>{if(PRE.at&&now()-PRE.at<30000)opLog+=(opLog?', ':'')+x+' '+((now()-PRE.at)/1000).toFixed(1)};let opLog='';
w.bind(SC.Widget.Events.PLAY,()=>{if(!priming)opened('play')});w.bind(SC.Widget.Events.PAUSE,()=>opened('pause'));
const SKIP=()=>{try{sessionStorage.setItem('htb-skip','1')}catch(e){}}; // a song picked from the list goes straight to the name
OPEN={w:SONG.world,b0:64,at:now(),lit:0,tap:0,wait:false,
  // the song's own tempo, somewhere in a steady part
  t(){if(this.wait&&playing&&!stalled){const a=this.last,b=gt();OPEN=null;blastT+=b-a;for(const j of jets2)j.t0+=b-a;for(const x of hits)x.t+=b-a;comp.cut();return b}
    const n=now(),free=this.last===undefined?T0+this.b0*SPB:this.last+(n-this.at)/1000;this.at=n;
    if(PRE.on&&playing&&!stalled){if(!PRE.heard){PRE.heard=true;opened('sound')}if(gt()>END-35){toStart();w.seekTo(0)}const g=gt();if(this.sh===undefined||Math.abs(g+this.sh-free)>.5)this.sh=Math.round((free-g)/SPB)*SPB;return this.last=g+this.sh} // on the beat of the song you hear
    return this.last=free}};
// the tap on the first screen
function letIn(){if(!INTRO.gate)return;INTRO.gate=false;INTRO.t0=now();INTRO.el.classList.remove('gate');PRE.on=starting=true;PRE.at=now();priming=false;if(!playing&&ready)w.play();thumps()}
// each block of the name lands with a thump, speakers deeper than lamps. Only here: in the game the user turned landing sounds down
function thumps(n=0){if(!FXM)return;sndWake();if(!ac)return;if(ac.state!=='running'){if(n<25)setTimeout(()=>thumps(n+1),40);return}const t0=ac.currentTime+(INTRO.t0-now())/1000;for(const b of SB.slice(0,INTRO.NBOOT)){const t=t0+b.d+.34;if(t>ac.currentTime)thump(ac,acOut,noise,t,b.ring,b.k==='name'?1:.5)}}
function thump(c,out,buf,t,ring,k){const o=c.createOscillator(),g=c.createGain(),s=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain();
  o.frequency.setValueAtTime(ring?300:190,t);o.frequency.exponentialRampToValueAtTime(ring?95:52,t+.07);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime((ring?.3:.5)*k,t+.002);g.gain.exponentialRampToValueAtTime(.001,t+(ring?.13:.2));o.connect(g);g.connect(out);o.start(t);o.stop(t+.22);
  s.buffer=buf;f.type='bandpass';f.Q.value=.8;f.frequency.value=ring?3200:1500;v.gain.setValueAtTime(.22*k,t);v.gain.exponentialRampToValueAtTime(.001,t+.035);s.connect(f);f.connect(v);v.connect(out);s.start(t,(t*7)%1);s.stop(t+.05)}
if(INTRO.gate){const p=INTRO.el.querySelector('.g b'),open=()=>{if(!INTRO.gate||INTRO.el.onclick)return;p.textContent='TAP TO START';INTRO.el.classList.add('ready');INTRO.el.onclick=letIn};const soon=()=>setTimeout(open,1000);if(ready)soon();else{w.bind(SC.Widget.Events.READY,soon);setTimeout(open,12000)}}
const introEase=x=>x<=0?0:x>=1?1:x*x*(3-2*x),_iq=new THREE.Quaternion(),_ip=new THREE.Vector3(),_ie=new THREE.Euler();
let introEnd=0; // when the last blocks of the name are gone
function openShow(t,cols){const n=now(),O=OPEN;if(!O&&n>introEnd){sign.g.visible=false;return}
  if(!introOn.lit){if(n-INTRO.t0<INTRO.BUILT&&!introOn.tap)return;introOn.lit=n}
  const u=(n-introOn.lit)/1000,e=introOn.tap?(n-introOn.tap)/1000:0,K=CALM?.45:1,bt=beatAt(t);sign.g.visible=e<1.25;if(!sign.g.visible)return;
  if(!introOn.off&&(u>.06||e)){introOn.off=true;INTRO.el.classList.add('off');setTimeout(()=>INTRO.el.remove(),420);$('labstart')&&$('labstart').classList.add('on')}
  SB.forEach((b,i)=>{let {x,y,z,s,ry,rz}=b,rx=0,I=b.k==='name'?(b.ring?1.08:1.15):b.k==='air'?.85:b.k==='pile'?.85*Math.exp((z+7)*.07):.62,fl=0;
    if(b.k==='air'){const A=b.a+u*.3;x=Math.cos(A)*b.R;y+=Math.sin(A)*b.R*.95+(1-introEase((u-b.d)/1.1))*8;z+=Math.sin(A*2+i)*.8;rx=u*(h1(i+5)-.5)*1.3+i;ry+=u*(h1(i+6)-.5)*1.5}
    else if(b.k==='pile'){const a=(u-.15-b.d)/.34,q=Math.min(1,Math.max(0,a)),since=(a-1)*.34;y+=(1-q*q)*11;if(since>0){y+=.15*Math.exp(-since*7)*Math.abs(Math.sin(since*13));fl=Math.exp(-since*4)}}
    const bp=bt-(b.k==='name'||b.k==='base'?Math.abs(b.x)*.05+(2.5-b.y)*.06:.12+Math.abs(z+7)*.02),ph=bp-Math.floor(bp),pu=e?0:Math.exp(-ph*5)*Math.min(1,ph*14)*1.6*K*introEase((u-.4)/.5);
    if(e){const o=1-Math.exp(-e*1.7),A=h1(i+60);x+=(b.x*1.5+(A-.5)*2.5)*o*2.2;y+=(b.y>3.6||b.k==='pile'?2*h1(i+61)-1:3+5*h1(i+61)-b.y*.8)*o-1.5*e*e;z+=(h1(i+62)*8-1.5)*o;ry+=e*(h1(i+63)-.5)*9;rx+=e*(h1(i+64)-.5)*9;rz+=e*(A-.5)*6}
    const k=Math.max(.0001,1-introEase((e-.55)/.6))*s*(1+.075*pu);_iq.setFromEuler(_ie.set(rx,ry,rz));sign.main.setMatrixAt(i,_lm.compose(_ip.set(x,y,z),_iq,_ls.setScalar(k)));
    sign.mir.setMatrixAt(i,y<4.5&&b.k!=='air'?_lm.premultiply(FLIP):HIDE);sign.aI.setX(i,I*(1+1.6*fl*K+.55*pu+(e?.8*K*Math.exp(-e*4):0)))});
  sign.main.instanceMatrix.needsUpdate=sign.mir.instanceMatrix.needsUpdate=sign.aI.needsUpdate=true;
  const on=introEase(u/1.1),go=e?Math.exp(-e*3):1;sign.mir.material.uniforms.uM.value=on;sign.floor.forEach((o,i)=>o.material.color.copy(o.userData.c).multiplyScalar((i?.5:.35)*on*go));
  const w=worldAt(t),dk=e?.24*(1-introEase(e/.3)):1-on*(w===0?.5:w===2?.64:.76);sign.veil.material.opacity=dk;sign.veil.visible=dk>.004;
  // the camera: the loading page's own view at first, then a slow walk around the name. After Play it glides to where you play
  const {W,H,s,cy}=INTRO.size(),mix=introEase((e-.12)/.9),q0=_iq.copy(cam.quaternion).clone(),p0=cam.position.clone(),f0=Math.tan(cam.fov*PI/360),V=(x,y,z)=>labRoot.localToWorld(new THREE.Vector3(x,y,z)),a=u*.16;
  cam.position.copy(V(INTRO.CAM[0]+1.5*Math.sin(a)*(CALM?.6:1),INTRO.CAM[1]+.25*(1-Math.cos(a)),INTRO.CAM[2]-.6*introEase(u/7)));cam.up.set(0,1,0);cam.lookAt(V(...INTRO.AIM));cam.position.lerp(p0,mix);cam.quaternion.slerp(q0,mix);cam.updateMatrixWorld();
  cam.fov=Math.atan((H/2/(INTRO.F*s))*(1-mix)+f0*mix)*360/PI;cam.updateProjectionMatrix();cam.projectionMatrix.elements[9]-=(1-2*cy/H)*(1-mix)}
const h1=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)},FLIP=new THREE.Matrix4().makeScale(1,-1,1);
const introOn={lit:0,tap:0,off:false};
// Play, or any other way the music starts
function openGo(){if(introOn.tap||!OPEN)return;const t=OPEN.last||T0+64*SPB;introOn.tap=now();introEnd=introOn.tap+1300;OPEN.wait=true;streak=0;
  blastT=t;blastK=CALM?.2:.6;throwCubes(CALM?.4:.7);cannons(t,2);hits.push({t,c:1,k:CALM?1:2.2});boom=CALM?.2:.5;setTimeout(()=>$('game').classList.remove('opening'),750);playSnd()}
// the name bursts with a rush of air: the first thing a phone lets us sound, while the song is still on its way
function playSnd(n=0){if(!FXM)return;sndWake();if(!ac)return;if(ac.state!=='running'){if(n<16)setTimeout(()=>playSnd(n+1),40);return}const a=ac.currentTime+.01;sweep(ac,acOut,noise,a,a+.1,.5,SPB,true)}
