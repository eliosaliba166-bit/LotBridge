# Agent capacity preview

The agent network exposes `website_preview_capacity` as a read-only action. It accepts a receiver ID and a whole-number demand from 0 to 1,000 cases. It recomputes a hypothetical plan using the current recorded constraints and returns the before/after totals and receiver counts. It never applies the change. Local imported scenarios are excluded from network actions.

The cross-origin bridge exposes a separate read-only catalog for the bundled synthetic example. Its answers and previews are computed from that example alone, regardless of local edits. It does not expose imported scenarios or write actions. A two-origin loopback browser test checks isolation and invokes the actual remote agent network through the bridge. Public HTTPS hosting and access from independently operated sites remain unverified.

In Agent workbench, select **Fill a capacity preview request**, then **Run network**. The sample request is `Preview receiver R-03 at 10 cases.` The trace should show `website_preview_capacity`. The displayed result is recomputed from the current board after an exact successful tool read. A different receiver or case count does not qualify. The default run is scripted.

For a live model, guided routing requests the named tool. Provider support for named selection varies. Automatic routing can select another tool or use different arguments, in which case the preview is withheld. No real shipment, confirmed capacity or safety approval follows from this calculation.

The [local Qwen trial](../evidence/qwen-routing-capacity.json) used three author-designed synthetic requests with the product browser and a loopback model server. Automatic mode produced no exact preview calls and withheld all three displays. Guided mode produced three exact calls and three matching displays. The synthetic key cleared in all six runs. Guidance selected the tool explicitly, so this is not evidence of autonomous selection or hosted-provider compatibility.

To reproduce, start the local model as described in [QWEN-BROWSER-TRIAL.md](QWEN-BROWSER-TRIAL.md), then run `node research/tool-calling/browser-routing-product.mjs --capacity`. Set `LOTBRIDGE_BROWSER_EVAL_OUTPUT` to preserve the recorded report. The test requires Chrome and a loopback server on port 49321.
