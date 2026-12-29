#if RM==1
uniform sampler2D uPo;uniform vec3 uHp;float gS;vec3 gC,gP;bool gJ;float ss(float a,float b,float x){return sr(x,a,1./(b-a));}
#TONE
// SUNRISE. Half a disc at the bottom, from which an arc of light sets off on every beat and rises to the top. One for a single block, one for a whole patch. e = how far from the edge of the disc, in blocks; while blocks join, the discs flow together in it, and everything else follows from e
vec3 warm(vec2 q,float px){q=vec2(q.x*vQ[2].z-q.y*vQ[2].w,q.x*vQ[2].w+q.y*vQ[2].z);vec4 b=vQ[0];vec2 P=q-b.xy;float r=length(P),e=r-b.z,far=vQ[3].x,Lf=vQ[3].y,g=vQ[1].z,B=vQ[1].w,k=floor(b.w*.5);
 if(vQ[3].z>1.5){float a=1.;ivec2 A=ivec2(vQ[1].xy);for(int j=1;j<int(vQ[3].z);j++){vec4 c=texelFetch(uFi,A+ivec2(2*j,0),0);a+=fract(c.w*.5)*2.*fo(-clamp((length(q-c.xy)-c.z-e)*7.,-14.,14.));}e-=log(max(a,1.))/7.;}
 float s=max(e,0.)*Lf/far,x=max(1.-s/Lf,0.),u=s-B,n=floor(u+.5),f=u-floor(u),sp=far/Lf,t=P.x/(abs(P.x)+abs(P.y)+.001); // s counts the arcs, f = where between two of them, t = left to right along an arc
 float dr=.5+.35*sin(t*(3.+g*2.)+uHp.y*.8+k*2.1+sin(e*4.-uHp.y*.9)*1.2)+.15*sin(t*9.-uHp.y*1.3+k),hz=fo(-max(e,0.)*(5.6-2.9*g));
 vec3 c=BZ+CO*x*x*(.25+1.2*dr)*(.55+.45*g)+GO*hz*hz*(.16+.62*dr+.26*vQ[2].x); // nearly black at the top, warm light over the horizon that drifts
 vec3 rc=mix(GO*.95,CR,x*x*.62);float fa=(.30+.70*x)*min(s*5.,1.),d=min(f,1.-f)*sp,l=sr(.0125+.0045*g-d,-px,1./(2.*px+.010));
 float h=fract(B*.25+n*.375)*3.4-1.7,y=(t-h)*2.4,ra=g*(.25+.75*uLive)*fo(-min(y*y*(y>0.?3.:.9),14.)); // joined: a light races along each arc
 c+=rc*fa*(l*(1.15+1.5*ra)+(f*f*f*f*(.045+.03*g)+fo(-min((f<.5?f:9.)*sp*26.,14.))*.05)*(1.+1.6*ra));
 float D=sr(-e,-px,.5/px);vec3 dc=mix(GO*1.25+CR*.10,CR*1.08,ss(-.05,.75,-P.y/b.z))*(.90+.16*dr+.22*vQ[2].x);c=mix(c,dc,D);
 vec3 z=gC-HC;float o=sr(dot(z,z),.03,8.);if(o>0.){float m=max(gC.r,max(gC.g,gC.b));c=mix(c,gC/m*max(c.r-c.b*.55,0.)+c.b*.8,o);} // psychedelic: the same light in the colour of the moment
 return c;}
// total eclipses in one field of light: the crown breathes and springs on the kick, every two bars the black disc slips aside and the diamond runs round the edge. A single block has one; a finished patch has one in its largest square and smaller ones in the rest. The list comes from the pool, two points for each: x and y from the middle of this block, radius, 1 for one that stays (less while it melts into another) + 2 x its own moment; how far the disc has slipped, and which way
vec3 cool(vec2 q,float px){float cr=0.,hz=0.,rim=0.,mk=1.,ph=0.,di=0.;ivec2 A=ivec2(vQ[1].xy);
 for(int j=0;j<7;j++){vec4 b=gJ?texelFetch(uFi,A+ivec2(2*j,0),0):vQ[0];if(b.z<.02)break;float R=b.z,k=floor(b.w*.5),W=b.w-2.*k;vec2 P=(q-b.xy)/R;float r2=dot(P,P);if(r2<2.25){
  vec3 z=gJ?texelFetch(uFi,A+ivec2(2*j+1,0),0).xyz:vQ[3].xyz;float r=sqrt(r2),pw=px/R,big=sr(R,.5,2.),wi=(1.-ss(1.10,1.5,r))*W,aw=.5/pw,sl=z.x;
  if(r>.46){float t=P.y/(abs(P.x)+abs(P.y));t=P.x>0.?t:2.-t;vec2 u=textureLod(uPo,vec2(t*.25+.251953,(mod(k,8.)+(big>.5?8.5:.5))*.0625),0.).xy;float x=max(r-.50,0.),L=u.x*u.x*.5*(.62+gS);
   cr+=wi*fo(-min(x/L,14.))*u.y*2.2*(1.+.55*gS);hz+=wi*fo(-x*4.)*(.05+.12*gS);rim+=wi*sr(mix(.018,.012,big)+.012*gS-abs(r-.508),-pw,1./(2.*pw+.006));}
  if(r<.72){vec2 s=P+z.yz*.17*sl;mk*=mix(1.,sr(length(s)-.488,-pw,aw),min(W*3.,1.));ph+=wi*sr(.505-r,-pw,aw)*sl;}
  vec2 g=P-z.yz*.48;float gl=dot(g,g),lm=.16+.75*sl;if(gl<lm){g=abs(g);di+=wi*(1.-gl/lm)*(.45+sl)*(fo(-min(gl*mix(420.,130.,sl),14.))*1.8+fo(-min(sqrt(gl)*mix(13.,6.5,sl),14.))*(.5+.3*sl)+(fo(-min(g.x*5.+g.y*75.,14.))+fo(-min(g.y*5.+g.x*75.,14.)))*.7*(.4+.6*sl));}}
  if(!gJ)break;}
 return gC*vec3(.002,.004,.006)+(gC*(cr+hz)+gP*(cr*cr*.42+rim*.9+ph*1.8))*mk+(gP*.9+gC*.3)*di*(.40+.60*uLive)*mix(.62,1.,mk);}
void lamps(bool sl,vec3 c){gJ=sl;gC=c;gP=.42+c*vec3(1.,1.255,.89);gS=vQ[2].y;}
#endif
