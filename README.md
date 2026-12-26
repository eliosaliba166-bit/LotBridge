# LotBridge

A browser workspace for proposing traceable allocations of shelf-stable surplus to receiving sites. The synthetic scenario illustrates a common coordination problem: a lot can be available and still be unsuitable for a particular receiver.

## Run locally

Install Node.js 22 or newer. From this directory run `npm start`, then open http://127.0.0.1:4173. No installation, API key or external service is required. Set PORT to use another local port.

1. Inspect the allocation map and open a held lot. Simulate its intake review to see the proposal change from 104 to 114 allocated cases.
2. Open the evidence register to inspect constraints. Use Inspect a match to test a blocked pairing.
3. Connect the bundled receiver profile, review it and apply it to the local draft.
4. Compare allocation policies to inspect receiver coverage and priority trade-offs. Stress-test capacity and preview changes before applying them. Run assessment to check the proposal.
5. Open Agent workbench and run the default scripted network. Expand Execution trace to inspect calls to the local website and bundled receiver.
6. Export plan to download a JSON draft with a SHA-256 digest. Verify it with `node verify-audit.mjs PATH_TO_JSON`.

Current local drafts require explicit review evidence and receiver confirmation states. See the [review contract](docs/REVIEW-CONTRACT.md) for date rules and legacy handling.

Use **Review allocation** to revise compatible case counts with a reason and export a separate coordinator-reviewed draft. The board stays unchanged. See [Coordinator review](docs/COORDINATOR-REVIEW.md) for constraints and the example.

The allocation board also has a working agent entry. Without a key it runs the labelled scripted demo. Open Live model settings to set a visitor key for this tab, endpoint and model. Asking with a saved key sends the synthetic question and relevant facts to the selected provider. Use Forget key to clear it. Local imported scenarios disable the agent entry.

State lives in the current page and resets on reload. The default records are synthetic. Import scenario accepts anonymized local JSON with explicit packaging and recall declarations. Imported records start pending and cannot be accessed by network actions or the agent workbench. See docs/LOCAL-SCENARIOS.md. Review status does not certify food safety or authorize shipment. The digest detects changes to the serialized payload and does not authenticate its author.

The Parcel worksheet can calculate a whole-package draft pick list and export or print it. Run the offline example with `node tools/plan-packages.mjs examples/package-plan.json`. See docs/WHOLE-PACKAGE-PLAN.md for historical reference sources and assumptions.

The optional donation timing comparison on the Parcel worksheet separates donor transfer and beneficiary handoff dates. It uses the published Lebanon Law 183 reference only when a qualified local reviewer has determined the pathway applies. See [Lebanon workflow](docs/LEBANON-WORKFLOW.md) for limitations.

Import spreadsheet also offers a local weight-report conversion for confirmed dry, shelf-stable lots. It requires measured case weights and explicit lot records. Run the synthetic example with `node tools/convert-donations.mjs 2027-01-08 examples/donation-report.csv examples/donation-needs.tsv`. See docs/WEIGHT-REPORT-IMPORT.md.

For incomplete reports, open the weight-report converter and choose **Check an incomplete report**. The [worklist](docs/REPORT-WORKLIST.md) flags missing information and prepares blank intake templates without creating inventory.

Receipt reconciliation opens a saved proposal and records reported quantities, unknowns and exceptions locally. It exports JSON and CSV with anonymous IDs. See docs/RECEIPT-RECONCILIATION.md for scope and limits.

The sponsor's checker passed locally with scripted inference. Public HTTPS and real-provider acceptance remain unverified. See docs/OFFICIAL-CHECK.md.

The allocation solver maximizes feasible case count before applying its weighted policy. Run `node benchmarks/exact-allocation-oracle.mjs --systematic` to reproduce the exhaustive small-domain check. See docs/EXACT-ALLOCATION-AUDIT.md for the regression and limits.

After reconciliation, prepare a separate supplemental draft using confirmed stock and recorded reservations. Review historical coverage with anonymous counts and distinguish reported results from projections. See docs/SUPPLEMENT-AND-HISTORY.md.

## Tests

Run `npm test` for the allocation, state, audit and reference-manifest validation tests. Run `node tests/browser.mjs` for a Chrome DevTools browser smoke test. Set CHROME_PATH to the installed Chrome executable if it is not at the default Windows location. The browser test starts a local server and isolated headless Chrome and writes screenshots into evidence/.

## Optional pilot notebook

Open Pilot notebook from the sidebar to record consented anonymous task attempts in a separate tab. Export before closing the tab. See docs/PILOT-PROTOCOL.md. No real observations have been collected.

## External test-data benchmark

