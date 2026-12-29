// the end of one new song into the next, in v50, with the opening before it
const {open}=require('../bot/hl_vf'),{BOT}=require('./botsrc');(async()=>{const [,,song,ls='']=process.argv;
const p=await open({q:'?s='+song+'&seed=5',dpr:.5,scale:1,html:'/home/user/drop-sync-test/v50/index.html',ls:"localStorage.setItem('htb-new','4');"+ls,patch:[['window.__lab={','window.__lab={get _id(){return SONG.id},get _e(){return END},']]});const J=x=>p.evaluate(x);
await p.screenshot({path:'nx_open.png'});
await J('document.querySelector("#labstart button.go").click();__adv(1500);window.__pace=1');const E=await J('__lab._e');await J(`__go(${E-16})`);await p.evaluate('('+BOT+')(.8)');
const t0=Date.now();let ev=[],l='';while(Date.now()-t0<45000){const s=JSON.parse(await J('(()=>{for(let i=0;i<3;i++){__adv(380);window.__draw=1;__adv(60);window.__draw=0}return JSON.stringify([__dbg.gt,__lab._id,__lab.score])})()'));if(s[1]!==l){l=s[1];ev.push(l+'@'+s[0].toFixed(1))}var z=s}
await p.screenshot({path:'nx_end.png'});console.log(song,ev.join(' > '),z,p.errs);process.exit(0)})().catch(e=>{console.log('ERR',String(e).slice(0,300));process.exit(1)})
