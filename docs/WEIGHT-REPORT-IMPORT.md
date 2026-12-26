# Weight report import

For incomplete reports, use the [worklist](REPORT-WORKLIST.md) to identify missing fields and prepare up to 12 dry rows for review. It does not establish stock or safety.

The [Feeding San Diego example donation transaction report](https://feedingsandiego.org/wp-content/uploads/2024/04/Agencies-Pulling-Donation-Reports-in-MealConnect-EXAMPLE-REPORT.pdf) illustrates a report with a transaction reference, category, storage requirement and weight. It is labelled an example. It does not establish current stock, physical case size or food safety. LotBridge does not copy its rows or import that PDF directly.

An extraction of the example's storage column and adjacent pound values found 142 readable transaction lines. Of these, 57 were marked dry, 70 refrigerated and 15 frozen. A second count using the storage code and adjacent numeric value produced the same totals. The two gaps in the extracted line numbering occur at page boundaries. The header has no physical case weight, expiry or allergen declaration. Dry storage alone does not establish shelf stability. These counts describe the published example only, not a representative distribution or an outcome. The converter therefore requires additional operator-confirmed fields and blocks cold rows.

The conversion handles a manually completed CSV or tab-separated table. It supports dry, shelf-stable lots only. A coordinator must verify that each lot is shelf-stable and provide the physical lot ID, item identity, expiry, measured weight of one whole case and the safety declarations. A report category or storage code cannot establish these facts. Keep refrigerated and frozen items in the appropriate separate process.

## Use

1. Open **Import spreadsheet**, then **Convert a weight report**. Fill the synthetic example to inspect the headers.
2. Supply anonymized source references and complete the lot fields from approved records. Use `DRY` only for confirmed dry storage. The `pounds` and `casePounds` values must be positive decimal pounds with at most three decimal places. A row must divide into a whole number of cases exactly.
3. Use the same receiver table and safety values as the spreadsheet import. Review the conversion preview and load the local scenario. All lots start pending review and local records cannot be sent to agent network actions.
4. Review source records under your own procedures. A local review does not certify food safety or authorize shipment.

The required report headers are `reference`, `storage`, `pounds`, `casePounds`, `lotId`, `name`, `category`, `expires`, `allergens`, `packaging`, `recall`, `crossContact` and `crossContactAllergens`. `itemCode` is optional. The format accepts up to 12 lots. Unknown safety information must remain unknown. See [Lebanon workflow](LEBANON-WORKFLOW.md) for accepted values.

## Offline command

Run `node tools/convert-donations.mjs 2027-01-08 examples/donation-report.csv examples/donation-needs.tsv` from the project directory. The command writes a scenario JSON to standard output and errors to standard error. The example files are synthetic. It does not upload data.

## Evidence and limits

Tests cover decimal conversion, partial cases, cold storage, missing or invalid declarations, duplicate IDs, the command line and local-only pending intake. Browser checks cover the preview and rejection of a refrigerated row. The report format was inspected as an example only. Actual time savings, operator accuracy, adoption and delivery outcomes remain unmeasured. Uniform case weight is an operator assertion and may not apply to mixed or variable-weight cases.
