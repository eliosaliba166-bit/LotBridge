# Receipt reconciliation

The local reconciliation page compares a saved LotBridge proposal with quantities someone reports receiving. It keeps an unknown quantity separate from a reported zero. It accepts unexpected pairs using IDs already in the proposal and flags reported quantities that exceed recorded inventory or demand, or conflict with the proposal’s recorded checks.

## Use

1. Export the draft from the allocation board and open Receipt reconciliation. Open the matching proposal JSON. The page checks its digest and recorded proposal constraints.
2. Enter only quantities actually reported for each pair. Leave unknown quantities blank. Select a reason when the report differs from the proposal. Add an unexpected pair if both IDs exist in the proposal.
3. Confirm that record IDs are anonymous, then calculate. Review the per-receiver totals, unreported quantities and any warnings.
4. Download JSON to resume later with the same proposal, or CSV for a spreadsheet. The export contains IDs, quantities, reason codes and the proposal digest. It omits source names and free text. Check your IDs before sharing any file.

The synthetic example starts with no receipt observations. It is available for rehearsal. A report from a local user-provided proposal is labelled unverified local input. The digest checks consistency with the opened proposal, and does not authenticate its source.

## Interpretation

Reported totals cover entered pairs only. Unreported proposed cases remain separate. A warning identifies a difference from recorded constraints, including an unexpected report against a blocked pair. It does not establish a safety incident or determine whether food was safe. Refer discrepancies to the responsible operator.

The page cannot verify receipts, identify causal effects, observe actual deliveries or capture IDs absent from the proposal. Reports can be edited. No organization has supplied operational receipt data or endorsed the tool. The browser stores no report after the tab closes unless the user downloads it.

Run `node tools/receipt-rehearsal.mjs` to reproduce the synthetic report in [evidence/receipt-rehearsal.json](../evidence/receipt-rehearsal.json). The example deliberately reports a blocked pair. It is a test case and contains no observed deliveries.

For a separate draft after a shortfall and an optional historical coverage review, see [Supplemental proposals and historical coverage](SUPPLEMENT-AND-HISTORY.md).
