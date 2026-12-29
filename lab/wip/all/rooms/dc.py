# dc.py : DC10's own two texts (needs uLive, uFlow and uShow: hi4/live). Solid = lines as on a sounding plate, thin red neon; open = one ice-blue curl in black glass. Both move all the time; the finished form is the same drawing, one size larger (its place or measures come from pool_dc.js)
s=open('life.py').read()
def sub(name,body):
    global s
    i=s.index("\n"+name+"='''")+1;j=s.index("'''",i+len(name)+5)+3;s=s[:i]+name+"='''"+body+"'''"+s[j:]
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
sub('SNAKE',r'''float d9=9.,dk=1.,tp=0.,bo=lf<.9?(sl?1.65:1.45):1.,w1=px*.5,w_=sl?clamp(vB.z-1.,0.,1.):0.,e=-d*.5-.040,in2=sr(e,-w1,.5/w1); // lines as on a sounding plate, thin red neon: they tremble, and flow into the next figure without end. w_ = from its own figure (0) into the large one (1)
   vec2 P=p*.5;vec3 or_=vQ[1].rgb,ho=vQ[2].rgb,pk=vec3(c.r*1.15,c.g*.35+.02,c.r*.20+c.b*.3)*1.15,k_;bool ow=sl&&vB.w>=1000.;
   #define WV(D_,K_,F_,f_,g_) {float q_=(K_)*dot(D_,z)+F_;f_+=cos(q_);g_-=(K_)*sin(q_)*D_;}
   #define TREM(z_,A_,B_) (z_+(A_)*vec2(sin(z_.y*B_+bI*14.52992),sin(z_.x*B_*.87-bI*12.37002)))
   float sh=uShow,fl=2.*uFlow-bI,f9=0.,sd=sl?(ow?0.:vB.w-2.):vB.x;vec2 g9=vec2(0.),PF=P+vB.xy;float wl=w_>.999?1.:clamp(w_*2.3-2.6*(.5-max(abs(P.x),abs(P.y))),0.,1.);vec2 gw=wl>0.&&wl<1.?15.6*wl*(1.-wl)*(abs(P.x)>abs(P.y)?vec2(sign(P.x),0.):vec2(0.,sign(P.y))):vec2(0.);wl*=wl*(3.-2.*wl); // the change begins where blocks touch, so their lines meet first, and runs inwards
   if(wl<.999){float f1=0.;vec2 g1=vec2(0.),z=P;
    if(ow){float tb=fl+.55*sin(fl*.785398),k2=5.9,v9=vB.w-1000.;z=P+vec2(mod(v9,64.),floor(v9/64.));z=TREM(z,mix(.003,.010,sh)+mix(.013,.022,sh)*hk,8.);
    WV(vec2(.955,.296),k2,.300+0.58905*tb,f1,g1)
    WV(vec2(.014,1.000),k2,2.000-0.58905*tb,f1,g1)
    WV(vec2(-.947,.322),k2,4.000+0.39270*tb,f1,g1)
    WV(vec2(-.599,-.801),k2,1.000-0.39270*tb,f1,g1)
    WV(vec2(.576,-.817),k2,5.000+0.78540*tb,f1,g1)
    f1+=.12;}
    else{z=TREM(z,mix(.002,.007,sh)+mix(.012,.020,sh)*hk,14.);float qd=floor(sd);if(qd>2.5)z=vec2(z.y,-z.x);else if(qd>1.5)z=-z;else if(qd>.5)z=vec2(-z.y,z.x); // its own moment in the round, turned its own way
    WV(vec2(.955,.296),8.5,vQ[0].x,f1,g1)
    WV(vec2(.014,1.000),8.5,vQ[0].y,f1,g1)
    WV(vec2(-.947,.322),8.5,vQ[3].x,f1,g1)
    WV(vec2(-.599,-.801),8.5,vQ[3].y,f1,g1)
    WV(vec2(.576,-.817),8.5,vQ[3].z,f1,g1)
    f1+=.07;if(qd>2.5)g1=vec2(-g1.y,g1.x);else if(qd>1.5)g1=-g1;else if(qd>.5)g1=vec2(g1.y,-g1.x);}
    f9=f1*(1.-wl);g9=g1*(1.-wl)-f1*gw;}
   if(wl>.001){float f2=.12,tb=fl+.55*sin(fl*.785398),k2=5.9;vec2 g2=vec2(0.),z=TREM(PF,mix(.003,.010,sh)+mix(.013,.022,sh)*hk,8.);
    WV(vec2(.955,.296),k2,.300+0.58905*tb,f2,g2)
    WV(vec2(.014,1.000),k2,2.000-0.58905*tb,f2,g2)
    WV(vec2(-.947,.322),k2,4.000+0.39270*tb,f2,g2)
    WV(vec2(-.599,-.801),k2,1.000-0.39270*tb,f2,g2)
    WV(vec2(.576,-.817),k2,5.000+0.78540*tb,f2,g2)
    f9+=f2*wl;g9+=g2*wl+f2*gw;}
   float d_=abs(f9)/sqrt(dot(g9,g9)+mix(4.,2.,w_)),ed=sr(e-.018,-w1,.5/w1),th=mix(.017,.024,w_)*(1.+mix(.08,.22,sh)*hk),q9=max(d_-th,0.); // how far to the next line (uBt starts again every 64 beats: every speed here is a multiple of 2 pi / 32)
   vec2 y=sl?PF:P+sd*3.7;
   float h9=sin(y.x*1.3+y.y*1.1+bI*.392699),ra=pow(.5+.5*cos(y.x*2.3-y.y*1.7-bI*3.141593),7.)+pow(.5+.5*cos(y.y*2.1+y.x*1.1+bI*2.356194),9.); // red, orange-red, a little pink, drifting; and light that races along the lines
   k_=mix(c*1.35,or_*1.15,smoothstep(-.1,.95,h9));k_=mix(k_,pk*1.35,.65*smoothstep(-.78,-1.,h9));
   float br=ed*(.86+mix(.12,.30,sh)*hk+mix(.05,0.,sh)+ra*mix(.40,.90,w_)*mix(.30,1.,sh)+.5*w_*(1.-w_)*4.*.5);
   vec3 gr=c*vec3(.05,.03,.035)+mix(k_,c,.65)*((.36+mix(.08,.20,sh)*hk)*exp(-d_*d_*mix(80.,62.,w_))+.02)*(ed*.6+.4); // the glass glows close to the tubes, dark in between
   gr+=k_*(sr(th-d_,-w1,.5/w1)*1.25+.42*exp(-q9*q9*mix(800.,420.,w_)))*br+ho*sr(th*.55-d_,-w1,.5/w1)*br*.95;
   col=c*(.05+.05*dif);col=mix(col,gr*bo,in2);
   col+=(c*.80+vec3(.06))*sr(-abs(e),-.022-w1*.5,1./.016)*(.40+.30*he)*bo;''')
