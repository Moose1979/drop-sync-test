"""Play the real built page with a bot (silent: SoundCloud is faked) and report results.

  python test/bot.py 16 control --at 17,46 --secs 10 --diff club --acc 1.0

--at    song times (s) to jump to; plays --secs seconds from each and saves a screenshot in test/shots/
Setup:  pip install playwright && playwright install chromium
Optional: npm install   (serves three.js locally instead of from the CDN)

Notes before a jump count as misses, so look at how hits change between lines, not the totals.
Exits 1 if the page threw an error.
"""
import argparse, asyncio, functools, os, sys, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
CDN = "https://cdn.jsdelivr.net/npm/three@0.160.0/"

FAKE_SC = """
window.__H={};window.__P=0;window.__S=performance.now();const fire=e=>(__H[e]||[]).forEach(f=>f({}));
const W=()=>({bind(e,f){(__H[e]=__H[e]||[]).push(f)},getPosition(cb){cb((__P+(performance.now()-__S)/1000)*1000)},
 toggle(){},play(){},pause(){},seekTo(){},load(u){window.__loaded=u}});
W.Events={READY:'ready',PLAY:'play',PAUSE:'pause',FINISH:'finish',SEEK:'seek',PLAY_PROGRESS:'progress'};window.SC={Widget:W};
window.__go=p=>{__P=p;__S=performance.now();fire('play')};window.__finish=()=>fire('finish');
"""
HOOK = """window.__sceneReady=true;window.__dbg={get notes(){return notes},get SECS(){return SECS},get score(){return score},
get combo(){return combo},get charge(){return charge},get off(){return off}};"""

BOT = """acc=>{const T=()=>__P+(performance.now()-__S)/1000;let pid=10;
const ev=(type,x,id)=>window.dispatchEvent(new PointerEvent(type,{bubbles:true,clientX:x,clientY:500,pointerId:id}));
const LX=[90,300],done=new Set(),later=[];
setInterval(()=>{const t=T();
 for(let i=later.length-1;i>=0;i--)if(t>=later[i].t){later[i].f();later.splice(i,1)}
 for(const n of __dbg.notes){if(done.has(n))continue;if(n.t>t+0.012)break;if(t-n.t>0.05){done.add(n);continue}
  if(n.branch&&!n.fork.chosen)continue;done.add(n);if(Math.random()>acc)continue;const id=pid++;
  if(n.type==='turn'||n.type==='fork'){const d=n.type==='fork'?1:n.turn.dir;ev('pointerdown',195,id);setTimeout(()=>{ev('pointermove',195+80*d,id);ev('pointerup',195+80*d,id)},15)}
  else if(n.type==='charge'){ev('pointerdown',90,id);later.push({t:n.end+0.005,f:()=>ev('pointerup',90,id)})}
  else if(n.type==='slide'){ev('pointerdown',LX[n.lane],id);later.push({t:n.end-0.1,f:()=>ev('pointermove',LX[n.to],id)});later.push({t:n.end+0.05,f:()=>ev('pointerup',LX[n.to],id)})}
  else if(n.lane===2){const b=pid++;ev('pointerdown',LX[0],id);ev('pointerdown',LX[1],b);setTimeout(()=>{ev('pointerup',LX[0],id);ev('pointerup',LX[1],b)},30)}
  else{ev('pointerdown',LX[n.lane],id);setTimeout(()=>ev('pointerup',LX[n.lane],id),30)}}},3)}"""
STATS = """()=>{const r={};__dbg.notes.forEach(n=>{if(n.res){const k=n.res+(n.type==='kick'||n.type==='hat'?'':':'+n.type);r[k]=(r[k]||0)+1}});
return JSON.stringify({score:__dbg.score,combo:__dbg.combo,charge:__dbg.charge,off:__dbg.off,...r})}"""


async def main(o):
    quiet = type("H", (SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
    srv = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    page_html = (ROOT / f"v{o.version}/index.html").read_text(encoding="utf-8")
    assert "window.__sceneReady=true;" in page_html
    page_html = page_html.replace("window.__sceneReady=true;", HOOK, 1)
    dead = "if(hype<=0&&!over)endSet(false)"  # skipped notes would end the run on the first jump
    assert dead in page_html
    page_html = page_html.replace(dead, "", 1)
    page_html = page_html.replace("const DPR=Math.min(2,devicePixelRatio||1)*0.8;", f"const DPR={o.dpr};")
    shots = ROOT / "test/shots"
    shots.mkdir(exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=[
            "--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 390, "height": 844})
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
        await pg.add_init_script("localStorage.setItem('rider-lat','0')")
        await pg.route(f"**/v{o.version}/**", lambda r: r.fulfill(body=page_html, content_type="text/html; charset=utf-8"))
        await pg.route("https://w.soundcloud.com/**", lambda r: r.fulfill(
            body=FAKE_SC if "api.js" in r.request.url else "", content_type="text/javascript" if "api.js" in r.request.url else "text/html"))
        if (ROOT / "node_modules/three").exists():
            await pg.route(CDN + "**", lambda r: r.fulfill(path=ROOT / "node_modules/three" / r.request.url[len(CDN):],
                                                          content_type="text/javascript", headers={"Access-Control-Allow-Origin": "*"}))
        await pg.goto(f"http://127.0.0.1:{srv.server_port}/v{o.version}/?s={o.song}&d={o.diff}")
        await pg.wait_for_function("window.__dbg", timeout=30000)
        await pg.wait_for_timeout(1500)
        await pg.evaluate(BOT, o.acc)
        for t in o.at.split(","):
            await pg.evaluate("t=>__go(t)", float(t))
            await pg.wait_for_timeout(o.secs * 1000)
            await pg.screenshot(path=shots / f"{o.song}_{t}.png")
            print(f"{t}s +{o.secs}s", await pg.evaluate(STATS))
        await b.close()
    print("errors:", errs[:5] or "none")
    sys.exit(1 if errs else 0)


if __name__ == "__main__":
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("version", type=int)
    a.add_argument("song")
    a.add_argument("--at", default="17")
    a.add_argument("--secs", type=int, default=10)
    a.add_argument("--diff", default="club", choices=["chill", "club", "peak"])
    a.add_argument("--acc", type=float, default=1.0)
    a.add_argument("--dpr", type=float, default=0.3)
    asyncio.run(main(a.parse_args()))
