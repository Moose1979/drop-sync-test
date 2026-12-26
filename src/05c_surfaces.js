// ================= shared finishes: hot light bars, soft beams, note cores, tap targets, mirror ball =================
// Most patch a plain MeshBasicMaterial, so .color and .opacity keep working the way the rest of the code uses them.
const FX={uHi:{value:new THREE.Color()},uB:{value:new THREE.Color()},uKick:{value:0},uBeat:{value:0},uBob:{value:0},uJump:{value:0},uT:{value:0},uLit:{value:1},uPunch:{value:0}};
const patch=(m,vPars,vMain,fPars,fMain)=>{m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,FX);
  sh.vertexShader=vPars+'\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+vMain);
  sh.fragmentShader=fPars+'\n'+sh.fragmentShader.replace('#include <opaque_fragment>',fMain+'\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>vPars+vMain+fPars+fMain;return m};
const INST='\n#ifdef USE_INSTANCING\nmat4 IM=instanceMatrix;\n#else\nmat4 IM=mat4(1.);\n#endif\n';
// a light tube: white-hot along the middle, saturated toward the edge (works on unit boxes stretched to any size)
const hot=m=>patch(m,'varying float vD;',INST+`vec3 sc=vec3(length(IM[0].xyz),length(IM[1].xyz),length(IM[2].xyz)),q=position*2.,n1=abs(normal);
 vD=n1.x>.5?(sc.y<sc.z?q.y:q.z):n1.y>.5?(sc.x<sc.z?q.x:q.z):(sc.x<sc.y?q.x:q.y);`,'varying float vD;',
 `float hd=max(0.,1.-vD*vD); // edge samples can fall outside the bar
 float hm=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);outgoingLight=outgoingLight*(.5+1.0*hd)+vec3(hm)*.55*hd*hd*hd;`);
// a beam of light: soft sides, bright at the source, gone at the far end
const soft=m=>patch(m,'varying vec3 vBN,vBP;varying float vBL;',INST+'vBN=normalMatrix*mat3(IM)*normal;vBP=mvPosition.xyz;vBL=uv.y;','varying vec3 vBN,vBP;varying float vBL;',
 'float be=min(1.,abs(dot(normalize(vBN),normalize(vBP))));diffuseColor.a*=pow(clamp(be,0.,1.),2.2)*pow(clamp(1.-vBL,0.,1.),2.2)*(1.-smoothstep(.7,1.,vBL));');
// a pad of light on the floor with feathered edges
const pad=m=>patch(m,'varying vec2 vPd;','vPd=uv;','varying vec2 vPd;','vec2 pq=smoothstep(vec2(0.),vec2(.32,.4),vPd)*smoothstep(vec2(0.),vec2(.32,.4),1.-vPd);diffuseColor.a*=pq.x*pq.y;');
// note core: glowing lens, opaque
const lens=m=>patch(m,'varying vec2 vPd;','vPd=uv;','varying vec2 vPd;',`float lr=length(vPd-.5)*2.;float lm=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
 outgoingLight=outgoingLight*(.22+1.15*(1.-smoothstep(.1,1.,lr))+.5*(1.-smoothstep(0.,.07,abs(lr-.8))))+vec3(lm)*.9*pow(max(0.,1.-lr*1.5),1.6);`);
// tap target: fine lit inner edge on a thin dark ring (aR runs 0 inside to 1 outside)
const target=m=>patch(m,'attribute float aR;varying float vR;','vR=aR;','varying float vR;float sq(float x){return x*x;}','float tl=exp(-sq((vR-.2)/.13));diffuseColor.a=min(1.,diffuseColor.a*(1.5*tl+.35*(1.-vR)));outgoingLight*=.8+1.9*tl;');
// the mirror ball: rows of small square mirrors, each catching the room differently
const mirrorM=new THREE.ShaderMaterial({uniforms:{...FX,...RM},vertexShader:`varying vec3 vO,vV;varying mat3 vM;void main(){vO=normalize(position);vM=normalMatrix;vec4 p=modelViewMatrix*vec4(position,1.);vV=p.xyz;gl_Position=projectionMatrix*p;}`,
fragmentShader:`uniform vec3 uHi,uB;uniform float uKick,uT,uLit,uGold,uCharge;varying vec3 vO,vV;varying mat3 vM;float sq(float x){return x*x;}
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){float la=asin(clamp(vO.y,-1.,1.))/3.14159+.5,R=30.,row=floor(la*R),lc=((row+.5)/R-.5)*3.14159,C=max(3.,floor(2.*R*cos(lc)));
 float lo=atan(vO.z,vO.x)/6.28318+.5,col=floor(lo*C),oc=((col+.5)/C-.5)*6.28318;vec2 id=vec2(row,col),fr=abs(fract(vec2(la*R,lo*C))-.5);
 vec3 n=vec3(cos(lc)*cos(oc),sin(lc),cos(lc)*sin(oc));n+=(vec3(h2(id),h2(id+7.),h2(id+13.))-.5)*.16;n=normalize(vM*normalize(n));
 vec3 v=normalize(vV),r=reflect(v,n);float w=max(fwidth(la*R),.02);
 float key=sq(max(dot(n,normalize(vec3(-.55,.6,.6))),0.)),spec=pow(max(dot(r,normalize(vec3(-.5,.62,.6))),0.),22.),back=pow(max(dot(r,normalize(vec3(.75,-.1,.35))),0.),9.);
 float band=.5+.5*sin(r.y*17.+r.x*9.+h2(id)*2.);
 vec3 c=vec3(.02,.022,.03)+uB*(key*.42*(.35+.9*band)+spec*3.2)*(.7+.6*uKick)+uHi*back*(.9+.8*uKick)+uB*.07*band*h2(id+3.);
 float pa=smoothstep(.35,.75,sin(r.x*4.6+1.)*sin(r.y*5.3+.6)*.5+.5);c+=uB*pa*(.55+.5*uKick)*(.4+.9*h2(id+31.))+uHi*smoothstep(.55,.9,sin(r.x*7.+2.)*sin(r.y*8.+r.x*3.)*.5+.5)*(.4+.6*h2(id+5.));
 {float tp=smoothstep(-.15,.75,vO.y);vec3 g=vec3(1.,.66,.22)*(tp*tp*(1.6+1.6*uCharge)*(.6+.7*h2(id+3.))+.05)+vec3(1.,.9,.65)*pow(tp,5.)*2.+vec3(.9,.25,.08)*.35*step(.72,h2(id+17.))*(1.-tp)*band+vec3(.1,.12,.5)*.12*band;c=mix(c,g,uGold);}
 {float l=.55*max(c.r,max(c.g,c.b))+.15*(c.r+c.g+c.b);c=vec3(.94,.975,1.03)*l*mix(1.,2.8,uGold);} // always silver: the lights around it carry the room's colours, the ball never does
 c+=vec3(1.)*3.5*step(.965,fract(h2(id+21.)+uT*.13))*key;
 float seam=(1.-smoothstep(.5-max(.07,w*.6),.5,max(fr.x,fr.y)));gl_FragColor=vec4(c*mix(.12,1.,seam)*mix(.25,1.,uLit),1.);}`});
// smooth glow with no visible rim
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,128);for(let i=0;i<=16;i++){const r=i/16,a=Math.exp(-r*r*5.5)*(1-r*r*r);g.addColorStop(r,`rgba(255,255,255,${a.toFixed(4)})`)}x.fillStyle=g;x.fillRect(0,0,256,256);return new THREE.CanvasTexture(c)})();
