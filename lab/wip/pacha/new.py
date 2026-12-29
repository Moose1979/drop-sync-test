s=open('pacha.py').read();i=s.index("FIELD='''");j=s.index('rep("vec2 lo=-.9')
s=s[:i]+"""FIELD='''vec4 X=vec4(%s-hx(p*.5/(1.+.03*K)),0.,0.,0.);
#if RM==5
   if(sl)X=texture(uFi,vQ[0].xy+p*.025); // 4 points a unit, 160 points in all
#endif
   if(sl)sp=0.;float w=X.z,et=X.y,bo=lf<.9?1.5:1.,w1=px*.5;'''
sub('LIQUID',FIELD%'.365'+'''float e=X.x-.02+.010*et*w; // a vessel of glowing honey; e = how deep inside its rim
   vec3 fw=vec3(.5);
#if RM==5
   fw=texture(uFl,(p*.5+vB.xy+vQ[0].zw*(1.-X.w))*.25).xyz; // the currents: drawn once a frame for all of them. x = thick or thin, y = its slope towards the light, z = where light gathers
#endif
   vec2 gW=vec2(dFdx(X.x),-dFdy(X.x));gW/=length(gW)+1e-5;float wl=dot(gW,vec2(-.35,-.94)),in2=sr(e,-w1,.5/w1),dp=1.-exp(-max(e,0.)*mix(7.,4.5,w)); // wl: 1 = the upper wall, which looks away from the light below
   float lv=-.10+.74*fw.x+.30*dp+.22*fw.z+.42*min(et,.8)+.06*K;
   vec3 li=mix(c*.36,c*.90,sr(lv,.05,2.2));li=mix(li,vQ[1].rgb,sr(lv,.46,1.9));li*=1.+.42*(fw.y-.5);li+=vQ[1].rgb*.9*max(et-.35,0.);
   li*=(.80+.26*he+.16*hk)*bo*(1.-.42*max(wl,0.)*exp(-max(e,0.)*11.));li+=vQ[1].rgb*.42*max(-wl,0.)*exp(-max(e,0.)*13.)*bo; // shade under the upper rim, light on the lower wall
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
"""+s[j:]
i=s.index(" if(Rm==5){vQ[1]");j=s.index("'''+s[j:]",i)
s=s[:i]+""" if(Rm==5){vQ[1]=vec4(max(hue(c_,.07),0.)*1.75+vec3(.05,.045,.02),0.);vQ[2]=vec4(max(hue(c_,.62),0.)*.95+vec3(.10,.0,.05),0.);vQ[3]=vec4(max(hue(c_,-.30),0.)*.85+vec3(.0,.04,.05),0.); // gold: its light; violet: the pink and the blue of the room's screen
  if(P5){float s=aB.z-1.,a=mod(s,256.);s=floor(s/256.);vQ[0]=vec4((mod(a,16.)*10.+5.)/160.,(floor(a/16.)*10.+5.)/160.,mod(s,64.)/16.-2.,floor(s/64.)/16.-2.);}} // where the block's field stands, and how far its flow still is from the common one
"""+s[j:]
i=s.index("vec3 flow1(");j=s.index("float hit(float x",i)
s=s[:i]+s[j:];s=s.replace("uniform sampler2D uFi;","uniform sampler2D uFi,uFl;")
open('pacha.py','w').write(s)
p=open('page.py').read()
def r(a,b):
    global p
    assert p.count(a)==1,(p.count(a),a[:90]);p=p.replace(a,b)
r("(o.q?o.q.h:H5)","(o.q?o.q.h:H5):room===5&&o.c<2?[...poSeed(o),1,1,0,0]")
r("H5=[0,0,1,1.27,0,0]","H5=[0,0,1,1.8,0,0]")
r("gl.uniform1i(PR[5].uFi,3);","gl.uniform1i(PR[5].uFi,3);gl.uniform1i(PR[5].uFl,4);PR.fl=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,PR.fl);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,160,160,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.activeTexture(gl.TEXTURE0);PR.ff=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,PR.ff);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,PR.fl,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);")
r("r(\"'uBt','uCube']\",\"'uBt','uCube','uFi']\")","r(\"'uBt','uCube']\",\"'uBt','uCube','uFi','uFl']\")")
i=p.index("# the third kind:")
p=p[:i]+'''FLV="""#version 300 es
layout(location=0) in vec2 q;out vec2 v;void main(){v=q;gl_Position=vec4(q,0,1);}"""
# honey: big slow currents, bent by their own swirl. Repeats after 4 blocks, so it can be laid down anywhere
FLF="""#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform float uT2;void main(){float t=uT2;vec2 u=v*3.14159265;
 u+=.55*sin(u.yx*2.+vec2(t*.62,-t*.50));u+=.24*sin(u.yx*3.+vec2(-t*.80,t*.66));
 float a=sin(u.x*2.+u.y-t*.55),b=sin(u.y*3.-u.x-t*.43),f=.5+.30*a+.20*b,g=max(1.-abs(a*.6+b*.5+.1)*1.5,0.);
 vec2 d=vec2(dFdx(f),dFdy(f))*20.;o=vec4(f,clamp(.5+dot(d,vec2(.35,.94))*.5,0.,1.),g*g,1.);}"""
json9=__import__('json').dumps
r("L.push(mk(`\'\'\'+CUBEV+'`,`'+CUBEF+\'\'\'`));","L.push(mk(`\'\'\'+CUBEV+'`,`'+CUBEF+\'\'\'`));L.push(mk("+json9(FLV).replace('\\\\','\\\\\\\\')+","+json9(FLF).replace('\\\\','\\\\\\\\')+"));")
r("  if(cube){const U=PR[6];","  if(RS.has(5)&&T2!==PR.ft){PR.ft=T2;const U=PR[7];gl.useProgram(U.p);gl.uniform1f(U.uT2,T2);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,PR.ff);gl.viewport(0,0,160,160);gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.enable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,PR.fl);gl.activeTexture(gl.TEXTURE0)}\\n  if(cube){const U=PR[6];")
r("*sw*(F>0&&st>.5?.7-.6*h:.7)","*sw*(F==5&&st>.5?.10:F>0&&st>.5?.7-.6*h:.7)")
'''+p[i:]
open('page.py','w').write(p)
