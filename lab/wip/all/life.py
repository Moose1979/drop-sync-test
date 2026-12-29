"""the pictures on the blocks, alive. HEAD goes before main(), obj() into it. The open cube is the lamp in Stereo"""
import re
_R=open(__file__.replace('life.py','rooms3.py')).read();ns={};exec(_R,ns)
HEAD=ns['HEAD'].replace('uniform float uCa;','uniform float uCa,uBt;')+'''
#if RM==5||RM==2
uniform highp sampler2D uFi;uniform sampler2D uFl;
#endif
float hit(float x,float d){return smoothstep(0.,.10,x)*exp(-max(x-.1,0.)*d)*smoothstep(1.,.86,x);} // up fast, down softly, and at rest when the next kick comes
'''
# only the picture that is wanted is worked out: a loop that runs once or not at all is skipped even where an if is not
def W(cond,body):return ' for(int o_=('+cond+')?0:1;o_<1;o_++){'+body+'}\n'
WINDOW='''vec2 u=p*.5/(1.+.02*K);vec4 X=vec4(0.);if(!sl){vec2 a9=abs(u)-.315;X.x=.135-length(max(a9,0.))-min(max(a9.x,a9.y),0.);}
#if RM==1
   else X=texture(uFi,vQ[0].xy+p*.025);
#endif
   sp*=sl?0.:.3;bool one=sl;float bo=lf<.9?1.28:1.,w1=px*.5,e=X.x+.010*X.y,fl=X.w; // a window full of daylight, edge to edge; e = how deep inside its rim; fl = the light that floods over a seam the moment blocks touch, and behind whose front the bars of the whole window stand
   vec2 hs=one?vQ[1].xy:vec2(.45),P=one?p*.5+vQ[1].zw:u,of=one?vQ[0].zw:vec2(0.),S=vE4.zw*hs;float mb=sl?X.z:1.,mn=min(hs.x,hs.y),is=1./(.32*max(hs.x,hs.y)+.36*mn+.05),bw=one?.015+.009*mn:.016;
   vec2 z=(P-S)*is;float fw=.5; // the sun, one for the whole window
#if RM==1
   fw=texture(uFl,(sl?P*.10:u*.17+vQ[2].w*.25)).x; // haze that drifts through the light
#endif
   float ac=z.x*.88-z.y*.47,al2=z.x*.47+z.y*.88,sun=fo(-min(dot(z,z)*1.5,12.)),sh=sr(sin(ac*5.2+T*.35)+.55*sin(ac*9.1-T*.24+fw*2.),-.35,.72)*fo(-min(ac*ac*.55+al2*al2*(al2>0.?.16:1.2),12.)); // soft shafts, falling at a slant from the sun
   float dp=sr(e,-.02,one?1./min(.46,.30+.16*mn):4.2),lv=(.92*sun+.40*sh+.24*(fw-.45))*(.18+.82*dp)+.10*dp+.06*K;
   vec3 li=mix(c*vec3(.50,.27,.35),c*vec3(.95,.92,1.),sr(lv,-.02,3.));li=mix(li,vQ[2].rgb,sr(lv,.22,2.6));li=mix(li,vQ[3].rgb,sr(lv,.50,1.65));
   vec2 v=P,b;v=vec2(P.x<0.?-1.:1.,P.y<0.?-1.:1.)*(abs(P)-of);b=abs(v);vec2 m9=vec2(sr(-b.x,-bw-w1,1./(.007+w1)),sr(-b.y,-bw-w1,1./(.007+w1)));if(sl)m9*=X.z;float bar=max(m9.x,m9.y);
   vec2 g=step(0.,v*(S-P+v))*vec2(sr(-abs(b.x-bw-.004),-.012-w1,1./(.010+w1)),sr(-abs(b.y-bw-.004),-.012-w1,1./(.010+w1))); // thin bars, dark like iron, with a light edge where they face the sun
   li=mix(li,c*vec3(.085,.06,.10)+vQ[2].rgb*.05,bar*.93);li+=vQ[2].rgb*max(g.x*(1.-m9.y),g.y*(1.-m9.x))*(.16+.55*sr(lv,.05,2.))*mb;
   li=mix(li,mix(vQ[2].rgb*1.1,vQ[3].rgb,.10+.80*sr(lv,-.02,1.7)),fl*(.22+.78*sr(e,0.,4.)));li*=(.86+.22*he+.18*hk)*bo;
   vec2 gW=vec2(dFdx(e),-dFdy(e));float up9=.5+.5*dot(gW*inversesqrt(dot(gW,gW)+1e-9),vec2(.35,.94)),bv=1.-sr(e,.052,1./(.014+w1)); // a bevel all round, 6% of a block: its upper side catches the light, the lower one lies in shade
   li=mix(li,(c*vec3(.42,.28,.4)+vQ[2].rgb*(.10+.75*up9*up9))*(.8+.3*he)*bo,bv*(.80-.3*fl))*(1.-.42*sr(-abs(e-.066),-.012-w1,1./(.010+w1)));
   col=mix(c*.10,li,sr(e,-w1,.5/w1))+(vQ[2].rgb*.62+.05)*sr(-abs(e-.010),-.014-w1*.5,1./(.012+w1))*(.46+.40*he+.5*fl)*bo; // the edge of the glass
   '''
