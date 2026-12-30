// ================= polished metal track and glossy floor: they mirror the lights of the room you are in =================
// No second render: for each pixel the reflected ray is intersected with the room's light fixtures, which are described
// again here as simple lines and bars. If a room's lights move in 07_club_worlds.js, move them here too.
const metalU=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uRoom:{value:new THREE.Matrix4()},uCam:{value:new THREE.Vector3()},uW:{value:0},uScroll:{value:0},uStep:{value:0.6},uS0:{value:0},uPulse:{value:0},uHit:{value:9},
  uFr:{value:new THREE.Vector2(30,0)},uHi:{value:new THREE.Color()},uB:{value:new THREE.Color()},uLamp:{value:1},uRail:{value:1},uLit:{value:1}}]);
// R: brushing along the track, G: scuffs, B: cloudy wear
const surfT=(()=>{const N=512,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N),d=im.data,r=seededR(11);
  const lat=(n,m)=>{const a=[];for(let i=0;i<n*m;i++)a.push(r());return (u,v)=>{const X=u*n,Y=v*m,i=Math.floor(X),j=Math.floor(Y),f=X-i,g=Y-j,s=f*f*(3-2*f),t=g*g*(3-2*g),A=(p,q)=>a[(p%n)+(q%m)*n];return (A(i,j)*(1-s)+A(i+1,j)*s)*(1-t)+(A(i,j+1)*(1-s)+A(i+1,j+1)*s)*t}};
  const b1=lat(256,10),b2=lat(128,24),b3=lat(48,6),c1=lat(5,5),c2=lat(13,13),c3=lat(40,40);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i/N,v=j/N,k=(i+j*N)*4;d[k]=255*(b1(u,v)*.72+b2(u,v)*.28);d[k+1]=0;d[k+2]=255*Math.min(1,Math.max(0,(c1(u,v)*.5+c2(u,v)*.32+c3(u,v)*.18-.25)*2));d[k+3]=255}
  x.putImageData(im,0,0);x.globalCompositeOperation='lighter';for(let i=0;i<90;i++){x.strokeStyle=`rgba(0,${60+r()*170|0},0,1)`;x.lineWidth=.5+r()*.9;const a=r()*N,b=r()*N,l=8+r()*60,an=Math.PI/2+(r()-.5)*(r()<.2?2.4:.5);x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+Math.cos(an)*l*.5+r()*4,b+Math.sin(an)*l*.5,a+Math.cos(an)*l,b+Math.sin(an)*l);x.stroke()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.colorSpace=THREE.NoColorSpace;return t})();
function seededR(s){return()=>(s=(s*16807)%2147483647)/2147483647}
metalU.uSurf={value:surfT};
const NREF=8;metalU.uNt={value:Array.from({length:NREF},()=>new THREE.Vector4(0,0,50,0))}; // glowing notes near you, in room space
// where the track runs in room space, every 7 m ahead of you (x across, y up); the crowd and the floor make way for it
const NBEND=22;metalU.uBend={value:Array.from({length:NBEND},()=>new THREE.Vector2())};metalU.uFork={value:999};metalU.uWall={value:16};
const BEND=`uniform vec2 uBend[${NBEND}];vec2 bendAt(float d){float k=clamp(d/7.,0.,${NBEND-1}.-.01);int i=int(k);return mix(uBend[i],uBend[i+1],k-float(i));}\n`;
const RM={uSun:{value:0},uFire:{value:0},uGold:{value:0},uCharge:{value:0},uBallA:{value:0},uHat:{value:0},uAge:{value:99},uPl:{value:99}};Object.assign(metalU,RM);
// spots of light thrown by the mirror ball, worked out for any surface from its direction to the ball
const FLECK=`uniform float uBallA;float fleck(vec3 p){vec3 d=p-vec3(0.,9.6,-42.);float L=length(d);d/=L;float ca=cos(uBallA),sa=sin(uBallA);d.xz=mat2(ca,-sa,sa,ca)*d.xz;float la=asin(clamp(d.y,-1.,1.))*15.,row=floor(la),C=max(4.,floor(94.*cos((row+.5)/15.))),lo=(atan(d.z,d.x)*.1591549+.5)*C;
 vec2 id=vec2(row,floor(lo));float r=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453);vec2 q=abs(vec2(fract(lo),fract(la))-.5-(vec2(r,fract(r*7.7))-.5)*.5);float s=.09+.08*fract(r*13.);return step(.6,r)*(1.-smoothstep(s*.4,s,max(q.x,q.y)))*(.4+.8*fract(r*31.))*exp(-L*.012);}\n`;