sub('SPIRAL',r'''float d9=9.,dk=1.,tp=0.,md=vQ[1].w,fr=vQ[2].w,bo=lf<.9?(sl?1.65:1.45):1.,w1=px*.5;bool pt=sl&&md>.5;float w_=pt?1.:0.;float pu=hk*mix(.22,1.,uShow);vec2 u=p*.5/(1.+.04*pu);float T=1.13,ph=vQ[0].z,t0=0.,t1=T,sc=1.,s9=0.; // a tube in black glass that winds inwards without end
   if(pt){vec4 X=texture(uFi,vQ[0].xy+p*.025);u=X.xy*(1.-.05*pu);sc=X.z;T=vB.x<-500.?vB.x+1000.:vB.x;ph=vB.y;t1=T;if(md<1.5){t0=vB.w-2.;dk=1.-.7*fr;}else t1=vB.w-2.;}
   else if(sl){t0=1.1*fr;dk=1.-.7*fr;}
   float r9=length(u),wr=(1.5*uFlow-.5*bI)*mix(.125,.1875,w_),a=fract(atan(u.y,u.x)*.159155-wr+ph);
   #define YT(t) (T<1.2?(t<1.?t*t:t)*.225:(t<1.?.5*t*t:t-.5)*.262/(T-.5))
   float jn=min(max(floor((T<1.2?1.:(.335-r9)*(T-.5)*3.81679+.5)-a+.5),max(1.,ceil(t0-a))),max(1.,floor(t1-a))); // the winding next to this point; besides it only the outermost can be nearer
   for(int j=0;j<2;j++){float t=(j==0?0.:jn)+a;if(t<t0||t>t1)continue;float l2=abs(r9-.335+YT(t))*sc;if(l2<d9){d9=l2;s9=t;}}
   for(int j=0;j<2;j++){float t=j==0?t0:t1,f=6.28319*(t+wr-ph);vec2 z=u-vec2(cos(f),sin(f))*(.335-YT(t));float l2=length(z)*sc;if(l2<d9){d9=l2;s9=t;}if(pt&&j==1&&md>1.5&&fr>0.){float m9=l2*l2;tp=fr*exp(-m9*24.);vec2 g9=floor(p*2.)+vQ[0].xy*97.+floor(uT2*16.);float r9_=rnd(g9);if(r9_>.62){vec2 y9=fract(p*2.)-.5-.5*(vec2(rnd(g9+3.1),rnd(g9+7.7))-.5);tp+=fr*1.8*exp(-dot(y9,y9)*110.)*exp(-m9*5.);}}} // both ends round
   col=c*(.001+.004*dif)+c*.004*(.5+.5*sin(bI*.785))*sr(d9,.05,3.)+uRoom*.002; // almost black, with a cool breath
   float th=mix(.032,.0265,w_)*(1.+mix(.22,.34,w_)*pu),z9=(s9-KP*mix(2.6,T+1.5,w_))*1.6,ru=exp(-z9*z9)*am*sr(1.-KP,0.,3.)*dk*(md>1.5?1.-fr:1.),br=(.95+.45*he+mix(.30,.55,w_)*pu+1.1*ru*mix(.3,1.,uShow)+2.*tp)*bo*vQ[0].w*dk,q_=max(d9-th,0.);
   col+=c*(exp(-q_*26.)*(.23+.20*he+.6*ru)*dk+tp*.8)*bo;
   col+=(c*1.0+.14)*sr(-d9,-th-mix(.013,.0105,w_)-w1*.5,mix(58.,72.,w_))*br+vec3(.72,.66,.60)*sr(-d9,-th*.72-w1*.3,1./(th*.45))*br;''')
