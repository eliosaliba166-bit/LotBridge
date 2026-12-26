# Judge reliability audit

## 26 December peer constraint and podium audit

An adversarial test showed that receiver profiles with unknown fields could be accepted while those fields were discarded. A peer could therefore appear to remove a restriction. The validator now rejects unsupported fields before preview or application. Tests cover site capacity, a review window and unknown restrictions. The fix has local evidence only.

The [detailed podium audit](PODIUM-EVIDENCE-AUDIT.md) checks the published award labels and separates official Symfony ballot points from our estimates. The current estimate stays 7.94 conditional on conformance. A validator correction does not add observed outcomes or demonstrate that judges will prefer the project.

## Record-name routing correction

Three new regression tests initially failed. Substring matching could confuse a receiver named Rice House with a Rice lot, or match Rice inside price. Identical names also produced an unsupported pair answer. Whole-name matching now prefers the longer name and asks for clarification on overlapping records. Short or plain-word IDs require a record label. Tests also cover Arabic word boundaries.

The same author reviewed the change. It improves recorded-answer reliability for these cases. The conditional score remains 8.00 because there is no new independent usability or operational outcome evidence.

## Imported-draft guide

The imported workflow previously disabled the entire workbench. A deterministic local guide now reads recorded facts and previews hypothetical receiver demand without model or network calls. The public network remains isolated from imported records.

The PM identified the gap between the synthetic demonstration and actual imported work. The BA limited the guide to read-only questions and previews. Dev reused the existing constraint functions. QA tested input boundaries, draft immutability and the browser flow. The judge retains 8.00 overall. The change improves local usefulness without establishing field outcomes or live model reliability.

## Reusable quantity checker

The official impact criterion asks about tools built and shared with the community. A standalone MIT-licensed quantity checker now accepts generic allocation files and current LotBridge exports. Its tests cover real app exports, tampered digests, shared-site limits and CLI errors. The tool is prepared locally for reuse. No publication or adoption has occurred.

The judge retains impact at 7.25 and the conditional mean at 8.00. A reusable artifact improves readiness, but the community-sharing and outcome evidence remain missing. The checker verifies quantities only.

## Independent partner-check review

The sponsor's pinned partner checker accepted the local public files and action bridge from a simulated caller origin. It also listed the bundled receiver's loopback address. Hosting requires configuring a copy with the actual receiver address and checking the deployed site. The new evidence verifier binds the checker output to the release fingerprint and rejects stale, modified and incomplete reports. These checks provide no public-host or field-outcome evidence. The conditional score remains 8.00.

## Case-weight comparison review

Before and after estimates remain technology 8.50, design 8.25, impact 7.25 and idea 8.00, for a conditional mean of 8.00. The same author performed both assessments. These are subjective estimates.

The PM identified a practical ambiguity in comparing differently sized cases. The BA specified gross kilograms per whole case and explicit unknown quantities. The developer added a read-only comparison and local download. QA checked decimal boundaries, conservation, invalid input, edits, download and narrow layout. An initial automated accessibility scan caught a small disclosure target and the CSS was corrected.

The judge gives no impact increase for this change. Entered weights are unverified, cases must be uniform within a lot, and the tool does not optimize by weight. No coordinator outcome or public conformance decision was collected.

The [criterion rationale](../judging/criterion-rationale.json) records current supporting files and counterevidence. The audit rejects stale score rationales and missing cited files. It cannot assess the truth or strength of the explanations.

The recipient can now require a current local proposal in the CLI and receipt screen. Tests cover a synthetic downgrade with a recomputed digest. This checks the declared kind and record contract, and cannot authenticate a source. The conditional score remains 8.00.

For this batch, PM reviewed the receiving handoff, BA specified the expected kind, Dev added the optional check, and QA exercised the CLI and browser. The same author performed these reviews. The judge retained technology 8.5, design 8.25, impact 7.25 and idea 8.0 before and after. No independent field outcome or public conformance decision was added.

## Local model stress recheck

The [ten-question browser stress run](../evidence/qwen-routing-stress.json) recorded five automatic displays and five local recoveries, with two exact-question tool calls. Guided routing recorded ten displays and ten exact-question calls. The displayed answers matched local records in both modes. These are author-designed synthetic cases on one local model. The application selects the guided tool, and public deployment and hosted-provider behavior remain unverified. The conditional estimate stays 8.00.

## Paired-study comparability recheck

The manual study cards omitted cross-contact evidence while the workspace could use it. Version 3 exposes the same recorded evidence in both conditions and adds a cross-contact blocker case. Earlier study versions cannot be pooled. The unit and browser checks verify the revised fixture and flow. No participants have completed this study, so impact remains 7.25 and the conditional mean remains 8.00.

