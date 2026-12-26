import {foodgoScenarios} from "./foodgo-scenarios.mjs";
import {plan} from "../planner.js";
const scenarios=await foodgoScenarios();
const rows=scenarios.map(({lots,needs,day},index)=>{
 function metrics(mode){
  const p=plan(lots,needs,day,mode);
  const coverage=needs.map(n=>n.cases?p.allocations.filter(a=>a.need===n.id).reduce((s,a)=>s+a.cases,0)/n.cases:null).filter(x=>x!==null);
  const weighted=p.allocations.reduce((s,a)=>s+a.cases*needs.find(n=>n.id===a.need).priority,0);
  return {allocated:p.allocated,minimumCoverage:Math.min(...coverage),priorityWeightedCases:weighted};
 }
 return {scenario:index+1,priority:metrics("priority"),coverage:metrics("coverage")};
});
const count=fn=>rows.filter(fn).length;
const sum=(mode,field)=>rows.reduce((s,r)=>s+r[mode][field],0);
const result={scope:"FoodGo test quantities with simulated constraints; no observed outcomes",
 scenarios:rows.length,priorityAllocated:sum("priority","allocated"),coverageAllocated:sum("coverage","allocated"),
 priorityWeighted:sum("priority","priorityWeightedCases"),coverageWeighted:sum("coverage","priorityWeightedCases"),
 minimumCoverageHigher:count(r=>r.coverage.minimumCoverage>r.priority.minimumCoverage+1e-9),
 minimumCoverageEqual:count(r=>Math.abs(r.coverage.minimumCoverage-r.priority.minimumCoverage)<1e-9),
 minimumCoverageLower:count(r=>r.coverage.minimumCoverage<r.priority.minimumCoverage-1e-9),rows};
console.log(JSON.stringify(result,null,2));
