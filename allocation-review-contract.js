import {plan} from './planner.js';

export const ALLOCATION_REVIEW='lotbridge-allocation-review/1';
export const ALLOCATION_REASONS=Object.freeze({
 'site-preference':'Receiver preference confirmed by coordinator',
 'operational-priority':'Operational priority confirmed by coordinator',
 'hold-back':'Hold back cases for separate review',
 'other':'Other coordinator judgment'
});
const pair=a=>JSON.stringify([a.lot,a.need]);
const canonical=rows=>JSON.stringify([...rows].sort((a,b)=>pair(a).localeCompare(pair(b))).map(({lot,need,cases})=>({lot,need,cases})));
export function checkAllocationReview(audit){
 const r=audit.allocationReview;
 if(r!==undefined&&(!r||r.schema!==ALLOCATION_REVIEW||typeof r.reason!=='string'||!Object.hasOwn(ALLOCATION_REASONS,r.reason)||
    typeof r.reference!=='string'||!/^[A-Za-z0-9][A-Za-z0-9_-]{1,47}$/.test(r.reference)||
    !['lotbridge-policy/1','lotbridge-policy/2-coverage'].includes(audit.policy)))return ['Invalid coordinator review record.'];
 if(audit.schema==='lotbridge-draft/1')return [];
 try{
  const base=plan(audit.inventory,audit.receiverProfiles,audit.planningDate,audit.policy==='lotbridge-policy/1'?'priority':'coverage');
  if(r===undefined)return sameAllocations(base.allocations,audit.allocations)?[]:['Allocation differs from the recorded automatic policy without a coordinator review.'];
  const total=audit.allocations.reduce((s,a)=>s+a.cases,0);
  if(r.baseAllocated!==base.allocated||r.reviewedAllocated!==total||canonical(base.allocations)===canonical(audit.allocations))
   return ['Coordinator review totals or changes differ from the recorded proposal.'];
 }catch{return ['Unable to reproduce the base proposal for coordinator review.'];}
 return [];
}
export function sameAllocations(a,b){return canonical(a)===canonical(b);}
export const allocationPair=pair;
