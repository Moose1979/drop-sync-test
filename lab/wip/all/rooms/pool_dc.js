// ---- DC10. Solid = lines as on a sounding plate. Nothing is worked out here but where each block lies in one endless figure (h: place, how far the join is, what it was before): a finished patch is a window on it,
// so any outline is filled in one piece, and on a join the lines of the single blocks flow into the large figure. Whatever hangs together shares one place; a patch keeps it as it falls or grows.
// Open = a CURL that winds inwards without end: its round field is bent to the outline, a long or ragged patch gets a curl for each part, noted once for each shape in a picture, 10 by 10 points a block. A join: the old goes dark (a tenth of a second), then the new one draws itself
const PO={n:0,buf:new Float32Array(160*160*4),used:0},EM=new Float32Array(1),SHP=new Map(),T1=.10,T2=.30,T3=.7;
// the parts of a shape: the fattest rectangle first, never longer than one and a half times its width, a leftover block by itself: only round curls. For each: its middle, half its sides, how fat
function lnParts(C){const left=new Set(C.map(c=>c[0]+c[1]*64)),W=[];while(left.size){let b=null,bs=0;for(const k of left)for(let h=1,mw=9;h<6&&left.has(k+(h-1)*64);h++){let w=0;while(w<mw&&left.has(k+(h-1)*64+w))w++;mw=w;for(let v=1;v<=w;v++){if(Math.max(v,h)>Math.min(v,h)*(Math.min(v,h)>1?1.5:1))continue;const q=v*h*Math.min(v,h)**.6-Math.abs(v-h)*.05;if(q>bs+1e-6){bs=q;b=[k&63,k>>6,v,h]}}}
    const [x,y,w,h]=b,own=new Set();for(let r=0;r<h;r++)for(let c=0;c<w;c++){own.add(x+c+(y+r)*64);left.delete(x+c+(y+r)*64)}const m=Math.min(w,h)/2-.165;W.push({x:x+(w-1)/2,y:y+(h-1)/2,a:w/2-.165,b:h/2-.165,own,m,T:m<.5?1.13:Math.min(3.9,2.13+(m-.335)*1.25)})}return W}
