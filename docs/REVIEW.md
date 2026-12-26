> Current conditional estimate is 7.94/10. Public stage one remains unverified. See JUDGE-AUDIT.md and the current judging/scorecard.json for the evidence and limits. Historical batches below preserve earlier estimates.

## First-use layout reassessment

The [viewport comparison](FIRST-USE-REVIEW.md) measured earlier metrics and proposal content on desktop. The mobile menu and guide shortcut passed keyboard checks and automated accessibility scans. Design moves from 8.00 to 8.25 as a subjective estimate. Mobile still requires scrolling to the proposal and independent usability remains unmeasured. The conditional mean is 8.00.

## Full-snapshot selection audit

The complete Give Food comparison found two changed request texts among 78 matched sites. The other 76 retained the same observation. This weakens the interpretation of the earlier selected 12-record sample. It does not measure field impact. The conditional estimate remains 7.94. See [Full-snapshot audit](FULL-SNAPSHOT-AUDIT.md).

# Review and evidence log

All scores are internal estimates using the official four equal criteria. The same author applied the PM, BA, QA, Dev and harsh Judge perspectives. No independent judge or user study took place. Stage-one public conformance remains pending.

| Checkpoint | Technology | Design | Impact | Idea | Mean |
|---|---:|---:|---:|---:|---:|
| Blind concept, before implementation | 5 | 5 | 7 | 7 | 6.00 |
| Working board and runtime, before review fixes | 7.5 | 7 | 6.5 | 8 | 7.25 |
| After evidence preview, peer consent, audit and responsive checks | 8 | 8 | 7 | 8.5 | 7.88 |
| After reference build and discovery generation | 8.25 | 8 | 7 | 8.5 | 7.94 |
| After transparent baseline comparison | 8.25 | 8 | 7.25 | 8.5 | 8.00 |
| After cross-origin consent test | 8.5 | 8 | 7.25 | 8.5 | 8.06 |
| After receiving-weekday constraint | 8.5 | 8 | 7.5 | 8.5 | 8.13 |
| After accessibility audit and contrast fix | 8.5 | 8.25 | 7.5 | 8.5 | 8.19 |

## First batch

PM narrowed the experience to a coordinator making one allocation proposal. BA identified reviewed intake, category, declared allergens and arrival shelf life as explicit constraints. Dev built the allocator and reference-runtime integration. QA covered invalid dates, quantities, scarcity and blocked matches. Judge found the board useful but questioned whether the agent interaction demonstrated anything beyond a scripted call.

The first working scenario produced 104 of 114 allocated cases. The bundled receiver is a separate network on the same origin. Runtime validation and browser execution succeeded locally. The result is conditional on a publicly accessible conforming release.

## Second batch

PM made the held-lot decision visible before review. BA added the receiver profile review and recorded its source. QA tested mobile, keyboard dismissal, peer consent, reset and runtime traces. Dev added a downloadable digest and maintained the original reference runtime unchanged. Judge still sees a scripted model, synthetic data and no measured stakeholder outcomes. The proposal is useful to inspect, but its impact is unproven.

## Third batch

Dev generated both networks, discovery files and action bridges with the reference builder. QA reran unit and browser tests including the actual exported digest. Judge raised technology by 0.25 for reproducible build checks. Design and impact remain unchanged because these changes provide no new user evidence. The root bridge shares no current session data. A host configuration step is required before publication.

## Fourth batch

Added a reproducible expiry-first baseline under the same compatibility constraints. The initial synthetic scenario allocates 76 cases with that ordering and 104 with the proposal. An automated test verifies both numbers. Judge increased impact by 0.25 for the inspectable comparison. It remains a synthetic example and does not establish real-world savings. No change to design or idea scores.

## Fifth batch

Added an exhaustive allocation oracle for 80 small synthetic instances. It checks the actual weighted objective against all feasible integer assignments. All 19 unit tests passed. This strengthens engineering confidence without changing the estimated score. It does not validate large-scale performance or real-world impact.

## Sixth batch

