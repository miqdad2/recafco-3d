#!/usr/bin/env bash
# Run in Linux or WSL. Keep the hand-editable Blender scene intact.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p generated
export ZIG_GLOBAL_CACHE_DIR="${ZIG_GLOBAL_CACHE_DIR:-$PWD/generated/zig-cache}"
g++ -O2 -std=c++17 factory.cpp -o generated/profile
(cd generated && ./profile)
"${ZIG:-zig}" c++ -target wasm32-freestanding -Oz -nostdlib -fno-exceptions -fno-rtti \
  -Wl,--no-entry -Wl,--export=update -Wl,--export=gate -Wl,--export=wind \
  -Wl,--export=parkingPlan -Wl,--export=parkingCount factory.cpp -o generated/factory.wasm
if [[ ${1:-} != --wasm-only ]]; then
  blender -b -t 4 --factory-startup --python-exit-code 1 -P assets.py
  cp generated/equipment.bin.gz ../assets/
fi
cp generated/factory.wasm ../assets/
echo 'Native assets ready. Restart Vite or run npm run build.'
