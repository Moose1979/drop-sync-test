// ================= shared finishes: metal trim, hot light bars, soft beams, crowd, mirror ball, final grade =================
// Most patch a plain MeshBasicMaterial, so .color and .opacity keep working the way the rest of the code uses them.
const FX={uHi:{value:new THREE.Color()},uB:{value:new THREE.Color()},uKick:{value:0},uBeat:{value:0},uBob:{value:0},uT:{value:0},uLit:{value:1},uPunch:{value:0}};
const patch=(m,vPars,vMain,fPars,fMain)=>{m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,FX);
  sh.vertexShader=vPars+'\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+vMain);
  sh.fragmentShader=fPars+'\n'+sh.fragmentShader.replace('#include <opaque_fragment>',fMain+'\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>vPars+vMain+fPars+fMain;return m};
const INST='\n#ifdef USE_INSTANCING\nmat4 IM=instanceMatrix;\n#else\nmat4 IM=mat4(1.);\n#endif\n';
// a light tube: white-hot along the middle, saturated toward the edge (works on unit boxes stretched to any size)
const hot=m=>patch(m,'varying float vD;',INST+`vec3 sc=vec3(length(IM[0].xyz),length(IM[1].xyz),length(IM[2].xyz)),q=position*2.,n1=abs(normal);
 vD=n1.x>.5?(sc.y<sc.z?q.y:q.z):n1.y>.5?(sc.x<sc.z?q.x:q.z):(sc.x<sc.y?q.x:q.y);`,'varying float vD;',
 `float hd=1.-vD*vD;float hm=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);outgoingLight=outgoingLight*(.5+1.0*hd)+vec3(hm)*.55*hd*hd*hd;`);
// a beam of light: soft sides, bright at the source, gone at the far end
const soft=m=>patch(m,'varying vec3 vBN,vBP;varying float vBL;',INST+'vBN=normalMatrix*mat3(IM)*normal;vBP=mvPosition.xyz;vBL=uv.y;','varying vec3 vBN,vBP;varying float vBL;',
 'float be=abs(dot(normalize(vBN),normalize(vBP)));diffuseColor.a*=pow(clamp(be,0.,1.),2.2)*pow(clamp(1.-vBL,0.,1.),2.2)*smoothstep(1.,.75,vBL);');
// a pad of light on the floor with feathered edges
const pad=m=>patch(m,'varying vec2 vPd;','vPd=uv;','varying vec2 vPd;','vec2 pq=smoothstep(vec2(0.),vec2(.32,.4),vPd)*smoothstep(vec2(0.),vec2(.32,.4),1.-vPd);diffuseColor.a*=pq.x*pq.y;');
// note core: glowing lens, opaque
const lens=m=>patch(m,'varying vec2 vPd;','vPd=uv;','varying vec2 vPd;',`float lr=length(vPd-.5)*2.;float lm=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
 outgoingLight=outgoingLight*(.22+1.15*smoothstep(1.,.1,lr)+.5*smoothstep(.07,.0,abs(lr-.8)))+vec3(lm)*.9*pow(max(0.,1.-lr*1.5),1.6);`);
// tap target: fine lit inner edge on a thin dark ring (aR runs 0 inside to 1 outside)
const target=m=>patch(m,'attribute float aR;varying float vR;','vR=aR;','varying float vR;float sq(float x){return x*x;}','float tl=exp(-sq((vR-.2)/.13));diffuseColor.a=min(1.,diffuseColor.a*(1.25*tl+.3*(1.-vR)));outgoingLight*=.6+1.1*tl;');
// polished dark trim for rails and note rims: sharp highlights that roll over the bevels
const gloss=(tint,core)=>new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),FX,{uTint:{value:tint},uCore:{value:core}}),fog:true,
vertexShader:`varying vec3 vN,vV,vL;
#include <fog_pars_vertex>
void main(){${INST}vL=position;vec4 mvPosition=modelViewMatrix*IM*vec4(position,1.);vV=mvPosition.xyz;vN=normalMatrix*mat3(IM)*normal;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`uniform vec3 uHi,uB;uniform float uKick,uT,uLit,uTint,uCore;varying vec3 vN,vV,vL;float sq(float x){return x*x;}
#include <fog_pars_fragment>
void main(){vec3 n=normalize(vN),v=normalize(vV),r=reflect(v,n);if(!gl_FrontFacing)r=reflect(v,-n);
 float a=exp(-sq((r.y-.55)/.11)),b=exp(-sq((r.y-.12)/.28)),g=exp(-sq((r.x-1.1*sin(uT*1.7+vL.y*2.))/.09)),e=pow(clamp(1.-abs(dot(n,v)),0.,1.),3.);
 vec3 c=vec3(.012)+uHi*.05+uB*a*(.55+.6*uKick)+uHi*b*.3+uB*g*.5+mix(uHi,uB,.5)*e*.5;
 c+=mix(uHi,uB,.6)*uCore*exp(-abs(vL.x)*9.)*(.5+.9*uKick)*step(.3,n.y+.6);
 gl_FragColor=vec4(c*uTint*mix(.35,1.,uLit),1.);
#include <fog_fragment>
}`});
// crowd: dark figures, rim-lit by the room, dissolving into the haze at the floor, bouncing on the kick
function crowdMat(col){const u=Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),FX,{uCol:{value:new THREE.Color(col)}});
 const m=new THREE.ShaderMaterial({uniforms:u,fog:true,transparent:true,vertexShader:`uniform float uBeat,uBob;varying vec3 vN,vV;varying float vH,vRnd;
