# hi.py : Hi's own two texts, both drawn from one depth field, so every line follows the outline of the form. SOLID = a wall of small lamps in which rings of light spread from the middle, white to orange. OPEN = the square frames of its ceiling seen from below, thin lines that swell on the kick from the inside out
import re
s=open('life.py').read()
def sub(name,body):
    global s
    i=s.index("\n"+name+"='''")+1;j=s.index("'''",i+len(name)+5)+3;s=s[:i]+name+"='''"+body+"'''"+s[j:]
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
sub('BARS','''vec4 X=vec4(0.);
#if RM==2
   if(sl)X=texture(uFi,vQ[0].xy+p*.025);
#endif
   if(sl)sp=0.;else X.x=.385-max(abs(p.x),abs(p.y))*.5;
   float w=X.z,et=X.y,bo=lf<.9?1.38:1.,w1=px*.5,e=X.x-.02+.006*et*w,in2=sr(e,-w1,.5/w1);
   vec2 q=p*.5,ce=clamp(floor(q*8.),-4.,3.)*.125+.0625,bq=abs(q-ce);float dp=.385-max(abs(ce.x),abs(ce.y)); // a wall of small lamps, eight to a block. dp = how deep inside the form this lamp sits: the rings follow its outline
#if RM==2
   if(sl)dp=texture(uFi,vQ[0].xy+ce*.05).x;
#endif
   float D9=max(sl?vB.w-1.:.385,.2),z9=uShow,k9=min(uLive*2.5,1.),f=fract(-dp*mix(mix(2.2,2.8,z9),mix(1.05,1.75,z9),w)-uFlow*.8-.07*z9*sin(bI*6.2832)-(sl?vB.x*max(1.-w*2.6,0.):vQ[0].z)*.7),lum=f*f*f*sr(-f,-1.,10.),u9=clamp(1.-dp/D9,0.,1.); // rings of light are born in the middle and spread to the rim, one after another, a little faster on every beat. z9 = 0: how it is in play, 1: the show of psychedelic; k9 = 0 only with Calm lights
   float v=lum*(1.25+.25*w)*(1.+.10*hk)+.35*max(et,0.),so=.5+.5*cos(f*6.2832),v2=(.27+(.27+.06*w)*so*so*mix(.55,1.,k9))*(1.+.05*hk)+.35*max(et,0.),sz=mix(.0425+.0050*so,mix(.017,.049,clamp(v*1.5,0.,1.)),z9),dq=length(max(bq-sz+.012,0.))-.012,on=sr(dp,.035,40.);
   vec3 wa=vQ[3].rgb,k=mix(mix(vQ[2].rgb,c*1.05,smoothstep(0.,.52,u9)),wa,smoothstep(.45,.90,u9));k=mix(mix(mix(c,vQ[2].rgb,.02+.13*so*so),wa,.06+.34*smoothstep(.35,1.,u9)),k,z9); // in play: every lamp glows, and one soft ring of a little more light runs out over them in two beats
   vec3 sc=c*mix(.045,.014,z9)+k*on*(clamp(-dq/w1+.5,0.,1.)*mix(v2,.11+1.35*v,z9)+fo(-min(max(dq,0.)*34.,12.))*mix(v2*.22,v*.38,z9));
   col=c*(.030+.05*dif)+c*clamp(1.+e*8.,0.,1.)*(.07+.12*he)*bo;
   col=mix(col,sc*bo*(lf<.9?1.2:1.),in2);
   col+=(c*.95+vec3(.14))*sr(-abs(e),-.013-w1*.5,1./.013)*(.55+.34*he+.7*max(et,0.))*bo;''')
