# stereo.py : Stereo's own two texts and what each block brings along: solid = mirror balls, always silver, on dark neutral glass; open = a sound wave of upright pointed lenses, drawn in thin cool light.
BALL='''vec2 q2=p*.5;vec2 a9=abs(q2)-.3;vec4 X=vec4(a9.x>0.&&a9.y>0.?.2-length(a9):.5-max(abs(q2.x),abs(q2.y)),0.,0.,0.); // x = depth inside the outline (in blocks), y = inside a ball, z = the glint of a join, w = how far it has become one, above 1 the clearing light
   vec2 po=q2;float R=.35;
#if RM==4
   if(sl){X=texture(uFi,vQ[0].xy+p*.025);po=q2+vB.xy;R=max(vB.w-1.,.2);}
#endif
   if(sl)sp=0.;float li=max(X.w-1.,0.),re=lf<.9?2.3:1.,w1=px*.5,pu=vQ[1].w,ln=length(po)/R,big=clamp(R*1.8-.63,0.,1.),bd=sl&&X.z>.004?sr(X.y,-w1*.6,.8/w1):sr((1.-ln)*R,-w1*.6,.8/w1);
   if(sl)in_*=sr(X.x,.036,60.);
   vec3 sv=vec3(.88,.94,1.);col=vec3(.0024,.0028,.0040)*(1.+dif);
   if(bd<1.){ // behind the ball: nearly black glass, and on it soft spots of the light that the ball throws about
    float dd=ln*R,ro=(dd-R)/.17,rj=floor(ro),nr=floor(6.283*(R+(rj+.5)*.17)/.27),u=tn(po.y,po.x)*nr+vQ[0].z*(.62+.2*fract(rj*.618)),hh=fract(sin(mod(floor(u),nr)*12.99+rj*78.2)*437.58);vec2 e=vec2((fract(u)-.5)*.27,(fract(ro)-.5)*.17);
    float g9=max(1.-dot(e,e)*mix(260.,190.,hh),0.);col+=sv*g9*g9*step(.25,hh)*(.08+.17*hh)*sr(X.x,.05,9.)*sr(R+(R<.6?.14:.10)-max(abs(po.x),abs(po.y)),.0,9.)*re;
    col+=sv*.022*exp((1.-ln)*R*16.)*(1.+pu)*re;}
   if(bd>0.){vec2 N=po/(R*max(ln*1.004,1.));float sz=R*mix(.30,.175,big);float l2=dot(N,N),nz=sqrt(max(1.-l2,.01)),cy=sqrt(max(1.-N.y*N.y,.01));vec2 a_=vec2(N.x/cy,N.y),b_=a_*a_,b4=b_*b_;b_=a_*(1.+.15*b_+.29*b4*b4); // b_ = nearly the arc sine of a_
    vec2 g=R*b_/sz+vec2(vQ[0].z*mix(1.,1.2,big),.5),i=floor(g),f=fract(g)-.5,Nc=N-f*sz/R*vec2(nz,cy);f=abs(f); // small mirrors in rows; the ball turns, the lamps stay
    vec3 h3=fract(i.xyx*vec3(.1031,.1030,.0973));h3+=dot(h3,h3.yzx+33.33);vec2 nn=fract((h3.xx+h3.yz)*h3.zy);float n=nn.x,n2=nn.y,pt=w1/sz/max(nz,.35);
    float s=max(dot(Nc,vec2(-.50,-.60))+.62*nz,0.),gt=sr(.5+.5*sin(n*44.+vQ[0].w*(.7+.6*n2)),.80,6.)*(.25+.75*s),bd2=(Nc.x*.7+Nc.y*.5+1.6-vQ[1].x)*3.2,ru=exp(-bd2*bd2); // gt = the mirrors that just catch a lamp; ru = a reflex that runs over the whole ball
    float v=(.045+.70*s*s*s)*(.14+1.20*n2*n2)+gt*.85+ru*(.10+1.0*n*n)+.10*(1.-nz)*n2;
    vec3 m=sv*v;vec2 lp=vQ[2].xy,e=Nc-lp; // a little coloured light falls on it: a soft patch that wanders from ball to ball, and now and then a single mirror that catches it
#if RM==4
    if(sl){vec2 l9=vW9-po;float a1=vQ[2].z-l9.x*.7-l9.y*.4;lp=vec2(.62*cos(a1),.12+.42*sin(a1*.7));e=Nc-lp;}
#endif
    float cl=exp(-dot(e,e)*7.),sk=sr(.5+.5*sin(n2*61.+n*17.+vQ[0].w*(.6+.5*n)),.95,24.)*step(.55,n2)*(.4+.6*s);
    m=mix(m,cw*(.06+1.25*v)+sv*.30*v,cl*(.24+.30*n));m=mix(m,cw*1.15+.30,sk*.8);
    m*=1.-.86*sr(max(f.x,f.y),.415-pt,1./(.05+2.*pt));
    vec2 st=abs(N-vQ[3].xy)*R;m+=sv*vQ[3].z*exp(-(st.x+st.y)*mix(12.,8.,big))*(1.5*exp(-min(st.x,st.y)*75.)+.25); // a small white star that comes and goes
    if(sl)m=mix(m,sv*(.45+.7*n),X.z*.55);m*=1.+.8*li;m+=sv*li*.07;
    col=mix(col,m*re,bd);}
   float x=X.x-.058;col+=sv*sr(-abs(x),-.006-.007*pu-w1,1./(.004+w1))*(.16+.50*pu+.5*li)*re*(1.-.9*bd);'''