Added an explicit cross-origin consent dialog. A two-origin local browser test verified zero requests before consent and after refusal, followed by a successful approved receiver read. The test intercepts published metadata and uses a local CORS proxy. Technology increased by 0.25 for tested consent and interoperability. Public deployment and independent ownership remain unverified.

## Seventh batch

Added a local consent-based pilot notebook with timed attempts, bounded anonymous fields and JSON export. Unit and browser checks cover the recording flow. Impact remains 7.25 because no participant observations have been collected. The notebook and protocol make future evidence easier to collect.

## Eighth batch

Primary research on food rescue identified receiving schedules as a practical mismatch. Added a transit-adjusted weekday closure constraint, exposed it in receiver profiles, and verified the blocked and allowed cases. See PROBLEM-EVIDENCE.md for sources and limits. Impact rises to 7.5 for closer problem coverage. No field results have been collected.

## Ninth batch

Added a bounded hypothetical date search for blocked matches. Each candidate rechecks all constraints, including shelf life. Unit tests cover permanent blockers and the search horizon; browser checks verify a closure and the suggested date. The score remains 8.13 because the change has no independent user evidence.

## Tenth batch

Downloaded the CC BY 4.0 FoodGo test archive and verified its published checksum. A reproducible proxy benchmark uses 411 nonperishable order quantities in 35 scenarios with simulated constraints. Both policies allocated 723 units. The proposed weighted objective was higher in 12 scenarios and equal in 23. The evidence does not establish field impact, so the score remains 8.13. See benchmarks/ATTRIBUTION.md.

## Eleventh batch

The pinned axe-core audit found a serious contrast issue in the highlighted metric. The text was darkened and the audit rerun across five views. No violations were reported, with contrast checks still incomplete on some elements. Design rises to 8.25 for the verified correction. Manual assistive-technology review remains outstanding. See ACCESSIBILITY.md.

## Remaining gaps

- Technology 8.5 remains conditional on public hosting and full interoperability checks. The start-date specification was recovered and compared; normative text is unchanged in profile 0.3. Live provider inference was not tested. See SPEC-TRACE.md.
- Design 8.25 reflects local desktop and narrow viewport checks. Screen-reader and broader browser testing remain outstanding.
- Impact 7.5 reflects a specific operational problem and observable scenario, with a synthetic baseline comparison and no real organization data, pilot or measured time savings.
- Idea 8.5 reflects constrained allocation across a receiver interface. Related food discovery products exist, and the allocator is a known optimization method. Distinctiveness depends on the complete workflow.
- The target of 9.5 is unsupported by current evidence. A real pilot, independently hosted peer and verified public deployment would be the most useful next work. See BENCHMARKS.md for historical calibration and its disagreements.

## Verification

The local unit suite covers constraints, date math, allocation, randomized invariants, state, audit and both reference manifests. The browser smoke test exercises the actual UI and reference runtime, including the receiver bridge and mobile layout. These scripted checks do not constitute user feedback. See TEST-EVIDENCE.md for commands and scope.


## Twelfth batch

Retrieved the specification from public repository history at the contest opening and compared it with the pinned reference profile. Differences are editorial links, a version header and typographical fixes. This assumes the public repository history is complete. No score increase was awarded.

## Decision brief and model experiment

The brief ranks held lots by the additional allocation in a non-mutating simulated review. It links to the review dialog and provides a fallback when no holds remain. Unit checks cover ties and both fallback states. The local Chrome test opened the brief, scanned the board with axe and checked narrow layouts.

The offline SmolLM2 routing experiment matched four of six synthetic questions. It was rejected for product use. See LOCAL-MODEL-EVALUATION.md and evidence/local-model-routing.json. The fixture and local model experiment do not establish live provider reliability.

The harsh estimate remains 7.50/10 before and after this batch. The new brief improves access to an existing decision, while the model experiment identifies a failure. Neither adds evidence of real operational impact or public conformance. The same reviewer made both estimates.

## Local scenario import batch

Added a validated, local-only JSON import and editable input export. Imported lots begin pending and require local review. Explicit packaging and recall declarations block damaged, held and unknown records. Public actions reject local scenarios and the workbench is disabled. The input export resets review status on reimport.

