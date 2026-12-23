# Hit the Beat

A falling-block game for the phone, synced to house and tech house tracks streamed from SoundCloud, played inside rooms inspired by real clubs. Portrait, made for headphones.

**Since v21 the main game is falling blocks** (`lab/blocks.js` + `lab/shared.js` on top of `src/`). Up to v20 it was a first-person tapping game (`src/` alone); that game is parked, but its rooms, clock and renderer are the engine of the new one.

Live at `https://moose1979.github.io/drop-sync-test/vN/`. **v28 is the latest version, so the next is v29** (v23 was never published). The root `index.html` forwards to the latest version and keeps the rest of the link; `build_lab.py N` rewrites it.

## Workflow

```
python build_lab.py 29                      # src/ + lab/ + data/ -> v29/index.html (also rebuilds lab/)
python build.py N                           # the old tapping game, only if it is ever revived
git add -A && git commit && git push        # GitHub Pages serves the main branch
```

- Edit `src/` and `data/`, never `vN/index.html`. Published versions stay as they are so they can be compared on the phone. Use a new number for each release.
- `python build.py --check` confirms src/ still rebuilds v15 exactly. It is expected to fail once src/ changes.
- If a new page gives a 404 for more than a few minutes, push an empty commit to restart the Pages build.
- To look at it by hand: `python -m http.server`, then open `/v28/`. Options: `?s=control`, `&set=1` (one track into the next), `&shuf=1`, `&learn=1` (the lesson), `&beat=900` (a friend's score).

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
| `05b_metal_track.js` | Track and floor surface: reflections of the room's lights, worked out per pixel. Also where the track runs in room space (`uBend`) |
| `05c_surfaces.js` | Glowing finishes: light tubes, beams, note cores, tap rings, mirror ball. `FX` = shared light levels |
| `05d_pipeline.js` | Render pipeline: HDR scene, ambient occlusion, haze, temporal anti-aliasing, bloom, motion blur, filmic tone curve |
| `05e_pbr.js` | `pbr(kind,…)`: physically based steel, concrete, ribbed metal, cloth. The dancing crowd |
| `06_scene.js` | Renderer, automatic quality steps, track, notes, crowd, palettes `PALS` |
| `06b_effects.js` | Shaders for the rooms: windows, sun shafts, molten ceiling, ceiling rings, smoke, mirror-ball beams, bulbs, wave wall, confetti |
| `07_club_worlds.js` | Rooms: the hall, Hi, DC10, Stereo, Pacha |
| `08_frame_loop.js` | `frame()`: everything that happens each frame, plus drops and cues |
| `data/songs.json`, `data/waves/` | Tempo, bar line, sections, starting world; 1800-point waveforms |
| `sandbox/worlds.html` | Still mock-ups of rooms, including the parked Space Miami one. Run `npm install`, serve the repo, open `/sandbox/worlds.html?w=space` |
| `lab/`, `build_lab.py` | Prototypes of other ways to play (falling blocks, light puzzle, play the room), built from `src/` with the notes removed. See `lab/README.md` |
| `tools/` | Add a song: follow the steps at the top of `tools/add_song.py` |

## Falling blocks: how it works

- The sweep crosses 8 columns in 8 beats and clears single-colour squares. In a breakdown it stops and the stack is stored for the drop.
- **Breakdown rounds** (`planRounds()`): 8 bars each, about four squares every five bars (`NEED`). Each round made adds ×0.25 to the drop, up to ×2, and brings up phone lights and the light on stage (`growG`). Missing one costs nothing.
- **You set off the drop** (`fuse`): for the last two bars a glowing block waits under a plain SWIPE DOWN (`#swipe`). Swiped at any time it lands, says LOADED, and the whole board goes on the drop (×1.25; ×1.5 within 0.11 s of it). Not swiped, only the squares go. Up to v27 early swipes were ignored without a word, and the player thought it did nothing. Then two big bars (`blastT`): cubes fly into the room and the glass clears.
- **Mini drops** (`planMinis()`, `miniDrop()`): in long stretches without a breakdown, the same waiting block comes back at random distances (12 to 28 bars after a drop, then 16 to 40), always on a 4-bar line, never during a twist, a build-up or the last 8 bars. It clears your finished squares and the bottom row (two if perfect). Missing it costs nothing.
- **Song timing** (`learn()`): only the swipes that set off a drop are measured. If at least four of the last five are clearly early, or late, that song's `off` moves by 60% of the difference, 150 ms at most. Mixed timing changes nothing. Ordinary moves are never judged against the beat.
- **The party grows** (`PARTY`, `party()`): a streak of 0, 3, 7 or 12 good sweeps is Warm-up, Groove, Peak or Hands Up. Each level fills the dance floor and adds lights (`partyK`, 0 to 3); a full board drops one level. The first level must look good, and the top one must draw no more than v24 did. The multiplier still peaks at ×4 with a streak of 5, so scores compare with v24.
- **ON BEAT** (`onBeat()`): a block flicked down within 0.075 s of the kick pays 10, rising to 35 with a chain.
- **Twists** (`planTwists()`): slots of up to 16 bars, from 4 bars after a drop and then every 24 bars, never in a quiet part or the last 8 bars of a song. Never tied to one song: a weighted draw, where the music sets the weights and chance does the rest. A song never opens with the same twist twice in a row, and no kind returns within two slots.
  - `double`: the light crosses in 4 beats for 8 bars and squares pay double; likelier in loud slots. `sweepAt()` holds where the light is.
  - `defuse`: a bomb counts down 24 beats; clear it any way for 100 × the multiplier. If it goes off it mixes the blocks around it and costs 3 of the streak.
  - `shift`: every 4 bars room and blocks turn to new colours (`comp.hue`, last step of the picture); likelier after a long breakdown. Never a red and green pair, never red in the blue room.
  - `spot` (×3) and `third` (a third colour): likelier in quieter slots.
  - **Blackout** (`darks`): the room goes dark for up to 7 bars before one or two drops.
- **Stars:** points per second of song (`STARS`), so song length doesn't matter. The thresholds were set from bot scores, not from people.
- **Race your best:** the score is stored every 2 seconds of the best run (`htb-line2-<song>`) and compared live. Scores before v24 used other rules and are kept apart (`htb-best2-<song>`).
- **Calm lights** (`CALM`): same show without flashing. Any new flashing effect must respect it.
- **Readable first:** the glass behind the blocks is darker in busy rooms (`BACK`), and takes the room's colour in breakdowns so bright things don't turn grey. In the red room the blocks are red and ice blue (never red and green) while the room stays red and amber (`rcols`). Messages (`show()`) are drawn behind the blocks and never cover the top line.
- **Smoothness:** v22 stuttered on a real iPhone. Everything is drawn once, unseen, at the end of `blocks.js`, because a phone stops to prepare an effect the first time it meets it. Add new effects before that point, or they will freeze the game mid-song. The falling-block build has no multisampling or motion blur, and its own detail steps (`LIGHTER` in `build_lab.py`), kept for three days on the phone. The settings panel shows the speed, hiccups and detail level.
- **Songs run on:** the stack carries over; streak, score, stars and twists start again, so every song's best is earned the same way.
- **One plain list:** all songs together, no set names or headings (the user's choice). ⏭ skips a song. "Don't play this song again" (settings panel) keeps the id in `htb-hidden`; the list can bring it back.
- **The lesson** (`coach`): a new player learns in the first song (slide, tap, flick, make a square, the light clears it). The block waits until each move is made. Shown once (`htb-learned`), never to someone with scores; "How to play" brings it back.
- **Nothing opens by itself:** settings and sharing only on request (the user's choice). "Wireless headphones?" on the start card opens the delay setting.
- **Sharing** (`share()`): the end card and the settings panel share a link with `&beat=`: the friend gets the same song and a score to beat (`RIVAL`). `SHARE` in `build_lab.py` holds the link preview (`share.jpg`) and home screen icon.
- **Touch:** each finger is followed on its own (`fingers`). Never let one finger's state block another: phones sometimes don't report a lift, and that once left players only able to rotate.

## The engine: how it works

- **Time:** `gt()` is song time after the latency offsets (`lat` for the phone, `off` per song). Always use it for gameplay. The player's position is polled and smoothed; errors above 0.25 s snap. The clock waits (`stalled`) until the reported position really advances, because the player can say it is playing with no sound, mostly when the next song loads on an iPhone.
- **Auto-sync:** the median of every 12 hits moves `off` if the player is consistently early or late.
- **Distance:** `D(t)` turns song time into distance along the track and `F(s)` gives the position and axes there. A note sits at `D(n.t)+HITZ`.
- **Sections** (`secs`): `a` = quiet part starts, `drop` = it ends. `break` = real breakdown, `lift` = shallower dip, `intro` = opening.
- **Notes:** `kick`, `hat`, `slide`, `charge`, `drop`, `turn`, `fork`. `lane` 0 = left, 1 = right, 2 = both thumbs.
- **Phrases** are 8 bars: bars 1-4 set a thumb pattern, 5-7 repeat it, 8 is a fill.
- **Breakdowns:** slow half-time taps, then hold for the last 8 bars and release on the drop. Time held gives the drop a x1 to x3 charge.
- **Worlds** change on each drop: 0 UNVRS hall, 1 Hi, 2 DC10, 3 Stereo, 4 Pacha. Club rooms are "treadmills" that travel with the player while a repeating part scrolls.
- **Light:** each room is captured once at load as an HDR probe (`PROBES`, end of `08`). It lights every `pbr()` surface and pulses with the kick. If you move a room's lights, also move them in `05b_metal_track.js`, which describes them again for the reflections.
- **Room moods:** `RM` (declared in `05b`, set each frame in `08`) holds slow values that rise through a breakdown and vanish on the drop: `uSun` (hall), `uGold` (Stereo), `uFire` (8 bars after a drop), `uCharge` (hold). The hall and Stereo also have a second light probe for breakdowns (`PROBESB`).
- **Quality steps:** if frames average over 21 ms, `lowerQuality()` drops resolution, then multisampling, then occlusion and motion blur, then resolution again.
- **Crowd:** dances in the vertex shader. `aside()` keeps people off the track at bends, beyond walls and where a fork opens. Keep it that way: a crowd that ignores the curve hides notes.
- `06` and `08` still hold unused code from earlier versions (plane, orbs, chrome tunnel, sea, skyline). It is switched off and safe to remove, carefully.

## Design decisions: keep these

- Notes land only on real kicks (on the beat) or open hi-hats (off the beat). Taps that don't match the music feel wrong.
- A real challenge, but not faster and faster. An early version got too fast and hard.
- The whole room should thump with the kick. First person, no avatar.
- Atmospheric and visual, with a finish closer to Thumper than to a simulation.
- Worlds are reminders of real clubs, without logos, club names or copied artwork in the scene.
- Rooms are inspired by the clubs and can be abstract. Beautiful and visually engaging matters more than accurate.
- Hall: pale disc over the stage with rings of light crossing the ceiling, tall windows; gold sun in breakdowns, molten ceiling on drops. Pacha: blue and violet, never red.
- Hi: ceiling of outline-only square frames, nested, moving up and down. DC10: warehouse mixed with red and orange haze and neon doodles, no ring. Stereo: dark room, the mirror ball is the main feature.

## Tried and rejected: don't bring back

- Added tap sounds.
- Plane or any craft, steering and collecting orbs in breakdowns.
- Kick on the left thumb and hi-hat on the right.
- One tap position only (repetitive for one thumb).
- Holding through a whole long breakdown (over 2 minutes on The Rapture), so the hold is capped at 8 bars.
- Side view, city driving, vinyl or dancer avatars, puzzle concepts, chrome tunnel and sea worlds, festival main stage.
- Play the room (lab): boring, nothing to aim for. A DJ or mixing game. Sudoku or anything as slow: too little to do in a 3 to 8 minute song.

## Open items

- **Does not work offline.** SoundCloud streams, so it needs a connection. Playing on a plane needs a native app that plays local music files; that would also allow haptics, which iPhone browsers don't support.
- Check on a real iPhone: frame rate in the club rooms, and whether the next song starts by itself in set mode (a "Drop it" button appears if it doesn't).
- The Rapture's sync is the least certain. The 20 songs from House Non Stop to Missing were mapped from SoundCloud waveforms (tempo, first bar line, sections placed on bar lines by eye) and have not been checked by ear. Ritmo has the faintest beat; El Internet (136 BPM) is at the limit of what an 1800-point waveform shows.
- "Bullseye (PAX 'Vaults' Remix)" was not found on SoundCloud.
- Club rooms are straight while the track curves.
- Not wanted now: song filters in the list, short challenges every 8 bars (too much to read).
- Ideas not started: daily set, Space Miami room (on hold; it needs a visible ceiling, not sky).
