# stereo.py : Stereo's own two texts and what each block brings along: solid = a mirror ball, open = a lit box. apply(s) takes the text of final/life.py
BALL='''vec2 q2=p*.5/(1.+.03*K);vec4 X=vec4(.43-length(q2),q2/.43,0.); // x = depth inside the shape (in blocks), yz = which way the skin faces, w = how far it has become one
#if RM==4
   if(sl)X=texture(uFi,vQ[0].xy+p*.025);
#endif
   if(sl)sp=0.;float w=min(X.w,1.),li=max(X.w-1.,0.),bo=lf<.9?1.75:1.,w1=px*.5,w5=step(.5,w),R=mix(.43,max(vB.w-1.,.43),w5),sz=mix(.27,.40,w5);
   vec2 N=X.yz;float l2=dot(N,N);if(l2>.985){N*=sqrt(.985/l2);l2=.985;}float nz=sqrt(1.-l2),cy=sqrt(1.-N.y*N.y);vec2 a_=vec2(N.x/cy,N.y),b_=a_*a_,b4=b_*b_;b_=a_*(1.+.15*b_+.29*b4*b4); // b_ = nearly the arc sine of a_
   vec2 po=q2+vB.xy*w5,
    g=(R*(b_-N)+po)/sz+vec2(T*.42,.5),i=floor(g),f=fract(g)-.5; // the tiles: straight rows where the skin lies flat, closing up as on a ball where it bends away. They turn past, the light stays
   float fl=0.;if(sl&&vQ[3].x>.0)fl=dot(vQ[2]*exp(-vec4(q2.x+.5,.5-q2.x,q2.y+.5,.5-q2.y)*7.),max(1.-4.*q2.yyxx*q2.yyxx,0.));vec3 h3=fract(i.xyx*vec3(.1031,.1030,.0973));h3+=dot(h3,h3.yzx+33.33);vec2 nn=fract((h3.xx+h3.yz)*h3.zy);float n=nn.x,n2=nn.y,e9=max(abs(f.x)*1.,abs(f.y)),pt=w1/sz/max(nz,.3);
   vec2 Nc=N-f*sz*vec2(nz,cy)/R+(vec2(n,n2)-.5)*.30;float dN=min(dot(Nc,Nc),1.),s=max(dot(Nc,vec2(-.47,-.58))+.665*(1.-dN*(.45+.5*dN*dN)),0.),s2=s*s,bk=max(dot(Nc,vec2(.62,.62)),0.); // one flat mirror per tile
   vec3 wh=vec3(.98,.94,.93),ct=c*.98+vec3(.012)+vec3(1.,.97,1.)*.17*step(.66,n2)*s;float gt=step(.90,n)*smoothstep(.10,.5,s); // gt = the two or three tiles that catch the lamp itself
   vec3 m=ct*(.05+.30*n2*n2+s2*(.16+.72*n)+bk*bk*(.20+.6*n))+wh*(smoothstep(.86,1.,s)*(.04+.35*n*n)+gt*.75); // a single ball: mirror tiles in light of the block's own colour, white only where the lamp stands
   if(w5>.5)m=c*(.05+.20*n2)*(1.1-s)+mix(c*.8,vec3(.92,.88,.90),sr(s,.12,2.63))*s2*(.10+.62*n)+vec3(1.,.97,.96)*sr(s,.62,2.63)*(.06+1.9*n*n*n)+c*bk*bk*(.30+.8*n); // the finished form: silver, white from the lamp at the upper left, falling through the colour into the dark, and the colour again from below
   m*=(.80+.35*he+.5*hk*n)*bo*(1.-.80*smoothstep(.41-pt,.45+pt,e9));
   m+=(c*.8+vec3(.7,.66,.62))*(fl*.25);float gl=smoothstep(.35,.95,1.-abs(2.*w-1.))*.9;m=mix(m,(c*.95+vec3(.22,.20,.20))*(.7+.6*n),gl); // a little light where they meet; then one glint runs across, and behind it the tiles are those of the large ball
   float b=X.x;col=c*(.030+.05*dif)+c*fo(min(b,0.)*9.)*(.08+.18*he)*bo;col*=1.-.45*smoothstep(-.10,.0,b)*smoothstep(-.3,.6,N.x+N.y); // the ground, with the ball's shade on it
   col=mix(col,m*mix(.62,1.,sr(b,.0,9.)),max(sr(b,-w1,.5/w1),gl*sr(b,-.16,8.)));
   float sk=vQ[0].z*lf;if(sk>0.){vec2 sd=abs(po-R*vec2(-.36,-.42))/mix(1.,1.7,w);col+=vec3(1.,.95,.92)*sk*(exp(-min(sd.x,sd.y)*55.-max(sd.x,sd.y)*9.)*1.6+exp(-dot(sd,sd)*420.)*1.5);} // a star now and then
   if(li>0.){col=col*(1.+.15*li)+c*.20*li;col*=mix(1.,min(1.,.62/max(max(col.r,max(col.g,col.b)),.01)),li);}'''
