# Whole-package planning and historical reference

The parcel worksheet can turn a weight calculation into a draft pick list using a package weight for each item. It rounds each item up to whole packages per parcel, excludes partial stock packages and reports overfill and remaining stock. A coordinator can print the draft or download CSV. Editing inputs invalidates the previous calculation.

## Source and scope

[Islamic Relief Lebanon, tender IRL T2024 019](https://daleel-madani.org/sites/default/files/calls_documents/food_parcel_tender_winterization_2024_tender_irl_-_t2024_-_019_extension_2.pdf), dated 17 September 2024, section 3, lists package weights and quantities for the winterization food basket. The optional historical reference includes 15 mass-labelled food lines. It excludes the oil specified in litres and the cardboard box. It is a partial reference, not a complete basket or current procurement instruction. The WFP B2 reference remains a separate recipe.

The tender describes requested specifications. It does not establish actual deliveries, availability or package weights for a present stock lot. Historical sizes are prefilled only for the unchanged historical recipe and remain editable. Stock is blank until entered. The synthetic example and any synthetic package sizes are labelled in exported and printed drafts.

The plan assumes every parcel receives whole packages of each listed item and that extra weight is acceptable. This can reduce the feasible count or create overfill. It does not optimize substitutions, assess nutritional adequacy, include packaging or transport, verify labels or safety, or authorize distribution. If a package contains more than one parcel's requirement, the whole-package rule may be unsuitable. A human must review actual labels and constraints.

## Evidence

Unit tests cover conversion of historical package counts, rounding, partial stock, target caps, missing sizes, CSV escaping and a small independent enumeration. Browser tests cover source selection, editable sizes, export, print and stale-result invalidation. These are automated checks with synthetic stock. No organization has tested or endorsed the feature, and no field impact has been measured.

## Offline command-line tool

From the extracted project folder, run `node tools/plan-packages.mjs examples/package-plan.json` to write a synthetic CSV to the terminal. To save it, redirect stdout to a CSV file. Copy the example JSON and replace its values with your own, setting `source` to `unverified`. All weights are decimal kilogram strings with at most three decimal places. The target is a whole-number string. The tool rejects invalid input and writes errors to stderr. Use `-` in place of the filename to read stdin.

The command uses `parcel.js` and `package-plan.js` from this project and needs Node.js 22 or later. It runs offline. Its release is prepared for reuse. Public community sharing remains an owner action and has not occurred.