#include <fog_pars_vertex>
void main(){vec4 p=instanceMatrix*vec4(position,1.);float h=fract(sin(instanceMatrix[3].x*12.9898)*43758.5);vRnd=h;
 float j=pow(abs(cos((uBeat+(h-.5)*.16)*3.14159)),1.5)*uBob*(.6+.6*h);p.y+=j*.34*smoothstep(-.2,.9,p.y);p.x+=sin(uBeat*3.14159+h*6.3)*.05*p.y*uBob;
 vH=p.y;vec4 mvPosition=modelViewMatrix*p;vV=mvPosition.xyz;vN=normalMatrix*mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`uniform vec3 uCol,uHi,uB;uniform float uKick,uLit;varying vec3 vN,vV;varying float vH,vRnd;
#include <fog_pars_fragment>
void main(){vec3 n=normalize(vN);float d=length(vV),f=clamp(1.-abs(dot(n,normalize(vV))),0.,1.);float far=smoothstep(3.,34.,d);
 vec3 c=uCol*(.1+.5*far)*(.6+.8*vRnd);
 vec3 rl=mix(uHi,uB,.35);c+=rl*pow(f,3.)*(.22+.5*uKick)*smoothstep(-.3,.6,n.y+.35)*(.35+.65*far)*uLit*smoothstep(.7,1.5,vH);
 c+=uHi*max(n.y,0.)*(.05+.16*uKick)*uLit*smoothstep(.9,1.6,vH);
 gl_FragColor=vec4(c,smoothstep(.05,1.15,vH)*smoothstep(1.2,3.2,d));
#include <fog_fragment>
}`});m.color=u.uCol.value;return m}
// one person: tapered torso, shoulders, neck, head; optional raised arms
const personG=(()=>{const mk=arms=>{const p=[new THREE.CylinderGeometry(0.29,0.19,1.0,10).scale(1,1,0.6).translate(0,0.66,0),new THREE.CapsuleGeometry(0.115,0.36,4,8).rotateZ(Math.PI/2).translate(0,1.14,0),new THREE.CylinderGeometry(0.075,0.13,0.2,8).translate(0,1.27,0),new THREE.SphereGeometry(0.125,12,9).scale(0.92,1.2,1).translate(0,1.43,0)];
  if(arms)for(const s of arms===2?[-1,1]:[1]){p.push(new THREE.CylinderGeometry(0.05,0.065,0.42,6).translate(0,0.2,0).rotateZ(-s*0.75).translate(s*0.27,1.18,0),new THREE.CylinderGeometry(0.036,0.05,0.4,6).translate(0,0.2,0).rotateZ(s*0.12).translate(s*0.55,1.47,0),new THREE.SphereGeometry(0.06,6,5).translate(s*0.5,1.9,0))}
  return mergeGeometries(p)};return [mk(0),mk(1),mk(2)]})();
