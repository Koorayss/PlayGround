#!/bin/bash
# usage: ./stills.sh "frame1 frame2 ..." prefix
for f in $1; do npx remotion still src/index.ts ${3:-Hawkeye} out/${2:-s}_$f.png --frame=$f --scale=0.5 --gl=swangle --browser-executable /opt/pw-browsers/chromium --log=error >/dev/null 2>&1 || echo "fail $f"; done
