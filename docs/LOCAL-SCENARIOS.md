# Local scenario workflow

Local review now records an anonymous reference, date and reported checks. See [Local intake attestation](INTAKE-ATTESTATION.md). This is a self-report and does not certify safety.

Choose Import scenario on the allocation board. Download the template, replace its example values with anonymized records, then open the JSON file or paste its contents. Validate and preview before loading. Import replaces the current draft. All imported lots start pending. Review each record against your own procedures before marking it reviewed locally.

The schema is lotbridge-scenario/1. The planning date and expiry use YYYY-MM-DD. The supported range is 1–12 lots and 1–8 receivers, with 0–1,000 cases per record. Categories are Grains, Pulses, Vegetables, Fruit, Protein, Dairy and Oils, with Any also available to receivers. Use exact item codes where broad categories are insufficient. Supported declarations are milk, eggs, fish, crustaceans, nuts, peanuts, wheat, soy, sesame and gluten. Here nuts means tree nuts. Wheat and gluten block each other conservatively. Priority is 1–3. Transit and minimum arrival life are whole days from 0 to 365. Closed weekdays use Sunday 0 through Saturday 6.

Each lot requires a source reference, packaging of intact, damaged or unknown, and recall of clear, held or unknown. Damaged or unknown packaging and held or unknown recall status block allocation even after local review. An empty allergens list means no supported allergens were declared. Optional crossContact is unknown or documented. Documented records require a crossContactAllergens list of possible cross-contact allergens from the same supported set. Missing information defaults to unknown. Unknown information blocks receivers with any recorded allergen exclusions. A matching possible cross-contact allergen also blocks the pair. Receivers without recorded exclusions can still receive a proposal, and the safety lead must review it. It does not establish that the item is allergen-free. Do not import a product whose ingredients or declarations cannot be represented accurately.

Open Scenario settings on the board to download the current editable inputs. Reimporting resets all review statuses to pending. Export plan separately to save the proposal and its digest. The page keeps state in memory and loses it on reload. Local scenarios disable the agent workbench and receiver connections. Public action handlers reject local data. Do not enter personal or confidential information. Files are not encrypted by this application.

The checks use user declarations. LotBridge does not inspect packaging, consult recall registries, verify source records, determine legal compliance or certify food safety. This shelf-stable prototype excludes temperature-controlled products and detailed ingredient, lot recall and regulatory workflows. Consult the responsible food safety professional and local requirements before any operational decision.

## Research behind the checks

The [British Columbia Centre for Disease Control donation flowchart](https://www.bccdc.ca/resource-gallery/Documents/Educational%20Materials/EH/FPS/Food/food_donation_decisions.pdf) emphasizes labels, allergen declarations and receiver capacity. The [Food Safety Authority of Ireland](https://www.fsai.ie/business-advice/running-a-food-business/food-donations/food-businesses-donations/food-banks-distribution-centres-q-and-a) describes traceability and packaging concerns. These sources inform the prototype checks. Their jurisdictional requirements do not establish compliance in Lebanon or elsewhere.

## Public label inspection

Import a local scenario and expand Inspect a public label record to paste an Open Food Facts JSON response or inspect the included historical example. The tool displays declared and trace tags, highlights unsupported tags and requires manual review. It does not contact an API, change the scenario or approve a lot. Empty or missing tag lists are unknown. The example uses selected fields from the [historical Open Food Facts API example](https://github.com/openfoodfacts/openfoodfacts-apirestpython#example), which lists peanuts as a trace for product 737628064502. It is not a current label verification.

[Open Food Facts API documentation](https://github.com/openfoodfacts/openfoodfacts-server/blob/main/docs/api/index.md) describes the database as ODbL and individual contents under the Database Contents License. The source cautions that records may be incomplete or unreliable. No product images or upstream code are bundled. Verify the physical label and lot with the responsible lead.

## Verify an exported draft

After exporting a plan, run `node verify-audit.mjs PATH_TO_JSON` from the release root. The checker validates the digest, recorded input structure, allocation feasibility, capacity limits, compatibility rows, source summaries and unfilled counts. It exits with code 1 on failure. A recomputed digest cannot hide an infeasible proposal from these checks.

This tool does not authenticate the source, prove the policy was optimal or certify food safety. A changed but internally consistent proposal can pass. Retain the original file and obtain independent source verification when required.

The [FDA major allergen list](https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/food-allergies) informed the broad categories. This is not a Lebanese legal standard or an exhaustive list of allergens. Specific species, individual nuts, ingredients, other allergens and individual sensitivities require qualified review. The wheat/gluten overlap rule can over-block. Exported drafts use compatibility version 5; the current verifier rejects older versions.

## Receiving hours

Choose Try receiving hours in the import dialog for a synthetic example. Review the lot locally and inspect the blocked pair. The proposed 10:00 arrival falls outside the Saturday window. Changing the planning date can reveal a compatible Monday arrival.

A receiver may include `arrivalMinute` and `receivingWindows`. Minutes count from local midnight. Each window has a weekday `day` from Sunday 0 through Saturday 6, an inclusive `start`, and an exclusive `end` up to 1440. Split overnight windows at midnight. Up to 28 windows are accepted. A recorded window list with a missing arrival time blocks allocation. An empty window list permits no arrivals. Omitting the list leaves opening hours unchecked. Closed weekdays still block arrival. The same proposed local time is used on each candidate day.

The planner uses whole transit days and the receiver's local calendar. It does not convert time zones, optimize routes, model travel within a day or verify actual opening hours. Confirm schedules with the receiver.



## Exact item matching

Choose Try item matching in the import dialog. The synthetic pasta lot cannot satisfy a rice-only request even though both are Grains. A lot may include an `itemCode` and a receiver may include `acceptedItems`. Codes use lowercase letters, numbers, hyphens and underscores, up to 40 characters. A listed requirement blocks missing item identity. An empty accepted list permits no items. Omitting the list leaves the broad category check in place.

Codes must be agreed and checked by operators. They do not establish ingredient equivalence. The public demand inspector preserves source text and never assigns item codes automatically. See FIELD-RESEARCH.md.

