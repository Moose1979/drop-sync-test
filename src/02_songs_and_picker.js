// ================= songs =================
const SONGS=__SONGS__;
// songs the player added on the page add/: kept on the phone, first in the list. Anything odd in there is left out
{let l=[];try{l=JSON.parse(localStorage.getItem('htb-mine')||'[]')}catch(e){}const T=x=>String(x||'').replace(/[<>]/g,''),n=(...v)=>v.every(Number.isFinite);
if(Array.isArray(l))SONGS.unshift(...l.filter(s=>s&&/^u\d+$/.test(s.id)&&/^https:\/\/(api\.)?soundcloud\.com\//.test(s.url)&&n(s.dur,s.bpm,s.T0,s.par)&&s.bpm>60&&s.bpm<200&&s.dur>60&&typeof s.w==='string'&&s.w.length>500&&Array.isArray(s.secs)&&s.secs.every(q=>n(q.a,q.drop)&&q.drop>q.a)).map(s=>({...s,title:T(s.title),artist:T(s.artist),world:[0,1,2,3,4].includes(s.world)?s.world:0,mine:true,w:[...s.w].map(c=>c.charCodeAt(0)-35)})))}
const qs=new URLSearchParams(location.search);
let SONG=SONGS.find(s=>s.id===qs.get('s'));
let DIFF=qs.get('d')||(()=>{try{return localStorage.getItem('htb-diff')}catch(e){return null}})()||'club';if(!['chill','club','peak'].includes(DIFF))DIFF='club';
const DF={chill:{w:[0.085,0.15,0.23],pen:0.04,lv:0,name:'Chill'},club:{w:[0.07,0.13,0.19],pen:0.06,lv:0,name:'Club'},peak:{w:[0.055,0.105,0.16],pen:0.08,lv:2,name:'Peak Time'}}[DIFF];
const SETMODE=qs.get('set')==='1',SHUF=qs.get('shuf')==='1';
// songs the player has put away, kept on the phone
const hiddenIds=()=>{try{return JSON.parse(localStorage.getItem('htb-hidden')||'[]')}catch(e){return []}},shown=()=>{const h=hiddenIds(),o=SONGS.filter(s=>!h.includes(s.id));return o.length?o:SONGS};
const shufQ=()=>{const v=shown(),r=v[Math.floor(Math.random()*v.length)];return '?s='+r.id+'&set=1&shuf=1'};
function showPicker(){let best={};try{SONGS.forEach(s=>best[s.id+'-'+DIFF]=+(localStorage.getItem('htb9-best-'+s.id+'-'+DIFF)||0))}catch(e){}
  $('plist').innerHTML=`<div style="display:flex;gap:8px;margin:0 0 16px">${['chill','club','peak'].map(d=>`<button data-diff="${d}" style="flex:1;padding:12px 4px;border-radius:12px;font:800 15px system-ui;background:${d===DIFF?'#fff3e2':'#1c140e'};color:${d===DIFF?'#1a0d02':'#b9a994'};border:1px solid ${d===DIFF?'#fff3e2':'#3a2c20'}">${{chill:'Chill',club:'Club',peak:'Peak Time'}[d]}<div style="font:600 11px system-ui;margin-top:3px;opacity:.75">${{chill:'relaxed timing',club:'standard',peak:'dense · tight'}[d]}</div></button>`).join('')}</div>`+`<button data-set="1" style="display:block;width:100%;text-align:left;margin:0 0 14px;padding:16px;background:#ff9a3c;color:#1a0d02;border-radius:12px"><div style="font:800 18px system-ui">▶ Play all as a set</div><div style="font-weight:600;font-size:14px">${SONGS.length} tracks back to back · one score</div></button><button data-shuf="1" style="display:block;width:100%;text-align:left;margin:-4px 0 14px;padding:14px 16px;background:#2a1d12;color:#ffb46a;border-radius:12px;border:1px solid #ff9a3c55"><div style="font:800 17px system-ui">🔀 Shuffle set</div><div style="font-weight:600;font-size:13px;color:#b9a994">All tracks, new random order every time</div></button>`+SONGS.map(s=>`<button data-id="${s.id}" style="display:block;width:100%;text-align:left;margin:0 0 10px;padding:14px;background:#1c140e;border-radius:12px"><div style="font:700 17px system-ui;color:#fff3e2">${s.title}</div><div style="color:#b9a994;font-weight:500;font-size:14px">${s.artist} · ${Math.round(s.bpm)} BPM · ${Math.floor(s.dur/60)}:${String(Math.round(s.dur%60)).padStart(2,'0')}${best[s.id+'-'+DIFF]?' · best '+best[s.id+'-'+DIFF]:''}</div>${s.note?`<div style="color:#ffb46a;font-size:12px;margin-top:4px">${s.note}</div>`:''}</button>`).join('');
  $('plist').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.diff){DIFF=b.dataset.diff;try{localStorage.setItem('htb-diff',DIFF)}catch(e){}location.search='';return}location.search=b.dataset.shuf?shufQ():b.dataset.set?'?s='+SONGS[0].id+'&set=1':'?s='+b.dataset.id});$('pick').style.display='block'}
// opened over a song: pause it, and offer a way back
let pickResume=false;
function openPicker(){pickResume=playing&&!over;if(pickResume)hush();showPicker();$('pickclose').style.display='block'}
$('pickclose').onclick=()=>{$('pick').style.display='none';if(pickResume)resume();pickResume=false};
$('pickbtn').onclick=openPicker;
if(!SONG){SONG=SONGS[0];showPicker()}
const playerUrl=s=>'https://w.soundcloud.com/player/?url='+encodeURIComponent(s.url)+'&visual=false&show_comments=false&hide_related=true&show_teaser=false&show_artwork=false&buying=false&sharing=false&download=false&show_playcount=false&show_user=true&single_active=false';
$('sc').src=playerUrl(SONG);

