"""the pictures on the blocks, alive. HEAD goes before main(), obj() into it. The open cube is the lamp in Stereo"""
import re
_R=open(__file__.replace('life.py','rooms3.py')).read();ns={};exec(_R,ns)
HEAD=ns['HEAD'].replace('uniform float uCa;','uniform float uCa,uBt;')+'''
#if RM==5
uniform highp sampler2D uFi;uniform sampler2D uFl;
#endif
float hit(float x,float d){return smoothstep(0.,.10,x)*exp(-max(x-.1,0.)*d)*smoothstep(1.,.86,x);} // up fast, down softly, and at rest when the next kick comes
'''
# only the picture that is wanted is worked out: a loop that runs once or not at all is skipped even where an if is not
def W(cond,body):return ' for(int o_=('+cond+')?0:1;o_<1;o_++){'+body+'}\n'
WINDOW='''vec4 J=vec4(0.,0.,mod(floor(vM.x/4.),2.),mod(floor(vM.x/8.),2.))*(sl?g_:0.);vec2 u=sl?p:p/(1.+.07*K); // the tall windows at the end of the hall: pale daylight in a fine grid, glowing out over the orange wall; a light goes past behind the glass
   float hw=mix(.43,.62,g_),wd=sl?vB.z+vE.x:.5,lo=sl?q.y/(vB.z+vE.y):q.y*2.,d0=max(abs(u.x)-hw,max(-u.y-mix(.81,1.2,J.z),u.y-mix(.81,1.2,J.w)));
   vec2 pe=vec2(hw*.6667,mix(.324,.4,g_)),b2=abs(fract(u/pe)-.5)*pe;float bar=min(b2.x,b2.y),s=(q.x+q.y*.4)/wd-mix(-1.6,1.6,fract(bI*.25)),L=exp(-s*s*5.);
   if(sl){float s3=(q.x-q.y*.3)/wd-mix(1.9,-1.9,min(ag/.9,1.));L+=.8*exp(-s3*s3*9.);} // four become one: a light runs back along the whole wall
   col=mix(c*c,c,.45)*(.17+.10*dif+.10*hk)+(c*.95+H*.22)*exp(-max(d0,0.)*6.5)*(.80+.35*L+.25*hk)*lit; // the wall, and the daylight that spills onto it
   vec3 pa=(mix(H*.36+.46,H*.80+.16,smoothstep(-.3,1.1,lo))+c*.06)*(.86+.30*he+.35*hk)+vec3(1.25,1.2,1.1)*L;
   pa*=1.-(.62-.30*min(L,1.))*smoothstep(.036,.008,bar);
   col=mix(col,pa,smoothstep(.045,-.035,d0));'''
RING='''if(sl){vec2 L=1.+vE*g_/Z,m=floor(L+.02),W=2.*L/m,u=mod(v+L,W)-W*.5;v=vec2(m.x>1.5?u.x:v.x,m.y>1.5?u.y:v.y);} // a long patch holds several side by side
   // as in the hall: the pale round disc up at the ceiling, and below it a thin ring that hangs at a slant and slowly turns. A light runs round it; on the kick the disc lights up and its light falls through the ring
   vec2 b=(v-vec2(0.,-.80))/vec2(.90,.27);float D2=length(b),t=(v.y+.55)/1.35,f=(t-KP*2.6)/.24;
   col=c*(.025+.045*dif)+c*exp(-max(D2-1.,0.)*2.2)*(.20+.45*hk)*lit+c*exp(-f*f)*sr(t,0.,8.33)*sr(-abs(v.x),-.62,2.7)*am*.42;
   col=mix(col,(c*.60+.38+.14*b.y)*(.80+1.1*hk)*lit,sr(-D2,-1.-px1*2.5,1./(px1*5.)));
   for(int i=0;i<2;i++){vec4 Q4=vQ[i],Q5=vQ[2+i];float on=Q4.w;if(on<=0.)break;float uy=v.y-Q4.z;vec2 s=vec2(Q4.x*v.x+Q4.y*uy,Q4.x*uy-Q4.y*v.x);float ty2=s.y;s.y*=Q5.x;float m1=length(s),ox=abs(m1*(m1-1.)/(Q5.y*length(vec2(s.x,s.y*Q5.x))+.001)),fr=sr(ty2,-.1*Q5.y,5./Q5.y),ph=fract(tn(s.y,s.x)-bI*.5-float(i)*.33),ru=exp(-(1.-ph)*3.6)*sr(1.-ph,0.,10.);
    float wd=(.055+.030*fr)*mix(1.,.58,g_)*(1.+.35*ru);col+=((c+.20)*ln(ox,wd,.03)*(.74+.26*fr)+1.6*ru*ln(ox,wd*.9,.04)*lf+c*exp(-ox*(12.-4.*ru))*(.38+.7*ru*lf))*lit*on;}'''
