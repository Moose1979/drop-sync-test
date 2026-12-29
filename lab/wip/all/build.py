# python3 build.py : all rooms into final/new.html. A ROOM IS ADDED BY ONE LINE IN `ROOMS` (its number, its own pictures, its own pool file, what a single block brings along) and its files in rooms/
import subprocess,os,re,runpy,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SEED='[...poSeed(o),1,1,0,0]'
#      room  pictures (works on life.py)  pool file        a single block brings
ROOMS=[(5,   None,                        'pool_hi.js',    SEED),                       # Pacha: pacha.py, which also makes life.py
       (2,   'hi.py',                     'pool_hi_own.js','[0,poSeed(o)[0],1,1,0,0]'), # Hi
       (4,   'stereo.py',                 'pool_stereo.js',SEED)]                       # Stereo
for l in open('rooms/list.txt') if os.path.exists('rooms/list.txt') else []:
    if l.strip():a=l.rstrip('\n').split('|');ROOMS.append((int(a[0]),a[1],a[2],a[3].replace('SEED',SEED)))
ROOMS.sort(key=lambda r:[5,2,4,1,3].index(r[0])) # the Hall before DC10: hall.py cuts up to the next line of room 3, and once dc.py has run Hi's lines stand in between
nr=[r[0] for r in ROOMS];run=lambda *a:subprocess.run(['python3',*a],check=True)
UF='#if RM==5\nuniform highp','#if RM==5||RM==2\nuniform highp';P5='bool P5=aM.z>4.5&&','bool P5=(aM.z>4.5||aM.z>1.5&&aM.z<2.5)&&'
def one(s,a,b):
    assert s.count(a)==1,(s.count(a),a[:100]);return s.replace(a,b)
# ---- the pictures. Each room's file is written as if only Pacha (and Hi) were there; the two shared lines are put back before each of them
run('pacha.py')
for n,f,_,_ in ROOMS:
    if not f or f=='stereo.py':continue
    subprocess.run(['python3','-c',"exec(open('rooms/%s').read())"%f],check=True)
    s=open('life.py').read();s=re.sub(r'#if RM==[^\n]*\nuniform highp sampler2D uFi',lambda m:UF[1]+' sampler2D uFi',s,count=1);s=re.sub(r'bool P5=.*?aS\.w>\.5',lambda m:P5[1]+'aS.w>.5',s,count=1);open('life.py','w').write(s)
run('../fix51/fix.py','.','final');open('final/rooms3.py','w').write(open('rooms3.py').read())
s=open('final/life.py').read()
s=one(s,"tr=sl&&vX.x<.999;","tr=sl&&vX.x<.999&&F!=5;");open('final/life.py','w').write(s)
# ---- the fields: one maker for each file, so no room's layout touches another's
mk={};T=''
for n,_,p,_ in ROOMS:
    if p in mk:continue
    mk[p]='mkPool%d'%n;t=open('rooms/'+p).read();T+='// %s\nconst %s=FACE=>{\n%s\nreturn pool};\n'%(p,mk[p],t.strip())
