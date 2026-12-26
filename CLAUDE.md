# Block Party

(Called Hit the Beat up to v34. Stored scores, `htb-…`, and the address keep the old name on purpose.)

A falling-block game for the phone, synced to house and tech house tracks streamed from SoundCloud, played inside rooms inspired by real clubs. Portrait, made for headphones.

**Since v21 the main game is falling blocks** (`lab/blocks.js` + `lab/shared.js` on top of `src/`). Up to v20 it was a first-person tapping game (`src/` alone); that game is parked, but its rooms, clock and renderer are the engine of the new one.

Live at `https://moose1979.github.io/drop-sync-test/vN/`. **v43 is the latest version, so the next is v44** (v23 was never published; v36 is only the step before v37). The root `index.html` forwards to the latest version and keeps the rest of the link; `build_lab.py N` rewrites it.

## Workflow

```
python build_lab.py 44                      # src/ + lab/ + data/ -> v44/index.html (also rebuilds lab/)
python build.py N                           # the old tapping game, only if it is ever revived
git add -A && git commit && git push        # GitHub Pages serves the main branch
```

- Edit `src/` and `data/`, never `vN/index.html`. Published versions stay as they are so they can be compared on the phone. Use a new number for each release.
- `python build.py --check` confirms src/ still rebuilds v15 exactly. It is expected to fail once src/ changes.
- If a new page gives a 404 for more than a few minutes, push an empty commit to restart the Pages build.
- To look at it by hand: `python -m http.server`, then open `/v43/`. Options: `?s=control`, `&set=1` (one track into the next), `&shuf=1`, `&learn=1` (the lesson), `&beat=900` (a friend's score).

## Files

`src/*.js` are joined in name order into **one module with one shared scope**. They do not import each other.

| File | What it holds |
|---|---|
| `src/head.html` | Page, HUD, styles, panels |
| `01_setup.js` | three.js imports |
| `02_songs_and_picker.js` | Song list (`__SONGS__` is filled in by build.py), difficulty table `DF`, picker, shuffle |
| `03_track_and_notes.js` | `loadSong()`: sections, turns, forks, events and every note |
| `04_clock.js` | SoundCloud players, clock sync, one song into the next (`goNext`, `takeOver`) |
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
| `lab/boot.js`, `lab/intro.js` | The loading page and the opening (see below) |
| `lab/`, `build_lab.py` | Prototypes of other ways to play (falling blocks, light puzzle, play the room), built from `src/` with the notes removed. See `lab/README.md` |
| `check/index.html` | Song check: the user listens to a few seconds of each song and says if the beat and the drops are early, late or spot on. Reads `data/` directly, stands apart from the game. The user pastes the answers in the chat: `beat@450.8 +50ms` = the beat should come 50 ms later at that point in the song (two beat answers, late and early in the song, tell a wrong `T0` from a wrong `bpm`); `drop1@320.8 -1bar` = that drop is one bar earlier. The headphone delay is taken off already |
| `add/index.html`, `add/analyse.js` | Add a song from the phone (see below). `analyse.js` is `tools/add_song.py` for the browser, with a better bar line and drops on whole bars |
| `tools/` | Add a song: follow the steps at the top of `tools/add_song.py` |

## Falling blocks: how it works

- **Loading page and opening** (`lab/boot.js`, `lab/intro.js`): the name is built from falling blocks while the game loads, then the lights come up on the same blocks standing in a real room; PLAY makes the name burst and the board fades in.
  - `boot.js` runs before everything else and is plain page elements with CSS animations: those keep moving on a phone while the game is busy starting. It also picks the room (the next one each time, `htb-room`) and a song that starts there, or takes the song from the link. The game waits for `INTRO.shown`, its first picture.
  - `intro.js` draws the same list of blocks (`INTRO.B`) with the same camera, so the change-over can't be seen. Change positions or the camera only in `boot.js`. The picture is laid out 390 wide and held to the bottom of the screen.
  - **The first screen** (v41, `gate` in `boot.js`, `letIn()` in `intro.js`): one speaker block and TAP TO START, because a phone allows no sound before a touch. The tap starts the song (`PRE`), with the name falling and the room moving on its beat, and PLAY leaves the music alone: the board joins the song where it is. Never skip inside the song here, and ask the player to start only once: v41 jumped to the first drop and back to the start on PLAY, SoundCloud answered with up to 4.5 s of silence, and on the user's iPhone the first tap gave no sound and the music then jumped. The settings panel tells how the opening went (`opLog`). Since v44 the song is fetched before the tap (`prime()` in `04_clock.js`: play and pause in one breath, no sound): a phone allows sound only within a second of a touch, and SoundCloud needs 0.7 s or more to fetch a song, so v41 to v43 stayed silent on the user's iPhone. Each block of the name lands with a thump (`thumps()`, asked for by the user, only here). A song picked from the list skips this screen (`SKIP()`).
  - `OPEN` is the room's own clock while no music plays: `inBreak()`, `eAt()`, `worldAt()` and the like answer "steady groove" while it is set. It ends when the sound really moves, not on the tap. Nothing that scores runs before that.
  - **Every room shows its own look here, exactly as in the game** (the user's rule): no extra shapes made up for the opening, and the mirror ball only in Stereo. The ball is always silver, also in play; the lights around it take the room's colours.
- **The laser** (v37, redrawn in v40; a plain line before): a half lamp set into the board's frame, in the look of the lamp blocks, sends a beam that swings across, burns where it meets the stack (`laserY`) and cuts straight down from there. For 8 bars after a drop two lamps cross (`twoK`, `afterDrop()`). Drawn by its own small shader on the blocks' canvas (`lz()`, `drawLaser()`): the beam goes behind the blocks, the cut and the sparks in front. Smoke comes from a small texture. Never one straight line from top to bottom: the look must stay clear of Lumines. Turned down: a drawn machine as the lamp (clashes with the glowing glass), a sheet of light beside the beam (three times the cost), the spotlight, a back-and-forth light (uneven waits, mixes with the chain glow), clearing groups of five.
- **What drawing costs:** the user feels it when the board gets heavier (v37 did). Measure the board and blocks before and after a change. In v40 the glow pass of the block shader stops early, which took off over a third.
- **Speakers and lamps:** solid blocks are speakers whose cone is pushed by the kick, ring blocks are round lamps; the same in the opening (`boot.js`), on the flying cubes (`cubeT`) and in the icon.
- The sweep crosses 8 columns in 8 beats and clears single-colour squares. In a breakdown it stops and the stack is stored for the drop.
- **Speed goes with the music** (`rate()`, since v40): .62 in a groove, .8 for 8 bars after a drop (when the pieces are mostly one colour), .25 in quiet parts. It never creeps up through a song: up to v29 it did, by 70%, and relaxed players sank late. v30 to v39 were .5 throughout, which felt sluggish to the user. With a slow bot the board overflowed as rarely as at .5; at a flat .65 nine times as often.
- **Tension and release** (`tense()`, `easy()`, `free()`): from 8 bars before a quiet part until its drop the pieces are mixed; for 8 bars after a drop or a new room they are mostly one colour, so big clears come easily while the music is at its fullest. The pieces waiting in line change on the drop itself. Never announced. This is how pacing changes here: by what you are dealt, not by speed.
- **Breakdown rounds** (`planRounds()`): 8 bars each, one of four jobs drawn per song: `patch` (one big patch), `twin` (two), `bridge` (one colour from wall to wall), `named` (a named shape, `SHAPES`). Three sizes each; what is made flies up and circles the stage (`lifts`). Each level adds to the drop (`power()`, up to ×2) and brings up phone lights and the light on stage (`growG`). Missing one costs nothing. A patch that flies up pays half at once and half on the drop, and never more than 24 squares wait (`liftPatch()`): in The Rapture one drop used to make up to 65% of the score.
- **You set off the drop** (`fuse`): for the last two bars a glowing block waits under a plain SWIPE DOWN (`#swipe`). Swiped at any time it lands, says LOADED, and the whole board goes on the drop (×1.25; ×1.5 within 0.11 s of it). Not swiped, only the squares go. Up to v27 early swipes were ignored without a word, and the player thought it did nothing. Then two big bars (`blastT`): cubes fly into the room and the glass clears.
- **The climb** (`climb`, `rung()`, `mult()`): the multiplier goes ×1 to ×4 with the streak, then ×5 to ×8 with big passes. What a step asks for follows the player's own pace (`myPace`, blocks landed between two passes): about 1.1, 1.5, 2 and 2.6 squares per block, never under 2, never over 5, 7, 9 and 12. **Every drop cashes it in**: it pays at the full multiplier, then the climb starts again from ×4 and Hands Up has to be earned again, so each part of a song has its own rise. A room change without a drop does the same (150 a step). Before v29 the climb was over in the first minute of an 8-minute song. An empty pass counts only after two blocks have landed. `ease()` makes a clear worth a little more at a relaxed pace. Keep it this way: before, twice the speed earned three times the stars. Check with bots at 20, 30 and 50 blocks a minute; points per block should stay about level.
- **Chain reactions** (`fallMark()`, `glowStep()`, `CHAIN`): blocks that fall into *new* squares after a clear are marked with their pass. At the end of the pass a gold glow runs back and clears just those for ×3, then ×4, then ×5. The first of a pass is a step up the climb, and all of them fill the hold line. Planning chains should beat plain play by about a quarter (`PLAN=1` bot); at ×3, ×5, ×8 it was 62%. `lookAhead()` outlines, before it happens, the blocks that will fall into a new square. Nothing to time; it rewards planning. The next pass leaves marked squares alone while the glow runs.
- **Few big messages** (`show()`): about five a minute. Big words are for drops, twists, Hands Up, ×8, stars, holds and 12 squares or more. Everything else swells in the corner (`multPop`) or goes in the line under the board.
- **HOLD, then LET GO** (`holdLight()`, `letGo()`, `PAY`): good play fills the line under the board (`HOLD`). A full line lets the player stop the light and build for up to 32 beats; pressing again sends it off at its next normal start. The more it then clears, the more it pays (up to ×2 at 30 squares; one patch stops growing in value at 12 squares, or a single hold decides the song). Filling the board while holding loses it (once let go, it is always paid); a dashed line at 8 rows warms up and turns red, with the button, when it is time to let go. No button in the last 5 bars before a quiet part; a hold cut short at once gives the meter back.
- **The party grows** (`PARTY`, `party()`): a streak of 0, 3, 7 is Warm-up, Groove, Peak. Each level fills the dance floor and adds lights (`partyK`, 0 to 3). Hands Up has to be earned: it opens at ×7 (`topOpen`) and closes after four sweeps under ×6. After 8 good sweeps there, one feature of the room takes the centre for 8 bars (`csK`), then it settles at Peak. Hands Up must look the brightest of all: the glass gets clearer there. The first level must look good, and the top one must draw no more than v24 did.
- **Every room pays for something of its own** (`rule()`): big patches, outer columns, bombs, more stars, both colours in one pass. Never announced (the user found rules per part of a song too much to remember); it rests during twists and quiet parts. Songs without a drop for a long time change room after 64 bars (`roomTurns()` in `06_scene.js`).
- **Encore** (`encore()`): what is cleared in the last 8 bars gathers over the stage and pays once more as the song ends.
- **Goals** (`GOAL`, `goalsOf()`): three per song in three tiers, nine a song (288 with 32 songs) (`htb-goals2-<song>`). They unlock looks for the blocks (`STYLE`, `uLook` in the block shader); solids stay solid and rings stay rings.
- **Small pieces** (`newBlock()`, `noSmall`): about one piece in five (the user's choice; one in six up to v36) is two blocks or a corner of three, and once or twice a song a single star. Never two running, at most nine normal ones between them, none among the first eight or in the lesson, and the same in every room (tying shapes to rooms is one more thing to remember). An empty cell of `b.k` is `null`; use `cellsOf()`. A piece counts for its size in `landed`; counted whole, small pieces cost a relaxed player twice what they cost a fast one. A small piece keeps to the bottom left of its 2×2 when it turns, and steps aside at a wall. Not wanted: a plain single block, long bars, anything over four blocks. Not tied to breakdowns either: friends would get different pieces.
- **Same blocks for a friend** (`deal()`, `dice()`): each run has a seed; a shared link carries it, so both get the same blocks and rounds. Use `rb`, `rp` or `rm`, never `Math.random()`, for anything that affects the score.
- **A clear answers like a DJ** (`djGo()`, `djShow()`): the lights flick once (under 4 squares), the room goes black for two beats and a fan of lasers in the colour you cleared opens from the stage, a step every half beat, then the lights slam back on (4 or more, every 16 beats at most; `djFan()`, v43, picked by the user from three mocks. The beams have their own cheap drawing, type 5 in the laser shader: with the smoke they cost twice as much. Turned down: the cleared blocks flying up to the stage, a spotlight on the board, and the colour drain before that) or the lights chop for four beats and the room slams back on (8 or more, every 32 beats at most). The blocks stay lit, and the wave of blocks across the empty cells (`wave`) is for drops and the end of a song only: in v33 it also ran after big clears and hid the stack for half a second. Keep the long ones rare, or a good player sits in a dark room. Never more than three flashes a second (`dj.js look` checks it), and no chops with Calm lights. Not near a drop, a quiet part or a room change.
- **Sounds** (`sweep()`, `FXM`): a sweep of filtered noise rises through the two longer ones and lands on the beat. "Sounds" in the settings panel: on or off. No tones, nothing low. If starting them pauses music that was really sounding, they switch themselves off until the next visit (up to v43 a refused start counted too and turned them off for good, so the user heard none; hence the new key `htb-fx2`). Made louder in v44. The end of the same sweep answers the tap on PLAY (`playSnd()`): a phone allows no sound before a touch, so it also sounds on TAP TO START. Of all the sounds sent as mocks the user accepted only the sweep (after playing v32: "seems to work"); shaker, percussion, air, scratch, dub echo and any sound for landing were turned down, and so were clicks for moves, after trying them in v32. Don't bring those back.
- **Twists** (`planTwists()`): slots of up to 16 bars, from 4 bars after a drop and then every 24 bars, never in a quiet part or the last 8 bars of a song. Never tied to one song: a weighted draw, where the music sets the weights and chance does the rest. A song never opens with the same twist twice in a row, and no kind returns within two slots.
  - `double`: the light crosses in 4 beats for 8 bars and squares pay double; likelier in loud slots. `sweepAt()` holds where the light is.
  - `defuse`: a bomb counts down 24 beats; clear it any way for 100 × the multiplier. If it goes off it mixes the blocks around it and costs 3 of the streak.
  - `shift`: every 4 bars room and blocks turn to new colours (`comp.hue`, last step of the picture); likelier after a long breakdown. Never a red and green pair, never red in the blue room.
  - `spot` (×3) and `third` (a third colour): likelier in quieter slots.
  - **Blackout** (`darks`): the room goes dark for up to 7 bars before one or two drops.
- **Stars:** points per second of song against that song's own target (`par` in `data/songs.json`, `starAt()`), set from bot runs of every song, not from people. If a rule changes scores, run them again.
- **Race your best:** the score is stored every 2 seconds of the best run (`htb-line3-<song>`) and compared live. Scores before v29 used other rules and are kept apart (`htb-best2-`, `htb-best-`).
- **Calm lights** (`CALM`): same show without flashing. Any new flashing effect must respect it.
- **Readable first:** the glass behind the blocks is darker in busy rooms (`BACK`), and takes the room's colour in breakdowns so bright things don't turn grey. In the red room the blocks are red and ice blue (never red and green) while the room stays red and amber (`rcols`). Messages (`show()`) are drawn behind the blocks, keep clear of the falling one, and never cover the top line.
- **Smoothness:** v22 stuttered on a real iPhone. Everything is drawn once, unseen, at the end of `blocks.js`, because a phone stops to prepare an effect the first time it meets it. Add new effects before that point, or they will freeze the game mid-song. The falling-block build has no multisampling or motion blur, and its own detail steps (`LIGHTER` in `build_lab.py`), kept for three days on the phone. The settings panel shows the speed, hiccups and detail level.
- **Songs run on, without a stop** (the user's rule: never pause between songs, never a card to tap away). The stack carries over; streak, score, stars and twists start again, so every song's best is earned the same way. The list goes round for ever (`upNext()`), also from a shared link; only `&set=0` still ends on a card, for tests.
  - **Two players** (`deck`, `spare` in `04_clock.js`): 30 s before the end the next song loads on the other one (`prep()`). At `END`, where the music really ends in the waveform, `goNext()` starts it. The old song's clock, and with it the blocks, runs on until the new sound moves (`takeOver()`). `single_active=false` matters: without it SoundCloud pauses the old song half a second too soon. Tried with the real players: no silence, natural end and skip. About half the songs, Control Yourself among them, refuse to play in the build container, so test with ones that do (`baiao`, `rivers`, `pap`, `know`). On the user's iPhone v30 still stopped: a phone only lets sound start from a touch, and a refused start is reported as PLAY, then PAUSE about 0.6 s later. So since v31 every touch asks again (`nudge()`), the song is also loaded on the first player (`ownDeck()`) and whichever sounds first is taken. A phone that stops the new song by itself does not stop the game either (`limp`). A button appears only when no sound comes for 10 s and nobody touches the screen. The settings panel tells how the last change went (`chLog`): ask the user to read it out if it goes wrong. The user confirmed on their iPhone (v32) that songs now run on. Test it with `window.__phone` in the harness (sound only within a second of a touch).
  - **The result** is a card on the glass behind the blocks for 4.5 s (9 s up to v43, too long for the user) while the next song plays (`drawCard()`). Everything played so far is listed in the settings panel (`#played`).
- **Songs the player adds** (`add/`, linked from the song list): paste a SoundCloud link (short links from the app work), the page finds tempo and drops, the player corrects them by ear, and the song is kept on the phone (`htb-mine`, waveform as one letter per value). `02_songs_and_picker.js` puts these songs first in `SONGS` with `mine:true` and ids `u<track number>`; `boot.js` adds them to the rooms. Everything in there is checked on the way in, because a title is written by strangers and a link by anyone.
  - No server: SoundCloud's oEmbed, its player and its waveform files all answer a plain web page. Previews of 30 seconds and blocked songs are refused with a reason.
  - A shared song travels in the link (`songQ()`): track number, tempo, bar line, drops, star target, room. The friend's phone fetches the rest.
  - Against the 32 hand-made songs the analysis gets 29 tempos, 24 bar lines and 33 of 58 drops exactly right, so checking by ear matters. A first drop that is a beat out moves the whole bar line; two beat answers fix start and tempo; "Way off? Tap it" looks again near the tapped tempo.
  - `ANALYSE.par()` guesses the star target from tempo, length and drops (off by about 7 in 90 on average); bots have not played these songs.
  - The page is not versioned: it serves every version, so keep `htb-mine` readable by old ones.
- **One plain list:** all songs together, no set names or headings (the user's choice). ⏭ skips a song. "Don't play this song again" (settings panel) keeps the id in `htb-hidden`; the list can bring it back.
- **The lesson** (`coach`): a new player learns in the first song (slide, tap, flick, make a square, the light clears it). The block waits until each move is made. Shown once (`htb-learned`), never to someone with scores; "How to play" brings it back.
- **Nothing opens by itself:** settings and sharing only on request (the user's choice). "Wireless headphones?" on the start card opens the delay setting.
- **Sharing** (`share()`): the end card and the settings panel share a link with `&beat=`: the friend gets the same song and a score to beat (`RIVAL`). `SHARE` in `build_lab.py` holds the link preview (`share.jpg`) and home screen icon.
- **The strip at the bottom** (v43): while the music plays only Pause and Next are there; restart, songs and settings come with Pause (`#bar.through`), because the user kept hitting settings by mistake, next to HOLD. SoundCloud's player works out of sight. Its terms ask for `#credit` instead: the uploader's name (`getCurrentSound()`), their own logo (`lab/soundcloud.png`, don't alter it) and a link to the song, which works while paused. Don't remove it.
- **Touch:** each finger is followed on its own (`fingers`). Since v39 the first step of a slide comes at half a column (then 0.72 each), and anything short of that is a tap, up to half a second long: before, a touch that moved 14 to 31 pixels did nothing at all. The picture follows a slide in about 30 ms and a turn in about 130. Since v41 the strip with the buttons counts as well (a slide may begin on a button, which is then not pressed): up to v40 a slide begun there, where a thumb rests, did nothing. A quick swipe counts every column it crosses, also the bit that comes only with the lift; before, one picture moved one column at most. A block that can't go there leans (`lean()`), so no slide goes unanswered. Never let one finger's state block another: phones sometimes don't report a lift, and that once left players only able to rotate.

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

- Tap sounds that sit on top of the music (loud, tonal or off the beat). See Sounds.
- Plane or any craft, steering and collecting orbs in breakdowns.
- Kick on the left thumb and hi-hat on the right.
- One tap position only (repetitive for one thumb).
- Holding through a whole long breakdown (over 2 minutes on The Rapture), so the hold is capped at 8 bars.
- Side view, city driving, vinyl or dancer avatars, puzzle concepts, chrome tunnel and sea worlds, festival main stage.
- Mini drops (v25 to v27): a drop to set off at random points in a steady groove. Nothing in the music to time it with. With them went ON BEAT (points for a flick on the kick) and the song timing that learned from swipes: a drop can now be swiped at any time, so swipes say nothing about the beat.
- Clears as DJ effects on the track (EQ filter, fader chop, beat roll): the user liked the idea, but it can't be done with SoundCloud. Its player gives no access to the sound, iPhones ignore volume set by a page, and the developer terms forbid changing tracks or using them in a game without licences. Playing the user's own files would allow it; the user chose to **stay with SoundCloud**. A clear may look like a DJ move, but the music is not touched.
- Play the room (lab): boring, nothing to aim for. A DJ or mixing game. Sudoku or anything as slow: too little to do in a 3 to 8 minute song.

## Open items

- **Does not work offline.** SoundCloud streams, so it needs a connection. Playing on a plane needs a native app that plays local music files; that would also allow haptics, which iPhone browsers don't support.
- Check on a real iPhone: whether loading the next song 30 s before the end causes a hiccup.
- The Rapture's sync is the least certain. The songs from House Non Stop on were mapped from SoundCloud waveforms (tempo, first bar line, sections placed on bar lines by eye) and have not been checked by ear. In Want To Know the second drop (124.8 s) could be three bars earlier; P.A.P. and The Cure have only short, shallow dips. House Music (Eddie Amador) has no breakdown at all, so no drop: only the rooms change, and `goalsOf()` gives it no goal about drops. Ritmo has the faintest beat; El Internet (136 BPM) is at the limit of what an 1800-point waveform shows.
- "Bullseye (PAX 'Vaults' Remix)" was not found on SoundCloud.
- Club rooms are straight while the track curves.
- Not wanted now: song filters in the list, short challenges every 8 bars (too much to read).
- The song check page (`check/`) is built; put the user's answers into `data/songs.json` when they come, then run `par` again for the songs that changed.
- Not wanted: a different way to play for each part of a song (too much to remember), a song of the day.
- Ideas not started: Space Miami room (on hold; it needs a visible ceiling, not sky).
