# Feedback and response

The owner relayed informal comments from five real people. No session timings, task outcomes, recruitment details or participant roles were supplied. These comments are qualitative feedback and do not count as paired-study results.

The owner also supplied five Claude-generated perspectives. These are simulated critiques, not additional participants or independent judges.

## Changes prompted by the feedback

- Show unassigned inventory by lot and explain unfilled demand, including recorded arrival-day closures and source blockers.
- Clarify that best-before is a quality date, cross-contact is unassessed, and a qualified food-safety lead must decide on release. Pending lots show packaging and recall as not yet checked.
- Explain the first action and case units. Use simpler labels, show weekly closure schedules and offer a printable draft pick list.
- Show both policy totals and explain that equal totals can distribute cases differently. State that this release includes no participant study results.

The source data and comparison remain synthetic by default. No field outcomes or measured time savings are established by the comments.

## Trace of the five relayed comments

| Comment | Current evidence | Remaining limit |
|---|---|---|
| 1 · Simple baseline and synthetic proof | The comparison states both policy totals and labels the baseline’s ordering. The exact allocation audit checks synthetic cases. | No real operational records or outcome comparison. |
| 2 · Unallocated stock and Sunday closure | The remainder panel lists 8 oats and 24 chickpeas. The Community Shelf card now shows Saturday arrival, Sunday closure, compatible stock already proposed elsewhere and blocked unassigned lots. See `tests/remainders.test.mjs` and the browser check. | This explains the current synthetic draft. A different policy or confirmed intake can change it. |
| 3 · Allergen wording and best-before | The evidence register says no allergens declared, and the lot dialog distinguishes cross-contact and pending checks. The dialog identifies a qualified lead as the release decision-maker. | No food-safety professional has validated the implementation or local requirements. |
| 4 · First action and terminology | The first-visit strip defines the next steps and case units. The next decision gives a concrete review action. The held-lot card states the conditional gain in plain language. | Comprehension after these changes has not been observed. Case size still needs operator confirmation. |
| 5 · Keyboard, screen readers, phone and import/export | Local Chrome checks Escape and focus return, 320px layouts, import validation and export flows. Automated axe scans cover selected views. | No manual screen-reader study, broad browser coverage or independent accessibility certification. |

The five simulated perspectives also raised policy displacement, pick lists, pending checks, first actions and dialog behavior. The policy comparison, draft print list, lot dialog and browser tests cover those points. The simulated perspectives add no participants. The [allocation audit](EXACT-ALLOCATION-AUDIT.md) documents the maximum-throughput tradeoff.

## Safety references

[USDA FSIS](https://ask.fsis.usda.gov/article/Can-I-keep-meat-or-poultry-that-has-a-use-by-date-in-my-refrigerator-until-the-use-by-date) describes best-before quality dating in the US. [FDA](https://www.fda.gov/food/conversations-experts-food-topics/current-food-allergen-landscape) explains allergen cross-contact advisory statements. Local requirements and qualified review still apply.

A second, larger mixed-week example now aggregates FoodGo test quantities into 12 synthetic lots and 8 receivers. The benchmark allocated 383 of 805 requested abstract units under all three methods. See [MIXED-WEEK.md](MIXED-WEEK.md) for the assumptions and reproducible report. Imported records start pending.

## Cross-contact matching

The matching engine now blocks a receiver with recorded allergen exclusions when cross-contact information is unknown or a documented possibility matches an exclusion. Imported records default to unknown. The lot dialog and exported audit show the limits. A receiver with no recorded exclusions can still receive a proposal, so a qualified lead must review every proposed lot. The synthetic examples assume documented cross-contact fields solely to exercise the rule. These fields do not establish food safety.

The allocation list now flags unknown cross-contact and recorded possibilities. The printed draft pick list carries a cross-contact note for each lot, including when no possibilities are listed in the record. A note never authorizes release. Local browser tests exercise an unknown record both with and without a receiver exclusion, and inspect the printed handoff.