BARS='''vec2 w=v.yx;float s=mix(.335,.335*.5/Z*1.35,g_),n=w.x/s,i0=floor(n+.5),jm=mix(.32,.26,g_),far=.80+vE.y*g_/Z,is=1./s,mx=1.+vE.x*g_/Z*.95;col=c*(.085+.05*dif)+c*(.20+.14*hk)*exp(-dot(v,v)*2.2)*lit; // bars that jump like an equaliser, each with a mark that stays up and sinks slowly
   for(int i=0;i<2;i++){float j=i==0?i0:i0+(n>i0?1.:-1.),x=w.x-j*s,od=mod(abs(j),2.),bb=uBt-abs(j)*.13*g_-od*.5*(1.-g_),fb=floor(bb),ph=bb-fb,am2=am*(1.-od*.25*(1.-g_))*(.72+.28*sin(j*2.4+fb*2.1))*jm,ht=hit(ph,3.0),
     on=abs(j*s)<=far?1.:0.,h2=(mix(.28,.40,g_)+.14/(1.+j*j*s*s*2.2)+.03*sin(bI*1.5708+j)+am2*ht)*mx,y=abs(w.y),d0=length(vec2(x,max(y-h2+.34*s,0.)))-.34*s,al2=y/h2,co=clamp(-d0*is*2.94118,0.,1.);
    if(sl&&ag<1.2){float r2=(y/mx-ag*1.3)*4.;col+=c*exp(-r2*r2-max(d0,0.)*is*4.)*.5*on;}
    col+=c*exp(-max(d0,0.)*is*3.6)*(.32+.22*(1.-al2))*lit*on;
    if(i==0){col=mix(col,mix(c*(.62+.35*he),H*(1.65+1.0*he)+.34,co*(1.6-.6*co)*mix(1.,.35,sr(al2,.15,1./.9))),smoothstep(px1,-px1*2.,d0)*on);
     float pk=h2+.075+am2*.55*(1.-sr(ph,.45,1./.55))*(1.-ht),m2=max(abs(y-pk)-.030,abs(x)-.25*s);col+=(c*.8+H*.5)*sr(.03-m2,0.,25.)*on*lit*(.6+.6*hk);}}'''
FRAMES='''vec2 e=vE*g_/Z;col=c*(.025+.04*dif);float dO=0.,z1=vQ[3].w,iz=1./z1,ip=1./(3.*px1);vec2 van=vec2(0.,.06); // frames born at the rim that sink into the dark, pushed on by every kick; every other beat a light races in through them
   for(int i=0;i<7;i++){float z=1.,zi=1.;if(i>0){z=z1;zi=iz;z1*=.62;iz*=1.612903;}vec2 w=abs(v-van*(1.-z))-e*mix(1.,z,.5)-.61*z;float d0=length(max(w,0.))+min(max(w.x,w.y),0.)-.16*z;if(i==0)dO=d0;float b=vQ[i/4][i%4],rc=vQ[(i+7)/4][(i+7)%4],up=clamp(v.y*zi*.649351+.5,0.,1.),lx=abs(d0+.02);
    col=mix(col,c*((.012+.12*up*up)*b),sr(px1-d0,0.,ip));
    col+=(mix(c*1.25,c*.7+.62,i==0?1.:.30+.65*b)*(ln(lx,.032*z*lw+.004+.02*rc*z,.030)*(.50+.55*up)*b*1.45)+.9*rc*ln(lx,.030*z+.006,.03)+c*(exp(-lx*(23.-14.*z))*b*(.40+.55*rc)))*lit;}
   if(dO>.22)col+=(c*.8+.25)*ln(abs(fract(dO/.34)-.5)*.34,.022,.03)*exp(-dO*.35)*.75*lit*g_;'''
