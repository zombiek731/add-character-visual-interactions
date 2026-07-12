#!/bin/sh
set -eu

if [ "$#" -lt 1 ]; then
  echo "Usage: sh scripts/capture-gif-frames.sh <output-directory> [frame-count] [start-frame] [end-frame]" >&2
  exit 64
fi

output_directory=$1
frame_count=${2:-32}
start_frame=${3:-0}
end_frame=${4:-$frame_count}
chrome="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

if [ ! -x "$chrome" ]; then
  echo "Google Chrome was not found at $chrome" >&2
  exit 69
fi

mkdir -p "$output_directory"

frame=$start_frame
while [ "$frame" -lt "$end_frame" ]; do
  frame_name=$(printf "%03d" "$frame")
  "$chrome" \
    --headless=new \
    --disable-gpu \
    --disable-background-networking \
    --disable-default-apps \
    --disable-extensions \
    --disable-sync \
    --hide-scrollbars \
    --metrics-recording-only \
    --no-default-browser-check \
    --no-first-run \
    --timeout=1000 \
    --virtual-time-budget=400 \
    --window-size=960,640 \
    --force-device-scale-factor=1 \
    --screenshot="$output_directory/frame-$frame_name.png" \
    "http://127.0.0.1:${PORT:-4173}/?capture=1&frame=$frame&frames=$frame_count" \
    >/dev/null 2>&1
  frame=$((frame + 1))
done

echo "Captured frames $start_frame through $((end_frame - 1)) in $output_directory."
