# edges.py final : puts into final/patch6.py: round inner corners of L shapes (all rooms), a hexagon on the flying cubes in Pacha
import sys
f=sys.argv[1]+'/patch6.py';s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]);s=s.replace(a,b)
i=s.index("BOX='''");j=s.index("'''",i+8)+3
s=s[:i]+"""BOX='''vec3 box(vec2 p0){vec2 p=p0-vG.xy;float r=.27;vec2 k=abs(p)-vG.zw+r,o=max(k,0.),s=vec2(p.x<0.?-1.:1.,p.y<0.?-1.:1.);float l=length(o);
 vec3 b=vec3(l+min(max(k.x,k.y),0.)-r,l>0.?s*o/l:k.x>k.y?vec2(s.x,0.):vec2(0.,s.y));
 if(uPass>.5&&vS.w>.5&&vN.w>-.5){ // the inner corner of an L: the empty cell counts as a rounded one, seen from the three cells round it
  s=vec2(p0.x<0.?-1.:1.,p0.y<0.?-1.:1.);vec2 a=p0*s;bool X=s.x*vG.x+vG.z>1.,Y=s.y*vG.y+vG.w>1.,D=(s.y<0.?(s.x<0.?vN.x:vN.y):(s.x<0.?vN.z:abs(vN.w)))>.5;
  vec2 t=vec2(-1.);if(X&&Y&&!D)t=1.17-a;else if(X&&!Y&&D)t=vec2(a.x-.83,1.17-a.y);else if(Y&&!X&&D)t=vec2(1.17-a.x,a.y-.83);
  if(min(t.x,t.y)>0.){l=length(t);float e=r-l;if(!(X&&Y)||e>b.x){vec2 g=t/l;b=vec3(e,s*(X&&Y?g:X?vec2(-g.x,g.y):vec2(g.x,-g.y)));}}}
 return b;}'''"""+s[j:]
r("flat in vec4 vC,vS,vM,vG,","flat in vec4 vC,vS,vN,vM,vG,");r("flat out vec4 vC,vS,vM,","flat out vec4 vC,vS,vN,vM,")
r("rep('vS=aS;vM=aM;','vS=aS;vM=aM;","rep('vS=aS;vM=aM;','vS=aS;vM=aM;{int dg=int(aM.y+.5)>>2;vM.y=mod(aM.y+.01,4.)-.01;vN=vec4(dg&1,(dg>>1)&1,(dg>>2)&1,(dg&16)>0?float((dg>>3)&1):-1.);}") # which of the four cells across the corners belong to the same patch (16 = told at all)
i=s.index("# ---- the page")
s=s[:i]+'''# ---- round inner corners, and the flying cubes in Pacha
rep('m?(same(c-1,r)?1:0)+','m?(o.dg=16+(same(c-1,r-1)?1:0)+(same(c+1,r-1)?2:0)+(same(c-1,r+1)?4:0)+(same(c+1,r+1)?8:0),same(c-1,r)?1:0)+')
rep('const NCU=90,cubeT=(()=>{','const NCU=90,cubeMk=hex=>{');rep('x.beginPath();x.arc(64,64,r,0,7);x.stroke()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t})(),','x.beginPath();if(hex){for(let i=0;i<7;i++)x.lineTo(64+Math.cos(i*PI/3)*r*1.16,64+Math.sin(i*PI/3)*r*1.16);x.closePath();if(r<20)x.fillStyle="#fff",x.fill()}else x.arc(64,64,r,0,7);x.stroke()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t},cubeT=cubeMk(0),cubeH=cubeMk(1),')
rep('function cubeShow(t,cols,kick){','renderer.initTexture(cubeH);/* ready before play, or a phone stops for it */function cubeShow(t,cols,kick){')
rep('if(!cubes.visible)return;const b=a*4,','if(!cubes.visible)return;cubes.material.map=!look&&worldAt(t)===4?cubeH:cubeT;const b=a*4,')
'''+s[i:]
r("o.bomb?2:o.spark?1:0,room,wd,...hh],tn++*FL)","(o.bomb?2:o.spark?1:0)+(s2>.5&&o.dg?4*o.dg:0),room,wd,...hh],tn++*FL)")
open(f,'w').write(s)