RING='''vec2 u=p*.5/(1.+.03*K);vec4 X=vec4(0.);if(!sl)X.x=.36-length(u);
#if RM==1
   else X=texture(uFi,vQ[0].xy+p*.025);
#endif
   if(sl)sp=0.;float w=X.z,in9=X.w,et=X.y,bo=lf<.9?1.6:1.,w1=px*.5,e=X.x-.045+.02*et*w,l=abs(e); // a thick ring of light around the dark; e = how deep inside it
   vec2 P=sl?p*.5+vec2(vQ[0].z,vB.y):u,D=w>.5?P:u;float ru=fo(-min((1.-dot(D,vE4.zw)*inversesqrt(dot(D,D)+1e-5))*2.6,12.))*am; // a light runs round it, once in four beats
   col=c*(.012+.05*dif*(1.-w)+.012*w)+uRoom*.010*(1.-h);float br=(.86+.50*he+.7*max(et,0.))*bo;
   col+=c*fo(-l*(e<0.?13.:mix(13.,10.,w)))*(.40+.50*he+.6*ru)*bo*(1.-.35*w);
   if(w<.25){float l2=abs(length(u-vec2(0.,.020))-.180);col+=c*sr(-l2,-.030,45.)*.16*step(0.,e)*(1.-w*4.)*bo;} // a second ring, deep down
   if(in9>0.&&e>0.){float I=vB.w-1.045,dq=min(e/I,1.),iR=vQ[0].w,W1=w1*iR,pu=fo(-min(pow((dq-KP*1.5)*4.,2.),12.))*sr(1.5-KP*1.5,0.,2.)*am; // inside: its light goes down the walls in one step; at the very end only a wide soft breath of it
    vec2 Q=P*iR;float o9=sr(dot(Q,Q),.70,3.),c1=abs(e-.19*min(I,1.2));
    vec3 n9=c*(sr(-c1,-.028-w1,1./(.028+w1))*o9*(.50+.4*pu+.5*ru)+dq*dq*(.07+.04*sin(bI*.7854)+.10*pu));
    if(dot(Q,Q)<1.)for(int i=0;i<3;i++){vec4 g=vQ[1+i];vec2 s=vec2(dot(Q,g.xy)-g.z,dot(Q,vec2(-g.y,g.x))-g.w);float f=float(i),a=.77-.235*f,ia=1./a,t=s.y*1.52;s.x*=ia;t*=ia;float m2=dot(vec2(s.x,t),vec2(s.x,t));if(m2<3.6){ // three rings, one under another, each smaller and fainter
     float m1=sqrt(m2),dd=abs(m1*(m1-1.))*a*inversesqrt(s.x*s.x+t*t*2.31+1e-5),fr=.5+.5*t/max(m1,.1),wd=(.018+.056*fr)*(1.-.21*f)+.003,hi=i==0?hk:i==1?vB.x:vB.z; // the near side thick, the far side thin
     n9+=((c*1.05+vec3(.10,.17,.17))*sr(-dd,-wd-W1,1./(wd*1.15+W1))*(.42+.75*fr+.7*hi)+vec3(.26,.28,.27)*sr(-dd,-wd*.55,1./(wd*.5))*(.35+fr+hi)+c*fo(-dd*9.)*(.16+.14*fr+.25*hi))*(1.-.29*f);}}
    col+=in9*n9*sr(e,.05,1./.06)*bo;}
   if(w<1.){float x=KP*2.4,q8=(e-x*.12)/.045;col+=c*fo(-min(q8*q8,12.))*sr(1.-x,0.,1.6)*am*.3*(1.-w)*step(0.,e);}
   vec3 rc=c*1.05+vec3(.12,.17,.17);col=mix(col,rc*br*(.80+.5*ru),sr(-l,-.066-w1*.4,1./.024));col+=(vec3(.60)+.5*ru)*sr(-abs(e+.006),-.034,1./.030)*br*(.62+.7*ru);
   if(w>0.&&e<-.05){float q7=w*sr(-e,.05,9.);col+=c*fo(-l*5.)*.95*q7*bo-(c*.85+.32)*fo(-abs(d+.045)*(27.-9.*uK))*(.26+.25*uK)*q7;in_*=1.-.75*q7;} // no glass outside a finished ring, only its light
   '''
BARS='''vec2 a9=abs(p)*.5/(1.+.03*K);vec4 X=vec4(.385-max(a9.x,a9.y),0.,0.,0.);
#if RM==2
   if(sl)X=texture(uFi,vQ[0].xy+p*.025);
#endif
   if(sl)sp=0.;float w=X.z,et=X.y,bo=lf<.9?1.24:1.,w1=px*.5;float e=X.x-.02+.006*et*w,in2=sr(e,-w1,.5/w1),y9=p.y*.5; // the screen of the hall: dark, and lit only by the bars of an equaliser. One block: three small bars. A finished patch: every row has two, each over the whole width
   float lv=.6,LL=0.,wq=1.,HL,x9,yr,hb=.066,rb=.03,ff=1.,hs=20.,hg=20.;
   if(sl){float pr=vQ[0].w+y9/vQ[1].w,ro=(floor(vQ[0].z*2.+.5)+.5+(y9<0.?-.5:.5))*.7854;lv=.56+.25*sin(ro*2.+bI*.7854)+.19*sin(ro*3.-bI*.5236+1.);pr*=pr; // long waves, slowly: rows next to each other never jump apart
    LL=max((vQ[1].z-.150)*min((1.-.16*pr)*(.42+.62*lv)+.05*hk,1.),.12);x9=p.x*.5+vB.x;yr=abs(y9);HL=LL;hb=.100;rb=.045;hs=11.8;hg=14.;float ym=.25;
    for(int o9=w<1.?0:1;o9<1;o9++){wq=min(w*3.,1.);float w5=min(w*1.8,1.),le=mix(vB.x-.20,-LL,w5),re=mix(vB.x+.20,LL,w5);HL=(re-le)*.5;x9-=(le+re)*.5;ym=mix(.225,.25,wq);hb=mix(.066,.100,wq);rb=mix(.064,.045,w*w);hs=mix(20.,11.8,w);} // while they join
    x9=abs(x9);yr=abs(yr-ym);ff=1.12-.42*pr;} // ff: the light sits in the middle of the patch
   else{float n9=clamp(floor(y9/.225+.5),-1.,1.);HL=.29*(.72+.28*sin(n9*2.1+bI*.7854+vQ[0].z));x9=abs(p.x*.5);yr=abs(y9-n9*.225);}
   vec2 q9=vec2(x9-HL,yr-hb)+rb;float d9=length(max(q9,0.))+min(max(q9.x,q9.y),0.)-rb;for(int o9=sl&&w<.6?0:1;o9<1;o9++){float hl=.100*min(w*9.,1.);vec2 l9=vec2(abs(p.x*.5+vB.x)-LL,yr-hl)+hl;float d8=length(max(l9,0.))+min(max(l9.x,l9.y),0.)-hl,k8=max(.10-abs(d8-d9),0.);d9=min(d8,d9)-k8*k8*2.2*(1.-wq);}
   for(int o9=sl&&w<.3?0:1;o9<1;o9++){vec2 m9=max(vec2(abs(p.x*.5)-.14*(1.-w*1.2),abs(y9)),0.);d9=min(d9,length(m9)-.066+.24*w);} // the small one in the middle is drawn into them
  
   float be=min(x9/HL,1.),cl=clamp((e-.040+(sl?.16*max((1.-w)*min(w*20.,1.),min(et*2.-.15,1.)):0.))*25.,0.,1.),on=sr(-d9,-w1,.5/w1)*cl;
   col=c*(.060+.08*dif)+c*clamp(1.+e*8.,0.,1.)*(.12+.20*he)*bo; // the glass around it
   vec3 gr=c*((sl?.108:.055)+(.42+.10*hk)*exp(-max(d9,0.)*hg)*(1.-.45*be)*cl*ff*(.55+.7*lv))*(.75+.4*he); // the dark between the bars, and their light in it
   float hc=sr(-d9,.004,hs)*(1.-.75*be*be);vec3 ba=mix(c*(.92-.30*be),vQ[2].rgb,hc)*(.52+.46*lv+.26*he+.16*hk)*ff+vQ[2].rgb*.55*max(et,0.); // a hot heart, cooler to the edge and to the ends
   col=mix(col,mix(gr,ba,on)*bo,in2);
   col+=(c*.9+vec3(.12))*sr(-abs(e),-.028-w1*.5,1./.020)*(.60+.36*he+.7*max(et,0.))*bo;'''
