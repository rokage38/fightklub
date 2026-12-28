#!/bin/sh
# Makes somebody's own track for their ending: sh tools/anthem.sh song.mp3 bk 63.5 [seconds before the drop, 12] [seconds after it, 12]
# 63.5 is where it drops in the song. Then put it in ANTHEMS in world/world.js: bk: { file: 'own-bk', drop: 12 }
set -e; B=${4:-12}; A=${5:-12}; S=$(awk "BEGIN{s=$3-$B; print (s<0?0:s)}"); D=$(awk "BEGIN{print $3-$S}"); T=$(awk "BEGIN{print $D+$A}")
ffmpeg -v error -y -ss "$S" -t "$T" -i "$1" -vn -map_metadata -1 -af "afade=t=in:d=0.15,afade=t=out:st=$(awk "BEGIN{print $T-3}"):d=3,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 44100 -ac 2 -b:a 128k "$(dirname "$0")/../snd/own-$2.mp3"; echo "$2: { file: 'own-$2', drop: $D }"