The initial 320px maximum-size browser test found horizontal overflow with long labels. CSS wrapping and grid sizing fixed it. Chrome now passes the 12-lot, 8-receiver case, import validation, review, export and local network isolation. The unit suite passes 43 tests. Automated axe scans reported no violations in the tested views. See LOCAL-SCENARIOS.md for scope and source guidance.

Harsh score before and after remains 7.50/10 conditional on public conformance. Import makes the prototype usable with anonymized records and strengthens failure handling. It supplies no observed coordinator outcomes, independent deployment, or live model evidence. The same author assessed both checkpoints.

## Grounded question batch

Before this batch the estimate was 7.50. After the bounded question tool and source references were integrated into the reference network and verified in Chrome, the technology estimate moves from 7.50 to 7.75. Design stays 8.00, impact 6.50 and idea 8.00. The rounded mean is 7.56. This is the same author’s subjective assessment and is conditional on passing stage one.

The new tool answers from current records and clarifies unsupported patterns. The mock remains scripted, and no live model, public hosting or coordinator outcome was tested. The automated browser test verified a grounded response in the workbench and a read-only refusal in the local dialog. See GROUNDED-QUESTIONS.md.

## Paired study batch

Added a consent-based, counterbalanced synthetic task comparison using the actual board, with timed rounds, answer checks, early-stop recording, coaching flags and local session analysis. The browser test exercised both conditions, export and analysis. Unit tests verify the study keys and exclusion rules. No participant data were collected.

The estimated score remains 7.56/10. A measurement tool creates a route to evidence, but its existence does not establish impact. See PAIRED-STUDY.md for limitations.

## Split-host batch

The previous test intercepted metadata and proxied the receiver. The new test serves separate static copies on distinct loopback origins and uses the actual configured URLs without interception. It verified refusal, consent, receiver profile access and absence of credentials at the peer. The host configuration now accepts an independent peer URL and preserves unrelated agent names across repeated changes.

The technology estimate rises from 7.75 to 8.00 for the stronger local interoperability evidence. Design stays 8.00, impact 6.50 and idea 8.00. The mean is 7.625, rounded to 7.63. This is a subjective estimate by the same reviewer, conditional on stage-one conformance. Public HTTPS, independent operators and live inference remain unverified.

## Local model and recovery batch

The real local SmolLM2 trial returned no matching structured tool calls in ten synthetic cases. The model was rejected. The interface now withholds a live response without a successful local read and offers a prefilled local check. The browser fixture verified both the successful read path and the withheld-response recovery path. See [TOOL-CALLING-TRIAL.md](TOOL-CALLING-TRIAL.md).

Technology remains 8.00, design 8.00, impact 6.50 and idea 8.00, giving 7.63/10. The recovery guard reduces one failure mode. It cannot verify every claim in model prose or establish successful public inference. No new human evidence was collected.

## Study fairness and preflight batch

The manual condition previously presented a dense paragraph, which could disadvantage it. Version 2 uses structured record cards and offers the same rule reference in both conditions. Random session IDs prevent accidental duplicate pooling. Version 1 results must be kept separate. The browser test verified the updated study flow. An offline publication preflight also checks local manifests and network data. It is included for optional owner sharing and has not been publicly shared.

The estimate remains 7.63/10. These changes improve measurement quality and developer handoff. No participant observations or public adoption results are available.

## Independent checks and owner feedback

The proposal assessor now independently checks compatibility instead of calling the planner's function. Boundary and injected-invalid-proposal tests pass. The owner relayed comments from five real people and five simulated perspectives. Only the first five are qualitative human feedback. No timed study or operational outcomes were supplied. See FEEDBACK-RESPONSE.md.

The board now accounts for unassigned inventory, explains arrival-day closures, flags unassessed cross-contact, clarifies the policy trade-off and provides a draft pick list. Chrome verified focus return, narrow layouts and a one-page sample print. The pinned axe audit reported no violations in tested views, with manual assistive-technology review still pending. The estimate remains 7.63/10 because the new comments do not establish measured impact or public conformance.