FRAMES='''vec2 a9=abs(p)*.5/(1.+.03*K);vec4 X=vec4(.385-max(a9.x,a9.y),0.,0.,0.);
#if RM==2
   if(sl)X=texture(uFi,vQ[0].xy+p*.025);
#endif
   if(sl)sp=0.;float w=X.z,et=X.y,bo=lf<.9?1.24:1.,w1=px*.5;float e=X.x-.045+.008*et*w,l=abs(e); // a thick neon frame around the dark
   col=c*(.020+.05*dif)*(1.-.5*w)+uRoom*.015*(1.-h);float br=(.90+.60*he+.65*max(et,0.))*bo;
   col+=c*exp(-l*(e<0.?14.:8.5))*(.50+.66*he)*bo*(1.-.70*w);
   if(!sl)col+=(vQ[2].rgb*.35+c*.22)*sr(-abs(e-.140),-.017-w1,1./.022)*(lf<.9?1.4:1.); // a first look into the tunnel
   if(sl&&e>0.){float de=e/(vB.w-1.045),r_=max(1.-de,0.),z=log2(r_+.02)*1.5+bI*.375+X.w,s9=1.-abs(fract(z)-.5)*2.,m9=mod(floor(z),4.),pw=px*.5*2.1/(r_*(vB.w-1.)+.05),u9=(de-KP*1.5)*3.,pu=max(1.-u9*u9,0.)*sr(1.5-KP*1.5,0.,2.)*am,vi=clamp((w*1.3+.45-de)*3.,0.,1.); // looking up through the rigs: neon frames, each inside and further away than the one before, sinking into the dark; the kick sends a light in through them. vi: as blocks join they come on from the edge inwards
    vec4 F9=m9<.5?vec4(c*1.02,.40):m9<1.5?vec4(vQ[2].rgb*1.15,.52):m9<2.5?vec4(vQ[1].rgb,.36):vec4(vQ[3].rgb,.31);float p1=1./(.12+pw*1.6),b0=(F9.w+pw-s9)*p1,bd=clamp(b0,0.,1.),fa=r_*sr(r_,.08,3.2),g9=(1.-s9)*(1.-s9); // its own colour, a broad deep one, a thin icy one, and one thin line towards violet
    col+=vi*sr(e,.050,1./.05)*(F9.rgb*(bd*(.80+.34*K+1.2*pu+.45*clamp(b0-F9.w*.5*p1,0.,1.))+g9*g9*(.24+.3*pu))*fa+vQ[2].rgb*(.10+.14*K)*r_);} // and a deep glow between them
   col+=(c*.20+vQ[2].rgb*.22)*max(et*min(e*8.,1.),0.); // the pulse as blocks join: the whole inside lights up once
   if(!sl&&e>0.){float x=KP*2.4,rn=(e-x*.12)/.045;col+=c*max(1.-rn*rn*.45,0.)*sr(1.-x,0.,1.6)*am*.3;}
   col+=((c*1.05+.34)*sr(-l,-.064-w1*.4,1./.030)+vec3(.55)*sr(-l,-.030,1./.028))*br;'''
SNAKE='''float d9,s9,L9,dk=1.,tp=0.,md=vQ[1].w,fr=vQ[2].w,bo=lf<.9?(sl?1.65:1.40):1.,w1=px*.5;bool pt=sl&&md>.5;float w_=pt?1.:0.;float e=-d*.5-.040,in2=sr(e,-w1,.5/w1); // the glass follows the block's own edge. The tube: d9 = how far from it, s9 = how far along it
   if(pt){vec2 f0_=(vQ[0].xy+p*.025)*160.;ivec2 b0=ivec2(f0_);vec4 q0=texelFetch(uFi,b0+ivec2(10,0),0);vec2 v0=p*.5-q0.xy;float m0=dot(v0,v0);ivec2 c0=b0,n0=ivec2(fract(f0_.x)<.5?-1:1,fract(f0_.y)<.5?-1:1);for(int i=1;i<4;i++){ivec2 b=c0+n0*ivec2(i&1,i>>1);vec4 q=texelFetch(uFi,b+ivec2(10,0),0);vec2 v=p*.5-q.xy;float m=dot(v,v);if(m<m0){m0=m;q0=q;b0=b;v0=v;}}
    vec2 X1=texelFetch(uFi,b0,0).xy;float al=dot(v0,q0.zw),nn=v0.y*q0.z-v0.x*q0.w;nn-=X1.y*al*al*.5;s9=X1.x+al;
    float A9=md<1.5?vB.x+1000.:vB.x,o9=max(A9-s9,s9-vB.y);d9=length(vec2(nn,max(o9,0.)));L9=vB.w-2.;
    if(md<1.5)dk=1.-.7*fr;else if(fr>0.){float ty_=mod(L9,1024.);vec2 z=p*.5-vec2(floor(L9/1024.),ty_)*.03125+16.;float m9=dot(z,z);tp=fr*exp(-m9*24.);vec2 g9=floor(p*2.)+vQ[0].xy*97.+floor(uT2*16.);float r9_=rnd(g9);if(r9_>.62){vec2 y9=fract(p*2.)-.5-.5*(vec2(rnd(g9+3.1),rnd(g9+7.7))-.5);tp+=fr*1.8*exp(-dot(y9,y9)*110.)*exp(-m9*5.);}L9=8.;}}
   else{vec2 q9=vec2(p.y,-p.x)*.5;float sg=q9.y>0.?-1.:1.;q9*=sg;float t9=length(q9-vec2(clamp(q9.x,-.13,.21),-.21)),m9=q9.x>.13?abs(length(q9-vec2(.13,.105))-.105):length(vec2(q9.x-max(q9.x,-.13),q9.y)),r9=q9.x<-.13?abs(length(q9-vec2(-.13,-.105))-.105):9.;
    d9=min(min(t9,m9),r9);L9=1.60;s9=t9<m9?.21-q9.x:.80+q9.x;if(r9<=d9)s9=.34+.165+atan(q9.y+.105,-(q9.x+.13))*.105;if(sg<0.)s9=L9-s9; // a wave of three strokes, the finished line in small
    if(sl){dk=1.-.7*fr;d9=max(d9,abs(s9-.80)-.80*(1.-fr)-.05);}}
   float wd=mix(.054,.092,w_)*(1.+.10*hk),LP=max(L9+1.,2.6),pf=fract(s9/LP-bI*mix(.5,.25,w_)),ru=exp(-(1.-pf)*LP*mix(4.5,2.4,w_))*lf*dk*(md>1.5?1.-fr:1.),fk=vQ[0].w*dk,oo=max(d9-wd,0.),gl=exp(-oo*oo*mix(150.,55.,w_))*(1.-.35*sr(oo,.0,8.)),tb=clamp(d9/wd,0.,1.);
   vec3 gr=c*(.135+.03*hk+.04*he)+vQ[1].rgb*(.42+.03*hk)*gl*fk+vQ[2].rgb*tp*.9; // deep ember, bright only along the tube
   vec3 tu=mix(vQ[2].rgb*(1.10+.30*he+.35*hk+.8*ru+2.*tp),vQ[1].rgb*(.95+.3*he+.5*ru),smoothstep(.45,1.,tb))*mix(.35,1.,fk);
   gr=mix(gr,gr*.6,sr(-d9,-wd-.030,1./.030)*.5);gr=mix(gr,tu,sr(wd-d9,-w1,.5/w1));
   col=c*(.05+.05*dif);col=mix(col,gr*bo,in2);
   col+=(c*.80+vec3(.06))*sr(-abs(e),-.022-w1*.5,1./.016)*(.40+.30*he)*bo;'''