SNAKE='''vec2 w=v+.02*vec2(sin(v.y*5.+1.),sin(v.x*5.+2.));if(vE.y>vE.x)w=w.yx;w=vec2(vQ[0].x*w.x+vQ[0].y*w.y,vQ[0].x*w.y-vQ[0].y*w.x);w.x+=mix(.075,.05,g_)*sin(w.y*mix(2.8,4.,g_)-bI*1.5708); // a neon that winds along, a light running through its tube
   float s2=mix(.52,.52*.5/Z*1.35,g_),A=mix(.80,.88,g_),le=1.02*s2+(sl?min(3.5,max(0.,ag-.2)*2.8):0.),d0=9.,m=floor(le/s2),h=A-s2*.80,k=clamp(floor(w.x/s2+.5),-m,m),y=abs(w.y)-h,o2=w.y>0.?-.5:.5;
   {float ct=clamp(floor((w.x/s2-o2)*.5+.5)*2.+o2,o2-2.*floor((m+o2)*.5),o2+2.*floor((m-o2)*.5)),x0=w.x-k*s2;d0=y<0.?abs(x0):min(abs(k)>=m?length(vec2(x0,y)):9.,abs(length(vec2(w.x-ct*s2,y))-s2*.5));} // only the nearest bend counts
   float sg=mod(abs(k),2.)>.5?1.:-1.,al2=k+.5*sg*clamp(w.y/A,-1.,1.),P=mix(4.,6.,g_),pf=fract((al2+1.5)/P-bI*.5),ru=exp(-(1.-pf)*P*.95)*lf,wd=s2*.300*(1.+.16*hk),tb=clamp(d0/wd,0.,1.);
   ru=max(ru,smoothstep(.06,.0,pf)*.6*lf);col=c*(.40+.12*dif+.10*hk)+c*exp(-max(d0-wd,0.)*9.)*(.45+.5*ru)*lit;
   col=mix(col,mix(H*(1.15+1.0*he)+.10+.5*hk+vec3(2.)*ru,mix(c,H,.45)*(1.0+.7*he+.7*ru),smoothstep(.10,1.,tb)),smoothstep(wd+px1,wd-px1*1.5,d0));'''
SPIRAL='''vec2 w=v+.03*vec2(sin(v.y*5.+1.),sin(v.x*5.+2.));w=vec2(vQ[0].x*w.x+vQ[0].y*w.y,vQ[0].x*w.y-vQ[0].y*w.x);float a0=atan(w.y,w.x);w*=1.+.035*sin(a0*3.+.6);float a=fract(a0/6.2832+.62),pi_=mix(.27,.47*.75/Z,g_),r0=mix(.37,.36*.75/Z,g_),R=length(w),n=vQ[0].z,k=floor((R-r0)/pi_-a+.5),tu; // a line that winds itself up, again and again
   k=clamp(k,a>n?-9.:0.,floor(n-a));tu=k+a;float l=k<0.?9.:abs(R-r0-tu*pi_);l=min(l,min(length(w-r0*vec2(cos(-3.8956),sin(-3.8956))),length(w-vQ[1].xy)));if(k<0.)tu=0.;
   float P=mix(2.6,4.5,g_),fr=fract(tu/P+bI*.5),ru=(exp(-fr*P*1.5)*smoothstep(0.,.03,fr)+smoothstep(.97,1.,fr))*lf;col=c*(.014+.035*dif)+((c*1.0+.16)*ln(l,.052*mix(1.,.85*.75/Z,g_)*(1.+.3*ru),.035)*(.90+.3*hk)+vec3(1.5)*ru*ln(l,.045*mix(1.,.85*.75/Z,g_),.04)+c*exp(-l*mix(11.,13.*Z,g_))*(.45+.7*ru))*lit;'''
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
   if(sl)sp=0.;float w=X.z,et=X.y,bo=lf<.9?1.65:1.,w1=px*.5;float e=X.x-.02+.010*et*w; // a vessel of glowing honey; e = how deep inside its rim
   vec3 fw=vec3(.5);
