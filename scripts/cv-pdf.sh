#!/bin/sh
# Make cv/Kunal-Dutt-CV.pdf from data/cv.json, through cv/print.html and headless Chrome.
# Run from the repo root: sh scripts/cv-pdf.sh
set -e
PORT=8766
python3 -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER' EXIT
sleep 1
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu \
  --no-pdf-header-footer --virtual-time-budget=8000 --run-all-compositor-stages-before-draw \
  --print-to-pdf="$PWD/cv/Kunal-Dutt-CV.pdf" "http://127.0.0.1:$PORT/cv/print.html" 2>/dev/null
echo "made cv/Kunal-Dutt-CV.pdf"
