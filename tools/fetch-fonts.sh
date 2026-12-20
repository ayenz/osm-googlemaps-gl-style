#!/bin/sh
# Downloads the glyph ranges the build needs into .cache/fonts.
set -eu
cd "$(dirname "$0")/.."
mkdir -p .cache/fonts
curl -fL -o .cache/fonts.zip https://github.com/openmaptiles/fonts/releases/download/v2.0/v2.0.zip
unzip -qo .cache/fonts.zip 'Roboto Regular/*' 'Roboto Medium/*' 'Noto Sans Regular/*' 'Noto Sans Bold/*' -d .cache/fonts
rm .cache/fonts.zip
