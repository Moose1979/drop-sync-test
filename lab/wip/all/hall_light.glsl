#if RM==1
#define ECL z9
#define FLE @E
#define FLS @S
uniform sampler2D uPo;uniform vec3 uHp;float gS;vec3 gC,gP;bool gJ;float ss(float a,float b,float x){return sr(x,a,1./(b-a));}
#TONE
// SUNRISE. Half a disc at the bottom, from which an arc of light sets off on every beat and rises to the top. One for a single block, one for a whole patch. e = how far from the edge of the disc, in blocks; while blocks join, the discs flow together in it, and everything else follows from e
vec3 warm(vec2 q,float px){q=vec2(q.x*vQ[2].z-q.y*vQ[2].w,q.x*vQ[2].w+q.y*vQ[2].z);vec4 b=vQ[0];vec2 P=q-b.xy;float r=length(P),e=r-b.z,far=vQ[3].x,Lf=vQ[3].y,g=vQ[1].z,z9=uShow,B=vQ[1].w,k=floor(b.w*.5);
 if(vQ[3].z>1.5){float a=1.;ivec2 A=ivec2(vQ[1].xy);for(int j=1;j<int(vQ[3].z);j++){vec4 c=texelFetch(uFi,A+ivec2(2*j,0),0);a+=fract(c.w*.5)*2.*fo(-clamp((length(q-c.xy)-c.z-e)*7.,-14.,14.));}e-=log(max(a,1.))/7.;}
 vec3 c=vec3(0.);if(z9>0.){ // the sunrise of the show; in play it can't be seen, so it isn't worked out
 float s=max(e,0.)*Lf/far,x=max(1.-s/Lf,0.),u=s-B,n=floor(u+.5),f=u-floor(u),sp=far/Lf,t=P.x/(abs(P.x)+abs(P.y)+.001); // s counts the arcs, f = where between two of them, t = left to right along an arc
 float dr=.5+.35*sin(t*(3.+g*2.)+uHp.y*.8+k*2.1+sin(e*4.-uHp.y*.9)*1.2)+.15*sin(t*9.-uHp.y*1.3+k),hz=fo(-max(e,0.)*(5.6-2.9*g));
 c=BZ+CO*x*x*(.25+1.2*dr)*(.55+.45*g)+GO*hz*hz*(.16+.62*dr+.26*vQ[2].x); // nearly black at the top, warm light over the horizon that drifts
 vec3 rc=mix(GO*.95,CR,x*x*.62);float fa=(.30+.70*x)*min(s*5.,1.),d=min(f,1.-f)*sp,l=sr(.0125+.0045*g-d,-px,1./(2.*px+.010));
 float h=fract(B*.25+n*.375)*3.4-1.7,y=(t-h)*2.4,ra=g*(.25+.75*uLive)*fo(-min(y*y*(y>0.?3.:.9),14.)); // joined: a light races along each arc
 c+=rc*fa*(l*(1.15+1.5*ra)+(f*f*f*f*(.045+.03*g)+fo(-min((f<.5?f:9.)*sp*26.,14.))*.05)*(1.+1.6*ra));
 float D=sr(-e,-px,.5/px);vec3 dc=mix(GO*1.25+CR*.10,CR*1.08,ss(-.05,.75,-P.y/b.z))*(.90+.16*dr+.22*vQ[2].x);c=mix(c,dc,D);}
 if(z9<1.){ // in play: a full block, all of it lit. N9 next to the sun, C9 in the corners, soft bands of L9 that rise, a crisp paler sun S9 with a little shade round it. The four come from the tone in rooms/hall.py
  float o=max(e,0.),q9=min(o/far,1.),K9=vQ[2].x,nb=mix(1.7,3.2,g);
#if FLS==1
  nb=mix(2.,3.+ss(1.9,2.3,far),g);float pf=px*nb/far,b9=B*.625,u9=o/far*nb-b9+pf*.5,f9=fract(u9),A9=1.25,a9=(u9-f9+b9+.5)/nb; // flat: few wide bands with clean edges, two on a single block, three or four on a joined one. Each leaves the sun light and turns into deep copper on its way up
  vec3 k9=mix(mix(G9,D9,clamp((a9-1./nb)*A9,0.,1.)),mix(G9,D9,clamp(a9*A9,0.,1.)),clamp(f9/pf,0.,1.))*(.97+.08*K9);
#else
  float w9=.5+.5*cos(6.28318*(q9*nb-B*.5));w9=w9*w9*(3.-2.*w9); // a band in two beats
  vec3 k9=mix(N9,C9,q9*q9*(1.6-.6*q9))*(mix(.74,.84,g)+.10*K9);k9=mix(k9,mix(L9,N9,q9*.55),w9*mix(.72,.60,g))*(1.-.26*fo(-o*mix(15.,8.,g)));
#endif
  k9=mix(k9,S9*(.97+.10*K9),sr(-e,-px*.5,1./px));c=mix(k9,c,z9);}
 vec3 z=gC-HC;float o=sr(dot(z,z),.03,8.);if(o>0.){float m=max(gC.r,max(gC.g,gC.b));c=mix(c,gC/m*max(c.r-c.b*.55,0.)+c.b*.8,o);} // psychedelic: the same light in the colour of the moment
 return c;}