SPIRAL='''float d9,s9,L9,dk=1.,tp=0.,md=vQ[1].w,fr=vQ[2].w,bo=lf<.9?(sl?1.65:1.40):1.,w1=px*.5;bool pt=sl&&md>.5;float w_=pt?1.:0.;float on=1.; // a tube in black glass. Single: one open turn, turning slowly. In a patch: one line
   if(pt){vec2 f0_=(vQ[0].xy+p*.025)*160.;ivec2 b0=ivec2(f0_);vec4 q0=texelFetch(uFi,b0+ivec2(10,0),0);vec2 v0=p*.5-q0.xy;float m0=dot(v0,v0);ivec2 c0=b0,n0=ivec2(fract(f0_.x)<.5?-1:1,fract(f0_.y)<.5?-1:1);for(int i=1;i<4;i++){ivec2 b=c0+n0*ivec2(i&1,i>>1);vec4 q=texelFetch(uFi,b+ivec2(10,0),0);vec2 v=p*.5-q.xy;float m=dot(v,v);if(m<m0){m0=m;q0=q;b0=b;v0=v;}}
    vec2 X1=texelFetch(uFi,b0,0).xy;float al=dot(v0,q0.zw),nn=v0.y*q0.z-v0.x*q0.w;nn-=X1.y*al*al*.5;s9=X1.x+al;
    float A9=md<1.5?vB.x+1000.:vB.x,o9=max(A9-s9,s9-vB.y);d9=length(vec2(nn,max(o9,0.)));L9=vB.w-2.;
    if(md<1.5)dk=1.-.7*fr;else if(fr>0.){float ty_=mod(L9,1024.);vec2 z=p*.5-vec2(floor(L9/1024.),ty_)*.03125+16.;float m9=dot(z,z);tp=fr*exp(-m9*24.);vec2 g9=floor(p*2.)+vQ[0].xy*97.+floor(uT2*16.);float r9_=rnd(g9);if(r9_>.62){vec2 y9=fract(p*2.)-.5-.5*(vec2(rnd(g9+3.1),rnd(g9+7.7))-.5);tp+=fr*1.8*exp(-dot(y9,y9)*110.)*exp(-m9*5.);}L9=8.;}s9=4.*(1.-sqrt(max(1.-s9/L9,0.)));}
   else{vec2 u=p*.5/(1.+.03*K);float r9=length(u),a=fract(atan(u.y,u.x)*.159155-bI*.125+vQ[0].z),t0=sl?1.1*fr:0.;d9=9.;s9=0.;if(sl)dk=1.-.7*fr;
    for(int j=0;j<2;j++){float t=float(j)+a;if(t<t0||t>1.13)continue;float l2=abs(r9-.335+(t<1.?t*t:t)*.225);if(l2<d9){d9=l2;s9=t;}}
    for(int j=0;j<2;j++){float t=j==0?t0:1.13,f=6.28319*(t+bI*.125-vQ[0].z),l2=length(u-vec2(cos(f),sin(f))*(.335-(t<1.?t*t:t)*.225));if(l2<d9){d9=l2;s9=t;}}} // both ends round
   col=c*(.001+.004*dif)+c*.004*(.5+.5*sin(bI*.785))*sr(d9,.05,3.)+uRoom*.002; // almost black, with a cool breath
   float th=mix(.052,.060,w_)*(1.+.10*hk)*mix(.45,1.,on),z9=(s9-KP*mix(2.6,4.6,w_))*1.6,ru=exp(-z9*z9)*am*sr(1.-KP,0.,3.)*dk*(md>1.5?1.-fr:1.),br=(.95+.45*he+.25*hk*w_+1.1*ru+2.*tp)*bo*on*vQ[0].w*dk,q_=max(d9-th,0.);
   col+=c*(exp(-q_*30.)*(.17+.20*he+.6*ru)*on*dk+tp*.8)*bo;
   col+=(c*1.0+.14)*sr(-d9,-th-.022-w1*.5,1./.030)*br+vec3(.62,.60,.58)*sr(-d9,-th*.62-w1*.3,1./(th*.6))*br;'''
