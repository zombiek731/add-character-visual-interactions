#!/bin/sh
set -eu

if [ "$#" -lt 2 ]; then
  echo "Usage: sh scripts/build-gif.sh <frames-directory> <output.gif> [frame-delay]" >&2
  exit 64
fi

script_directory=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
binary_path="${TMPDIR:-/tmp}/character-visual-interactions-build-gif"

clang \
  -fobjc-arc \
  -fblocks \
  -framework Foundation \
  -framework CoreGraphics \
  -framework ImageIO \
  "$script_directory/build-gif.m" \
  -o "$binary_path"

"$binary_path" "$@"
