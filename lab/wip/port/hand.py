# after port.py: what the new blocks need beyond the page, in lab/ and src/
import re,subprocess,sys
R='/home/user/drop-sync-test/';S='/tmp/claude-0/s/670453322674/scratchpad/'
sys.path.insert(0,S+'all')
b=open(R+'lab/blocks.js',encoding='utf8').read()
def sw(a,c,n=1):
    global b
    assert b.count(a)==n,(a[:70],b.count(a));b=b.replace(a,c)
sw(",from=SECS.find(x=>x.drop===a)","")
sw("big:!k&&from&&from.kind!=='intro'&&from.drop-from.a>=12*BAR,","")
sw("used=twists.slice(-2)","used=twists.slice(-1)");sw(",shift:x.big?4:1","")
sw("shift:['COLOUR SHIFT','SAME BLOCKS, NEW COLOURS EVERY 4 BARS'],","")
i=b.index("// colour shift: room and blocks turn");j=b.index("comp.hue=hueA}",i)+len("comp.hue=hueA}");b=b[:i]+"let boomAt=null;"+b[j:]
sw("shiftHue(t,dF);","");sw("if(hueA){const h=c=>c.clone().offsetHSL(hueA,0,0);cols=cols.map(h);rcols=rcols.map(h)}","");sw("get hue(){return hueA},","")
sw(" // the room is turned as a whole in the last step of the picture","")
m=re.search(r"4 SPEAKERS OR 4 LAMPS MAKE A SQUARE",b);assert m
k=b.rfind("'",0,m.start());e=b.index("'",m.end())+1;q=b[k:e];sw(q,"(look>0?"+q+":'4 FULL OR 4 OPEN BLOCKS MAKE A SQUARE')")
sw("len=(bars>=6?2:1)*BAR","len=(bars>=6&&store2.get('htb-swipes',0)<3?2:1)*BAR/* the block that sets off the drop waits one bar (v50, the user: two were too long a wait); two only for a player's first three drops */")
sw("Math.min(1,Math.max(0,left2)/(2*BAR))","Math.min(1,Math.max(0,left2)/(bd?bd.len:BAR))",2)
open(R+'lab/blocks.js','w',encoding='utf8').write(b)
for f,p in (('lab/looks.js','screen'),('lab/looks.js','screen_hi')):
    M=__import__(p);t=open(R+f,encoding='utf8').read();open(R+f,'w',encoding='utf8').write(M.patch(t))
import colours_stereo as C
for f in ['lab/blocks.js','lab/looks.js']+subprocess.run(['git','ls-files','src'],capture_output=True,text=True,cwd=R).stdout.split():
    t=open(R+f,encoding='utf8').read()
    hit=[a for a,c in C.SW if t.count(a)==1]
    if hit:open(R+f,'w',encoding='utf8').write(C.patch(t));print(f,len(hit),'of',len(C.SW))
print('hand ok')
