# Lebanon workflow research and worksheet

## Optional donation timing comparison

On the Parcel worksheet, open **Donation timing comparison**. A qualified local reviewer must first determine whether the pathway described in [Law 183 of 2020, Article 3](https://faolex.fao.org/docs/pdf/leb237087.pdf) applies. The published text describes donor transfer at least two months before the end of validity and beneficiary handoff before the expiry or best-before date. The worksheet compares planned dates using calendar months, clamping to the last day of a shorter month. A same-day beneficiary handoff is flagged for review.

The worksheet leaves unknown applicability unresolved, labels the source and downloads the recorded comparison. It does not establish current legal applicability, tax treatment, documentation, safety or actual delivery. Its dates are entered separately and do not alter the allocation board. The local intake dialog links to it in a new tab without transferring lot data.

The [WFP Lebanon information page](https://help.wfp.org/lebanon/docs/overall-information) describes the revised B2 base parcel from February 2026 and a separate rice top-up. The worksheet starts with the ten base quantities in kilograms and excludes the top-up. The published base amounts total 18.49 kg. This is a reference recipe, not a recommendation for a particular household or an endorsement of LotBridge.

The [Lebanese Food Bank](https://lebanesefoodbank.org/who-we-are/lebanese-food-bank/) describes recovery and distribution through partner NGOs and food-handling procedures. [FoodBlessed](https://foodblessed.org/) describes recovering surplus and distributing food to local nonprofit partners. Neither organization has tested or endorsed this project. Public descriptions establish a relevant setting, not a measured need for this product.

## Use the worksheet

1. Open Parcel worksheet from the workspace. The WFP reference recipe is loaded with blank stock values.
2. Enter usable stock in kilograms and the target parcel count. Edit the recipe to match requirements approved by the responsible organization. Add or remove items as needed.
3. Calculate shortages. The smallest whole-number stock-to-recipe ratio limits complete parcels by weight. The table reports each item’s deficit and surplus for the target.
4. Download the CSV if needed. It records the target, recipe source and input provenance. Synthetic example values are labelled as such.

The worksheet works locally and does not save data on a server. It does not convert cases to kilograms, check package sizes, evaluate nutritional adequacy, authorize distribution, or verify stock or safety. A different recipe, unavailable items or indivisible packages can change the result. The synthetic example is a calculation demonstration. No WFP or Lebanese partner data about actual stock was used.

## Spreadsheet intake

The weight-report converter requires a unique source line reference and lot ID for each row. A transaction with multiple lines needs a distinct line identifier per row. Repeated references or lot IDs, including case and whitespace variants, stop the import for review. The tool never silently drops a row. Different references can still describe the same physical stock, and separate imports are not compared. Loading a scenario replaces the current draft. Verify source records before loading.

The [Ceres grocery rescue import guide](https://wyeceres.wye.com/support/solutions/articles/14000147441-grocery-rescue-csv-import-v6-0-) warns that repeating an import can duplicate successfully processed postings. LotBridge’s local check covers repeated identifiers within one normalized report. It does not post to Ceres or deduplicate external transactions.

Use Import spreadsheet on the allocation board. Fill the synthetic example to see the two table headers and copy them into a spreadsheet. Paste tab-separated or CSV records for lots and receivers. The preview validates the same schema used by JSON import. All imported lots start pending, and local records cannot be sent to the agent network.

Use one consistent case unit. List values are separated by |. Use none-declared for an empty declared allergen list, none-recorded for empty receiver exclusions or closure days, and none-documented only when cross-contact information has been documented with no listed possibilities. Unknown cross-contact uses unknown in both fields. Packaging and recall may remain unknown and will block allocation. Review source records through your own procedures before marking a lot reviewed.

The supported broad categories are Grains, Pulses, Vegetables, Fruit, Protein, Dairy and Oils. Use exact item codes and acceptedItems when a broad category is insufficient. The prototype covers shelf-stable products only. It does not check local regulations or certify food safety.

The optional historical Islamic Relief Lebanon reference and whole-package draft pick list are described in [WHOLE-PACKAGE-PLAN.md](WHOLE-PACKAGE-PLAN.md). The reference excludes volume-labelled oil and packaging. It uses no actual stock or delivery records.

## Evidence limits

The spreadsheet and worksheet are tested locally with synthetic inputs. The published recipe is real reference data. There are no observed coordinator time savings, actual allocations, deliveries or adoption results. An independent consented workflow study and source-record verification remain necessary to establish operational impact.

## Limits of transfer

The [WFP 2024 annual performance report](https://executiveboard.wfp.org/ar/document_download/WFP-0000165535#page=42) describes a shift to cash assistance for nearly 47,700 people in Lebanon after access to regular food assistance was disrupted. LotBridge only proposes shelf-stable goods. It cannot assess cash eligibility, replace a distribution channel or establish that its workflow would have helped those households. The report provides context for the limits of the proposed tool.
