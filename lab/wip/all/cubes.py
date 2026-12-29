# python3 cubes.py <lab/blocks.js or a built page> [<out>] : the cubes that fly into the room after a drop show the blocks of the present room. Safe to run twice.
# One picture per room, solid on the left, open on the right, white on dark: the cube's own colour does the rest. All five are drawn and handed over before play; which half a cube shows follows from its number, as its colour does.
import sys
s=open(sys.argv[1]).read()
if 'cubeR=' in s:print('cubes: already done');sys.exit()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]);s=s.replace(a,b)
i=s.index("cubeMk=hex=>{");j=s.index("cubeG=(()=>",i)
s=s[:i]+r'''cubeMk=w=>{const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d'),L=(o,f,a=1)=>{x.globalAlpha=a*.28;x.lineWidth=o*2.6;x.beginPath();f();x.stroke();x.globalAlpha=a;x.lineWidth=o;x.beginPath();f();x.stroke();x.globalAlpha=1},P=(r,n=6)=>{for(let i=0;i<=n;i++)x.lineTo(64+Math.cos(i*2*PI/n)*r,64+Math.sin(i*2*PI/n)*r);x.closePath()},Q=r=>x.roundRect?x.roundRect(64-r,64-r,2*r,2*r,r*.18):x.rect(64-r,64-r,2*r,2*r),C=r=>{x.moveTo(64+r,64);x.arc(64,64,r,0,7)},glow=(X,Y,r,a)=>{const g=x.createRadialGradient(X,Y,2,X,Y,r);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)};
  for(const k of[0,1]){x.save();x.translate(k*128,0);x.beginPath();x.rect(0,0,128,128);x.clip();x.fillStyle=k?'#161616':'#303030';x.fillRect(0,0,128,128);x.strokeStyle='#fff';x.lineJoin=x.lineCap='round';glow(64,64,72,k?.10:.34);
    if(w===0){if(!k){glow(64,104,86,.75);for(const [q,a] of[[30,1],[48,.7],[66,.45]])L(5,()=>x.arc(64,104,q,PI,2*PI),a);x.fillStyle='#fff';x.beginPath();x.arc(64,104,20,PI,2*PI);x.fill();L(4,()=>{x.moveTo(12,105);x.lineTo(116,105)})} // the Hall: a sunrise and an eclipse
      else{glow(64,64,62,.95);for(let i=0;i<16;i++)L(2.5,()=>{const a=i*PI/8+.2,R=i&1?48:55;x.moveTo(64+Math.cos(a)*34,64+Math.sin(a)*34);x.lineTo(64+Math.cos(a)*R,64+Math.sin(a)*R)},.6);x.fillStyle='#050505';x.beginPath();C(30);x.fill();L(4,()=>C(31))}}
    else if(w===1){if(!k){x.fillStyle='rgba(255,255,255,.55)';x.beginPath();Q(13);x.fill();[[13,7,1],[29,9,.95],[46,5,.6]].forEach(([q,o,a])=>L(o,()=>Q(q),a))}else for(const [q,o,a] of[[46,4,1],[36,3.5,.85],[27,3,.7],[19,2.5,.55],[12,2,.45]])L(o,()=>Q(q),a)} // Hi: a square that ripples, squares inside each other
    else if(w===2){if(!k){const D=[[.96,.29],[.02,1],[-.94,.33],[-.60,-.80],[.57,-.82]],F=[3.5,5.0,5.1,1.2,2.8],I=x.getImageData(0,0,1,1)&&x.getImageData(0,0,128,128),A=I.data;for(let p=0;p<16384;p++){const X=((p%128)/128-.5)*1.05,Y=((p>>7)/128-.5)*1.05;let f=.07,a=0,b=0;D.forEach(([u,v],i)=>{const q=8.5*(u*X+v*Y)+F[i],m=8.5*Math.sin(q);f+=Math.cos(q);a-=m*u;b-=m*v});const d=Math.abs(f)/Math.sqrt(a*a+b*b+4),v=48+207*Math.min(1,Math.max(0,(.032-d)/.010))+90*Math.exp(-d*d*180);A[p*4]=A[p*4+1]=A[p*4+2]=Math.min(255,v)}x.putImageData(I,0,0)} // DC10: winding lines and a curl
      else L(8,()=>{for(let i=0;i<=90;i++){const t=i/90,q=47-39*t,a=t*2.1*2*PI;x.lineTo(64+Math.cos(a)*q,64+Math.sin(a)*q)}})}
    else if(w===3){if(!k){L(5,()=>C(46));L(3,()=>C(36),.6);L(4,()=>C(25),.85);glow(64,64,20,.9);x.fillStyle='#fff';x.beginPath();C(11);x.fill();for(let i=0;i<4;i++){x.beginPath();x.arc(i&1?113:15,i>1?113:15,4,0,7);x.fill()}} // Stereo: a speaker and a sound wave
      else[16,34,52,30,44,22,12].forEach((h,i)=>L(6,()=>{x.moveTo(19+i*15,64-h*.85);x.lineTo(19+i*15,64+h*.85)}))}
    else{if(!k){const g=x.createLinearGradient(20,20,108,108);g.addColorStop(0,'#fff');g.addColorStop(.5,'#8a8a8a');g.addColorStop(1,'#eee');x.fillStyle=g;x.beginPath();P(44);x.fill();L(5,()=>P(50))}else for(const [q,o,a] of[[51,6,1],[37,5,.8],[24,4,.65],[12,4,.9]])L(o,()=>P(q),a)} // Pacha: honey in a hexagon, hexagons inside each other
    x.globalAlpha=.8;x.lineWidth=5;x.strokeRect(3,3,122,122);x.restore()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t},cubeR=[0,1,2,3,4].map(cubeMk),'''+s[j:]
r("map:cubeT}),NCU)","map:cubeR[0]}),NCU)")
r("renderer.initTexture(cubeH);","cubes.material.onBeforeCompile=o=>{o.vertexShader=o.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\\nvMapUv.x=vMapUv.x*.5+(gl_InstanceID%2==1?.5:0.);')};cubeR.forEach(t=>renderer.initTexture(t));")
r("cubes.material.map=!look&&worldAt(t)===4?cubeH:cubeT;","cubes.material.map=cubeR[worldAt(t)]||cubeR[0];")
open(sys.argv[-1],'w').write(s);print('cubes ok')
