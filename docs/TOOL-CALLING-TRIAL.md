# Local tool-calling trial

The actual LotBridge streaming LLM client and registered website tool schemas were exercised against a local llama.cpp server using SmolLM2-135M-Instruct Q4_K_M. Ten fixed synthetic requests produced zero matching structured tool calls. The result is recorded in [the trial data](../evidence/local-tool-calling.json). The model was rejected for product use. This trial tests one model, server template and prompt configuration, and does not establish general model quality or full network conformance.

The server used llama.cpp release [b13704](https://github.com/ggml-org/llama.cpp/releases/tag/b13704), Windows CPU x64 archive SHA-256 `91751962adc1cdb3ec0d0bdf4e9daee210e28072ce4cc67722fb165a2374256b`. The model file and its license are documented in [LOCAL-MODEL-EVALUATION.md](LOCAL-MODEL-EVALUATION.md). Neither binary nor weights are included. The exploratory client capped output at 96 tokens and temperature zero. Labels are manual and the sample is small.

For reproduction, run the pinned server on loopback with `--model <model-path> --host 127.0.0.1 --port 49321 --threads 2 --ctx-size 4096 --jinja --n-gpu-layers 0 --alias qwen-local`. In a second terminal from the release root run `node research/tool-calling/evaluate.mjs`. Set `LOTBRIDGE_MODEL_LABEL` to the actual model name and `LOTBRIDGE_EVAL_OUTPUT` to a desired output path. Stop the local server afterward. The alias is an API identifier only. The harness permits only loopback HTTP.

The interface requires a successful local website read and displays a locally computed answer to the original question. It withholds raw live model prose. A synthetic provider test checks this boundary. Public provider quality and real coordinator outcomes remain unverified.
