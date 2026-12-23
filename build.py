"""Build the game into one self-contained page.

  python build.py 16      -> v16/index.html
  python build.py --check -> rebuild and compare with v15/index.html

The files in src/ are joined in name order into ONE module, so they share a scope.
"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).parent


def read(p):
    return (ROOT / p).read_text(encoding="utf-8")


def songs():
    out = []
    for s in json.loads(read("data/songs.json")):
        wave = [int(v) for v in read(f"data/waves/{s['id']}.txt").strip().split(",")]
        note = {"note": s.pop("note")} if "note" in s else {}
        out.append({**s, "w": wave, **note})
    return out


def build(version):
    js = "".join(p.read_text(encoding="utf-8") for p in sorted((ROOT / "src").glob("*.js")))
    js = js.replace("__SONGS__", json.dumps(songs(), separators=(",", ":")), 1)
    head = read("src/head.html").replace("__VERSION__", str(version))
    return head + '<script type="module">\n' + js + read("src/foot.html")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    if sys.argv[1] == "--check":
        same = build(15) == read("v15/index.html")
        print("identical to v15" if same else "differs from v15 (expected once src/ has changed)")
        sys.exit(0 if same else 1)
    n = int(sys.argv[1])
    out = ROOT / f"v{n}" / "index.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(build(n), encoding="utf-8", newline="\n")
    print("wrote", out.relative_to(ROOT), f"({out.stat().st_size // 1024} KB)")
