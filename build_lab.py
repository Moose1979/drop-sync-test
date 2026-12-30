"""Build the prototypes in lab/ from the game's rooms, clock and renderer.

  python build_lab.py      -> lab/puzzle/, lab/room/ and lab/blocks/
  python build_lab.py 21   -> also v21/index.html: falling blocks, the main game since v21
"""
import base64
import json, sys
from build import ROOT, read, songs

# what the prototypes change in the game's source: (exact text, replacement)
PATCHES = [
    # no picker first, no notes, turns, surges or blackouts, and a calmer ride
    ("if(!SONG){SONG=SONGS[0];showPicker()}", "if(!SONG)SONG=SONGS.find(s=>s.id==='control');"),
    ("let s=40*(0.85", "let s=22*(0.85"),
    ("TURNS.forEach(T=>T.s0=D(T.t)+HITZ);", "TURNS.length=0;EVENTS.length=0;"),
    ("  if(window.__sceneReady)onSongLoaded();", "  notes.length=0;window.__ECHO=[];if(window.__sceneReady)onSongLoaded();"),
    ("addEventListener('pointerdown',onDown,true);addEventListener('pointermove',onMove,true);addEventListener('pointerup',onUp,true);addEventListener('pointercancel',onUp,true);", ""),
    ("y+=k*k*18}", "}"), ("y+=18*(1-k)*(1-k)*(1-k)}", "}"),  # no climb: the board and your lights stay in view
    # no failing, no scores; the end card belongs to the prototype
    ("function endSet(finished){", "function endSet(finished){over=true;LAB.end();return;"),
    ("'?s='+SONGS[(SONGS.indexOf(SONG)+1)%SONGS.length].id+'&d='+DIFF", "'?s='+SONGS[(SONGS.indexOf(SONG)+1)%SONGS.length].id"),
    ("TURNS.forEach(T=>{if(T.fork){T.dir=0;T.chosen=false}});", "LAB.reset();"),
    # the drop is announced by the prototype
    ("    show(s.drop===LASTDROP?'FINALE ×'+Math.round(3*charge*10)/10:(oc?'OVERCHARGED · ':'')+'FEVER ×'+Math.round(2*charge*10)/10,'#ffffff',1600)}", "    LAB.drop(s)}"),
    ("if((dropZone&&bi%32===0)||(inFinale(t)&&bi%16===8))rollStart=t", ""),
    # light: how lit the room is, and what makes its lamps, people and floor pulse, comes from the player
    ("const energy=0.5+0.5*Math.min(1,hype/0.8);", "const energy=LAB.energy;"),
    ("0.35+hype*0.5+(dropZone?0.4:0)", "LAB.bob+(dropZone?0.4:0)"),
    ("FX.uKick.value=kick;", "FX.uKick.value=LAB.k(1,kick);"),
    ("build:climb,kick,dF,", "build:climb,kick:LAB.k(0,kick),dF,"),
    ("u.uLamp.value=(quiet?0.35:0.65+0.95*kick+.8*hit)", "u.uLamp.value=(quiet?0.35:0.65+0.95*LAB.k(2,kick)+.8*hit)"),
    ("multiplyScalar((1.05+kick*1.1+gateFlash)", "multiplyScalar((.7+LAB.k(2,kick)*1.3+gateFlash)"),
    ("strobe=((((t-T0)/(SPB/div))%1)<0.15)?0.05+0.1*climb:0", "strobe=0"),
    ("st={br:!!(br&&!climb),drop:dropZone||inFinale(t)", "st={br:!!(br&&!climb),drop:dropZone||inFinale(t)||LAB.party"),
    # holding before a drop
    ("chargeGlow+=(((cn&&cn.holding)?Math.min(1,cn.heldT/Math.max(0.1,cn.end-cn.t)):0)-chargeGlow)", "chargeGlow+=(LAB.hold-chargeGlow)"),
    ("const vis=chargeGlow>.01;", "const vis=LAB.flare&&chargeGlow>.01;"),
    ("    $('cuet').textContent=txt;$('cueb').style.width=pct+'%';", "    txt=LAB.cue(t);pct=0;$('cuet').textContent=txt;$('cueb').style.width=pct+'%';"),
    ("  comp.render();requestAnimationFrame(frame);", "  LAB.tick(t,dF,wi,!!(br&&!climb),kick);\n  comp.render();requestAnimationFrame(frame);"),
]
# falling blocks opens on its own song list
PICKER = ("if(!SONG){SONG=SONGS[0];showPicker()}", "SONG=SONGS.find(s=>s.id===INTRO.id)||SONGS[0];")
# songs always run on here, also from a shared link that names one song
RUN_ON = ("const SETMODE=qs.get('set')==='1',SHUF=qs.get('shuf')==='1'", "const SETMODE=qs.get('set')!=='0',SHUF=qs.get('shuf')==='1'||!INTRO.asked")
# the room sits behind dark glass and a wall of blocks: a tenth less detail each way, a fifth fewer pixels to draw
LIGHTER = [("const DPR=Math.min(2,devicePixelRatio||1)*0.8;", "const DPR=Math.min(2,devicePixelRatio||1)*0.72;"),
    # smoothing over time already cleans the edges, and nothing here needs motion blur
    ("main=rt({depthBuffer:true,samples:4})", "main=rt({depthBuffer:true})"), ("Q={ao:1,blur:1,taa:1}", "Q={ao:1,blur:0,taa:1}"),
    # if the phone can't keep up: occlusion, then resolution in three steps. The level is kept for three days, so the next song starts smooth
    ("const avg=slowT/slowN;slowN=slowT=0;if(avg<21||slowStep>3)return;lowerQuality()}",
     "const avg=slowT/slowN;slowN=slowT=0;PACE.avg=PACE.n?PACE.avg*.7+avg*.3:avg;PACE.n++;if(avg<19||slowStep>3)return;lowerQuality();try{localStorage.setItem('htb-detail',JSON.stringify([slowStep,Date.now()]))}catch(e){}}"),
    ("comp.dt=ms;if(document.hidden||!playing||ms>200)return;", "comp.dt=ms;if(!document.hidden&&playing&&ms>34&&ms<3000){const q=now();PACE.at=PACE.at.filter(x=>x>q-6e4);PACE.at.push(q);PACE.slow=PACE.at.length}if(document.hidden||!playing||ms>200)return;"),
    ("let slowN=0,slowT=0,slowStep=0;", "const PACE={n:0,avg:0,slow:0,at:[]};let slowN=0,slowT=0,slowStep=0;"),
    ("slowStep++;if(slowStep===2){comp.main.samples=0;comp.main.dispose()}else if(slowStep===3){comp.Q.ao=comp.Q.blur=0}else renderer.setPixelRatio(DPR*(slowStep===1?0.84:0.66));",
     "slowStep++;comp.Q.ao=0;renderer.setPixelRatio(DPR*[1,1,.84,.68,.54][slowStep]);"),
    ("addEventListener('resize',()=>{cam.aspect", "try{const [s,at]=JSON.parse(localStorage.getItem('htb-detail')||'[0,0]');if(Date.now()-at<2592e5)for(let i=0;i<Math.min(4,s);i++)lowerQuality()}catch(e){}\naddEventListener('resize',()=>{cam.aspect"),
]
CSS = """
#hud,#hype,#judge,#hint,#count,#hl,#ln,#lp,#lnv{display:none!important}
#msg{top:calc(env(safe-area-inset-top) + 10px);font-size:clamp(20px,6.4vw,34px);z-index:3}
#cue{bottom:calc(var(--barh,148px) + 6px);z-index:3;letter-spacing:.06em}
#lab{position:absolute;inset:0;width:100%;height:100%;z-index:2;touch-action:none}
#labstart{position:absolute;inset:0 0 var(--barh,148px) 0;z-index:4;display:grid;place-items:center;background:#050302c4;padding:20px;text-align:center}
#labstart h1{font:800 28px/1.15 system-ui;margin:0 0 14px;color:#fff3e2}#labstart p{margin:0 auto 12px;max-width:330px;font-size:16px;line-height:1.45;color:#eadfce}#labstart button{font-size:19px;padding:14px 34px;margin-top:8px}
#plist>div:first-child{display:none!important}
#panel.first .extra{display:none}
#panel .hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-size:20px}#panel .gr{border:1px solid #3a2c20;border-radius:12px;overflow:hidden;margin:0 0 10px}
#panel .gr button{display:flex!important;justify-content:space-between;align-items:center;gap:10px;width:100%;margin:0!important;padding:0 14px!important;min-height:46px;border:0!important;border-radius:0;border-top:1px solid #3a2c20!important;background:#1c140e;color:#eadfce;font:600 15px system-ui;text-align:left}#panel .gr button:first-child{border-top:0!important}#panel .gr button[style*="display: none"]{display:none!important}#panel .gr button:empty{display:none!important}#panel .gr b{color:#ffe08a}
#panel details{border:1px solid #3a2c20;border-radius:12px;margin:0 0 10px;padding:0 14px}#panel summary{min-height:46px;display:flex;align-items:center;font:600 15px system-ui;color:#eadfce;cursor:pointer;list-style:none}#panel summary::-webkit-details-marker{display:none}#panel summary::after{content:'+';margin-left:auto;font-size:20px;color:#b9a994}#panel details[open]>summary::after{content:'−'}#panel ul{margin:0;padding:0 0 12px 18px;color:#d8c4aa;font-size:14px}#panel li{margin:0 0 7px}
#bar small{display:block;font:600 11px/1.1 system-ui;letter-spacing:0;margin-top:1px;opacity:.85}#bar button:not(#play){padding:4px 6px;line-height:1.15}#bar button:not(#play):not(#ln):not(#lp){min-width:58px;flex:0 1 auto}
#cuet{display:inline-block;background:#050302b8;border-radius:9px;padding:3px 10px}
#hold{display:none;position:absolute;z-index:4;right:10px;bottom:calc(var(--barh,148px) - 54px);width:104px;height:46px;padding:0;border-radius:23px;background:#ffe08a;color:#1a0d02;font:900 18px/1 system-ui;box-shadow:0 0 24px #ffc860aa;animation:hp 1s ease-in-out infinite;touch-action:none}#hold small{display:block;font:600 11px/1.2 system-ui}#hold.go2{background:#fff;width:112px}#hold.hot8{background:#ff7a55;box-shadow:0 0 26px #ff6a4acc}#end{overflow:auto;place-items:safe center!important}@media(max-height:620px){#labstart .goals,#labstart p:has(.goals){display:none}#labstart p{margin:8px 0}#grade{display:none}#end h2,#endt{margin:0}#ends{font-size:13px;line-height:1.35}#labstart #hpbtn{margin:2px auto 0!important;font-size:13px!important;padding:4px!important}#end button{padding:9px 16px;margin-top:6px}}@media(max-width:385px){#hold,#hold.go2{width:98px;right:6px}#hold small{font-size:10px}}@keyframes hp{50%{box-shadow:0 0 6px #ffc86066}}
#coach{display:none;position:absolute;inset:0 0 var(--barh,148px) 0;padding-top:max(250px,37vh);z-index:3;text-align:center;pointer-events:none;color:#fff;text-shadow:0 2px 10px #000,0 0 3px #000}
#coach>div{padding:14px 10px 16px;background:linear-gradient(transparent,#050308c4 16%,#050308c4 84%,transparent)}#coach.rd>div{background:linear-gradient(transparent,#050308f0 12%,#050308f0 88%,transparent);padding:26px 10px 28px}
#coach em{display:none;font:800 17px system-ui;margin:16px auto 0;width:max-content;padding:11px 24px;border-radius:14px;background:#ffe08a;color:#1a0d02;text-shadow:none}#coach.rd em{display:block}#coach:is(.sx,.s5,.s8) b{color:#ffe08a}
#swipe::before{content:'';position:absolute;z-index:-1;left:0;right:0;top:40px;bottom:-22px;background:linear-gradient(transparent,#050308cc 30%,#050308cc 74%,transparent)}
#coach b{display:block;font:800 clamp(28px,8.6vw,44px)/1.1 system-ui}#coach span{display:block;font:600 18px/1.4 system-ui;margin-top:6px;padding:0 20px;white-space:pre-line}
#coach button{pointer-events:auto;position:absolute;right:10px;top:calc(env(safe-area-inset-top) + 112px);font-size:14px;background:#0a0705cc;border:1px solid #ffffff44}#coach:is(.s10,.tell) button{display:none}
#coach i{display:none;width:46px;height:46px;margin:0 auto 14px;border-radius:50%;background:#ffffff55;border:3px solid #fff}#coach.s0 i,#coach.s1 i,#coach.s2 i{display:block}
#coach.s0 i{animation:cs 1.5s ease-in-out infinite}#coach.s1 i{animation:ct 1s ease-out infinite}#coach.s2 i{animation:cd 1.1s ease-in infinite}
@keyframes cs{0%,100%{transform:translateX(-70px)}50%{transform:translateX(70px)}}@keyframes ct{0%,100%{transform:scale(1)}30%{transform:scale(.6)}}@keyframes cd{0%{transform:translateY(-50px);opacity:0}25%{opacity:1}80%,100%{transform:translateY(8px);opacity:0}}
#swipe{display:none;position:absolute;left:0;right:0;top:47%;z-index:3;text-align:center;pointer-events:none;color:#fff;text-shadow:0 2px 10px #000,0 0 3px #000}
#swipe i{display:block;width:46px;height:46px;margin:0 auto 10px;border-radius:50%;background:#ffffff66;border:3px solid #fff;animation:cd 1.1s ease-in infinite}
#swipe b{display:block;font:800 clamp(30px,9.4vw,46px)/1.1 system-ui}#swipe span{display:block;font:600 17px/1.4 system-ui;margin-top:6px;padding:0 24px}
"""


