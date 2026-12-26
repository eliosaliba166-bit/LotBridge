# Supplemental proposals and historical coverage

After calculating a receipt reconciliation, use Prepare an additional proposal. A partial report leaves the unreported balance reserved. Close a reported shortfall only when no further cases are expected for that pair. Unreported pairs stay reserved.

Enter other outstanding commitments from earlier supplemental drafts or other work using the lot ID, receiver ID and cases table. Exclude the original proposal, which is already reserved. Each commitment reduces both available stock and remaining demand. Leave the table blank only when there are no other commitments.

Enter physically confirmed available cases per lot. The recorded limit subtracts reported quantities and outstanding reservations. A rejected lot stays held for fresh review. Resolve count and compatibility warnings before preparing a supplement. Choose a new planning date and confirm current stock, demand and constraints. The resulting draft is separate from the original proposal. Download JSON or CSV for review.

The tool cannot verify physical stock, closure, safety or delivery. It uses the original recorded constraints and does not update source records or authorize a shipment. Recheck changed conditions through local procedures and create a fresh scenario when needed.

## Historical coverage

After preparing a supplement, open Review allocation over time. Enter a historical window ending before the original planning date and paste one row per receiver with the displayed headers. Use the same case unit throughout. Enter zero only for a confirmed zero. Days with receipt count distinct dates with any receipt, including multiple deliveries on the same date as one day.

Reported coverage divides historical plus current reported cases by historical plus current requested cases. Projected coverage also includes original and other outstanding reservations and the additional proposal. Coverage can exceed 100 percent when reports exceed requests. A zero denominator is shown as no requests. The projection assumes reserved and additional cases arrive. It does not forecast safety, fairness, delivery frequency or impact.

The synthetic example is labelled and remains synthetic when edited. Clear it before entering local data. Local entries remain unverified. The original proposal and history provenance labels travel with the exported report. Files and calculations remain in the browser unless downloaded.

## Research and limits

The 2019 [Efficiency and Fairness of Food Rescue Platforms study](https://aiforgood2019.github.io/papers/IJCAI19-AI4SG_paper_34.pdf) analyzed 20,536 rescues from 412FoodRescue in 2018. The authors considered quantity and frequency separately and noted that human constraints can override a fixed algorithm. This informed the separate count of days with a receipt. The paper's setting and fairness definition differ from LotBridge's case-based coverage. We did not obtain its underlying operational records or reproduce its field results.

The [Feeding San Diego report](https://feedingsandiego.org/wp-content/uploads/2024/04/Agencies-Pulling-Donation-Reports-in-MealConnect-EXAMPLE-REPORT.pdf) is explicitly an example report and contains a placeholder agency. It illustrates transaction fields. Its provenance does not establish a verified operational dataset, so it was not imported. The [Null Set Labs project](https://food.nullsetlabs.org/community-food-bank/) describes a synthetic public sample and non-commercial software licensing. Its sample is not treated as field evidence.

No historical operational records or independent user outcomes were collected for this feature. Synthetic tests verify accounting and interface behavior only.

Run `node tools/supplement-rehearsal.mjs` for the synthetic example in [evidence/supplement-rehearsal.json](../evidence/supplement-rehearsal.json). Its 30 reported cases and 10 additional proposed cases are invented test inputs and outputs.
