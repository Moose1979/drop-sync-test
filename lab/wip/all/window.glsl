vec2 u=p*.5/(1.+.02*K),a9=abs(u)-.315;vec4 X=vec4(.135-length(max(a9,0.))-min(max(a9.x,a9.y),0.),0.,0.,0.);
#if RM==1
   if(sl)X=texture(uFi,vQ[0].xy+p*.025);
#endif
   sp*=sl?0.:.3;float w=X.z,et=X.y,bo=lf<.9?1.5:1.,w1=px*.5,e=X.x+.010*et*w; // a window full of daylight, edge to edge; e = how deep inside its rim
   vec2 hs=vQ[1].xy,P=p*.5+vQ[1].zw,b=vec2(9.);float ph=vQ[2].w*1.6,mn=min(hs.x,hs.y),bar=0.;
   if(w<1.){b=vec2(abs(u.x),abs(abs(u.y)-.15));float m=1.-sr(w,.0,2.8),bw=.018*m;bar=max(sr(-b.x,-bw-w1,1./(.012+w1)),sr(-b.y,-bw-w1,1./(.012+w1)))*m;} // the bars of a single block get thin and go
   if(w>0.){vec2 a=(P/hs*.5+.5)*vQ[0].zw,k=clamp(floor(a+.5),vec2(1.),vQ[0].zw-1.);b=abs(a-k)*2.*hs/vQ[0].zw;float bw=.022+.012*mn,g=sr(w,.04,2.)*1.15,g2=sr(w,.38,2.1)*1.15;vec2 q8=abs(P/hs);bar=max(bar,max(sr(-b.x,-bw-w1,1./(.014+w1))*sr(g-q8.y,0.,8.),sr(-b.y,-bw-w1,1./(.014+w1))*sr(g2-q8.x,0.,8.)));} // those of the whole window shoot out from the middle, first the upright, then those across
   float s1=.46,s2=.36*max(hs.x,hs.y)+.34*mn,v9=sr(w,0.,3.2);
   vec2 S=vec2(.42*sin(T*.45+ph*(1.-v9)),-.10+.30*cos(T*.31+ph*(1.-v9)));vec2 z1=(u-S*.45)/s1,z2=(P-S*hs)/s2;float d1=dot(z1,z1),d2=dot(z2,z2),sun=mix(exp(-d1*1.3),exp(-d2*1.25),v9); // the sun moves behind the glass, one for the whole window
   vec3 fw=vec3(.5);
#if RM==1
   fw=texture(uFl,(sl?P*.40:u*.7+ph)*.25).xyz; // haze that drifts through the light
#endif
   float sx=mix((u.x*.92-u.y*.40)/s1,(P.x*.92-P.y*.40)/s2,v9),sh=.5+.30*sin(sx*4.2+T*.40)+.20*sin(sx*7.7-T*.27+1.+fw.x*2.); // soft shafts, falling at a slant
   float dp=sr(e,-.02,1./mix(.26,.42,w)),lv=(.02+.84*sun*(.58+.62*sh)+.20*sh*sr(sun,.02,2.)+.20*(fw.x-.5))*(.30+.70*dp)+.12*dp+.08*K+.24*max(et,0.);
   vec3 li=mix(c*vec3(.55,.40,.5),c*vec3(.98,1.15,1.),sr(lv,.0,3.4));li=mix(li,vQ[2].rgb,sr(lv,.16,2.6));li=mix(li,vQ[3].rgb,sr(lv,.46,1.45));li*=(.84+.24*he+.20*hk)*bo;
   li=mix(li,c*vec3(.20,.16,.3)*bo+vQ[2].rgb*.42*sr(lv,.45,1.5),bar*.90*sr(e,.0,30.));li+=vQ[2].rgb*.16*sr(-min(b.x,b.y),-.085,20.)*(1.-bar)*sun*w; // the bars; close to the sun the light creeps round them
   col=c*.10;col=mix(col,li,sr(e,-w1,.5/w1));
   col+=(vQ[2].rgb*.65+vec3(.06))*sr(-abs(e-.018),-.022-w1*.5,1./.018)*(.50+.40*he+.6*max(et,0.))*bo; // the edge of the glass
