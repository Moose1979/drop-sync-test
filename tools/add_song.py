"""Analyse a SoundCloud waveform and add (or refresh) a song in data/songs.json.

1. Open tools/song_info.html through a local server, paste the track URL, and note
   the duration and waveform URL it shows.
2. Download the waveform:   curl -o wave.json "<waveform url>"
3. python tools/add_song.py ID wave.json DURATION_SECONDS TRACK_URL "Title" "Artist" [--world N]
4. Play it. If hits feel off, fix T0 / bpm / secs in data/songs.json by hand.

--dry-run prints the result without saving. Needs numpy.
Worlds: 0 UNVRS hall, 1 Hi, 2 DC10, 3 Stereo, 4 Pacha (the world the song starts in).
"""
import argparse, json
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
BIAS = -0.047  # onset peaks sit this far after the real beat (matched to Control's hand-checked grid)


def beat_grid(s, dur, lo=115, hi=135):
    """Tempo and beat phase from how well onsets fold onto a steady pulse."""
    dt = dur / len(s)
    t = (np.arange(len(s)) + 0.5) * dt
    on = np.clip(np.diff(s, prepend=s[0]), 0, None)
    fold = lambda b, m=slice(None): np.sum(on[m] * np.exp(2j * np.pi * t[m] * b / 60))
    coarse = round(float(max(np.arange(lo, hi, 0.05), key=lambda b: abs(fold(b)))), 2)
    h, best = len(s) // 2, None
    for b in np.arange(coarse - 0.3, coarse + 0.3, 0.01):  # prefer no drift between the two halves
        z1, z2 = fold(b, slice(0, h)), fold(b, slice(h, None))
        drift = abs(((np.angle(z2) - np.angle(z1)) / (2 * np.pi) + 0.5) % 1 - 0.5)
        score = abs(z1 + z2) / on.sum()
        if best is None or drift - score * 0.5 < best[0]:
            best = (drift - score * 0.5, b, drift, score, z1 + z2)
    _, b, drift, score, z = best
    spb = 60 / b
    phase = ((np.angle(z) / (2 * np.pi)) % 1 * spb + BIAS) % spb
    return round(float(b), 2), phase, drift, score


def sections(s, dur):
    """Quiet stretches that end in a jump: [start, drop, kind]."""
    n, dt = len(s), dur / len(s)
    r = int(round(0.85 / dt))
    sm = np.array([s[max(0, i - r):i + r + 1].mean() for i in range(n)])
    hi = np.percentile(sm[:int(n * 0.97)], 85)
    out, i, end = [], 0, int(n * 0.95)
    while i < end:
        if sm[i] >= 0.9 * hi:
            i += 1
            continue
        j = i
        while j < n and sm[j] < 0.96 * hi:
            j += 1
        if (j - i) * dt > 7 and j < end:
            w = int(1 / dt)
            d = next((k for k in range(max(1, j - w), min(n - 1, j + w))
                      if s[k] - s[k - 1] > 12 and s[k] > 0.95 * hi), j)
            a = next((k for k in range(i, j) if sm[k] < 0.86 * hi), i)
            if j - a < int(6 / dt):
                a = i
            a, d = round(a * dt, 2), round(d * dt, 2)
            depth = np.mean(s[int(a / dt):int(d / dt)]) / np.percentile(s, 85)
            out.append((a, d, "intro" if a < 1 else "break" if depth < 0.82 else "lift"))
        i = j
    return out


def analyse(s, dur):
    s = np.asarray(s, float)
    bpm, phase, drift, score = beat_grid(s, dur)
    spb = 60 / bpm
    secs = [dict(a=float(a), drop=round(float(phase + round((d - phase) / spb) * spb), 3), kind=k)
            for a, d, k in sections(s, dur)]
    ref = secs[0]["drop"] if secs else phase
    T0 = ref - np.floor(ref / (4 * spb)) * 4 * spb  # bar line that the first drop lands on
    return dict(bpm=bpm, T0=round(float(T0), 3), secs=secs), drift, score


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for a in ("id", "wave"):
        ap.add_argument(a)
    ap.add_argument("dur", type=float)
    for a in ("url", "title", "artist"):
        ap.add_argument(a)
    ap.add_argument("--world", type=int, default=0, choices=range(5))
    ap.add_argument("--dry-run", action="store_true")
    o = ap.parse_args()
    samples = json.loads(Path(o.wave).read_text(encoding="utf-8"))["samples"]
    res, drift, score = analyse(samples, o.dur)
    song = dict(id=o.id, title=o.title, artist=o.artist, url=o.url, dur=o.dur, **res, world=o.world)
    print(json.dumps(song, indent=1, ensure_ascii=False))
    print(f"beat confidence {score:.2f}, drift {drift:.3f} beats" + ("  <- rough, check by ear" if drift > 0.05 or score < 0.2 else ""))
    if not o.dry_run:
        f = ROOT / "data/songs.json"
        songs = json.loads(f.read_text(encoding="utf-8"))
        at = next((i for i, x in enumerate(songs) if x["id"] == o.id), None)
        songs.append(song) if at is None else songs.__setitem__(at, song)
        f.write_text(json.dumps(songs, indent=1, ensure_ascii=False), encoding="utf-8", newline="\n")
        (ROOT / f"data/waves/{o.id}.txt").write_text(",".join(str(int(v)) for v in samples) + "\n", newline="\n")
        print("saved")