#if RM==5
   fw=texture(uFl,(p*mix(.75,.5,X.w)+vB.xy+vQ[0].zw*step(X.w,.5))*.25).xyz;fw=mix(vec3(.66,.5,.4),fw,abs(1.-2.*X.w)); // the currents: drawn once a frame for all of them. x = thick or thin, y = its slope towards the light, z = where light gathers
#endif
   vec2 gW=vec2(dFdx(X.x),-dFdy(X.x));gW/=length(gW)+1e-5;float wl=dot(gW,vec2(-.35,-.94)),in2=sr(e,-w1,.5/w1),dp=1.-exp(-max(e,0.)*mix(7.,4.5,w)); // wl: 1 = the upper wall, which looks away from the light below
   float ht_=sr(e,0.,1./mix(.36,max(vB.w-1.06,.3),w)),lv=-.06+.42*fw.x+.50*ht_+.34*fw.z*(.4+.6*ht_)+.26*min(et,.8)+.06*K; // the heart glows, the honey gets deeper towards the rim
   vec3 li=mix(c*vec3(.42,.33,.3),c*vec3(.86,.80,.8),sr(lv,.0,2.));li=mix(li,vQ[1].rgb*1.12,sr(lv,.38,1.7));li*=1.+.22*(fw.y-.5);li+=vQ[1].rgb*.9*max(et-.35,0.);
   li*=(.80+.26*he+.16*hk)*bo*(1.-.45*max(wl,0.)*exp(-max(e,0.)*mix(9.,4.,w)));li+=vQ[1].rgb*.40*max(-wl,0.)*exp(-max(e,0.)*mix(11.,5.,w))*bo; // shade under the upper rim, light on the lower wall
   li*=1.-.60*sr(-abs(e-.040),-.034-w1,1./.026); // the honey stops short of the rim
   col=c*(.085+.10*dif)+c*exp(min(e,0.)*11.)*(.15+.22*he)*bo; // the ground around it: the same colour, quiet
   col=mix(col,li,in2);col+=(c*.85+vQ[1].rgb*.42*(1.-.45*wl))*sr(-abs(e),-.030-w1*.5,1./.020)*(.62+.42*he+.5*max(et,0.))*bo;'''
CELL='''vec4 X=vec4(.355-hx(p*.5/(1.+.03*K)),0.,0.,0.);
#if RM==5
   if(sl)X=texture(uFi,vQ[0].xy+p*.025); // 4 points a unit, 160 points in all
