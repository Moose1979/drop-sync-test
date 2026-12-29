// one still of each room in the page, and one of Hi in the page now online
const {open}=require('../bot/hl_vf');(async()=>{const [,,H,o,...R]=process.argv;
const p=await open({q:'?s=ritmo&seed=33',dpr:.6,scale:1,html:H,ls:"localStorage.setItem('htb-new','4');"});const J=x=>p.evaluate(x);
await J('document.querySelector("#labstart button.go").click();__adv(1500);window.__room='+R[0]);await J('__go(16);1');
for(const w of R){await J(`(()=>{window.__room=${w};__adv(900);const g=__lab.grid,R=['0......1','00..2.11','000.2110','00011111','10011001','01020110'];g.fill(null);R.forEach((l,i)=>[...l].forEach((c,k)=>{if(c==='.')return;g[(g.length/8-R.length+i)*8+k]={c:+c,hot:0}}));__lab.scan();__adv(1100);window.__draw=1;__adv(300);window.__draw=0})();1`);await p.screenshot({path:o+w+'.png'})}
console.log(o,p.errs);process.exit(0)})().catch(e=>{console.log('ERR',String(e).slice(0,300));process.exit(1)})
