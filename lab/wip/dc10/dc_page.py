# dc_page.py final : the shared places that said "Pacha or Hi" now also say DC10; and the black hairlines in finished patches
import sys
D=sys.argv[1]
s=open(D+'/patch6.py').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]);s=s.replace(a,b)
r("(F==5||F==2?step(max(abs(p.x),abs(p.y)),1.004):","(F==5||F==2||F==3?step(max(abs(p.x),abs(p.y)),al>.9?1.03:1.004):") # opaque: overlap, so no crack can show. Fading: exactly at the edge, or the overlap shows
r("(RM!=5||st<.5||ty>.5||max(abs(p.x),abs(p.y))>1.05)","(RM!=5&&RM!=3||st<.5||ty>.5||max(abs(p.x),abs(p.y))>1.075)")
r("*sw*((F==5||F==2)&&st>.5?.10","*sw*((F==5||F==2||F==3)&&st>.5?.10");r("shade*((F==5||F==2)&&st>.5?","shade*((F==5||F==2||F==3)&&st>.5?")
r("((room===5||room===2)&&s2>.5","((room===5||room===2||room===3)&&s2>.5");r("room===2&&o.c<2?[0,poSeed(o)[0],1,1,0,0]:","room===2&&o.c<2?[0,poSeed(o)[0],1,1,0,0]:room===3&&o.c<2?[poSeed(o)[0],0,1,1,0,0]:")
r("!((FACE.r===5||FACE.r===2)&&o.c<2)){","!((FACE.r===5||FACE.r===2||FACE.r===3)&&o.c<2)){");r("&&((FACE.r===5||FACE.r===2)&&o.c<2||","&&((FACE.r===5||FACE.r===2||FACE.r===3)&&o.c<2||")
r("gl.useProgram(PR[2].p);gl.uniform1i(PR[2].uFi,3);","for(const n of[2,3]){gl.useProgram(PR[n].p);gl.uniform1i(PR[n].uFi,3)}")
open(D+'/patch6.py','w').write(s)
s=open(D+'/life.py').read()
r("(F==5||F==2?(ty<.5?.42:.26)","(F==5||F==2||F==3?(ty<.5?.42:.26)");r("&&F!=5&&F!=2)","&&F!=5&&F!=2&&F!=3)");r("&&F!=5&&F!=2;","&&F!=5&&F!=2&&F!=3;")
open(D+'/life.py','w').write(s)
