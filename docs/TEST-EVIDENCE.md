# Test evidence

## Case-weight comparison

The unit suite passed 208 tests. The new comparison preserves unknown weights and conserves cases and known grams under both policies. Browser checks exercise the download, edit invalidation and narrow layout. See [case-weight comparison](CASE-WEIGHT-COMPARISON.md) for assumptions. No field measurements were collected.

## Recipient proposal kind

The CLI tests pass valid local and synthetic controls, then reject a synthetic downgrade with a recomputed digest when `--require-local` is enabled. Chrome checks synthetic rejection and local acceptance through the receipt file input. A fabricated local record can still pass structural checks.

## Public example bridge

The browser suite exercises the action bridge across two loopback origins and checks that local edits do not change its published example. It also invokes the remote network and verifies a successful capacity tool call. Unit tests check the read-only catalog and independent snapshots. The test does not establish availability on public HTTPS or external adoption.

## Donation timing comparison

The full unit suite passed 177 tests. Date tests cover month-end and leap-year handling, exact boundaries, missing dates, unknown applicability and reversed handoffs. The local Chrome run checked the worksheet at 320px, result invalidation and an axe scan. These checks establish implementation behavior on synthetic inputs, not legal applicability or field impact.

## Review-contract batch

The full unit suite passed 174 tests. The local Chrome run passed with cross-origin and provider fixtures and axe checks. Review-contract tests cover missing attestations, omitted receiver windows and future-dated reviews. The actual CLI rejected altered synthetic exports even with recomputed digests. See [REVIEW-CONTRACT.md](REVIEW-CONTRACT.md). No field study or public deployment was performed.

## Local intake attestation

The local review form records a reference, date and reported lead checks. Unit tests reject missing, invalid and altered attestations and verify revocation. Chrome checks the required form, visible reference and narrow-screen accessibility. These checks do not verify a person's credentials or food safety. See INTAKE-ATTESTATION.md.

Checked locally on 24 December 2026.

- `npm test` passed 59 tests. Coverage includes invalid dates and quantities, evidence holds, allergen/category/shelf-life and receiving-weekday constraints and hypothetical date search, constrained allocation, priority, expiry preference, state changes, audit digest, randomized capacity invariants, exhaustive objective checks on 80 small instances, independent compatibility verification, reference kernel validation of both manifests, offline preflight failure cases and study duplicate rejection.
- The FoodGo proxy benchmark regenerates its recorded per-scenario report in the unit suite. It uses simulated policy fields.
- The pinned reference build_network.mjs generated both networks, discovery files and action bridges without errors. Its optional CRUSE UI warning is intentional. The root bridge shares no session actions; the receiver shares its public read profile.
- `node tests/browser.mjs` passed in isolated headless Chrome. It exercised the allocation board, exported JSON and independently recomputed digest, blocked pair inspection, evidence review, receiver consent and application, settings/reset, the reference runtime, receiver fetch and read_profile bridge, keyboard Escape and 390/320 px layouts. No uncaught browser exceptions were observed.
- The browser check also recorded a synthetic pilot attempt and verified export becomes available. This is a scripted test, not a participant observation.
- An optional axe-core audit found and verified a contrast fix. See ACCESSIBILITY.md for incomplete checks and scope.
- Screenshots in evidence/ were captured from the running local app. The desktop board and mobile image show the sandbox. The workbench image shows the scripted run.
- Default runtime responses are scripted. A local SmolLM2 tool-calling trial produced 0/10 matching calls and was rejected. See [TOOL-CALLING-TRIAL.md](TOOL-CALLING-TRIAL.md). No external provider, paid service, public deployment, real donor, receiver or human pilot was tested.
- The optional cross-origin browser test passed using two local origins, a CORS proxy and browser-intercepted network metadata. It verified zero peer requests before consent and after refusal, then a successful peer read after approval. Run with LOTBRIDGE_CROSS_ORIGIN=1. Independent public hosting and production authentication remain untested.
- The browser test requires Chrome and Node.js 22+. The default Chrome path is Windows-specific. Set CHROME_PATH to override it.

The JSON export is a draft snapshot. Its SHA-256 digest checks payload integrity after serialization and does not establish provenance or authenticity. The intake review control is a simulation.


Seven additional runtime-boundary tests exercise cycle and depth errors, call budgets, directional private-field filtering, router selection, peer policy, consent decisions and credential omission on public fetches. These are isolated unit checks, and do not prove full live-provider isolation.

The capacity preview, apply and undo were exercised in Chrome. The local HTTP fixture tests streamed tool arguments and missing-key refusal without contacting a real provider. Capacity overrides are included in the exported audit.

