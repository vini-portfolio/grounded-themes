# Third-party notices

Grounded Themes runs or bundles the following third-party components. Each keeps its own license.

## Models (downloaded at runtime, not redistributed in this repository)

| Model | Revision | License | Source |
|---|---|---|---|
| Xenova/bge-small-en-v1.5 (ONNX conversion of BAAI/bge-small-en-v1.5) | ea104dacec62c0de699686887e3f920caeb4f3e3 | MIT (upstream) | https://huggingface.co/Xenova/bge-small-en-v1.5 |
| Xenova/flan-t5-base (ONNX conversion of google/flan-t5-base) | c6a1b98a4a35e1063d88edaceef4dc52cf3b2784 | Apache-2.0 (upstream: https://huggingface.co/google/flan-t5-base) | https://huggingface.co/Xenova/flan-t5-base |

## Libraries bundled into the site

| Package | Version | License |
|---|---|---|
| @huggingface/transformers | 4.3.2 | Apache-2.0 |
| onnxruntime-web (including the WebAssembly runtime files served from /ort/) | 1.31.0-dev.20260914-8d85527a0 | MIT |
| onnxruntime-common | 1.31.0-dev.20260911-2a43ec07e | MIT |
| @huggingface/jinja | 0.5.13 | MIT |
| @huggingface/tokenizers | 0.2.0 | Apache-2.0 |
| flatbuffers | 25.9.23 | Apache-2.0 |
| guid-typescript | 1.0.9 | ISC |
| long | 5.3.2 | Apache-2.0 |
| protobufjs | 7.6.6 | BSD-3-Clause |
| platform | 1.3.6 | MIT |

The ONNX Runtime WebAssembly files include third-party code compiled into them; see ONNX Runtime's [ThirdPartyNotices.txt](https://github.com/microsoft/onnxruntime/blob/main/ThirdPartyNotices.txt).
