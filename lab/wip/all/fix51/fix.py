"""python3 fix.py SRC OUT : the fixes on top of any life.py and patch6.py (the texts of the objects may differ). Each old text must occur exactly once."""
import sys,os
R=[]
def c(n,f,a,b):R.append((n,f,a,b))
L,P='life.py','patch6.py'
# ---- 2, 3, 6: patches cross-fade, single blocks fade out over the finished picture
c('2/3/6',P,"rep('o.bomb?2:o.spark?1:0],i)}','o.bomb?2:o.spark?1:0,fu<.5?FACE.was:FACE.r,FACE.was===FACE.r?1:Math.max(.04,Math.abs(Math.cos(fu*Math.PI))),...(st&&o.h||H0)],i)}')",
"""rep('const c=cols[o.c],i=tn++*FL;tb.set([x,y,s,rot,c.r,c.g,c.b,o.c,heat,hop,a,st,mask,o.bomb?2:o.spark?1:0],i)}','''const c=cols[o.c],n9=now()/1000,put=(room,wd,al,s2,ht,m,hh)=>{if(tn<MAXT)tb.set([x,y,s,rot,c.r,c.g,c.b,o.c,ht,hop,al,s2,m,o.bomb?2:o.spark?1:0,room,wd,...hh],tn++*FL)};
  // a finished patch never turns: its picture melts from one room into the next, the whole patch at once (wd 2 = lies over another tile, so no glow of its own)
  if(st&&o.h){const u=FACE.was===FACE.r?1:Math.min(1,Math.max(0,(n9-FACE.at)*3-(x-o.h[0]*s)/VW)),k=u*u*(3-2*u),R0=k<1?FACE.was:FACE.r;put(R0,1,a,st,heat,mask+(o.hm||0),o.h);if(k>0&&k<1)put(FACE.r,2,a*k,st,heat,mask+(o.hm||0),o.h);
    // blocks that join without gliding: each fades out where it lies, over the finished picture (wd 3 = as calm as a block at rest)
    const f=1-(n9-(o.j||-9))/.25;if(f>0&&FACE.r>0){const z=s;s*=1.02-.02*f;put(k<.5?R0:FACE.r,3,a*f*f*(3-2*f),0,.06+Math.max(0,heat-.4)*.45,0,H0);s=z}return}
  put(fu<.5?FACE.was:FACE.r,FACE.was===FACE.r?1:Math.max(.04,Math.abs(Math.cos(fu*Math.PI))),a,st,heat,mask,H0)}''')""")
