# dc.py : DC10's own two texts. BOTH ARE A NEON TUBE IN ROUND GLASS: solid = bright red glass, filled, with a white-hot S on it; open = black glass with one ice-blue spiral. Both drawn from a depth field (e), like Pacha and Hi, here with soft round corners
s=open('life.py').read()
def sub(name,body):
    global s
    i=s.index("\n"+name+"='''")+1;j=s.index("'''",i+len(name)+5)+3;s=s[:i]+name+"='''"+body+"'''"+s[j:]
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
FIELD='''vec2 a9=abs(p)*.5/(1.+.03*K)-.10;vec4 X=vec4(.29-length(max(a9,0.))-min(max(a9.x,a9.y),0.),0.,0.,0.);
#if RM==3
   if(sl)X=texture(uFi,vQ[0].xy+p*.025);
#endif
   if(sl)sp=0.;float w=X.z,bo=lf<.9?1.65:1.,w1=px*.5;'''
sub('SNAKE',FIELD+'''float e=X.x-.02,in2=sr(e,-w1,.5/w1),d9,s9,L9; // the tube: d9 = how far from it, s9 = how far along it. In a patch both come from pool.js, which lays one line through the whole shape
   if(sl){d9=length(vec2(X.w,max(max(-X.y,X.y-vB.x),0.)*w*w));d9+=.5*sr(fwidth(X.w)/(px*.5),3.4,.8);s9=X.y;L9=vB.x;}
   else{vec2 q9=p*.5+.012*vec2(sin(p.y*4.+vQ[0].z),sin(p.x*3.5+vQ[0].z*2.));float sg=q9.y>0.?-1.:1.;q9*=sg;float t9=length(q9-vec2(clamp(q9.x,-.15,.24),-.22)),m9=q9.x>.15?abs(length(q9-vec2(.15,.11))-.11):length(vec2(q9.x-max(q9.x,-.15),q9.y)),r9=q9.x<-.15?abs(length(q9-vec2(-.15,-.11))-.11):9.;
    d9=min(min(t9,m9),r9);L9=1.77;s9=t9<m9?.24-q9.x:.735+q9.x+.15;if(r9<=d9)s9=.39+.173+atan(q9.y+.11,-(q9.x+.15))*.11;if(sg<0.)s9=L9-s9;} // an S: top, bend, middle, and the same turned round
   float ht_=sr(e,0.,1./mix(.36,max(vB.w-1.06,.3),w)),wd=mix(.050,.092,w)*(1.+.12*hk),rc=sl&&vB.y<1.?vB.y:2.,fl=rc<1.?(1.-rc)*(1.-rc):0.,LP=mix(L9+.8,max(L9+1.,3.5),w),pf=fract(s9/LP-bI*mix(.5,.25,w)),ru=exp(-(1.-pf)*LP*mix(4.5,2.4,w))*(1.-fl)*lf;
   if(rc<1.){float z9=(s9-rc*(L9+.6)+.3)*2.6;ru=max(ru,exp(-z9*z9)*1.6);} // as the line closes a light races through all of it
   float fk=vQ[0].w,tb=clamp(d9/wd,0.,1.),gl=exp(-max(d9-wd,0.)*mix(13.,7.5,w));
   vec3 gr=c*(.44+.40*ht_+.10*hk+.12*he)+vQ[1].rgb*(.03*ht_*ht_+(.20+.38*ru*w)*gl*fk+.05*fl)+c*.25*fl; // bright glass, lit from inside and by its tube
   vec3 tu=mix(vQ[2].rgb*(1.10+.35*he+.4*hk+1.0*ru),vQ[1].rgb*(.95+.3*he+.5*ru),smoothstep(.38,1.,tb))*mix(.45,1.,fk);
   gr=mix(gr,gr*.55,sr(-d9,-wd-.040,1./.040)*.6);gr=mix(gr,tu,sr(wd-d9,-w1,.5/w1));
   col=c*(.085+.10*dif)+c*exp(min(e,0.)*11.)*(.16+.24*he)*bo;col=mix(col,gr*bo,in2);
   col+=(c*.95+vec3(.10))*sr(-abs(e),-.028-w1*.5,1./.020)*(.60+.42*he+.6*fl)*bo;''')
