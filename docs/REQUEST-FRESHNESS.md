# Receiver request review dates

The [full-snapshot audit](FULL-SNAPSHOT-AUDIT.md) checks selection effects. Across all latest per-site observations, 78 sites matched and two had changed text. The other 76 retained the same observation. This does not estimate how frequently actual demand changes.

Two pinned [Give Food](https://github.com/givefood/data) snapshots contain public request hints. The [23 December snapshot](https://github.com/givefood/data/blob/7792a8e46edd10d98d80e1d9571c88ab1e04545a/needs.json) and [24 December snapshot](https://github.com/givefood/data/blob/f9373ed80d7eb0f1e8ff11d0ab977714bd5d1005/needs.json) are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The selected 12 records come from the later rolling snapshot. Nine had a matching source in the earlier snapshot. Two changed request text, seven had identical request and excess text, and three had no match. An absent record is unknown. The snapshots contain up to 100 recent records, so absence does not mean a request was withdrawn.

Run `node benchmarks/demand-history.mjs` to reproduce the comparison. The source text is preserved in its original order. Source timestamps record the source's observation, not a verified receiver confirmation. This small, selected UK sample cannot estimate the rate of changes in Lebanon or show any LotBridge outcome.

## Use the review window

In **Exchange site requests**, open or paste the packet. Set common confirmation and review-by dates if needed, or retain the dates supplied for each line. Check the site's current requirements through your normal process, confirm the checkbox and validate. Applying requires a review window for every line covering its arrival date. An expired or future-dated window blocks allocation. Changing the planning date rechecks the window.

JSON scenarios may include `requestWindow` on a receiver with `confirmedOn` and `reviewBy` in YYYY-MM-DD format. Spreadsheet imports accept `requestConfirmedOn` and `requestReviewBy`. The dates are operator assertions. The app does not contact a site or authenticate the assertion.

Local imports without dates now hold the affected requests. Use **Review** on the hold notice or **Record request dates** on a receiver card. Check the dates against the receiver’s request, preview the effect on all receivers, and record the dates in the draft. Editing the dates invalidates the preview and requires another check. A recorded window that expires before arrival still holds the request. The synthetic demonstration retains its original behavior. No source document or independent confirmation is collected.
