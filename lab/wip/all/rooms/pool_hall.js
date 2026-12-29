// ---- the Hall. Solid blocks: one sunrise for the whole patch. Open ones: the largest square carries an eclipse, the next largest in the rest another, down to single blocks: always perfect circles. When blocks join, their discs glide together
const PO={n:0,used:0,buf:new Float32Array(160*16*4)};
function pool(dF){const n0=now()/1000;PO.used=0;hallClock();const T9=HL.T,sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
  const cells=[],id=new Map();
  for(const k of mark){const o=grid[k];if(!o||o.c>1)continue;if(!o.id)o.id=++PO.n;id.set(k,o);cells.push(k)}
  const on9=new Set(id.values());for(const o of grid)if(o&&o.q&&!on9.has(o))o.q=null;
  // which blocks hang together: neighbours of one colour that lie level. What nearly lies level is laid level, so no crack or step shows
  const seen=new Set(),D4=[[-1,0],[1,0],[0,-1],[0,1]],nb=(k,a,b)=>{const c=k%N+a,r=((k/N)|0)+b;return c<0||c>=N||r<0||r>=M?null:id.get(r*N+c)||null},lev=(o,p)=>Math.abs((o.dy||0)-(p.dy||0))<.09,wt=new Set(),lk=(o,p)=>!!p&&p.c===o.c&&lev(o,p)&&(!!(o.q&&o.q.L[p.id]!==undefined)||!wt.has(o)&&!wt.has(p));
  for(const k0 of cells){if(seen.has(k0))continue;const l=[k0];let up=false;seen.add(k0);for(const k of l){const o=id.get(k);for(const [a,b] of D4){const p=nb(k,a,b),k2=k+a+b*N;if(!p||p.c!==o.c)continue;if(!lev(o,p))up=true;if(!seen.has(k2)){seen.add(k2);l.push(k2)}}}if(up)for(const k of l)wt.add(id.get(k))}seen.clear(); // still on its way down: nobody joins before all have landed, then all at once
  const comps=[];
  for(const k0 of cells){if(seen.has(k0))continue;const l=[k0];seen.add(k0);for(const k of l){const o=id.get(k);for(const [a,b] of D4){const p=nb(k,a,b);if(!lk(o,p))continue;p.dy=o.dy;const k2=k+a+b*N;if(!seen.has(k2)){seen.add(k2);l.push(k2)}}}comps.push(l)}
  for(const l of comps){const a=id.get(l[0]),inL=new Set(l),has=(k,x,y)=>{const c=k%N+x,r=((k/N)|0)+y;return c>=0&&c<N&&r>=0&&r<M&&inL.has(r*N+c)};
    const full=LV.k>.7;let sig=full&&a.c?'F':'';for(const k of l)sig+=id.get(k).id+','+(k%N-l[0]%N)+','+(((k/N)|0)-((l[0]/N)|0))+';';const c0=l[0]%N,r0=(l[0]/N)|0;
    if(l.some(k=>!id.get(k).q||id.get(k).q.sig!==sig)){const old=new Map(); // the bodies as they are at this moment
      for(const k of l){const o=id.get(k),c=k%N,r=(k/N)|0;if(!o.q)o.q={h:[0,0,1,1.8,0,0],L:{},A:[],B:[],ls:null,fx:0,fy:0,fm:{t:-9,su:[.82,2.7,0],b:[{x:0,y:o.c?0:.44,R:o.c?.5:.25,w:1,s:Math.round(poSeed(o)[0]*16)%32}]}};const q=o.q;for(const b of q.fm.b)if(!old.has(b))old.set(b,{x:c-q.fx+b.x,y:r-q.fy+b.y,R:b.R,w:b.w,s:b.s});
        const L={};for(const [a2,b2] of D4){if(!has(k,a2,b2))continue;const p=id.get(k+a2+b2*N);L[p.id]=q.L[p.id]!==undefined?q.L[p.id]:n0}q.L=L;q.sig=sig;q.big=l.length>1}
      const nw=[],left=new Set(l),sq9=(k,s)=>{for(let b=0;b<s;b++)for(let a=0;a<s;a++)if(k%N+a>=N||!left.has(k+a+b*N))return false;return true};
      let su=null,ex=0;
      if(!a.c){ // a sunrise: one for the whole form, on its widest bottom edge (the lowest of equals)
        let B=null;for(const k of l){if(has(k,0,1)||has(k,-1,0)&&!has(k,-1,1))continue;let w=1;while(has(k,w,0)&&!has(k,w,1))w++;const r=(k/N)|0;if(!B||w>B[1]||w===B[1]&&r>B[2])B=[k,w,r]}
        const [k,w,r]=B,o1=l.length<2,x=k%N+(w-1)/2,y=r+.44,R=o1?.25:Math.min(1.15,.27*w);let far=0;for(const q of l)for(const e of[-.5,.5])for(const g of[-.5,.5])far=Math.max(far,Math.hypot(q%N+e-x,((q/N)|0)+g-y));
        far-=R;su=o1?[.82,2.7,0]:[far,Math.max(4,Math.min(7,far/.38)),1];nw.push({x:x-c0,y:y-r0,R,m:[]});left.clear()}
      else if(!full){ // in play one eclipse for the whole form, in the middle of its largest square (ex: something is left of it, which carries fainter rings); only the show fills the rest with smaller ones
        let B=null;for(const k of l)for(let h=1,w=99;has(k,0,h-1);h++){let v=0;while(v<w&&has(k,v,h-1))v++;w=Math.min(w,v);const m=Math.min(w,h),f=m*100+w*h;if(!B||f>B[0])B=[f,k%N+(w-1)/2,((k/N)|0)+(h-1)/2,m/2]}
        ex=l.length>4*B[3]*B[3]?1:0;nw.push({x:B[1]-c0,y:B[2]-r0,R:B[3],m:[]});left.clear()}
      while(left.size){let B=null;for(const k of left){let s=1;while(sq9(k,s+1))s++;if(!B||s>B[1]||s===B[1]&&k>B[0])B=[k,s]}const [k,s]=B;for(let b=0;b<s;b++)for(let a=0;a<s;a++)left.delete(k+a+b*N);nw.push({x:k%N+(s-1)/2-c0,y:((k/N)|0)+(s-1)/2-r0,R:s/2,m:[]})}
      for(const b of old.values()){b.x-=c0;b.y-=r0;let g=null,gd=1e9;for(const n of nw){const d=Math.max(Math.abs(b.x-n.x),Math.abs(b.y-n.y))-n.R;if(d<gd-1e-3){gd=d;g=n}}g.m.push(b)}
      const s0=a.q.fm.su||[.82,2.7,0],fm={t:l.length>1?n0:-9,b:[],su:su&&s0.slice(),sa:s0.slice(),sz:su,ex,ek:0};for(const n of nw){n.m.sort((a,b)=>b.w*b.R-a.w*a.R);if(!n.m.length)n.m.push({x:n.x,y:n.y,R:.06,w:1,s:(Math.random()*32)|0});n.m.forEach((b,i)=>fm.b.push({x:b.x,y:b.y,R:b.R,w:b.w,s:b.s,a:[b.x,b.y,b.R,b.w],z:[n.x,n.y,n.R,i?0:1]}))}
      for(const k of l){const q=id.get(k).q;q.fm=fm;q.fx=k%N-c0;q.fy=((k/N)|0)-r0}}
    const fm=a.q.fm;if(fm.t>0){const u=Math.min(1,(n0-fm.t)/.30),k=1-(1-u)*(1-u)*(1-u),v=Math.sin(u*3.1416)*.10*(1-u);for(const b of fm.b){const [x,y,R,w]=b.a,z=b.z;b.x=x+(z[0]-x)*k;b.y=y+(z[1]-y)*k;b.R=(R+(z[2]-R)*k)*(1+v);b.w=w+(z[3]-w)*(a.c?u:k*k)}fm.ek=u;if(fm.su)for(let i=0;i<3;i++)fm.su[i]=fm.sa[i]+(fm.sz[i]-fm.sa[i])*k;if(u>=1){fm.b=fm.b.filter(b=>b.w>.5);fm.t=-9}}
    for(const k of l){const q=id.get(k).q;if(!a.c){const g=b=>Math.hypot(b.x-q.fx,b.y-q.fy)-b.R,[m,...x]=fm.b;q.su=fm.su;q.ls=[m,...x.filter(b=>b.w>.02).sort((c,d)=>g(c)-g(d)).slice(0,6)].map(b=>[b.x-q.fx,b.y-q.fy,b.R,Math.min(b.w,.998)+2*b.s])}else q.ls=fm.b.map(b=>[b.x-q.fx,b.y-q.fy,b.R,b.w+2*b.s]).filter(b=>b[3]%2>.02&&Math.hypot(Math.max(Math.abs(b[0])-.5,0),Math.max(Math.abs(b[1])-.5,0))<b[2]*(full?1.5:9)).sort((a,b)=>b[2]-a[2]).slice(0,7);q.ex=(fm.ex||0)*(fm.ek||0);
      const s=D4.map(([a,b])=>{const p=nb(k,a,b),t=p&&q.L[p.id];if(t===undefined||t===null||!lk(id.get(k),p))return 0;const u=Math.min(1,(n0-t)/.10);return Math.round(255*u*u*(3-2*u))});q.h[4]=s[0]+256*s[1];q.h[5]=s[2]+256*s[3];put9(q)}}
  for(const d of dying)if(d.q&&d.q.ls){d.q.h[4]=d.q.h[5]=0;put9(d.q)}
  function put9(q){const s=PO.used++;if(s>=160)return;const e=(((s/10)|0)*160+(s%10)*16)*4,E=PO.buf;for(let i=0;i<8;i++){const b=q.ls[i],o=e+i*8;if(!b){E[o+2]=0;continue}for(let j=0;j<4;j++)E[o+j]=b[j];if(q.su)continue;const m=b[3]>>1,y=(HL.c+m*.29)%1,an=m*2.74+7.854*sm(.28,.98,y)+T9*.5;E[o+4]=sm(.30,.46,y)*(1-sm(.80,.94,y));E[o+5]=Math.cos(an);E[o+6]=Math.sin(an);E[o+7]=q.ex||0}
    if(q.su){E[e+4]=q.su[0];E[e+5]=q.su[1];E[e+6]=q.ls.length;E[e+7]=q.su[2]}q.h[2]=s+1}
  if(PO.used){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,PR.fi);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,144,160,Math.min(16,Math.ceil(PO.used/10)),gl.RGBA,gl.FLOAT,PO.buf);gl.activeTexture(gl.TEXTURE0)}}