BALL='''float rb=mix(.77,.84,g_);vec2 z2=v/rb;float d2=dot(z2,z2),sz=mix(.46,vB.z<1.2?.36:.27,g_),Q=length(q);col=c*(.10+.05*dif); // the mirror ball turns, and its spots of light go round it
   float rw=mix(.21,.40,g_),w=(Q-rb*Z)/rw;for(int o2=w>=0.&&w<(sl?99.:1.001)?0:1;o2<1;o2++){float a=atan(q.y,q.x),i=floor(w),n=9.+i*5.,f1=a/6.283*n+T*mix(1.1,.8,g_),j=mod(floor(f1),n),f2=(fract(f1)-.5)*6.283/n*Q;col+=c*.07*g_+(c*.8+H*.9)*smoothstep(mix(.085,.15,g_),mix(.03,.08,g_),length(vec2(f2*.75,(fract(w)-.5)*rw)))*(.35+.9*rnd(vec2(j,i))+.7*hk)*lf*(sl?g_*g_:step(w,1.));}
   if(d2<1.){float z=sqrt(1.-d2);vec3 N=vec3(z2,z);vec2 m=vec2(atan(z2.x,z)-T*.60,asin(z2.y))/sz+vec2(0.,.5*(1.-g_)),i=floor(m),f=abs(fract(m)-.5);float n=rnd(i),gr=1.-.7*smoothstep(.39,.47,max(f.x,f.y));
     float s=max(dot(N,vec3(-.45,-.55,.70)),0.);s=s*s*1.1+.06;col=mix(col,(mix(c,H,.12+.55*s)*(.27+2.1*s*(.50+.8*n))*(.95+.5*he)+(H*.5+.95)*smoothstep(.62,.90,n)*(s+.10)*(.9+.5*he+.9*hk))*gr,smoothstep(1.,.95,d2));}'''
CUBE='''if(sl){vec2 L=1.+vE*g_/Z,m=floor(L+.02),W=2.*L/m,u=mod(v+L,W)-W*.5;v=vec2(m.x>1.5?u.x:v.x,m.y>1.5?u.y:v.y);} // a long patch holds several side by side
   v/=1.+.05*hk; // the open cube that hangs beside the ball: it turns, and a light walks along its edges
   float ya=T*.70,cy=cos(ya),sy=sin(ya),cx=.9287,sx=.3709,wk=mix(-2.6,2.6,fract(bI*.5));col=c*(.03+.05*dif)+c*exp(-dot(v,v)*3.)*.10;
   for(int m=0;m<2;m++){float sz=m==0?.50:.26*smoothstep(.3,.8,g_);if(sz<.02)break;if(m==1){cy=cos(-ya*1.5);sy=sin(-ya*1.5);}for(int i=0;i<12;i++){float a=float(i&1)*2.-1.,b=float((i>>1)&1)*2.-1.;int ax=i/4;vec3 A=ax==0?vec3(-1.,a,b):ax==1?vec3(a,-1.,b):vec3(a,b,-1.),B=ax==0?vec3(1.,a,b):ax==1?vec3(a,1.,b):vec3(a,b,1.);
     A=vec3(cy*A.x+sy*A.z,A.y,cy*A.z-sy*A.x);A=vec3(A.x,cx*A.y-sx*A.z,sx*A.y+cx*A.z);B=vec3(cy*B.x+sy*B.z,B.y,cy*B.z-sy*B.x);B=vec3(B.x,cx*B.y-sx*B.z,sx*B.y+cx*B.z);vec2 P=A.xy*sz/(1.-.14*A.z),Q=B.xy*sz/(1.-.14*B.z)-P,w=v-P;float t=clamp(dot(w,Q)/dot(Q,Q),0.,1.),l=length(w-Q*t),z=clamp(mix(A.z,B.z,t)*.5+.5,0.,1.),wd=mix(.030,.062,z)*mix(1.,.72,g_);vec3 M=mix(A,B,t);float r3=(M.x+M.y*.8-wk)/.55,ru=exp(-r3*r3)*lf;
     col=max(col,((c*.85+.45+vec3(.9)*ru)*smoothstep(wd+.03,wd-.01,l)*1.35+c*exp(-l*13.)*(.40+.8*ru))*mix(.40,1.1,z)*lit);}}'''
# the same cube for the game: drawn once per frame into a small picture (every block shows the same turn), and in the block shader only one look into it
CUBEV='''#version 300 es
layout(location=0) in vec2 q;uniform float uT2,uBt,uCa;out vec2 v;flat out vec4 vA,vZ;flat out vec2 vL; // edge by edge: 0-11 the cube on a single block, 12-23 the one on a finished patch, 24-35 the small one inside that
void main(){int n=gl_InstanceID,i=n%12;float ya=uT2*.70*(n>23?-1.5:1.),cy=cos(ya),sy=sin(ya),cx=.9287,sx=.3709,sz=n>23?.26:.50,a=float(i&1)*2.-1.,b=float((i>>1)&1)*2.-1.;int ax=i/4;
 vec3 A=ax==0?vec3(-1.,a,b):ax==1?vec3(a,-1.,b):vec3(a,b,-1.),B=ax==0?vec3(1.,a,b):ax==1?vec3(a,1.,b):vec3(a,b,1.);
 A=vec3(cy*A.x+sy*A.z,A.y,cy*A.z-sy*A.x);A=vec3(A.x,cx*A.y-sx*A.z,sx*A.y+cx*A.z);B=vec3(cy*B.x+sy*B.z,B.y,cy*B.z-sy*B.x);B=vec3(B.x,cx*B.y-sx*B.z,sx*B.y+cx*B.z);
 vec2 P=A.xy*sz/(1.-.14*A.z),Q=B.xy*sz/(1.-.14*B.z)-P;float l=max(length(Q),1e-4);vec2 e=Q/l;float wk=mix(-2.6,2.6,fract(uBt*(1.-.5*uCa)*.5));
 vA=vec4(P,Q);vZ=vec4(A.z,B.z,A.x+A.y*.8-wk,B.x+B.y*.8-wk);vL=n<12?vec2(1.,1.1):vec2(.72,1.45);
 v=P+e*(q.x<0.?-.45:l+.45)+vec2(-e.y,e.x)*q.y*.45;vec2 s=v/vL.y*.5+.5;gl_Position=vec4((n<12?s*144.:vec2(144.,0.)+s*256.)/vec2(400.,256.)*2.-1.,0.,1.);}'''
