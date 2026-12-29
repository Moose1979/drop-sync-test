vec4 X=vec4(0.,0.,0.,1.);sp=0.;
#if RM==1
   lamps(sl,c);float bo=lf<.9?1.62:1.,b9=lf<.9?mix(2.05,1.62,uShow):1.;col=warm(p*.5,px*.5)*(1.-(1.-uShow)*((FLS==1?0.:.16*fo(min(d,0.)*9.))+.58*sr(sx,-.25,4.)*sr(1.45-sx,0.,2.2)))*b9*(sl?1.06:.96+.08*he)+(GO*.75+CO*.3)*sr(-abs(d+.055),-.022-px*.5,1./(.020+px*.5))*(sl?.45+.3*hk:.26)*bo;if(FLS==1){sw*=uShow;up*=uShow;}
#endif
