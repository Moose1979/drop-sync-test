// ================= polished metal track: mirrors the lights of the room you are in =================
// No second render: for each pixel the reflected ray is intersected with the room's light fixtures, which are described
// again here as simple lines and bars. If a room's lights move in 07_club_worlds.js, move them here too.
const metalU=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uRoom:{value:new THREE.Matrix4()},uCam:{value:new THREE.Vector3()},uW:{value:0},uScroll:{value:0},uStep:{value:0.6},
  uFr:{value:new THREE.Vector2(30,0)},uHi:{value:new THREE.Color()},uB:{value:new THREE.Color()},uLamp:{value:1},uRail:{value:1},uLit:{value:1}}]);
const tileM=new THREE.ShaderMaterial({uniforms:metalU,fog:true,
vertexShader:`
uniform mat4 uRoom;varying vec3 vP,vN,vT,vS,vL;
#include <fog_pars_vertex>
void main(){mat4 M=uRoom*modelMatrix*instanceMatrix;vL=position;vec4 p=M*vec4(position,1.);vP=p.xyz;vN=mat3(M)*normal;vT=mat3(M)*vec3(0.,0.,1.);vS=mat3(M)*vec3(1.,0.,0.);
 vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
fragmentShader:`
uniform vec3 uCam,uHi,uB;uniform int uW;uniform float uScroll,uStep,uLamp,uRail,uLit;uniform vec2 uFr;varying vec3 vP,vN,vT,vS,vL;
#include <fog_pars_fragment>
vec3 R;
float ln(float d,float hw,float b){float w=hw+b;return sqrt(hw/w)*exp(-d*d/(w*w));}
float span(float d,float hw,float b){return 1.-smoothstep(hw-b,hw+b,abs(d));}
float per(float z,float c,float p){return mod(z-c+p*.5,p)-p*.5;}
// where the reflected ray meets height h: x across, z along (scrolled), blur
vec3 hit(float h){float k=(h-vP.y)/max(R.y,.02);return vec3(vP.x+R.x*k,vP.z+R.z*k-uScroll,.12+k*.012);}
void main(){
 vec3 N=normalize(vN),V=normalize(vP-uCam);
 // each plate is very slightly domed, so highlights break and slide from plate to plate
 N=normalize(N+vT*vL.z*.022+vS*vL.x*.006);
 R=reflect(V,N);float up=max(R.y,0.);vec3 c=vec3(0.);
 if(uW==0){for(int i=0;i<2;i++){vec3 h=hit(i==0?9.6:8.5);c+=uB*ln(per(h.y,uFr.y,uFr.x),i==0?.35:.15,h.z)*span(h.x,i==0?13.:11.5,h.z);}}
 else if(uW==1){for(int i=0;i<5;i++){float f=1.-float(i)*.16;vec3 h=hit(15.-float(i)*uStep);float x=abs(h.x)-11.8,d=per(h.y,-7.5,15.),hw=10.*f,hd=7.5*f;
   c+=uHi*(ln(abs(d)-hd,.1,h.z)*span(x,hw,h.z)+ln(abs(x)-hw,.1,h.z)*span(d,hd,h.z))*.75;}
   vec3 h=hit(14.6);c+=uHi*ln(abs(h.x)-1.4,.12,h.z);}
 else if(uW==2){vec3 h=hit(9.05);float s=span(abs(h.x)-6.,3.5,h.z);for(int i=0;i<4;i++)c+=vec3(1.,.36,.12)*ln(per(h.y,-2.+(float(i)-1.5)*.6,12.),.12,h.z)*s;
   c+=vec3(.5,.05,.015)*(.35+.65*exp(-up*3.));}
 else if(uW==3){vec3 q=vec3(2.,8.5,-44.)-vP;float along=max(dot(q,R),0.),d=length(q-R*along);c+=uB*(1.6*exp(-d*d/16.)+.35*exp(-d*d/160.));
   vec3 e=R-normalize(q);float a=atan(e.y,e.x),r=length(e.xy);c+=uB*.5*pow(.5+.5*cos(a*14.),6.)*smoothstep(.04,.2,r)*exp(-r*1.6);
   vec3 h=hit(9.);float cell=floor(h.x/7.),j=fract(sin(cell*12.99)*43758.5);float dx=h.x-(cell+.3+.4*j)*7.,dz=per(h.y,-8.*j,8.),w=.5+h.z;c+=uHi*1.1*exp(-(dx*dx+dz*dz)/(w*w))*step(abs(h.x),21.);}
 else{for(int i=0;i<7;i++){float k=float(i);vec3 h=hit(27.-k*.75);c+=uB*ln(per(h.y,-6.-k*.4,20.),.18,h.z)*span(abs(h.x)-15.,5.5,h.z)*.6;
   if(i<5){h=hit(24.-k*.7);c+=uB*ln(per(h.y,-14.-k*.4,20.),.18,h.z)*span(h.x,3.5,h.z)*.6;}}}
 c*=uLamp*mix(uW==1?.3:.55,1.,smoothstep(.04,.32,up));   // calmer far away, where the notes come from
 float fres=mix(.4,1.,pow(1.-clamp(dot(-V,N),0.,1.),3.));
 c+=uHi*(.35*exp(-up*7.)+.03)*uLit;                      // glow along the horizon
 c+=uB*exp(-(2.-abs(vL.x))*2.6)*.5*uRail;                // light spilling in from the rails
 c*=fres;c*=smoothstep(.0,.05,vN.y);
 c=.8*(1.-exp(-c*1.15));                                 // stays below the notes and the hit line
 gl_FragColor=vec4(c,1.);
#include <fog_fragment>
}`});
