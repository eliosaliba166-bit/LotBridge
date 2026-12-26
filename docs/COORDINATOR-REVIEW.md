# Coordinator review

The automatic proposal uses the recorded constraints and a weighted policy. A coordinator can review compatible assignments, change case counts and preview the resulting receiver and lot changes. The original board stays unchanged. The separate downloaded draft records an anonymous reference, a reason and the automatic and reviewed totals.

The review cannot change a blocked pair, exceed a lot or receiver limit, or exceed shared site capacity. It may deliberately propose fewer cases. It does not establish that the reviewer has authority, that preferences are current, or that food is safe. The file is an unsigned local assertion. A qualified person must check the underlying records and decide what happens next.

## Try it

1. Open **Review allocation** on the allocation board.
2. In the synthetic example, change L-105 for R-02 from 30 to 27 and for R-03 from 6 to 9. Choose a reason and enter an anonymous reference.
3. Preview the changes and download the reviewed draft. Open it in Receipt reconciliation or run `node verify-audit.mjs PATH_TO_JSON`.
4. Edit a count after preview to see the download disappear until you preview again. Try exceeding a shared limit to see the check reject it.

The verifier recomputes the automatic policy. An altered allocation needs a matching review record and still has to pass independent compatibility and capacity checks. A digest detects changes relative to the supplied file and does not authenticate the reviewer. Reviewed files cannot be reviewed again through this flow. Make a fresh proposal to revise further.

The preview shows unassigned stock, changes in receiver coverage and any loss for a highest-priority receiver. These values describe proposals and do not establish deliveries.

Run `node benchmarks/coordinator-perturbations.mjs` to check 498 constructed edits against a separate feasibility oracle across the default and shared-site examples and both policies. The [saved report](../benchmarks/coordinator-perturbations.json) records disagreements. Add `--write` to regenerate it. The oracle uses the independent pair checker and separate aggregate capacity accounting. The test does not measure real decisions.

Run `node tools/coordinator-review-rehearsal.mjs` for the synthetic example and `node verify-audit.mjs evidence/coordinator-reviewed-example.json` to verify the saved export. Add `--write` to the rehearsal command to regenerate its two evidence files. The [rehearsal report](../evidence/coordinator-review-rehearsal.json) contains no observed coordinator decisions.

## Research and limits

The [2024 WWW food-rescue study](https://ryanzshi.github.io/assets/papers/WWW-24.pdf) describes experienced staff doing matching and discusses participatory decision support. This is a reason to preserve coordinator control. It does not demonstrate that coordinators need or prefer this implementation. The feature has local unit and browser checks. No operational outcome or adoption has been measured.
