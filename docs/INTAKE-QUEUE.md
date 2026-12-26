# Intake check comparison

Open **Compare intake checks** in the board’s decision trace. The comparison shows the current proposal, the result if each candidate receives a fresh qualified review, and the result if all candidates do. Expand a lot to see receiver changes. Recorded packaging or recall blockers exclude a lot from the comparison.

The comparison is read only. It assumes a successful review by the planning date and keeps the active allocation policy and all other compatibility constraints. Individual gains can overlap. The result does not establish safety, confirm a shipment or show that a real review will succeed.

The included synthetic board moves from 104 to 114 proposed cases under the combined hypothetical. Ten of the 24 pending cases can fill the remaining recorded demand. The board remains at 104 until an explicit review action is taken.

Run `node --test tests/review-queue.test.mjs` for overlap, blockers, unchanged state and constraint checks. The headless browser test also opens and closes the comparison and checks that the board stays unchanged.
