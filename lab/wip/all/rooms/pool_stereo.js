// ---- Stereo: the finished patches as fields. Every block carries 8 by 8 points, four numbers each:
// F = how deep inside the outline (blocks); U, V = for the sound wave how far above or below the middle of its lens, and half the height a lens may have there; for the speakers how far out on the cone (1 = its edge), and how far a join is under way; B = how far it has become one, above 1 the clearing light
const PO={n:0,W:N*8,buf:new Float32Array(160*160*4),used:0},G=8,pO=new Int16Array(N*M),S1=.35; // S1 = the speaker of a single block
const poOne=(x,y)=>Math.min(Math.abs(x),Math.abs(y))>.3?.2-Math.hypot(Math.abs(x)-.3,Math.abs(y)-.3):.5-Math.max(Math.abs(x),Math.abs(y));
const f64=()=>new Float32Array(64),ease=(t,k)=>{t=Math.min(1,Math.max(0,t/k));return t*t*(3-2*t)};
function pool(dF){const n0=now()/1000;PO.used=0;if(!(FACE.r>3||FACE.was>3)||look)return;const cells=[],id=new Map();
  for(const k of mark){const o=grid[k];if(!o||o.c>1)continue;if(!o.id)o.id=++PO.n;id.set(k,o);cells.push(k)}
  {const live=new Set(id.values());for(const o of grid)if(o&&o.q&&!live.has(o))o.q=null}
  // which blocks hang together: neighbours of one colour that lie level. What nearly lies level is laid level, so no crack or step shows
  const seen=new Set(),D4=[[-1,0],[1,0],[0,-1],[0,1]],nb=(k,a,b)=>{const c=k%N+a,r=((k/N)|0)+b;return c<0||c>=N||r<0||r>=M?null:id.get(r*N+c)||null},lev=(o,p)=>Math.abs((o.dy||0)-(p.dy||0))<.09,wt=new Set(),lk=(o,p)=>!!p&&p.c===o.c&&lev(o,p)&&(!!(o.q&&o.q.L[p.id]!==undefined)||!wt.has(o)&&!wt.has(p));
  for(const k0 of cells){if(seen.has(k0))continue;const l=[k0];let up=false;seen.add(k0);for(const k of l){const o=id.get(k);for(const [a,b] of D4){const p=nb(k,a,b),k2=k+a+b*N;if(!p||p.c!==o.c)continue;if(!lev(o,p))up=true;if(!seen.has(k2)){seen.add(k2);l.push(k2)}}}if(up)for(const k of l)wt.add(id.get(k))}seen.clear(); // still on its way down: nobody joins before all have landed, then all at once
  pO.fill(-1);let cn=0;const comps=[];
  for(const k0 of cells){if(seen.has(k0))continue;const l=[k0];seen.add(k0);for(const k of l){const o=id.get(k);for(const [a,b] of D4){const p=nb(k,a,b);if(!lk(o,p))continue;p.dy=o.dy;const k2=k+a+b*N;if(!seen.has(k2)){seen.add(k2);l.push(k2)}}}comps.push(l)}
  for(const l of comps){const a=id.get(l[0]),gold=a.c===0,one=l.length<2,inL=new Set(l),is9=(c,r)=>c>=0&&c<N&&r>=0&&r<M&&inL.has(r*N+c);
    let sig='';for(const k of l)sig+=id.get(k).id+','+(k%N-l[0]%N)+','+(((k/N)|0)-((l[0]/N)|0))+';';const fresh=l.some(k=>!id.get(k).q||id.get(k).q.sig!==sig);
    if(fresh){const seams=[],cut=[];
      for(const k of l){const o=id.get(k),c=k%N,r=(k/N)|0;if(!o.q){const q=o.q={F:f64(),U:f64(),V:f64(),B:f64(),A:new Float32Array(1),L:{},t:n0,b:[0,0,S1],h:[0,0,1,1,0,0],gx:0,wd:.9,lv:0};for(let j=0;j<G;j++)for(let i=0;i<G;i++){const z=j*G+i,x=(i+.5)/G-.5,y=(j+.5)/G-.5;q.F[z]=poOne(x,y);if(gold)q.U[z]=Math.hypot(x,y)/S1;else{q.U[z]=Math.abs(y);q.V[z]=.32}}}
        const q=o.q,L={};D4.forEach(([a2,b2])=>{if(!is9(c+a2,r+b2))return;const p=id.get(k+a2+b2*N);if(q.L[p.id]!==undefined)L[p.id]=q.L[p.id];else{L[p.id]=n0;seams.push([c+a2*.5,r+b2*.5,a2?0:.5,a2?.5:0])}});q.L=L;q.sig=sig;q.big=!one;
        for(const e of[-1,1])for(const f of[-1,1])if(!is9(c+e,r)&&!is9(c,r+f))cut.push([c+e*.5,r+f*.5,e,f])}
      const cs=l.map(k=>k%N),x0=Math.min(...cs),x1=Math.max(...cs),run=(c,r)=>{if(!is9(c,r))return null;let t=r,b=r;while(is9(c,t-1))t--;while(is9(c,b+1))b++;return[t-.5,b+.5]};
      // the speakers: the outline is laid out with squares, the largest first, one round speaker in each. One that is there already keeps its place
      if(gold){const left=new Set(l),old=(c,r,s)=>{let n=0;for(let y=0;y<s;y++)for(let x=0;x<s;x++){const b=id.get((r+y)*N+c+x).q.b;if(Math.abs(c+x+b[0]-c-(s-1)/2)<.1&&Math.abs(r+y+b[1]-r-(s-1)/2)<.1&&b[2]>.5)n++}return n};
        for(let s=Math.min(5,Math.floor(Math.sqrt(l.length)));s>0;s--)for(;;){let best=null,bv=-1;for(const k of left){const c=k%N,r=(k/N)|0;let ok=1;for(let y=0;y<s&&ok;y++)for(let x=0;x<s;x++)if(c+x>=N||!left.has((r+y)*N+c+x)){ok=0;break}if(ok){const v=s>1?old(c,r,s)*100+r*N+c:1;if(v>bv){bv=v;best=[c,r]}if(s<2)break}}if(!best)break;
          const [c,r]=best;for(let y=0;y<s;y++)for(let x=0;x<s;x++){const k=(r+y)*N+c+x,q=id.get(k).q;left.delete(k);q.bf=q.b.slice();q.bt=[(s-1)/2-x,(s-1)/2-y,s<2?(one?S1:.375):s/2-.105]}}}
      for(const k of l){const q=id.get(k).q,c=k%N,r=(k/N)|0;q.F0=q.F.slice();q.U0=q.U.slice();q.V0=q.V.slice();q.B0=q.B.slice();q.S=f64();q.U1=f64();q.V1=f64();q.E=f64().fill(9);q.t=n0;q.go=seams.length>0;q.xt=c-(x0+x1)/2;q.wt=one?.9:(x1-x0+1)/2;
        if(one){for(let j=0;j<G;j++)for(let i=0;i<G;i++){const z=j*G+i,x=(i+.5)/G-.5,y=(j+.5)/G-.5;q.S[z]=poOne(x,y);q.U1[z]=gold?Math.hypot(x,y)/S1:Math.abs(y);q.V1[z]=gold?0:.32}continue}
        const me=run(c,r),sd=[-1,1].map(e=>{let b=null;for(let y=me[0]+.5;y<me[1];y++){const u=run(c+e,y);if(u&&(!b||Math.min(u[1],me[1])-Math.max(u[0],me[0])>Math.min(b[1],me[1])-Math.max(b[0],me[0])))b=u}return b}),n=Math.max(1,Math.ceil((me[1]-me[0])/4));
        for(let j=0;j<G;j++)for(let i=0;i<G;i++){const z=j*G+i,x=(i+.5)/G-.5,y=(j+.5)/G-.5;let s=9;
          for(let b=-3;b<=3;b++)for(let a2=-3;a2<=3;a2++){if(a2===0&&b===0||is9(c+a2,r+b))continue;s=Math.min(s,Math.max(Math.abs(x-a2)-.5,Math.abs(y-b)-.5,0))}
          for(const [cx,cy,e,f] of cut){const u=(cx-c-x)*e,v=(cy-r-y)*f;if(u<.2&&v<.2&&u>-.2&&v>-.2)s=Math.min(s,.2-Math.hypot(.2-u,.2-v))}
          q.S[z]=s;let e=9;for(const [sx,sy,wx,wy] of seams)e=Math.min(e,Math.max(Math.abs(c+x-sx)-wx,Math.abs(r+y-sy)-wy,0));q.E[z]=e;
          if(!gold){ // the wave: a lens stands as tall as the form is at its place. Towards a step the heights flow over into those of the next column, so nothing breaks; very tall columns hold two or three, one above the other
            const o=sd[x<0?0:1],k9=ease(Math.abs(x)-.08,.42),T=o?me[0]+(Math.max(me[0],o[0])-me[0])*k9:me[0],Bt=o?me[1]+(Math.min(me[1],o[1])-me[1])*k9:me[1],H=(Bt-T)/n,yy=r+y-T,p=Math.max(0,Math.min(n-1,Math.floor(yy/H)));q.U1[z]=Math.abs(yy-(p+.5)*H);q.V1[z]=H/2-.13}}}}
    // on its way: the walls between the blocks open from the seam outwards; the lenses move apart and grow; small cones run together and become the large one
    const q0=a.q,t=n0-q0.t,run=t<.7,s9=run?1-Math.exp(-17*t)*(Math.cos(12*t)+1.42*Math.sin(12*t)):1,sB=ease(t,.30),sW=ease(t,.36);let balls=null;
    if(gold){for(const k of l){const q=id.get(k).q;if(!q.bt)continue;if(run)q.b=q.bf.map((v,i)=>v+(q.bt[i]-v)*s9);else q.b=q.bt.slice()}
      if(run){const m=new Map();for(const k of l){const b=id.get(k).q.b,x=k%N+b[0],y=((k/N)|0)+b[1];m.set(x.toFixed(2)+y.toFixed(2),[x,y,b[2]])}balls=[...m.values()]}}
    for(const k of l){const o=id.get(k),q=o.q,c=k%N,r=(k/N)|0,mv=gold&&q.bf&&q.bt?Math.min(1,Math.abs(q.bf[2]-q.bt[2])*4):0,g9=run?mv*Math.sin(Math.PI*Math.min(1,t/.30)):0,sm=.02+.75*g9;q.gx+=(q.xt-q.gx)*Math.min(1,dF*9);q.wd+=(q.wt-q.wd)*Math.min(1,dF*9);
      if(run){for(let j=0;j<G;j++)for(let i=0;i<G;i++){const z=j*G+i,f4=t>=.27||!q.go?q.S[z]:Math.min(q.S[z],q.E[z]+2.2*Math.pow(t/.27,1.5));q.F[z]=q.F0[z]+(f4-q.F0[z])*Math.min(1,t/.06);if(!one)q.B[z]=Math.max(q.B0[z],sB);
          if(gold){let v=99;const x=c+(i+.5)/G-.5,y=r+(j+.5)/G-.5;for(const b of balls){const d=Math.hypot(x-b[0],y-b[1])/b[2];if(d>v+sm)continue;if(d<v-sm){v=d;continue}const h=.5+.5*(v-d)/sm;v=v+(d-v)*h-sm*h*(1-h)*.5}q.U[z]=v;q.V[z]=g9}
          else{q.U[z]=q.U0[z]+(q.U1[z]-q.U0[z])*sW;q.V[z]=q.V0[z]+(q.V1[z]-q.V0[z])*sW}}q.st=0}
      else if(!q.st){q.st=1;q.F.set(q.S);q.U.set(q.U1);q.V.set(gold?f64():q.V1);if(!one)q.B.fill(1);if(gold&&q.b)for(let j=0;j<G;j++)for(let i=0;i<G;i++)q.U[j*G+i]=Math.hypot((i+.5)/G-.5-q.b[0],(j+.5)/G-.5-q.b[1])/q.b[2]}
      q.lv+=((o.lit?1:0)-q.lv)*Math.min(1,dF*9);if(q.lv<.002)q.lv=0;pO[k]=cn}
    cn++}
  // into the picture: 10 by 10 points for each block, with a border from its neighbours, so nothing shows where two meet
  const E=PO.buf,cl=v=>v<0?0:v>G-1?G-1:v,put9=(q,f)=>{const s=PO.used++;if(s>255)return;const X=(s%16)*10,Y=((s/16)|0)*10;for(let j=-1;j<=G;j++)for(let i=-1;i<=G;i++)f(i,j,((Y+j+1)*160+X+i+1)*4);q.h[2]=s+1;q.h[4]=q.h[5]=0};
  for(const k of cells){const o=id.get(k),q=o.q,c=k%N,r=(k/N)|0,me=pO[k],at=(a,b)=>{const x=c+a,y=r+b;return x>=0&&x<N&&y>=0&&y<M&&pO[y*N+x]===me?grid[y*N+x].q:null},R=[-1,0,1].map(b=>[-1,0,1].map(a=>at(a,b))),lv=(a,b,z)=>R[b+1][a+1]?R[b+1][a+1].lv:z,lit=R.some(w=>w.some(p=>p&&p.lv>0));
    put9(q,(i,j,e)=>{const a=i<0?-1:i>=G?1:0,b=j<0?-1:j>=G?1:0,p=R[b+1][a+1],s=p||q,z=(p?(j+G)%G:cl(j))*G+(p?(i+G)%G:cl(i));E[e]=s.F[z];E[e+1]=s.U[z];E[e+2]=s.V[z];
      if(!p){E[e]-=.125;/* it goes on falling beyond the outline */const x=(i+.5)/G-.5,y=(j+.5)/G-.5;if(q.S&&o.c===0)E[e+1]=Math.hypot(x-q.b[0],y-q.b[1])/q.b[2]}
      let v=q.B[cl(j)*G+cl(i)];if(lit&&v>.999){const x=(i+.5)/G-.5,y=(j+.5)/G-.5,a2=x<0?-1:1,b2=y<0?-1:1,u=Math.abs(x),w=Math.abs(y),h1=lv(a2,0,q.lv),h2=lv(0,b2,q.lv),h3=lv(a2,b2,(h1+h2)/2);v=1+(q.lv*(1-u)+h1*u)*(1-w)+(h2*(1-u)+h3*u)*w}E[e+3]=v});
    const s=D4.map(([a,b])=>{const p=nb(k,a,b),t=p&&q.L[p.id];return t===undefined||t===null||!lk(o,p)?0:Math.round(255*ease(n0-t,.12))});
    if(o.c===0){q.h[0]=-q.b[0];q.h[1]=-q.b[1];q.h[3]=1+q.b[2]}else{q.h[0]=q.gx;q.h[1]=0;q.h[3]=1+q.wd}q.h[4]=s[0]+256*s[1];q.h[5]=s[2]+256*s[3]}
  for(const d of dying)if(d.q&&d.q.S){const q=d.q;put9(q,(i,j,e)=>{const z=cl(j)*G+cl(i);E[e]=q.F[z]-(i<0||j<0||i>=G||j>=G?(q.F[z]<.2?.125:0):0);E[e+1]=q.U[z];E[e+2]=q.V[z];E[e+3]=q.B[z]+(q.B[z]>.999?q.lv:0)})}
  if(PO.used){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,PR.fi);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,160,Math.min(160,Math.ceil(PO.used/16)*10),gl.RGBA,gl.FLOAT,E);gl.activeTexture(gl.TEXTURE0)}}
