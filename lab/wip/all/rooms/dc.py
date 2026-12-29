# dc.py : DC10's own two texts. BOTH ARE A NEON TUBE IN ROUND GLASS: solid = bright red glass, filled, with a white-hot S on it; open = black glass with one ice-blue spiral. Both drawn from a depth field (e), like Pacha and Hi, here with soft round corners
s=open('life.py').read()
def sub(name,body):
    global s
    i=s.index("\n"+name+"='''")+1;j=s.index("'''",i+len(name)+5)+3;s=s[:i]+name+"='''"+body+"'''"+s[j:]
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
LINE='''vec2 f0_=(vQ[0].xy+p*.025)*160.;ivec2 b0=ivec2(f0_);vec4 q0=texelFetch(uFi,b0+ivec2(10,0),0);vec2 v0=p*.5-q0.xy;MORE
    vec2 X1=texelFetch(uFi,b0,0).xy;float al=dot(v0,q0.zw),nn=v0.y*q0.z-v0.x*q0.w;nn-=X1.y*al*al*.5;s9=X1.x+al;
    float A9=md<1.5?vB.x+1000.:vB.x,o9=max(A9-s9,s9-vB.y);d9=length(vec2(nn,max(o9,0.)));L9=vB.w-2.;
    if(md<1.5)dk=1.-.7*fr;else if(fr>0.){float ty_=mod(L9,1024.);vec2 z=p*.5-vec2(floor(L9/1024.),ty_)*.03125+16.;float m9=dot(z,z);tp=fr*exp(-m9*24.);vec2 g9=floor(p*2.)+vQ[0].xy*97.+floor(uT2*16.);float r9_=rnd(g9);if(r9_>.62){vec2 y9=fract(p*2.)-.5-.5*(vec2(rnd(g9+3.1),rnd(g9+7.7))-.5);tp+=fr*1.8*exp(-dot(y9,y9)*110.)*exp(-m9*5.);}L9=8.;}'''
# the closest of the four points around a pixel counts
MORE='''float m0=dot(v0,v0);ivec2 c0=b0,n0=ivec2(fract(f0_.x)<.5?-1:1,fract(f0_.y)<.5?-1:1);for(int i=1;i<4;i++){ivec2 b=c0+n0*ivec2(i&1,i>>1);vec4 q=texelFetch(uFi,b+ivec2(10,0),0);vec2 v=p*.5-q.xy;float m=dot(v,v);if(m<m0){m0=m;q0=q;b0=b;v0=v;}}'''
HEAD='''float d9,s9,L9,dk=1.,tp=0.,md=vQ[1].w,fr=vQ[2].w,bo=lf<.9?(sl?1.65:1.40):1.,w1=px*.5;bool pt=sl&&md>.5;float w_=pt?1.:0.;'''
sub('SNAKE',HEAD+'''float e=-d*.5-.040,in2=sr(e,-w1,.5/w1); // the glass follows the block's own edge. The tube: d9 = how far from it, s9 = how far along it
   if(pt){'''+LINE.replace('MORE',MORE)+'''}
   else{vec2 q9=vec2(p.y,-p.x)*.5;float sg=q9.y>0.?-1.:1.;q9*=sg;float t9=length(q9-vec2(clamp(q9.x,-.13,.21),-.21)),m9=q9.x>.13?abs(length(q9-vec2(.13,.105))-.105):length(vec2(q9.x-max(q9.x,-.13),q9.y)),r9=q9.x<-.13?abs(length(q9-vec2(-.13,-.105))-.105):9.;
    d9=min(min(t9,m9),r9);L9=1.60;s9=t9<m9?.21-q9.x:.80+q9.x;if(r9<=d9)s9=.34+.165+atan(q9.y+.105,-(q9.x+.13))*.105;if(sg<0.)s9=L9-s9; // a wave of three strokes, the finished line in small
    if(sl){dk=1.-.7*fr;d9=max(d9,abs(s9-.80)-.80*(1.-fr)-.05);}}
   float wd=mix(.054,.092,w_)*(1.+.10*hk),LP=max(L9+1.,2.6),pf=fract(s9/LP-bI*mix(.5,.25,w_)),ru=exp(-(1.-pf)*LP*mix(4.5,2.4,w_))*lf*dk*(md>1.5?1.-fr:1.),fk=vQ[0].w*dk,oo=max(d9-wd,0.),gl=exp(-oo*oo*mix(150.,55.,w_))*(1.-.35*sr(oo,.0,8.)),tb=clamp(d9/wd,0.,1.);
   vec3 gr=c*(.135+.03*hk+.04*he)+vQ[1].rgb*(.42+.03*hk)*gl*fk+vQ[2].rgb*tp*.9; // deep ember, bright only along the tube
   vec3 tu=mix(vQ[2].rgb*(1.10+.30*he+.35*hk+.8*ru+2.*tp),vQ[1].rgb*(.95+.3*he+.5*ru),smoothstep(.45,1.,tb))*mix(.35,1.,fk);
   gr=mix(gr,gr*.6,sr(-d9,-wd-.030,1./.030)*.5);gr=mix(gr,tu,sr(wd-d9,-w1,.5/w1));
   col=c*(.05+.05*dif);col=mix(col,gr*bo,in2);
   col+=(c*.80+vec3(.06))*sr(-abs(e),-.022-w1*.5,1./.016)*(.40+.30*he)*bo;''')