Run assessment now independently checks every lot–receiver pair, proposed quantities and source/receiver capacities. The browser test opens its result, and a unit test injects corrupted matches.

The coverage-policy solver matched an exhaustive objective oracle on 60 small instances. The policy benchmark reproduces the recorded comparison over 35 proxy scenarios. Browser checks cover switching policies at desktop and 320px width. An intercepted synthetic OpenAI-compatible endpoint exercises the full browser BYOK path with a separate local peer. The fixture used eight model requests and one peer consent prompt after redundant agent tools were removed. It verifies credential boundaries and input clearing, not live model quality. Set LOTBRIDGE_PROVIDER_FIXTURE=1 and LOTBRIDGE_CROSS_ORIGIN=1 to reproduce. The 26 peer HTTP requests include resources needed by the local action bridge.

The latest run passed 38 unit tests. Browser tests opened the new decision brief and passed the automated accessibility scans and narrow-screen checks. A separate offline model evaluation matched 4/6 fixed synthetic routes and was rejected for product use. See LOCAL-MODEL-EVALUATION.md.

## Local scenario verification

The local JSON import and editable input export were tested in Chrome. The 320px stress test covers 12 lots, 8 receivers and long unbroken labels. Unit tests cover atomic rejection, preserved record references, network action refusal, review reset on reimport, and blocking damaged or unknown packaging and held or unknown recall status. The suite now contains 43 passing tests. Automated axe scans also covered the import dialog and local board.

## Grounded questions

The current suite passes 45 tests. Chrome verified the question dialog, source references, read-only refusal and a grounded answer in the reference workbench. Axe reported no violations in the tested question dialog. The provider fixture remains synthetic.

## Paired study verification

The suite now passes 50 tests. Chrome exercised the paired study using scripted inputs, including the actual board, export and local analysis. Automated accessibility checks covered the setup page. No human observation occurred. See PAIRED-STUDY.md.

## Split-host verification

Two separate local static roots served the coordinator and receiver. The browser fetched actual receiver metadata, runtime, bridge and profile without request interception. Refusal generated no peer requests, and approval sent no authorization header or cookie. Run node tests/split-hosts.mjs with Chrome installed. Loopback HTTP and scripted inference remain limitations. Public HTTPS and independent operators are unverified.

The browser fixture also verified that a response without a local read is withheld, and that the prefilled local check works. This fixture is synthetic.

The feedback batch passed 60 unit tests. Chrome verified the sample one-page draft PDF, focus return, pending-lot wording, weekly schedules, inventory accounting, scenario import and narrow layouts. The pinned axe audit reported no violations in tested views. Screen-reader review remains pending.

The mixed-week benchmark reproduces its fixture and report in the unit suite. The browser verified filling and previewing the 12-lot, 8-receiver example. All 61 unit tests passed in this batch.

## Flow diagram regression

Replaced fixed-size diagram coordinates with row-based geometry for up to 12 lots and 8 receivers. Link widths share a common scale and stay within their source and receiver bars. Long display labels are shortened and retain full SVG titles. The local scenario now displays the diagram on desktop and retains the text list on phones.

The suite passes 63 tests. Chrome checked all 20 nodes and SVG text bounds for the full-size imported scenario, plus the existing mobile, keyboard, accessibility, import and study flows. Chrome required running outside the shell sandbox because its crash handler could not start there. These checks do not establish human usability or operational impact.

## Intake hold regression

The next-decision panel now excludes pending lots with recorded packaging or recall blockers from simulated review recommendations. If every pending lot is blocked, it shows a hold. The lot dialog disables marking a blocked pending lot reviewed and explains the blocker. Independent allocation checks continue to reject those records.

64 unit tests passed. Chrome verified the blocked-import dialog and the existing browser flows. This check uses synthetic records and does not validate food safety.

## Cross-contact verification

The planner and independent checker both reject unknown cross-contact information for receivers with recorded exclusions and reject matching documented possibilities. Legacy imports default to unknown. Unit tests cover round trips, inconsistent declarations and blocked pairs. Chrome verified the imported unknown case and the complete existing browser suite. All 67 unit tests passed. Benchmark cross-contact fields are synthetic assumptions.

## Public label inspection

The offline inspector was tested against selected historical Open Food Facts example fields and synthetic malformed or unsupported tags. Chrome verified the unsupported-trace warning. The inspector never changes the allocation or certifies a lot. The suite passed 69 tests. This is catalogue evidence, not a field pilot or current physical-label verification.

## Maximum-flow oracle