BOXO='''vec2 q2=p*.5/(1.+.03*K),sw=vQ[0].zw;vec4 X=vec4(.5-max(abs(q2.x),abs(q2.y)),0.,0.,0.);
#if RM==4
   if(sl)X=texture(uFi,vQ[0].xy+p*.025);
#endif
   if(sl)sp=0.;float w=min(X.w,1.),li=max(X.w-1.,0.),bo=lf<.9?1.55:1.,w1=px*.5,f0=.135,f1=mix(.315,.43,w),k=clamp((X.x-f0)/(f1-f0),0.,1.),F2=.5-max(abs(q2.x-sw.x*k),abs(q2.y-sw.y*k)); // a box you look into: its front edge follows the outline, its back edge the same outline, smaller and deeper. It sways, so the back moves against the front
   vec2 gW=abs(q2.x)>abs(q2.y)?vec2(-sign(q2.x),0.):vec2(0.,-sign(q2.y));
#if RM==4
   if(sl){F2=texture(uFi,vQ[0].xy+(p-2.*sw*k)*.025).x;gW=vec2(dFdx(X.x),-dFdy(X.x));gW/=length(gW)+1e-5;}
#endif
   float fl=0.;if(sl&&vQ[3].x>.0)fl=dot(vQ[2]*exp(-vec4(q2.x+.5,.5-q2.x,q2.y+.5,.5-q2.y)*7.),max(1.-4.*q2.yyxx*q2.yyxx,0.));float a0=abs(X.x-f0),a1=abs(F2-f1),in0=sr(X.x,f0-w1,.5/w1),bk=sr(F2,f1-w1,.5/w1);vec2 s=vec2(q2.x<0.?-1.:1.,q2.y<0.?-1.:1.),A=s*(.5-f0),B=s*(.5-f1)+sw-A,z=q2-A;float t=clamp(dot(z,B)/dot(B,B),0.,1.),a2=length(z-B*t),
    cn=sl?(s.y<0.?(s.x<0.?vQ[1].x:vQ[1].y):(s.x<0.?vQ[1].z:vQ[1].w)):1.; // the edges into the depth stand where the outline has a corner
   vec2 po=q2+vB.xy*(sl?1.:0.);float wk=.5+.5*sin((po.x+po.y*.8)*1.9-bI*1.5708),ru=wk*wk*wk*wk*lf,br=(.88+.50*he+.45*hk)*bo+.75*ru;
   col=c*(.008+.05*dif*(1.-in0))+c*fo(-a0*(X.x<f0?15.:9.))*(.34+.45*he+.4*ru)*bo;
   col+=in0*(1.-bk)*c*(.13+.30*max(-gW.y,0.)+.16*max(gW.x,0.)+.05*max(-gW.x,0.))*(1.-.62*k)*(.9+.5*he+.8*hk)*bo+bk*c*(.004+(.13+.22*hk)*fo(-max(F2-f1,0.)*7.)); // four walls, each in its own light: that makes it deep
   vec3 e=c*1.05+.42;float d1=.030*mix(1.,1.15,w),d0=mix(.040,.050,w),d2=mix(d0,d1,t)*.9;
   col=max(col,e*.62*br*sr(-a1,-d1-w1*.6,1./.018));col=max(col,e*mix(.95,.62,t)*br*cn*sr(-a2,-d2-w1*.6,1./.018));col+=c*(fo(-a1*20.)*.20+fo(-a2*20.)*.22*cn)*in0*br;
   col=max(col,(e+vec3(.30)*sr(-a0,-.022,1./.022))*br*sr(-a0,-d0-w1*.6,1./.018));
   if(sl&&vB.w>1.98){float u=F2-f1,D=vB.w-1.-f1,k3=step(.62,u),at=mix(.42,.82,k3);col+=e*br*w*mix(.30,.13,k3)*sr(D-at,.14,4.)*(sr(-abs(u-at),-mix(.024,.017,k3)-w1*.6,1./.018)+.16*fo(-abs(u-at)*16.));} // very large boxes only: behind the back edge one or two more, ever fainter, so the middle isn't empty
   col+=(c*.8+.35)*fl*.30*in0;
   col=col*(1.+.2*li)+c*.20*li;'''

VQ=""" if(Rm==4){vQ[1]=vec4(1.);if(P5){int dg=int(aM.y+.5)>>2;vec4 dd=(dg&16)>0?vec4(dg&1,(dg>>1)&1,(dg>>2)&1,(dg>>3)&1):vec4(1.);vec4 a=J.xyxy,b=J.zzww;vQ[1]=(1.-a)*(1.-b)+a*b*(1.-dd);vQ[2]=4.*J*(1.-J)*(1.-.6*uCa);vQ[3]=vec4(dot(vQ[2],vec4(1.)));
  float s=aB.z-1.;vQ[0]=vec4((mod(s,16.)*10.+5.)/160.,(floor(mod(s,256.)/16.)*10.+5.)/160.,0.,0.);}
  if(lamp)vQ[0].zw=vec2(sin(T*.62),.7*sin(T*.45+1.))*.055;else vQ[0].z=smoothstep(.93,1.,sin(T*.8+(sl?0.:(aB.x+aB.y*3.)*1.7)));} // which corners the box has; the light where blocks have just met, side by side; where the field stands
"""
def apply(s):
    def sub(s,name,body):
        i=s.index("\n"+name+"='''")+1;j=s.index("'''",i+len(name)+5)+3;return s[:i]+name+"='''"+body+"'''"+s[j:]
    s=sub(s,'BALL',BALL);i=s.index("# worked out once per block");s=s[:i]+"CUBET='''"+BOXO+"'''\n"+s[i:]
    assert s.count("many(CUBET)")==1;s=s.replace("many(CUBET)","CUBET")
    a=" if(Rm==5){vQ[1]=";assert s.count(a)==1;return s.replace(a,VQ+a)
