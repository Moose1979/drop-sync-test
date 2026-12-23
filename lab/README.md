# Lab: prototypes

Trials of other ways to stay busy while listening to house music. They are separate from the game: nothing here changes `vN/`.

- `puzzle.js` -> `lab/puzzle/`: the light puzzle. Place light shapes at your own pace, full lines become beams, everything fires on the drop.
- `room.js` -> `lab/room/`: play the room. Tap a rhythm on the ceiling, crowd or floor and the lights keep repeating it. Tried on the phone and found boring: nothing to aim for.
- `blocks.js` -> `lab/blocks/`: falling blocks. Two colours fall, a light sweeps the board in time and clears single-colour squares; in a breakdown they pile up for the drop.
- `shared.js`: used by all. It holds `LAB` (what the prototypes tell the engine) and `Call` (hold when you feel the drop coming, let go on it).

`python build_lab.py` builds all pages from `src/` (rooms, clock, renderer) plus these files. It removes notes, turns, scoring and failing by replacing exact lines of `src/`, and stops with an error if one of those lines has changed.
Options in the address: `?s=control` (any song id).
