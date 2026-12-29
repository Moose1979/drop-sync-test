# hall.py : the Hall's own two pictures. Solid = a sunrise, one for a whole patch; open = total eclipses. HV = the warm tone, 1 cream and gold (chosen), 2 copper, 3 bronze
import re,os
HV=os.environ.get('HV','1')
IN={'1':(.95,.56,.28),'2':(1,.35,.08),'3':(1,.25,.04)}[HV];l_=IN[0]*.3+IN[1]*.55+IN[2]*.15 # the solids' own colour in this room (build.py puts the same into COL)
HC='const vec3 HC=vec3(%s);'%','.join('%.3f'%max(0,l_+(x-l_)*1.45) for x in IN)
rd=lambda f:open(f).read().replace('#TONE',open('hall_tone.glsl').read()+HC).replace('HV',HV)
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
