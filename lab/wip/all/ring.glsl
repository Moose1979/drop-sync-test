vec2 u=p*.5/(1.+.03*K);vec4 X=vec4(0.);if(!sl)X.x=.36-length(u);
#if RM==1
   else X=texture(uFi,vQ[0].xy+p*.025);
#endif
   if(sl)sp=0.;float w=X.z,et=X.y,bo=lf<.9?1.6:1.,w1=px*.5,e=X.x-.045+.02*et*w,l=abs(e); // a thick ring of light around the dark; e = how deep inside it
   vec2 P=sl?p*.5+vec2(vQ[0].z,vB.y):u,D=w>.5?P:u;float ru=fo(-min((1.-dot(D,vE4.zw)*inversesqrt(dot(D,D)+1e-5))*2.6,12.))*am; // a light runs round it, once in four beats
   col=c*(.012+.05*dif*(1.-w)+.012*w)+uRoom*.010*(1.-h);float br=(.86+.50*he+.7*max(et,0.))*bo;
   col+=c*fo(-l*(e<0.?13.:mix(13.,10.,w)))*(.40+.50*he+.6*ru)*bo*(1.-.35*w);
   if(w<.25){float l2=abs(length(u-vec2(0.,.020))-.180);col+=c*sr(-l2,-.030,45.)*.16*step(0.,e)*(1.-w*4.)*bo;} // a second ring, deep down
   if(w>0.&&e>0.){float I=vB.w-1.045,dq=min(e/I,1.),iR=vQ[0].w,W1=w1*iR,pu=fo(-min(pow((dq-KP*1.5)*4.,2.),12.))*sr(1.5-KP*1.5,0.,2.)*am; // inside: its light goes down the walls in two steps; at the very end only a wide soft breath of it
    vec2 Q=P*iR;float o9=sr(dot(Q,Q),.70,3.),c1=abs(e-.19*min(I,1.2)),c2=abs(e-.36*min(I,1.));
    vec3 n9=c*(sr(-c1,-.028-w1,1./(.028+w1))*o9*(.50+.4*pu+.5*ru)+sr(-c2,-.020-w1,1./(.024+w1))*o9*(.34+.4*pu)+dq*dq*(.07+.04*sin(bI*.7854)+.10*pu));
    if(dot(Q,Q)<1.)for(int i=0;i<3;i++){vec4 g=vQ[1+i];vec2 s=vec2(dot(Q,g.xy)-g.z,dot(Q,vec2(-g.y,g.x))-g.w);float f=float(i),a=.755-.20*f,ia=1./a,t=s.y*1.33;s.x*=ia;t*=ia;float m2=dot(vec2(s.x,t),vec2(s.x,t));if(m2<3.2){ // three rings, one under another, each smaller and fainter
     float m1=sqrt(m2),dd=abs(m1*(m1-1.))*a*inversesqrt(s.x*s.x+t*t*1.77+1e-5),fr=.5+.5*t/max(m1,.1),wd=(.020+.046*fr)*(1.-.18*f)+.004,hi=i==0?hk:i==1?vB.x:vB.z; // the near side thick, the far side thin
     n9+=((c*1.05+vec3(.10,.17,.17))*sr(-dd,-wd-W1,1./(wd*.7+W1))*(.40+.75*fr+.7*hi)+vec3(.36,.38,.37)*sr(-dd,-wd*.55,1./(wd*.5))*(.35+fr+hi)+c*fo(-dd*9.)*(.16+.14*fr+.25*hi))*(1.-.29*f);}}
    col+=w*n9*sr(e,.05,1./.06)*bo;}
   if(w<1.){float x=KP*2.4,q8=(e-x*.12)/.045;col+=c*fo(-min(q8*q8,12.))*sr(1.-x,0.,1.6)*am*.3*(1.-w)*step(0.,e);}
   vec3 rc=c*1.05+vec3(.12,.17,.17);col=mix(col,rc*br*(.80+.5*ru),sr(-l,-.066-w1*.4,1./.024));col+=(vec3(.60)+.5*ru)*sr(-abs(e+.006),-.034,1./.030)*br*(.62+.7*ru);
   if(w>0.&&e<-.05){float q7=w*sr(-e,.05,9.);col+=c*fo(-l*5.)*.95*q7*bo-(c*.85+.32)*fo(-abs(d+.045)*(27.-9.*uK))*(.26+.25*uK)*q7;in_*=1.-.75*q7;} // no glass outside a finished ring, only its light
