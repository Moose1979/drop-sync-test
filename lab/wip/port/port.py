# turns the joined page (all/final/new.html against v49) plus the colour pairs of the test page into changes to lab/ and src/, taken from v49's sources
import difflib,re,subprocess,sys
R='/home/user/drop-sync-test/';S='/tmp/claude-0/s/670453322674/scratchpad/'
base=open(R+'v49/index.html',encoding='utf8').read();s=open(S+'all/final/new.html',encoding='utf8').read()
mk=open(S+'tp/mktest4.py',encoding='utf8').read()
def sw(a,b):
    global s
    assert s.count(a)==1,(a[:80],s.count(a));s=s.replace(a,b)
i=mk.index("# Pacha's colours change");j=mk.index('sw("""let old=false;"""')
exec(mk[i:j],globals())
# the test page's switches are not in the game
sw('i=window.__pal===2?0:PC.i,','i=PC.i,');sw('pairOn=()=>!OPEN&&window.__pal!==0,','pairOn=()=>!OPEN,');sw('u.uM.value=window.__pal??1;','u.uM.value=1;');sw(';(window.__pc=window.__pc||[]).push([+t.toFixed(1),d,on?1:0])','')
open(S+'port50/game.html','w',encoding='utf8').write(s)
A=base.split('\n');B=s.split('\n')
fs=['lab/blocks.js','lab/looks.js']+subprocess.run(['git','ls-files','src'],capture_output=True,text=True,cwd=R).stdout.split()
F={f:subprocess.run(['git','show','origin/main:'+f],capture_output=True,text=True,cwd=R).stdout for f in fs}
bad=0;hit={}
for tag,i1,i2,j1,j2 in difflib.SequenceMatcher(None,A,B,autojunk=False).get_opcodes():
    if tag=='equal':continue
    done=False
    for ctx in ((1,1),(1,0),(0,1),(0,0)):
        if i1==i2 and ctx==(0,0):break
        o='\n'.join(A[i1-ctx[0]:i2+ctx[1]]);n='\n'.join(A[i1-ctx[0]:i1]+B[j1:j2]+A[i2:i2+ctx[1]])
        w=[f for f in F if F[f].count(o)==1]
        if len(w)==1:F[w[0]]=F[w[0]].replace(o,n);hit[w[0]]=hit.get(w[0],0)+1;done=True;break
    if not done:
        o='\n'.join(A[i1:i2]);w=[f for f in F if F[f].count(o)==2 and len(o)>200]
        if len(w)==1:F[w[0]]=F[w[0]].replace(o,'\n'.join(B[j1:j2]),1);hit[w[0]]+=1;done=True
    if not done:
        bad+=1;print('NOT PLACED page line',i1+1,i2,'->',j1+1,j2,'|',A[i1][:120],'\n      ->',B[j1][:120] if j1<j2 else '')
print(hit,'unplaced',bad)
if not bad or '-f' in sys.argv:
    for f in hit:open(R+f,'w',encoding='utf8').write(F[f])
