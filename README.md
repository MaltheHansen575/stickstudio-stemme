# Stickstudio Stemme

Laver en stickman-video med AI-stemme direkte i browseren ud fra et manuskript fra Stickstudio. Intet sendes til en server.

Tredjepartsdele:
- Kokoro-82M int8 (Apache-2.0), model fra github.com/thewh1teagle/kokoro-onnx, stemmer fra npm kokoro-js (Apache-2.0)
- Piper-stemmer (rhasspy/piper v0.0.2): da nst_talesyntese, de thorsten, de kerstin (datasæt CC0)
- piper_phonemize + eSpeak NG data (GPL-3.0) fra npm @diffusionstudio/piper-wasm
- onnxruntime-web 1.22.0 (MIT)

## Stickstudio (hele siden)
index.html er hele Stickstudio uden Claude: manuskripter skrives af en lille AI i browseren
(Qwen3-4B via WebLLM, Apache-2.0, kræver WebGPU) eller af skabeloner. stemme.html er den gamle stemme-side.
