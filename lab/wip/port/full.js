// a bot plays a stretch of a song in the finished v50, a picture drawn often; notes errors, rooms, twists, colour changes
const {open}=require('../bot/hl_vf'),{BOT}=require('./botsrc');(async()=>{const [,,song,from,to,seed,ls='']=process.argv;
const p=await open({q:'?s='+song+'&set=1&seed='+seed,dpr:.5,scale:1,html:'/home/user/drop-sync-test/v50/index.html',ls:"localStorage.setItem('htb-new','4');"+ls,patch:[['window.__lab={','window.__lab={get _pc(){return PC.i},get _tw(){return twists.map(x=>x.k)},get _w(){return worldAt(gt())},']]});const J=x=>p.evaluate(x);
await J('document.querySelector("#labstart button.go").click();__adv(1500);window.__pace=1');if(+from)await J(`__go(${from})`);await p.evaluate('('+BOT+')(.8)');
const t0=Date.now();let sh=0,ev=[],last='';while(Date.now()-t0<62000){const s=JSON.parse(await J(`(()=>{for(let i=0;i<4;i++){__adv(380);window.__draw=1;__adv(60);window.__draw=0}return JSON.stringify([__dbg.gt,__lab._w,__lab._pc,__lab.score])})()`));
const k=s[1]+'/'+s[2];if(k!==last){ev.push(s[0].toFixed(0)+':'+k);last=k}if(s[0]>sh*30+ +from+12&&sh<4){await p.screenshot({path:`f_${song}_${sh++}.png`})}if(s[0]>+to)break;var z=s}
console.log(song,'to',z,ev.join(' '),await J('JSON.stringify(__lab._tw)'),'errors',p.errs);process.exit(0)})().catch(e=>{console.log('ERR',e);process.exit(1)})
