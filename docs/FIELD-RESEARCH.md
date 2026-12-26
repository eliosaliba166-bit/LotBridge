# Public food-bank demand research

## Give Food snapshot

[Give Food's data repository](https://github.com/givefood/data) is licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We read `needs.json` at [commit f9373ed](https://github.com/givefood/data/blob/f9373ed80d7eb0f1e8ff11d0ab977714bd5d1005/needs.json). The included snapshot selects the first 12 complete records in file order and retains the name, observed timestamp, source link, requested text and excess text. The item strings and their order are unchanged. Other fields were omitted. The adaptation is in `research/givefood/requests.json`.

The [API rules](https://www.givefood.org.uk/api/2/) describe requested items as hints, call for links and warn against modifying the lists. The inspector preserves the two text fields and links to the current source page. The observed timestamp is not a verified request date. This historical snapshot is not a live feed.

Five of the 12 records contain excess text. For example, [Cardiff Foodbank](https://www.givefood.org.uk/needs/at/cardiff/) lists rice sachets among requested items and pasta among excess items in the snapshot. [Peace Centre](https://www.givefood.org.uk/needs/at/peace-centre/) includes qualifications about chickpeas and contacting the food bank first. These examples show why a broad category or keyword match is insufficient. They do not establish quantities, confirmed capacity, safety, current needs or actual outcomes.

The new optional item-code constraint prevents a pasta lot from satisfying a rice-only receiver. Operators must confirm codes and requirements themselves. The synthetic example is inspired by the issue and does not reproduce an actual transaction. The inspector never converts public hints into allocations.

The sample is small and selected by file order. It cannot establish prevalence across food banks. No organization was contacted. The source is UK-based and does not establish Lebanese operating conditions.

## Existing operational software

We inspected [Food Rescue Robot](https://github.com/boulder-food-rescue/food-rescue-robot/tree/37c2dc6e58516b3e406beb4678cb871e9cf2dc7d) at commit 37c2dc6. Its README describes a just-in-time rescue workflow covering donors, recipients, volunteer schedules and logs. The pinned [schedule chain](https://github.com/boulder-food-rescue/food-rescue-robot/blob/37c2dc6e58516b3e406beb4678cb871e9cf2dc7d/app/models/schedule_chain.rb), [location](https://github.com/boulder-food-rescue/food-rescue-robot/blob/37c2dc6e58516b3e406beb4678cb871e9cf2dc7d/app/models/location.rb) and [log](https://github.com/boulder-food-rescue/food-rescue-robot/blob/37c2dc6e58516b3e406beb4678cb871e9cf2dc7d/app/models/log.rb) models distinguish scheduled stops, location hours and completed logs.

This is a strong direct precedent. LotBridge covers a narrower proposal review and portable receiver profile. It has no volunteer routing, completed delivery ledger or independent adoption evidence. The older repository is code evidence of a design, not proof of current production behavior. Its README states a Beerware-style license requiring retention of the notice. No code was copied.

## Inspection

In the import dialog, expand Inspect a public demand hint and load the snapshot. Select a food bank to inspect the source text. Try item matching to see a separate synthetic case. Neither action imports real demand. The source link may show different current needs.

## Source-linked regression examples

Run `node benchmarks/demand-counterexamples.mjs`. Eight manually interpreted examples point to exact text lines in the pinned snapshot. They cover requested items, excess items, an explicit exclusion, conflicting text and a package-size question. All lots, quantities, item codes and other compatibility fields in the test are hypothetical. The operator is assumed to have confirmed a requested item before an allow case.

The broad-category check passes all eight constructed pairs. The item check permits three and blocks the five marked for exclusion or clarification. The accepted codes are supplied by the test author, so this exercise checks enforcement of those choices. It does not measure automatic interpretation accuracy, real allocations or field outcomes. The examples were selected to expose failure modes and cannot estimate their prevalence.
