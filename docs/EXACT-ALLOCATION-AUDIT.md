# Exact allocation audit

The planner now first maximizes the number of feasible cases. Among allocations with that total, it minimizes the recorded weighted policy cost. Priority mode weights each case by the receiver’s priority and subtracts the source lot’s expiry rank cost. Coverage mode weights successive portions of each request, priority and expiry. These weights are product assumptions. They do not establish a fair or medically safe allocation.

An independent enumeration checks tiny problems against a compatibility matrix generated before the scenario is passed to the planner. It enumerates all feasible integer assignments, finds the greatest total, and compares the best weighted value at that total. A separate maximum-flow implementation now includes shared site capacity and is checked against the enumeration. The enumeration does not call the planner or its compatibility checker.

## Findings

The earlier solver could stop before maximum throughput when a rerouting path had zero or positive cost. In one seeded priority fixture it proposed 3 cases when 5 were feasible. The solver now continues to maximum flow and then uses the weighted cost to choose among maximum-throughput plans. A regression test preserves that example. The comparison view explains the throughput rule.

| Suite | Scenarios | Policy checks | Failures |
|---|---:|---:|---:|
| All 2×2 compatibility matrices, quantities 1–2, priorities 1–3, independent or shared capacity 0–3 | 11,520 | 23,040 | 0 |
| Seeded 1–3 lot and receiver problems | 5,000 | 10,000 | 0 |

Run `node benchmarks/exact-allocation-oracle.mjs --systematic` and `node benchmarks/exact-allocation-oracle.mjs --count 5000`. The saved summary is `benchmarks/exact-allocation-results.json`. `npm test` runs the systematic domain, a smaller seeded suite and adversarial checks.

The matrix tests cover item compatibility, quantities and site limits with otherwise compatible synthetic lots. They do not independently validate real labels, food-safety decisions, transport, operational priorities or human outcomes. Other tests cover recorded dates, exclusions and schedules using a separate checker. Maximizing cases can reduce the share going to a higher-priority receiver compared with a policy that sacrifices throughput. Review the per-receiver comparison before applying a proposal.
