// ================= physically based materials: normal + roughness maps made here, lit by an HDR probe of each room =================
const PBRS=[];
const pbrMaps=(()=>{const N=256,r=seededR(29);
 const lat=(n,m)=>{const a=Array.from({length:n*m},r);return(u,v)=>{const X=u*n,Y=v*m,i=Math.floor(X),j=Math.floor(Y),f=X-i,g=Y-j,s=f*f*(3-2*f),t=g*g*(3-2*g),A=(p,q)=>a[(p%n)+(q%m)*n];return(A(i,j)*(1-s)+A(i+1,j)*s)*(1-t)+(A(i,j+1)*(1-s)+A(i+1,j+1)*s)*t}};
 // each kind: height for the normal map, roughness 0..1
 const make=(hf,rf,str)=>{const H=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[i+j*N]=hf(i/N,j/N);
  const tex=fill=>{const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)fill(im.data,(i+j*N)*4,i,j);x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.colorSpace=THREE.NoColorSpace;return t};
  return{n:tex((d,k,i,j)=>{const dx=(H[(i+1)%N+j*N]-H[(i+N-1)%N+j*N])*str,dy=(H[i+((j+1)%N)*N]-H[i+((j+N-1)%N)*N])*str,l=1/Math.hypot(dx,dy,1);d[k]=127.5-dx*l*127.5;d[k+1]=127.5+dy*l*127.5;d[k+2]=127.5+l*127.5;d[k+3]=255}),
   r:tex((d,k,i,j)=>{d[k]=d[k+2]=0;d[k+1]=255*Math.min(1,Math.max(0,rf(i/N,j/N,H[i+j*N])));d[k+3]=255})}};
 const a1=lat(4,4),a2=lat(11,11),a3=lat(31,31),a4=lat(90,90),br=lat(6,128),br2=lat(3,60);const cloud=(u,v)=>a1(u,v)*.45+a2(u,v)*.35+a3(u,v)*.2;
 const seam=(u,n)=>{const f=Math.abs(u*n%1-.5)*2;return f>.965?1:0};
 return{steel:make((u,v)=>br(u,v)*.5+br2(u,v)*.3+a2(u,v)*.6,(u,v)=>.55+.5*(cloud(u,v)-.5)+.25*(br(u,v)-.5)+.12,3),
  concrete:make((u,v)=>cloud(u,v)*1.4+a4(u,v)*.35-(a3(u,v)>.86?.5:0)-seam(u,1)*.7-seam(v,1)*.7,(u,v)=>.72+.5*(cloud(u,v)-.5),3.2),
  ribbed:make((u,v)=>Math.pow(Math.abs(Math.sin(u*Math.PI*8)),.6)*3.2+a3(u,v)*.25,(u,v)=>.55+.6*(cloud(u,v)-.5),2.4),
  cloth:make((u,v)=>a1(u,v)*3+a2(u,v)*2.2+(Math.sin(u*Math.PI*64)*Math.sin(v*Math.PI*64))*.16,(u,v)=>.85+.2*(a2(u,v)-.5),2.4)}})();