#endif
   if(sl)sp=0.;float w=X.z,et=X.y,bo=lf<.9?1.65:1.,w1=px*.5;float e=X.x-.045+.02*et*w,l=abs(e); // a ring of light around the dark; e = how deep inside the ring
   col=c*(.020+.05*dif)+uRoom*.015*(1.-h)+c*.055*w;
   float br=(.92+.62*he+.75*max(et,0.))*bo;
   col+=c*exp(-l*(e<0.?14.:8.5))*(.62+.75*he)*bo*(1.-.55*w); // its light, further down the walls than out over the glass
   if(w>0.&&e>0.){float r_=max(1.-e/(vB.w-1.045),0.),z=log2(max(r_,.02))*1.35+bI*.5,s9=abs(fract(z)-.5)*2.,m9=mod(floor(z+.5),3.),pw=px*.5*1.95/max(r_*(vB.w-1.),.05),pu=exp(-pow((1.-r_-KP*1.5)*4.,2.))*sr(1.5-KP*1.5,0.,2.)*am; // wide bands that sink into the dark, each narrower than the one before; the kick sends a light in through them
    vec3 cb=m9<.5?c*1.05+.05:m9<1.5?vQ[2].rgb:vQ[3].rgb;float bd=sr(s9,.50-pw*2.,1./(.06+pw*4.));
    col+=w*(cb*bd*(.80+.45*K+1.5*pu+.8*max(et,0.))+c*(.10+.25*pu))*pow(r_,1.25)*sr(r_,.10,3.2)*sr(e,.045,1./.05);}
   float x=KP*2.4,rn=(e-x*.12)/.045;col+=c*exp(-rn*rn)*sr(1.-x,0.,1.6)*am*.3*(1.-w)*step(0.,e);
   col+=((c*1.05+.52)*sr(-l,-.064-w1*.4,1./.030)+vec3(.42)*sr(-l,-.030,1./.028))*br;'''
# worked out once per block, in the vertex shader. vX = grown, brightness, light, size of the patch; vY = kick size, how lively, kick now, calm in the stack; vQ = what one picture needs (see there)
VHEAD='uniform float uK,uAmp,uT2,uCa,uBt;float hit(float x,float d){return smoothstep(0.,.10,x)*exp(-max(x-.1,0.)*d)*smoothstep(1.,.86,x);}vec3 hue(vec3 c,float a){vec3 k=vec3(.57735);return c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a));}'
VERT='''int m=int(aM.x+.5);vec4 J=vec4(m&1,(m>>1)&1,(m>>2)&1,(m>>3)&1);bool P5=aM.z>4.5&&aS.w>.5&&aC.w<1.5;if(P5)J=vec4(mod(aE.x,256.),floor(aE.x/256.),mod(aE.y,256.),floor(aE.y/256.))/255.;vec2 lo=-.9-.7*J.xz,hi=.9+.7*J.yw;vG=vec4((lo+hi)*.5,(hi-lo)*.5);
 vec3 c_=aC.rgb;c_=max(vec3(0),mix(vec3(dot(c_,vec3(.3,.55,.15))),c_,1.45));vC.rgb=c_;vH=sqrt(c_+.02);
 bool sl=aS.w>.5;float g_=sl?smoothstep(0.,.5,aB.w):0.,he=sl?.42+.45*uK:aS.x,lf=aS.z>.985&&aS.z<.995?.55:1.,am=min(1.,uAmp*2.)*(1.-.6*uCa)*lf,KP=fract(uBt),bI=uBt*(1.-.5*uCa),Z=mix(.5,aB.z,g_),T=uT2,ag=aB.w;vX=vec4(g_,he,.6+.6*he,Z);vY=vec4(uK*(.3+he),am,hit(KP,3.4)*am,lf);
 int Rm=int(aM.z+.5);bool lamp=aC.w>.5;vQ[0]=vQ[1]=vQ[2]=vQ[3]=vec4(0.);
 if(Rm==1&&lamp){for(int i=0;i<2;i++){float f=float(i),on=i==0?1.:g_*(sl?smoothstep(.15,.65,ag):0.),tn=bI*.7854+f*2.4,an=.42*sin(tn),ir=1./(.76+.04*g_-.27*f);vQ[i]=vec4(cos(an)*ir,sin(an)*ir,.25+.03*sin(bI*.3927)-(i==0?.09*g_:.9-1.13*on),on);vQ[2+i]=vec4(1./(mix(.42,.36,g_)+.10*cos(tn)),ir,0.,0.);}} // the hall's rings: cos and sin over size, height, there or not; 1/slant, 1/size
 if(Rm==2&&lamp){float n=4.+2.*g_,fo=fract(.5*(bI+.14*sin(6.2832*uBt)*(1.-uCa))),rd=fract(bI*.5)*7.5-.6;vQ[3].w=pow(.62,fo); // frames: how bright each of the seven is, and how much of the racing light it has (0-6, 7-13); the size of the first one that sinks
  for(int i=0;i<7;i++){float dp=i==0?0.:float(i)-1.+fo,ra=(dp-rd)/.62;vQ[i/4][i%4]=exp(-dp*.5)*smoothstep(n-.02,n-1.1,dp);vQ[(i+7)/4][(i+7)%4]=exp(-ra*ra)*lf*smoothstep(n,n-1.,dp);}}
 if(Rm==3&&!lamp){float an=-.13/(1.+max(aE.x,aE.y)*g_*2.);vQ[0]=vec4(cos(an),sin(an),0.,0.);} // snake: its slant
 if(Rm==3&&lamp){float n=1.50+.16*sin(bI*.7854)*(1.-g_)+(sl?max(0.,ag-.2)*5.:0.),e1=(n-.62)*6.2832,k1=1./(1.+.06*vY.z);vQ[0]=vec4(cos(-bI*.7854)*k1,sin(-bI*.7854)*k1,n,0.);vQ[1]=vec4((mix(.37,.36*.75/Z,g_)+n*mix(.27,.47*.75/Z,g_))*vec2(cos(e1),sin(e1)),0.,0.);} // spiral: its turn, its length, where it ends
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
