#!/bin/sh
# Gør en GitHub-maskine klar til blokfilm: Blender som Python-modul og Roblox-figurerne. Brug: sh blok/klar.sh ~/tse
# Figurerne hentes hver gang fra Town Story Engine (fast udgave) og lægges aldrig i dette repo.
set -e
T=${1:-$HOME/tse}; SHA=709befbdfc002d8065014fffa1e86fe174f5b930
if [ ! -d "$T/assets/avatars_classic" ]; then
  rm -rf "$T"; git init -q "$T"; cd "$T"; git remote add origin https://github.com/CocajolaOffical/town-story-engine
  git sparse-checkout set blender assets/avatars_classic
  git fetch -q --depth 1 --filter=blob:none origin $SHA; git checkout -q FETCH_HEAD; cd - >/dev/null
fi
pip install -q bpy==5.3.1 pillow numpy || pip install -q bpy==5.3.1 pillow numpy --extra-index-url https://download.blender.org/pypi/
sudo apt-get update -qq && sudo apt-get install -y -qq libxi6 libxxf86vm1 libxfixes3 libxrender1 libxkbcommon0 libsm6 libgl1 libegl1 >/dev/null
python3 -c "import bpy; print('Blender', bpy.app.version_string)"