## Flow diagram regression review

Before and after estimate 7.63/10 conditional on conformance. The fixed viewBox clipped large diagrams; the revised diagram uses bounded rows and scaled links. Full-size browser checks and geometry tests passed. This is a design reliability fix. Public conformance, live inference and measured impact remain unverified. No score increase awarded.

## Intake hold review

Before and after estimate 7.63/10 conditional on conformance. A pending lot with damaged packaging could previously be recommended for simulated review despite remaining ineligible. The brief now shows a hold when all pending lots have recorded hard blockers, and the dialog explains the hold. Unit and Chrome checks passed. No additional impact or public inference evidence was obtained.

## Cross-contact review

Before and after estimate 7.63/10 conditional on conformance. Matching previously considered declared allergens alone. Unknown or conflicting cross-contact records now block pairs with recorded exclusions. The independent checker, imports, audit and browser workflow were updated and tested. The rule depends on user records and does not certify safety. No real-world outcome or public inference evidence was added.

## Public label inspection review

Before and after estimate 7.63/10 conditional on conformance. The new offline inspection makes unsupported and missing catalogue tags visible. A historical public example demonstrates a trace outside the supported vocabulary. No current label, actual donation, independent operator result or real-world impact was verified. No score increase awarded.

## Independent throughput stress

Before and after estimate 7.63/10 conditional on conformance. Across 120 seeded synthetic scenarios both policies matched an independent maximum-flow throughput oracle. Coverage bands increased mean minimum receiver coverage from 29.4% to 37.1% in this suite. The oracle does not establish fairness or field outcomes, and its compatibility input uses the independent checker. No impact score increase awarded.

## Semantic audit verification

Before and after estimate 7.63/10 conditional on conformance. The CLI previously checked only the digest. It now checks recorded proposal consistency and rejects a deliberately overallocated file even with a recomputed digest. This strengthens the audit handoff and does not establish source authenticity, live inference or operational impact.

## Extracted integration recheck

Before and after estimate 7.63/10 conditional on conformance. The extracted release passed the local cross-origin, synthetic provider and automated accessibility tests. Public HTTPS, actual provider inference and independent operators remain unverified. A larger public model download stalled before any bytes arrived, so no result is claimed for that model.

## Expanded allergen vocabulary

Before and after estimate remains 7.63/10 conditional on conformance. Import, peer validation, label inspection, allocation and independent checks now support the FDA-inspired major allergen categories plus gluten. Wheat/gluten conflicts are conservatively blocked in either direction. Tests cover each category and unknown declarations. This broad vocabulary cannot represent all ingredients or sensitivities and does not certify safety. No field outcome was measured.



## Receiving hours batch

Before and after estimate remains 7.63/10 conditional on stage-one conformance. The planner now checks optional weekly receiving windows against a proposed local arrival time. Missing arrival times block when windows are specified. A synthetic example demonstrates an out-of-hours arrival and the next compatible day. Independent checks, import and export, peer profile validation and audit verification cover the new fields. Browser tests exercise the example and unit tests cover exact boundaries and invalid inputs. This improves schedule fidelity without establishing actual operator outcomes or real route feasibility.


## Public demand and judge audit

The pinned Give Food snapshot contains 12 historical request records, five with excess text. The inspector preserves the original lists and does not create allocations. Exact item codes now prevent broad-category substitutions when a receiver specifies accepted items. See FIELD-RESEARCH.md.

The judge audit reproduces the 7.625 conditional mean and records two agreements and one reversal against the Symfony podium, plus two agreements and one tie against the Descope podium. These known-label comparisons cannot establish predictive reliability. Stage one remains unverified. See JUDGE-AUDIT.md.


## Receiver handoff audit

A peer profile could previously replace restrictions without showing the differences from the current draft. The review now lists changed fields and lots that become eligible or ineligible. The latest applied profile retains this preview and its planning date in the exported audit. Previewing does not modify the draft. Tests exercise removal of allergen and closure restrictions and invalid profiles. This is a local review aid, and the receiver still needs to confirm the records. Estimate remains 7.63 conditional on conformance.

