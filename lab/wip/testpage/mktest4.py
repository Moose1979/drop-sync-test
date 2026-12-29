# python3 mktest.py <builder's page> <out dir> : test page, always in Pacha, own scores, a button for today's blocks / new ones
import sys,os,shutil
src,out=sys.argv[1:3];s=open(src).read();R='/home/user/drop-sync-test/v50/'
def sw(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b)
sw('worldAt=t=>OPEN?OPEN.w:(SONG.world+dropsBefore(t)+roomTurns().filter(x=>t>=x).length)%NWORLD;','worldAt=t=>window.__room??4;')
sw('<title>Block Party v49</title>','''<title>Block test</title><meta name="robots" content="noindex">
<script>
if(!/[?&]s=/.test(location.search))location.replace(location.pathname+'?s=ritmo');
// scores and settings made here stay here; the real game's are only read
(()=>{const P='blocktest:',S=Storage.prototype,g=S.getItem,w=S.setItem,r=S.removeItem;
S.getItem=function(k){if(k==='htb-look')return null;const v=g.call(this,P+k);return v===null?g.call(this,k):v};
S.setItem=function(k,v){w.call(this,P+k,v)};S.removeItem=function(k){r.call(this,P+k)}})();
</script>''')
i=s.rindex('</body>')
s=s[:i]+'''<div id="bt" style="position:fixed;z-index:99999;right:8px;top:calc(env(safe-area-inset-top,0px) + 96px);font:700 10px system-ui;text-align:center;color:#fff">
<button id="btb" style="font:inherit;color:#fff;background:#000a;border:1px solid #fff6;border-radius:12px;padding:9px 8px">NEW</button><div id="btf" style="margin-top:3px;text-shadow:0 0 4px #000,0 0 4px #000;pointer-events:none"></div></div>
<script>(()=>{const b=document.getElementById('btb'),f=document.getElementById('btf');let old=false;
for(const e of['touchstart','touchmove','touchend','pointerdown','pointermove','pointerup','mousedown','mouseup'])b.addEventListener(e,x=>x.stopPropagation());
b.addEventListener('click',e=>{e.stopPropagation();old=!old;window.__face=old?0:undefined;b.textContent=old?'TODAY':'NEW'});
let n=0,slow=0,t0=performance.now(),l=t0;(function k(t){n++;if(t-l>34)slow++;l=t;if(t-t0>2000){f.textContent=Math.round(n*1000/(t-t0))+' fps · '+slow+' slow';n=slow=0;t0=t}requestAnimationFrame(k)})(t0)})();</script>
'''+s[i:]
# Pacha's colours change 45 to 90 s after the last time (the user's rule): on a drop, when four squares or more go (lasers, lights out) or as Hands Up opens; if nothing happens, on the first 8-bar line after 80 s. Never in a quiet part. Room and blocks together, within a bar: always a warm solid and a cool open one
sw("return w===4?[b,a,bc.clone()]","return w===4&&!pairOff?[a,b,bc.clone()]:w===4?[b,a,bc.clone()]")
sw("if(g<.16)a.lerp(HARD[w],1-Math.max(0,(g-.1)/.06));","if(g<.16)a.lerp(HARD[w],1-Math.max(0,(g-.1)/.06));const pairOff=!pairOn();if(PAIRS[w]&&!pairOff){pairC(w,0,a);pairC(w,1,b)}")
sw("const COL=()=>{","const PAIRS=[0,[[0xff4ae4,0x2aa4ff],[0xff7a1e,0x10d0e0],[0xff2c62,0x7a50ff]],0,[[0xff4a3a,0x4a78ff],[0xff9a1e,0x2c50ff],[0xff2ca8,0x10d0c8]],[[0xffa62e,0x7a4cff],[0xff38a8,0x2c78ff],[0xff8a2a,0x10b4ff]]].map(R=>R&&R.map(p=>p.map(x=>new THREE.Color(x))));const _pw=new THREE.Color(),pairE=()=>{const i=window.__pal===2?0:PC.i,f=Math.min(1,Math.max(0,(gt()-PC.at)/BAR));return[i,i?f*f*(3-2*f):1]},pairOn=()=>!OPEN&&window.__pal!==0,_ph=window.__pairHi=(w,o)=>PAIRS[w]&&pairOn()?pairC(w,w===1?1:0,o):null,pairC=(w,k,o)=>{const[i,e]=pairE(),R=PAIRS[w];return o.copy(R[(i+2)%3][k]).lerp(R[i%3][k],e)};let PC={i:0,at:-99,last:0,d:0,ev:0,h:0,s:null};const pairStep=t=>{if(PC.s!==SONG||t<PC.last-2){PC.s=SONG;PC.last=T0;PC.d=dropsBefore(t);PC.ev=0}const d=dropsBefore(t),hu=levelNow()===3,e=t-PC.last,on=d>PC.d||(PC.ev&&t-PC.ev<SPB*2)||(hu&&!PC.h);const b8=(t-T0)%(8*BAR)<.2;PC.d=d;PC.h=hu;PC.ev=0;if(playing&&!OPEN&&!calm(t)&&((e>=45&&on)||(e>=80&&b8))){PC.i++;PC.at=t;PC.last=t;(window.__pc=window.__pc||[]).push([+t.toFixed(1),d,on?1:0])}};const COL=()=>{")
sw("function djGo(n){","function djGo(n){if(n>=4)PC.ev=gt();")
sw("LAB.tick=(t,dF,wi,quiet,kick)=>{layout();","LAB.tick=(t,dF,wi,quiet,kick)=>{pairStep(t);layout();")
# the room's own lights take the warm colour of the pair: Hi's rigs and screen, Stereo's bulbs (the ball stays silver)
sw("cur.hi.lerp(C.set(P.hi),k);","cur.hi.lerp(window.__pairHi&&window.__pairHi(wi,C)||C.set(P.hi),k);")
sw("U={v:{value:new Float32Array(16)},pk:","U={cA:{value:new THREE.Color(.03,.34,2.4)},cB:{value:new THREE.Color(.95,.10,2.)},v:{value:new Float32Array(16)},pk:")
sw("uniform float v[16],pk[16],uK;varying vec2 vU;","uniform float v[16],pk[16],uK;uniform vec3 cA,cB;varying vec2 vU;")
sw("mix(vec3(.03,.34,2.4),vec3(.95,.10,2.0),","mix(cA,cB,")
sw(" if(wi===1){const sz="," if(wi===3&&pairOn()){ST.bulbs.material.color.copy(pairC(3,0,_pw));}if(wi===1){if(pairOn()){pairC(1,0,_pw);MK.eq.U.cA.value.copy(_pw).lerp(WHITE,.55).multiplyScalar(2.);pairC(1,0,_pw);MK.eq.U.cB.value.copy(_pw).multiplyScalar(1.7)}const sz=")
sw("o.setColorAt(i,_lc.setRGB(1.,.5,.9)","o.setColorAt(i,(pairOn()?pairC(1,1,_lc).lerp(WHITE,.12).multiplyScalar(1.25):_lc.setRGB(1.,.5,.9))")
# the room's hexagons in the colours of the blocks: uM 0 = as in v49, 1 = violet and gold, 2 = violet, pink and gold
T="float k=fract((floor(d*2.-ph))*.5)*2.;return vec3(.012,.012,.09)+mix(vec3(.05,.13,1.),vec3(.75,.06,1.),k)*l*1.25;}"
assert s.count(T)==2
s=s.replace(T,"""float n=floor(d*2.-ph),k=fract(n*.5)*2.,m=mod(n,3.);vec3 V=uV2,G=uG,P=vec3(.80,.06,.95);
 vec3 a=uM<.5?mix(vec3(.05,.13,1.),vec3(.75,.06,1.),k):mix(V,G*.9,k);return (uM<.5?vec3(.012,.012,.09):vec3(.022,.010,.075))+a*l*1.25;}""")
