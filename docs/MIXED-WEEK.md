# Larger mixed-week example

The second scenario contains 12 synthetic lots and 8 receivers. It aggregates the 411 nonperishable FoodGo test-order quantities into 12 groups. The 854 source units are abstract quantities, not verified food cases. Lot names, categories, dates, allergens, packaging, recalls, receiver requirements and review outcomes are simulated. See [FoodGo attribution](../benchmarks/ATTRIBUTION.md).

Run `node benchmarks/mixed-week.mjs` from the release root to reproduce the report. `--write` regenerates the example and report. The benchmark simulates reviews for all but two lots. Damaged packaging, unknown packaging and held or unknown recalls remain blockers. All three plans pass the independent proposal checks.

The recorded run allocated 383 of 805 requested abstract units under the priority policy, coverage policy and simple baseline. Coverage changes the distribution across receivers. The example offers no evidence of increased throughput, actual shipments or field impact. Per-receiver results and source group counts are in [mixed-week-results.json](../benchmarks/mixed-week-results.json).

In the board, choose Import scenario, Fill with mixed-week example, then Validate and preview. Imports always start pending. The benchmark's simulated reviews are not applied to imported records. Review status changes in the local draft do not certify safety.
