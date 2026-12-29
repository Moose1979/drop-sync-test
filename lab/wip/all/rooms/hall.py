# hall.py : the Hall's own two texts. Solid = a window full of daylight, edge to edge; open = a thick ring of light, and inside a finished one more rings that swing, with the hall's pale disc at the deep end. Both drawn from one depth field (e, in blocks) like Pacha and Hi, here with round corners
import re
s=open('life.py').read()
def sub(name,body):
    global s
    i=s.index("\n"+name+"='''")+1;j=s.index("'''",i+len(name)+5)+3;s=s[:i]+name+"='''"+body+"'''"+s[j:]
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
sub('WINDOW',open('window.glsl').read().strip()+'\n   ')
sub('RING',open('ring.glsl').read().strip()+'\n   ')
i=s.index(" if(Rm==1&&lamp){for(int i=0;");j=s.index("\n if(Rm==3",i)
s=s[:i]+open('hall_vert.glsl').read().strip('\n')+s[j:]
rep("#if RM==5||RM==2\nuniform highp","#if RM==5||RM==2||RM==1\nuniform highp")
rep("bool P5=(aM.z>4.5||aM.z>1.5&&aM.z<2.5)&&","bool P5=(aM.z>4.5||aM.z>.5&&aM.z<2.5)&&")
open('life.py','w').write(s)
