#!/bin/sh
# Henter stemmen og talegenkendelsen (til ordtider) til $1. Gratis, fra sherpa-onnx' udgivelser på GitHub.
set -e
dir=${1:-film/models}; mkdir -p "$dir"
for m in tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11 asr-models/sherpa-onnx-zipformer-en-2023-04-01; do
  [ -d "$dir/${m#*/}" ] || curl -sSfL "https://github.com/k2-fsa/sherpa-onnx/releases/download/$m.tar.bz2" | tar xjf - -C "$dir"
done
