# Local model browser trial

The real [Qwen2.5 0.5B Instruct Q4_K_M file](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/blob/6dd44a1/qwen2.5-0.5b-instruct-q4_k_m.gguf) matched the publisher’s SHA-256 `74a4da8c9fdbcd15bd1f6d01d621410d31c6fc00986f5eb687824e7b93d7a9db`. The model card identifies Apache 2.0. The local server used [llama.cpp b13704](https://github.com/ggml-org/llama.cpp/releases/tag/b13704) on CPU, with two threads and a 4,096-token context. Neither weights nor binaries are included in the release.

## Results

The [single-turn trial](../evidence/qwen-tool-calling.json) used ten fixed synthetic requests and the registered website tool schemas. Six selected the expected tool and matched the checked arguments. All four grounded-question requests selected another tool. This test includes website tools beyond those exposed by the top-level network, so it is a diagnostic rather than an end-to-end success rate.

The actual browser runtime was then exercised on three questions through a test-only loopback bridge. [Before](../evidence/qwen-browser-before.json), one showed a grounded display and two were withheld. [After revising instructions](../evidence/qwen-browser-prompt.json), the same one of three showed a grounded display. One path fell from four model requests to two. Prompt changes did not improve the success count.

The [final trial](../evidence/qwen-browser.json) showed one model-triggered grounded display and two explicitly labelled local recoveries. All three visible answers matched the current synthetic records, and the synthetic key cleared after each run. The local recovery does not turn a failed model read into a successful model action. The browser computes displayed answers from the original question and current records, without trusting model prose. Unsupported questions still require clarification.

These are three selected questions on one local model and one server configuration. They do not establish general model reliability, public conformance or operational impact. The local bridge is a test harness, not a deployed provider integration.

## Reproduce

Start the pinned llama.cpp server on loopback with `--model <model-path> --host 127.0.0.1 --port 49321 --threads 2 --ctx-size 4096 --jinja --n-gpu-layers 0 --alias qwen-local`. From the project root, run `node research/tool-calling/evaluate.mjs` and `node research/tool-calling/browser-local.mjs`. The browser trial requires Chrome and port 4173. Set `LOTBRIDGE_MODEL_LABEL` to the actual model name and `LOTBRIDGE_EVAL_OUTPUT` or `LOTBRIDGE_BROWSER_EVAL_OUTPUT` to alternate report paths to preserve existing evidence. Stop the server when finished.
