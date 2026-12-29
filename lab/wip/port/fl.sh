# fl.sh <tag> <ls> rooms... : 4 s of play in v50 per room, all at once, then the flashes
cd /tmp/claude-0/s/670453322674/scratchpad/play50; T=$1;L=$2;shift 2; export HT=/home/user/drop-sync-test/v50/index.html SC=1 GRID="['0......1','00..2.11','000.2110','0001111a','10011001','01020110']"
for r in $@; do timeout 100 node f2.js $r 4 ../jr/f/$T$r "$L" | cut -c1-200 & done; wait
