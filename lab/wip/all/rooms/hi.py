# hi.py : Hi's own two texts, both taken from the room. SOLID = its LED wall: seven fine lines in a block, each with its own level that jumps up and falls slowly, with a peak mark. OPEN = its ceiling rigs: thin square frames hanging one above another, seen from below, that travel up and down one after the other. A finished form does the same, larger and a little stronger
import re
s=open('life.py').read()
def sub(name,body):
    global s
    i=s.index("\n"+name+"='''")+1;j=s.index("'''",i+len(name)+5)+3;s=s[:i]+name+"='''"+body+"'''"+s[j:]
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
FIELD='''vec4 X=vec4(0.);
#if RM==2
   if(sl)X=texture(uFi,vQ[0].xy+p*.025);
#endif
   float w=X.z,et=X.y,bo=lf<.9?1.38:1.,w1=px*.5;''' # bo: at rest in the stack a little calmer than a falling one
sub('BARS',FIELD+'''if(sl)sp=0.;else{vec2 a9=abs(p)*.5/(1.+.02*hk);X.x=.385-max(a9.x,a9.y);}
   float e=X.x-.02+.006*et*w,in2=sr(e,-w1,.5/w1),y9=p.y*.5; // the LED wall of the hall: seven fine lines in a block, made of small lights
   float pt=mix(.093,.142857,w),n9=clamp(floor(y9/pt+.5),-3.,3.),yl=abs(y9-n9*pt),hb=mix(.0255,.0375,w),sg=mix(.050,.066,w),x9=p.x*.5,HL=.312,ce=0.;
   if(sl){float w5=min(w*1.8,1.);HL=mix(.312,vQ[1].z-.125,w5);ce=mix(vB.x,0.,w5);x9+=vB.x-ce;} // as they join, the lines of neighbours run into one and spread over the whole form
   x9=abs(x9);
   float id=n9+7.*floor(vQ[0].z*16.+.5),h1=fract(sin(id*12.99)*437.58),t9=bI*(.95+.65*h1)+h1*9.,n1=floor(t9),f9=t9-n1; // each line has its own pace: up fast, down slowly
   vec2 a8=fract(sin(id*78.233+vec2(n1,n1-1.)*4.1414)*4375.85);a8=mix(vec2(.26,.20),vec2(1.),a8);float up=min(f9*7.,1.);
   float lv=max(max(a8.x*up*(1.-.72*f9),a8.y*(.28-.72*f9))*(.93+.14*hk),.09),pk=max(a8.x*up*(1.-.55*max(f9-.25,0.)),a8.y*(.5875-.55*f9)); // the level, and the mark it leaves at its highest point
   float N=floor(HL/sg),xs=x9/sg,j9=floor(xs),u9=min(x9/HL,1.),cx=clamp((sg*.37-abs(x9-(j9+.5)*sg))/w1+.5,0.,1.),cy=clamp((hb-yl)/w1+.5,0.,1.),li=clamp(lv*N-j9,0.,1.),pm=j9==floor(min(pk,.999)*N)?1.:0.,cl=clamp((e-.045)*25.,0.,1.)*step(j9,N-.5);
   vec3 k9=mix(c,vQ[3].rgb,clamp(u9*1.7-.10+.25*sin(T*1.5-u9*3.+n9*.4),0.,1.)); // its own colour in the middle, warmer to the ends, drifting
   col=c*(.030+.05*dif)+c*clamp(1.+e*8.,0.,1.)*(.07+.12*he)*bo;
   float gl=max(1.-yl/(pt*.62),0.);vec3 sc=c*.016+k9*(.13+.07*hk)*gl*gl*clamp((lv*HL-x9)*9.+.6,0.,1.)*cl;
   float on=cx*cy*cl*(sl||lf>.9?1.:1.5);sc+=k9*on*.018; // lamps that are off can just be seen
   sc+=on*(li*mix(k9,vQ[2].rgb,.55*max(1.-u9*1.8,0.))*(1.22+.26*he+.22*hk+.12*w)+pm*(k9*.9+.32)*(1.-li))+k9*(.09+on*.6)*max(et,0.)*cl;
   col=mix(col,sc*bo,in2);
   col+=(c*.95+vec3(.14))*sr(-abs(e),-.013-w1*.5,1./.013)*(.62+.34*he+.7*max(et,0.))*bo;''')
