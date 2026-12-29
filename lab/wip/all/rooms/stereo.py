# stereo.py : Stereo's own two texts and what each block brings along: solid = the speaker of up to v49, its cone pushed by the kick, one large one per square of a patch; open = a sound wave of upright pointed lenses, drawn in thin cool light.
BALL='''vec2 q2=p*.5;vec2 a9=abs(q2)-.3;vec4 X=vec4(a9.x>0.&&a9.y>0.?.2-length(a9):.5-max(abs(q2.x),abs(q2.y)),0.,0.,0.); // x = depth inside the outline (in blocks), y = how far out on the cone, z = how far a join is under way, w = how far it has become one, above 1 the clearing light
   vec2 po=q2;float R=.35,dl=0.;
#if RM==4
   if(sl){X=texture(uFi,vQ[0].xy+p*.025);po=q2+vB.xy;R=max(vB.w-1.,.2);}
   dl=.020*length(vW9-po);
#endif
   if(sl)sp=0.;else sp*=.25;float li=max(X.w-1.,0.),re=lf<.9?2.3:1.,w1=px*.5,big=clamp(R*1.8-.63,0.,1.),z9=sr(X.z,0.,9.),r9=mix(length(po)/R,X.y,z9);
   if(sl)in_*=sr(X.x,.036,60.);
   vec3 c9=max(mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.35),0.);
   float KQ=fract(uBt-dl),am9=min(1.,uAmp*2.)*(1.-.62*uCa),ki=am9*mix(.6,1.,uShow)*exp(-KQ*3.4)*sr(KQ,0.,14.),pp=ki*(1.+.22*big)+.06*vQ[1].w; // the kick pushes the cone out and it sinks back, a touch later the further from the ball in the room; between the kicks it breathes. In play the push is .6 of the show's
   float r=r9*.74,Q=r/(1.+.17*pp),pt=w1/R*.74,ht=.30+.55*ki;
   col=c9*(.40+.26*dif-.10*p.y*(sl?0.:1.))+c9*.10*ki; // a speaker, as up to v49: a glowing plate, a dark cone with its folds, a bright cap
   vec3 cn=c9*(.03+.20*smoothstep(.25,.7,Q))*(.8+.5*(1.-z9)*dot(po/max(length(po),1e-4),vec2(-.4,-.8)));{float a=sin(Q*24.-vQ[1].z*6.2832);a*=a;a*=a;cn+=c9*(.13+.16*ki)*a*a*sr(Q,.33,9.)*sr(.73-Q,0.,14.);} // its folds wander slowly outwards
   col=mix(col,cn,sr(.74-Q,-pt,.5/pt));col+=(c9*.9+.25)*smoothstep(.055+pt,.015,abs(Q-.74))*(.50+.7*ht);
   vec2 pc=po/R*.74/(1.+.17*pp)+vec2(.08,.1);vec3 cp=c9*(.75+.85*ht)+vec3(.35)*smoothstep(.22,.0,length(pc))*(1.-z9);col=mix(col,cp,sr(.32*(1.+.12*pp)-Q,-pt,.5/pt));
   col=col*.80*(1.+.7*li)*re;
   float x=X.x-.058;col+=(c+.22)*sr(-abs(x),-.006-.005*pp-w1,1./(.004+w1))*(.14+.40*ki+.5*li)*re;'''
