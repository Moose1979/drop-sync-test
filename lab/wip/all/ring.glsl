vec2 u=p*.5/(1.+.03*K);float ul=length(u);vec4 X=vec4(.36-ul,0.,0.,0.);
#if RM==1
   if(sl)X=texture(uFi,vQ[0].xy+p*.025);
#endif
   if(sl)sp=0.;float w=X.z,et=X.y,bo=lf<.9?1.6:1.,w1=px*.5,e=X.x-.045+.02*et*w,l=abs(e); // a thick ring of light around the dark; e = how deep inside it
   vec2 P=sl?p*.5+vec2(vQ[0].z,vB.y):u;float an=atan(P.y,P.x)*.15915,a1=atan(u.y,u.x)*.15915,rn=fract(an-bI*.25),r1=fract(a1-bI*.25),ru=mix(exp(-(1.-r1)*4.5)*sr(1.-r1,0.,20.),exp(-(1.-rn)*4.5)*sr(1.-rn,0.,20.),w)*am; // a light runs round it, once in four beats
   col=c*(.012+.05*dif)+uRoom*.010*(1.-h)+c*.018*w;float br=(.86+.50*he+.7*max(et,0.))*bo;
   col+=c*exp(-l*(e<0.?13.:mix(13.,9.,w)))*(.40+.50*he+.8*ru)*bo*(1.-.35*w);
   if(w<1.){float l2=abs(length(u-vec2(0.,.020))-.180);col+=c*sr(-l2,-.030,45.)*.16*step(0.,e)*(1.-sr(w,0.,4.))*bo;} // a second ring, deep down
   if(w>0.&&e>0.){float I=vB.w-1.045,R9=vQ[0].w,pw=length(P)/R9,q9=1.-KP*1.35;vec3 n9=vec3(0.); // inside: the light of the rim goes down the walls in two steps; in the middle hang two rings, each leaning its own way, and at the very end the hall's pale disc
    float o9=sr(pw,.72,2.6),c1=abs(e-.20*min(I,1.3)),c2=abs(e-.44*min(I,1.3)),c3=abs(e-.70*I),pu=exp(-pow((min(pw,1.2)-q9*1.1)*4.,2.))*sr(KP,0.,8.)*sr(1.-KP,0.,3.)*am;
    n9+=c*(sr(-c1,-.030-w1,1./(.030+w1))*(.42+.30*o9+.5*pu+.7*ru)+sr(-c2,-.022-w1,1./(.026+w1))*o9*(.62+.5*pu+.7*exp(-rn*4.)*am)+sr(-c3,-.018-w1,1./(.024+w1))*o9*(.50+.6*pu))+(c*.55+.10)*exp(-max(1.-e/I,0.)*7.)*o9*(.55+.35*hk);
    for(int i=0;i<2;i++){vec4 g9=vQ[1+i];vec2 s=vec2(dot(P,g9.xy),dot(P,vec2(-g9.y,g9.x)))/g9.w;float t2=s.y*g9.z;vec2 k9=vec2(s.x,t2*g9.z);float m1=length(vec2(s.x,t2)),dd=abs(m1*(m1-1.)/(length(k9)+.001))*g9.w,fr=.5+.5*t2/max(m1,.01),wd=R9*mix(.026,.066,fr)*(1.-.12*float(i)),
      r2=fract((i==0?an:-an)-bI*.25+.4*float(i)),u2=exp(-(1.-r2)*3.8)*sr(1.-r2,0.,20.)*am; // the near side thick and bright, the far side thin
     n9=mix(n9,vec3(0.),sr(-dd,-wd*1.9-w1,1./wd)*.6);n9+=(c*(1.02-.18*float(i))+vec3(.10,.17,.17))*sr(-dd,-wd-w1,1./(wd*.7+w1))*(.52+.60*fr+.9*u2+.7*pu)+vec3(.34,.36,.35)*sr(-dd,-wd*.5,1./(wd*.5))*(.25+fr+u2)+c*exp(-dd/R9*8.)*(.13+.18*fr+.35*u2);}
    float hd=hit(fract(KP+.35),3.)*am;n9+=vQ[3].rgb*sr(-pw,-.135-w1/R9,1./(.05+w1/R9))*(.85+.5*hd)+(c*.6+.10)*exp(-max(pw-.11,0.)*7.)*(.42+.35*hd);
    col+=w*n9*sr(e,.05,1./.06)*bo;}
   float x=KP*2.4,q8=(e-x*.12)/.045;col+=c*exp(-q8*q8)*sr(1.-x,0.,1.6)*am*.3*(1.-w)*step(0.,e);
   vec3 rc=c*1.05+vec3(.12,.17,.17);col=mix(col,rc*br*(.80+.5*ru),sr(-l,-.066-w1*.4,1./.024));col+=(vec3(.60)+.5*ru)*sr(-abs(e+.006),-.034,1./.030)*br*(.62+.7*ru);
