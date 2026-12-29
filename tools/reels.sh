#!/bin/sh
# Which part of every filmed clip is used, in seconds: sh tools/reels.sh <folder with ro.mp4, gus.mp4 ...> [who]
cd "$(dirname "$0")/.."; D=$1; ONLY=$2
one() { [ -z "$ONLY" ] || [ "$ONLY" = "$1" ] || return 0; [ -f "$D/$1.mp4" ] || return 0; python3 tools/reel.py "$D/$1.mp4" "$1" n $2; python3 tools/reel.py "$D/$1.mp4" "$1" a $3; python3 tools/reel.py "$D/$1.mp4" "$1" v $4; }
one ro nose=0.02-0.98 "stomp=1.45-2.5 rush=2.7-4.1 fist=4.25-5.5 dive=6.2-7.05 win=13.2-15.6" "hit=7.25-8.25 sky=8.35-9.88 car=17.45-18.95 crater=19.27-20.6"
one gus nose=0.02-1.08 "stomp=1.45-2.58 rush=2.72-3.75 fist=4.3-5.58 dive=6.0-6.84 win=13.4-15.55" "hit=6.94-7.9 sky=16.13-17.27 car=9.98-11.35 crater=11.54-12.9"
one aram nose=0.02-0.84 "stomp=1.45-2.38 rush=2.5-3.5 fist=4.05-5.3 dive=5.55-6.35 win=12.95-15.15" "hit=6.84-7.85 sky=8.15-9.55 car=9.72-11.05 crater=11.35-12.72"
# three of the clips have a second one on the end, with better shots: his elbow, Gus in the air, Ro in the car and the crater
one ahmz nose=0.02-0.8 "stomp=1.35-2.28 rush=2.42-3.4 fist=16.4-17.5 dive=19.35-20.4 win=13.0-15.3" "hit=6.7-7.7 sky=7.98-9.4 car=9.54-10.95 crater=11.1-12.5"
one scribz nose=0.02-1.2 "stomp=1.85-2.88 rush=3.4-4.45 fist=5.15-6.02 dive=6.85-7.62 win=14.3-15.65" "hit=7.74-8.8 sky=9.32-10.65 car=11.0-12.35 crater=12.55-13.95"
one pun nose=0.02-1.12 "stomp=1.5-2.6 rush=2.72-3.8 fist=4.28-5.6 dive=5.98-6.92 win=13.35-15.6" "hit=7.04-8.05 sky=8.4-9.82 car=9.96-11.35 crater=11.54-12.88"
one hass nose=0.02-1.03 "stomp=1.6-2.56 rush=2.68-3.7 fist=4.26-5.55 dive=6.0-6.62 win=13.2-15.5" "hit=7.0-8.05 sky=8.45-9.7 car=9.88-11.25 crater=11.5-12.85"
one yas nose=0.02-1.15 "stomp=1.65-2.65 rush=2.76-3.8 fist=4.34-5.65 dive=5.95-6.94 win=13.1-15.55" "hit=7.04-8.1 sky=8.45-9.85 car=9.98-11.35 crater=11.54-12.9"
one bk nose=0.02-0.9 "stomp=1.45-2.36 rush=2.9-3.85 fist=4.12-5.3 dive=6.1-6.94 win=13.85-15.3" "hit=7.04-8.1 sky=8.55-9.95 car=10.33-11.7 crater=12.3-13.7"
# his crater is a drawing of its own, moved by ffmpeg; what he does to somebody is his own film (mo-k)
one mo nose=0.02-1.15 "" "hit=1.36-2.72 sky=2.8-4.75 car=4.82-6.7 crater=6.8-8.2"
