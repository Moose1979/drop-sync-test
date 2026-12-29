const {open}=require('../bot/hl_vf');(async()=>{const H=process.argv[2];
const p=await open({q:'?s=ritmo&seed=33',dpr:.6,scale:1,html:H,ls:"localStorage.setItem('htb-new','4');"});const J=x=>p.evaluate(x);
await J('document.querySelector("#labstart button.go").click();__adv(1500)');await J('window.__draw=1;__go(40);__adv(6000);1');
await p.screenshot({path:'a.png'});await J('document.getElementById("btb").click();__adv(1500);1');await p.screenshot({path:'b.png'});
await J('__go(200);__adv(4000);1');await p.screenshot({path:'c.png'});
console.log(await J('JSON.stringify([window.__face,Object.keys(localStorage),__dbg.gt])'),p.errs);process.exit(0)})().catch(e=>{console.log('ERR',e);process.exit(1)})
