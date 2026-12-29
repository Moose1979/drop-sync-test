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
   if(sl)sp=0.;float w=X.z,et=X.y,bo=lf<.9?1.65:1.,w1=px*.5;'''
sub('LIQUID',FIELD%'.365'+'''float e=X.x-.02+.010*et*w; // a vessel of glowing honey; e = how deep inside its rim
   vec3 fw=vec3(.5);
#if RM==5
   fw=texture(uFl,(p*mix(.75,.5,X.w)+vB.xy+vQ[0].zw*step(X.w,.5))*.25).xyz;fw=mix(vec3(.66,.5,.4),fw,abs(1.-2.*X.w)); // the currents: drawn once a frame for all of them. x = thick or thin, y = its slope towards the light, z = where light gathers
#endif
   vec2 gW=vec2(dFdx(X.x),-dFdy(X.x));gW/=length(gW)+1e-5;float wl=dot(gW,vec2(-.35,-.94)),in2=sr(e,-w1,.5/w1),dp=1.-exp(-max(e,0.)*mix(7.,4.5,w)); // wl: 1 = the upper wall, which looks away from the light below
   float ht_=sr(e,0.,1./mix(.36,max(vB.w-1.06,.3),w)),lv=-.06+.42*fw.x+.50*ht_+.34*fw.z*(.4+.6*ht_)+.26*min(et,.8)+.06*K; // the heart glows, the honey gets deeper towards the rim
   vec3 li=mix(c*vec3(.42,.33,.3),c*vec3(.86,.80,.8),sr(lv,.0,2.));li=mix(li,vQ[1].rgb*1.12,sr(lv,.38,1.7));li*=1.+.22*(fw.y-.5);li+=vQ[1].rgb*.9*max(et-.35,0.);
   li*=(.80+.26*he+.16*hk)*bo*(1.-.45*max(wl,0.)*exp(-max(e,0.)*mix(9.,4.,w)));li+=vQ[1].rgb*.40*max(-wl,0.)*exp(-max(e,0.)*mix(11.,5.,w))*bo; // shade under the upper rim, light on the lower wall
   li*=1.-.60*sr(-abs(e-.040),-.034-w1,1./.026); // the honey stops short of the rim
   col=c*(.085+.10*dif)+c*exp(min(e,0.)*11.)*(.15+.22*he)*bo; // the ground around it: the same colour, quiet
   col=mix(col,li,in2);col+=(c*.85+vQ[1].rgb*.42*(1.-.45*wl))*sr(-abs(e),-.030-w1*.5,1./.020)*(.62+.42*he+.5*max(et,0.))*bo;''') # the rim
sub('CELL',FIELD%'.355'+'''float e=X.x-.045+.02*et*w,l=abs(e); // a ring of light around the dark; e = how deep inside the ring
   col=c*(.020+.05*dif)+uRoom*.015*(1.-h)+c*.055*w;
   float br=(.92+.62*he+.75*max(et,0.))*bo;
   col+=c*exp(-l*(e<0.?14.:8.5))*(.62+.75*he)*bo*(1.-.55*w); // its light, further down the walls than out over the glass
   if(w>0.&&e>0.){float r_=max(1.-e/(vB.w-1.045),0.),z=log2(max(r_,.02))*1.35+bI*.5,s9=abs(fract(z)-.5)*2.,m9=mod(floor(z+.5),3.),pw=px*.5*1.95/max(r_*(vB.w-1.),.05),pu=exp(-pow((1.-r_-KP*1.5)*4.,2.))*sr(1.5-KP*1.5,0.,2.)*am; // wide bands that sink into the dark, each narrower than the one before; the kick sends a light in through them
    vec3 cb=m9<.5?c*1.05+.05:m9<1.5?vQ[2].rgb:vQ[3].rgb;float bd=sr(s9,.50-pw*2.,1./(.06+pw*4.));
    col+=w*(cb*bd*(.80+.45*K+1.5*pu+.8*max(et,0.))+c*(.10+.25*pu))*pow(r_,1.25)*sr(r_,.10,3.2)*sr(e,.045,1./.05);}
   float x=KP*2.4,rn=(e-x*.12)/.045;col+=c*exp(-rn*rn)*sr(1.-x,0.,1.6)*am*.3*(1.-w)*step(0.,e);
   col+=((c*1.05+.52)*sr(-l,-.064-w1*.4,1./.030)+vec3(.42)*sr(-l,-.030,1./.028))*br;''')
rep("vec2 lo=-.9-.7*J.xz","bool P5=aM.z>4.5&&aS.w>.5&&aC.w<1.5;if(P5)J=vec4(mod(aE.x,256.),floor(aE.x/256.),mod(aE.y,256.),floor(aE.y/256.))/255.;vec2 lo=-.9-.7*J.xz") # Pacha: the glass closes up between two blocks as they join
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