T='''// ---- the finished patches as fields (see each maker). A room's maker gets its own FACE, so it only ever sees its own room
const poSeed=o=>o.s||(o.s=[Math.floor(Math.random()*64)/16,Math.floor(Math.random()*64)/16]);
'''+T+'const POOLS={'+','.join('%d:%s({r:%d,was:%d})'%(n,mk[p],n,n) for n,_,p,_ in ROOMS)+'},SOLO={'+','.join('%d:o=>%s'%(n,q) for n,_,_,q in ROOMS)+'''};let poR=-1;
// FACE.f = the room the finished patches are drawn in. When the room changes they fade out, and at the darkest moment the fields are made anew for the next room, finished at once, and fade in
function pool(dF){const f=look?null:POOLS[FACE.f];if(poR!==FACE.f){const first=poR<0;poR=FACE.f;for(const o of grid)if(o)o.q=null;dying=dying.filter(d=>!d.q);
  if(f&&!first){f(0);const t=now()/1000-9;for(const o of grid){const q=o&&o.q;if(!q)continue;q.t=t;if(q.rc!==undefined)q.rc=t;for(const i in q.L)q.L[i]=t;if(q.big){q.B.fill(1);q.A.fill(1);q.ox=q.oy=0}if(q.T&&q.b9)for(let i=0;i<q.T.length;i++)q.b9[i]=q.T[i]}}}
  if(f)f(dF)}
'''
open('pool.js','w').write(T)
run('edges.py','final');run('page.py','final')
# ---- the shared places: HF(r) = this room has a field, POOLS[r] the same in the page
HF='#define HF(r) ('+'||'.join('(r)==%d'%n for n in nr)+')\\n'
s=open('final/life.py').read()
if 4 in nr:sys.path.insert(0,'rooms');import stereo;s=stereo.apply(s)
s=one(s,UF[1],'#if RM==4\nin vec2 vW9;\n#endif\n#if HF(RM)\nuniform highp');s=one(s,P5[1],'bool P5=HF(RM)&&')
s=one(s,"&&vX.x<.999&&F!=5;","&&vX.x<.999&&!HF(F);");s=one(s,"(F==5?(ty<.5?.42:.26)","(HF(F)?(F==4?(ty<.5?.20:.12):ty<.5?.42:.26)");s=one(s,"if(st>1.5&&F!=5)","if(st>1.5&&(!HF(F)))")
for n in nr:assert s.count(' if(Rm==%d'%n)>=1,'room %d has lost its lines in the vertex shader'%n
open('final/life.py','w').write(s)
s=open('final/patch6.py').read()
s=one(s,"DEF='#ifndef RM\\n#define RM -1\\n#endif\\n'","DEF='#ifndef RM\\n#define RM -1\\n#endif\\n"+HF+"'")
s=one(s,"(F==5?step(max(abs(p.x),abs(p.y)),1.004)","(HF(F)?step(max(abs(p.x),abs(p.y)),al>.9?1.03:1.004)") # opaque: they overlap, so no crack can show. Fading: exactly at the edge
s=one(s,"*sw*(F==5&&st>.5?.10","*sw*(HF(F)&&st>.5?.10");s=one(s,"shade*(F==5&&st>.5?","shade*(HF(F)&&st>.5?")
s=one(s,"(RM!=5||st<.5||ty>.5||max(abs(p.x),abs(p.y))>1.05)","(!HF(RM)||st<.5||max(abs(p.x),abs(p.y))>1.075)")
s=one(s,"...(room===5&&s2>.5&&o.c<2?(o.q?o.q.h:H5):room===5&&o.c<2?[...poSeed(o),1,1,0,0]:hh)","...(POOLS[room]&&o.c<2?(s2>.5?(o.q?o.q.h:H5):SOLO[room](o)):hh)")
s=one(s,"&&(FACE.r===5&&o.c<2||","&&(POOLS[FACE.f]&&o.c<2||")
i=s.index("  if(st&&o.h){const u=FACE.was");j=s.index("if(f>0&&FACE.r>0&&!(FACE.r===5&&o.c<2)){");k=s.index("put(k<.5?R0:FACE.r,3,",j)
s=s[:i]+'''  if(st&&o.h){const u=FACE.was===FACE.r?1:Math.min(1,(n9-FACE.at)*3),k=Math.abs(2*u-1),R0=FACE.f;put(R0,1,u<1?a*k*k*(3-2*k):a,st,heat,mask+(o.hm||0),o.h);
    // blocks that join without gliding: each fades out where it lies, over the finished picture (wd 3 = as calm as a block at rest)
    const f=1-(n9-(o.j||-9))/.25;if(f>0&&R0>0&&u>=1&&!(POOLS[R0]&&o.c<2)){const z=s;s*=1.02-.02*f;put(R0,3,'''+s[k+len("put(k<.5?R0:FACE.r,3,"):]
s=one(s,"FACE.at=now()/1000}}","FACE.at=now()/1000}FACE.f=(now()/1000-FACE.at)*3<.5?FACE.was:FACE.r}")
s=one(s,"FACE={r:-1,was:0,at:-9}","FACE={r:-1,was:0,at:-9,f:0}")
s=one(s,"gl.useProgram(PR[5].p);gl.uniform1i(PR[5].uFi,3);gl.uniform1i(PR[5].uFl,4);","for(const n of %s){gl.useProgram(PR[n].p);gl.uniform1i(PR[n].uFi,3);gl.uniform1i(PR[n].uFl,4)}"%nr)
s=one(s,"if(RS.has(5)&&T2!==PR.ft)","if((RS.has(5)||RS.has(1))&&T2!==PR.ft)")
# cheaper, same picture: what is always the same is worked out beforehand; no gloss where a finished patch throws it away; the last brightening without pow (at most half a step of 255 off)
t=open('final/rooms3.py').read();t=one(t,"float sr(float x,float a,float r){","float fo(float x){float q=1./(1.-.125*x);q*=q;q*=q;return q*q;} // nearly exp(x) for x below 0, at a third of the price\nfloat sr(float x,float a,float r){");open('final/rooms3.py','w').write(t)
# Pacha: no light along the box edge of a finished form, the form has its own rim (RM==5 only)
t=open('final/life.py').read();t=one(t,"if(sl){float rim=","if(sl&&F!=5){float rim=");open('final/life.py','w').write(t)
# Pacha: the glow around a finished form follows the form, not its box (the only shared line; RM==5 only)
GL=[("float sq=max(abs(p.x),abs(p.y)),gk=","float sq=max(abs(p.x),abs(p.y)),d0=d,ip=1.-in_;\n#if RM==5\n if(st>.5&&ty<1.5){d=max(d,0.)+max(-2.*texture(uFi,vQ[0].xy+clamp(p,-1.12,1.12)*.025).x,0.);d0=d;ip=1.;}\n#endif\n float gk="),
 ("smoothstep(1.75,1.1,sq)*(1.-in_)*(st>.5?step(d,2.)*step(-.0,d):1.)","smoothstep(1.75,1.1,sq)*ip*(st>.5?step(d,2.)*step(-.0,d0):1.)"),
 ("vec3(1./1.6))*(1.-in_)*al,0.);return;}","vec3(1./1.6))*ip*al,0.);return;}")]
