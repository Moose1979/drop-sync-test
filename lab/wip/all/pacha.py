# Pacha: LIQUID THAT FLOWS TOGETHER. One picture for the single block and the finished patch: both are drawn from the depth inside a shape (e, in blocks). Single = the hexagon, worked out here; patch = from the small texture that pool.js fills
s=open('../port2/life.py').read()
def sub(name,body):
    global s
    i=s.index("\n"+name+"='''")+1;j=s.index("'''",i+len(name)+5)+3;s=s[:i]+name+"='''"+body+"'''"+s[j:]
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
FIELD='''vec4 X=vec4(%s-hx(p*.5/(1.+.03*K)),0.,0.,0.);
#if RM==5
   if(sl)X=texture(uFi,vQ[0].xy+p*.025); // 4 points a unit, 160 points in all
#endif
   if(sl)sp=0.;float w=X.z,et=clamp(X.y,-.6,.7),bo=lf<.9?1.65:1.,w1=px*.5,cg=0.,nb=1.;if(sl){cg=clamp(w*.5-.5,0.,1.);w=sr(w,0.,4.);nb=1.-.60*fo(-sx*sx*2.2);if(sx>-1.)cg*=sr(sx,.0,.9);} // cg = the clearing light has been here; nb: right beside it the form holds back, or the two together burn to white
'''
# what the light has caught stays brighter, and one ripple runs from the beam down into the shape (rp, at depth e). Outside a finished form there is no glass left: it goes as the blocks join (in_)
RIP='''float rp=0.;if(cg>0.){float r_=(e+.06-sx*.36)*12.;rp=cg*fo(-r_*r_)*sr(sx,.1,3.)*sr(sx,2.8,-.7);}
   if(sl)in_*=mix(1.,sr(X.x,-.13,1./.12),w);'''
sub('LIQUID',FIELD%'.365'+'''float e=X.x-.02+.010*et*w; // a pool of glowing honey; e = how deep inside its rim
   vec3 fw=vec3(.5);
#if RM==5
   fw=texture(uFl,(p*mix(.75,.5,X.w)+vB.xy+vQ[0].zw*step(X.w,.5))*.25).xyz;fw=mix(vec3(.66,.5,.4),fw,abs(1.-2.*X.w)); // the currents: drawn once a frame for all of them. x = thick or thin, y = its slope towards the light, z = where light gathers
#endif
   '''+RIP+'''
   vec2 gW=vec2(dFdx(X.x),-dFdy(X.x));float wl=dot(gW,vec2(-.35,-.94))/max(length(gW),w1*.7),in2=sr(e,-w1,.5/w1); // wl: 1 = the upper wall, which looks away from the light below
   // finished: three soft terraces that follow the outline, each deeper in colour, down to a bright heart that the kick pushes outwards; the currents bend their edges. Single: one bevel around a round heart
   float a=clamp((e+w*(.085*(fw.x-.5)+.035*et))*8.33-.5,0.,2.999),f=floor(a),u=sr(a-f,.18,1./.64),s=f+u,eg=4.*u*(1.-u),co=clamp((e+.09*hk+.06*(fw.z-.4)-.34)/max(vB.w-1.40,.2),0.,1.),
    lv=mix(.40+.62*fo(-dot(p,p)*7.)*(1.+.35*K)-.20*sr(-abs(e-.085),-.075,1./.045),.98-.33*s+co*(1.25+.30*hk)+.12*(fw.x-.5),w)+.10*(fw.y-.5)+.22*et;
   vec3 li=mix(c*vec3(.42,.21,.17),c*vec3(.88,.80,.8),sr(lv,.0,1.25));li=mix(li,vQ[1].rgb*1.12,sr(lv,.45,1./.9));
   float ew=fo(-max(e,0.)*11.);li*=(.80+.26*he+.16*hk)*bo*(1.-wl*mix(.16,.26*eg,w)-.38*max(wl,0.)*ew);li+=vQ[1].rgb*.34*max(-wl,0.)*ew*bo; // every step down is in shade above and catches the light below
   li*=1.-mix(.60,.45,w)*sr(-abs(e-.040),-.034-w1,1./.026); // the honey stops short of the rim
   li=li*nb*(1.+.50*cg)+vQ[1].rgb*.55*rp;
   col=c*(.085+.10*dif)+c*fo(min(e,0.)*11.)*(.15+.22*he)*bo; // the ground around it: the same colour, quiet
   col=mix(col,li,in2);col+=(c*.85+vQ[1].rgb*.42*(1.-.45*wl))*sr(-abs(e),-.030-w1*.5,1./.020)*(mix(.62,.80,w)+.42*he+.4*max(et,0.))*bo;''') # the rim
