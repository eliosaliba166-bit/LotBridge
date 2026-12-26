# Incomplete weight-report worklist

Open **Import spreadsheet**, **Convert a weight report**, then **Check an incomplete report**. Paste a CSV or tab-separated table with `reference`, `storage`, `pounds` and optional `casePounds` columns. Use unique anonymous references. `DRY`, `REFRIG` and `FROZEN` are the supported storage labels. Use blank cells for unknown weights.

The worklist separates non-dry records, flags missing or invalid weights and identifies partial cases. A calculated case count is arithmetic from the supplied weights. A dry label does not establish shelf stability. The responsible operator must confirm storage, physical count, lot identity, dates and safety records.

Download the checklist for all rows. Prepare an intake template for a batch of up to 12 dry rows. Only the source reference and supplied weights are carried forward. Complete the blank fields from approved records before validating the normal intake form. The template cannot load as inventory while incomplete. Non-dry and partial-case rows remain on the checklist for the organization's separate process.

The same worklist runs offline with Node.js 22 or newer.

```sh
node tools/triage-report.mjs examples/incomplete-report.csv checklist
node tools/triage-report.mjs examples/incomplete-report.csv batch 1
```

Use `-` for standard input. The examples are synthetic. No report is uploaded, no safety decision is made and no shipments are proposed by this worklist.
