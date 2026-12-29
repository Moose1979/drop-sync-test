# stereo.py final : after page.py. STEREO (room 4): solid = a mirror ball, open = a lit box. SHARED = what page.py wrote for room 5 alone and now holds for 4 and 5
import sys,re
D=sys.argv[1]
BALL='''vec2 q2=p*.5/(1.+.03*K);vec4 X=vec4(.43-length(q2),q2/.43,0.); // x = depth inside the shape (in blocks), yz = which way the skin faces, w = how far it has become one
#if RM==4
   if(sl)X=texture(uFi,vQ[0].xy+p*.025);
#endif
   if(sl)sp=0.;float w=X.w,bo=lf<.9?1.45:1.,w1=px*.5,w5=step(.5,w),R=mix(.43,max(vB.w-1.,.43),w5),sz=mix(.27,.40,w5);
   vec2 N=X.yz;float l2=dot(N,N);if(l2>.985)N*=sqrt(.985/l2);float nz=sqrt(1.-dot(N,N));vec2 po=q2+vB.xy*w5,
    g=(R*(vec2(atan(N.x,nz),asin(N.y))-N)+po)/sz+vec2(T*.42,.5),i=floor(g),f=fract(g)-.5; // the tiles: straight rows where the skin lies flat, closing up as on a ball where it bends away. They turn past, the light stays
   float fl=sl?dot(vQ[2]*exp(-vec4(q2.x+.5,.5-q2.x,q2.y+.5,.5-q2.y)*7.),max(1.-4.*q2.yyxx*q2.yyxx,0.)):0.;float n=rnd(i),n2=rnd(i+37.),e9=max(abs(f.x)*1.,abs(f.y)),pt=w1/sz/max(nz,.3);
   vec2 Nc=N-f*sz*vec2(nz,sqrt(1.-N.y*N.y))/R+(vec2(n,n2)-.5)*.30;float s=max(dot(vec3(Nc,sqrt(max(1.-dot(Nc,Nc),.02))),vec3(-.47,-.58,.665)),0.),s2=s*s,bk=max(dot(Nc,vec2(.62,.62)),0.); // one flat mirror per tile
   vec3 m=c*(.05+.20*n2)*(1.1-s)+mix(c*.8,vec3(.92,.88,.90),smoothstep(.12,.50,s))*s2*(.10+.62*n)+vec3(1.,.97,.96)*smoothstep(.62,1.,s)*(.06+1.9*n*n*n)+c*bk*bk*(.30+.8*n); // red all round, white from the lamp at the upper left, red again from below
   m*=(.80+.35*he+.5*hk*n)*bo*(1.-.80*smoothstep(.41-pt,.45+pt,e9));
   m+=(c*.8+vec3(.7,.66,.62))*(fl*.8+.7*sr(-abs(w-.5),-.42,2.4)*step(.01,w)*step(w,.99)); // the light that runs out from where they meet
   float b=X.x;col=c*(.030+.05*dif)+c*exp(min(b,0.)*9.)*(.08+.18*he)*bo;col*=1.-.45*smoothstep(-.10,.0,b)*smoothstep(-.3,.6,N.x+N.y); // the ground, with the ball's shade on it
   col=mix(col,m*mix(.62,1.,sr(b,.0,9.)),sr(b,-w1,.5/w1));
   vec2 sd=po-R*vec2(-.36,-.42);float tw=sin(T*.8+(sl?0.:(vB.x+vB.y*3.)*1.7)),sk=smoothstep(.93,1.,tw)*lf;sd=abs(sd)/mix(1.,1.7,w);if(sk>0.)col+=vec3(1.,.95,.92)*sk*(exp(-min(sd.x,sd.y)*55.-max(sd.x,sd.y)*9.)*1.6+exp(-dot(sd,sd)*420.)*1.5); // a star now and then
   if(st>1.5)col=col*1.22+c*.22;'''
