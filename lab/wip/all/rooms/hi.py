# hi.py : Hi's own two texts. BOTH ARE THE SAME SQUARE, the form of the rigs under the ceiling: open = a thick neon frame around the dark, solid = the lit panel of the screen, with bars of an equaliser. Like Pacha drawn from one depth field (e), here with right angles
import re
s=open('life.py').read()
def sub(name,body):
    global s
    i=s.index("\n"+name+"='''")+1;j=s.index("'''",i+len(name)+5)+3;s=s[:i]+name+"='''"+body+"'''"+s[j:]
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
FIELD='''vec2 a9=abs(p)*.5/(1.+.03*K);vec4 X=vec4(.385-max(a9.x,a9.y),0.,0.,0.);
#if RM==2
   if(sl)X=texture(uFi,vQ[0].xy+p*.025);
#endif
   if(sl)sp=0.;float w=X.z,et=X.y,bo=lf<.9?1.24:1.,w1=px*.5;''' # bo: at rest in the stack about a quarter calmer than a falling one
sub('BARS',FIELD+'''float e=X.x-.02+.006*et*w,in2=sr(e,-w1,.5/w1),y9=p.y*.5; // the screen of the hall: dark, and lit only by the bars of an equaliser. One block: three small bars. A finished patch: every row has two, each over the whole width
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
   col+=(c*.9+vec3(.12))*sr(-abs(e),-.028-w1*.5,1./.020)*(.60+.36*he+.7*max(et,0.))*bo;''')
sub('FRAMES',FIELD+'''float e=X.x-.045+.008*et*w,l=abs(e); // a thick neon frame around the dark
   col=c*(.020+.05*dif)*(1.-.5*w)+uRoom*.015*(1.-h);float br=(.90+.60*he+.65*max(et,0.))*bo;
   col+=c*exp(-l*(e<0.?14.:8.5))*(.50+.66*he)*bo*(1.-.70*w);
   if(!sl)col+=(vQ[2].rgb*.35+c*.22)*sr(-abs(e-.140),-.017-w1,1./.022)*(lf<.9?1.4:1.); // a first look into the tunnel
   if(sl&&e>0.){float de=e/(vB.w-1.045),r_=max(1.-de,0.),z=log2(r_+.02)*1.5+bI*.375+X.w,s9=1.-abs(fract(z)-.5)*2.,m9=mod(floor(z),4.),pw=px*.5*2.1/(r_*(vB.w-1.)+.05),u9=(de-KP*1.5)*3.,pu=max(1.-u9*u9,0.)*sr(1.5-KP*1.5,0.,2.)*am,vi=clamp((w*1.3+.45-de)*3.,0.,1.); // looking up through the rigs: neon frames, each inside and further away than the one before, sinking into the dark; the kick sends a light in through them. vi: as blocks join they come on from the edge inwards
    vec4 F9=m9<.5?vec4(c*1.02,.40):m9<1.5?vec4(vQ[2].rgb*1.15,.52):m9<2.5?vec4(vQ[1].rgb,.36):vec4(vQ[3].rgb,.31);float p1=1./(.12+pw*1.6),b0=(F9.w+pw-s9)*p1,bd=clamp(b0,0.,1.),fa=r_*sr(r_,.08,3.2),g9=(1.-s9)*(1.-s9); // its own colour, a broad deep one, a thin icy one, and one thin line towards violet
    col+=vi*sr(e,.050,1./.05)*(F9.rgb*(bd*(.80+.34*K+1.2*pu+.45*clamp(b0-F9.w*.5*p1,0.,1.))+g9*g9*(.24+.3*pu))*fa+vQ[2].rgb*(.10+.14*K)*r_);} // and a deep glow between them
   col+=(c*.20+vQ[2].rgb*.22)*max(et*min(e*8.,1.),0.); // the pulse as blocks join: the whole inside lights up once
   if(!sl&&e>0.){float x=KP*2.4,rn=(e-x*.12)/.045;col+=c*max(1.-rn*rn*.45,0.)*sr(1.-x,0.,1.6)*am*.3;}
   col+=((c*1.05+.34)*sr(-l,-.064-w1*.4,1./.030)+vec3(.55)*sr(-l,-.030,1./.028))*br;''')
rep(" if(Rm==5){vQ[1]=",""" if(Rm==2){if(lamp){vec3 k9=max(hue(c_,.30),0.);vQ[1]=vec4(max(hue(c_,-.22),0.)*.80+.20,0.);vQ[2]=vec4(k9*k9*.62+k9*.10,0.);vQ[3]=vec4(max(hue(c_,.40),0.)*.33,0.);}else vQ[2]=vec4(c_*1.05+vec3(.36,.30,.34),0.); // open: ice, a deep tone and a hint of violet, all turned from its own colour; solid: the heart of a bar
  float s=max(aB.z-1.,0.),a=mod(s,256.),hh=floor((aB.w+8.)/16.);vQ[0]=vec4((mod(a,16.)*10.+5.)/160.,(floor(a/16.)*10.+5.)/160.,sl?floor(s/256.)/16.:aB.y,0.);if(!lamp){vQ[0].w=sl?(aB.w-16.*hh)*8./max(hh,1.):0.;vQ[1].z=sl?aB.y:.385;vQ[1].w=sl?max(hh,1.)/8.:1.;}} // where its field stands; which row, how high in the patch; half the width of its bar, half the height of the patch
 if(Rm==5){vQ[1]=""")
rep("#if RM==5\nuniform highp","#if RM==5||RM==2\nuniform highp");rep("bool P5=aM.z>4.5&&","bool P5=(aM.z>4.5||aM.z>1.5&&aM.z<2.5)&&")
i=s.index(" if(Rm==2&&lamp){float n=4.");j=s.index("\n if(Rm==3",i);s=s[:i]+s[j+1:]
open('life.py','w').write(s)
