const {open}=require('../bot/hl_vf');(async()=>{const [,,H,w]=process.argv;
const p=await open({q:'?s=ritmo&seed=33',dpr:.6,scale:1,html:H,ls:"localStorage.setItem('htb-new','4');",patch:[['let PC={i:0','window.__PC=()=>PC;let PC={i:0']]});const J=x=>p.evaluate(x);
await J('document.querySelector("#labstart button.go").click();__adv(1500);window.__room='+w);await J('__go(16);1');
for(const i of[0,1,2]){await J(`(()=>{const g=__lab.grid,R=['0......1','00..2.11','000.2110','00011111','10011001','01020110'];g.fill(null);R.forEach((l,i)=>[...l].forEach((c,k)=>{if(c==='.')return;g[(g.length/8-R.length+i)*8+k]={c:+c,hot:0}}));__lab.scan();const P=__PC();P.i=${i};P.at=-99;__adv(1100);window.__draw=1;__adv(700);window.__draw=0})();1`);await p.screenshot({path:'q'+w+i+'.png'})}
console.log(w,p.errs);process.exit(0)})().catch(e=>{console.log('ERR',e);process.exit(1)})
