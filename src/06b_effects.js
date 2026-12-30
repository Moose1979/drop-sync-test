// ================= room effects: windows, sun shafts, smoke, molten ceiling, mirror-ball beams, bulbs, confetti =================
// RM holds the slow moods of a room. All of them are set once per frame in 08_frame_loop.js.
// uSun/uGold: breakdown mood (hall / mirror ball), uFire: just dropped, uCharge: held charge, uAge: seconds since the drop, uPl: seconds since the last smoke jet
// soft tiling cloud noise, R: large shapes, G: finer
const cloudT=(()=>{const N=256,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N),r=seededR(77);
  const lat=n=>{const a=Array.from({length:n*n},r);return(u,v)=>{const X=u*n,Y=v*n,i=Math.floor(X),j=Math.floor(Y),f=X-i,g=Y-j,s=f*f*(3-2*f),t=g*g*(3-2*g),A=(p,q)=>a[(p%n)+(q%n)*n];return(A(i,j)*(1-s)+A(i+1,j)*s)*(1-t)+(A(i,j+1)*(1-s)+A(i+1,j+1)*s)*t}};
  const a=lat(4),b=lat(9),d=lat(19),e=lat(41),g=lat(83);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i/N,v=j/N,k=(i+j*N)*4;im.data[k]=255*(a(u,v)*.5+b(u,v)*.28+d(u,v)*.15+e(u,v)*.07);im.data[k+1]=255*(b(u,v)*.35+d(u,v)*.3+e(u,v)*.2+g(u,v)*.15);im.data[k+2]=0;im.data[k+3]=255}
  x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.NoColorSpace;return t})();
const CLOUD={value:cloudT};
// a shader on a plain or instanced surface: gives vU (0..1), vL (local place in metres), vI (random per copy)
const fxMat=(fs,o={})=>{const {add:ad=false,u={},vs='',...rest}=o;return new THREE.ShaderMaterial({uniforms:{...FX,...RM,tN:CLOUD,uBend:metalU.uBend,...u},side:THREE.DoubleSide,...(ad?{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}:{}),...rest,
vertexShader:BEND+`uniform float uAge,uT;varying vec2 vU;varying vec3 vL;varying float vI,vZ;
void main(){vU=uv;mat4 I=mat4(1.);vI=0.;
#ifdef USE_INSTANCING
 I=instanceMatrix;vI=fract(sin(dot(I[3].xyz,vec3(12.9898,78.233,37.7)))*4375.5);
#endif
 vec3 q=position;vL=vec3(length(I[0].xyz),length(I[1].xyz),length(I[2].xyz))*position;vec4 p=I*vec4(q,1.);${vs}
 vec4 mv=modelViewMatrix*p;vZ=-mv.z;gl_Position=projectionMatrix*mv;}`,
fragmentShader:`uniform vec3 uHi,uB;uniform float uKick,uBeat,uT,uLit,uSun,uFire,uGold,uCharge,uAge,uPl,uHat;uniform sampler2D tN;varying vec2 vU;varying vec3 vL;varying float vI,vZ;float sq(float x){return x*x;}
void main(){vec3 c=vec3(0.);float a=1.;${fs}
 gl_FragColor=vec4(c,a);}`})};
const mesh=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x||0,y||0,z||0);o.frustumCulled=false;return o};
const plane=(w,h)=>new THREE.PlaneGeometry(w,h);

// tall gridded window: pale daylight in the groove, gold sun in the breakdown, dim embers at the drop
const windowM=k=>fxMat(`vec2 g=abs(fract(vU*vec2(4.,9.))-.5);vec2 w=max(fwidth(vU*vec2(4.,9.)),vec2(.001));float bar=1.-(1.-smoothstep(.46-w.x,.46+w.x*.5,g.x))*(1.-smoothstep(.47-w.y,.47+w.y*.5,g.y));
 float edge=smoothstep(0.,.03,min(min(vU.x,1.-vU.x),min(vU.y,1.-vU.y)));float n=texture2D(tN,vec2(vU.x*.3+vI,vU.y*.12)).r,tree=1.-smoothstep(-.02,.03,vU.y-(.1+.22*texture2D(tN,vec2(vU.x*.35+vI*3.,.4)).g));
 vec3 day=mix(vec3(1.,.72,.42),vec3(.92,.95,.88),smoothstep(.0,.55,vU.y))*(.75+.4*n),sun=mix(vec3(1.,.5,.12),vec3(1.,.83,.45),smoothstep(0.,.8,vU.y))*(1.5+1.3*uCharge+.3*n);
 c=mix(day*(.62+.4*uKick),sun,uSun);c*=mix(1.,.35,tree)*mix(1.,.05,bar)*edge*mix(1.,.45,uFire)*mix(uLit,1.,uSun*.7)*${k.toFixed(2)};`);
// sunlight falling through the side windows, thick with dust
const shaftM=()=>fxMat(`float e=smoothstep(0.,.22,vU.x)*smoothstep(0.,.22,1.-vU.x),d=texture2D(tN,vec2(vL.x*.05+uT*.008+vI,vL.y*.035-uT*.012)).g;
 c=vec3(1.,.66,.26)*e*pow(vU.y,1.5)*(.35+1.1*d*d*1.6)*uSun*(.5+.7*uCharge)*.34*smoothstep(4.,16.,vZ);`,{add:true});
