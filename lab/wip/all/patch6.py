"""python3 patch6.py [base.html] [out.html] : v49/index.html -> the page with a pair of objects per room. Every string must occur exactly once."""
import json,os,sys
from life import HEAD,VERT,VHEAD,CUBEV,CUBEF,obj
OBJ=obj()
D=os.path.dirname(os.path.abspath(__file__));A=sys.argv[1:];h=open(A[0] if A else D+'/base49.html',encoding='utf8').read()
def rep(a,b):
    global h
    assert h.count(a)==1,(h.count(a),a[:90]);h=h.replace(a,b)
# ---- the edge and its direction in one go, instead of five times (from blocks50, a plain saving)
BOX='''vec3 box(vec2 p){p-=vG.xy;float r=.27;vec2 k=abs(p)-vG.zw+r,o=max(k,0.),s=vec2(p.x<0.?-1.:1.,p.y<0.?-1.:1.);float l=length(o);
 return vec3(l+min(max(k.x,k.y),0.)-r,l>0.?s*o/l:k.x>k.y?vec2(s.x,0.):vec2(0.,s.y));}'''
i=h.index('float box(vec2 p){');j=h.index('-r;}',i)+4;h=h[:i]+BOX+h[j:]
rep('float d=box(p),e=.02,px=fwidth(p.x)*1.1;\n vec2 g=vec2(box(p+vec2(e,0))-box(p-vec2(e,0)),box(p+vec2(0,e))-box(p-vec2(0,e)))/(2.*e);','vec3 bx=box(p);float d=bx.x,px=fwidth(p.x)*1.1;vec2 g=bx.yz;\n#if RM<0\nint F=int(vM.z+.5);\n#else\nconst int F=RM;\n#endif\n')
# ---- vertex shader: room and turn of the block (aM.zw), its place in the finished patch (aB), how long that patch is (aE)
rep('layout(location=4) in vec2 aM;','layout(location=4) in vec4 aM;layout(location=5) in vec4 aB;layout(location=6) in vec2 aE;')
rep('flat out vec4 vC,vS;flat out vec2 vM;','flat out vec4 vC,vS,vM,vB,vG,vX,vY,vQ[4];flat out vec2 vE;flat out vec3 vH;'+VHEAD)
rep('vS=aS;vM=aM;','vS=aS;vM=aM;vB=aB;vE=aE;'+VERT);rep('*aP.z*.5;w=aP.xy','*aP.z*.5;o.x*=aM.w;w=aP.xy')
rep('flat in vec4 vC,vS;flat in vec2 vM;out vec4 o;','flat in vec4 vC,vS,vM,vG,vX,vY,vQ[4];flat in vec3 vH;out vec4 o;')
rep('vec3 c=vC.rgb;c=max(vec3(0),mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.45));','vec3 c=vC.rgb;')
rep('uPh,uAmp,uLook;uniform vec3 uRoom;\n','uPh,uAmp,uLook;uniform vec3 uRoom;'+HEAD)
# ---- the blocks and the finished patch
rep(' if(ty<.5){ // solid: a speaker',' if(F>0&&ty<1.5){'+OBJ+' }else if(ty<.5||F>0){ // the third kind is the speaker of before, in every room. Solid: a speaker')
rep(' {float q=r-uPh*1.5;col+=',' if(F==0||ty>1.5){float q=r-uPh*1.5;col+=')
rep(' if(st>.5){ // a finished patch melts',' if(st>.5&&F>0&&ty>1.5){float rim=exp(-abs(d+.05)*(15.-7.*uK));col+=(c*.3+.8)*rim*(.45+.6*uK);if(st>1.5)col=col*.55+c*.85+.08+vec3(.6)*rim;}else if(st>.5&&F==0){ // a finished patch melts')
rep('col=c*(.55+.3*dif+.1*(-p.y));sp*=.25;','col=c*(.55+.3*dif+.1*(-pp.y));sp*=.25;');rep('float R=r/(1.+.07*uK*(.3+heat));','vec2 pp=p;float ht=heat;if(F>0&&st>.5){float k=smoothstep(0.,.5,vB.w);pp=(p*.5+vB.xy*k)/mix(.5,vB.z,k);r=length(pp);ht=.42+.45*uK;}float R=r/(1.+.07*uK*(.3+ht));')
rep("dot(normalize(p+1e-4),vec2(-.4,-.8))","dot(normalize(pp+1e-4),vec2(-.4,-.8))");rep("abs(R-.74))*(.55+.7*heat)","abs(R-.74))*(.55+.7*ht)");rep("c*(.7+.8*heat)+vec3(.35)*smoothstep(.22,.0,length(p+vec2(.08,.1)))","c*(.7+.8*ht)+vec3(.35)*smoothstep(.22,.0,length(pp+vec2(.08,.1)))")
rep('float mark=ty>1.5?','float mark=ty>1.5&&F==0?');rep(':ty<.5?(smoothstep(.27,.23,r)',':ty<.5||F>0?(smoothstep(.27,.23,r)')
# ---- the page
rep('shade=(ty<.5||st>.5)?.97:.8;','shade=F>0&&st>.5?1.:(ty<.5||st>.5||F>0)?.97:.8;') # a dark middle stays dark over a bright room
rep('const FL=14,','const FL=22,');rep('[4,2,12]].forEach','[4,4,12],[5,4,16],[6,2,20]].forEach');rep("'uAmp','uRoom','uLook']","'uAmp','uRoom','uLook','uT2','uCa','uBt']")
rep('function tile(x,y,s,o,cols,heat,a=1,hop=0,st=0,mask=0,rot=0){if(tn>=MAXT)return;','''// each room has its own two objects. When the room changes, the blocks turn over one column after the other
const FACE={r:-1,was:0,at:-9},H0=[0,0,.5,9,0,0];function face(){const n=window.__face??(look?0:worldAt(gt())+1);if(FACE.r!==n){FACE.was=FACE.r<0?n:FACE.r;FACE.r=n;FACE.at=now()/1000}}
// where a finished patch has its heart: the middle of the largest rectangle in it. It glides there when the patch grows, and is kept from the block it began with, so it falls along with the patch
let patchSig='',patches=[];function hearts(dF){const id=(c,r)=>r*N+c,k=1-Math.exp(-dF*18),is=(c,r)=>c>=0&&c<N&&r>=0&&r<M&&mark.has(id(c,r));let sig='';for(const i of mark)if(grid[i])sig+=i+':'+grid[i].c+(patches.includes(grid[i].P)?' ':'!');
  if(sig!==patchSig){patchSig=sig;const seen=new Set(),used=new Set();patches=[];for(const i of mark){if(seen.has(i)||!grid[i])continue;const col=grid[i].c,l=[i];seen.add(i);for(const j of l){const c=j%N,r=(j/N)|0;for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]]){const n=id(c+a,r+b);if(is(c+a,r+b)&&!seen.has(n)&&grid[n]&&grid[n].c===col){seen.add(n);l.push(n)}}}
    const S2=new Set(l);let best=null;for(const j of l){const c=j%N,r=(j/N)|0;let w=99;for(let b=r;b<M;b++){let n=0;while(n<w&&c+n<N&&S2.has(id(c+n,b)))n++;w=Math.min(w,n);if(!w)break;const g=b-r+1,v=w*g+Math.min(w,g)*.5;if(!best||v>best.v)best={v,c,r,w,g}}}
    const R=Math.min(best.w,best.g)/2,t={x:best.c+best.w/2-.5,y:best.r+best.g/2-.5,R,ex:best.w/2-R,ey:best.g/2-R};
    let P=null,ai=0;for(const j of l){const o=grid[j].P;if(o&&!used.has(o)){ai=l.find(q=>grid[q]===o.a);if(ai!==undefined){P=o;break}}}
    if(P){P.x+=ai%N-P.ax;P.y+=((ai/N)|0)-P.ay}else{ai=i;P={a:grid[i],x:t.x,y:t.y,R,ex:t.ex,ey:t.ey,at:now()/1000}}P.ax=ai%N;P.ay=(ai/N)|0;P.t=t;used.add(P);patches.push(P);for(const j of l)grid[j].P=P}}
  const n=now()/1000;for(const P of patches)for(const q of['x','y','R','ex','ey'])P[q]+=(P.t[q]-P[q])*k;for(const i of mark){const o=grid[i];if(o&&o.P)o.h=[i%N-o.P.x,((i/N)|0)-o.P.y,o.P.R,n-o.P.at,o.P.ex,o.P.ey]}}
function tile(x,y,s,o,cols,heat,a=1,hop=0,st=0,mask=0,rot=0){if(tn>=MAXT)return;const fu=Math.min(1,Math.max(0,(now()/1000-FACE.at)*3-x/VW));''')
rep('o.bomb?2:o.spark?1:0],i)}','o.bomb?2:o.spark?1:0,fu<.5?FACE.was:FACE.r,FACE.was===FACE.r?1:Math.max(.04,Math.abs(Math.cos(fu*Math.PI))),...(st&&o.h||H0)],i)}')
rep('dying.push({k,c:grid[k].c,life:1});burst2','dying.push({k,c:grid[k].c,life:1,h:grid[k].h});burst2') # a cleared picture flies apart in its own pieces
rep('  const patchSet=new Set(q?patch.ks:[]);','  face();hearts(dF);const patchSet=new Set(q?patch.ks:[]);')
rep('hb=Math.exp(-hbP*5)*amp*(CALM?.6:1);','hb=Math.exp(-hbP*5)*amp*(CALM?.6:1);BTN=bt;')
rep('const FACE=' if False else '// each room has its own two objects.','let BTN=0; // beats since the first bar line, for the pictures on the blocks\n// each room has its own two objects.')
rep('gl.uniform1f(prog.uLook,look);','gl.uniform1f(prog.uLook,look);gl.uniform1f(prog.uT2,(CALM?t*.35:t)%1000);gl.uniform1f(prog.uCa,CALM?1:0);gl.uniform1f(prog.uBt,((BTN%64)+64)%64);') # Calm lights: everything in the pictures goes at a third
# ---- one program per room: no renderer then carries the other rooms along. While the blocks turn over from one room to the next, two of them draw
DEF='#ifndef RM\n#define RM -1\n#endif\n' # -1: every room in one program (only for the bench and the films)
rep('#version 300 es\nlayout(location=0) in vec2 q;layout(location=1)','#version 300 es\n'+DEF+'layout(location=0) in vec2 q;layout(location=1)')
rep('#version 300 es\nprecision highp float;in vec2 p,w;flat in vec4 vC','#version 300 es\n'+DEF+'precision highp float;\n#if RM==4\nuniform sampler2D uCube;\n#endif\nin vec2 p,w;flat in vec4 vC')
rep('void main(){p=q*(uPass>.5?1.12:1.75);','void main(){\n#if RM>=0\nif(max(int(aM.z+.5),0)!=RM){gl_Position=vec4(2.,2.,2.,1.);return;} // a block of another room\n#endif\np=q*(uPass>.5?1.12:1.75);')
# the melted slab and the picked looks belong to the old blocks only, so the rooms leave them out
rep('else if(st>.5&&F==0){ // a finished patch melts','\n#if RM<1\n else if(st>.5&&F==0){ // a finished patch melts');i=h.index('else if(uLook>3.5)col');i=h.index('\n',i);h=h[:i]+'\n#endif'+h[i:]
i=h.index('const prog=(()=>{');V0='gl.attachShader(p,sh(gl.VERTEX_SHADER,';j=h.index(V0,i)+len(V0);M='`));\ngl.attachShader(p,sh(gl.FRAGMENT_SHADER,';k=h.index(M,j);f0=k+len(M);M2='`));\ngl.linkProgram(p);gl.useProgram(p);';f1=h.index(M2,f0)
h=h[:i]+'''const PR=(()=>{const mk=(a,b)=>{const p=gl.createProgram(),s=[a,b].map((x,i)=>{const o=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(o,x);gl.compileShader(o);gl.attachShader(p,o);return o});gl.linkProgram(p);return{p,s}},VS='''+h[j:k]+'`,FS='+h[f0:f1]+'''`;
// program 0 = the blocks of before (picked looks), 1 to 5 = the rooms, 6 = the open cube, drawn once per frame. All are started first and asked for the result only then, so a phone can prepare them side by side
const L=[0,1,2,3,4,5].map(n=>mk(...[VS,FS].map(x=>x.replace('300 es','300 es\\n#define RM '+n))));L.push(mk(`'''+CUBEV+'`,`'+CUBEF+'''`));
return L.map(({p,s})=>{if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.error('error',s.map(o=>gl.getShaderInfoLog(o)).join(' '),gl.getProgramInfoLog(p));const U={p};for(const k of['uR','uT','uK','uS','uSw','uTen','uPass','uPh','uAmp','uRoom','uLook','uT2','uCa','uBt','uCube'])U[k]=gl.getUniformLocation(p,k);return U})})();
{gl.useProgram(PR[0].p);'''+h[f1+len(M2):]
i=h.index('const U={};for(const k of',h.index('{gl.useProgram(PR[0].p);'));E_='return U})();';j=h.index(E_,i)
h=h[:i]+'''
 PR.tx=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,PR.tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,400,256,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const [k,v] of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0);
 PR.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,PR.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,PR.tx,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(PR[4].p);gl.uniform1i(PR[4].uCube,2);gl.useProgram(PR[0].p)}'''+h[j+len(E_):]
