# Cross-contact at handoff

The planner permits a draft match with unknown cross-contact when a receiver has no recorded exclusions. This can be mistaken for a completed safety check. The allocation now flags unknown information and recorded possibilities. The printed pick list includes a note for every source lot and calls for lead review. A documented empty list does not prove the absence of cross-contact.

Receivers with exclusions remain blocked when cross-contact is unknown or a recorded possibility conflicts. The notes do not change matching policy or certify food safety. A qualified lead must decide whether a lot can be released.

## Verification

`npm test` covers unknown, pending, unrecognized, recorded and empty values. `node tests/browser.mjs` exercises a local scenario with unknown cross-contact and no recorded exclusions, checks the visible allocation warning and inspects the printed draft. It also checks that an exclusion blocks the same unknown record. These are automated local tests, with no field outcomes measured.

## Research boundary

The [Boulder Food Rescue Robot](https://github.com/boulder-food-rescue/food-rescue-robot) describes donor, recipient and volunteer scheduling and rescue logging. Its README describes a Beerware-style license. No code was pulled or reused for this change. The [Give Food API](https://www.givefood.org.uk/api/2/) provides public requested items and sets conditions on presentation. Neither source establishes that this handoff improves real-world safety or delivery outcomes.