## Board hierarchy review

A rendered desktop screenshot showed the allocation map below the full remainder breakdown. The map now appears first, with a visible link to the unallocated and unfilled counts. The safety warning remains visible and its supporting detail can be expanded. Local browser checks cover navigation and accessibility. The design estimate remains 8.00 pending independent usability evidence.


## Live answer and shortage review

Before this batch the live path accepted model prose after any successful local read. The browser now suppresses live prose and computes the displayed answer from the original question and current records. A misleading provider fixture confirms the invented shipment claim stays hidden. Unsupported questions and missing reads offer local recovery.

The remainder panel now provides a group-level shortage certificate. Sixty seeded cases agree with exhaustive receiver subsets and a separate maximum-flow implementation. These checks share the compatibility interpretation. See SHORTAGE-AND-GROUNDING.md.

The conditional estimate moved from 7.63 to 7.69 after increasing technology from 8.00 to 8.25 for the tested live-answer boundary. Design remains 8.00, impact 6.50 and idea 8.00. Public conformance, live provider quality and operational outcomes remain unverified. The increment is a subjective estimate.


## Lebanon workflow and spreadsheet intake

The new spreadsheet intake accepts local CSV or tab-separated records, validates safety fields and starts all lots pending. Broad categories now cover additional shelf-stable products. Browser tests verify preview invalidation, local review and network isolation.

The parcel worksheet uses the published WFP Lebanon B2 base quantities as an editable reference. Its synthetic example reports five of ten target parcels possible by weight, with lentils limiting. The worksheet exports the inputs and calculated deficits with provenance labels. The recipe is real reference data, and the stock is fictional.

The impact estimate rises from 6.50 to 6.75 for the more specific workflow and usable local inputs. The conditional mean moves from 7.69 to 7.75. No observed time savings, deliveries, adoption or partner endorsement are established. This is a subjective increment. See LEBANON-WORKFLOW.md.

## Whole-package handoff and local model trial

The parcel worksheet now produces a whole-package draft pick list, including overfill and leftovers. An optional historical Lebanon tender reference supplies mass-labelled package sizes, with exclusions disclosed. An offline CLI uses the same calculation and exports a labelled CSV. The impact estimate moves from 6.75 to 7.00 for the specific handoff and reusable tool. This is a subjective potential-impact judgment. Public sharing, adoption and observed outcomes remain unverified.

A real Qwen local model selected the expected tools in 6 of 10 isolated tests. In the browser, one of three questions showed a model-triggered grounded display and two used explicitly labelled local recovery. All three displays matched the current synthetic records. Revised instructions shortened one path but did not improve the grounded-display count. Technology remains 8.25. Design remains 8.00 and idea 8.00. The conditional mean is 7.8125. See QWEN-BROWSER-TRIAL.md.

## Receipt reconciliation

The new local workflow compares reported receipts with a checked proposal. It distinguishes unknown from zero, records unexpected known-ID pairs and flags counts or recorded blockers for review. JSON and CSV retain the proposal digest and omit source names. Browser testing found and corrected a file-input overflow at 320 pixels.

The impact estimate moves from 7.00 to 7.25 for a usable path to measure discrepancies. No operational observations have been collected. The estimate remains subjective, and the records do not prove a delivery or causal impact. Technology, design and idea remain 8.25, 8.00 and 8.00. The conditional mean is 7.875. See RECEIPT-RECONCILIATION.md.

## Follow-up proposals and historical review

The receipt workflow now supports a separate supplemental proposal after shortfalls. Unfinished quantities remain reserved, rejected lots stay held and physical stock requires explicit confirmation. Historical review separates reported coverage from a projection that includes reservations and new proposals. A source study motivated showing receipt days separately from quantities.

The browser audit found a keyboard-inaccessible horizontal table at 320 pixels. The table region is now labelled and focusable. Automated tests exercise the accounting, date boundaries, rejection and export paths. No operational data or independent outcomes were obtained. The conditional score remains 7.88. See SUPPLEMENT-AND-HISTORY.md.