i=h.index('function drawTiles(');j=h.index('tn=0;drawLaser(t,kk,cols,bph,true)}',i)
h=h[:i]+'''function drawTiles(t,kk,ten,sw,cols,bph,amp){const RS=new Set(),T2=(CALM?t*.35:t)%1000,B2=((BTN%64)+64)%64;let cube=0;for(let i=0;i<tn;i++){const r=Math.max(0,tb[i*FL+14]);RS.add(r);if(r===4&&tb[i*FL+7]===1)cube=Math.max(cube,tb[i*FL+11]>.5?36:12)}
  // Stereo: the open cube, once for all blocks. Before the board is begun, because changing the target halfway costs a phone dearly
  if(cube){const U=PR[6];gl.useProgram(U.p);gl.uniform1f(U.uT2,T2);gl.uniform1f(U.uBt,B2);gl.uniform1f(U.uCa,CALM?1:0);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,PR.fb);gl.viewport(0,0,400,256);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.blendEquation(gl.MAX);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,cube);gl.blendEquation(gl.FUNC_ADD);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,PR.tx);gl.activeTexture(gl.TEXTURE0)}
  gl.viewport(0,0,gcv.width,gcv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);if(!tn&&!LZ.length)return;drawLaser(t,kk,cols,bph,false);gl.bufferSubData(gl.ARRAY_BUFFER,0,tb,0,tn*FL);
  for(const q of[0,1])for(const r of RS){const U=PR[r];gl.useProgram(U.p);if(!q){gl.uniform1f(U.uLook,look);gl.uniform1f(U.uT2,T2);gl.uniform1f(U.uCa,CALM?1:0);gl.uniform1f(U.uBt,B2);gl.uniform2f(U.uR,VW,gcv.height/glr);gl.uniform1f(U.uT,t%1000);gl.uniform1f(U.uK,kk);gl.uniform1f(U.uTen,ten);gl.uniform1f(U.uPh,bph);gl.uniform1f(U.uAmp,amp);gl.uniform1f(U.uS,S);gl.uniform1f(U.uSw,sw);gl.uniform3f(U.uRoom,cols[0].r,cols[0].g,cols[0].b)}gl.uniform1f(U.uPass,q);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,tn)}
  gl.useProgram(PR[0].p);'''+h[j:]
rep('for(const c of[0,1,2])tile(50,50,20,{c},[WHITE,WHITE,WHITE],0);for(const ty','for(const r of[1,2,3,4,5,0]){FACE.was=FACE.r=r;for(const c of[0,1,2])tile(50,50,20,{c},[WHITE,WHITE,WHITE],0,1,0,c<2?1:0);if(r)drawTiles(0,0,0,-1e4,[WHITE,WHITE,WHITE],0,0)}FACE.r=-1;for(const ty')
assert 'prog.uPass' not in h
open(A[1] if len(A)>1 else D+'/index6.html','w',encoding='utf8').write(h)
i=h.index('#version 300 es\n'+DEF+'layout(location=0)');v=h[i:h.index('`',i)];j=h.index('#version 300 es',i+20);f=h[j:h.index('`',j)]
os.makedirs(D+'/raw',exist_ok=True);json.dump({'0':v,'1':f,'cv':CUBEV,'cf':CUBEF,'fl':22},open(D+'/raw/shader6.json','w'));print('ok',len(h),'shader',len(f))
