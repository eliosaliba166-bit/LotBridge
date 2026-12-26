# FoodGo quantity benchmark

Source: Zachary B. Rubinstein, *FoodGo Test Dataset* (2020), Mobility21, Carnegie Mellon University. [Dataset DOI](https://doi.org/10.5281/zenodo.3801643). [US DOT archive metadata and license](https://rosap.ntl.bts.gov/view/dot/56260/dot_56260_DS1.pdf). Files licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The included foodgo-quantities.csv is an adaptation of foodgo-orders.csv retaining RequestID, Quantity and Perishable only. Coordinates and time windows were removed. Values in the retained columns were unchanged. The original archive SHA-256 is 66f03bb86d5803c07aee2da7ec648787e04ec60809e0c801fc94af6a3c2b74fd and its published MD5 is 82b315217cec5c9b24650edbdab9c2d9.

Run `node benchmarks/foodgo-benchmark.mjs` from the project root. The script uses the quantity of each nonperishable test order as an abstract lot size. All categories, evidence states, expiry dates, allergens, receiver requirements and planning dates are simulated. FoodGo standard units are treated as abstract units, not physical cases. The original order is not a donation lot and the benchmark does not use its route or time-window constraints.

The output compares allocated units with a fixed expiry-first, first-compatible baseline under identical simulated constraints. It is a reproducible stress scenario derived from an external test dataset. It cannot establish real-world allocation quality, safety, time savings or adoption. The dataset itself is described as a test dataset, and its representativeness is unverified.

## Recorded result

The 500 source rows contain 411 nonperishable orders. Grouping these into 35 scenarios gives 854 abstract units and 945 requested units. Both methods allocate 723 units in total, with equal throughput in all 35 scenarios.

The proposal scores 16,520,600 against 16,300,600 for the baseline under the implementation's synthetic weighted objective. It scores higher in 12 scenarios and equally in 23. The weights favor receiver priority and earlier expiry. This difference is a property of the chosen objective and simulated constraints, not evidence of additional food delivered.

The full per-scenario results are in foodgo-results.json. The unit suite regenerates and compares the report. The source's pickup and drop-off time windows were identical across all 500 orders, so this benchmark cannot validate scheduling decisions.


## Coverage policy comparison

Run node benchmarks/policy-comparison.mjs to reproduce policy-comparison.json. The comparison uses the same FoodGo quantities and simulated constraints as the benchmark above. Both policies allocate 723 units across 35 scenarios. Minimum receiver coverage is higher in 22 scenarios and equal in 13 under coverage bands. Priority-weighted cases decrease from 1,656 to 1,543. The coverage policy uses decreasing marginal weights across ten bands and does not guarantee equal shares. These figures describe the simulation and do not establish real-world outcomes.
