# Allocation quantity checker

This standalone Node.js 22+ tool checks inventory, receiver and shared-site quantities. It can read a current LotBridge export or a small JSON file from another workflow. It has no package dependencies or network requests.

Run it from this directory.

```sh
node verify-quantities.mjs example.json
node verify-quantities.mjs --require-digest PATH_TO_LOTBRIDGE_EXPORT.json
```

Use `-` to read JSON from standard input. Exit 0 means the quantity checks passed, 1 means the input or checks failed, and 2 means the command arguments were invalid. The JSON result lists up to 100 issues and the full issue count.

The example uses `allocation-quantities/1` with inventory and receivers containing an ID and a whole case count. Receivers may share a `siteId` and must then agree on `siteCapacity`. Allocations name a lot and receiver and specify a positive case count. Optional `unfilled` rows contain the remaining cases for every receiver. IDs must contain 1–32 letters, digits, underscores or hyphens and start with a letter or digit. Counts range from 0 to 100,000. The checker accepts up to 100 inventory and receiver records, 10,000 allocations and 2 MiB of JSON.

For a LotBridge `lotbridge-draft/2` envelope, the checker also compares the SHA-256 digest of the serialized audit. `--require-digest` rejects the generic format. The digest detects a changed record when the expected digest is trusted. A person can recompute it after editing.

This tool does not check food safety, eligibility, compatibility, time windows, source authenticity or authorization. Use LotBridge's full `verify-audit.mjs` for its additional recorded-rule checks and a qualified human review for release decisions. A pass only covers the quantities described above.

The tool and example are MIT licensed. Keep [LICENSE.txt](LICENSE.txt) with copies. This package is prepared for reuse and has not been published or independently adopted.