sub('CELL',FIELD%'.355'+'''float e=X.x-.045+.02*et*w,l=abs(e); // a ring of light around the dark; e = how deep inside the ring
   '''+RIP+'''
   col=c*(.020+.05*dif)+uRoom*.015*(1.-h)+c*.055*w;
   float br=(.92+.62*he+.6*max(et,0.))*bo;
   col+=c*fo(-l*(e<0.?14.:8.5))*(.62+.75*he)*bo*(1.-.55*w); // its light, further down the walls than out over the glass
   if(w>0.&&e>0.){float r_=max(1.-e/max(vB.w-1.045,.3),0.),z=log2(max(r_,.02))*1.02+bI*.125,s9=abs(fract(z)-.5)*2.,m9=mod(floor(z+.5),3.),pw=px*.5*1.47/max(r_*(vB.w-1.),.05),pu=(1.-r_-KP*1.5)*4.; // at most three wide bands that sink into the dark, each narrower than the one before, one new colour in two bars; the kick sends a light in through them
    pu=fo(-pu*pu)*sr(1.5-KP*1.5,0.,2.)*am;
    vec3 cb=m9<.5?c*1.05+.05:m9<1.5?vQ[2].rgb:vQ[3].rgb;float bd=sr(s9,.46-pw*2.,1./(.08+pw*4.));
    col+=w*nb*(cb*bd*(.80+.45*K+1.1*pu+.5*max(et,0.)+.55*cg+1.3*rp)+c*(.10+.25*pu+.12*cg+.3*rp))*pow(r_,1.25)*sr(r_,.11,4.5)*sr(e,.045,1./.05);}
   float x=KP*2.4,rn=(e-x*.12)/.045;col+=c*fo(-rn*rn)*sr(1.-x,0.,1.6)*am*.3*(1.-w)*step(0.,e);
   col+=((c*1.05+.52)*sr(-l,-.064-w1*.4,1./.030)+vec3(.42)*sr(-l,-.030,1./.028))*br;''')
rep("vec2 lo=-.9-.7*J.xz","bool P5=aM.z>4.5&&aS.w>.5&&aC.w<1.5;if(P5)J=vec4(mod(aE.x,256.),floor(aE.x/256.),mod(aE.y,256.),floor(aE.y/256.))/255.;if(RM==5)J=min(J*3.,1.);vec2 lo=-.9-.7*J.xz") # Pacha: the glass closes up between two blocks as they join
i=s.index(" if(Rm==5&&!lamp)");j=s.index("'''\nVR=")
s=s[:i]+''' if(Rm==5){vQ[1]=vec4(c_*vec3(1.34,1.22,1.)+vec3(.02,.02,.010),0.);vQ[2]=vec4(max(hue(c_,.62),0.)*.95+vec3(.10,.0,.05),0.);vQ[3]=vec4(max(hue(c_,-.30),0.)*.85+vec3(.0,.04,.05),0.); // gold: its light; violet: the pink and the blue of the room's screen
  if(P5){float s=aB.z-1.,a=mod(s,256.);s=floor(s/256.);vQ[0]=vec4((mod(a,16.)*10.+5.)/160.,(floor(a/16.)*10.+5.)/160.,mod(s,64.)/16.-2.,floor(s/64.)/16.-2.);}} // where the block's field stands, and how far its flow still is from the common one
'''+s[j:]
# slow currents and a hexagonal net of light, both bent by the same swirl
i=s.index("HEAD=ns['HEAD']")
rep("float hit(float x,float d){return smoothstep(0.,.10,x)*exp(-max(x-.1,0.)*d)*smoothstep(1.,.86,x);} // up fast","""
#if RM==5
uniform highp sampler2D uFi;uniform sampler2D uFl;
#endif
float hit(float x,float d){return smoothstep(0.,.10,x)*exp(-max(x-.1,0.)*d)*smoothstep(1.,.86,x);} // up fast""")
open('life.py','w').write(s)