// the great disc of light over the stage
const discM=()=>fxMat(`float r=length(vU-.5)*2.,n=texture2D(tN,vU*.8+uT*.004).r;c=mix(vec3(1.,.93,.8),vec3(1.,.7,.4),smoothstep(.55,1.,r))*(.18+.75*pow(texture2D(tN,vU*1.3+vec2(uT*.02,-uT*.013)).g*1.35,2.2)+.35*n*r*r+.3*uKick*(1.-r*r*.6))*(1.-.88*uSun)*(1.-uFire)*uLit;`);
// molten ceiling screen
const lavaM=()=>fxMat(`vec2 p=vL.xz*vec2(.034,.021);vec2 w=vec2(texture2D(tN,p*.7+vec2(0.,uT*.03)).r,texture2D(tN,p*.7+vec2(.4,-uT*.022)).r)-.5;float n=texture2D(tN,p*vec2(.9,1.)+w*.9+vec2(0.,uT*.05)).r,v=1.-abs(n-.5)*4.6;v=clamp(v+.25*uKick,0.,1.);
 c=(vec3(.10,.018,.004)+vec3(1.,.34,.06)*smoothstep(.1,.7,v)+vec3(.95,.75,.45)*smoothstep(.55,1.,v))*(.8+.75*uKick)*uFire*uLit*smoothstep(0.,.012,min(min(vU.x,1.-vU.x),min(vU.y,1.-vU.y)));`);
// rings of light that leave the disc on every kick and cross the whole ceiling
const ringM=()=>fxMat(`float r=length(vL.xz-vec2(0.,2.))-13.6,sp=7.5,ph=r/sp-uBeat*mix(1.,.25,uSun),k=floor(ph),f=fract(ph)-.5,w=.045+.05*fract(sin(k*7.13)*431.5)+vZ*.0009;float l=exp(-f*f/(w*w)),n=texture2D(tN,vL.xz*.03).g;
 c=mix(uHi,uB,.25+.35*l)*(l+.16*exp(-f*f*14.))*exp(-max(r,0.)*.03)*step(0.,r)*(.35+1.1*n)*mix(.55+.75*uKick,.3+.5*uCharge,uSun)*uLit;`,{add:true});
// a jet of smoke blasting down from the rig, lit by the fire around it
const jetM=()=>fxMat(`float age=uPl,y=1.-vU.y,x=(vU.x-.5)*2.;vec2 q=vec2(vU.x*.55+vI,vU.y*.7+age*.5*exp(-age*.35));float n=texture2D(tN,q).r*.6+texture2D(tN,q*2.3+vec2(uT*.02,0.)).g*.4;
 float tip=1.-exp(-age*2.4),w=.13+.55*sqrt(y)*min(1.,age*.6+.35);float body=smoothstep(w,w*.35,abs(x)+(n-.5)*.75)*smoothstep(tip+.08,tip-.18,y+(n-.5)*.4)*smoothstep(0.,.05,y);
 float d=clamp(body*smoothstep(.22,.62,n+body*.25),0.,1.);a=d*.85*exp(-age*.75)*smoothstep(0.,.06,age)*(1.-smoothstep(3.6,4.4,age));
 float lt=.35+1.1*smoothstep(.35,.75,n)-.4*abs(x);c=mix(vec3(.55,.1,.02),vec3(1.5,.62,.22),clamp(lt,0.,1.))*(1.1+.6*uKick)*uLit;`,{transparent:true,depthWrite:false});
// drifting smoke with a glow inside it; thins out toward the floor so it never covers the notes
const smokeM=(k,seed,glow)=>fxMat(`vec2 p=vL.xy*vec2(.021,.034);float n=texture2D(tN,p+vec2(uT*.012+${seed.toFixed(2)},uT*.004)).r,m=texture2D(tN,p*2.1+vec2(-uT*.017,${seed.toFixed(2)})).g;float d=smoothstep(.28,.78,n*.62+m*.45);
 float r=length(vL.xy*vec2(.055,.13)+vec2(0.,.25));a=clamp(d*${k.toFixed(2)}+.12,0.,1.)*smoothstep(0.,.3,vU.y)*smoothstep(0.,.3,1.-vU.y)*smoothstep(0.,.32,min(vU.x,1.-vU.x));
 c=(vec3(.24,.012,.022)+vec3(1.,.17,.02)*exp(-r*r*1.6)*${glow.toFixed(2)}*(.55+.12*uKick+.12*uFire))/* v51: brighter than this it burnt out to cream, brown behind the glass */*(.12+1.2*d)*uLit;`,{transparent:true,depthWrite:false});