// total eclipses in one field of light: the crown breathes and springs on the kick, every two bars the black disc slips aside and the diamond runs round the edge. A single block has one; a finished patch has one in its largest square and smaller ones in the rest. The list comes from the pool, two points for each: x and y from the middle of this block, radius, 1 for one that stays (less while it melts into another) + 2 x its own moment; how far the disc has slipped, and which way
vec3 cool(vec2 q,float px){float z9=uShow,cr=0.,hz=0.,fr=0.,rim=0.,mk=1.,ph=0.,di=0.;ivec2 A=ivec2(vQ[1].xy);
 for(int j=0;j<7;j++){vec4 b=gJ?texelFetch(uFi,A+ivec2(2*j,0),0):vQ[0];if(b.z<.02)break;float R=b.z,k=floor(b.w*.5),W=b.w-2.*k;vec2 P=(q-b.xy)/R;float r2=dot(P,P);
#if FLE==1
  if(z9<1.){float r=sqrt(r2),pw=px/R,b9=sr(R,.5,2.),a9=mix(.565,.70,b9)*(1.+mix(.12,.07,b9)*vQ[2].x+.02*sin(uHp.y*1.3)),w9=mix(.062,.056,b9);vec2 z=vec2(0.);float ex=0.; // in play, flat: one clean ring on an even ground. On a joined form the dark disc slips across it now and then, and it is a crescent for a while
   if(gJ){vec4 t=texelFetch(uFi,A+ivec2(2*j+1,0),0);z=t.yz*.25*t.x*b9;ex=t.w;}
   fr+=W*sr(a9+w9-r,-pw*.5,1./pw)*sr(length(P+z)-a9+w9,-pw*.5,1./pw);
   if(ex>0.)fr+=ex*W*(.26*sr(w9*.8-abs(r-a9-.63),-pw*.5,1./pw)+.15*sr(w9*.8-abs(r-a9-1.26),-pw*.5,1./pw));} // what is left of the form carries the same ring again, further out and fainter
#endif
  if(r2<2.25){
  vec3 z=gJ?texelFetch(uFi,A+ivec2(2*j+1,0),0).xyz:vQ[3].xyz;float r=sqrt(r2),pw=px/R,big=sr(R,.5,2.),wi=(1.-ss(1.10,1.5,r))*W,aw=.5/pw,sl=z.x;
  bool sm=!gJ||R<.8;if(z9<1.){sl*=mix(sm?0.:.75,1.,z9); // in play the discs of single blocks stay in the middle and all look the same: one even ring of light, which swells a little on the kick, and a soft light that goes round it, everywhere at the same place
   float q9=1.+.055*vQ[2].x+.02*sin(uHp.y*1.3),r9=r/q9,a9=sm?.565:.535,w9=sm?.060:.034,go=max(r9-a9-w9*.5,0.),t9=dot(P,vec2(cos(uHp.y*.9),sin(uHp.y*.9)))/max(r,.1),cz=(1.-z9)*wi;
#if FLE==0
   if(r9>.40){rim+=cz*(.72+.20*t9+.35*vQ[2].x)*sr(w9-abs(r9-a9),-pw,1./(2.*pw+.02));hz+=cz*(1.-ss(.75,1.5,r))*(fo(-min(go*(sm?5.5:4.2),14.))*(.33+.10*t9+.25*vQ[2].x)+(sm?0.:.04*fo(-go*1.6)));}
#endif
   }
  if(r>.46&&ECL>.01){float wi=wi*ECL;float t=P.y/(abs(P.x)+abs(P.y));t=P.x>0.?t:2.-t;vec2 u=textureLod(uPo,vec2(t*.25+.251953,(mod(k,8.)+(big>.5?8.5:.5))*.0625),0.).xy;float x=max(r-.50,0.),L=u.x*u.x*.5*(.62+gS);
   cr+=wi*fo(-min(x/L,14.))*u.y*2.2*(1.+.55*gS);hz+=wi*fo(-x*4.)*(.05+.12*gS);rim+=wi*sr(mix(.018,.012,big)+.012*gS-abs(r-.508),-pw,1./(2.*pw+.006));}
  if(r<.72){vec2 s=P+z.yz*.17*sl;mk*=mix(1.,sr(length(s)-.488,-pw,aw),min(W*3.,1.));ph+=wi*mix(1.,z9,float(FLE))*sr(.505-r,-pw,aw)*sl;}
  vec2 g=P-z.yz*.48;float gl=dot(g,g),lm=.16+.75*sl;if(gl<lm){g=abs(g);di+=wi*ECL*(1.-gl/lm)*(.45+sl)*(fo(-min(gl*mix(420.,130.,sl),14.))*1.8+fo(-min(sqrt(gl)*mix(13.,6.5,sl),14.))*(.5+.3*sl)+(fo(-min(g.x*5.+g.y*75.,14.))+fo(-min(g.y*5.+g.x*75.,14.)))*.7*(.4+.6*sl));}}
  if(!gJ)break;}
 return (gP*.95+gC*.1)*fr*(1.-z9)+gC*vec3(.002,.004,.006)+gC*(FLE==1?.016*(1.-z9):0.)+(gC*(cr+hz+(gJ&&FLE==0?.022*(1.-z9):0.))+gP*(cr*cr*.42+rim*.9+ph*1.8))*mk+(gP*.9+gC*.3)*di*(.40+.60*uLive)*mix(.62,1.,mk);}
void lamps(bool sl,vec3 c){gJ=sl;gC=c;gP=.42+c*vec3(1.,1.255,.89);gS=vQ[2].y;}
#endif