## Official local checker

The sponsor's checker exposed a P1 failure on the landing page. A usable agent entry and optional session-scoped key controls resolved it in the scripted local check. Browser tests cover saving, invalidating and forgetting the key. The checker skipped a real model request. Technology moves from 8.25 to 8.5, with design 8, impact 7.25 and idea 8. The conditional mean is 7.9375. The official gate remains undecided.

## Shared site limits

Before and after estimate remains 7.94/10 conditional on conformance. The planner now limits several item requests against one site capacity. Independent checks, receipts and follow-up proposals enforce the same limit. In 35 scenarios using FoodGo test quantities and invented constraints, 32 unconstrained proposals overbooked sites by 152 abstract units in total. The constrained proposals overbooked none and allocated 624 units versus 723. This is a simulation, not measured food rescue. See SHARED-SITE-CAPACITY.md.

## Offline site exchange

A site can now export its request lines and shared capacity without transferring inventory. The coordinator previews field changes and explicitly applies the request locally. A two-board synthetic test transfers zero inventory records and rejects extra inventory fields. No organization has used the flow. The conditional estimate remains 7.94/10 because field impact is unmeasured. See SITE-REQUEST-EXCHANGE.md.

## Guided routing

A real local Qwen trial compared six exploratory and six different holdout questions. On the holdout, guided routing produced six exact-question tool calls and automatic routing produced four. The app requires an exact successful read for guided display. Technology rises from 8.5 to 8.75 as a subjective estimate. Design, impact and idea remain 8, 7.25 and 8. The conditional mean is 8.00. See GUIDED-ROUTING.md for limitations.

## Site displacement review

Incoming site requests now show per-receiver changes before application. A synthetic scarce-stock case keeps the total at 10 while moving all 10 cases away from an existing receiver. The preview warns about the loss. Current intake status is used for the comparison, and demo-to-local review resets are shown separately. Local Chrome and unit checks passed. The impact estimate remains 7.25 because operational outcomes are unmeasured.

## Weight-report import

The published Feeding San Diego example report contains 142 readable transaction lines in the extracted text, including 57 dry, 70 refrigerated and 15 frozen. Its columns omit physical case size, expiry and allergen declarations. The new local conversion requires those fields from operator records and rejects cold and partial-case rows. A CLI and browser share the conversion. Tests cover malformed inputs and pending review. This source is an example report and does not establish operational impact. The conditional score remains 8.00.

## Exact allocation regression

A new independent enumeration exposed a priority case where the planner stopped at three cases although five could be served. The solver now maximizes feasible case count before selecting the best weighted policy value at that count. The policy comparison explains this choice. The audit covered 11,520 systematic tiny scenarios and 5,000 seeded scenarios, with 33,040 policy checks and no mismatches. The maximum-flow oracle now also accounts for shared site capacity. This is synthetic decision-quality evidence. The impact estimate remains 7.25 and the conditional mean remains 8.00. See EXACT-ALLOCATION-AUDIT.md.

## Unfilled-demand explanation

The owner’s relayed comments exposed a remaining first-read gap. The board now shows each unfilled receiver’s arrival day, recorded closures, blocked unassigned stock and compatible cases already proposed to named receivers. It distinguishes shared-site limits. The current draft shows Saturday arrival for Community Shelf, 8 excluded oat cases, 24 pending chickpea cases and 30 compatible cases proposed to Eastside Kitchen. Automated checks verify the explanation. No follow-up usability observation has been collected. See FEEDBACK-RESPONSE.md.
# Static deployment reassessment

The separate-host browser rehearsal now covers root and subdirectory hosting, plus the bundled receiver. It caught an incorrect displayed profile URL under a subdirectory. The corrected destination matches the stored source. All three local rehearsals passed, as did 183 unit tests, the browser accessibility suite and the sponsor's 28-check local scripted run. The score remains 7.94/10 conditional on public conformance. These checks do not establish public deployment, live-model reliability or operational impact. See [static hosting rehearsal](DEPLOYMENT-REHEARSAL.md).
