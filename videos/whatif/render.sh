#!/bin/bash
# Renders + muxes one story version. usage: ./render.sh ultron [yt]
# Output: <key>/WhatIf_<key>[_YouTube].mp4 . Run several at once (e.g. `xargs -P3`) to use all CPUs.
set -e; cd "$(dirname "$0")"; K=$1; S=${2:+_yt}; ID="WI-$K${2:+-YT}"
OUT=$PWD/$K/build/video$S.mp4; FINAL=$PWD/$K/WhatIf_${K}${2:+_YouTube}.mp4
/tmp/claude-0/s/597563120730/scratchpad/venv/bin/python mix.py $K $2 >/dev/null
(cd ../fasulye-evren && npx remotion render src/index.ts $ID $OUT --codec h264 --crf 18 --gl=swangle --concurrency 1 --browser-executable /opt/pw-browsers/chromium --log=error)
ffmpeg -y -loglevel error -i $OUT -i $K/build/mix$S.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest $FINAL
echo "done $FINAL"
