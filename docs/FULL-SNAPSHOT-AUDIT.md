# Give Food rolling-snapshot audit

The earlier 12-record inspection was selected from the beginning of the feed. To check selection effects, this audit uses every record from the two pinned [Give Food](https://github.com/givefood/data) snapshots on [23 December](https://github.com/givefood/data/blob/7792a8e46edd10d98d80e1d9571c88ab1e04545a/needs.json) and [24 December](https://github.com/givefood/data/blob/f9373ed80d7eb0f1e8ff11d0ab977714bd5d1005/needs.json). The repository is [CC BY 4.0](https://github.com/givefood/data/blob/f9373ed80d7eb0f1e8ff11d0ab977714bd5d1005/LICENSE).

The adaptation retains site slugs, source record IDs, observation timestamps and SHA-256 hashes of the request text. It omits free text, names and other source fields. Excess text is hashed as JSON so null remains distinct from an empty string. The source file hashes and commit IDs are recorded in the audit script and derived dataset.

Each snapshot contains 100 records. Deduplication selects the latest observation for each site, yielding 82 earlier and 81 later sites. Of 78 matched sites, 76 retained the same observation and two had a newer observation with changed request text. Three later sites lacked an earlier match. There were no conflicting timestamps or regressions in the matched sample.

This is a comparison of rolling feeds, not a representative survey or a measured rate of changing needs. The earlier 2-of-9 result applied to a selected subset and cannot be generalized. Text changes may reflect editing or collection behavior. Unmatched sites have unknown history. The feed does not verify current demand, stock, safety, deliveries or Lebanon-specific conditions.

Run `node benchmarks/givefood-snapshot-audit.mjs` to reproduce the [report](../benchmarks/givefood-snapshot-results.json). To rebuild the derived data, download the two pinned raw files separately and run `node benchmarks/givefood-snapshot-audit.mjs --import CURRENT_JSON PREVIOUS_JSON`. The importer rejects files whose hashes do not match the pins. Run with `--report` to regenerate the report.