sub('FRAMES',FIELD+'''float gr=1.;if(sl){sp=0.;gr=clamp(fwidth(X.x)/(fwidth(p.y)*.5),.62,1.3);}else{float x9=.34-abs(p.x)*.5,a9=.34-abs(p.y)*.5,t9=(.34+p.y*.5)/.66,b9=(.34-p.y*.5)/1.34,y9=min(a9,min(t9,b9));if(a9>0.){y9=min(t9,b9);gr=y9<x9?(t9<b9?1./.66:1./1.34):1.;}X.x=.045+min(x9,y9);X.w=9.;} // the rigs of the ceiling, looked at from below: each one further up lies a little higher. gr = keeps the tubes equally thin on all sides
   float e=X.x-.045+.008*et*w,l=abs(e),D=sl?vB.w-1.045:.34,r_=1.-e/D,tk=mix(1.,1.45,w);
   col=c*(.006+.018*dif)+uRoom*.006*(1.-h);float br=(.86+.55*he+.65*max(et,0.))*bo*mix(.42,1.,w);
   col+=c*fo(-min(l*(e<0.?34.:40.),12.))*(.30+.40*he)*bo*mix(.5,1.,w);
   if(e>0.){float kn=w>0.?sr(-X.w,-.040*tk,1./(.022*tk))*w:0.,in3=sr(e,.004,1./.02);
    for(int i=0;i<5;i++){if(i>2&&w<=0.)break;float r=i<1?vQ[1].w:i<2?vQ[2].w:i<3?vQ[3].x:i<4?vQ[3].y:vQ[3].z,b=clamp(r*1.15-.12,0.,1.),d=abs(r_-r)*D,th=(.010+.007*r)*tk*(1.+.8*kn)*gr,o=clamp((th-d)/((w1+.004)*gr)+.5,0.,1.),g=max(1.-d*(17./(tk*gr)),0.);b*=b;g*=g;
     col+=(mix(vQ[2].rgb*1.2,vQ[1].rgb*1.05,b)*(o*(.36+mix(1.75,1.45,w)*b)+g*(.07+.30*b))+o*kn*b*.32)*in3*(i>2?w:1.)*bo;}} // separate thin tubes in the dark: near = large, bright and icy, far = small, dim and deep
   col+=(c*.07+vQ[2].rgb*.08)*max(et*min(e*8.,1.),0.); // the pulse as blocks join
   col+=((c*1.05+.30)*sr(-l,-.017-w1*.4,1./.011)+vec3(.45)*sr(-l,-.008,1./.012))*br;''')
rep(" if(Rm==5){vQ[1]=",""" if(Rm==2){if(lamp){vec3 k9=max(hue(c_,.30),0.);vQ[1].rgb=max(hue(c_,-.22),0.)*.80+.22;vQ[2].rgb=k9*k9*.62+k9*.12;float ph=uBt*(1.-.5*uCa)*1.7+(sl?0.:aB.y*1.57);
   float F9[5];for(int i=0;i<5;i++){float f=float(i),s=sin(ph-f*.62);F9[i]=sl?.815-f*.165+(i==4?.09:.107)*s:.82-f*.262+.148*s;}vQ[1].w=F9[0];vQ[2].w=F9[1];vQ[3]=vec4(F9[2],F9[3],F9[4],0.); // the rigs: how large each one looks, that is how far down it hangs; they come down and go up again one after the other, never on the kick
  }else{vQ[2]=vec4(c_*.95+vec3(.42,.36,.38),0.);vQ[3]=vec4(max(hue(c_,.44),0.)*1.05+.03,0.);} // solid: the heart of a line and its warm end
  float s=max(aB.z-1.,0.),a=mod(s,256.),hh=floor((aB.w+8.)/16.);vQ[0]=vec4((mod(a,16.)*10.+5.)/160.,(floor(a/16.)*10.+5.)/160.,sl?floor(s/256.)/16.:aB.y,0.);if(!lamp){vQ[0].w=sl?(aB.w-16.*hh)*8./max(hh,1.):0.;vQ[1].z=sl?aB.y:.385;vQ[1].w=sl?max(hh,1.)/8.:1.;}} // where its field stands; which row, how high in the patch; half the width of its bar, half the height of the patch
 if(Rm==5){vQ[1]=""")
rep("#if RM==5\nuniform highp","#if RM==5||RM==2\nuniform highp");rep("bool P5=aM.z>4.5&&","bool P5=(aM.z>4.5||aM.z>1.5&&aM.z<2.5)&&")
i=s.index(" if(Rm==2&&lamp){float n=4.");j=s.index("\n if(Rm==3",i);s=s[:i]+s[j+1:]
open('life.py','w').write(s)