sub('FRAMES','''vec4 X=vec4(0.);if(sl)sp=0.;else X.x=.385-max(abs(p.x),abs(p.y))*.5;
#if RM==2
   if(sl){X=texture(uFi,vQ[0].xy+p*.025);vec2 t=(vQ[0].xy+p*.025)*160.-.5;ivec2 b=ivec2(floor(t));t=fract(t);float a=texelFetch(uFi,b,0).x,r=texelFetch(uFi,b+ivec2(1,0),0).x,o=texelFetch(uFi,b+ivec2(0,1),0).x,z=texelFetch(uFi,b+1,0).x; // between four points along the fold, so corners stay sharp
    X.x=abs(r-o)<=abs(a-z)?(t.x>t.y?a+(r-a)*t.x+(z-r)*t.y:a+(o-a)*t.y+(z-o)*t.x):(t.x+t.y<1.?a+(r-a)*t.x+(o-a)*t.y:z+(o-z)*(1.-t.x)+(r-z)*(1.-t.y));}
#endif
   float w=X.z,et=X.y,bo=lf<.9?1.38:1.,w1=px*.5,e=X.x-.045+.008*et*w,l=abs(e);
   col=c*(.006+.018*dif)+uRoom*.006*(1.-h);
   col+=c*fo(-min(l*(e<0.?34.:40.),12.))*(.20+.28*he)*bo;
   float D9=max(sl?vB.w-1.045:.34,.15),z9=uShow,n9=mix(mix(1.98,2.95,z9),mix(max(3.5,D9/.46),max(4.6,D9/.34),z9),w),s9=D9/n9,u=e/s9,km=floor(n9),A9=(.45+.55*min(am*2.,1.))*(1.-.45*uCa),th=mix(.0085,.0125,w),x1=fract(bI),en=sr(x1,0.,6.)*sr(-x1,-.95,1.3)*mix(.5,1.,min(uLive*2.5,1.))*(.6+.4*min(am*2.,1.)); // the square frames of the ceiling, seen from below: flat, thin, evenly spaced, the middle dark. On the kick they swell from the inside out, one after another, and spring back; that is the show (z9 = 1). In play (z9 = 0) they are fewer and all breathe together, by a twentieth (en)
   for(int i =0;i<2;i++){float k=floor(u)+float(i);if(k<1.||k>km)continue;float x=fract(bI-(km-k)*.12),b=fo(-x*4.5)*sin(x*9.)*(1.+.10*w),v=mix(en*(.20+.08*w),clamp(b*2.*A9,0.,1.),z9),d=abs(u-k+mix(en*(.055+.01*w)*n9,b*1.30*A9,z9))*s9;
    col+=mix(c*.72+.02,c*.60+vec3(.44),v)*(clamp((th*(1.+.35*v)-d)/w1+.5,0.,1.)*((lf<.9?.95:.72)+1.25*v)+fo(-min(d*mix(46.,34.,w),12.))*(.07+.40*v))*bo;}
   float x0=fract(bI-km*.12),v0=mix(en*.3,max(fo(-x0*4.5)*sin(x0*9.),0.)*2.*A9,z9);
   col+=((c*1.05+.30)*sr(-l,-.013-w1*.4,1./.010))*(.50+.45*he+.35*v0)*bo*mix(.60,.80,w);''')
rep(" if(Rm==5){vQ[1]=",""" if(Rm==2){float s=max(aB.z-1.,0.),a=mod(s,256.);vQ[0]=vec4((mod(a,16.)*10.+5.)/160.,(floor(a/16.)*10.+5.)/160.,aB.y,0.);
  if(!lamp){vQ[2]=vec4(c_*.70+vec3(.75,.62,.60),0.);vQ[3]=vec4(mix(c_,vec3(1.25,.50,.19),.80),0.);}} // where its field stands; solid: white with a breath of its colour, and its warm end
 if(Rm==5){vQ[1]=""")
rep("#if RM==5\nuniform highp","#if RM==5||RM==2\nuniform highp");rep("bool P5=aM.z>4.5&&","bool P5=(aM.z>4.5||aM.z>1.5&&aM.z<2.5)&&")
i=s.index(" if(Rm==2&&lamp){float n=4.");j=s.index("\n if(Rm==3",i);s=s[:i]+s[j+1:]
open('life.py','w').write(s)
