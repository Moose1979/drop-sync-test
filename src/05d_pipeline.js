// ================= render pipeline =================
// scene (HDR, 4x MSAA, depth) -> ambient occlusion (half size) -> temporal resolve + haze -> bloom pyramid -> final lens pass
// One set of matrices turns a pixel's depth into its place last frame (motion) and its place in the room (haze, note mask).
function makePipeline(renderer,scene,cam){
 const HF=THREE.HalfFloatType,rt=(o={})=>new THREE.WebGLRenderTarget(4,4,{type:HF,depthBuffer:false,...o});
 const main=rt({depthBuffer:true,samples:4});main.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);main.depthTexture.format=THREE.DepthFormat;
 const ao=rt({type:THREE.UnsignedByteType}),hist=[rt(),rt()],NB=6,mips=Array.from({length:NB},()=>rt());
 const Q={ao:1,blur:1,taa:1};
 const quadCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),tri=new THREE.BufferGeometry();
 tri.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));const quad=new THREE.Mesh(tri);quad.frustumCulled=false;const quadScene=new THREE.Scene();quadScene.add(quad);
 const VS='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
 const mat=(u,fs,extra)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'precision highp sampler2D;varying vec2 v;\n'+fs,depthTest:false,depthWrite:false,toneMapped:false,...extra});
 const draw=(m,target)=>{quad.material=m;renderer.setRenderTarget(target);renderer.render(quadScene,quadCam)};
 const U=v=>({value:v}),px=U(new THREE.Vector2()),toRoom=U(new THREE.Matrix4()),toPrev=U(new THREE.Matrix4()),toView=U(new THREE.Matrix4()),frameN=U(0),roomPrev=U(new THREE.Matrix4()),uTravel=U(0),uStill=U(0),tDepth=U(main.depthTexture);
 const IGN='float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n';

 // ambient occlusion and contact shadow from depth; noise is averaged out by the temporal resolve
 const aoM=mat({tDepth,toView,px,frameN,uProj:U(1)},IGN+`uniform sampler2D tDepth;uniform mat4 toView;uniform vec2 px;uniform float frameN,uProj;
vec3 at(vec2 u){vec4 p=toView*vec4(vec3(u,texture2D(tDepth,u).r)*2.-1.,1.);return p.xyz/p.w;}
void main(){vec3 p=at(v);if(-p.z>70.){gl_FragColor=vec4(1.);return;}
 vec2 d=px*2.;vec3 r=at(v+vec2(d.x,0.)),l=at(v-vec2(d.x,0.)),t=at(v+vec2(0.,d.y)),b=at(v-vec2(0.,d.y));
 vec3 dx=abs(r.z-p.z)<abs(p.z-l.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(p.z-b.z)?t-p:p-b,n=normalize(cross(dx,dy));
 float a=ign(floor(gl_FragCoord.xy)+frameN*5.588)*6.2832,occ=0.,rad=clamp(.8*uProj/-p.z,px.y*3.,.11);
 for(int i=0;i<7;i++){float k=(float(i)+.6)/7.,g=a+float(i)*2.39996;vec3 q=at(v+vec2(cos(g)*px.x/px.y,sin(g))*rad*k)-p;float dd=dot(q,q);
  occ+=max(dot(q,n)-.03-.002*-p.z,0.)/(dd+.05)*(1.-smoothstep(.4,2.2,dd));}
 float o=clamp(1.-occ*.42,0.,1.);gl_FragColor=vec4(vec3(mix(o*o,1.,smoothstep(35.,70.,-p.z))),1.);}`);

 // temporal resolve: reproject last frame, clip it to what this frame could contain; haze and occlusion go in first
 const taaM=mat({tC:U(main.texture),tH:U(null),tAO:U(ao.texture),tDepth,px,toRoom,toPrev,roomPrev,uTravel,uStill,uJ:U(new THREE.Vector2()),uReset:U(1),uAO:U(1),uHi:FX.uHi,uB:FX.uB,uKick:FX.uKick,uLit:FX.uLit,uMist:U(1),uT:FX.uT},`uniform sampler2D tC,tH,tAO,tDepth;uniform vec2 px,uJ;uniform mat4 toRoom,toPrev,roomPrev;uniform float uTravel,uStill;uniform float uReset,uAO,uKick,uLit,uMist,uT;uniform vec3 uHi,uB;
vec4 before(vec4 clip,vec4 r){ // where this pixel was last frame: the room rides along with you, the track does not
 vec4 w=toPrev*clip;float ds=r.z<-96.?0.:uTravel;if(uStill>.5&&r.y>4.8&&r.z>-60.)ds=0.;
 vec4 q=roomPrev*vec4(r.xy,r.z-ds,1.);return abs(r.x)<2.4&&r.y<4.5?w:q;}
vec3 tm(vec3 c){c=clamp(c,0.,60.);return c/(1.+max(c.r,max(c.g,c.b)));}vec3 itm(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.015);}
void main(){vec3 c=texture2D(tC,v).rgb,a=tm(texture2D(tC,v+vec2(px.x,0.)).rgb),b=tm(texture2D(tC,v-vec2(px.x,0.)).rgb),d=tm(texture2D(tC,v+vec2(0.,px.y)).rgb),e=tm(texture2D(tC,v-vec2(0.,px.y)).rgb);
 float z=texture2D(tDepth,v).r;vec4 clip=vec4(vec3(v,z)*2.-1.,1.);vec3 m=tm(c);
 vec3 mean=(m+a+b+d+e)*.2,sd=sqrt(max((m*m+a*a+b*b+d*d+e*e)*.2-mean*mean,0.));
 vec4 r=toRoom*clip;r.xyz/=r.w;float dist=length(r.xyz);
 // occlusion touches lit surfaces, not light sources
 vec3 f=vec3(1.);float tr=(1.-smoothstep(1.85,2.05,abs(r.x)))*(1.-smoothstep(.1,.5,r.y)); // the track: its mirrored lights slide over it, so it keeps no history
 if(uAO>0.){float o=(texture2D(tAO,v+px*vec2(2.,2.)).r+texture2D(tAO,v+px*vec2(-2.,2.)).r+texture2D(tAO,v+px*vec2(2.,-2.)).r+texture2D(tAO,v-px*vec2(2.,2.)).r)*.25;f*=mix(1.,o,uAO*(1.-tr)*(1.-smoothstep(.35,1.1,max(c.r,max(c.g,c.b)))));}
 // haze lies on the floor beside the track and thickens with distance
 float w=sin(r.x*.31+uT*.35)*sin(r.z*.17-uT*.2)*.5+.5,h=exp(-max(r.y+.5,0.)*(.75+.5*w)),side=smoothstep(2.3,4.6,abs(r.x));
 float mist=(1.-exp(-max(dist-9.,0.)*.022*(.3+h*(.6+.9*w))))*side*.75*uMist;vec3 mc=mix(uHi,uB,.25)*(.035+.06*uKick)*(.3+.7*h)*uLit;
 vec3 add=mc*mist;float keep=1.-mist*.55;
 vec3 cur=tm(itm(m*.68+(a+b+d+e)*.08)*f*keep+add);mean=tm(itm(min(mean,vec3(.98)))*f*keep+add);
 vec4 pr=before(clip,r);vec2 u=pr.xy/pr.w*.5+.5;float ok=(1.-uReset)*step(0.,min(min(u.x,u.y),min(1.-u.x,1.-u.y)))*step(0.,pr.w);
 vec3 hh=tm(texture2D(tH,u).rgb),lo=mean-sd*1.15-.004,hi2=mean+sd*1.15+.004;vec3 cl=clamp(hh,lo,hi2);
 vec2 mv=(u-v)/px;float k=mix(.88,.72,clamp(length(mv)/24.,0.,1.))*(1.-.35*clamp(length(hh-cl)*5.,0.,1.))*(1.-tr)*ok;
 gl_FragColor=vec4(itm(mix(cur,cl,k)),1.);}`);

 // bloom: small filters on a shrinking pyramid
 const downM=mat({t:U(null),px:U(new THREE.Vector2()),first:U(0)},`uniform sampler2D t;uniform vec2 px;uniform float first;
vec3 s(vec2 o){vec3 c=clamp(texture2D(t,v+o*px).rgb,0.,40.);if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.45,1.5,l)/(1.+l*.12);}return c;}
void main(){gl_FragColor=vec4(s(vec2(0.))*.25+(s(vec2(1.,1.))+s(vec2(-1.,1.))+s(vec2(1.,-1.))+s(vec2(-1.,-1.)))*.1325+(s(vec2(2.,0.))+s(vec2(-2.,0.))+s(vec2(0.,2.))+s(vec2(0.,-2.)))*.055,1.);}`);
 const upM=mat({t:U(null),px:U(new THREE.Vector2()),k:U(1)},`uniform sampler2D t;uniform vec2 px;uniform float k;
void main(){vec3 c=texture2D(t,v).rgb*4.;c+=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*2.;
 c+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(c/16.*k,1.);}`,{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,transparent:true});

 // lens: motion blur along each pixel's real path, bloom, light scatter toward the stage, filmic curve, grade
 const lensM=mat({t:U(null),tB:U(mips[0].texture),tS:U(mips[2].texture),tDepth,toRoom,toPrev,roomPrev,uTravel,uStill,px,uBloom:U(.5),uShut:U(.7),uC:U(new THREE.Vector2(.5,.5)),uExp:U(1),uHue:U(0),uSat:U(1),uPsy:U(new THREE.Vector2(0,0)),uPunch:FX.uPunch,uT:FX.uT,uBlur:U(1)},IGN+`uniform sampler2D t,tB,tS,tDepth;uniform mat4 toRoom,toPrev,roomPrev;uniform float uTravel,uStill;uniform vec2 px,uC;uniform float uBloom,uShut,uExp,uHue,uSat,uPunch,uT,uBlur;
uniform vec2 uPsy; // psychedelic: how much the picture sways like water, and how far it folds into a kaleidoscope
vec2 wob(vec2 p){if(uPsy.x+uPsy.y<=0.)return p;vec2 q=p-vec2(.5,.62);q.x*=px.y/px.x;if(uPsy.y>0.){float a=atan(q.y,q.x)+uT*.12,l=length(q),s=1.0472;a=abs(mod(a,s)-s*.5)+uT*.22;q=mix(q,vec2(cos(a),sin(a))*l,uPsy.y);}q+=uPsy.x*vec2(sin(q.y*13.+uT*1.7)+.5*sin(q.y*29.-uT*2.3),sin(q.x*15.+uT*1.3))*.014;q.x*=px.x/px.y;return abs(1.-abs(1.-(q+vec2(.5,.62))));}
vec4 before(vec4 clip,vec4 r){ // where this pixel was last frame: the room rides along with you, the track does not
 vec4 w=toPrev*clip;float ds=r.z<-96.?0.:uTravel;if(uStill>.5&&r.y>4.8&&r.z>-60.)ds=0.;
 vec4 q=roomPrev*vec4(r.xy,r.z-ds,1.);return abs(r.x)<2.4&&r.y<4.5?w:q;}
vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
void main(){vec2 v=wob(v);vec2 g=v-.5;float rr=dot(g,g);vec2 ca=g*rr*(.003+.022*uPunch);vec3 c;
 vec4 clip=vec4(vec3(v,texture2D(tDepth,v).r)*2.-1.,1.),r=toRoom*clip;r.xyz/=r.w;vec4 q=before(clip,r);vec2 mv=(v-(q.xy/q.w*.5+.5))*uShut;
 // the track and the notes on it stay sharp
 float lane=(1.-smoothstep(2.5,3.6,abs(r.x)))*(1.-smoothstep(3.2,4.4,r.y));mv*=(1.-lane)*uBlur*smoothstep(.1,.42,length(g*vec2(1.,.8)));float ml=length(mv);mv*=min(1.,.016/max(ml,1e-5));
 if(ml>px.y*1.2){float j=ign(gl_FragCoord.xy+fract(uT)*37.);c=vec3(0.);for(int i=0;i<6;i++){vec2 o=mv*((float(i)+j)/6.-.5);vec2 u=v+o;c+=vec3(texture2D(t,u-ca).r,texture2D(t,u).g,texture2D(t,u+ca).b);}c/=6.;}
 else{c=vec3(texture2D(t,v-ca).r,texture2D(t,v).g,texture2D(t,v+ca).b);vec3 n=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*.25;c=max(c+(c-n)*.38*(1.-lane),min(c,n)*mix(.8,0.,lane));}
 vec3 s=vec3(0.);vec2 sd=(uC-v)*.13;for(int i=1;i<6;i++)s+=texture2D(tS,v+sd*float(i)).rgb*(1.-float(i)*.15);
 c+=texture2D(tB,v).rgb*uBloom+s*.045*uBloom;c*=uExp*(1.-.7*smoothstep(.12,.5,rr));
 c=aces(c);c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.12);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.41666))-.055,step(.0031308,c));
 c=mix(c,c*c*(3.-2.*c),.22);c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,uSat);if(uHue!=0.){float a=uHue*6.28318,k=cos(a);c=clamp(c*k+cross(vec3(.57735),c)*sin(a)+(c.r+c.g+c.b)/3.*(1.-k),0.,1.);}c+=(ign(gl_FragCoord.xy+fract(uT*7.)*91.)-.5)*.014;gl_FragColor=vec4(c,1.);}`);

 let w=4,h=4,reset=2,cur=0,n=0,lastP=0;const VP=new THREE.Matrix4(),VPj=new THREE.Matrix4(),inv=new THREE.Matrix4(),invS=new THREE.Matrix4(),prevVP=new THREE.Matrix4(),prevRoot=new THREE.Matrix4(),root=new THREE.Matrix4(),P=new THREE.Matrix4(),J=[[.5,.333],[.25,.667],[.75,.111],[.125,.444],[.625,.778],[.375,.222],[.875,.556],[.0625,.889]];
 const self={main,Q,strength:.5,exposure:1,hue:0,sat:1,sway:0,fold:0,mist:1,dt:16.7,travel:0,still:0,cut(){reset=2},
  setSize(W,H){const r=renderer.getPixelRatio();w=Math.max(8,Math.round(W*r));h=Math.max(8,Math.round(H*r));main.setSize(w,h);ao.setSize(w>>1,h>>1);hist.forEach(x=>x.setSize(w,h));mips.forEach((m,i)=>m.setSize(Math.max(2,w>>(i+1)),Math.max(2,h>>(i+1))));px.value.set(1/w,1/h);reset=2},
  render(){const dt=self.dt;n++;frameN.value=n%8;P.copy(cam.projectionMatrix);const j=J[n%8],jx=Q.taa?(j[0]-.5)*2/w:0,jy=Q.taa?(j[1]-.5)*2/h:0;
   cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();VP.multiplyMatrices(P,cam.matrixWorldInverse);
   cam.projectionMatrix.elements[8]+=jx;cam.projectionMatrix.elements[9]+=jy;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();VPj.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);inv.copy(VPj).invert();
   toView.value.copy(cam.projectionMatrixInverse);toRoom.value.multiplyMatrices(metalU.uRoom.value,inv);invS.copy(VP).invert();toPrev.value.multiplyMatrices(reset?VP:prevVP,invS); // without the jitter, or edges never settle
   root.copy(metalU.uRoom.value).invert();roomPrev.value.multiplyMatrices(reset?VP:prevVP,reset?root:prevRoot);uTravel.value=reset?0:self.travel-lastP;uStill.value=self.still;prevRoot.copy(root);lastP=self.travel;
   renderer.setRenderTarget(main);renderer.render(scene,cam);
   if(Q.ao){aoM.uniforms.uProj.value=P.elements[5]*.5;draw(aoM,ao)}
   const T=taaM.uniforms;T.tH.value=hist[cur].texture;T.uReset.value=reset||!Q.taa?1:0;T.uAO.value=Q.ao;T.uMist.value=self.mist;cur^=1;draw(taaM,hist[cur]);const src=hist[cur];
   let a=src;for(let i=0;i<NB;i++){downM.uniforms.t.value=a.texture;downM.uniforms.px.value.set(1/a.width,1/a.height);downM.uniforms.first.value=i?0:1;draw(downM,mips[i]);a=mips[i]}
   const ac=renderer.autoClear;renderer.autoClear=false;for(let i=NB-1;i>0;i--){upM.uniforms.t.value=mips[i].texture;upM.uniforms.px.value.set(1/mips[i].width,1/mips[i].height);upM.uniforms.k.value=.72;draw(upM,mips[i-1])}renderer.autoClear=ac;
   const L=lensM.uniforms;L.t.value=src.texture;L.uBloom.value=self.strength*.75;L.uExp.value=self.exposure;L.uHue.value=self.hue;L.uSat.value=self.sat;L.uPsy.value.set(self.sway,self.fold);L.uBlur.value=reset?0:Q.blur;L.uShut.value=Math.min(.5,.2*16.7/Math.max(8,dt||16.7));draw(lensM,null);
   cam.projectionMatrix.copy(P);cam.projectionMatrixInverse.copy(P).invert();prevVP.copy(VP);if(reset)reset--}};
 return self}
