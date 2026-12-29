#if RM==1
 if(Rm==1){float s=mod(max(aB.z-1.,0.),256.),k=fract(uBt),l9=uLive,j=(sl?1.:.85)*(l9<.4?mix(.12,.45,l9*2.5):mix(.45,1.,l9*1.667-.667)),js=(sl?1.:.85)*(l9<.4?mix(.05,.28,l9*2.5):mix(.28,1.,l9*1.667-.667)),x=max(k-.14,0.),m=mod(floor(aB.x*16.+.5),32.);ivec2 A=ivec2(int(mod(s,10.))*16,144+int(s/10.));
  vQ[2]=vec4(j*hit(k,4.),js*smoothstep(0.,.14,k)*exp(-x*3.6)*(.35+.65*cos(x*6.))*(1.-smoothstep(.88,1.,k))+(1.-l9)*.16*sin(uHp.y*1.3+m),cos(aP.w),sin(aP.w));vQ[1]=vec4(vec2(A),0.,0.); // the kick; the spring in a crown; how far the block is turned (the horizon stays level); where its list of bodies stands
  if(lamp){vQ[0]=vec4(0.,0.,.5,1.+2.*m);if(!sl){float y=fract(uHp.z+m*.29),an=m*2.74+7.854*smoothstep(.28,.98,y)+uHp.y*.5;vQ[3]=vec4(smoothstep(.30,.46,y)*(1.-smoothstep(.80,.94,y)),cos(an),sin(an),0.);}}
  else{if(sl){vQ[0]=texelFetch(uFi,A,0);vQ[3]=texelFetch(uFi,A+ivec2(1,0),0);}else{vQ[0]=vec4(0.,.44,.25,1.+2.*m);vQ[3]=vec4(.82,2.7,1.,0.);}
   float K=uHp.x,f=fract(K);vQ[0].z*=1.+(sl?.17:.13)*vQ[2].x+.025*sin(uHp.y*1.7+m);vQ[1].z=vQ[3].w;vQ[1].w=floor(K)+mix(f,1.-(1.-f)*(1.-f)*(1.-f),.55*l9*l9);}} // the arcs: one sets off on each beat, quickly first (quickly only in psychedelic). uLive: 0 Calm, .4 normal, 1 psychedelic; uHp: how far the arcs, the slow clock and the slipping discs are, kept in step in the page (HL)
#endif