CUBEF='''#version 300 es
precision highp float;in vec2 v;flat in vec4 vA,vZ;flat in vec2 vL;out vec4 o; // line, the light on it, glow, the light in that (glow kept as a root, or eight bits would show steps). Where edges cross, the brightest counts (blendEquation MAX)
void main(){vec2 w=v-vA.xy,Q=vA.zw;float t=clamp(dot(w,Q)/max(dot(Q,Q),1e-8),0.,1.),l=length(w-Q*t),z=clamp(mix(vZ.x,vZ.y,t)*.5+.5,0.,1.),wd=mix(.030,.062,z)*vL.x,r=mix(vZ.z,vZ.w,t)/.55,ru=exp(-r*r),m=mix(.40,1.1,z)/1.1,k=smoothstep(wd+.03,wd-.01,l)*m,g=exp(-l*13.)*m;
 o=max(abs(v.x),abs(v.y))>vL.y?vec4(0.):vec4(k,k*ru,sqrt(g),sqrt(g*ru));}'''
CUBET=CUBE[:CUBE.index('v/=1.+.05*hk;')]+'''v/=1.+.05*hk; // the open cube that hangs beside the ball: it turns, and a light walks along its edges
   vec2 t0=(v*(.5/1.1)+.5)*vec2(144./400.,144./256.),t1=(clamp(v,-1.44,1.44)*(.5/1.45)+.5)*vec2(256./400.,1.)+vec2(144./400.,0.);
   vec4 X=textureLod(uCube,g_>.999?t1:t0,0.);if(g_>0.&&g_<=.999)X=mix(X,textureLod(uCube,t1,0.),g_);X.zw*=X.zw;X*=1.1*lit;
   col=max(c*(.03+.05*dif)+c*exp(-dot(v,v)*3.)*.10,((c*.85+.45)*X.x+.9*lf*X.y)*1.35+c*(.40*X.z+.80*lf*X.w));'''
LIQUID='''vec4 X=vec4(.365-hx(p*.5/(1.+.03*K)),0.,0.,0.);
#if RM==5
   if(sl)X=texture(uFi,vQ[0].xy+p*.025); // 4 points a unit, 160 points in all
#endif
   if(sl)sp=0.;float w=X.z,et=clamp(X.y,-.6,.7),bo=lf<.9?1.65:1.,w1=px*.5,cg=0.,nb=1.;if(sl){cg=clamp(w*.5-.5,0.,1.);w=sr(w,0.,4.);nb=1.-.60*fo(-sx*sx*2.2);if(sx>-1.)cg*=sr(sx,.0,.9);} // cg = the clearing light has been here; nb: right beside it the form holds back, or the two together burn to white
float e=X.x-.02+.010*et*w; // a pool of glowing honey; e = how deep inside its rim
   vec3 fw=vec3(.5);
#if RM==5
   fw=texture(uFl,(p*mix(.75,.5,X.w)+vB.xy+vQ[0].zw*step(X.w,.5))*.25).xyz;fw=mix(vec3(.66,.5,.4),fw,abs(1.-2.*X.w)); // the currents: drawn once a frame for all of them. x = thick or thin, y = its slope towards the light, z = where light gathers
#endif
   float rp=0.;if(cg>0.){float r_=(e+.06-sx*.36)*12.;rp=cg*fo(-r_*r_)*sr(sx,.1,3.)*sr(sx,2.8,-.7);}
   if(sl)in_*=mix(1.,sr(X.x,-.13,1./.12),w);
   vec2 gW=vec2(dFdx(X.x),-dFdy(X.x));float wl=dot(gW,vec2(-.35,-.94))/max(length(gW),w1*.7),in2=sr(e,-w1,.5/w1); // wl: 1 = the upper wall, which looks away from the light below
   // finished: three soft terraces that follow the outline, each deeper in colour, down to a bright heart that the kick pushes outwards; the currents bend their edges. Single: one bevel around a round heart
   float a=clamp((e+w*(.085*(fw.x-.5)+.035*et))*8.33-.5,0.,2.999),f=floor(a),u=sr(a-f,.18,1./.64),s=f+u,eg=4.*u*(1.-u),co=clamp((e+.09*hk+.06*(fw.z-.4)-.34)/max(vB.w-1.40,.2),0.,1.),
    lv=mix(.40+.62*fo(-dot(p,p)*7.)*(1.+.35*K)-.20*sr(-abs(e-.085),-.075,1./.045),.98-.33*s+co*(1.25+.30*hk)+.12*(fw.x-.5),w)+.10*(fw.y-.5)+.22*et;
   vec3 li=mix(c*vec3(.42,.21,.17),c*vec3(.88,.80,.8),sr(lv,.0,1.25));li=mix(li,vQ[1].rgb*1.12,sr(lv,.45,1./.9));
   float ew=fo(-max(e,0.)*11.);li*=(.80+.26*he+.16*hk)*bo*(1.-wl*mix(.16,.26*eg,w)-.38*max(wl,0.)*ew);li+=vQ[1].rgb*.34*max(-wl,0.)*ew*bo; // every step down is in shade above and catches the light below
   li*=1.-mix(.60,.45,w)*sr(-abs(e-.040),-.034-w1,1./.026); // the honey stops short of the rim
   li=li*nb*(1.+.50*cg)+vQ[1].rgb*.55*rp;
   col=c*(.085+.10*dif)+c*fo(min(e,0.)*11.)*(.15+.22*he)*bo; // the ground around it: the same colour, quiet
   col=mix(col,li,in2);col+=(c*.85+vQ[1].rgb*.42*(1.-.45*wl))*sr(-abs(e),-.030-w1*.5,1./.020)*(mix(.62,.80,w)+.42*he+.4*max(et,0.))*bo;'''