rep(" if(Rm==5){vQ[1]=",""" if(Rm==3){bool sm=aB.x<-5000.;float sd=sl?(sm?-aB.x-6000.:0.):aB.x,s=max(floor(aB.z)-1.,0.),bt=floor(uBt),r1=fract(sin(bt*12.99+sd*78.2)*4375.85),u=(fract(uBt)-.15-.5*fract(r1*7.))*7.;vQ[0]=vec4((mod(s,16.)*10.+5.)/160.,(floor(s/16.)*10.+5.)/160.,sd,sl||r1<.90||uCa>.5?1.:1.-.55*smoothstep(0.,.4,1.-abs(u))); // where its line is noted; its own moment; now and then a tube flickers, one beat in ten, never with Calm lights
  vQ[1]=vec4(max(hue(c_,.22),0.)*1.25+vec3(.10,.03,.0),sl?(sm?0.:aB.x<-500.?1.:2.):0.);vQ[2]=vec4(max(hue(c_,.30),0.)*.55+vec3(1.25,1.12,1.0),sl?fract(aB.z)*1.1111:0.);} // the glow and the white-hot core; .w: which line (0 its own, 1 an old one going out, 2 the patch's), and how far out, or how bright the tip
 if(Rm==3&&!lamp){float ta=(2.*uFlow-uBt*(1.-.5*uCa))*.589049+(sl?aB.w-2.:aB.x)*6.28319;vQ[0].xy=vec2(2.620+.930*sin(ta+.800),5.340+.600*sin(ta+.800));vQ[3]=vec4(5.560+1.420*sin(ta+.410),1.940+1.450*sin(ta+4.130),1.990+.750*sin(ta+6.260),0.);} // solid: its own moment in the round of figures
 if(Rm==5){vQ[1]=""")
rep("#if RM==5||RM==2\nuniform highp","#if RM==5||RM==2||RM==3\nuniform highp");rep("aM.z>1.5&&aM.z<2.5)&&","aM.z>1.5&&aM.z<3.5)&&")
for k in(" if(Rm==3&&!lamp){float an="," if(Rm==3&&lamp){float n="):
    i=s.index(k);s=s[:i]+s[s.index("\n",i)+1:]
open('life.py','w').write(s)
