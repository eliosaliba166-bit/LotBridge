import {foodgoScenarios} from './foodgo-scenarios.mjs';
import {baselineOrderReview} from '../baseline-order.js';
import {plan} from '../planner.js';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

export async function baselineReport(){
 const rows=(await foodgoScenarios()).map(({lots,needs,day},i)=>{
  const review=baselineOrderReview(lots,needs,day),proposal=plan(lots,needs,day);
  const weighted=proposal.allocations.reduce((s,a)=>s+a.cases*needs.find(n=>n.id===a.need).priority,0);
  return {scenario:i+1,proposal:proposal.allocated,proposalWeighted:weighted,
   displayed:review.displayed.allocated,baselineRange:review.allocated,weightedRange:review.weighted};
 });
 return {scope:'FoodGo test quantities with simulated constraints; all 24 receiver orders per scenario',
  scenarios:rows.length,orderSensitive:rows.filter(r=>r.baselineRange[0]!==r.baselineRange[1]).length,
  proposalAboveAll:rows.filter(r=>r.proposal>r.baselineRange[1]).length,
  proposalMatchesBest:rows.filter(r=>r.proposal===r.baselineRange[1]).length,
  proposalBelowBest:rows.filter(r=>r.proposal<r.baselineRange[1]).length,
  proposalBelowWorst:rows.filter(r=>r.proposal<r.baselineRange[0]).length,
  displayedTotal:rows.reduce((s,r)=>s+r.displayed,0),proposalTotal:rows.reduce((s,r)=>s+r.proposal,0),rows};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(JSON.stringify(await baselineReport(),null,2));
