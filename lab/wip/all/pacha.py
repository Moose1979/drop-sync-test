# Pacha: LIQUID THAT FLOWS TOGETHER. One picture for the single block and the finished patch: both are drawn from the depth inside a shape (e, in blocks). Single = the hexagon, worked out here; patch = from the small texture that pool.js fills
s=open('../port2/life.py').read()
def sub(name,body):
    global s
    i=s.index("\n"+name+"='''")+1;j=s.index("'''",i+len(name)+5)+3;s=s[:i]+name+"='''"+body+"'''"+s[j:]
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
FIELD='''vec4 X=vec4(%s),0.,0.,0.);
#if RM==5
   if(sl)X=texture(uFi,vQ[0].xy+p*.025); // 4 points a unit, 160 points in all
#endif
   if(sl)sp=0.;float w=X.z,et=clamp(X.y,-.6,.7),bo=lf<.9?1.65:1.,w1=px*.5,cg=0.,nb=1.;if(sl){cg=clamp(w*.5-.5,0.,1.);w=sr(w,0.,4.);nb=1.-.60*fo(-sx*sx*2.2);if(sx>-1.)cg*=sr(sx,.0,.9);} // cg = the clearing light has been here; nb: right beside it the form holds back, or the two together burn to white
'''
# what the light has caught stays brighter, and one ripple runs from the beam down into the shape (rp, at depth e). Outside a finished form there is no glass left: it goes as the blocks join (in_)
RIP='''float rp=0.;if(cg>0.){float r_=(e+.06-sx*.36)*12.;rp=cg*fo(-r_*r_)*sr(sx,.1,3.)*sr(sx,2.8,-.7);}
   if(sl)in_*=mix(1.,sr(X.x,-.13,1./.12),w);'''
sub('LIQUID',FIELD%'.365-hx(p*.5/(1.+.03*K)'+'''float e=X.x-.02+.010*et*w; // a pool of glowing honey; e = how deep inside its rim. In play it flows a fifth slower than in the show and the kick moves it less
   hk*=mix(.6,1.,uShow);K*=mix(.6,1.,uShow);
   vec3 fw=vec3(.5);
#if RM==5
   fw=texture(uFl,(p*mix(.85,.5,X.w)+vB.xy+vQ[0].zw*step(X.w,.5)+vec2(.056,-.116)*T+vec2(.025,-.05)*uFlow)*.25).xyz;fw=mix(vec3(.66,.5,.4),fw,abs(1.-2.*X.w)); // the currents: drawn once a frame for all of them. x = thick or thin, y = its slope towards the light, z = where light gathers
#endif
   '''+RIP+'''
   vec2 gW=vec2(dFdx(X.x),-dFdy(X.x));float wl=dot(gW,vec2(-.35,-.94))/max(length(gW),w1*.7),in2=sr(e,-w1,.5/w1); // wl: 1 = the upper wall, which looks away from the light below
   // finished: three soft terraces that follow the outline, each deeper in colour, down to a bright heart that the kick pushes outwards; the currents bend their edges. Single: one bevel around a round heart
   float a=clamp((e+w*(.085*(fw.x-.5)+.035*et))*8.33-.5,0.,2.999),f=floor(a),u=sr(a-f,.18,1./.64),s=f+u,eg=4.*u*(1.-u),co=clamp((e+.09*hk+.06*(fw.z-.4)-.34)/max(vB.w-1.40,.2),0.,1.),
    lv=mix(.40+.62*fo(-dot(p,p)*7.)*(1.+.35*K)-.20*sr(-abs(e-.085),-.075,1./.045),.98-.33*s+co*(1.25+.30*hk)+.12*(fw.x-.5),w)+.10*(fw.y-.5)+.22*et;
   float q9=6.2832*(fw.x*mix(1.9,1.1,w)+e*mix(1.4,.8,w)-T*.17-uFlow*.08125),sm=.5+.5*cos(q9),pk=sr(cos(q9-2.1),.62,1./.38)*sr(e,.05,1./.08);lv+=mix(.80,.66,w)*(sm-.5)*sr(e,.03,1./.06); // the streams: gold and amber folding into each other, a thin seam of pink between them
   vec3 li=mix(c*vec3(.42,.21,.17),c*vec3(.88,.80,.8),sr(lv,.0,1.25));li=mix(li,vQ[1].rgb*1.12,sr(lv,.45,1./.9));
   li=mix(li,vQ[2].rgb*(.55+.45*sm),pk*mix(.30,.22,w));li+=vQ[1].rgb*sr(cos(q9+.85),mix(.90,.60,w),mix(10.,2.5,w))*sr(e,.05,1./.08)*mix(.42,.20,w); // and a fine bright thread along each stream

   float ew=fo(-max(e,0.)*11.);li*=(.80+.26*he+.16*hk)*bo*(1.-wl*mix(.16,.26*eg,w)-.38*max(wl,0.)*ew);li+=vQ[1].rgb*.34*max(-wl,0.)*ew*bo; // every step down is in shade above and catches the light below
   li*=1.-mix(.60,.45,w)*sr(-abs(e-.040),-.034-w1,1./.026); // the honey stops short of the rim
   li=li*nb*(1.+.50*cg)+vQ[1].rgb*.55*rp;
   col=c*(.085+.10*dif)+c*fo(min(e,0.)*11.)*(.15+.22*he)*bo; // the ground around it: the same colour, quiet
   col=mix(col,li,in2);col+=(c*.85+vQ[1].rgb*.42*(1.-.45*wl))*sr(-abs(e),-.030-w1*.5,1./.020)*(mix(.62,.80,w)+.42*he+.4*max(et,0.))*bo;''') # the rim
