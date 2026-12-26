import {plan} from './planner.js';
import {checkAudit} from './audit-check.js';
import {ALLOCATION_REVIEW,ALLOCATION_REASONS,allocationPair,sameAllocations} from './allocation-review-contract.js';

const count=(rows,id)=>rows.filter(a=>a.need===id).reduce((s,a)=>s+a.cases,0);
export function reviewAllocation(original,rows,{reason,reference}={}){
 const baseCheck=checkAudit(original);
 if(!baseCheck.passed||original.allocationReview!==undefined)throw Error('Start from a valid automatic proposal.');
 if(!Array.isArray(rows)||rows.length>10000||rows.some(a=>!a||typeof a.lot!=='string'||typeof a.need!=='string'||
   !Number.isSafeInteger(a.cases)||a.cases<0||a.cases>100000))throw Error('Enter whole, nonnegative case counts.');
 if(new Set(rows.map(allocationPair)).size!==rows.length)throw Error('Duplicate source and receiver pair.');
 const base=plan(original.inventory,original.receiverProfiles,original.planningDate,original.policy==='lotbridge-policy/1'?'priority':'coverage');
 if(!sameAllocations(base.allocations,original.allocations))throw Error('The starting proposal differs from the recorded automatic policy.');
 const allocations=rows.filter(a=>a.cases>0).map(({lot,need,cases})=>({lot,need,cases}));
 if(sameAllocations(base.allocations,allocations))throw Error('Change at least one case count before exporting a reviewed proposal.');
 if(typeof reason!=='string'||!Object.hasOwn(ALLOCATION_REASONS,reason)||typeof reference!=='string'||
    !/^[A-Za-z0-9][A-Za-z0-9_-]{1,47}$/.test(reference))throw Error('Choose a reason and enter an anonymous review reference of 2–48 letters, numbers, hyphens or underscores.');
 const audit=structuredClone(original),total=allocations.reduce((s,a)=>s+a.cases,0);
 audit.allocations=allocations;
 audit.unfilled=audit.receiverProfiles.map(n=>({id:n.id,cases:n.cases-count(allocations,n.id)}));
 audit.allocationReview={schema:ALLOCATION_REVIEW,reason,reference,baseAllocated:base.allocated,reviewedAllocated:total};
 audit.limitations=[...audit.limitations,'Coordinator adjustments are locally reported. The reviewed draft may allocate fewer cases than the automatic proposal.'];
 const checked=checkAudit(audit);
 if(!checked.passed)throw Error(checked.issues.join(' '));
 const before=new Map(base.allocations.map(a=>[allocationPair(a),a.cases]));
 const after=new Map(allocations.map(a=>[allocationPair(a),a.cases]));
 const changes=[...new Set([...before.keys(),...after.keys()])].filter(k=>(before.get(k)||0)!==(after.get(k)||0))
  .map(k=>{const [lot,need]=JSON.parse(k);return {lot,need,before:before.get(k)||0,after:after.get(k)||0};});
 const receivers=audit.receiverProfiles.map(n=>({id:n.id,name:n.name,priority:n.priority,requested:n.cases,
  before:count(base.allocations,n.id),after:count(allocations,n.id)}));
 const supply=audit.inventory.reduce((s,l)=>s+l.cases,0);
 return {audit,receivers,changes,baseAllocated:base.allocated,reviewedAllocated:total,
  unassignedBefore:supply-base.allocated,unassignedAfter:supply-total,
  highPriorityLosses:receivers.filter(r=>r.priority===3&&r.after<r.before).map(r=>({id:r.id,name:r.name,cases:r.before-r.after}))};
}
