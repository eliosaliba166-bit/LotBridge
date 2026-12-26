import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {parseScenario} from '../scenario.js';
import {plan,expiryFirstPlan} from '../planner.js';
import {assessProposal} from '../assessment.js';
import {explainShortage} from '../shortage.js';

export function sharedSiteReport(){
 const input=readFileSync(new URL('../examples/shared-site.json',import.meta.url),'utf8');
 const b=parseScenario(input);b.lots.forEach(l=>l.evidence='verified');
 // Both inputs use the same fictional records. Only the shared limit is removed.
 const uncapped=b.needs.map(({siteId,siteCapacity,...n})=>n);
 const ignored=plan(b.lots,uncapped,b.day),limited=plan(b.lots,b.needs,b.day);
 const baseline=expiryFirstPlan(b.lots,b.needs,b.day);
 const harbor=r=>r.allocations.filter(a=>b.needs.some(n=>n.id===a.need&&n.siteId==='HARBOR')).reduce((s,a)=>s+a.cases,0);
 const check=r=>assessProposal({...b,result:{...r,requested:limited.requested}});
 const cut=explainShortage(b.lots,b.needs,b.day);
 return {scope:'Synthetic counterexample. No real food was delivered or measured.',
  requested:limited.requested,siteCapacity:12,
  ignoringSharedLimit:{allocated:ignored.allocated,siteProposed:harbor(ignored),passesFullCheck:check(ignored).passed},
  respectingSharedLimit:{allocated:limited.allocated,siteProposed:harbor(limited),passesFullCheck:check(limited).passed},
  expiryFirstWithLimit:{allocated:baseline.allocated,siteProposed:harbor(baseline),passesFullCheck:check(baseline).passed},
  maximumFeasible:cut.maximum,shortfall:cut.shortfall};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(JSON.stringify(sharedSiteReport(),null,2));
