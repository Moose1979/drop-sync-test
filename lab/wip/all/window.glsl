vec2 u=p*.5/(1.+.02*K);vec4 X=vec4(0.);if(!sl){vec2 a9=abs(u)-.315;X.x=.135-length(max(a9,0.))-min(max(a9.x,a9.y),0.);}
#if RM==1
   else X=texture(uFi,vQ[0].xy+p*.025);
#endif
   sp*=sl?0.:.3;bool one=sl;float bo=lf<.9?1.28:1.,w1=px*.5,e=X.x+.010*X.y,fl=X.w; // a window full of daylight, edge to edge; e = how deep inside its rim; fl = the light that floods over a seam the moment blocks touch, and behind whose front the bars of the whole window stand
   vec2 hs=one?vQ[1].xy:vec2(.45),P=one?p*.5+vQ[1].zw:u,of=one?vQ[0].zw:vec2(0.),S=vE4.zw*hs;float mb=sl?X.z:1.,mn=min(hs.x,hs.y),is=1./(.32*max(hs.x,hs.y)+.36*mn+.05),bw=one?.015+.009*mn:.016;
   vec2 z=(P-S)*is;float fw=.5; // the sun, one for the whole window
#if RM==1
   fw=texture(uFl,(sl?P*.10:u*.17+vQ[2].w*.25)).x; // haze that drifts through the light
#endif
   float ac=z.x*.88-z.y*.47,al2=z.x*.47+z.y*.88,sun=fo(-min(dot(z,z)*1.5,12.)),sh=sr(sin(ac*5.2+T*.35)+.55*sin(ac*9.1-T*.24+fw*2.),-.35,.72)*fo(-min(ac*ac*.55+al2*al2*(al2>0.?.16:1.2),12.)); // soft shafts, falling at a slant from the sun
   float dp=sr(e,-.02,one?1./min(.46,.30+.16*mn):4.2),lv=(.92*sun+.40*sh+.24*(fw-.45))*(.18+.82*dp)+.10*dp+.06*K;
   vec3 li=mix(c*vec3(.50,.27,.35),c*vec3(.95,.92,1.),sr(lv,-.02,3.));li=mix(li,vQ[2].rgb,sr(lv,.22,2.6));li=mix(li,vQ[3].rgb,sr(lv,.50,1.65));
   vec2 v=P,b;v=vec2(P.x<0.?-1.:1.,P.y<0.?-1.:1.)*(abs(P)-of);b=abs(v);vec2 m9=vec2(sr(-b.x,-bw-w1,1./(.007+w1)),sr(-b.y,-bw-w1,1./(.007+w1)));if(sl)m9*=X.z;float bar=max(m9.x,m9.y);
   vec2 g=step(0.,v*(S-P+v))*vec2(sr(-abs(b.x-bw-.004),-.012-w1,1./(.010+w1)),sr(-abs(b.y-bw-.004),-.012-w1,1./(.010+w1))); // thin bars, dark like iron, with a light edge where they face the sun
   li=mix(li,c*vec3(.085,.06,.10)+vQ[2].rgb*.05,bar*.93);li+=vQ[2].rgb*max(g.x*(1.-m9.y),g.y*(1.-m9.x))*(.16+.55*sr(lv,.05,2.))*mb;
   li=mix(li,mix(vQ[2].rgb*1.1,vQ[3].rgb,.10+.80*sr(lv,-.02,1.7)),fl*(.22+.78*sr(e,0.,4.)));li*=(.86+.22*he+.18*hk)*bo;
   vec2 gW=vec2(dFdx(e),-dFdy(e));float up9=.5+.5*dot(gW*inversesqrt(dot(gW,gW)+1e-9),vec2(.35,.94)),bv=1.-sr(e,.052,1./(.014+w1)); // a bevel all round, 6% of a block: its upper side catches the light, the lower one lies in shade
   li=mix(li,(c*vec3(.42,.28,.4)+vQ[2].rgb*(.10+.75*up9*up9))*(.8+.3*he)*bo,bv*(.80-.3*fl))*(1.-.42*sr(-abs(e-.066),-.012-w1,1./(.010+w1)));
   col=mix(c*.10,li,sr(e,-w1,.5/w1))+(vQ[2].rgb*.62+.05)*sr(-abs(e-.010),-.014-w1*.5,1./(.012+w1))*(.46+.40*he+.5*fl)*bo; // the edge of the glass