A deterministic 120-scenario stress suite compares both allocation policies and the expiry-first baseline with an independent maximum-flow implementation. All proposals passed the independent feasibility checker. Both policies reached the maximum in this synthetic suite. Expiry-first fell short by 193 cases across 11 scenarios. The suite and full report are reproducible. The oracle shares the checker’s compatibility rules, and the results do not establish real-world impact. The unit suite now passes 71 tests.

## Export verification

The offline CLI now validates recorded proposal constraints and counts after checking the digest. A real generated export passed. An overallocated export with a freshly recomputed digest failed with exit code 1. Unit tests also inject altered compatibility rows, source summaries, unfilled counts and version identifiers. This does not authenticate input records. All 73 tests passed.

## Extracted release integration recheck

The extracted release passed Chrome with the pinned axe-core 4.10.3 scan, synthetic provider transport and cross-origin consent fixture enabled. The fixture used eight model requests and one peer approval. The separate static-root test passed without request interception and observed no credentials or cookies at the peer. The axe report is in evidence/accessibility.json. Some checks were incomplete, including color contrast and ARIA in the allocation view. These are local automated results.

An earlier Qwen2.5 download attempt stalled. A later resumed download matched the publisher checksum and the local tool-calling and browser trials ran. See QWEN-BROWSER-TRIAL.md for the results and remaining uncertainty.

## Local demo preview

A silent browser screencast preview was generated locally with tools/record-demo.mjs. ffprobe reported H.264, 1280×800, 24 fps and 28.58 seconds. A contact sheet was inspected for the allocation, review, policy, workbench and assessment views. The preview has no narration and cannot satisfy the contest video requirement by itself. The owner must record their own explanation and verify the final hosted site.

The extended silent narration guide was generated from an isolated local browser with pointer interactions. ffprobe reported H.264, 1280×800, 24 fps and 87.29 seconds. Full video decoding passed and a contact sheet was inspected. It uses synthetic records and scripted inference. Owner narration and public recording remain pending.

## Receipt reconciliation

The unit suite passed 112 tests. Receipt tests cover digest and proposal validation, unknown versus zero, unexpected pairs, blocked reports, excess counts, invalid input and recomputed summaries. The isolated Chrome suite covered export, restore, stale results and invalid proposals. Axe reported no violations in the 320-pixel receipt view. A file-input overflow found in the first narrow-screen run was fixed and rechecked. These are synthetic tests and do not establish actual deliveries.

## Shared-site capacity

The unit suite checks a shared site limit against 48 exhaustive small cases, invalid inputs, audit verification, receipt overbooking and follow-up reservations. Chrome exercised the imported example at 320 pixels with the automated accessibility scan. The 35-scenario FoodGo quantity comparison uses synthetic site constraints. See SHARED-SITE-CAPACITY.md.

## Offline site request exchange

Unit tests exercise scoped export, rejection of extra fields and collisions, non-mutating preview, explicit replacement, local isolation and review reset. Chrome checks preview invalidation and export on the local board. The synthetic two-board benchmark is available as node benchmarks/site-handoff.mjs. These checks do not establish real adoption.

## Guided routing

The product holdout used a local Qwen model and six synthetic questions per mode. Guided mode made six exact-question tool calls, automatic mode four. Browser fixtures also verify that a mismatched question is withheld. The sponsor local scripted check passed. See GUIDED-ROUTING.md for scope and limitations.

## Baseline order audit

The 157-test suite passed. Chrome exercised the policy dialog and verified that the order-sensitivity explanation appeared. The benchmark reproduces all 24 receiver orders across 35 proxy scenarios. See BASELINE-ORDER.md. No field outcomes were measured.

## Reported disposition review

All 160 unit tests passed. Local Chrome checked reporting, overcount rejection, JSON export and restore. A 320-pixel file-input overflow was fixed and the browser test passed on rerun. The data is synthetic and no safety or waste-prevention outcome was verified.

## Receiver freshness

The 166-test suite passed after fixing a spreadsheet field mapping error. Local Chrome checked expired review rejection, dated handoff, and the historical comparison. The public comparison uses pinned source records. It does not validate current needs or field impact.

## Local request review

The extracted release passed 167 unit tests and the local Chrome smoke test. Tests cover missing request dates, independent checks, preview without mutation, expiry, export and browser invalidation after edits. A reproducibility test caught a missing date in the mixed-week generator; the generator was updated and the full suite rerun. These are software checks with synthetic records. No field use or measured impact was established.

## Site suitability follow-up

The source suite passed 170 tests. Chrome checked local report creation, overcount rejection, restore and 320-pixel layout. The first run caught an overflowing file input, which was fixed and retested. Reports remain unverified site assertions. No participants or real outcomes were collected. See SUITABILITY-FOLLOW-UP.md.
