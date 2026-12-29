const {open}=require('../bot/hl_vf');(async()=>{const [,,H,s,w]=process.argv;
const p=await open({q:'?s='+s+'&seed=33',dpr:.6,scale:1,html:H,ls:"localStorage.setItem('htb-new','4');"});const J=x=>p.evaluate(x);
await J('document.querySelector("#labstart button.go").click();__adv(1500);1');await J('__go(1);1');const D=await J('__dbg.DUR');
const t0=Date.now();let g=0;while(g<D-5&&Date.now()-t0<62000){await J(`(()=>{const c=__lab._c;for(let i=0;i<4;i++){__adv(500);const d=Math.floor(Math.random()*7)-3;for(let j=0;j<Math.abs(d);j++)__lab.move(Math.sign(d));if(!__lab.fuse)__lab.hard()}})();1`);g=await J('__dbg.gt')}
console.log(s,Math.round(g)+'/'+Math.round(D),await J('JSON.stringify([window.__pc,__dbg.SECS.map(x=>[Math.round(x.a),Math.round(x.drop)])])'),p.errs);process.exit(0)})().catch(e=>{console.log('ERR',String(e).slice(0,300));process.exit(1)})
