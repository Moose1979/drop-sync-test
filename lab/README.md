# Lab: prototypes

Trials of other ways to stay busy while listening to house music. They are separate from the game: nothing here changes `vN/`.

- `puzzle.js` -> `lab/puzzle/`: the light puzzle. Place light shapes at your own pace, full lines become beams, everything fires on the drop.
- `room.js` -> `lab/room/`: play the room. Tap a rhythm on the ceiling, crowd or floor and the lights keep repeating it. Tried on the phone and found boring: nothing to aim for.
- `blocks.js` -> `lab/blocks/`: falling blocks, **the main game since v21** (`python build_lab.py N` also writes `vN/`). Two colours fall, a light sweeps the board in time and clears single-colour squares; in a breakdown they pile up for the drop.
  - Four layers, back to front: the room, the board (2D), the blocks (own small WebGL shader, `tile()`), effects and text (2D).
  - `theShow()`: ring of light, neon frames, meters, lasers, CO2 cannons. They take turns; the figure changes every 8 bars.
  - `roomMoves()`: each room's own machinery (ceiling frames, neon doodles, mirror ball, light bars, disc). Write movement as a smooth function of a part's place in the room, or it jumps when the scrolling strip wraps.
  - The main game's track is hidden here. `danceFloor()` and `danceCrowd()` take its place; the near floor stays empty so the blocks are easy to read.
  - `COL()` keeps the two block colours apart in every room.
- `snd/`: the sounds of the game, chosen on `sounds/` (see CLAUDE.md). `build_lab.py N` copies them to `vN/snd/`.
- `shared.js`: used by all. It holds `LAB` (what the prototypes tell the engine) and `Call` (hold when you feel the drop coming, let go on it).

`python build_lab.py` builds all pages from `src/` (rooms, clock, renderer) plus these files. It removes notes, turns, scoring and failing by replacing exact lines of `src/`, and stops with an error if one of those lines has changed.
Options in the address: `?s=control` (any song id).
