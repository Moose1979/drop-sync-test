# joined page -> lab/, src/ -> v50
set -e
S=/tmp/claude-0/s/670453322674/scratchpad; cd /home/user/drop-sync-test
python3 $S/port50/port.py; python3 $S/port50/hand.py; python3 $S/dc5/cubes.py lab/blocks.js
python3 build_lab.py 50 | tail -1; git checkout -q index.html lab/puzzle/index.html lab/room/index.html