const metalMat=def=>new THREE.ShaderMaterial({uniforms:metalU,fog:true,defines:def,
vertexShader:`
${BEND}uniform mat4 uRoom;uniform float uS0;varying vec3 vP,vN,vT,vS,vL;varying float vId;
#include <fog_pars_vertex>
void main(){
#ifdef USE_INSTANCING
 mat4 I=instanceMatrix;vId=mod(uS0+float(gl_InstanceID),64.);
#else
 mat4 I=mat4(1.);vId=0.;
#endif
 mat4 M=uRoom*modelMatrix*I;vL=position;vec4 p=M*vec4(position,1.);vec3 pos=position;
#ifdef FLOOR
 float dip=min(0.,bendAt(-p.z).y);p.y+=dip;pos.y+=dip;
#endif
 vP=p.xyz;vN=mat3(M)*normal;vT=normalize(mat3(M)*vec3(0.,0.,1.));vS=normalize(mat3(M)*vec3(1.,0.,0.));
 vec4 mvPosition=modelViewMatrix*I*vec4(pos,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
fragmentShader:`
uniform vec3 uCam,uHi,uB;uniform int uW;uniform float uSun,uFire,uGold;uniform float uHit,uScroll,uStep,uLamp,uRail,uLit,uPulse;uniform vec2 uFr;uniform vec4 uNt[${NREF}];uniform sampler2D uSurf;varying vec3 vP,vN,vT,vS,vL;varying float vId;
#include <fog_pars_fragment>
vec3 R;float bl;float sq(float x){return x*x;}
float ln(float d,float hw,float b){float w=hw+b;return sqrt(hw/w)*exp(-d*d/(w*w));}
float span(float d,float hw,float b){return 1.-smoothstep(hw-b,hw+b,abs(d));}
float per(float z,float c,float p){return mod(z-c+p*.5,p)-p*.5;}
// where the reflected ray meets height h: x across, z along (scrolled), blur
vec3 hit(float h){float k=(h-vP.y)/max(R.y,.02);return vec3(vP.x+R.x*k,vP.z+R.z*k-uScroll,.08+k*(.007+bl)+min(k*.0016/max(R.y,.03),6.));}
${FLECK}void main(){float id=floor(vId+.5); // interpolation leaves tiny errors that the hash below would blow up into speckle
 vec3 N=normalize(vN),V=normalize(vP-uCam);float ax=abs(vL.x);
#ifdef FLOOR
 vec4 tx=texture2D(uSurf,vec2(vP.x*.045,(vP.z-uScroll)*.05));vec4 t2=texture2D(uSurf,vec2(vP.x*.3,(vP.z-uScroll)*.1));
 N=normalize(N+vec3(tx.b-.5,0.,t2.r-.5)*.05);bl=.012+.03*(1.-tx.b);float gl=.25+.75*tx.b*tx.b;
#else
 vec4 tx=texture2D(uSurf,vec2(vL.x*.5+.5,(id*1.2+vL.z)*.2083333));float ph=fract(sin(id*91.7)*437.5);
 // each plate is slightly domed and sits at its own tiny angle, so highlights break and slide from plate to plate
 float ch=smoothstep(1.74,1.79,ax),nf=1.-smoothstep(7.,24.,length(vP-uCam));
 N=normalize(N+vT*((vL.z*.03+(ph-.5)*.012)*(.25+.75*nf))+vS*vL.x*.006+vS*sign(vL.x)*ch*.42);
 bl=.015+.012*(1.-tx.b);float gl=(.6+.5*tx.b)*(.86+.28*ph)*(.9+.2*tx.r)*(1.-.35*tx.g);
#endif
 R=reflect(V,N);
#ifndef FLOOR
 R.x+=((tx.r-.5)*.022+tx.g*.03)*nf; // grain smears lights sideways only, so their edges never break up
#endif
float up=max(R.y,0.);vec3 c=vec3(0.);
 if(uW==0){vec3 h=hit(12.6);c+=uB*ln(per(h.y,uFr.y,uFr.x),.3,h.z)*span(h.x,10.6,h.z);
   h=hit(17.2);float dd=length(vec2(h.x,h.y+uScroll+58.))/13.5,db=h.z*.09+.05;c+=mix(uHi,vec3(1.,.9,.75),.6)*.85*(1.-smoothstep(1.-db,1.+db,dd))*(1.-uFire)*(1.-.85*uSun);
   c+=vec3(1.,.42,.1)*span(h.x,9.5,h.z)*span(h.y+uScroll+40.,23.,h.z)*uFire*(.62+.3*sin(h.y*.33+sin(h.x*.5+h.y*.13)*2.4)+.12*sin(h.x*1.1-h.y*.5));
   if(R.z<-.01){float k=(-112.-vP.z)/R.z,w=.3+k*(.004+bl);vec3 q=vP+R*k;c+=mix(vec3(.8,.72,.6)*.5,vec3(1.,.62,.22)*1.7,uSun)*(1.-.5*uFire)*span(mod(q.x+3.3,6.6)-3.3,2.4,w)*span(q.y-9.5,6.5,w)*step(abs(q.x),16.5);}}
 else if(uW==1){for(int i=0;i<5;i++){float f=1.-float(i)*.16;vec3 h=hit(15.-float(i)*uStep);float x=abs(h.x)-11.8,d=per(h.y,-7.5,15.),hw=10.*f,hd=7.5*f;
   c+=uHi*(ln(abs(d)-hd,.1,h.z)*span(x,hw,h.z)+ln(abs(x)-hw,.1,h.z)*span(d,hd,h.z))*.8;}
   vec3 h=hit(14.6);c+=uHi*ln(abs(h.x)-1.4,.12,h.z);}
 else if(uW==2){vec3 h=hit(9.05);float sd=mod(floor((h.y+8.)/12.),2.)<.5?1.:-1.,s=.7*span(h.x-6.*sd,3.5,h.z);for(int i=0;i<4;i++)c+=vec3(1.,.36,.12)*ln(per(h.y,-2.+(float(i)-1.5)*.6,12.),.12,h.z)*s*1.2;
   c+=vec3(.5,.05,.015)*(.2+.6*exp(-up*3.));}
 else if(uW==3){vec3 q=vec3(0.,9.6,-42.)-vP;vec3 bc=mix(uB,vec3(1.,.62,.2)*1.5,uGold);float along=max(dot(q,R),0.),d=length(q-R*along);c+=bc*(1.4*exp(-d*d/20.)+.2*exp(-d*d/140.));
   vec3 e=R-normalize(q);float a=atan(e.y,e.x),r=length(e.xy);c+=uB*(1.-uGold)*.5*pow(.5+.5*cos(a*14.),8.)*smoothstep(.04,.2,r)*exp(-r*1.8);
   vec3 h=hit(9.);float cell=floor(h.x/7.),j=fract(sin(cell*12.99)*43758.5);float dx=h.x-(cell+.3+.4*j)*7.,dz=per(h.y,-8.*j,8.),w=.45+h.z;c+=uHi*(1.-.94*uGold)*1.3*exp(-(dx*dx+dz*dz)/(w*w))*step(abs(h.x),21.);}
 else{for(int i=0;i<7;i++){float k=float(i);vec3 h=hit(27.-k*.75);c+=vec3(.62,.42,1.)*ln(per(h.y,-6.-k*.4,20.),.16,h.z)*span(abs(h.x)-15.,5.5,h.z)*.5;
   if(i<5){h=hit(24.-k*.7);c+=vec3(.62,.42,1.)*ln(per(h.y,-14.-k*.4,20.),.16,h.z)*span(h.x,3.5,h.z)*.5;}}}
 c*=uLamp*mix(uW==1?.3:.55,1.,smoothstep(.04,.32,up));    // calmer far away, where the notes come from
 // incoming notes mirror in the metal under them and throw a pool of light
 for(int i=0;i<${NREF};i++){vec4 n=uNt[i];if(n.w<=0.)continue;vec3 q=n.xyz-vP;float al=max(dot(q,R),0.),d2=dot(q-R*al,q-R*al);float fl=dot(q.xz,q.xz);c+=uHi*n.w*(1.5*exp(-d2/(.12+bl*al*3.))+.3*exp(-fl*.55));}
 float fres=mix(.42,1.,pow(clamp(1.-dot(-V,N),0.,1.),3.));
 c+=uHi*(.3*exp(-up*7.)+.02)*uLit;                       // glow along the horizon
 float zz=vP.z+9.+uPulse*46.;c+=mix(uHi,uB,.4)*.24*exp(-zz*zz*.05)*(1.-uPulse)*(1.-uPulse)*uLit; // the kick runs away down the track
{float hz2=vP.z+150.-uHit*170.;c+=mix(uHi,uB,.6)*.8*exp(-hz2*hz2*.035)*step(uHit,1.4)*uLit;} // the drop: a wall of light runs in toward you
#ifdef FLOOR
 c+=uB*.45*exp(-max(ax-2.35,0.)*1.1)*uRail;c*=fres*gl*.42;{float q=length(vP.xz-uCam.xz)-6.-(1.-uPulse)*40.;c+=uHi*.14*exp(-q*q*.12)*uPulse*uLit;} // both halved in v51: the strip under the board flashed on every beat
 if(uW==3)c+=mix(uB,vec3(1.,.6,.2),uGold)*fleck(vP)*.5*uLit;
 c=.8*(1.-exp(-c*1.1));gl_FragColor=vec4(c,1.);
#else
 float rl=exp(-(2.-ax)*3.2);c+=uB*rl*.55*uRail;                // light spilling in from the rails
 c*=fres*gl;
 c+=mix(vec3(dot(uB,vec3(.33))),uB,.45)*(.012+.02*smoothstep(.35,.75,tx.r)*tx.b*nf)*uLit+mix(uHi,uB,.5)*tx.g*(.05+.12*rl)*uRail;  // brushed base and scuffs
 // plate edges: a fine lit lip toward you, shade into the gap
 float hz=.59,fw=max(fwidth(vL.z),1e-4),e0=hz-vL.z,e1=vL.z+hz,lw=max(.014,fw*.8);
 c*=mix(1.,smoothstep(0.,.07,min(e0,e1)),clamp(.05/fw,0.,1.));
 c+=mix(uHi,uB,.55)*(.12+.5*uRail*rl+.25*uLamp)*exp(-sq((e0-.022)/lw))*.014/lw;
 c+=mix(uHi,uB,.6)*.35*uRail*exp(-sq((ax-1.765)/max(.012,fwidth(ax)*.8)))*min(1.,.012/fwidth(ax));
 c=mix(uB*.04*uRail,c,smoothstep(.0,.3,vN.y));
 c=.88*(1.-exp(-c*1.2));                                // stays below the notes and the hit line
 gl_FragColor=vec4(c,1.);
#endif
#include <fog_fragment>
}`});
const tileM=metalMat({}),floorR_M=metalMat({FLOOR:1});