# the open kind: a small one of the hexagon screens on the room's ceiling. A thin outline, a dark gap, fine lines inside it that run outwards, sharp on the inner side and fading outwards, blue and violet in turn, made of points of light; the heart lies a little further back
sub('CELL',FIELD%'.372-hx(p*.5/(1.+.065*vQ[1].w)'+'''float PU=vQ[1].w,ph9=vQ[2].w,D=mix(.33,max(vB.w-1.03,.33),w);if(sl)X.x+=.034*(PU-.6);// PU: the kick, out and springing back; ph9: how far the ring of light is on its way out from the middle
   float e=X.x-.030+.02*et*w,l=abs(e);
   '''+RIP+'''
   float sh=.060*sr(e,0.,1./D),E=0.;if(!sl)E=.342-hx(p*.5/(1.+.065*PU)+vec2(0.,sh));
#if RM==5
   else E=texture(uFi,vQ[0].xy+(p+vec2(0.,2.*sh))*.025).x+.034*(PU-.6)-.030+.02*et*w; // the same shape, its deeper parts moved up a little: you look into it
#endif
   float br=(.95+.55*he+.45*max(et,0.)+.40*PU)*bo;
   col=c*(.012+.05*dif*(1.-w))+uRoom*.010*(1.-h)*(1.-w);
   col+=c*fo(-l*(e<0.?15.:20.))*(.34+.55*he)*bo; // the light of the outline on the dark
   if(e>0.){float z=E*mix(6.6,5.3,w)+uFlow*.3125-bI*.0625+PU*.36,x=fract(z),k=mod(floor(z),2.),aa=px*1.9,rn=(E-D*(1.-ph9*1.15))*mix(16.,9.,w),
     li=sr(x,mix(.34,.44,w),mix(2.,2.4,w))*(1.-sr(x,.93-aa,1./(.07+aa)))*sr(E,.055,1./.06)*sr(E,D*1.02,-1./.07),
     dt=.80+.42*cos(p.x*53.407)*cos(p.y*53.407),in3=sr(E,D-mix(.17,.24,w),1./.10);
    rn=fo(-rn*rn)*(1.12-ph9)*(1.-.5*uCa)*abs(1.-2.*uShow); // the ring of light: on every kick in the show, every other beat in play
    vec3 cb=mix(mix(c*1.25+vec3(.10,.07,.10),vQ[3].rgb*1.25+vec3(.02,.05,.10),k),vQ[2].rgb*1.15,in3*.75);
    col+=nb*(cb*li*dt*(1.05+.45*PU+1.5*rn+.6*cg+1.4*rp)*bo*mix(.92,1.,w)+c*(.10*rn+.05*w+.16*cg+.35*rp));}
   col+=(c*.75+vec3(.36,.38,.50))*sr(-l,-.036-w1*.5,1./.024)*br;''')
rep("vec2 lo=-.9-.7*J.xz","bool P5=aM.z>4.5&&aS.w>.5&&aC.w<1.5;if(P5)J=vec4(mod(aE.x,256.),floor(aE.x/256.),mod(aE.y,256.),floor(aE.y/256.))/255.;if(RM==5)J=min(J*3.,1.);vec2 lo=-.9-.7*J.xz") # Pacha: the glass closes up between two blocks as they join
i=s.index(" if(Rm==5&&!lamp)");j=s.index("'''\nVR=")
s=s[:i]+''' if(Rm==5){vQ[1]=vec4(c_*vec3(1.34,1.22,1.)+vec3(.02,.02,.010),max(min(1.,uAmp*2.),.45)*(1.-.6*uCa)*1.3*smoothstep(0.,.07,KP)*exp(-KP*4.5)*cos(KP*7.5)*mix(.5,1.,uShow));vQ[2]=vec4(lamp?max(hue(c_,.62),0.)*.95+vec3(.10,.0,.05):max(hue(c_,-.95),0.)*1.05+vec3(.10,.03,.06),uShow>.5?KP:fract(uFlow*.8));vQ[3]=vec4(max(hue(c_,-.30),0.)*.85+vec3(.0,.04,.05),0.); // gold: its light; violet: the pink and the blue of the room's screen
  if(P5){float s=aB.z-1.,a=mod(s,256.);s=floor(s/256.);vQ[0]=vec4((mod(a,16.)*10.+5.)/160.,(floor(a/16.)*10.+5.)/160.,mod(s,64.)/16.-2.,floor(s/64.)/16.-2.);}} // where the block's field stands, and how far its flow still is from the common one
'''+s[j:]
# slow currents and a hexagonal net of light, both bent by the same swirl
i=s.index("HEAD=ns['HEAD']")
rep("float hit(float x,float d){return smoothstep(0.,.10,x)*exp(-max(x-.1,0.)*d)*smoothstep(1.,.86,x);} // up fast","""
#if RM==5
uniform highp sampler2D uFi;uniform sampler2D uFl;
#endif
float hit(float x,float d){return smoothstep(0.,.10,x)*exp(-max(x-.1,0.)*d)*smoothstep(1.,.86,x);} // up fast""")
open('life.py','w').write(s)