CELL='''vec4 X=vec4(.355-hx(p*.5/(1.+.03*K)),0.,0.,0.);
#if RM==5
   if(sl)X=texture(uFi,vQ[0].xy+p*.025); // 4 points a unit, 160 points in all
#endif
   if(sl)sp=0.;float w=X.z,et=clamp(X.y,-.6,.7),bo=lf<.9?1.65:1.,w1=px*.5,cg=0.,nb=1.;if(sl){cg=clamp(w*.5-.5,0.,1.);w=sr(w,0.,4.);nb=1.-.60*fo(-sx*sx*2.2);if(sx>-1.)cg*=sr(sx,.0,.9);} // cg = the clearing light has been here; nb: right beside it the form holds back, or the two together burn to white
float e=X.x-.045+.02*et*w,l=abs(e); // a ring of light around the dark; e = how deep inside the ring
   float rp=0.;if(cg>0.){float r_=(e+.06-sx*.36)*12.;rp=cg*fo(-r_*r_)*sr(sx,.1,3.)*sr(sx,2.8,-.7);}
   if(sl)in_*=mix(1.,sr(X.x,-.13,1./.12),w);
   col=c*(.020+.05*dif)+uRoom*.015*(1.-h)+c*.055*w;
   float br=(.92+.62*he+.6*max(et,0.))*bo;
   col+=c*fo(-l*(e<0.?14.:8.5))*(.62+.75*he)*bo*(1.-.55*w); // its light, further down the walls than out over the glass
   if(w>0.&&e>0.){float r_=max(1.-e/max(vB.w-1.045,.3),0.),z=log2(max(r_,.02))*1.02+bI*.125,s9=abs(fract(z)-.5)*2.,m9=mod(floor(z+.5),3.),pw=px*.5*1.47/max(r_*(vB.w-1.),.05),pu=(1.-r_-KP*1.5)*4.; // at most three wide bands that sink into the dark, each narrower than the one before, one new colour in two bars; the kick sends a light in through them
    pu=fo(-pu*pu)*sr(1.5-KP*1.5,0.,2.)*am;
    vec3 cb=m9<.5?c*1.05+.05:m9<1.5?vQ[2].rgb:vQ[3].rgb;float bd=sr(s9,.46-pw*2.,1./(.08+pw*4.));
    col+=w*nb*(cb*bd*(.80+.45*K+1.1*pu+.5*max(et,0.)+.55*cg+1.3*rp)+c*(.10+.25*pu+.12*cg+.3*rp))*pow(r_,1.25)*sr(r_,.11,4.5)*sr(e,.045,1./.05);}
   float x=KP*2.4,rn=(e-x*.12)/.045;col+=c*fo(-rn*rn)*sr(1.-x,0.,1.6)*am*.3*(1.-w)*step(0.,e);
   col+=((c*1.05+.52)*sr(-l,-.064-w1*.4,1./.030)+vec3(.42)*sr(-l,-.030,1./.028))*br;'''
# worked out once per block, in the vertex shader. vX = grown, brightness, light, size of the patch; vY = kick size, how lively, kick now, calm in the stack; vQ = what one picture needs (see there)
VHEAD='uniform float uK,uAmp,uT2,uCa,uBt;float hit(float x,float d){return smoothstep(0.,.10,x)*exp(-max(x-.1,0.)*d)*smoothstep(1.,.86,x);}vec3 hue(vec3 c,float a){vec3 k=vec3(.57735);return c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a));}'
VERT='''int m=int(aM.x+.5);vec4 J=vec4(m&1,(m>>1)&1,(m>>2)&1,(m>>3)&1);bool P5=(aM.z>4.5||aM.z>1.5&&aM.z<2.5)&&aS.w>.5&&aC.w<1.5;if(P5)J=vec4(mod(aE.x,256.),floor(aE.x/256.),mod(aE.y,256.),floor(aE.y/256.))/255.;if(RM==5)J=min(J*3.,1.);vec2 lo=-.9-.7*J.xz,hi=.9+.7*J.yw;vG=vec4((lo+hi)*.5,(hi-lo)*.5);
 vec3 c_=aC.rgb;c_=max(vec3(0),mix(vec3(dot(c_,vec3(.3,.55,.15))),c_,1.45));vC.rgb=c_;vH=sqrt(c_+.02);
 bool sl=aS.w>.5;float g_=sl?smoothstep(0.,.5,aB.w):0.,he=sl?.42+.45*uK:aS.x,lf=aS.z>.985&&aS.z<.995?.55:1.,am=min(1.,uAmp*2.)*(1.-.6*uCa)*lf,KP=fract(uBt),bI=uBt*(1.-.5*uCa),Z=mix(.5,aB.z,g_),T=uT2,ag=aB.w;vX=vec4(g_,he,.6+.6*he,Z);vY=vec4(uK*(.3+he),am,hit(KP,3.4)*am,lf);
 int Rm=int(aM.z+.5);bool lamp=aC.w>.5;vQ[0]=vQ[1]=vQ[2]=vQ[3]=vec4(0.);
 if(Rm==1){float s=max(aB.z-1.,0.),a=mod(s,256.);vQ[0]=vec4((mod(a,16.)*10.+5.)/160.,(floor(a/16.)*10.+5.)/160.,0.,0.); // where its field stands
  if(!lamp){float hh=floor((aB.w+8.)/16.),H9=max(hh/64.,.1);vQ[1]=sl?vec4(aB.y,H9,aB.x,aB.w-16.*hh):vec4(.45,.45,0.,0.);if(sl&&aB.y>.5){float t=smoothstep(1.15,1.6,aB.y/H9);vQ[0].zw=vec2(aB.y*t,H9*(1.-t))/3.;} // half the size of the whole window, the block's place in it. Bars: one upright and two across; in a wide window the upright parts in two and the others close up, so they slide and never jump
   vE4.zw=vec2(.36*sin(T*.45),-.20+.26*cos(T*.31)); // the sun behind the glass
   vQ[2]=vec4(c_+vec3(.0,.22,.015)*c_.r,(sl?floor(s/256.)/16.:aB.y)*1.6);vQ[3]=vec4(mix(vQ[2].rgb,vec3(1.42,1.10,.58),lf<.9?.26:1.),0.);} // gold, and the white of the sun
  else{float rr=sl?floor((aB.x+16.)/32.):0.,R=max(rr/32.,.4),l=bI*1.5708;vQ[0].z=aB.x-32.*rr;vQ[0].w=1./R;vE4.zw=vec2(cos(l),sin(l)); // where its heart is, how much room there; the light that runs round
   for(int i=0;i<3;i++){float f=float(i),an=-.24+.07*sin(bI*.7854-f*.6);vQ[1+i]=vec4(cos(an),sin(an),.030*sin(bI*.7854-f*.6-.5),-.060+(.075-.006*f)*f);}vB.x=hit(fract(KP+.86),3.4)*am;vB.z=hit(fract(KP+.72),3.4)*am;}} // three rings hang one under another, seen from below, all leaning the same way, each swaying a little after the one above; the kick goes down through them
 if(Rm==2){if(lamp){vec3 k9=max(hue(c_,.30),0.);vQ[1]=vec4(max(hue(c_,-.22),0.)*.80+.20,0.);vQ[2]=vec4(k9*k9*.62+k9*.10,0.);vQ[3]=vec4(max(hue(c_,.40),0.)*.33,0.);}else vQ[2]=vec4(c_*1.05+vec3(.36,.30,.34),0.); // open: ice, a deep tone and a hint of violet, all turned from its own colour; solid: the heart of a bar
  float s=max(aB.z-1.,0.),a=mod(s,256.),hh=floor((aB.w+8.)/16.);vQ[0]=vec4((mod(a,16.)*10.+5.)/160.,(floor(a/16.)*10.+5.)/160.,sl?floor(s/256.)/16.:aB.y,0.);if(!lamp){vQ[0].w=sl?(aB.w-16.*hh)*8./max(hh,1.):0.;vQ[1].z=sl?aB.y:.385;vQ[1].w=sl?max(hh,1.)/8.:1.;}} // where its field stands; which row, how high in the patch; half the width of its bar, half the height of the patch
 if(Rm==3){bool sm=aB.x<-5000.;float sd=sl?(sm?-aB.x-6000.:0.):aB.x,s=max(floor(aB.z)-1.,0.),bt=floor(uBt),r1=fract(sin(bt*12.99+sd*78.2)*4375.85),u=(fract(uBt)-.15-.5*fract(r1*7.))*7.;vQ[0]=vec4((mod(s,16.)*10.+5.)/160.,(floor(s/16.)*10.+5.)/160.,sd,sl||r1<.90||uCa>.5?1.:1.-.55*smoothstep(0.,.4,1.-abs(u))); // where its line is noted; its own moment; now and then a tube flickers, one beat in ten, never with Calm lights
  vQ[1]=vec4(max(hue(c_,.22),0.)*1.25+vec3(.10,.03,.0),sl?(sm?0.:aB.x<-500.?1.:2.):0.);vQ[2]=vec4(max(hue(c_,.30),0.)*.55+vec3(1.25,1.12,1.0),sl?fract(aB.z)*1.1111:0.);} // solid: the glow and the white-hot core; .w: which line (0 its own, 1 an old one going out, 2 the patch's), and how far out, or how bright the tip
 if(Rm==5){vQ[1]=vec4(c_*vec3(1.34,1.22,1.)+vec3(.02,.02,.010),0.);vQ[2]=vec4(max(hue(c_,.62),0.)*.95+vec3(.10,.0,.05),0.);vQ[3]=vec4(max(hue(c_,-.30),0.)*.85+vec3(.0,.04,.05),0.); // gold: its light; violet: the pink and the blue of the room's screen
  if(P5){float s=aB.z-1.,a=mod(s,256.);s=floor(s/256.);vQ[0]=vec4((mod(a,16.)*10.+5.)/160.,(floor(a/16.)*10.+5.)/160.,mod(s,64.)/16.-2.,floor(s/64.)/16.-2.);}} // where the block's field stands, and how far its flow still is from the common one
'''
VR='vec2 vr=v;if(sl){vec2 L=1.+vE*g_/Z,m=floor(L+.02),W=2.*L/m,u=mod(v+L,W)-W*.5;vr=vec2(m.x>1.5?u.x:v.x,m.y>1.5?u.y:v.y);} // a long patch holds several side by side\n   '
def I(r,cond,body):
    if re.search(r'\bvr\b',body):body=VR+body # only a picture that speaks of vr pays for it
    return '\n#if RM<0||RM==%d\n'%r+W(cond,body)+'#endif\n' # RM: the room this program is for (-1 = all of them in one, for the bench)
