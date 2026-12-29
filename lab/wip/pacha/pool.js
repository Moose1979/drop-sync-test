// ---- Pacha: the finished patches as fields. Every block carries 8 by 8 points: F = how deep inside the shape (blocks), H = the height of the waves, B = how far it has become one, A = how far its flow has joined the common one.
// A single block's field is its hexagon; when blocks join, the field runs over into that of the whole shape like a spring, starting at the seams, so walls open, necks grow and the liquid settles
const PO={n:0,tl:0,ac:0,g:8,W:N*8,on:false,buf:new Float32Array(160*160*4),used:0,dirty:0},pF=new Float32Array(N*8*M*8),pH=new Float32Array(N*8*M*8),pV=new Float32Array(N*8*M*8),pB=new Float32Array(N*8*M*8),pA=new Float32Array(N*8*M*8),pD=new Float32Array(N*8*M*8),pO=new Int16Array(N*8*M*8);
const poHex=(x,y)=>{x=Math.abs(x);y=Math.abs(y);return Math.max(x*.866+y*.5,y)},poOne=(c,x,y)=>(c?.355:.365)-poHex(x,y),poSeed=o=>o.s||(o.s=[Math.floor(Math.random()*64)/16,Math.floor(Math.random()*64)/16]),wr=v=>v-4*Math.floor((v+2)/4);
function pool(dF){const G=8,W=PO.W,n0=now()/1000;PO.used=0;if(FACE.r!==5&&FACE.was!==5||look){PO.on=false;return}PO.on=true;const cells=[],id=new Map();
  for(const k of mark){const o=grid[k];if(!o||o.c>1)continue;if(!o.id)o.id=++PO.n;id.set(k,o);cells.push(k)}
  for(const o of grid)if(o&&o.q&&!(o.c<2&&mark.size&&cells.length&&[...id.values()].includes(o)))o.q=null;
  // which blocks hang together: neighbours of one colour that lie level. What nearly lies level is laid level, so no crack or step shows
  const seen=new Set(),D4=[[-1,0],[1,0],[0,-1],[0,1]],nb=(k,a,b)=>{const c=k%N+a,r=((k/N)|0)+b;return c<0||c>=N||r<0||r>=M?null:id.get(r*N+c)||null},lev=(o,p)=>Math.abs((o.dy||0)-(p.dy||0))<.09,wt=new Set(),lk=(o,p)=>!!p&&p.c===o.c&&lev(o,p)&&(!!(o.q&&o.q.L[p.id]!==undefined)||!wt.has(o)&&!wt.has(p));
  for(const k0 of cells){if(seen.has(k0))continue;const l=[k0];let up=false;seen.add(k0);for(const k of l){const o=id.get(k);for(const [a,b] of D4){const p=nb(k,a,b),k2=k+a+b*N;if(!p||p.c!==o.c)continue;if(!lev(o,p))up=true;if(!seen.has(k2)){seen.add(k2);l.push(k2)}}}if(up)for(const k of l)wt.add(id.get(k))}seen.clear(); // still on its way down: nobody joins before all have landed, then all at once
  pO.fill(-1);let cn=0;const comps=[];
  for(const k0 of cells){if(seen.has(k0))continue;const l=[k0];seen.add(k0);for(const k of l){const o=id.get(k);for(const [a,b] of D4){const p=nb(k,a,b);if(!lk(o,p))continue;p.dy=o.dy;const k2=k+a+b*N;if(!seen.has(k2)){seen.add(k2);l.push(k2)}}}comps.push(l)}
  for(const l of comps){const a=id.get(l[0]),inL=new Set(l),has=(k,x,y)=>{const c=k%N+x,r=((k/N)|0)+y;return c>=0&&c<N&&r>=0&&r<M&&inL.has(r*N+c)};
    let sig='';for(const k of l)sig+=id.get(k).id+','+(k%N-l[0]%N)+','+(((k/N)|0)-((l[0]/N)|0))+';';const fresh=l.some(k=>!id.get(k).q||id.get(k).q.sig!==sig);
    if(fresh){const seams=[];let host=null,hv=-1;const cnt={};for(const k of l){const q=id.get(k).q;if(q){cnt[q.sig]=(cnt[q.sig]||0)+1;if(cnt[q.sig]>hv){hv=cnt[q.sig];host=k}}}
      const hq=host===null?null:id.get(host).q;let bx,by;if(hq&&hq.big){bx=hq.tx-host%N;by=hq.ty-((host/N)|0)}else{const z=poSeed(id.get(l[0]));bx=z[0]-l[0]%N;by=z[1]-((l[0]/N)|0)} // the flow of the oldest patch stays, the others join it
      for(const k of l){const o=id.get(k),c=k%N,r=(k/N)|0;if(!o.q){o.q={F:new Float32Array(64),F0:null,S:null,H:new Float32Array(64),V:new Float32Array(64),B:new Float32Array(64),B0:null,A:new Float32Array(64),L:{},t:n0,tx:poSeed(o)[0],ty:poSeed(o)[1],ox:0,oy:0,h:[0,0,1,1.8,0,0]};for(let j=0;j<G;j++)for(let i=0;i<G;i++)o.q.F[j*G+i]=poOne(o.c,(i+.5)/G-.5,(j+.5)/G-.5)}
        const q=o.q,L={};D4.forEach(([a2,b2],s)=>{if(!has(k,a2,b2))return;const p=id.get(k+a2+b2*N);if(q.L[p.id]!==undefined)L[p.id]=q.L[p.id];else{L[p.id]=n0;seams.push([c+a2*.5,r+b2*.5,a2?0:.5,a2?.5:0])}});q.L=L;q.sig=sig;const lone=l.length<2,X=lone?q.tx:c+bx,Y=lone?q.ty:r+by,dx=wr(q.tx-X),dy=wr(q.ty-Y);if(dx||dy){q.ox=dx;q.oy=dy;q.A.fill(0)}q.tx=X;q.ty=Y;q.big=!lone}
      let dm=0;const cs=l.map(k=>k%N),rs=l.map(k=>(k/N)|0),wd9=Math.max(...cs)-Math.min(...cs)+1,ht9=Math.max(...rs)-Math.min(...rs)+1,IN=wd9*ht9===l.length?.17:.10,cut=[],is9=(c,r)=>c>=0&&c<N&&r>=0&&r<M&&inL.has(r*N+c);
      // every outer corner is cut along a side of a hexagon, as far as the edges beside it are long: four blocks become one hexagon, a long piece gets hexagonal ends, a step a small straight corner
      for(const k of l){const c=k%N,r=(k/N)|0;for(const e of[-1,1])for(const f of[-1,1]){if(is9(c+e,r)||is9(c,r+f))continue;let lh=1,lv=1;while(is9(c-e*lh,r)&&!is9(c-e*lh,r+f))lh++;while(is9(c,r-f*lv)&&!is9(c+e,r-f*lv))lv++;const V=Math.min(lv*.5,lh*.5,1.3);cut.push([c+e*.5,r+f*.5,e,f,.036+.5*V])}}
      for(const k of l){const o=id.get(k),q=o.q,c=k%N,r=(k/N)|0,gold=o.c===0;q.F0=q.F.slice();q.B0=q.B.slice();q.S=new Float32Array(64);q.E=new Float32Array(64).fill(9);q.t=n0;q.go=seams.length>0;
        const dep=(x,y)=>{let s=9;
          for(let b=-3;b<=3;b++)for(let a2=-3;a2<=3;a2++){if(has2(a2,b))continue;const u=Math.max(Math.abs(x-a2)-.5,0),v=Math.max(Math.abs(y-b)-.5,0);s=Math.min(s,u>0&&v>0?Math.max(u-.05,v-IN,.866*u+.5*v-.5*IN):u>0?u-.05:v-IN)}
          for(const [cx9,cy9,e,f,cc] of cut){const u=(cx9-c-x)*e,v=(cy9-r-y)*f;if(u<0||v<0||u>2||v>2)continue;s=Math.min(s,.866*u+.5*v-cc)}
          return s};
        for(let j=0;j<G;j++)for(let i=0;i<G;i++){const x=(i+.5)/G-.5,y=(j+.5)/G-.5;if(l.length<2){q.S[j*G+i]=poOne(o.c,x,y);continue}
          const s=(dep(x-.075,y-.075)+dep(x+.075,y-.075)+dep(x-.075,y+.075)+dep(x+.075,y+.075))*.25;dm=Math.max(dm,s); // four looks, so that slanted corners don't run in steps
          q.S[j*G+i]=s;let e=9;for(const [sx,sy,wx,wy] of seams){const u=Math.max(Math.abs(c+x-sx)-wx,0),v=Math.max(Math.abs(r+y-sy)-wy,0);e=Math.min(e,Math.hypot(u,v))}q.E[j*G+i]=e}
        function has2(a2,b){return a2===0&&b===0||has(k,a2,b)}}
      const st=l.length<2?.8:dm;for(const k of l){const q=id.get(k).q;q.st=st;if(!q.sp)q.sp=st}} // the deepest point: the bands get narrower towards it
    for(const k of l){const o=id.get(k),q=o.q,c=k%N,r=(k/N)|0,t=n0-q.t;q.sp+=(q.st-q.sp)*Math.min(1,dF*8);
      const run=t<1.6;for(let j=0;j<G;j++)for(let i=0;i<G;i++){const z=j*G+i,w=(r*G+j)*W+c*G+i;
        if(run){const e=q.E[z],u=Math.max(0,t-(q.go?Math.min(e,2.5)*.18:0)),w0=1-Math.exp(-4.9*u)*(Math.cos(6.3*u)+.778*Math.sin(6.3*u)),nk=q.go?.12*Math.exp(-e*e*18)*Math.exp(-Math.pow((t-.16)/.10,2)):0;
          q.F[z]=q.F0[z]+(q.S[z]-q.F0[z])*w0+nk;const b=Math.min(1,Math.max(0,u-.12)/.5);if(l.length>1)q.B[z]=Math.max(q.B0[z],b*b*(3-2*b));
          if(q.go&&t>.03&&t<.20)q.V[z]+=dF*130*Math.exp(-e*e*26)*(CALM?.4:1)}else q.F[z]=q.S[z];
        if(l.length>1&&q.A[z]<1){const g9=Math.min(1,Math.max(0,(t+.02-.3*Math.min(q.E[z],1.5))/.42));q.A[z]=Math.max(q.A[z],g9*g9*(3-2*g9))}if(o.lit&&!q.lt)q.lt=n0;if(!o.lit)q.lt=0;if(q.lt&&n0-q.lt<.12)q.V[z]+=dF*26*(CALM?.4:1);
        pO[w]=cn;pF[w]=q.F[z];pH[w]=q.H[z];pV[w]=q.V[z];pB[w]=q.B[z];pA[w]=q.A[z];pD[w]=q.sp}}
    // where walls open the field is smoothed a little, so that no edge between two blocks shows
    const q0=a.q,t9=n0-q0.t;if(l.length>1&&q0.go&&t9<.6)for(let n=0;n<4;n++)for(const k of l){const q=id.get(k).q,c=(k%N)*G,r=((k/N)|0)*G;for(let j=0;j<G;j++)for(let i=0;i<G;i++){const e=q.E[j*G+i];if(e>.4)continue;const w=(r+j)*W+c+i,x=c+i,y=r+j,h=pF[w],m=(d,ok)=>ok&&pO[w+d]===cn?pF[w+d]:h;pF[w]+=((m(-1,x>0)+m(1,x<W-1)+m(-W,y>0)+m(W,y<M*G-1))*.25-h)*.8*Math.exp(-e*e*14)*(1-t9/.6)}}
    cn++}
  // the waves: a sheet of water 8 points to the block, closed at the edge of the shape. On every kick it is pushed once, gently, in the depth of the shape
  const bt9=Math.floor(BTN),kick=bt9!==PO.bt;PO.bt=bt9;PO.ac=Math.min(.05,PO.ac+dF);const kk9=kick?(CALM?.35:1)*3.2:0;
  let first=true;while(PO.ac>=1/60){PO.ac-=1/60;const dt=1/60;for(const k of cells){const c=(k%N)*G,r=((k/N)|0)*G;for(let j=0;j<G;j++)for(let i=0;i<G;i++){const w=(r+j)*W+c+i,me=pO[w],h=pH[w];if(me<0)continue;const x=c+i,y=r+j,l=x>0&&pO[w-1]===me?pH[w-1]:h,R=x<W-1&&pO[w+1]===me?pH[w+1]:h,u=y>0&&pO[w-W]===me?pH[w-W]:h,d=y<M*G-1&&pO[w+W]===me?pH[w+W]:h;
      pV[w]+=((l+R+u+d-4*h)*620-h*14-pV[w]*2.6)*dt+(first&&kk9?kk9*Math.max(0,pF[w]/pD[w]-.45):0)}}first=false;for(const k of cells){const c=(k%N)*G,r=((k/N)|0)*G;for(let j=0;j<G;j++)for(let i=0;i<G;i++){const w=(r+j)*W+c+i;pH[w]=Math.max(-1.2,Math.min(1.6,pH[w]+pV[w]*dt))}}}
  for(const k of cells){const q=id.get(k).q,c=(k%N)*G,r=((k/N)|0)*G;for(let j=0;j<G;j++)for(let i=0;i<G;i++){const w=(r+j)*W+c+i;q.H[j*G+i]=pH[w];q.V[j*G+i]=pV[w]}}
  // into the picture: 10 by 10 points for each block, with a border from its neighbours, so nothing shows where two meet
  const put9=(q,f)=>{const s=PO.used++;if(s>255)return;const X=(s%16)*10,Y=((s/16)|0)*10;for(let j=-1;j<=G;j++)for(let i=-1;i<=G;i++)f(i,j,((Y+j+1)*160+X+i+1)*4);q.h[2]=s+1+256*Math.round((q.ox+2)*16)+16384*Math.round((q.oy+2)*16)},cl=v=>v<0?0:v>G-1?G-1:v,E=PO.buf;
  for(const k of cells){const o=id.get(k),q=o.q,c=(k%N)*G,r=((k/N)|0)*G,me=pO[r*W+c];put9(q,(i,j,e)=>{const x=c+i,y=r+j;let w=y*W+x;if(x<0||x>=W||y<0||y>=M*G||pO[w]!==me)w=(r+cl(j))*W+c+cl(i);E[e]=pF[w];E[e+1]=pH[w];E[e+2]=pB[w];E[e+3]=pA[w]});
    const s=D4.map(([a,b])=>{const p=nb(k,a,b),t=p&&q.L[p.id];if(t===undefined||t===null||!lk(o,p))return 0;const u=Math.min(1,(n0-t)/.24);return Math.round(255*u*u*(3-2*u))});q.h[0]=q.tx;q.h[1]=q.ty;q.h[3]=1+q.sp;q.h[4]=s[0]+256*s[1];q.h[5]=s[2]+256*s[3]}
  for(const d of dying)if(d.q&&d.q.S){const q=d.q;q.h[4]=q.h[5]=0;put9(q,(i,j,e)=>{const z=cl(j)*G+cl(i);E[e]=q.F[z];E[e+1]=q.H[z];E[e+2]=q.B[z];E[e+3]=q.A[z]})}
  if(PO.used){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,PR.fi);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,160,Math.min(160,Math.ceil(PO.used/16)*10),gl.RGBA,gl.FLOAT,E);gl.activeTexture(gl.TEXTURE0)}}