sub('SPIRAL',FIELD+'''float e=X.x-.045+.015*X.y*w,et=X.y,pt=.185,R=length(p)*.5,l=9.,tu=0.,on=1.; // a tube that winds from the rim into the dark, turning slowly, so it keeps sinking
   col=c*(.012+.040*dif)+uRoom*.010*(1.-h);
   for(int i=0;i<2;i++){float k9=i==0?1.-sr(w,.0,3.2):.3+.7*sr(w,.0,3.5);if(k9<.01||!sl&&i==1)continue;vec2 u=i==0?p*.5:p*.5+vB.xy;float D9=i==0?.345:max(vB.w-1.045,.3),P=i==0?.150:max(D9/3.1,.235),a=fract(atan(u.y,u.x)*.159155-bI*.125+vQ[0].z),e_=i==0&&sl?.29-length(max(a9,0.))-min(max(a9.x,a9.y),0.)-.045:e,E=max(e_,0.)/P,iv=E<1.?sqrt(E):E,k=floor(iv-a);
    for(int j=0;j<2;j++){float t=k+float(j)+a;if(t<0.)continue;float y=(t<1.?t*t:t)*P,l2=abs(e_-y)+(1.-k9)*(i==0?.05+.11*min(t*1.2,1.):.17*min(t*1.6,1.));if(l2<l){l=l2;tu=t;on=sr(1.-y/D9,.12,3.);}}
    float c9=length(vec2(e_,(1.-a)*6.2832*length(u)))+(1.-k9)*.16;if(c9<l){l=c9;tu=0.;on=1.;}} // the start of the line, rounded
   float th=mix(.036,.046,w)*(1.+.10*hk),z9=(tu-KP*mix(3.,4.,w))*1.6,ru=exp(-z9*z9)*am*sr(1.-KP,0.,3.),br=(.95+.45*he+.7*max(et,0.)*w+1.1*ru)*bo*mix(.35,1.,on)*vQ[0].w;
   col+=c*exp(-l*mix(24.,17.,w))*(.36+.46*he+.8*ru)*bo*mix(.25,1.,on);
   col+=(c*1.0+.14)*sr(-l,-th-.022-w1*.5,1./.030)*br+vec3(.62,.60,.58)*sr(-l,-th*.62-w1*.3,1./(th*.6))*br;''')
rep(" if(Rm==5){vQ[1]=",""" if(Rm==3){float sd=sl?0.:aB.x,s=max(aB.z-1.,0.),bt=floor(uBt),r1=fract(sin(bt*12.99+sd*78.2)*4375.85),u=(fract(uBt)-.15-.5*fract(r1*7.))*7.;vQ[0]=vec4((mod(s,16.)*10.+5.)/160.,(floor(s/16.)*10.+5.)/160.,sl?0.:sd,sl||r1<.90||uCa>.5?1.:1.-.55*smoothstep(0.,.4,1.-abs(u))); // where its field stands; its own moment; now and then a tube flickers, one beat in ten, never with Calm lights
  vQ[1]=vec4(max(hue(c_,.22),0.)*1.25+vec3(.10,.03,.0),0.);vQ[2]=vec4(max(hue(c_,.30),0.)*.55+vec3(1.25,1.12,1.0),0.);} // solid: the glow and the white-hot core
 if(Rm==5){vQ[1]=""")
rep("#if RM==5||RM==2\nuniform highp","#if RM==5||RM==2||RM==3\nuniform highp");rep("aM.z>1.5&&aM.z<2.5)&&","aM.z>1.5&&aM.z<3.5)&&")
for k in(" if(Rm==3&&!lamp){float an="," if(Rm==3&&lamp){float n="):
    i=s.index(k);s=s[:i]+s[s.index("\n",i)+1:]
open('life.py','w').write(s)
