const {open}=require('../bot/hl_vf');(async()=>{const H=process.argv[2];
const p=await open({q:'?s=ritmo&seed=33',dpr:.6,scale:1,html:H,ls:"localStorage.setItem('htb-new','4');"});const J=x=>p.evaluate(x);
await J('document.querySelector("#labstart button.go").click();__adv(1500);1');await J('__go(26);1');
const fill=`(()=>{const g=__lab.grid,R=['0......1','00..2.11','000.2110','0001111a','10011001','01020110'];g.fill(null);R.forEach((l,i)=>[...l].forEach((c,k)=>{if(c==='.')return;const o={c:c==='a'?0:+c,hot:0};if(c==='a')o.bomb=1,o.fuse=3;g[(g.length/8-R.length+i)*8+k]=o}));__lab.scan();__adv(1100)})();1`;
await J(fill);await J('window.__draw=1;__adv(300);1');await p.screenshot({path:'r0.png'});
await J('document.getElementById("btr").click();1');for(const [i,ms] of [[1,150],[2,200],[3,900]]){await J(`__adv(${ms});1`);await p.screenshot({path:'r'+i+'.png'})}
console.log(p.errs);process.exit(0)})().catch(e=>{console.log('ERR',e);process.exit(1)})