// the mirror ball: rows of small square mirrors, each catching the room differently
const mirrorM=new THREE.ShaderMaterial({uniforms:FX,vertexShader:`varying vec3 vO,vV;varying mat3 vM;void main(){vO=normalize(position);vM=normalMatrix;vec4 p=modelViewMatrix*vec4(position,1.);vV=p.xyz;gl_Position=projectionMatrix*p;}`,
fragmentShader:`uniform vec3 uHi,uB;uniform float uKick,uT,uLit;varying vec3 vO,vV;varying mat3 vM;float sq(float x){return x*x;}
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){float la=asin(clamp(vO.y,-1.,1.))/3.14159+.5,R=20.,row=floor(la*R),lc=((row+.5)/R-.5)*3.14159,C=max(3.,floor(2.*R*cos(lc)));
 float lo=atan(vO.z,vO.x)/6.28318+.5,col=floor(lo*C),oc=((col+.5)/C-.5)*6.28318;vec2 id=vec2(row,col),fr=abs(fract(vec2(la*R,lo*C))-.5);
 vec3 n=vec3(cos(lc)*cos(oc),sin(lc),cos(lc)*sin(oc));n+=(vec3(h2(id),h2(id+7.),h2(id+13.))-.5)*.16;n=normalize(vM*normalize(n));
 vec3 v=normalize(vV),r=reflect(v,n);float w=max(fwidth(la*R),.02);
 float key=sq(max(dot(n,normalize(vec3(-.55,.6,.6))),0.)),spec=pow(max(dot(r,normalize(vec3(-.5,.62,.6))),0.),22.),back=pow(max(dot(r,normalize(vec3(.75,-.1,.35))),0.),9.);
 float band=.5+.5*sin(r.y*17.+r.x*9.+h2(id)*2.);
 vec3 c=vec3(.02,.022,.03)+uB*(key*.42*(.35+.9*band)+spec*3.2)*(.7+.6*uKick)+uHi*back*(.9+.8*uKick)+uB*.07*band*h2(id+3.);
 c+=vec3(1.)*3.5*step(.965,fract(h2(id+21.)+uT*.13))*key;
 float seam=smoothstep(.5,.5-max(.07,w*.6),max(fr.x,fr.y));gl_FragColor=vec4(c*mix(.12,1.,seam)*mix(.25,1.,uLit),1.);}`});
// smooth glow with no visible rim
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,128);for(let i=0;i<=16;i++){const r=i/16,a=Math.exp(-r*r*5.5)*(1-r*r*r);g.addColorStop(r,`rgba(255,255,255,${a.toFixed(4)})`)}x.fillStyle=g;x.fillRect(0,0,256,256);return new THREE.CanvasTexture(c)})();
// final grade, folded into the pass that already runs last: colour split on the kick, vignette, contrast, fine grain (hides banding)
function gradePass(out){out.uniforms.uPunch=FX.uPunch;out.uniforms.uT=FX.uT;const m=out.material;
 m.fragmentShader=m.fragmentShader.replace('uniform sampler2D tDiffuse;','uniform sampler2D tDiffuse;uniform float uPunch,uT;')
 .replace('gl_FragColor = texture2D( tDiffuse, vUv );','vec2 gq=vUv-.5;float gr=dot(gq,gq);vec2 go=gq*gr*(.006+.03*uPunch);gl_FragColor=vec4(texture2D(tDiffuse,vUv-go).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv+go).b,1.);gl_FragColor.rgb*=1.-.75*smoothstep(.1,.42,gr);')
 .replace(/\}\s*$/,'vec3 gc=gl_FragColor.rgb;gc=mix(gc,gc*gc*(3.-2.*gc),.35);float gn=fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor.rgb=gc+gn*.022;}');return out}
