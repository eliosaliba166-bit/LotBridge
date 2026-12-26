# Shared receiving-site capacity

A site may request several items while having one limit on how many cases it can receive during the planning window. Treating every line as an independent site can overbook the same physical resources. The optional `siteId` and `siteCapacity` fields make the shared limit explicit. Every line at a site must use the same limit. Lines without a site remain independently limited.

## Evidence and scope

The [2018 food distribution study](https://www.sciencedirect.com/science/article/pii/S0377221718301322) describes receiving capacity as affected by storage, transport, budget and workforce. The [2022 Memphis landscape analysis](https://www.nrdc.org/sites/default/files/2023-04/memphis-food-rescue-landscape-analysis-report.pdf#page=13) reports frustration with receiving large amounts of a single food that organizations could not fully distribute. These findings motivate checking capacity. They do not establish a need for this product in Lebanon.

The synthetic example requests 28 cases. Ignoring the shared limit proposes 25 cases, including 20 for a site that can receive 12. Enforcing the limit proposes 20 cases, including 12 for that site. The expiry-first baseline also proposes 20 when given the same limit. These figures describe hypothetical records. No food was delivered.

The [FoodGo quantity benchmark](../benchmarks/ATTRIBUTION.md) uses 35 groups of external test-order quantities with invented site assignments, capacities and compatibility. Without shared limits, 32 groups overbook sites by 152 abstract units in total. With limits, no group overbooks. Total proposed units fall from 723 to 624. These are simulated constraints on test data, and cannot estimate actual waste, safety, time savings or adoption.

Run `node benchmarks/shared-site.mjs` and `node benchmarks/shared-site-foodgo.mjs` from the release directory. The full second report is in `benchmarks/shared-site-foodgo-results.json` and is compared in the unit suite.

## Try the workflow

1. Open Import scenario and choose Try shared site capacity.
2. Validate and preview, then load the example. Review each intake record only after checking its evidence. Example records are synthetic.
3. Inspect Shared site capacity and the remaining demand. Harbor has two item lines and a single 12-case limit.
4. Export the draft and verify it with `node verify-audit.mjs PATH_TO_EXPORT`. Follow-up proposals reserve reported, outstanding and other committed quantities against the same limit.

For spreadsheet import, add optional `siteId` and `siteCapacity` columns to the receiver table. Supply both on every grouped line and use the same integer capacity for all lines at that site. Leave both blank for independent lines. Use consistent case units and a single planning window. Capacity is a human-supplied limit and is not independently verified. The planner does not model storage dimensions, different case sizes, time-varying capacity or actual transport.

## Verification

The independent proposal checker rejects shared-site overbooking. Tests compare the maximum with exhaustive enumeration on 48 small cases, check import and export, reject inconsistent limits, and check receipt and follow-up accounting. Browser checks exercise the example at 320 pixels with automated accessibility scanning. The site limit is enforced by both policies and the baseline. The grouped shortage view reports site limits separately because a stock-only shortage certificate would be misleading.

No field trial or measured operational impact has been completed. The example demonstrates prevention of a constructed overbooking error, and does not prove food was saved.