s=one(s,"assert 'prog.uPass' not in h",'\n'.join('rep(%r,%r)'%c for c in GL)+"\nassert 'prog.uPass' not in h")
s=one(s,"max(abs(p.x),abs(p.y))>1.075)","max(abs(p.x),abs(p.y))>(F==4?1.05:1.075))")
CH=(stereo.PAGE if 4 in nr else [])+[("float sw=max(dot(n,L2),0.)*sd*(1.-h*.8);","float sw=RM==4&&st>.5?0.:max(dot(n,L2),0.)*sd*(1.-h*.8);"),("if(uPass>.5&&vS.w>.5&&vN.w>-.5){","if(RM!=4&&uPass>.5&&vS.w>.5&&vN.w>-.5){"),("normalize(vec3(-.45,-.8,.6))","vec3(-.4104,-.7296,.5472)"),("normalize(vec3(sign(sx)*1.2,0.,.5))","vec3(sign(sx)*.9231,0.,.3846)"),("normalize(vec3(0,.9,.35))","vec3(0.,.9320,.3625)"),
 ("sp=pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),26.);","sp=0.;if(!(HF(F)&&st>.5))sp=pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),26.);"),
 ("vec3 rgb=pow(max(col,0.),vec3(1./2.2))*in_","col=sqrt(max(col,0.));vec3 rgb=(1.0049*col+.0712*sqrt(col)-.0780*col*col)*in_")]