def unroll(s,k): # the last loop over i written out: the first k rounds for every block, the rest only in a finished patch
    if "for(int i=0;i<" not in s:return s
    a=s.rindex("for(int i=0;i<");b=s.index("){",a)+2;n=int(s[a+14]);d=1;e=b
    while d:d+={"{":1,"}":-1}.get(s[e],0);e+=1
    B=re.sub(r"if\([^;{]*\)break;","",s[b:e-1]);R=["{const int i=%d;%s}\n   "%(i,B) for i in range(n)]
    return s[:a]+"".join(R[:k])+("for(int o2=sl?0:1;o2<1;o2++){"+"".join(R[k:])+"}" if k<n else "")+s[e:]
def obj():
    cube='\n#if RM<0\n'+W('Rm==4&&ty>.5',CUBE)+'#elif RM==4\n'+W('Rm==4&&ty>.5',CUBET)+'#endif\n'
    return '''
 bool sl=st>.5,tr=sl&&vB.w<.5;int Rm=F;float T=uT2,ag=vB.w,g_=vX.x,he=vX.y,lit=vX.z,Z=vX.w,K=vY.x,px1=px*.5/Z,lw=mix(1.,.62,g_);vec3 H=vH,acc=vec3(0.); // lines (lw) grow less than the object does
 float lf=vY.w,am=vY.y,KP=fract(uBt),hk=vY.z,bI=uBt*(1.-.5*uCa); // blocks lying in the stack are calmer; hk = the kick, bI = beats for everything that goes on by itself (half as fast with Calm lights)
 float bE=-99.;for(int cp=0;cp<4;cp++){gE=-99.; // for the half second in which four become one, all four are drawn whole, so no cut shows where they meet
 vec2 s0=tr?abs(vB.xy)*vec2((cp&1)>0?1.:-1.,cp>1?1.:-1.):vB.xy;vec2 q=p*.5+(sl?vB.xy-s0*(1.-g_):vec2(0.)),v=q/Z;if(ty<.5)v/=1.+(sl?.045:.09)*K;

'''+I(1,'Rm==1&&ty<.5',WINDOW)+I(1,'Rm==1&&ty>.5',unroll(RING,1))+I(2,'Rm==2&&ty<.5',unroll(BARS,2))+I(2,'Rm==2&&ty>.5',unroll(FRAMES,5))+I(3,'Rm==3&&ty<.5',SNAKE)+I(3,'Rm==3&&ty>.5',SPIRAL)+I(4,'Rm==4&&ty<.5',BALL)+cube+I(5,'Rm==5&&ty<.5',LIQUID)+I(5,'Rm==5&&ty>.5',CELL)+''' if(gE>-90.){float sE=gE-(cp>0?smoothstep(.25,.75,g_)*.9:0.);acc=cp==0?col:mix(acc,col,smoothstep(-.10,.10,sE-bE)*smoothstep(.80,.45,g_));bE=max(bE,sE);}else acc=max(acc,cp>0?col*smoothstep(.85,.40,g_):col);if(!tr)break;}
 col=acc;
 if(sl){float rim=exp(-abs(d+.05)*(15.-7.*uK));col+=(c*.3+.8)*rim*(.45+.6*uK)*(.4+.6*g_);if(st>1.5)col=col*.55+c*.85+.08+vec3(.6)*rim;}
'''
