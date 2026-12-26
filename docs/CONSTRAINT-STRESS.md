# Combined constraint stress

Run `node benchmarks/constraint-stress.mjs` to reproduce the seeded report in `benchmarks/constraint-stress-results.json`.

The 300 synthetic scenarios vary item codes, accepted items, categories, allergens, cross-contact, intake status, expiry, transit, closed weekdays and receiving windows. The test compares every planner compatibility result with the separate proposal checker. It also checks both policies against an independent maximum-flow implementation using the checker’s compatibility graph.

The run checked 11,504 pairs, of which 8,172 were blocked. The maximum-flow oracle found 15,805 allocatable synthetic cases. Both policies reached that total in every generated scenario. The proposal checker accepted both sets of allocations.

The oracle shares the checker’s interpretation of compatibility. Agreement can miss a shared specification error. The boundary tests provide additional checks for individual rules. This synthetic experiment does not establish real food safety, field performance, fairness or operational impact.