BOXO='''vec2 q2=p*.5/(1.+.03*K),sw=vec2(sin(T*.62),.7*sin(T*.45+1.))*.055;vec4 X=vec4(.5-max(abs(q2.x),abs(q2.y)),0.,0.,0.);
#if RM==4
   if(sl)X=texture(uFi,vQ[0].xy+p*.025);
#endif
   if(sl)sp=0.;float w=X.w,bo=lf<.9?1.55:1.,w1=px*.5,f0=.135,f1=mix(.315,.43,w),k=clamp((X.x-f0)/(f1-f0),0.,1.),F2=.5-max(abs(q2.x-sw.x*k),abs(q2.y-sw.y*k)); // a box you look into: its front edge follows the outline, its back edge the same outline, smaller and deeper. It sways, so the back moves against the front
   vec2 gW=abs(q2.x)>abs(q2.y)?vec2(-sign(q2.x),0.):vec2(0.,-sign(q2.y));
#if RM==4
   if(sl){F2=texture(uFi,vQ[0].xy+(p-2.*sw*k)*.025).x;gW=vec2(dFdx(X.x),-dFdy(X.x));gW/=length(gW)+1e-5;}
#endif
   float fl=sl?dot(vQ[2]*exp(-vec4(q2.x+.5,.5-q2.x,q2.y+.5,.5-q2.y)*7.),max(1.-4.*q2.yyxx*q2.yyxx,0.)):0.;float a0=abs(X.x-f0),a1=abs(F2-f1),in0=sr(X.x,f0-w1,.5/w1),bk=sr(F2,f1-w1,.5/w1);vec2 s=vec2(q2.x<0.?-1.:1.,q2.y<0.?-1.:1.),A=s*(.5-f0),B=s*(.5-f1)+sw-A,z=q2-A;float t=clamp(dot(z,B)/dot(B,B),0.,1.),a2=length(z-B*t),
    cn=sl?(s.y<0.?(s.x<0.?vQ[1].x:vQ[1].y):(s.x<0.?vQ[1].z:vQ[1].w)):1.; // the edges into the depth stand where the outline has a corner
   vec2 po=q2+vB.xy*(sl?1.:0.);float wk=.5+.5*sin((po.x+po.y*.8)*1.9-bI*1.5708),ru=wk*wk*wk*wk*lf,br=(.88+.50*he+.45*hk)*bo+.75*ru;
   col=c*(.008+.05*dif*(1.-in0))+c*exp(-a0*(X.x<f0?15.:9.))*(.34+.45*he+.4*ru)*bo;
   col+=in0*(1.-bk)*c*(.13+.30*max(-gW.y,0.)+.16*max(gW.x,0.)+.05*max(-gW.x,0.))*(1.-.62*k)*(.9+.5*he+.8*hk)*bo+bk*c*(.004+(.13+.22*hk)*exp(-max(F2-f1,0.)*7.)); // four walls, each in its own light: that makes it deep
   vec3 e=c*1.05+.42;float d1=.030*mix(1.,1.15,w),d0=mix(.040,.050,w),d2=mix(d0,d1,t)*.9;
   col=max(col,e*.62*br*sr(-a1,-d1-w1*.6,1./.018));col=max(col,e*mix(.95,.62,t)*br*cn*sr(-a2,-d2-w1*.6,1./.018));col+=c*(exp(-a1*20.)*.20+exp(-a2*20.)*.22*cn)*in0*br;
   col=max(col,(e+vec3(.30)*sr(-a0,-.022,1./.022))*br*sr(-a0,-d0-w1*.6,1./.018));
   col+=(c*.8+.35)*fl*.7*in0;
   if(st>1.5)col=col*1.2+c*.20;'''
f=D+'/life.py';s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(f,s.count(a),a[:90]);s=s.replace(a,b)
def sub(name,body):
    global s
    i=s.index("\n"+name+"='''")+1;j=s.index("'''",i+len(name)+5)+3;s=s[:i]+name+"='''"+body+"'''"+s[j:]
sub('BALL',BALL);s=s.replace("\nCUBET=CUBE[:","\nCUBET_=CUBE[:",1)
i=s.index("# worked out once per block");s=s[:i]+"CUBET='''"+BOXO+"'''\n"+s[i:]
r("many(CUBET)","CUBET");r("I(4,'Rm==4&&ty<.5',BALL)","I(4,'Rm==4&&ty<.5',BALL)")
# SHARED
r("#if RM==5\nuniform highp sampler2D uFi;","#if RM>3\nuniform highp sampler2D uFi;")
r("P5=aM.z>4.5&&","P5=aM.z>3.5&&")
r(" if(Rm==5){vQ[1]="," if(Rm==4){vQ[1]=vec4(1.);if(P5){int dg=int(aM.y+.5)>>2;vec4 dd=(dg&16)>0?vec4(dg&1,(dg>>1)&1,(dg>>2)&1,(dg>>3)&1):vec4(1.);vec4 a=J.xyxy,b=J.zzww;vQ[1]=(1.-a)*(1.-b)+a*b*(1.-dd);vQ[2]=4.*J*(1.-J)*(1.-.6*uCa);}}\n if(Rm>3&&P5){float s=aB.z-1.,a=mod(s,256.);s=floor(s/256.);vQ[0]=vec4((mod(a,16.)*10.+5.)/160.,(floor(a/16.)*10.+5.)/160.,mod(s,64.)/16.-2.,floor(s/64.)/16.-2.);} // where the block's field stands, and how far its flow still is from the common one\n if(Rm==5){vQ[1]=")
i=s.index("\n  if(P5){float s=aB.z-1.");j=s.index("\n",i+2);s=s[:i]+"\n }"+s[j:]
r("vX.x<.999&&F!=5;","vX.x<.999&&F<4;")
r("(F==5?(ty<.5?.42:.26)+.25*uK:","(F>3?(F==4?(ty<.5?.20:.12):ty<.5?.42:.26)+.25*uK:");r("if(st>1.5&&F!=5)","if(st>1.5&&F<4)")
open(f,'w').write(s)
f=D+'/patch6.py';s=open(f).read()
r("(FACE.r===5&&o.c<2||","(FACE.r>3&&o.c<2||");r("room===5&&","room>3&&",2);r("!(FACE.r===5&&o.c<2)","!(FACE.r>3&&o.c<2)")
r("(F==5&&st>.5?mix(al,1.,","(F>3&&st>.5?mix(al,1.,");r("F==5&&st>.5?.10","F>3&&st>.5?.10");r("(F==5?step(max(abs(p.x),abs(p.y)),1.004)","(F>3?step(max(abs(p.x),abs(p.y)),F==4?1.022:1.004)")
r("(RM!=5||st<.5||ty>.5||","(RM<4||st<.5||RM==5&&ty>.5||")
r("gl.uniform1i(PR[5].uFi,3);","gl.uniform1i(PR[5].uFi,3);gl.useProgram(PR[4].p);gl.uniform1i(PR[4].uFi,3);gl.useProgram(PR[5].p);")
r("if(r===4&&tb[i*FL+7]===1)cube=Math.max(cube,tb[i*FL+11]>.5?36:12)","")
r("k=u*u*(3-2*u),R0=k<1?FACE.was:FACE.r;","k=FACE.r>3&&FACE.was>3?1:u*u*(3-2*u),R0=k<1?FACE.was:FACE.r;") # Stereo and Pacha share the picture of the fields, so from one to the other the patches change at once
open(f,'w').write(s)