c('2/3/6',P,"dying.push({k,c:grid[k].c,life:1,h:grid[k].h});burst2","dying.push({k,c:grid[k].c,life:1,h:grid[k].h,hm:grid[k].hm});burst2")
c('2/3/6',P,"rep('*aP.z*.5;w=aP.xy','*aP.z*.5;o.x*=aM.w;w=aP.xy')","rep('*aP.z*.5;w=aP.xy','*aP.z*.5;if(aM.w<1.5)o.x*=aM.w;w=aP.xy')")
c('2/3/6',P,"if(max(int(aM.z+.5),0)!=RM){","if(max(int(aM.z+.5),0)!=RM||aM.w>1.5&&uPass<.5){")
c('2/3/6',P,"// a block of another room","// a block of another room, or the glow of one that lies over another")
c('2/3/6',P,"rep('vec3 c=vC.rgb;c=max(","rep('bool rest=al>.985&&al<.995;','bool rest=al>.985&&al<.995||vM.w>2.5;')\nrep('vec3 c=vC.rgb;c=max(")
c('2/3/6',P,"const RS=new Set(),T2=","const RS=new Set(FACE.was!==FACE.r&&FACE.was>=0?[FACE.was]:[]),T2=") # the old room lies underneath
c('3/6',P,"let patchSig='',patches=[];","let patchSig='',patches=[];// o.hm: how many objects stand side by side in a long patch, and how clearly they show\n")
c('3/6',P,"patchSig=sig;const seen=new Set(),used=new Set();patches=[];","patchSig=sig;const seen=new Set(),used=new Set(),had=new Set(patches);patches=[];")
c('3/6',P,"else{ai=i;P={a:grid[i],x:t.x,y:t.y,R,ex:t.ex,ey:t.ey,at:now()/1000}}","else{ai=i;P={a:grid[i],x:t.x,y:t.y,R,ex:t.ex,ey:t.ey,at:n0,size:l.length,fade:l.length>4||col===2}}\n    // four blocks glide together; any other shape, and all that joins later, fades in where it lies, so nothing is cut at the edge of a cell\n    const more=l.length!==P.size;if(more&&n0-P.at<.5&&!P.fade){P.fade=true;for(const j of l)grid[j].j=n0}P.size=l.length;for(const j of l){const o=grid[j];if(o.P!==P&&!had.has(o.P))o.j=P.fade||more||n0-P.at>.5?n0:-9}\n    {const a=t.ex>=t.ey?0:1,n=Math.min(7,Math.floor(1+(a?t.ey:t.ex)/R+.02)),m=n>1?n*16+a*128:16;if(!P.m)P.m=P.tm=m,P.na=-9;else if(m!==P.tm)P.tm=m,P.na=n0}")
c('3/6',P,"let sig='';for(const i of mark)","let sig='';const n0=now()/1000;for(const i of mark)")
c('3/4/6',P,"const n=now()/1000;for(const P of patches)for(const q of['x','y','R','ex','ey'])P[q]+=(P.t[q]-P[q])*k;","const n=n0;for(const P of patches){for(const q of['x','y','R','ex','ey'])P[q]+=(P.t[q]-P[q])*k;const u=n-P.na;if(u>=.1)P.m=P.tm;P.hm=P.m+256*Math.round(31*(u<.1?1-u*10:Math.min(1,(u-.1)*6)))}")
c('3/4/6',P,"o.h=[i%N-o.P.x,((i/N)|0)-o.P.y,o.P.R,n-o.P.at,o.P.ex,o.P.ey]}}","{o.h=[i%N-o.P.x,((i/N)|0)-o.P.y,o.P.fade?-o.P.R:o.P.R,n-o.P.at,o.P.ex,o.P.ey];o.hm=o.P.hm}}}")
c('6',P,"float k=smoothstep(0.,.5,vB.w);pp=","float k=vX.x;pp=")
c('3/6',L,"g_=sl?smoothstep(0.,.5,aB.w):0.,he=","g_=sl?(aB.z<0.?1.:smoothstep(0.,.5,aB.w)):0.,he=")
c('3/6',L,"Z=mix(.5,aB.z,g_),T=uT2","Z=mix(.5,abs(aB.z),g_),T=uT2")
c('3/6',L,"lf=aS.z>.985&&aS.z<.995?.55:1.","lf=aS.z>.985&&aS.z<.995||aM.w>2.5?.55:1.")
c('3/6',L," int Rm=int(aM.z+.5);bool lamp"," vB.z=abs(aB.z); // a size below 0: no gliding, the big picture is there at once\n {int k=m>>4;vec2 l_=1.+aE*g_/Z,n=floor(l_+.02);vE4=vec4(aE,k==0?(n.x>n.y?n.x:-n.y):(k&8)>0?-float(k&7):float(k&7),k==0?1.:float(m>>8)/31.);} // how many side by side (below 0: one above the other), and how clearly\n int Rm=int(aM.z+.5);bool lamp")
c('3/6',L,"bool sl=st>.5,tr=sl&&vB.w<.5;","bool sl=st>.5,tr=sl&&vX.x<.999;")
c('4',P,"uniform vec3 uRoom;'+HEAD)","uniform vec3 uRoom;'+HEAD.replace('flat in vec2 vE;','flat in vec4 vE4;\\n#define vE vE4.xy'))")
# ---- 4: how many side by side comes from the page and is faded, not counted per pixel
c('4',P,"rep('vS=aS;vM=aM;','vS=aS;vM=aM;vB=aB;vE=aE;'+VERT)","rep('vS=aS;vM=aM;','vS=aS;vM=aM;vB=aB;'+VERT)")
c('4',P,"flat out vec2 vE;","flat out vec4 vE4;")
c('4',L,"    return '\\n#if RM<0||RM==%d\\n'%r+W(cond,body)","    body=many(body)\n    return '\\n#if RM<0||RM==%d\\n'%r+W(cond,body)")
c('4',L,"def I(r,cond,body):","def many(b): # several side by side: their number comes from the page (vE4.z) and they fade when it changes (vE4.w)\n    k='m=floor(L+.02)';return b if k not in b else b.replace(k,'m=vec2(max(vE4.z,1.),max(-vE4.z,1.))')+'if(sl)col*=vE4.w;'\ndef I(r,cond,body):")
c('4',L,"W('Rm==4&&ty>.5',CUBE)+","W('Rm==4&&ty>.5',many(CUBE))+")
c('4',L,"W('Rm==4&&ty>.5',CUBET)+","W('Rm==4&&ty>.5',many(CUBET))+")
# ---- 7: lit by the light: the picture stays
LIT="col=col*.55+c*.85+.08+vec3(.6)*rim;"
NEW="col=col*1.12+c*c*.34+c*.14+(c*.35+.25)*rim;"
c('7',L,LIT,NEW);c('7',P,LIT,NEW)
c('7',P,"# ---- the page\n","rep('*sw*.7+uRoom','*sw*(F>0&&st>.5?.7-.6*h:.7)+uRoom') # the light that comes near whitens the edge of a finished picture, not the picture\n# ---- the page\n")
# ---- 5
c('2/3/6',P,"# ---- the page\n","# ---- the page\nrep('MAXT=260','MAXT=400') # room for the tiles that lie over others\n")
c('5',P,"# ---- the page\n","# ---- the page\nrep(\"psyB>.5?'4 SPEAKERS OR 4 LAMPS MAKE A SQUARE'\",\"psyB>.5?(look>0?'4 SPEAKERS OR 4 LAMPS MAKE A SQUARE':'4 OF THE SAME MAKE A SQUARE')\")\n")
R=[r for r in R if r]
if __name__=='__main__':
    S,O=sys.argv[1:3];T={f:open(S+'/'+f).read() for f in(L,P)}
    for n,f,a,b in R:
        assert T[f].count(a)==1,(n,f,T[f].count(a),a[:110]);T[f]=T[f].replace(a,b)
    os.makedirs(O,exist_ok=True)
    for f in T:open(O+'/'+f,'w').write(T[f])
