# Baseline order sensitivity

Open **Compare allocation policies** on the board to inspect the simple baseline across receiver orders. The default synthetic board proposes 76 cases in the displayed order. Across all six orders, the baseline ranges from 76 to 104. The proposal also allocates 104. Both reach 248 priority-weighted cases at the top of the baseline range. Priority-weighted cases sum each receiver's allocated cases multiplied by its recorded priority.

For up to four receivers the tool enumerates every order. For five to eight it checks rotations in both directions and labels the result as a sample. The lot order and all recorded constraints stay fixed. The result describes the baseline's sensitivity to receiver order, including ties, and cannot establish field impact.

Run `node benchmarks/baseline-order.mjs` to reproduce the FoodGo quantity proxy report. All 24 receiver orders are evaluated in each of 35 scenarios. The source quantities come from the FoodGo test dataset; policy constraints and receivers are simulated. See [attribution](../benchmarks/ATTRIBUTION.md). The baseline's total varied by receiver order in 22 scenarios. The proposal matched the best baseline total in all 35. This comparison does not prove superior outcomes or independent prioritization quality.
