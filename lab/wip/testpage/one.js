// random play in one room, drawn often, for a minute
const {open}=require('../bot/hl_vf');(async()=>{const [,,H,w,s]=process.argv;
const p=await open({q:'?s=ritmo&seed='+s,dpr:.5,scale:1,html:H,ls:"localStorage.setItem('htb-new','4');"});const J=x=>p.evaluate(x);
await J('document.querySelector("#labstart button.go").click();__adv(1500);window.__room='+w);await J('__go(22);1');const t0=Date.now();
while(Date.now()-t0<38000)await J(`(()=>{for(let i=0;i<5;i++){__adv(450);if(Math.random()<.5)__lab.turn();const d=Math.floor(Math.random()*7)-3;for(let q=0;q<Math.abs(d);q++)__lab.move(Math.sign(d));if(!__lab.fuse)__lab.hard()}window.__draw=1;__adv(60);window.__draw=0})();1`);
console.log('room',w,await J('__dbg.gt'),p.errs);process.exit(0)})().catch(e=>{console.log('ERR',e);process.exit(1)})
