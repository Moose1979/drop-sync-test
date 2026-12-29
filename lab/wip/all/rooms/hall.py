# hall.py : the Hall's own two pictures. Solid = a sunrise, one for a whole patch; open = total eclipses. HV = the warm tone, 1 cream and gold (chosen), 2 copper, 3 bronze
import re,os
HV=os.environ.get('HV','1')
FL=int(os.environ.get('FL','3')) # flat, without shading: 0 none, 1 the eclipse, 2 the sunrise, 3 both
# TN = the tone of the full sunrise in play, as it should look on the screen: near the sun, in the corners, the bands, the sun. 1 cream, 2 copper, 3 sand
TN=os.environ.get('TN','2')
SC={'1':'f0cc9a b8763c f8e0bc fcf0dc','2':'dc9c5a a9662c f1d1a0 f9e8cc','3':'e8b87e bb7c40 f6dcb2 fbedd4'}[TN].split()
def lit(v): # the light that ends up as this colour, after the shader's curve
    import math
    a,b=0.,.9999
    for _ in range(40):
        m=(a+b)/2;a,b=(m,b) if 1.0049*m+.0712*m**.5-.0780*m*m<v else (a,m)
    return -math.log(1-a*a)/1.7
PLAY='const vec3 '+','.join('%s=vec3(%s)'%(n,','.join('%.3f'%lit(int(c[i:i+2],16)/255) for i in(0,2,4))) for n,c in zip(('N9','C9','L9','S9','D9','G9'),SC+['a95827','eda663']))+';'
IN={'1':(.95,.56,.28),'2':(1,.35,.08),'3':(1,.25,.04)}[HV]
if HV=='1':IN={'1':(.95,.60,.35),'2':(.95,.48,.22),'3':(.95,.54,.29)}[TN]
l_=IN[0]*.3+IN[1]*.55+IN[2]*.15 # the solids' own colour in this room (build.py puts the same into COL)
HC='const vec3 HC=vec3(%s);'%','.join('%.3f'%max(0,l_+(x-l_)*1.45) for x in IN)
rd=lambda f:open(f).read().replace('#TONE',open('hall_tone.glsl').read()+HC+PLAY).replace('HV',HV).replace('@E',str(FL&1)).replace('@S',str(FL>>1))
s=open('life.py').read()
def sub(name,body):
    global s
    i=s.index("\n"+name+"='''")+1;j=s.index("'''",i+len(name)+5)+3;s=s[:i]+name+"='''"+body+"'''"+s[j:]
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
sub('WINDOW',rd('hall_window.glsl').strip()+'\n   ')
sub('RING',rd('hall_ring.glsl').strip()+'\n   ')
i=s.index(" if(Rm==1&&lamp){for(int i=0;");j=s.index("\n if(Rm==3",i)
s=s[:i]+rd('hall_vert.glsl').strip('\n')+s[j:]
rep("#if RM==5||RM==2\nuniform highp","#if RM==5||RM==2||RM==1\nuniform highp")
rep("bool P5=(aM.z>4.5||aM.z>1.5&&aM.z<2.5)&&","bool P5=(aM.z>4.5||aM.z>.5&&aM.z<2.5)&&")
i=s.index('float hit(float x,float d)',s.index('uniform sampler2D uFl;'));j=s.index('\n',i)+1;s=s[:j]+rd('hall_light.glsl')+s[j:]
rep('unroll(RING,1)','RING')
open('life.py','w').write(s)