s=one(s,"assert 'prog.uPass' not in h",'\n'.join('rep(%r,%r)'%c for c in CH)+"\nassert 'prog.uPass' not in h")
if 4 in nr:s=one(s,"if(r===4&&tb[i*FL+7]===1)cube=Math.max(cube,tb[i*FL+11]>.5?36:12)","")
s=one(s,"FACE.was=FACE.r=r;","FACE.was=FACE.r=FACE.f=r;")
# how much is going on in the blocks, one number for every room (hi4/live). uLive: 0 Calm lights, .4 in play, 1 psychedelic (.4 with Calm lights); it goes over within a bar. uShow: the same as 0 in play to 1 psychedelic, softened. uFlow: beats for what flows by itself, 5/8 as fast in play as in the show, added up here so a change of speed never makes it jump
s=one(s,"function drawTiles(t,kk,","const LV={k:-1,b:0,f:0};function liveStep(){const d=Math.min(1,Math.max(0,BTN-LV.b)),to=WILD&&!OPEN||PSY>.3?(CALM?.4:1):CALM?0:.4;LV.b=BTN;LV.k=LV.k<0?to:LV.k+Math.max(-d*.15,Math.min(d*.15,to-LV.k));const u=Math.max(0,(LV.k-.4)/.6);LV.f=(LV.f+d*(.625+.375*u*u*(3-2*u))*(CALM?.5:1))%320}\nfunction drawTiles(t,kk,")
i=s.index("function drawTiles(t,kk,");j=s.index("{",i)+1;s=s[:j]+"liveStep();"+s[j:]
s=one(s,"'uT2','uCa','uBt','uCube'","'uT2','uCa','uBt','uLive','uFlow','uCube'");s=one(s,"gl.uniform1f(U.uBt,B2);gl.uniform2f(U.uR","gl.uniform1f(U.uBt,B2);gl.uniform1f(U.uLive,LV.k);gl.uniform1f(U.uFlow,LV.f);gl.uniform2f(U.uR")
t=open('final/life.py').read()
t=one(t,"uniform float uCa,uBt;')","uniform float uCa,uBt;\\nuniform float uLive,uFlow;\\n#define uShow smoothstep(.4,1.,uLive)\\n')")
t=one(t,"uniform float uK,uAmp,uT2,uCa,uBt;","uniform float uK,uAmp,uT2,uCa,uBt;\\nuniform float uLive,uFlow;\\n#define uShow smoothstep(.4,1.,uLive)\\n");open('final/life.py','w').write(t)
open('final/patch6.py','w').write(s)
subprocess.run(['python3','patch6.py',os.getcwd()+'/base49.html',os.getcwd()+'/final/new.html'],check=True,cwd='final')
# ---- the Hall: its warm tone for everything that takes the blocks' colour (HV as in rooms/hall.py), its glow, its list also for the vertex shader, and the crowns of its eclipses, drawn once a frame
h=open('final/new.html',encoding='utf8').read();HV=os.environ.get('HV','1')
h=one(h,"const COL=()=>{","const COL=()=>{const r=COL0();if(worldAt(gt())===0)r[0].setRGB(%s);return r},COL0=()=>{"%{'1':{'1':'.95,.60,.35','2':'.95,.48,.22','3':'.95,.54,.29'}[os.environ.get('TN','2')],'2':'1,.35,.08','3':'1,.25,.04'}[HV])
h=one(h,"#endif\n float gk=st>1.5?.8","#elif RM==1\n if(st>.5&&ty<1.5){d=max(d,0.);d0=1.;ip=1.;}\n#endif\n float gk=st>1.5?.8")
h=one(h,"uniform vec2 uR;uniform float uPass;out vec2 p,w;","#if RM==1\nuniform highp sampler2D uFi;uniform vec3 uHp;\n#endif\nuniform vec2 uR;uniform float uPass;out vec2 p,w;")
i=h.index("return L.map(({p,s})");assert h[:i].count('L.push(mk(')==2
h=h[:i]+"L.push(mk('#version 300 es\\nlayout(location=0) in vec2 q;void main(){gl_Position=vec4(q,0,1);}',`#version 300 es\n"+open('hall_table.glsl').read()+"`)); // 8: the crowns\n"+h[i:]
h=one(h,"'uFi','uFl'])U[k]","'uFi','uFl','uPo','uHp'])U[k]")
h=one(h,"PR.fl=gl.createTexture();","PR.po=gl.createTexture();gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,PR.po);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,256,16,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const [k,v] of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0);PR.pf=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,PR.pf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,PR.po,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(PR[1].p);gl.uniform1i(PR[1].uPo,5);PR.fl=gl.createTexture();")
h=one(h,"  if((RS.has(5)||RS.has(1))&&T2!==PR.ft)","  if(RS.has(1)&&HL.T!==PR.pt){PR.pt=HL.T;const U=PR[8];gl.useProgram(U.p);gl.uniform1f(U.uT2,HL.T);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,PR.pf);gl.viewport(0,0,256,16);gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.enable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,PR.po);gl.activeTexture(gl.TEXTURE0)}\n  if(RS.has(5)&&T2!==PR.ft)")
h=one(h,"?.3+.5*uK:.05+.62*heat","?(RM==1?.38+.5*vQ[2].x:.3+.5*uK):.05+.62*heat")
h=one(h,"gl.uniform1f(U.uBt,B2);gl.uniform1f(U.uLive","gl.uniform1f(U.uBt,B2);if(r===1)gl.uniform3f(U.uHp,HL.a,HL.T,HL.c);gl.uniform1f(U.uLive")
# the Hall's own clocks (arcs, slow clock, slipping discs), at a pace that follows uLive (LV.k of hi4/live). They run on evenly when it changes, and the arcs find their way back onto the beat
h=one(h,"function pool(dF){const f=look","""const HL={a:0,T:0,c:0,b:null,t:0};
function hallClock(){const t=gt(),db=HL.b===null?0:Math.max(0,Math.min(.5,BTN-HL.b)),dt=HL.b===null?0:Math.max(0,Math.min(.2,t-HL.t)),L=Math.max(0,LV.k),m=(a,b,c)=>L<.4?a+(b-a)*L*2.5:b+(c-b)*(L-.4)/.6,ra=m(.25,.5,1);HL.b=BTN;HL.t=t;
  let e=BTN*ra;e=e-HL.a;e-=Math.round(e);HL.a=(HL.a+db*ra+([0,.4,1].some(x=>Math.abs(x-L)<1e-3)?e*Math.min(1,dt*1.5):0)+64)%64;HL.T=(HL.T+dt*m(.30,.50,1))%1000;HL.c=(HL.c+db*m(1/48,1/32,1/8))%1}
function pool(dF){const f=look""")
open('final/new.html','w',encoding='utf8').write(h)