sw("uniform float uK,uT,uV,uS,uF;varying vec2 vL,vC;","uniform float uK,uT,uV,uS,uF,uM;uniform vec3 uG,uV2;varying vec2 vL,vC;")
sw("uniform float uK,uT,uV,uF;varying vec2 vL,vU;","uniform float uK,uT,uV,uF,uM;uniform vec3 uG,uV2;varying vec2 vL,vU;")
sw("uS:{value:0},uF:{value:0}},mk=mir","uS:{value:0},uF:{value:0},uM:{value:1},uG:{value:new THREE.Color()},uV2:{value:new THREE.Color()}},mk=mir")
sw("u.uK.value=kick;u.uT.value=bt;u.uF.value=t;MK.hv","u.uK.value=kick;u.uM.value=window.__pal??1;{let c=COL();if(PSYONE&&psyB>.02)c=psyAll(c,bt);const f=(o,x)=>{o.copy(x);const m=Math.max(o.r,o.g,o.b,.01);o.multiplyScalar(1/m)};f(u.uG.value,c[0]);f(u.uV2.value,c[1])}u.uT.value=bt;u.uF.value=t;MK.hv")
sw("""let old=false;""","""let old=false,pal=1;const b3=document.getElementById('btr');let ri=0;b3.addEventListener('click',e=>{e.stopPropagation();const L=[[4,'PACHA'],[1,'HI'],[3,'STEREO'],[2,'DC10'],[0,'HALL']];ri=(ri+1)%L.length;window.__room=L[ri][0];b3.textContent=L[ri][1]});for(const e of['touchstart','touchmove','touchend','pointerdown','pointermove','pointerup','mousedown','mouseup'])b3.addEventListener(e,x=>x.stopPropagation());const b2=document.getElementById('btc');b2.addEventListener('click',e=>{e.stopPropagation();pal=(pal+1)%3;window.__pal=pal;b2.textContent=['ROOM v49','COLOURS CHANGE','COLOURS STAY'][pal]});for(const e of['touchstart','touchmove','touchend','pointerdown','pointermove','pointerup','mousedown','mouseup'])b2.addEventListener(e,x=>x.stopPropagation());""")
sw(""">NEW</button>""",""">BLOCKS NEW</button><br><button id="btr" style="font:inherit;color:#fff;background:#000a;border:1px solid #fff6;border-radius:12px;padding:9px 8px;margin-top:6px">PACHA</button><br><button id="btc" style="font:inherit;color:#fff;background:#000a;border:1px solid #fff6;border-radius:12px;padding:9px 8px;margin-top:6px">COLOURS CHANGE</button>""")
sw("old?'TODAY':'NEW'","old?'BLOCKS TODAY':'BLOCKS NEW'")
os.makedirs(out,exist_ok=True);open(out+'/index.html','w').write(s)
for d in('rooms','snd'):shutil.copytree(R+d,out+'/'+d,dirs_exist_ok=True)
