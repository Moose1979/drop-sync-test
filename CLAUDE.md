# Hit the Beat

A first-person rhythm game for the phone, synced to house and tech house tracks streamed from SoundCloud.
You ride a track through rooms inspired by real clubs and tap on real kicks and hi-hats. Portrait, two thumbs, made for headphones.

Live at `https://moose1979.github.io/drop-sync-test/vN/`. **v17 is the latest version, so the next is v18.**

## Workflow

```
python build.py 18                          # src/ + data/ -> v18/index.html
python test/bot.py 18 control --at 21 --secs 31   # a bot plays it; screenshots in test/shots/
git add -A && git commit && git push        # GitHub Pages serves the main branch
```

- Edit `src/` and `data/`, never `vN/index.html`. Published versions stay as they are so they can be compared on the phone. Use a new number for each release.
- `python build.py --check` confirms src/ still rebuilds v15 exactly. It is expected to fail once src/ changes.
- If a new page gives a 404 for more than a few minutes, push an empty commit to restart the Pages build.
- To look at it by hand: `python -m http.server`, then open `/v18/`. Options: `?s=control`, `&d=chill|club|peak`, `&set=1`, `&shuf=1`.

## Files

`src/*.js` are joined in name order into **one module with one shared scope**. They do not import each other.

| File | What it holds |
|---|---|
| `src/head.html` | Page, HUD, styles, panels |
| `01_setup.js` | three.js imports |
| `02_songs_and_picker.js` | Song list (`__SONGS__` is filled in by build.py), difficulty table `DF`, picker, shuffle |
| `03_track_and_notes.js` | `loadSong()`: sections, turns, forks, events and every note |
| `04_clock.js` | SoundCloud player, clock sync, set mode (`nextSong`) |
| `05_scoring_and_input.js` | Timing windows, score, touch input, auto-sync, results |
| `06_scene.js` | Renderer, track, notes, crowd, palettes `PALS` |
| `07_club_worlds.js` | Club rooms: Hi, DC10, Stereo, Pacha |
| `08_frame_loop.js` | `frame()`: everything that happens each frame, plus drops and cues |
| `data/songs.json`, `data/waves/` | Tempo, bar line, sections, starting world; 1800-point waveforms |
| `sandbox/worlds.html` | Still mock-ups of rooms, including the parked Space Miami one. Run `npm install`, serve the repo, open `/sandbox/worlds.html?w=space` |
| `tools/` | Add a song: follow the steps at the top of `tools/add_song.py` |

## How it works

- **Time:** `gt()` is song time after the latency offsets (`lat` for the phone, `off` per song). Always use it for gameplay. The player's position is polled and smoothed; errors above 0.25 s snap.
- **Auto-sync:** the median of every 12 hits moves `off` if the player is consistently early or late.
- **Distance:** `D(t)` turns song time into distance along the track and `F(s)` gives the position and axes there. A note sits at `D(n.t)+HITZ`.
- **Sections** (`secs`): `a` = quiet part starts, `drop` = it ends. `break` = real breakdown, `lift` = shallower dip, `intro` = opening.
- **Notes:** `kick`, `hat`, `slide`, `charge`, `drop`, `turn`, `fork`. `lane` 0 = left, 1 = right, 2 = both thumbs.
- **Phrases** are 8 bars: bars 1-4 set a thumb pattern, 5-7 repeat it, 8 is a fill.
- **Breakdowns:** slow half-time taps, then hold for the last 8 bars and release on the drop. Time held gives the drop a x1 to x3 charge.
- **Worlds** change on each drop: 0 UNVRS hall, 1 Hi, 2 DC10, 3 Stereo, 4 Pacha. Club rooms are "treadmills" that travel with the player while a repeating part scrolls.
- `06` and `08` still hold unused code from earlier versions (plane, orbs, chrome tunnel, sea, skyline). It is switched off and safe to remove, carefully.

## Design decisions: keep these

- Notes land only on real kicks (on the beat) or open hi-hats (off the beat). Taps that don't match the music feel wrong.
- A real challenge, but not faster and faster. An early version got too fast and hard.
- The whole room should thump with the kick. First person, no avatar.
- Atmospheric and visual, with a finish closer to Thumper than to a simulation.
- Worlds are reminders of real clubs, without logos, club names or copied artwork in the scene.
- Hi: ceiling of outline-only square frames, nested, moving up and down. DC10: warehouse mixed with red and orange haze and neon doodles, no ring. Stereo: dark room, the mirror ball is the main feature.

## Tried and rejected: don't bring back

- Added tap sounds.
- Plane or any craft, steering and collecting orbs in breakdowns.
- Kick on the left thumb and hi-hat on the right.
- One tap position only (repetitive for one thumb).
- Holding through a whole long breakdown (over 2 minutes on The Rapture), so the hold is capped at 8 bars.
- Side view, city driving, vinyl or dancer avatars, puzzle concepts, chrome tunnel and sea worlds, festival main stage.

## Open items

- **Does not work offline.** SoundCloud streams, so it needs a connection. Playing on a plane needs a native app that plays local music files; that would also allow haptics, which iPhone browsers don't support.
- Check on a real iPhone: frame rate in the club rooms, and whether the next song starts by itself in set mode (a "Drop it" button appears if it doesn't).
- The Rapture's sync is the least certain.
- Club rooms are straight while the track curves.
- Ideas not started: stars per song, best-score ghost, daily set, Space Miami room (on hold; it needs a visible ceiling, not sky).
