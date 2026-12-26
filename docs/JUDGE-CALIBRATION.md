# Independent judge calibration

The existing scorecard is one author's estimate. The calibration tool can measure disagreement between independently recorded reviews. It does not make reviewers independent or verify their evidence.

The current [criterion rationale](../judging/criterion-rationale.json) records supporting files and counterevidence for each estimate. `node judging/audit.mjs` checks that the estimates match the scorecard and the cited files exist. It cannot determine whether the assessment is persuasive or independently verify the claims. Review the supporting files and limits before changing a score.

## Procedure

1. Give each reviewer the same fixed release, demo and evidence packet. Assign random case IDs and keep the mapping separately. Hide project names and previous placements where feasible. Record unavoidable clues.
2. Ask each reviewer to assess the conformance gate first as pass, fail or unverified, then score the four criteria separately from 0 to 10. Use null for an unscored review. Use the same anchors for all cases. A 5 means a partial demonstration, an 8 means a coherent demonstrated solution with material limits, and a 10 requires exceptional evidence across the criterion. These anchors are internal.
3. Collect reviews before discussing them. Use pseudonymous reviewer IDs. Record four anonymous evidence reference IDs for each scored review and retain the supporting notes separately. Avoid names and personal data.
4. Copy the template to a local file. Add one rating per case and reviewer. Each rating has caseId, reviewerId, gate, scores and evidence. The scores and evidence arrays follow the criteria order. For an unscored review set scores to null.
5. Run `node judging/calibrate.mjs path-to-ratings.json`. The output reports shared cases, gate disagreements, mean absolute differences, signed criterion differences and ranking agreement on jointly passing cases.

Signed differences are the first listed reviewer's score minus the second's. Score differences include scored reviews regardless of gate status and remain conditional. Ranking pairs use only cases both reviewers passed. Ties are reported separately. A small sample cannot establish predictive reliability. Review the underlying disagreements before revising the product or scorecard.

The tool supports up to 200 cases and 12 reviewers. The template contains no collected ratings. Automated test fixtures exercise the calculations and do not represent independent judging.
