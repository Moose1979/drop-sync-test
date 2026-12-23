"""Build the prototypes in lab/ from the game's rooms, clock and renderer.

  python build_lab.py      -> lab/puzzle/, lab/room/ and lab/blocks/
  python build_lab.py 21   -> also v21/index.html: falling blocks, the main game since v21
"""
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
PICKER = ("if(!SONG){SONG=SONGS[0];showPicker()}", "const NOSONG=!SONG;if(!SONG)SONG=SONGS[0];")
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
"""


def swap(js, a, b):
    if js.count(a) != 1:
        raise SystemExit(f"expected once in src/, found {js.count(a)} times: {a[:90]}")
    return js.replace(a, b)


def build(name, title, to=None):
    js = "".join(p.read_text(encoding="utf-8") for p in sorted((ROOT / "src").glob("*.js")))
    for a, b in ([PICKER] + LIGHTER + PATCHES[1:] if name == "blocks" else PATCHES):
        js = swap(js, a, b)
    js = js.replace("__SONGS__", json.dumps(songs(), separators=(",", ":")), 1)
    js += read("lab/shared.js") + "{" + read(f"lab/{name}.js") + "}\n"  # own block: names may repeat the engine's
    head = read("src/head.html").replace("Hit the Beat v__VERSION__", title).replace("</style>", CSS + "</style>", 1)
    head = swap(head, "<p>Notes don't count while this is open.</p>", "")
    head = swap(head, '<div id="msg"></div>', '<canvas id="lab"></canvas><div id="msg"></div>')
    out = ROOT / (to or f"lab/{name}") / "index.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(head + '<script type="module">\n' + js + read("src/foot.html"), encoding="utf-8", newline="\n")
    print("wrote", out.relative_to(ROOT), f"({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    build("puzzle", "Light puzzle")
    build("room", "Play the room")
    build("blocks", "Hit the Beat")
    if len(sys.argv) > 1:
        build("blocks", f"Hit the Beat v{int(sys.argv[1])}", f"v{int(sys.argv[1])}")