BOXO='''vec2 q2=p*.5;vec2 a9=abs(q2)-.3;vec4 X=vec4(a9.x>0.&&a9.y>0.?.2-length(a9):.5-max(abs(q2.x),abs(q2.y)),abs(q2.y),.32,0.);float gx=0.,W9=.9; // x = depth inside the outline (in blocks), y = how far from the middle of the lens, z = half the height there is for it
#if RM==4
   if(sl){X=texture(uFi,vQ[0].xy+p*.025);gx=vB.x*3.;W9=max((vB.w-1.)*3.,2.7);}
#endif
   if(sl)sp=0.;if(sl)in_*=sr(X.x,.036,60.);float w=min(X.w,1.),li=max(X.w-1.,0.),re=lf<.9?1.9:1.,w1=px*.5,x=X.x-.062; // a sound wave of upright pointed lenses. When blocks join, the middle three of each move apart, the outer two go, and each grows as tall as the form is at its place
   float qx=q2.x+w*(vB.x*step(.5,st)+q2.x)*.33/(W9-.33),gap=mix(.152,.3333,w),i=clamp(floor(qx/gap+.5),-2.,2.),out9=abs(i)>1.5?(abs(i+gx)<W9&&w>.5?2.*w-1.:max(1.-2.*w,0.)):1.,gi=abs(i+gx*w),m9=min(gi/mix(2.7,W9,w),1.),bt=fract(bI-gi*mix(.16,.10,w)),en=sr(bt,0.,9.)*exp(-bt*2.6)*(1.-.55*uCa),sl9=.5+.5*sin(T*2.3-gi*1.15+(i+gx)*.35); // every lens swells with the music, a little later the further out it stands, and breathes on its own
   float b=max(X.z*(1.-mix(.62,.40,w)*m9*m9)*(.52+.25*sl9+.33*en)*out9,.004),a=mix(.152,.205,w)*(.20+.09*sl9+.17*en)*out9,yy=X.y/b,ax=abs(qx-i*gap),f=yy<1.?(a*(1.-yy*yy)-ax)/sqrt(1.+4.*a*a*yy*yy/(b*b)):-length(vec2(ax,X.y-b));
   float rf=fract(yy*.30-T*.45+(i+gx)*.21+(qx<i*gap?.0:.5))-.5,rn=exp(-rf*rf*70.),lw=mix(.010,.0155,w),lk=abs(f);vec3 C=mix(c,vQ[1].rgb,.5+.5*sin(T*.9+(i+gx)*1.1)); // rn = a light that runs along the outlines
   vec3 L=(C*.95+.34+(.35+.35*w)*en+.7*rn)*sr(lw-lk,-w1,1./(.009+1.5*w1))*(.75+.55*en+.5*rn)+C*exp(-lk*mix(34.,20.,w))*max(1.-ax/gap*2.,0.)*min(1.8,3.*max(1.-ax/gap*2.,0.))*(.16+.45*en+.35*rn);
   if(w>.01)L+=(C*.9+.10)*sr(lw*.45-abs(f-a*.45),-w1,1./(.008+1.5*w1))*(.25+.7*en)*w;
   col=c*vec3(.004,.006,.010)*(1.+dif)+L*step(.01,out9)*sr(x,.0,14.)*re+c*fo(-max(x,0.)*16.)*.07*re;
   col+=(c*.95+.20)*sr(-abs(x),-.009-w1,1./(.005+w1))*(.55+.10*he)*re+c*fo(-abs(x)*24.)*.18*re;
   col=col*(1.+.45*li)+c*.10*li;'''