Run `node benchmarks/foodgo-benchmark.mjs` for a reproducible proxy benchmark using FoodGo test quantities. See benchmarks/ATTRIBUTION.md for the CC BY 4.0 attribution, assumptions and results. The dataset is separate from the original-code license.

## Architecture

The allocation engine uses integer min-cost flow with compatibility edges for reviewed intake, category, optional exact item codes, declared allergens and cross-contact, arrival shelf life, receiver closure weekdays and optional receiving hours. Priority and earlier expiry influence the default proposal. An optional coverage-band policy favors earlier portions of each receiver’s demand; its weights do not guarantee equal shares. The interface exposes blocked pairs and a draft audit. The browser runtime loads the network and invokes read-only website actions. The bundled receiver exposes a separate network and action bridge.

The default model is a deterministic reference-runtime mock. It demonstrates tool wiring, not independent reasoning. Optional live OpenAI-compatible configuration requires the visitor's own key and explicit consent. The browser integration was tested with an intercepted synthetic provider; it has not been tested against a live provider and may incur provider charges. The key is held in page memory and cleared from the input after the run.

For static hosting, run `node configure-host.mjs https://YOUR-HOST/OPTIONAL-PATH` in a copy of the directory. This updates the peer URL and allowed origin. Upload the complete copy including .well-known, bridge, receiver and both runtime folders. Serve .js as JavaScript and .json as JSON with CORS enabled for public files. Public hosting and cross-origin deployment have not been tested. See OWNER-HANDOFF.md.

The default peer address is http://127.0.0.1:4173/receiver/receiver. If you change the local port, configure the matching loopback base URL. Browser tests use port 4173 and require it to be free.

## Attribution

The browser runtime is copied unchanged from Cognizant's agentic-web repository at commit 287d599e180256b79786e30e5a435ef6de88050e. A second copy supports the receiver action bridge. Its Apache 2.0 license and attribution are in runtime/LICENSE.txt, runtime/README.md and REFERENCE-LICENSE.txt. Original LotBridge code and interface build on the reference runtime. See docs/BENCHMARKS.md and docs/REVIEW.md for research and limitations.


## Grounded questions

Use Ask about plan in the decision trace to inspect a pair, record, total or policy comparison. The same bounded resolver is exposed to the reference network as answer_question. See docs/GROUNDED-QUESTIONS.md for its supported scope and limitations.

## Paired study

Open Paired study to compare a manual synthetic record review with the actual allocation workspace. Export anonymous sessions and analyze them locally. See docs/PAIRED-STUDY.md for the protocol and limitations. Informal comments were relayed by the owner. No structured study results have been recorded.

## Separate receiver deployment

Configure a copy using `node configure-host.mjs https://YOUR-HOST --peer https://PARTNER-HOST/receiver`. The default command still places the receiver under the same host. Serve JavaScript modules, including .mjs, with a JavaScript MIME type and enable CORS for public receiver files. Run `node tests/split-hosts.mjs` for the two-root local browser test. It requires Chrome and does not verify public HTTPS.

See docs/FIELD-RESEARCH.md for the historical public demand snapshot, docs/CONSTRAINT-STRESS.md for combined synthetic tests, and docs/JUDGE-AUDIT.md for the limits of score calibration.


The remainder panel can explain a shared stock shortage. See docs/SHORTAGE-AND-GROUNDING.md for certificate checks and live-answer limitations.

Use Import spreadsheet to paste anonymized lot and receiver tables. Parcel worksheet opens an editable weight-based shortage calculator with the WFP Lebanon B2 base recipe as a reference. See docs/LEBANON-WORKFLOW.md for sources, instructions and limits. Neither workflow verifies stock or establishes real-world impact.

For shared capacity across multiple item requests, see [Shared receiving-site capacity](docs/SHARED-SITE-CAPACITY.md). The example and benchmarks use simulated constraints.

See [Offline site request exchange](docs/SITE-REQUEST-EXCHANGE.md) for a scoped, manually reviewed request file workflow.

See [Guided read-only routing](docs/GUIDED-ROUTING.md) for local model comparisons and provider limitations.

## Baseline sensitivity

Open Compare allocation policies to see how receiver order affects the simple baseline. See [Baseline order sensitivity](docs/BASELINE-ORDER.md) for the reproducible proxy benchmark and limits.

## Reported disposition

After calculating a receipt, optionally record retained, returned, discarded and unknown quantities. See [Reported disposition](docs/REPORTED-DISPOSITION.md) for the scope and limitations.

## Receiver freshness

The [full-snapshot audit](docs/FULL-SNAPSHOT-AUDIT.md) compares all records from two pinned Give Food feeds and documents the limits of the observed differences.

Site handoffs require a review window covering arrival. Review dates are self-reported. See [Receiver request review dates](docs/REQUEST-FRESHNESS.md) for legacy behavior and the pinned public comparison.
