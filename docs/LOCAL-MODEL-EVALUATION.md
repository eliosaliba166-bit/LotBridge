# Local model routing experiment

Date 24 December 2026. An exploratory, offline browser test used Wllama 4.1.0 and SmolLM2 135M Instruct Q4_K_M. The model was rejected for routing and is not included in the product.

The six fixed, manually labelled synthetic questions are recorded in evidence/local-model-routing.json. Four routes matched. The model confused a held-lot question with allocation and routed an unrelated weather question to coverage. An earlier unconstrained trial also produced unsupported shipment details. A small sample cannot estimate general reliability. Timings in the JSON reflect one local run and depend on the machine.

The product retains deterministic planning and explicit review. Its optional provider workbench has only been tested against a local synthetic HTTP fixture. A live provider evaluation remains open.

## Reproduction

- Runtime https://github.com/ngxson/wllama version 4.1.0, MIT.
- Model https://huggingface.co/bartowski/SmolLM2-135M-Instruct-GGUF revision 09816acd5d99df7be770d85ea30822623dab342c, Apache 2.0.
- File SmolLM2-135M-Instruct-Q4_K_M.gguf, SHA-256 2e8040ceae7815abe0dcb3540b9995eaa1fa0d2ca9e797d0a635ae4433c68c2d.

The harness serves the local model and Wllama assets to isolated Chrome with one inference thread. Neither model weights nor Wllama are distributed in this release.

The portable harness is included in research/local-model-eval. For reproduction, prepare a separate asset directory containing the model file above and extract the npm package @wllama/wllama@4.1.0 under wllama/package. Set LOTBRIDGE_MODEL_ASSETS to that directory and run node research/local-model-eval/evaluate.mjs from the release root with Node.js 22+ and Chrome installed. Set CHROME_PATH if needed. The harness creates isolated Chrome profiles in the asset directory; remove those disposable profiles after Chrome exits.