VQ=""" if(Rm==4){float sd=sl?0.:aB.x+aB.y*3.,pk=min(1.,uAmp*2.)*(1.-.62*uCa); // where the field stands; how far the ball has turned; pu = the frame's gentle pump; the coloured light; the white star
  if(P5){float s=mod(aB.z-1.,256.);vQ[0]=vec4((mod(s,16.)*10.+5.)/160.,(floor(s/16.)*10.+5.)/160.,0.,0.);}
  if(!lamp){vQ[0].z=mod(T*1.55+sd,64.);vQ[0].w=T*2.6+sd;vQ[1]=vec4(fract(T*.36+sd*.31)*4.2,0.,0.,max(hit(KP,2.6)*pk,.14+.12*sin(T*1.9+sd)));float a1=T*.95+sd*2.;vQ[2]=vec4(.62*cos(a1),.12+.42*sin(a1*.7),a1,0.);float s9=.5+.5*sin(T*2.1+sd*1.7);vQ[3]=vec4(-.34+.10*sin(T*.8),-.40+.10*cos(T*.6),s9*s9*s9,0.);}
  else vQ[1]=vec4(max(hue(c_,-.42),0.),0.);}
#if RM==4
 vW9=w/uS;
#endif
"""
# what the page and the shared part of the shader need for it (added to CH in build.py)
PAGE=[('uniform vec2 uR;uniform float uPass;out vec2 p,w;','\n#if RM==4\nout vec2 vW9;uniform float uS;\n#endif\nuniform vec2 uR;uniform float uPass;out vec2 p,w;'), # where on the board a point is, in blocks
 ('vec3 c=vC.rgb;vec3 bx=','vec3 c=vC.rgb,cw=c;if(RM==4&&ty<.5)c=vec3(.36,.39,.44);vec3 bx='), # the balls: glow, rim and gloss are silver in every colour pair; cw keeps the colour for the tinges
 ('+uRoom*up*(.2+.8*uK);','+(RM==4?vec3(.10,.11,.13):uRoom)*up*(.2+.8*uK);'),
 ('cx.globalAlpha=.55;cx.strokeStyle=css(cols[o.c]);','cx.globalAlpha=.55;cx.strokeStyle=css(FACE.f===4&&o.c===0?SILV:cols[o.c]);'), # where it will land
 ('tx.fillStyle=css(f>.75?C.copy(cols[p.c]).lerp(WHITE,.8):cols[p.c]);','const c9=FACE.f===4&&p.c===0&&p.a%1>.2?SILV:cols[p.c];tx.fillStyle=css(f>.75?C.copy(c9).lerp(WHITE,.8):c9);'), # the bits that fly: silver, one in five in colour
 ('tx.drawImage(glowOf(css(cols[p.c])),p.x-z/2','tx.drawImage(glowOf(css(FACE.f===4&&p.c===0?SILV:cols[p.c])),p.x-z/2'),
 ('let dying=[],bigMsg=null','const SILV=new THREE.Color(.72,.77,.84);let dying=[],bigMsg=null')]
def apply(s):
    def sub(s,name,body):
        i=s.index("\n"+name+"='''")+1;j=s.index("'''",i+len(name)+5)+3;return s[:i]+name+"='''"+body+"'''"+s[j:]
    s=sub(s,'BALL',BALL);i=s.index("# worked out once per block");s=s[:i]+"CUBET='''"+BOXO+"'''\n"+s[i:]
    assert s.count("many(CUBET)")==1;s=s.replace("many(CUBET)","CUBET")
    a=" if(Rm==5){vQ[1]=";assert s.count(a)==1;return s.replace(a,VQ+a)
