# the block that sets off the drop waits one bar, as in lab/blocks.js of v50
import sys
t=open(sys.argv[1],encoding='utf8').read()
for a,b,n in (("len=(bars>=6?2:1)*BAR","len=(bars>=6&&store2.get('htb-swipes',0)<3?2:1)*BAR",1),("Math.min(1,Math.max(0,left2)/(2*BAR))","Math.min(1,Math.max(0,left2)/(bd?bd.len:BAR))",2)):
    assert t.count(a)==n,(a,t.count(a));t=t.replace(a,b)
open(sys.argv[2],'w',encoding='utf8').write(t);print('one bar ok')