BOXO='''vec2 q2=p*.5;vec2 a9=abs(q2)-.3;vec4 X=vec4(a9.x>0.&&a9.y>0.?.2-length(a9):.5-max(abs(q2.x),abs(q2.y)),abs(q2.y),.32,0.);float gx=0.,W9=.9; // x = depth inside the outline (in blocks), y = how far from the middle of the lens, z = half the height there is for it
#if RM==4
   if(sl){X=texture(uFi,vQ[0].xy+p*.025);gx=vB.x*3.;W9=max((vB.w-1.)*3.,2.7);}
#endif
   if(sl)sp=0.;if(sl)in_*=sr(X.x,.036,60.);float w=min(X.w,1.),li=max(X.w-1.,0.),re=lf<.9?1.9:1.,w1=px*.5,x=X.x-.062; // a sound wave of upright pointed lenses. When blocks join, the middle three of each move apart, the outer two go, and each grows as tall as the form is at its place
   float qx=q2.x+w*(vB.x*step(.5,st)+q2.x)*.33/(W9-.33),gap=mix(.152,.3333,w),i=clamp(floor(qx/gap+.5),-2.,2.),out9=abs(i)>1.5?(abs(i+gx)<W9&&w>.5?2.*w-1.:max(1.-2.*w,0.)):1.,gi=abs(i+gx*w),m9=min(gi/mix(2.7,W9,w),1.),bt=fract(bI-gi*mix(.16,.10,w)),en=sr(bt,0.,9.)*exp(-bt*2.6)*(1.-.55*uCa)*uShow,sl9=.5+.5*mix(sin(uFlow*1.0799-gi*.9+(i+gx)*.3),sin(T*2.3-gi*1.15+(i+gx)*.35),uShow),qu=min(uLive*2.5,1.); // every lens swells with the music, a little later the further out it stands, and breathes on its own. That is the show (uShow 1); in play it only breathes, slowly, with no beat and no light running along it
   float b=max(X.z*(1.-mix(.62,.40,w)*m9*m9)*mix(.67+(.13+.10*qu)*(sl9-.5),.52+.25*sl9+.33*en,uShow)*out9,.004),a=mix(.152,.205,w)*mix(.265+(.035+.035*qu)*(sl9-.5),.20+.09*sl9+.17*en,uShow)*out9,yy=X.y/b,ax=abs(qx-i*gap),f=yy<1.?(a*(1.-yy*yy)-ax)/sqrt(1.+4.*a*a*yy*yy/(b*b)):-length(vec2(ax,X.y-b));
   float rf=fract(yy*.30-T*.45+(i+gx)*.21+(qx<i*gap?.0:.5))-.5,rn=exp(-rf*rf*70.)*uShow,lw=mix(.010,.0155,w),lk=abs(f);vec3 C=mix(c,vQ[1].rgb,.5+.5*sin(T*.9+(i+gx)*1.1)); // rn = a light that runs along the outlines
   en=mix(.24+.10*sl9,en,uShow);vec3 L=(C*.95+.34+(.35+.35*w)*en+.7*rn)*sr(lw-lk,-w1,1./(.009+1.5*w1))*(.75+.55*en+.5*rn)+C*exp(-lk*mix(34.,20.,w))*max(1.-ax/gap*2.,0.)*min(1.8,3.*max(1.-ax/gap*2.,0.))*(.16+.45*en+.35*rn);
   if(w>.01)L+=(C*.9+.10)*sr(lw*.45-abs(f-a*.45),-w1,1./(.008+1.5*w1))*(.25+.7*en)*w;
   col=c*vec3(.004,.006,.010)*(1.+dif)+L*step(.01,out9)*sr(x,.0,14.)*re+c*fo(-max(x,0.)*16.)*.07*re;
   col+=(c*.95+.20)*sr(-abs(x),-.009-w1,1./(.005+w1))*(.55+.10*he)*re+c*fo(-abs(x)*24.)*.18*re;
   col=col*(1.+.45*li)+c*.10*li;'''

VQ=""" if(Rm==4){float sd=sl?0.:aB.x+aB.y*3.,pk=min(1.,uAmp*2.)*(1.-.62*uCa); // where the field stands; for the speaker how far its folds have wandered, and its breath
  if(P5){float s=mod(aB.z-1.,256.);vQ[0]=vec4((mod(s,16.)*10.+5.)/160.,(floor(s/16.)*10.+5.)/160.,0.,0.);}
  if(!lamp)vQ[1]=vec4(0.,0.,fract(T*.20+uFlow*.1+sd*.31),sin(T*1.9+sd));
  else vQ[1]=vec4(max(hue(c_,-.42),0.),0.);}
#if RM==4
 vW9=w/uS;
#endif
"""
# what the page and the shared part of the shader need for it (added to CH in build.py)
PAGE=[('uniform vec2 uR;uniform float uPass;out vec2 p,w;','\n#if RM==4\nout vec2 vW9;uniform float uS;\n#endif\nuniform vec2 uR;uniform float uPass;out vec2 p,w;')] # where on the board a point is, in blocks
def apply(s):
    def sub(s,name,body):
        i=s.index("\n"+name+"='''")+1;j=s.index("'''",i+len(name)+5)+3;return s[:i]+name+"='''"+body+"'''"+s[j:]
    s=sub(s,'BALL',BALL);i=s.index("# worked out once per block");s=s[:i]+"CUBET='''"+BOXO+"'''\n"+s[i:]
    assert s.count("many(CUBET)")==1;s=s.replace("many(CUBET)","CUBET")
    a=" if(Rm==5){vQ[1]=";assert s.count(a)==1;return s.replace(a,VQ+a)