// what the drawing needs, for 10 by 10 points of every block: the point in the round field, how much it is stretched there
function lnNote(Z){const G=8,R=new Map();for(const p of Z.W){const at=(x,y)=>{const u=(x-p.x)/p.a,v=(y-p.y)/p.b,h=Math.hypot(u,v)||1e-6,n=p.m>.5?2.9:2.3,q=(Math.abs(u/h)**n+Math.abs(v/h)**n)**(1/n);return[u*q*.335,v*q*.335,h*q]};for(const k of p.own){const c=k&63,r=k>>6,E=new Float32Array(800);let e=0;for(let j=-1;j<=G;j++)for(let i=-1;i<=G;i++,e+=8){const x=c-.5+(i+.5)/G,y=r-.5+(j+.5)/G,a=at(x,y),b=at(x+.02,y),d=at(x,y+.02),g=Math.hypot(b[2]-a[2],d[2]-a[2])/.02;E[e+4]=a[0];E[e+5]=a[1];E[e+6]=Math.min(9,1/Math.max(g*.335,.05));E[e+7]=p.m}E.p=p;R.set(c+','+r,E)}}return R}
function lnShape(C){const key=C.map(c=>c.join()).sort().join(' ');let z=SHP.get(key);if(z)return z;z={C,E:null,W:lnParts(C)};z.E=lnNote(z);if(SHP.size>90)SHP.clear();SHP.set(key,z);return z}
function pool(dF){const n0=now()/1000;PO.used=0;if((FACE.r!==3&&FACE.was!==3)||look)return;
  const cells=[],id=new Map();
  for(const k of mark){const o=grid[k];if(!o||o.c>1)continue;if(!o.id)o.id=++PO.n;id.set(k,o);cells.push(k)}
  for(const o of grid)if(o&&o.q&&!(o.c<2&&mark.size&&cells.length&&[...id.values()].includes(o)))o.q=null;
  // which blocks hang together: neighbours of one colour that lie level. What nearly lies level is laid level, so no crack or step shows
  const seen=new Set(),D4=[[-1,0],[1,0],[0,-1],[0,1]],nb=(k,a,b)=>{const c=k%N+a,r=((k/N)|0)+b;return c<0||c>=N||r<0||r>=M?null:id.get(r*N+c)||null},lev=(o,p)=>Math.abs((o.dy||0)-(p.dy||0))<.09,wt=new Set(),lk=(o,p)=>!!p&&p.c===o.c&&lev(o,p)&&(!!(o.q&&o.q.L[p.id]!==undefined)||!wt.has(o)&&!wt.has(p));
  for(const k0 of cells){if(seen.has(k0))continue;const l=[k0];let up=false;seen.add(k0);for(const k of l){const o=id.get(k);for(const [a,b] of D4){const p=nb(k,a,b),k2=k+a+b*N;if(!p||p.c!==o.c)continue;if(!lev(o,p))up=true;if(!seen.has(k2)){seen.add(k2);l.push(k2)}}}if(up)for(const k of l)wt.add(id.get(k))}seen.clear(); // still on its way down: nobody joins before all have landed, then all at once
  for(const k0 of cells){if(seen.has(k0))continue;const l=[k0];seen.add(k0);for(const k of l){const o=id.get(k);for(const [a,b] of D4){const p=nb(k,a,b);if(!lk(o,p))continue;p.dy=o.dy;const k2=k+a+b*N;if(!seen.has(k2)){seen.add(k2);l.push(k2)}}}
    const c0=Math.min(...l.map(k=>k%N)),r0=Math.min(...l.map(k=>(k/N)|0));let sig='',fresh=false;for(const k of l)sig+=id.get(k).id+','+(k%N-c0)+','+(((k/N)|0)-r0)+';';for(const k of l)if(!id.get(k).q||id.get(k).q.sig!==sig)fresh=true;
    if(fresh&&id.get(l[0]).c===0){const big=l.length>1,n=new Map();let of=null,m=0; // solid: the place most of them have already; else a new one
      for(const k of l){const q=id.get(k).q;if(!big||!q||!q.f)continue;const x=q.f[0]-k%N,y=q.f[1]-((k/N)|0),i=x+','+y,v=(n.get(i)||0)+1;n.set(i,v);if(v>m){m=v;of=[x,y]}}
      if(!of)of=[12+Math.floor(Math.random()*40),12+Math.floor(Math.random()*32)];
      for(const k of l){const o=id.get(k),z=poSeed(o);if(!o.q)o.q={S:1,L:{},t:n0,tx:z[0],ty:z[1],B:EM,A:EM,h:[0,0,1,2,0,0],rc:0,f:null,fo:null};const q=o.q,L={};D4.forEach(([a2,b2])=>{const p=nb(k,a2,b2);if(p&&l.includes(k+a2+b2*N))L[p.id]=q.L[p.id]!==undefined?q.L[p.id]:n0});q.L=L;q.sig=sig;q.big=big;
        const f=big?[k%N+of[0],((k/N)|0)+of[1]]:null;if(f&&(!q.f||f[0]!==q.f[0]||f[1]!==q.f[1])){q.fo=q.f;q.t=n0}q.f=f}}
    else if(fresh){const big=l.length>1,olds=new Map();
      for(const k of l){const o=id.get(k),c=k%N,r=(k/N)|0,z=poSeed(o);if(!o.q)o.q={S:1,L:{},t:n0,tx:z[0],ty:z[1],B:EM,A:EM,h:[0,0,1,2,0,0],rc:0};const q=o.q,t=n0-q.t,s=!big?null:t<T1?q.old&&[q.old.Ln,q.ao,q.old.ph]:q.G&&[q.G.Ln,q.at,new Map(q.G.Ln.W.map((p,i)=>[p,q.G.W[i]]))],L={};D4.forEach(([a2,b2])=>{const p=nb(k,a2,b2);if(p&&l.includes(k+a2+b2*N))L[p.id]=q.L[p.id]!==undefined?q.L[p.id]:n0});q.L=L;q.sig=sig;q.big=big;q.old=null;q.at=(c-c0)+','+(r-r0);
        if(s){const [ac,ar]=s[1].split(','),x=c-c0-ac,y=r-r0-ar;let e=olds.get(s[0]);if(!e)olds.set(s[0],e={Ln:s[0],ph:s[2],keep:new Set(),M:new Map(),n:0,x:0,y:0});const key=x+'_'+y,w=(e.M.get(key)||0)+1;e.M.set(key,w);if(w>e.n){e.n=w;e.x=x;e.y=y}q.old=e;q.ao=s[1]}}
      let G=null;if(big){const C=l.map(k=>[k%N-c0,((k/N)|0)-r0]),O=[...olds.values()].sort((a,b)=>b.n-a.n),Ln=lnShape(C);G={Ln};
        // a part that is the same as before goes on turning
        G.W=Ln.W.map(p=>{let c=null;for(const o of O)for(const m of o.Ln.W)if(m.own.size===p.own.size&&[...p.own].every(k=>m.own.has(k-o.x-o.y*64))){o.keep.add(m);c=o.ph&&o.ph.get(m)}return c?{ph:c.ph}:{ph:((c0+p.x)*.37+(r0+p.y)*.61)%1,no:1}})}
      for(const k of l){const q=id.get(k).q;q.G=G;q.t=n0}}}
  // into the picture: a field of 10 by 10 points for each open block of a patch
  const E=PO.buf,show=(o,q)=>{const t=n0-q.t;if(o.c===0){const u=q.f?Math.min(1,t/T3):0;q.h[0]=q.f?q.f[0]:0;q.h[1]=q.f?q.f[1]:0;q.h[2]=1+u*(2-u);q.h[3]=q.fo?1000+q.fo[0]+64*q.fo[1]:2+poSeed(o)[0];return}
    const go=t<T1,s=go?q.old:q.G;if(!s||!q.big||PO.used>255){q.h[0]=-6000-poSeed(o)[0];q.h[1]=0;q.h[2]=1+(q.big?.9*Math.min(1,t/T1):0);q.h[3]=2;return}
    const Z=s.Ln,e=Z.E.get(go?q.ao:q.at);if(!e)return;const u=PO.used,X=(u%16)*10,Y=((u/16)|0)*10;PO.used++;let z=0;
    const m=go?s.ph&&s.ph.get(e.p):s.W[Z.W.indexOf(e.p)],kp=go?s.keep.has(e.p):!(m&&m.no),g=kp?1:go?1-t/T1:Math.min(1,(t-T1)/T2),T=e.p.T;
      for(let j=0;j<10;j++)for(let i=0;i<10;i++,z+=8){const w=((Y+j)*160+X+i)*4;E[w]=e[z+4];E[w+1]=e[z+5];E[w+2]=e[z+6];E[w+3]=e[z+7]}
      q.h[0]=(go&&!kp?-1000:0)+T;q.h[1]=m?m.ph:0;q.h[3]=2+(go&&!kp?T*(1-g):T*(1-Math.pow(1-g,1.5)));q.h[2]=u+1+.9*(kp?0:go?1-g:Math.max(0,Math.min(1,1-(t-T1-T2)/.12)));};
  for(const k of cells){const o=id.get(k),q=o.q;show(o,q);const s=D4.map(([a,b])=>{const p=nb(k,a,b),t=p&&q.L[p.id];if(t===undefined||t===null||!lk(o,p))return 0;const u=Math.min(1,(n0-t)/.24);return Math.round(255*u*u*(3-2*u))});q.h[4]=s[0]+256*s[1];q.h[5]=s[2]+256*s[3]}
  for(const d of dying)if(d.q&&d.q.S){const q=d.q;q.h[4]=q.h[5]=0;show(d,q)}
  if(PO.used){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,PR.fi);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,160,Math.min(160,Math.ceil(PO.used/16)*10),gl.RGBA,gl.FLOAT,E);gl.activeTexture(gl.TEXTURE0)}}
// the usual shapes are made while the game loads
for(const [w,h] of[[2,2],[3,2],[2,3],[3,3],[4,2],[2,4]]){const C=[];for(let r=0;r<h;r++)for(let c=0;c<w;c++)C.push([c,r]);lnShape(C)}
