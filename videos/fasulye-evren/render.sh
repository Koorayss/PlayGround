#!/bin/bash
# renders the given comps in parallel frame ranges (concurrency 1 per process), then joins + muxes. usage: render.sh Comp key
C=$1 K=$2 B=../en-shorts/build/bundle; T=$(python3 -c "import json;print(int(json.load(open('src/en/tl/$K.json'))['total']*30))"); mkdir -p out/r
H=$((T/2)); for r in "0-$((H-1)) a" "$H-$((T-1)) b"; do set -- $r
 npx remotion render $B $C out/r/$K.$2.mp4 --frames=$1 --muted --codec h264 --crf 17 --gl=swangle --concurrency 1 --browser-executable /opt/pw-browsers/chromium --log=error & done; wait
printf "file '$PWD/out/r/$K.a.mp4'\nfile '$PWD/out/r/$K.b.mp4'\n" > out/r/$K.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i out/r/$K.txt -i ../en-shorts/build/$K.wav -c:v copy -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart ../en-shorts/out/$K.mp4 && echo done $K
