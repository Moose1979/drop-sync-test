const {open}=require('../bot/hl_vf');(async()=>{const H=process.argv[2];
const p=await open({q:'?s=ritmo&seed=33',dpr:.5,scale:1,html:H,ls:"localStorage.setItem('htb-new','4');"});const J=x=>p.evaluate(x);
await J('document.querySelector("#labstart button.go").click();__adv(1500);1');await J('__go(22);1');const t0=Date.now();let k=0;
while(Date.now()-t0<50000){for(let j=0;j<3;j++)await J(`(()=>{for(let i=0;i<4;i++){__adv(450);if(Math.random()<.5)__lab.turn();const d=Math.floor(Math.random()*7)-3;for(let q=0;q<Math.abs(d);q++)__lab.move(Math.sign(d));if(!__lab.fuse)__lab.hard()}window.__draw=1;__adv(60);window.__draw=0})();1`);await J('document.getElementById("btr").click();1');k++}
console.log('switches',k,await J('__dbg.gt'),p.errs);process.exit(0)})().catch(e=>{console.log('ERR',e);process.exit(1)})
