> Current internal estimate is 7.94/10 conditional on conformance. The first-use layout and mobile navigation were revised and tested. Lebanon-specific SWIFT payout remains unconfirmed. See docs/FIRST-USE-REVIEW.md and docs/COMPETITION.md.

# Owner-only submission handoff

For an operational handoff, the receiving operator can enable **Require a current local proposal** in Receipt reconciliation or run `node verify-audit.mjs --require-local PATH_TO_JSON`. This rejects declared synthetic and legacy files. Source authenticity and food safety still require independent review.

For the demo, you can replace the 50–65 second policy comparison with **Review allocation**. In the synthetic example, change L-105 for R-02 from 30 to 27 and for R-03 from 6 to 9. Choose a reason and anonymous reference, preview the changes, and explain that the total stays at 104. The reviewed download is a separate proposal. See [Coordinator review](docs/COORDINATOR-REVIEW.md).

The optional Parcel worksheet includes a Lebanon donation timing comparison. Demonstrate it with the synthetic example only if time permits. It does not establish legal applicability or change the allocation board.

Event [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/rules). Deadline 11 January 2027 at 08:00 Pacific, 18:00 Beirut. Finish earlier to allow upload time.

## Before the five-minute form

1. Recheck eligibility and rules. Lebanon is absent from the named exclusions. The rules offer electronic bank payment and mention wiring fees, but do not confirm SWIFT to a Lebanese bank. The sponsor or payment provider must confirm the actual Lebanon wire route. Your bank must also accept it.
2. Review the code, licensing and ownership terms. You are responsible for accurate entrant and assistance disclosures. No account was created or submission made.
3. In a copy of lotbridge, run `node configure-host.mjs https://YOUR-HOST/OPTIONAL-PATH` using your actual site URL. Host the complete copy on a static HTTPS host of your choice. Include .well-known, bridge, receiver and both runtime folders. Preserve paths, serve .js and .mjs as JavaScript and .json as JSON, and enable CORS for public files. Keep the site free and unrestricted through 18 January at 17:00 Pacific. Test the public URL in a private browser window. Verify both manifests and the workbench trace. If the reference specification has changed, check compatibility with the start-of-period version.
4. Record your own browser demonstration and explanation, under two minutes. Upload it publicly to YouTube. Use only material you have permission to use. The screenshots in evidence/ can be used after checking the final hosted version. The local silent guide is available for rehearsal. No narrated public video has been recorded or uploaded.

## Five-minute form

1. Sign in to Devpost and join the event.
2. Enter title LotBridge and paste the description from SUBMISSION-DRAFT.md. Personalize it to reflect your actual contribution and use of assistance.
3. Paste the public site URL and public YouTube URL. Add one or more screenshots of the running public site.
4. Review the eligibility and ownership declarations, testing instructions and any required fields. Submit only when ready. Check the confirmation and save the entry URL.

The five-minute estimate assumes hosting, recording, uploads and account access are already complete. These preparation steps take additional time.

## Demo sequence, about 105 seconds

- 0–15 s: Explain the coordinator’s problem and show the allocation board.
- 15–30 s: Open Ask about plan. Show the blocked pair and source references.
- 30–50 s: Open the held chickpea lot. Show the preview and simulate review, increasing the proposal from 104 to 114 cases.
- 50–65 s: Compare policies or preview a capacity disruption. Explain the trade-off.
- 65–90 s: In Agent workbench select Fill a capacity preview request, then Run network. Expand Execution trace and show that the hypothetical result leaves the proposal unchanged. The default model is scripted. The receiver read is available in the default question run.
- 90–105 s: Export the draft and explain its integrity digest and the human review boundary.

## Pending owner work

Public hosting, public video, actual entrant declarations and submission remain outstanding. If selected, respond to required forms within ten business days. The rules allow up to 60 days after receipt for payment, with possible withholding, taxes and transfer fees. No prize or bank route is guaranteed.

## Optional follow-up demo

In Receipt reconciliation, load the synthetic example. Report 30 of the first 40 cases with the partial reason. Calculate, close that shortfall, enter 18 confirmed available cases for L-104 and confirm the checks. Prepare the supplemental draft. The example proposes 10 additional cases. Load synthetic history to show the difference between reported and projected coverage. Keep this demonstration labelled synthetic. See docs/SUPPLEMENT-AND-HISTORY.md.