// sized in room units whatever the box is stretched to
const TRAVEL={value:0};const boxUV=(sh,sc,slide)=>{sh.uniforms.uTravel=TRAVEL;sh.vertexShader='uniform float uTravel;\n'+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
{${INST}vec3 bs=vec3(length(IM[0].xyz),length(IM[1].xyz),length(IM[2].xyz)),bp=position*bs+vec3(0.,0.,${slide?'-uTravel':'0.'}),bn=abs(normal);vec2 bu=bn.x>bn.y&&bn.x>bn.z?bp.zy:bn.y>bn.z?bp.xz:bp.xy;bu=bu*float(${sc.toFixed(4)})+IM[3].xz*.137;
#ifdef USE_MAP
vMapUv=bu;
#endif
#ifdef USE_NORMALMAP
vNormalMapUv=bu;
#endif
#ifdef USE_ROUGHNESSMAP
vRoughnessMapUv=bu;
#endif
}`)};
function pbr(kind,o={}){const {scale=.4,bump=1,env=1,emit='',slide=false,portal=false,flecks=false,...rest}=o,M=pbrMaps[kind];const m=new THREE.MeshStandardMaterial({normalMap:M.n,roughnessMap:M.r,roughness:1,metalness:0,...rest});m.normalScale.set(bump,bump);m.userData.env=env;
 m.onBeforeCompile=sh=>{boxUV(sh,scale,slide);if(portal||flecks){for(const k of['uRoom','uFr','uScroll'])sh.uniforms[k]=metalU[k];Object.assign(sh.uniforms,FX,RM);
  sh.vertexShader='uniform mat4 uRoom;varying vec3 vRm;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{'+INST+'vRm=(uRoom*modelMatrix*IM*vec4(position,1.)).xyz;}');
  if(flecks)sh.fragmentShader='uniform float uKick,uLit,uGold;uniform vec3 uB;varying vec3 vRm;\n'+FLECK+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=mix(uB,vec3(1.,.62,.22),uGold)*fleck(vRm)*(.7+.5*uKick)*uLit;');
  // each light portal throws a warm pool onto the nearest columns, beams and ceiling
  else sh.fragmentShader='uniform vec2 uFr;uniform float uScroll,uKick,uLit;uniform vec3 uHi,uB;varying vec3 vRm;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float fz=mod(vRm.z-uScroll-uFr.y+uFr.x*.5,uFr.x)-uFr.x*.5;totalEmissiveRadiance+=diffuseColor.rgb*mix(uHi,uB,.35)*(.5+1.7*uKick)*uLit/(1.+fz*fz*.45)*(1.-.5*roughnessFactor);}')}if(emit){Object.assign(sh.uniforms,FX);sh.vertexShader='varying vec3 vO;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');sh.fragmentShader='varying vec3 vO;uniform vec3 uHi,uB;uniform float uKick,uLit;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+='+emit+';')}};m.customProgramCacheKey=()=>'pbr'+scale+emit+slide+portal+flecks;PBRS.push(m);return m}
// people keep clear of the track: shifted with its curve, gone past a wall or where a fork opens
const ASIDE=BEND+`uniform float uFork,uWall,uScroll;vec3 aside(vec3 p,vec3 at){float d=-(at.z+uScroll);vec2 b=bendAt(d),c=bendAt(d+3.);float sl=abs(c.x-b.x)/3.,x=at.x+b.x+sign(at.x)*(sqrt(1.+sl*sl)-1.)*3.4+sign(at.x)*sl*.5;
 if(abs(x)>uWall||d>uFork)return at-vec3(0.,60.,0.);return vec3(p.x+x-at.x,p.y+min(0.,b.y),p.z);}\n`;
// people: cloth, lit by the room probe, edged by the stage light behind them, sunk in floor haze, moving with the kick
function crowdMat(col,o={}){const m=pbr('cloth',{color:col,scale:1.6,bump:.8,env:1.5});
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,FX,RM);sh.uniforms.uRoom=metalU.uRoom;boxUV(sh,1.6);for(const k of['uBend','uFork','uWall','uScroll'])sh.uniforms[k]=metalU[k];
  sh.vertexShader=ASIDE+'uniform float uBeat,uBob,uJump;varying float vH,vRnd;\n'+sh.vertexShader.replace('#include <project_vertex>',`float h0=fract(sin(instanceMatrix[3].x*12.9898)*43758.5),h1=fract(h0*37.7);vRnd=h0;
 // dancing, in the body's own space: feet stay down, everything above follows the kick with its own timing and style
 {vec3 q=transformed;float ph=(uBeat+(h0-.5)*.22)*3.14159,dn=pow(abs(cos(ph)),1.6)*uBob,sw=sin(ph+(h1-.5))*uBob,up=smoothstep(-.35,.45,q.y),ax=abs(q.x),sd=sign(q.x);
  float raised=smoothstep(1.12,1.3,q.y)*smoothstep(.17,.26,ax),hang=(1.-smoothstep(.95,1.08,q.y))*smoothstep(.2,.25,ax)*step(.35,q.y);
  q.y+=raised*(dn*.2*(.4+h1)-.05);q.x+=raised*sin(ph*.5+h0*6.)*.12*uBob*(q.y-1.);                     // raised arms pump and wave
  q.z+=hang*sd*sw*.3*(1.08-q.y);q.y+=hang*dn*.05;                                                          // hanging arms swing
  float hd=smoothstep(1.3,1.5,q.y)*(1.-smoothstep(.13,.17,ax));q.z+=hd*dn*.07;q.y-=hd*dn*.035;             // head nods
  float a=sw*(.18+.35*h1)*smoothstep(.45,1.05,q.y);q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;           // shoulders turn against the hips
  float ft=(1.-smoothstep(.1,.5,q.y))*step(.03,ax);q.y+=ft*max(0.,sd*sw)*.12;q.z-=ft*max(0.,sd*sw)*.05;    // stepping foot to foot
  q.x+=sw*(.05+.07*h1)*up;q.z+=dn*.04*up;q.y-=dn*(.07+.07*h1)*up;                                          // knees give on the beat
  q.y+=max(0.,uBob-.95)*.9*step(.6,h1)*(1.-pow(abs(cos(ph)),1.6));                                         // at the drop some of them jump
  q.y+=uJump*(.55+.6*h1)*(1.-pow(abs(cos(ph)),1.6));                                                       // a chain: everybody jumps
  transformed=q;}
 vec4 mvPosition=instanceMatrix*vec4(transformed,1.);vH=mvPosition.y;${o.free?'':'mvPosition.xyz=aside(mvPosition.xyz,instanceMatrix[3].xyz);'}${o.flecks?'vRm=(uRoom*modelMatrix*mvPosition).xyz;':''}mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);if(o.flecks)sh.vertexShader='uniform mat4 uRoom;varying vec3 vRm;\n'+sh.vertexShader;
  sh.fragmentShader='uniform vec3 uHi,uB;uniform float uKick,uLit,uBeat;varying float vH,vRnd;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.33))),diffuseColor.rgb,.2+.6*fract(vRnd*7.3))*(.12+.6*vRnd*vRnd);diffuseColor.rgb*=(.25+.75*smoothstep(-.45,.7,vH))*(.22+.78*smoothstep(7.,22.,length(vViewPosition)));')
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float wv=fract(uBeat),wd=length(vViewPosition)-6.-wv*62.,wave=exp(-wd*wd*.018)*(1.-wv)*(1.-wv)*1.9; // each kick sends a wave of light out through the crowd
 float cf=clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.);totalEmissiveRadiance+=mix(uHi,uB,.4)*(pow(cf,2.2)*(.55+.9*uKick+wave*1.6)*smoothstep(-.6,.5,normal.y+abs(normal.x)*.4)+max(normal.y,0.)*(.03+.1*uKick+wave*.22))*uLit*smoothstep(.35,1.2,vH);${o.flecks?'totalEmissiveRadiance+=(diffuseColor.rgb*3.+.05)*mix(uB,vec3(1.,.62,.22),uGold)*fleck(vRm)*uLit;':''}${o.stage?`totalEmissiveRadiance+=(diffuseColor.rgb*2.+.05)*vec3(${o.stage})*smoothstep(34.,80.,length(vViewPosition))*smoothstep(.5,1.4,vH)*(.7+.6*uKick)*uLit;`:''}`);if(o.flecks)sh.fragmentShader='uniform float uGold;varying vec3 vRm;\n'+FLECK+sh.fragmentShader};
 m.customProgramCacheKey=()=>'crowd'+JSON.stringify(o);return m}
// one person: turned silhouette with sloped shoulders, optional raised arms
const personG=(()=>{const mk=(arms,lo)=>{const A=lo?3:5,B=lo?1:2;const pr=[[0.15,-0.2],[0.17,0.3],[0.14,0.56],[0.135,0.68],[0.205,0.98],[0.2,1.1],[0.15,1.2],[0.08,1.26],[0.066,1.36]].map(p=>new THREE.Vector2(...p));
  if(!lo){pr[0].set(.09,.3);pr[1].set(.168,.4)}
  const p=[new THREE.LatheGeometry(lo?pr.filter((_,i)=>[0,3,4,6,8].includes(i)):pr,lo?5:9).scale(1.22,1,0.74),new THREE.SphereGeometry(0.118,lo?5:9,lo?4:7).scale(0.9,1.2,1.02).translate(0,1.45,0.01)];
  if(!lo)for(const s of[-1,1])p.push(new THREE.CylinderGeometry(0.095,0.062,0.88,5,1,true).rotateZ(s*0.13).translate(s*0.125,0.02,0));
  if(arms<2&&!lo)for(const s of arms===1?[-1]:[-1,1])p.push(new THREE.CapsuleGeometry(0.056,0.44,B,A).rotateZ(s*0.16).translate(s*0.285,0.84,0.02));
  if(arms)for(const s of arms===2?[-1,1]:[1])p.push(new THREE.CapsuleGeometry(0.054,0.3,B,A).translate(0,0.18,0).rotateZ(-s*0.7).translate(s*0.22,1.08,0),new THREE.CapsuleGeometry(0.042,0.32,B,A).translate(0,0.18,0).rotateZ(s*0.18).translate(s*0.45,1.35,0),new THREE.SphereGeometry(0.052,lo?3:5,lo?2:4).translate(s*0.385,1.75,0));
  return mergeGeometries(p.map(g=>g.index?g.toNonIndexed():g))};return[mk(0),mk(1),mk(2),mk(0,1),mk(1,1),mk(2,1)]})();
// soft contact shadow under each person
const blobM=new THREE.MeshBasicMaterial({map:glowTex,color:0x000000,transparent:true,opacity:0.8,depthWrite:false,fog:false});
blobM.onBeforeCompile=sh=>{for(const k of['uBend','uFork','uWall','uScroll'])sh.uniforms[k]=metalU[k];sh.vertexShader=ASIDE+sh.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=instanceMatrix*vec4(transformed,1.);mvPosition.xyz=aside(mvPosition.xyz,instanceMatrix[3].xyz);mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;')};
