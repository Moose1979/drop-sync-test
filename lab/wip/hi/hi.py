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
   if(sl)sp=0.;float w=X.z,et=X.y,bo=lf<.9?1.65:1.,w1=px*.5;'''
sub('BARS',FIELD+'''float e=X.x-.02+.010*et*w,in2=sr(e,-w1,.5/w1); // the panel: three bars to a block, growing from the middle. In a finished patch every row is one bar over the whole width
   float y9=p.y*.5,m2=max(1.-w*2.6,0.),md=step(abs(y9),.120*m2-.001),sg=y9<0.?-1.:1.,yr=md>.5?abs(y9):abs(abs(y9)-mix(.225,.25,w)),hb=md>.5?.086*m2:mix(.080,.150,w),ro=(floor(vQ[0].z*2.+.5)+.5+(md>.5?0.:.5*sg))*.7854; // three bars in a single block; as blocks become one the middle bar closes and the outer two grow thick: two to a block, so four in a square of four
   float lv=.5+.27*sin(ro*3.+bI*1.5708)+.23*sin(ro*2.-bI*1.0472+1.),pr=1.-.40*w*abs(vQ[0].w+y9/vQ[1].w),HW=vQ[1].z-mix(.095,.115,w),
    HL=max(HW*min(pr*(.50+.54*lv)+.16*hk+.10*et,1.),.10),x9=abs(p.x*.5+vB.x),rb=min(.045,hb);
   vec2 q9=vec2(x9-HL,yr-hb)+rb;float d9=length(max(q9,0.))+min(max(q9.x,q9.y),0.)-rb;
   if(sl&&w<1.){q9.x=abs(p.x)*.5-.29*(.50+.54*lv)-.10*et+rb;d9=min(d9,length(max(q9,0.))+min(max(q9.x,q9.y),0.)-rb+w*.30);} // the block's own bars stay until the long one has reached them
   float be=min(x9/HL,1.),cl=sr(e,.035,1./.04),on=sr(-d9,-w1,.5/w1)*cl,ht_=sr(e,0.,1./mix(.33,max(vB.w-1.06,.3),w));
   col=c*(.075+.09*dif)+c*exp(min(e,0.)*11.)*(.14+.22*he)*bo; // the glass around it
   vec3 gr=c*(.17+.17*ht_+.10*hk+.40*exp(-max(d9,0.)*17.)*cl)*(.75+.4*he); // the panel itself, lit by its bars
   vec3 ba=mix(c*1.02+.02,vQ[2].rgb,sr(-d9,.012,1./mix(.050,.12,w))*(1.-.60*be*be))*(.80+.34*he+.28*hk+.9*max(et,0.));
   col=mix(col,mix(gr,ba,on)*bo,in2);
   col+=(c*.9+vec3(.14))*sr(-abs(e),-.030-w1*.5,1./.020)*(.66+.42*he+.5*max(et,0.))*bo;''')
sub('FRAMES',FIELD+'''float e=X.x-.045+.02*et*w,l=abs(e); // a thick neon frame around the dark
   col=c*(.020+.05*dif)+uRoom*.015*(1.-h)+c*.010*w;float br=(.90+.60*he+.75*max(et,0.))*bo;
   col+=c*exp(-l*(e<0.?14.:8.5))*(.50+.66*he)*bo*(1.-.62*w);
   if(w>0.&&e>0.){float r_=max(1.-e/(vB.w-1.045),0.),z=log2(max(r_,.02))*1.5+bI*.5,s9=1.-abs(fract(z)-.5)*2.,m9=mod(floor(z),3.),pw=px*.5*2.1/max(r_*(vB.w-1.),.05),pu=exp(-pow((1.-r_-KP*1.5)*4.,2.))*sr(1.5-KP*1.5,0.,2.)*am; // looking up through the rigs: neon frames, each inside and further away than the one before, sinking into the dark; the kick sends a light in through them
    vec3 cb=m9<.5?c:m9<1.5?vQ[1].rgb:vQ[2].rgb;float bd=sr(-s9,-.46-pw,1./(.10+pw*2.));
    col+=w*((cb+cb*.5*sr(-s9,-.22-pw,1./(.14+pw)))*bd*(.72+.45*K+1.5*pu+.8*max(et,0.))+cb*exp(-s9*5.)*(.20+.3*pu))*pow(r_,1.15)*sr(r_,.08,3.2)*sr(e,.050,1./.05);}
   float x=KP*2.4,rn=(e-x*.12)/.045;col+=c*exp(-rn*rn)*sr(1.-x,0.,1.6)*am*.3*(1.-w)*step(0.,e);
   col+=((c*1.05+.34)*sr(-l,-.064-w1*.4,1./.030)+vec3(.55)*sr(-l,-.030,1./.028))*br;''')
rep(" if(Rm==5){vQ[1]=",""" if(Rm==2){if(lamp){vQ[1]=vec4(max(hue(c_,.85),0.)*1.05+vec3(.05,.0,.05),0.);vQ[2]=vec4(max(hue(c_,1.60),0.)*1.15+vec3(.12,.0,.10),0.);}else vQ[2]=vec4(c_*1.05+vec3(.36,.30,.34),0.); // open: the violet and the pink of the rigs; solid: the heart of a bar
  float s=max(aB.z-1.,0.),a=mod(s,256.),hh=floor((aB.w+8.)/16.);vQ[0]=vec4((mod(a,16.)*10.+5.)/160.,(floor(a/16.)*10.+5.)/160.,sl?floor(s/256.)/16.:aB.y,0.);if(!lamp){vQ[0].w=sl?(aB.w-16.*hh)*8./max(hh,1.):0.;vQ[1].z=sl?aB.y:.385;vQ[1].w=sl?max(hh,1.)/8.:1.;}} // where its field stands; which row, how high in the patch; half the width of its bar, half the height of the patch
 if(Rm==5){vQ[1]=""")
rep("#if RM==5\nuniform highp","#if RM==5||RM==2\nuniform highp");rep("bool P5=aM.z>4.5&&","bool P5=(aM.z>4.5||aM.z>1.5&&aM.z<2.5)&&")
i=s.index(" if(Rm==2&&lamp){float n=4.");j=s.index("\n if(Rm==3",i);s=s[:i]+s[j+1:]
open('life.py','w').write(s)