# the loading page, and the opening screen that follows it (falling blocks only)
OPENING = """
#boot{position:absolute;inset:0;z-index:7;background:#030205;overflow:hidden;transition:opacity .3s}#boot.off{opacity:0;pointer-events:none}
#boot .w{position:absolute;left:50%;width:0;height:0;transform-style:preserve-3d}#boot .b,#boot .f{position:absolute;width:0;height:0;transform-style:preserve-3d}#boot i{position:absolute;border-radius:13%;background-size:100%}
#boot .f{animation:bf .62s both}@keyframes bf{0%{transform:translateY(var(--h));animation-timing-function:cubic-bezier(.4,0,1,.7)}55%{transform:none;animation-timing-function:ease-out}74%{transform:translateY(var(--o));animation-timing-function:ease-in}90%,100%{transform:none}}
#boot p{position:absolute;left:0;right:0;bottom:90px;text-align:center;color:#ffffff99;font:600 15px system-ui;opacity:0;animation:bl .6s 4s forwards}@keyframes bl{to{opacity:1}}
#boot .g{position:absolute;inset:0;display:none;place-content:center;justify-items:center;gap:34px;opacity:0;transition:opacity .25s,transform .25s cubic-bezier(.5,0,1,.6);transform:translateY(30vh);pointer-events:none}#boot.gate .g{display:grid;opacity:1;transform:none}#boot.gate :is(.w,p){display:none}#boot.ready{cursor:pointer}
#boot .g i{position:relative;width:132px;height:132px;border-radius:19px;animation:gp .48s linear infinite}@keyframes gp{0%{transform:scale(1.07);box-shadow:0 0 70px var(--k)}70%,100%{transform:none;box-shadow:0 0 26px var(--k)}}
#boot .g b{color:#ffffff80;font:800 15px system-ui;letter-spacing:.2em;text-indent:.2em}#boot.ready .g b{color:#fff;font-size:22px;text-shadow:0 0 18px var(--j)}
#bar,#bar *{touch-action:none}#bar iframe{position:absolute;left:10px;bottom:8px;width:300px;height:80px;flex:none;opacity:.01;pointer-events:none;z-index:-1}#bar.through :is(#restart,#pickbtn,#set){display:none!important}#bar button{min-width:52px}
#credit{flex:1 1 100%;display:flex;align-items:center;gap:9px;height:20px;overflow:hidden;color:#cbbca6;font:500 12px/20px system-ui;text-decoration:none}#credit span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#credit i{flex:none;width:108px;height:13px;background:url(SCLOGO) left center/contain no-repeat}#bar.through #credit{pointer-events:none}
#bar,#lab,.layer{transition:opacity .45s}#game.opening :is(#bar,#lab,.layer){opacity:.01}#game.opening :is(#cue,#coach,#hold,#swipe){visibility:hidden}
#labstart{inset:0;z-index:5;display:block;background:none;padding:0;opacity:0;pointer-events:none;transition:opacity .5s .55s}#labstart.on{opacity:1;pointer-events:auto}
#labstart::before{content:"";position:absolute;inset:62% 0 0;background:linear-gradient(transparent,#05030acc)}
#labstart .in{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom)*.6 + 12px);display:grid;justify-items:center;gap:2px}
#labstart button{margin:0;background:none;color:#fff;font:600 16px system-ui;padding:8px 16px;min-height:40px}
#labstart button.go{width:250px;padding:0;height:62px;margin-bottom:4px;border-radius:20px;background:#080510b0;border:3px solid var(--k);font:900 24px system-ui;letter-spacing:.14em;text-indent:.14em;box-shadow:0 0 26px var(--k),inset 0 0 22px var(--k)}#labstart button.go:active{transform:scale(.95)}
#labstart .lv{position:relative;display:flex;margin-bottom:12px;border-radius:14px;background:#080510b0;border:1px solid #ffffff38}#labstart .lv button:first-child{border-radius:13px 0 0 13px}#labstart .lv button:nth-child(2){border-radius:0 13px 13px 0}#labstart .lv button{min-width:112px;font:700 16px system-ui;color:#ffffffa8}#labstart .lv p{position:absolute;left:-60px;right:-60px;top:-26px;margin:0;font:600 14px system-ui;color:#fff;text-shadow:0 1px 6px #000,0 0 3px #000}#labstart .lv button[aria-pressed=true]{background:#fff;color:#120a18}
#labstart .two{display:flex;justify-content:center;gap:8px;max-width:94vw;margin:4px 0 2px}#labstart .two button{border-radius:14px;border:1px solid #ffffff55;background:#080510b0;padding:10px 16px;min-height:46px}#labstart .two .how{flex:none;border-color:#fff}#labstart .nw{margin:0 0 8px;font:600 15px system-ui;color:#fff;text-shadow:0 1px 6px #000,0 0 3px #000}
#howto{display:none;position:absolute;inset:0;z-index:8;background:#050308f7;color:#eadfce;overflow:auto;place-items:safe center;padding:calc(env(safe-area-inset-top) + 10px) 16px calc(env(safe-area-inset-bottom) + 14px);touch-action:pan-y}#howto .c{position:relative;width:100%;max-width:360px;text-align:center}
#howto button{font:700 18px system-ui;min-height:52px;border-radius:16px}#howto .x{position:absolute;right:0;top:0;z-index:1;min-width:46px;min-height:46px;background:#1c140e;color:#fff;border:1px solid #3a2c20;padding:0}
#howto canvas{width:320px;height:250px;max-width:100%}#howto h2{font:800 28px/1.15 system-ui;margin:14px 0 10px;color:#fff}#howto p{font:500 18px/1.45 system-ui;margin:0 auto;min-height:132px}#howto p b{color:#ffe08a}
#howto ul{list-style:none;margin:14px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#howto li button{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;padding:9px 3px;font-size:14px;line-height:1.15;background:#1c140e;color:#fff;border:1px solid #3a2c20}#howto li canvas{width:38px;height:38px}#howto.list p{min-height:0;font-size:17px;padding:0 34px}#howto.list h2{margin-top:6px}
#howto .d{display:flex;justify-content:center;gap:7px;margin:14px 0}#howto .d i{width:8px;height:8px;border-radius:50%;background:#ffffff33}#howto .d i.on{background:#ffe08a}#howto .n{display:flex;gap:10px}#howto .n button{flex:1;border:0}@media(max-height:680px){#howto canvas{height:200px;width:256px}#howto p{min-height:110px}#howto li canvas{width:28px;height:28px}#howto li button{padding:5px 2px;font-size:13px;gap:4px}#howto ul{margin-top:8px}#howto .d{margin:9px 0}#howto button{min-height:46px}}#howto .b{background:#1c140e;color:#eadfce}#howto .f{background:#ffe08a;color:#1a0d02}
#labstart .pick{max-width:52vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#labstart .row{display:flex;justify-content:center;flex-wrap:wrap}#labstart .row button{font:600 13px system-ui;color:#ffffffb0;padding:8px 9px}
#labstart .rival{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top) + 18px);margin:0 auto;padding:10px 16px;max-width:none;font-size:15px;color:#fff;text-shadow:0 1px 8px #000,0 0 3px #000}#labstart .rival b{font-size:20px;color:#ffe08a}
"""


