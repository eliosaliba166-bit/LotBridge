# Guided read-only question routing

Live mode offers a guided option, enabled by default. For a question that the local resolver supports, the first model request names the read-only `website_answer_question` tool. The model still generates the tool arguments. The application requires a successful call containing the exact original question before displaying a locally computed answer. A wrong or missing call triggers a clearly labelled local recovery. Other requests retain automatic selection. Users can turn guidance off for providers that do not support named tool selection.

The [OpenAI function-calling guide](https://developers.openai.com/api/docs/guides/function-calling) documents named tool selection. Provider compatibility varies. No automatic paid retry is made when a provider rejects the setting. The runtime client accepts the optional tool name only when that tool is offered. Its default remains automatic.

## Current stress run

The [ten-question stress run](../evidence/qwen-routing-stress.json) used local Qwen with author-designed questions about closures, holds, coverage, comparisons and totals. Automatic mode displayed five recorded answers and recovered locally five times. Two exact-question tool calls were recorded across 32 model requests. Guided mode displayed ten recorded answers with ten exact-question calls, no local recoveries and 20 model requests. Both modes displayed the locally computed answer in all ten cases and cleared the synthetic key each time.

These cases were designed after implementation and are not an independent sample. The automatic display guard accepts other successful local reads, which explains why display and exact-call counts differ. Guidance explicitly chooses the tool. The run does not establish autonomous reliability or compatibility with a hosted provider.

With the local server running as described below, run `node research/tool-calling/browser-routing-product.mjs --stress`. Set `LOTBRIDGE_BROWSER_EVAL_OUTPUT` to a separate path to preserve the recorded report.

## Local model evidence

The exploratory [six-question comparison](../evidence/qwen-routing-experiment.json) used a loopback Qwen2.5 0.5B Instruct Q4_K_M server. A test proxy forced the first read in guided mode. Automatic routing showed three grounded displays and three local recoveries, against six grounded displays and zero recoveries with guidance.

The [product holdout comparison](../evidence/qwen-routing-product.json) used six different synthetic questions through the actual browser UI and client. Automatic mode showed five recorded displays and one local recovery, with 13 model requests. Four tool calls matched the exact question. Guided mode showed six recorded displays, six exact-question tool calls and no local recoveries, with 12 model requests. All displayed answers matched the local records and synthetic keys cleared. Display counts alone can overstate the quality of automatic routing because its display guard accepts other successful local reads.

This is a small, single-model test with a local transport bridge. The guided tool choice is set by the application, so the result does not measure autonomous tool selection. It does not prove general model reliability, live hosted provider support or operational impact. The server used two CPU threads, 4,096 context tokens, `--jinja`, zero GPU layers and a 128-token output cap at temperature zero. Model provenance is in [QWEN-BROWSER-TRIAL.md](QWEN-BROWSER-TRIAL.md).

To reproduce, start the local llama.cpp server as described in QWEN-BROWSER-TRIAL.md, then run `node research/tool-calling/browser-routing-product.mjs` with Chrome and port 4173 available. Set `LOTBRIDGE_BROWSER_EVAL_OUTPUT` to a new report path and `LOTBRIDGE_MODEL_LABEL` to the actual model name. The harness uses a synthetic key intercepted in Chrome and sends no credentials to a provider. Stop the local model server afterward.