The [Devpost prize help page](https://help.devpost.com/article/114-how-to-claim-your-hackathon-cash-prize-winners-only) describes payment services for prizes Devpost administers. It does not confirm a direct SWIFT wire to Lebanon for this event. The payout gate remains provisional.

## Optional separate receiver host

If the receiver is hosted independently, configure a copy with `node configure-host.mjs https://YOUR-HOST --peer https://PARTNER-HOST/receiver`. Both hosts need public HTTPS and CORS for the receiver files. Run `node tests/split-hosts.mjs` locally to verify the two-root workflow. This test uses loopback HTTP and scripted inference. Recheck the actual hosted deployment before submission.

For a subdirectory deployment, configure the full directory URL and redirect the URL without its trailing slash to the slash form. The [static hosting rehearsal](docs/DEPLOYMENT-REHEARSAL.md) also covers root and bundled receiver configurations.

The Devpost guide lists country-dependent payment services. If a direct wire is essential, obtain event-specific confirmation of SWIFT to your Lebanese bank before deciding to enter. No such confirmation is on file.

## Local walkthrough preview

The separate lotbridge-demo-preview.mp4 is a silent, approximately 29-second preview of the local browser workflow. It uses synthetic records and a scripted agent. It is a reference for the owner’s narrated recording. The contest requires the entrant to explain the project in a publicly visible video, so this preview is not submission-ready. No voice, desktop capture, upload or publication was used.

To reproduce the preview from the release directory, install Chrome and ffmpeg with libx264, then run `node tools/record-demo.mjs PATH_TO_NEW_MP4`. Set CHROME_PATH and FFMPEG_PATH if needed. The target must not exist. The recorder starts an isolated loopback site and Chrome profile, captures browser changes and removes its temporary files afterward. Browser screencasts may hold static frames between actions.

## Narration guide

The separate lotbridge-demo-narration-guide.mp4 is an 87-second silent walkthrough with a visible pointer and captions. It follows the local synthetic workflow. Use it to rehearse your own explanation and record a fresh demonstration of the final hosted site. The public contest video requires the entrant’s explanation. The guide has no narration and has not been uploaded.

Approximate guide timings are 0–11 seconds for the board, 12–23 for the blocked match, 24–35 for the held lot, 36–46 for the simulated review, 47–58 for policy comparison, 59–72 for the scripted agent workbench and 73–87 for assessment and closing. The original 29-second preview is also available as a quick overview.

For a timed rehearsal script, see docs/NARRATION.md. The silent guide uses synthetic records and must not be submitted as an entrant-narrated video.


Before public hosting, review the Give Food attribution and API usage guidance in docs/FIELD-RESEARCH.md. The optional historical snapshot is CC BY 4.0. Give Food requests contact before launching a service using its data. No contact has been made.


## Optional Lebanon worksheet demonstration

Open Parcel worksheet and load the synthetic stock example. Calculate shortages to show the limiting item and target deficits. The WFP base recipe is editable and the stock example is fictional. Return to the allocation board to demonstrate the main agent workflow. See docs/LEBANON-WORKFLOW.md for source and limits.

## Whole-package draft

After calculating shortages, fill synthetic package sizes and calculate the pick list. Inspect overfill and remaining packages, then print or download the draft. The optional 2024 Islamic Relief Lebanon reference excludes oil measured in litres and the box. Its stock must be entered locally. The offline example runs with `node tools/plan-packages.mjs examples/package-plan.json`. The tool is prepared for reuse; any public sharing requires the owner's action. See docs/WHOLE-PACKAGE-PLAN.md.

## Receipt reconciliation demonstration

Open Receipt reconciliation and load the synthetic example. Enter a reported zero with a rejection reason, then add an unexpected pair and calculate. Show the blocked-pair warning and unreported quantities. Download JSON or CSV. The example is fictional and does not demonstrate a delivery. See docs/RECEIPT-RECONCILIATION.md.

## Local conformance evidence

The sponsor's checker passed the local scripted run after a landing-page fix. See docs/OFFICIAL-CHECK.md and evidence/official-stage1-local.json. Before relying on the entry, test the final public HTTPS URL with the sponsor checker. A real provider test needs your own authorized key and may incur charges. Neither was performed here.

## Optional shared-site demonstration

Open Import scenario, choose Try shared site capacity, validate and load. Review the two synthetic intake records, then show the shared 12-case limit across Harbor’s rice and bean requests. The draft proposes 20 of 28 requested cases. This example is simulated. See docs/SHARED-SITE-CAPACITY.md for reproducible comparisons and limitations. The silent narration guide predates this optional example.

## Optional site exchange demonstration

Open Exchange site requests, fill the synthetic example, validate, and expand the field changes. Apply to the local board after reviewing the replacement scope. A public demo board switches to local mode and resets intake reviews. Export a selected site to show the file excludes inventory. See docs/SITE-REQUEST-EXCHANGE.md. No external exchange has been performed.

## Live model option

Guided read-only routing is enabled in the live model settings. It asks the model to call the local question tool first for supported questions. If a provider rejects named tool selection, disable guidance to use automatic routing. A real hosted provider has not been verified. The local Qwen holdout is documented in docs/GUIDED-ROUTING.md.

## Baseline comparison

Open Compare allocation policies to show the baseline's range across receiver orders. The default synthetic baseline ranges from 76 to 104 cases; the proposal reaches 104. Avoid presenting the displayed-order difference as a general increase. See docs/BASELINE-ORDER.md.

## Optional reported-disposition demo

After calculating a synthetic receipt, open Reported disposition. Enter retained, returned and discarded quantities, select a discard reason, and review the unknown remainder. Download JSON and restore it against the same receipt. These entries are self-reported and do not establish safety or avoided waste.

## Optional request freshness demo

Open Exchange site requests and fill the synthetic example. Review the dates, confirm the request and validate. An expired review window prevents applying the packet. The board displays the recorded review dates. A public snapshot comparison is available under Import scenario. These examples do not establish actual receiver confirmation.
