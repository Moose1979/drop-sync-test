# makes raw/v_<name>.json from the live shader with pieces taken out, to see what each costs
import json
J=json.load(open('final/raw/shader6.json'));B=J['1']
import importlib.util,sys;sys.path.insert(0,'rooms');import stereo
def w(n,f):K=dict(J);K['1']=f;json.dump(K,open(f'raw/v_{n}.json','w'))
def cut(s,a,b):
    assert s.count(a)==1,(s.count(a),a[:60]);return s.replace(a,b)
ba=stereo.BALL;bo=stereo.BOXO
print(B.count(ba),B.count(bo))
z='''vec4 X=vec4(1.);
#if RM==4
   if(sl)X=texture(uFi,vQ[0].xy+p*.025);
#endif
   col=c*X.x;'''
w('none',B.replace(ba,z).replace(bo,z))
g=cut(ba,'atan(N.x,nz),asin(N.y)','N.x*nz,N.y');w('noatan',B.replace(ba,g))
i=ba.index('float fl=');j=ba.index('float n=rnd');w('nofl',B.replace(ba,ba[:i]+'float fl=0.;'+ba[j:]).replace(bo,bo[:bo.index('float fl=')]+'float fl=0.;'+bo[bo.index('float a0='):]))
i=ba.index('   vec2 sd=po');j=ba.index('   if(st>1.5');w('nostar',B.replace(ba,ba[:i]+ba[j:]))
i=bo.index('float wk=');w('nowk',B.replace(bo,cut(bo,'.5+.5*sin((po.x+po.y*.8)*1.9-bI*1.5708)','.5')))
s=cut(B,'sp=pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),26.)','sp=0.')
w('nosp',s)