sub('SPIRAL',HEAD+'''float on=1.; // a tube in black glass. Single: one open turn, turning slowly. In a patch: one line
   if(pt){'''+LINE.replace('MORE',MORE)+'''s9=4.*(1.-sqrt(max(1.-s9/L9,0.)));}
   else{vec2 u=p*.5/(1.+.03*K);float r9=length(u),a=fract(atan(u.y,u.x)*.159155-bI*.125+vQ[0].z),t0=sl?1.1*fr:0.;d9=9.;s9=0.;if(sl)dk=1.-.7*fr;
    for(int j=0;j<2;j++){float t=float(j)+a;if(t<t0||t>1.13)continue;float l2=abs(r9-.335+(t<1.?t*t:t)*.225);if(l2<d9){d9=l2;s9=t;}}
    for(int j=0;j<2;j++){float t=j==0?t0:1.13,f=6.28319*(t+bI*.125-vQ[0].z),l2=length(u-vec2(cos(f),sin(f))*(.335-(t<1.?t*t:t)*.225));if(l2<d9){d9=l2;s9=t;}}} // both ends round
   col=c*(.001+.004*dif)+c*.004*(.5+.5*sin(bI*.785))*sr(d9,.05,3.)+uRoom*.002; // almost black, with a cool breath
   float th=mix(.052,.060,w_)*(1.+.10*hk)*mix(.45,1.,on),z9=(s9-KP*mix(2.6,4.6,w_))*1.6,ru=exp(-z9*z9)*am*sr(1.-KP,0.,3.)*dk*(md>1.5?1.-fr:1.),br=(.95+.45*he+.25*hk*w_+1.1*ru+2.*tp)*bo*on*vQ[0].w*dk,q_=max(d9-th,0.);
   col+=c*(exp(-q_*30.)*(.17+.20*he+.6*ru)*on*dk+tp*.8)*bo;
   col+=(c*1.0+.14)*sr(-d9,-th-.022-w1*.5,1./.030)*br+vec3(.62,.60,.58)*sr(-d9,-th*.62-w1*.3,1./(th*.6))*br;''')
rep(" if(Rm==5){vQ[1]=",""" if(Rm==3){bool sm=aB.x<-5000.;float sd=sl?(sm?-aB.x-6000.:0.):aB.x,s=max(floor(aB.z)-1.,0.),bt=floor(uBt),r1=fract(sin(bt*12.99+sd*78.2)*4375.85),u=(fract(uBt)-.15-.5*fract(r1*7.))*7.;vQ[0]=vec4((mod(s,16.)*10.+5.)/160.,(floor(s/16.)*10.+5.)/160.,sd,sl||r1<.90||uCa>.5?1.:1.-.55*smoothstep(0.,.4,1.-abs(u))); // where its line is noted; its own moment; now and then a tube flickers, one beat in ten, never with Calm lights
  vQ[1]=vec4(max(hue(c_,.22),0.)*1.25+vec3(.10,.03,.0),sl?(sm?0.:aB.x<-500.?1.:2.):0.);vQ[2]=vec4(max(hue(c_,.30),0.)*.55+vec3(1.25,1.12,1.0),sl?fract(aB.z)*1.1111:0.);} // solid: the glow and the white-hot core; .w: which line (0 its own, 1 an old one going out, 2 the patch's), and how far out, or how bright the tip
 if(Rm==5){vQ[1]=""")
rep("#if RM==5||RM==2\nuniform highp","#if RM==5||RM==2||RM==3\nuniform highp");rep("aM.z>1.5&&aM.z<2.5)&&","aM.z>1.5&&aM.z<3.5)&&")
for k in(" if(Rm==3&&!lamp){float an="," if(Rm==3&&lamp){float n="):
    i=s.index(k);s=s[:i]+s[s.index("\n",i)+1:]
open('life.py','w').write(s)
