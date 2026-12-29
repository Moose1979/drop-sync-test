const {open}=require('../bot/hl_vf');(async()=>{const H=process.argv[2],m=process.argv[3],T=process.argv[4],W=process.argv[5];
const p=await open({q:'?s=ritmo&seed=33',dpr:.6,scale:1.5,html:H,ls:"localStorage.setItem('htb-new','4');"+(W?"localStorage.setItem('htb-wild',JSON.stringify(1));":'')});const J=x=>p.evaluate(x);
await J('document.querySelector("#labstart button.go").click();__adv(1500);window.__pal=1');await J('__go('+T+');1');
await J(`(()=>{const g=__lab.grid,R=['0......1','00..2.11','000.2110','0001111a','10011001','01020110'];g.fill(null);R.forEach((l,i)=>[...l].forEach((c,k)=>{if(c==='.')return;const o={c:c==='a'?0:+c,hot:0};if(c==='a')o.bomb=1,o.fuse=3;g[(g.length/8-R.length+i)*8+k]=o}));__lab.scan();__adv(1300);window.__draw=1;__adv(700)})();1`);
await p.screenshot({path:'m'+m+T+(W||'')+'.png'});console.log(m,await J("JSON.stringify([COLX=1,WILD])").catch(()=>0),p.errs);process.exit(0)})().catch(e=>{console.log('ERR',e);process.exit(1)})
