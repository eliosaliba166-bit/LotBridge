# Paired task study

Version 3 adds explicit cross-contact evidence to the manual cards and tests a documented cross-contact possibility in one case. Both conditions offer the same rule reference. Earlier versions used different case content or presentation and must be analyzed separately. A random per-session ID rejects duplicate imports and carries no participant identity.

Open Paired study from the workspace. This tool supports an owner-run comparison of one manual record review and the actual LotBridge board. No participants have been recruited and no genuine results exist.

## Procedure

1. Explain the synthetic task, obtain voluntary consent, and allow the participant to stop without penalty. Do not collect names or contact information.
2. Rotate sequences 1–4 across participants. Each sequence changes the order of the manual and tool conditions and assigns variants A and B. Record first-use, repeat or unknown experience.
3. Start timing only when the participant begins. The tool workspace preloads before timing. In both conditions the participant selects all recorded blockers and stops timing.
4. Record coaching and the observed outcome. If the participant stops, record that outcome. End the session early only if they consent to retaining the anonymous partial record. Unattempted rounds are marked not-run.
5. Download one JSON file per consenting participant. If consent is withdrawn, discard the session. Choose the exported files under Compare exported sessions to produce a local summary. Avoid duplicate files.

## Interpretation

The summary reports correct, incorrect, failed, stopped and unattempted rounds by mode, plus sequence and experience counts. It calculates the median within-session manual time minus tool time only for pairs with correct answers and no coaching. Positive values mean the tool was faster for those pairs. Review the excluded counts and sequence medians alongside the result. Excluding unsuccessful pairs can bias the time comparison.

The paired accuracy table shows both correct, manual only correct, LotBridge only correct and neither correct among sessions that attempted both rounds. It also shows the subset with no coaching and counts incomplete sessions separately. The full JSON includes elapsed-time medians by mode and observed outcome. These descriptive times include incorrect completed answers in the completed category. Stopped and failed attempts measure time until stopping, not time to successful completion.

The JSON also reports attempts, correct answers, stops or failures, and median elapsed time for each variant and mode. Inspect these counts alongside sequence counts to identify uneven coverage or differences in task difficulty. Unattempted rounds are excluded from these cells.

The two variants have different blockers and may differ in difficulty. Practice, order, observer behavior and the small convenience sample can affect results. Assignment is a rotation, not randomization. This study measures a narrow synthetic compatibility task. It cannot establish real food deliveries, adoption, safety or operational impact. The app cannot verify consent, observer timing or unique participants. No study results should be claimed until genuine observations are collected and reviewed.

## Method references

The [NIST usability testing overview](https://www.nist.gov/programs-projects/usability-testing) identifies task time, errors and successful completion as measures. The [CONSORT crossover extension](https://www.bmj.com/content/366/bmj.l4378) discusses within-participant comparisons and carryover. This lightweight usability exercise is not a randomized clinical trial and does not claim CONSORT compliance.