SITE = "https://moose1979.github.io/drop-sync-test/"
# what a chat app shows when the link is sent, and what the phone uses on the home screen
SHARE = f"""<meta name="description" content="Falling blocks that move with house music. Free, on your phone.">
<meta property="og:type" content="website"><meta property="og:title" content="Block Party"><meta property="og:description" content="Falling blocks that move with house music. Free, on your phone.">
<meta property="og:url" content="{SITE}"><meta property="og:image" content="{SITE}share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="ROOTicon-192.png"><link rel="apple-touch-icon" href="ROOTicon-180.png"><link rel="manifest" href="ROOTmanifest.webmanifest">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Block Party"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="theme-color" content="#050302">
"""


def swap(js, a, b):
    if js.count(a) != 1:
        raise SystemExit(f"expected once in src/, found {js.count(a)} times: {a[:90]}")
    return js.replace(a, b)


def build(name, title, to=None):
    js = "".join(p.read_text(encoding="utf-8") for p in sorted((ROOT / "src").glob("*.js")))
    for a, b in ([PICKER, RUN_ON] + LIGHTER + PATCHES[1:] if name == "blocks" else PATCHES):
        js = swap(js, a, b)
    js = js.replace("__SONGS__", json.dumps(songs(), separators=(",", ":")), 1)
    js += read("lab/shared.js") + "{" + read(f"lab/{name}.js").replace("//__INTRO__", read("lab/intro.js") if name == "blocks" else "").replace("//__HOWTO__", read("lab/howto.js") if name == "blocks" else "").replace("//__LOOKS__", read("lab/looks.js") if name == "blocks" else "") + "}\n"  # own block: names may repeat the engine's
    head = read("src/head.html").replace("Hit the Beat v__VERSION__", title).replace("Hit the Beat", "Block Party").replace("</style>", CSS + "</style>", 1)
    head = swap(head, "<p>Notes don't count while this is open.</p>", "")
    head = swap(head, '<div id="msg"></div>', '<canvas id="lab"></canvas><div id="msg"></div>')
    if name == "blocks":
        head = head.replace("</style>", OPENING.replace("SCLOGO", "data:image/png;base64," + base64.b64encode((ROOT / "lab/soundcloud.png").read_bytes()).decode()) + "</style>", 1).replace("<style>", SHARE.replace("ROOT", "../" if to else "../../") + "<style>", 1)
    first = ""
    if name == "blocks":  # the loading page comes first, and the game lets it be seen before it starts its own work
        head = swap(head, '<div id="load">loading…</div>', '<div id="load" style="display:none"></div>')
        first = "<script>\n" + read("lab/boot.js").replace("__WORLDS__", json.dumps({s["id"]: s["world"] for s in songs()}, separators=(",", ":"))).replace("__EARLY__", json.dumps([s["id"] for s in songs() if any(True for x in s["secs"] if x["kind"] != "intro") and 35 <= next(x["drop"] for x in s["secs"] if x["kind"] != "intro") <= 80])) + "</script>\n"
        js = swap(js, "// ================= songs =================\n", "await INTRO.shown;\n// ================= songs =================\n")
    if name == "blocks" and to:
        js = swap(js, "SND='../snd/'", "SND='snd/'")
        js = swap(js, "PIC='../rooms/'", "PIC='rooms/'")
    out = ROOT / (to or f"lab/{name}") / "index.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(head + first + '<script type="module">\n' + js + read("src/foot.html"), encoding="utf-8", newline="\n")
    if name == "blocks" and to:  # the sounds go with the version, so a published one never changes
        (out.parent / "snd").mkdir(exist_ok=True)
        for f in (ROOT / "lab/snd").glob("*.wav"):
            (out.parent / "snd" / f.name).write_bytes(f.read_bytes())
        (out.parent / "rooms").mkdir(exist_ok=True)
        for f in (ROOT / "lab/rooms").glob("*.jpg"):  # the pictures in the song list
            (out.parent / "rooms" / f.name).write_bytes(f.read_bytes())
    print("wrote", out.relative_to(ROOT), f"({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    build("puzzle", "Light puzzle")
    build("room", "Play the room")
    build("blocks", "Block Party")
    if len(sys.argv) > 1:
        n = int(sys.argv[1])
        build("blocks", f"Block Party v{n}", f"v{n}")
        # the front page: forwards to this version and keeps the rest of the link (a song, a score to beat)
        (ROOT / "index.html").write_text(f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Block Party</title>
{SHARE.replace("ROOT", "")}<script>location.replace("v{n}/"+location.search)</script>
<noscript><meta http-equiv="refresh" content="0;url=v{n}/"></noscript>
</head>
<body style="background:#0a0604;color:#fff3e2;font:18px system-ui;padding:24px"><a href="v{n}/" style="color:#ff9a3c">Play Block Party</a></body>
</html>
""", encoding="utf-8", newline="\n")
