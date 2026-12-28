#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p generated
export ZIG_GLOBAL_CACHE_DIR="${ZIG_GLOBAL_CACHE_DIR:-$PWD/generated/zig-cache}"
"${ZIG:-zig}" c++ -target wasm32-freestanding -Oz -nostdlib -fno-exceptions -fno-rtti \
  -Wl,--no-entry -Wl,--export=travel -Wl,--export=speed -Wl,--export=roll -Wl,--export=suspension \
  flatbed.cpp -o ../assets/flatbed.wasm
if [[ ${1:-} != --wasm-only ]]; then
  blender -b -t 4 --factory-startup --python-exit-code 1 -P flatbed.py
  convert generated/flatbed.png -resize 821x220 -quality 94 ../artwork/flatbed.webp
  convert generated/rim.png -resize 80x80 -quality 96 ../artwork/rim.webp
fi