// ---- mirror ball: fan of hard white beams that snaps to a new spread on every kick; one gold spotlight in the breakdown
const fanM=fxMat(`vec2 p=vL.xy;float r=length(p),an=atan(p.x,p.y),dust=.55+.9*texture2D(tN,p*.03+vec2(uT*.01,uT*.006)).g,f=0.;/* v51, the user: the lights move too much to the beat. Every beam glides at its own pace now; up to v50 all ten jumped on each kick */
 for(int i=0;i<10;i++){float k=float(i),h0=fract(sin(k*12.99)*4375.5),h=.5+.5*sin(uT*(.28+.3*h0)+k*2.4);float d=(an-((k-4.5)*.3+(h-.5)*.34))*r,w=.07+r*(.012+.014*h);f+=exp(-d*d/(w*w))*(.45+.8*h);}
 f*=exp(-r*.036)*smoothstep(4.7,6.2,r)*(.52+.16*uKick+.8*uFire*exp(-uAge*1.4));
 float ax=abs(p.x),u=(21.-ax)/21.,s=0.;if(u>0.&&u<.8){float hw=.1+3.7*u,y=(p.y-1.5*(1.-u))/hw;s=smoothstep(1.,.75,abs(y))*(.45+.75*pow(.5+.5*sin(y*8.+3.*step(0.,p.x)),2.))*(.16+.5*exp(-u*5.))*(.86+.14*uKick);}
 float src=exp(-(sq(ax-21.)+sq(p.y-1.5))*2.2)*3.;
 vec3 w3=vec3(.84,.93,1.)*(f+s+src)*(1.-uGold);
 float ray=.35+.65*sq(.5+.5*cos(an*17.+sin(an*5.)*2.+uT*.12)),halo=(exp(-max(r-5.,0.)*.2)*.42*ray+exp(-max(r-5.,0.)*.7)*.5)*(.55+.45*smoothstep(-3.,6.,p.y));
 float tx=p.x+(p.y-5.)*.42,tw=.7+(p.y-5.)*.13,top=smoothstep(tw,tw*.3,abs(tx))*smoothstep(4.5,6.,p.y)*exp(-(p.y-5.)*.05)*.4;
 c=(w3+vec3(1.,.64,.24)*(halo+top)*uGold*(.75+1.1*uCharge))*dust*smoothstep(-7.,-3.,p.y)*uLit*1.15;`,{add:true});
// bare bulbs: white-hot filament in red glass
const bulbM=fxMat(`float f=clamp(vF,0.,1.),fl=mix(1.,step(.5,fract(vI*7.3+uHat*.5)),.55*step(.4,vI));vec3 red=uHi*(.35+.9*f);c=(red+vec3(1.,.82,.7)*2.6*pow(f,5.))*(.6+.5*uKick)*fl*(1.-.94*uGold)*uLit;`,{vs:'\n vF=abs(normalize(mat3(modelViewMatrix)*mat3(I)*normal).z);'});
bulbM.vertexShader='varying float vF;\n'+bulbM.vertexShader;bulbM.fragmentShader='varying float vF;\n'+bulbM.fragmentShader;

// ---- the wave wall: glowing lines that swell with the bass
const waveM=fxMat(`vec2 p=(vU-.5)*vec2(46.,24.)-vec2(0.,-2.);float b=exp(-sq((p.x+3.8)/4.2))+exp(-sq((p.x-3.8)/4.2)),e=exp(-sq(p.y/5.5));float y=p.y-e*b*(3.4+3.2*uKick)-sin(p.x*.42-uT*2.3)*(.25+.8*uKick)*e;
 float l=y*.72,w=max(fwidth(l),.03),d=abs(fract(l)-.5),ln=smoothstep(.15+w*.6,.15-w*.3,d);float id=floor(l),h=fract(sin(id*12.99)*4375.5);
 vec3 v=mix(vec3(.42,.2,1.),vec3(.93,.88,1.),smoothstep(.2,1.4,e*b+.5*h));c=(v*ln*(.75+.9*uKick+1.*uFire*exp(-uAge))+vec3(.035,.012,.1))*uLit;`);
// ---- confetti: thrown up at the drop, drifting down past you; follows the bend and never crosses the lane
const confM=fxMat(`float fa=.55+2.2*pow(abs(vS),5.);c=(vI<.4?vec3(1.,.66,.2):vI<.75?vec3(.6,.36,1.):vec3(.95,.95,1.))*fa*(.55+.5*uKick)*uLit;`,{vs:`
 {float g=uAge;float z=-mod(-I[3].z-g*15.,74.)-1.,y=I[3].y*(1.-exp(-g*2.6))+2.-g*(1.5+1.7*vI);float x=I[3].x+bendAt(-z).x+sin(g*1.7+vI*40.)*.7;float s1=sin(g*(5.+5.*vI)+vI*50.),c1=cos(g*(5.+5.*vI)+vI*50.);vS=c1;
 vec3 o=vec3(q.x*.36,q.y*.22*c1,q.y*.22*s1);o.xy=mat2(cos(vI*6.),sin(vI*6.),-sin(vI*6.),cos(vI*6.))*o.xy;p=vec4(vec3(x,g>11.||y<.0?-80.:y,z)+o,1.);}`});
confM.vertexShader='varying float vS;\n'+confM.vertexShader;confM.fragmentShader='varying float vS;\n'+confM.fragmentShader;