## Schedule-answer recheck

An audit found that a question about whether a receiver was closed could previously receive an unrelated statement about unfilled demand. The resolver now reports the recorded arrival schedule and asks for clarification on unsupported dates. It also names recorded hold blockers and competing allocations. Unit and browser checks cover the revised paths. The conditional estimate stays 8.00. This correction supports reliability, with no new field or independent usability evidence.

The [full-snapshot audit](FULL-SNAPSHOT-AUDIT.md) checks the selection effect in the earlier 12-record inspection. Two of 78 matched sites had changed text and 76 retained the same observation. The result weakens any general claim based on the selected 2-of-9 comparison. It provides no measured operational benefit, so the impact estimate stays at 7.25.

The previous internal estimate was 8.00/10 conditional on public conformance. Technology is 8.50, design 8.25, impact 7.25 and idea 8.00. The [first-use review](FIRST-USE-REVIEW.md) supports a modest design increase through measured layout changes and keyboard checks. Independent usability and impact remain unverified. The [release evidence binding](EVIDENCE-BINDING.md) checks the exact release fingerprint and recorded local test artifacts. An internal scorecard cannot certify the official gate. Hashes detect changes and do not authenticate their author.

## Coordinator review reassessment

The [2024 study](https://ryanzshi.github.io/assets/papers/WWW-24.pdf) describes experienced staff handling matching and discusses participatory approaches. It challenges the value of automatic matching alone. The new [coordinator review](COORDINATOR-REVIEW.md) allows constrained changes and exports the reason separately. The local browser test and [synthetic rehearsal](../evidence/coordinator-review-rehearsal.json) verify the flow. They do not establish adoption or time saved.

| Perspective | Finding |
|---|---|
| PM | A coordinator can preserve a judgment about compatible assignments. Whether this is a priority for operators remains unknown. |
| BA | A reviewed draft may trade throughput for a preference or hold. The original board remains visible and unchanged. |
| Dev | The verifier recomputes the automatic policy and checks reviewed compatibility and capacity. |
| QA | Local checks cover invalid counts, blocked pairs, overbooking, missing review metadata and stale downloads. Browser checks cover the review at narrow width. |
| Judge | Keep the conditional estimate at 7.94. The workflow answers a control concern, while impact, independent usability and public conformance remain unverified. |

These perspectives come from the same author. No independent judge or coordinator has evaluated this change.

The optional [Lebanon timing comparison](LEBANON-WORKFLOW.md) adds a source-linked planning check. It has local tests and no observed operator outcomes. It does not raise the impact estimate or establish legal compliance.

## Current review-contract batch

The earlier review-contract batch had a conditional estimate of 7.94/10 from technology 8.50, design 8.00, potential impact 7.25 and idea 8.00. The technology estimate recovered part of the earlier deduction after the [CLI and contract checks](REVIEW-CONTRACT.md). Public conformance and field impact remain unverified. The historical calculations below record prior assessments.

The [official rubric](https://cognizant-agenticweb.devpost.com/rules) first applies a pass/fail conformance gate, then weights technology, design, potential impact and idea equally. The internal 0–10 scale is our own. The organizers have not supplied numerical anchors for it.

## Reproduce the arithmetic

Run `node judging/audit.mjs`. The scorecard records the evidence links and limitations. The current conditional mean is 7.9375, displayed as 7.94. Stage one remains unverified by the organizer, so the audit returns no eligible score. The tool checks arithmetic and bound local evidence. It cannot establish evidence quality or predict judges' decisions.

Reducing any one criterion by one point reduces the mean to 7.75. Doubling technology yields 8.10, design 8.05, impact 7.85 and idea 8.00. These alternative weights do not replace the official equal weights.

## Historical calibration

| Published event | Pairwise agreements | Disagreements | Internal ties |
|---|---:|---:|---:|
| Symfony AI & MCP 2026 | 2 | 1 | 0 |
| Descope purposeful agent 2025 | 2 | 0 | 1 |

The Symfony jury placed Alone-No-More above Draw It If You Can. Our estimates reverse that pair. Descope's second and third places tie under our estimates. Symfony published ballot totals of 34, 32 and 30. Descope published placements without numerical scores. Neither event used this contest's rubric.

These are six dependent comparisons from two events, with placements already known to the scorer. They provide a check on disagreement, not an estimate of predictive accuracy. The products were not independently tested in their judging environments. We cannot infer that LotBridge would outrank them.

The audit also varies the current estimate by an assumed ±0.5 and historical estimates by an assumed ±1.0. These are arbitrary stress settings, not confidence intervals. The ranges overlap for all three Descope projects. The apparent 0.25-point lead over FutureCommit is fragile under this check. Run the audit to inspect every comparison.

## Evidence review

The [incomplete report worklist](REPORT-WORKLIST.md) addresses a practical intake gap identified in the [impact research](IMPACT-RESEARCH.md). Its tests demonstrate handling of missing and partial weights. No operational use or measured time savings have been established, so impact remains 7.25.

The official impact criterion also asks whether tools built by the team were shared with the community. This release has local reusable tools, but no public sharing or adoption was verified. The owner's constraints prohibit publishing. The impact estimate remains 7.25. Local intake attestations improve traceability without establishing real-world outcomes. See [intake attestation](INTAKE-ATTESTATION.md).

- Technology rests on local runtime, test and interoperability evidence. Public conformance and live inference remain unverified.
- Design rests on the working local interface, automated accessibility checks and informal comments relayed by the owner. No independent structured usability study was completed.
- Impact rests on a defined audience, source research and synthetic or proxy tests. No observed operational outcomes or publicly shared community tools are established.
- Idea reflects the combination of receiver profiles and reviewable proposals. Food Rescue Robot and other systems are direct precedents. Novelty remains subjective.

PM, BA, QA, Dev and Judge are perspectives applied by the same author. They are not independent judges. A second qualified reviewer using blinded product evidence and the official rubric would be needed to assess inter-rater reliability. No such review has been collected.

The [calibration procedure](JUDGE-CALIBRATION.md) and `judging/calibrate.mjs` can quantify disagreements if independent reviews are collected. The [podium comparison](PODIUM-COMPARISON.md) distinguishes published places from internal estimates.

## Sponsor checker reassessment

The initial official local check failed P1 because the landing page did not expose a usable visitor-key entry point. The corrected page passed the sponsor's scripted local check. Technology moves from 8.25 to 8.5 as a subjective assessment of the demonstrated integration. The real-model check was skipped and public HTTPS deployment remains untested. Design, impact and idea stay unchanged. See [official local check](OFFICIAL-CHECK.md).

## Shared-capacity reassessment

The shared-site feature prevents a concrete feasibility error in local tests. The impact score remains 7.25 because simulated constraints do not demonstrate field outcomes or adoption. Technology and design scores remain unchanged after the local browser and independent checks. The conditional mean remains 7.9375. No independent judge has scored this version.

## Offline exchange reassessment

A local two-board handoff and browser checks demonstrate scoped request transfer and review. No external interoperability or adoption study has been completed. The impact estimate remains 7.25 and the conditional mean remains 7.9375. The file is unsigned, and user-entered text can still contain sensitive data.

## Guided routing reassessment

Technology moves from 8.5 to 8.75 as a subjective estimate after a real local model holdout. Guided mode produced six exact-question calls on six synthetic questions. Automatic mode produced four exact-question calls and five displayed answers. Guidance is application-directed, and the sample is small. The conditional mean is 8.00. Impact remains 7.25. See GUIDED-ROUTING.md. The public conformance decision remains unverified.

## Site displacement reassessment

A site request can move cases away from another receiver while leaving the total unchanged. The preview now shows these losses before applying. The synthetic displacement and browser checks passed. No field outcome was measured, so the impact estimate remains 7.25.

## Weight-report reassessment

A public example report supports the need to distinguish storage and weight from physical case counts. The conversion requires explicit supplemental lot fields and preserves pending intake. Synthetic tests and an example schema audit establish behavior, with no field study or time saving measured. Impact remains 7.25.

## Allocation regression reassessment

Independent enumeration found a three-versus-five case failure in a synthetic priority scenario. The solver now maximizes throughput before applying the weighted policy. The systematic and seeded audits pass 33,040 policy checks. Throughput can trade off against an individual receiver’s priority, so the comparison remains visible. No observed field outcome supports an impact score increase. See EXACT-ALLOCATION-AUDIT.md.

## Relayed feedback trace

The five owner-relayed comments are qualitative evidence. The unfilled-demand card now shows the recorded arrival, blocked stock and named competing allocations directly. Keyboard and narrow-screen checks pass locally; manual screen-reader and follow-up user checks remain missing. The design and impact estimates remain 8.00 and 7.25. No causal outcome is claimed.

## Baseline order audit

The default synthetic board's simple baseline ranges from 76 to 104 cases across all six receiver orders. The proposal also reaches 104. The policy dialog now exposes this range and the priority-weighted range. In the FoodGo quantity proxy, the baseline total changes with order in 22 of 35 scenarios. The proposal matches the best baseline total in all 35. These results weaken any claim of a throughput advantage on these examples. Impact remains 7.25 and the conditional mean remains 8.00. See [baseline order sensitivity](BASELINE-ORDER.md).

## Reported disposition review

The Seattle assessment recommends measuring net donations and waste. A local report now separates reported retained, returned, discarded and unknown quantities after receipt. The browser checks overcounts, export and restoration. The first narrow-screen run exposed file-input overflow, which was corrected and retested. No field observations were collected. The impact estimate remains 7.25 and the conditional mean remains 8.00. See REPORTED-DISPOSITION.md.

## Receiver freshness review

Two pinned public Give Food snapshots yielded two changed request texts among nine matched records in a selected sample of twelve. Three lacked an earlier match. Site handoffs now require a recorded review window covering arrival, with an explicit operator confirmation. Dated requests are checked by both planner and independent verifier. Undated legacy scenarios remain usable and are labelled. No actual receiver confirmation or operational outcome was observed. Impact remains 7.25 and the conditional mean remains 8.00. See REQUEST-FRESHNESS.md.

## Local request hold reassessment

Local imports now hold undated receiver requests. A local review form previews allocation changes before recording dates. Both the planner and independent checker enforce the hold, and browser tests cover expiry and preview invalidation. This closes a workflow gap. The dates remain unverified operator assertions. There is still no measured field outcome, so impact remains 7.25 and the conditional mean remains 8.00. See REQUEST-FRESHNESS.md and DATA-GAPS.md.

## Suitability follow-up reassessment

The optional follow-up records reported suitability and barriers, retaining unknown counts. Tests cover overcounts, restore and narrow-screen layout. It provides a way to collect evidence. No site reports or measured outcomes were collected, so impact remains 7.25 and the conditional mean remains 8.00. See SUITABILITY-FOLLOW-UP.md.

## Paired outcome audit

The study analysis now shows paired correctness for all attempts and the uncoached subset, with incomplete sessions counted separately. A malformed import clears the previous analysis. Time medians by outcome are available in the JSON. This reduces the risk of interpreting successful-pair timing without seeing failures. No participant data has been collected. Impact remains 7.25 and the conditional mean remains 8.00.

## Podium display audit

The owner comparison still displayed the earlier 7.94 estimate and omitted the 2026 Symfony comparison. It now matches the current 8.00 scorecard and displays published ballot points separately from our estimates. A regression test checks every displayed placement and estimated mean against the scorecard. This checks transcription and arithmetic, not the validity of the subjective scores.

## Agent capacity preview reassessment

The network now offers a bounded, read-only capacity preview. The browser checks the unchanged board and rejects mismatched tool arguments. In three author-designed local Qwen requests, automatic mode withheld all three displays, while named guidance produced three exact calls and matching displays. Guidance supplies the tool choice. This improves the demonstrated agent workflow and exposes a routing limitation. No field outcomes or public deployment were verified, so the conditional estimate remains 8.00. See AGENT-CAPACITY.md.

The public bridge now exposes three read-only actions for the bundled example. A two-origin loopback test confirmed that local edits do not alter its responses and invoked the remote agent network through the bridge. Independent public hosting and real usage remain unverified. The estimate is unchanged.

## First-use metric wording reassessment

The board previously called all recorded inventory available while one lot awaited review. The cards now distinguish proposed coverage, proposed cases and recorded inventory, including its pending quantity. Scripted browser checks cover the first screen. This improves clarity without establishing field impact. Impact remains 7.25 and the conditional mean remains 8.00. See FIRST-USE-REVIEW.md.

## Intake queue comparison reassessment

The decision trace now compares hypothetical intake checks individually and together, including changed receiver totals and recorded blockers. The comparison leaves the board unchanged and warns that individual gains can overlap. Unit and browser checks cover the synthetic workflow. This is decision support and supplies no evidence that an actual lead completed a review or that a receiver benefited. Impact remains 7.25 and the conditional mean remains 8.00. See INTAKE-QUEUE.md.

## Competitor and import reassessment

A closer public description of food rescue coordination reduced the idea estimate from 8.00 to 7.75. The local weight-report import now blocks repeated source line references and lot IDs, with browser and CLI coverage. It cannot detect separate reimports or distinct IDs for the same physical stock. Technology remains 8.50, design 8.25 and impact 7.25. The conditional mean is 7.9375, displayed as 7.94. See COMPETITOR-RECHECK.md.
