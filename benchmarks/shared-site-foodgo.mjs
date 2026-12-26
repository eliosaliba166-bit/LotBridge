import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {foodgoScenarios} from './foodgo-scenarios.mjs';
import {plan} from '../planner.js';
import {assessProposal} from '../assessment.js';

// FoodGo contributes quantities only. Site assignments and limits are invented.
export async function sharedSiteFoodGo(){
 const cases=await foodgoScenarios(),rows=[];
 for(const [i,b] of cases.entries()){
  const needs=b.needs.map((n,j)=>({...n,name:n.id,siteId:j<2?'S1':'S2',siteCapacity:j<2?8+i%4:9+i%3}));
  const ignored=plan(b.lots,b.needs,b.day),limited=plan(b.lots,needs,b.day);
  const check=r=>assessProposal({...b,needs,result:r});
  const usage=r=>['S1','S2'].map(id=>({id,capacity:needs.find(n=>n.siteId===id).siteCapacity,
   proposed:r.allocations.filter(a=>needs.some(n=>n.id===a.need&&n.siteId===id)).reduce((s,a)=>s+a.cases,0)}));
  const excess=r=>usage(r).reduce((s,x)=>s+Math.max(0,x.proposed-x.capacity),0);
  const verified=check(limited).passed;
  if(!verified)throw Error('Shared-site proposal failed independent validation');
  rows.push({scenario:i+1,ignoredAllocated:ignored.allocated,ignoredExcess:excess(ignored),
   limitedAllocated:limited.allocated,limitedExcess:excess(limited),verified});
 }
 const sum=k=>rows.reduce((s,r)=>s+r[k],0);
 return {scope:'FoodGo test order quantities with simulated site limits, identities and compatibility',
  scenarios:rows.length,overbookedWithoutLimit:rows.filter(r=>r.ignoredExcess>0).length,
  overbookedWithLimit:rows.filter(r=>r.limitedExcess>0).length,
  excessWithoutLimit:sum('ignoredExcess'),excessWithLimit:sum('limitedExcess'),
  allocatedWithoutLimit:sum('ignoredAllocated'),allocatedWithLimit:sum('limitedAllocated'),rows};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(JSON.stringify(await sharedSiteFoodGo(),null,2));
