# hi_page.py final : where the page and the shared shader say "Pacha", they now say "Pacha or Hi"
import sys,re
D=sys.argv[1]
s=open(D+'/patch6.py').read();n=0
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]);s=s.replace(a,b)
r("(F==5?step(max(","(F==5||F==2?step(max(");r("*sw*(F==5&&st>.5?.10","*sw*((F==5||F==2)&&st>.5?.10");r("shade*(F==5&&st>.5?","shade*((F==5||F==2)&&st>.5?")
r("...(room===5&&s2>.5&&o.c<2?(o.q?o.q.h:H5):","...((room===5||room===2)&&s2>.5&&o.c<2?(o.q?o.q.h:H5):room===2&&o.c<2?[0,poSeed(o)[0],1,1,0,0]:")
r("!(FACE.r===5&&o.c<2)){","!((FACE.r===5||FACE.r===2)&&o.c<2)){");r("&&(FACE.r===5&&o.c<2||","&&((FACE.r===5||FACE.r===2)&&o.c<2||")
r("gl.useProgram(PR[5].p);gl.uniform1i(PR[5].uFi,3);","gl.useProgram(PR[2].p);gl.uniform1i(PR[2].uFi,3);gl.useProgram(PR[5].p);gl.uniform1i(PR[5].uFi,3);")
open(D+'/patch6.py','w').write(s)
s=open(D+'/life.py').read()
r("(F==5?(ty<.5?.42:.26)","(F==5||F==2?(ty<.5?.42:.26)");r("if(st>1.5&&F!=5)","if(st>1.5&&F!=5&&F!=2)");r("&&vX.x<.999&&F!=5;","&&vX.x<.999&&F!=5&&F!=2;")
open(D+'/life.py','w').write(s)
