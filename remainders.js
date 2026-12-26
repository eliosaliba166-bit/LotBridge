import {verifyPair} from './assessment.js';

const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
export function explainRemainders(board){
 const {lots,needs,day,result}=board;
 const used=id=>result.allocations.filter(a=>a.lot===id).reduce((s,a)=>s+a.cases,0);
 const filled=id=>result.allocations.filter(a=>a.need===id).reduce((s,a)=>s+a.cases,0);
 const remaining=lots.map(l=>({id:l.id,name:l.name,cases:l.cases-used(l.id),evidence:l.evidence})).filter(l=>l.cases>0);
 const unfilled=needs.map(n=>{
  const start=Date.parse(day+'T00:00:00Z'),arrival=new Date(start+n.transit*86400000);
  const weekday=days[arrival.getUTCDay()]||'Unknown';
  const sources=lots.map(l=>{
   const assignedTo=result.allocations.filter(a=>a.lot===l.id&&a.need!==n.id).map(a=>({
    id:a.need,name:needs.find(r=>r.id===a.need)?.name||a.need,cases:a.cases}));
   return {id:l.id,name:l.name,remaining:l.cases-used(l.id),blocks:verifyPair(l,n,day),assignedTo,
    assignedElsewhere:assignedTo.reduce((s,a)=>s+a.cases,0)};
  });
  const siteUsed=n.siteId===undefined?null:result.allocations.filter(a=>needs.some(r=>r.id===a.need&&r.siteId===n.siteId)).reduce((s,a)=>s+a.cases,0);
  return {id:n.id,name:n.name,cases:n.cases-filled(n.id),arrivalDay:weekday,
   closedOnArrival:(n.closedWeekdays||[]).includes(arrival.getUTCDay()),
   closedDays:(n.closedWeekdays||[]).map(i=>days[i]).filter(Boolean),sources,
   siteFull:siteUsed!==null&&siteUsed>=n.siteCapacity,siteCapacity:n.siteCapacity};
 }).filter(n=>n.cases>0);
 return {remaining,unfilled};
}

// Describe this draft without claiming that a different allocation is impossible.
export function remainderExplanation(gap){
 const plain={
  'Intake evidence pending':'intake check pending','Excluded allergen':'excluded allergen',
  'Excluded cross-contact allergen':'possible excluded allergen','Cross-contact information unknown':'cross-contact unknown',
  'Category mismatch':'category does not match','Item not requested':'item not requested',
  'Item identity not recorded':'item identity missing','Insufficient days on arrival':'too little time before best-before',
  'Receiver closed on arrival':'closed on arrival','Outside receiving hours':'outside receiving hours',
  'Arrival time not recorded':'arrival time missing','Packaging damaged or unknown':'packaging needs review',
  'Recall status held or unknown':'recall status needs review'
 };
 const compatible=gap.sources.filter(s=>!s.blocks.length);
 const elsewhere=new Map();
 for(const l of compatible)for(const a of l.assignedTo){
  const row=elsewhere.get(a.id)||{id:a.id,name:a.name,cases:0};row.cases+=a.cases;elsewhere.set(a.id,row);
 }
 return {arrival:gap.arrivalDay,closed:gap.closedOnArrival,closedDays:gap.closedDays,
  eligibleUnassigned:compatible.reduce((s,l)=>s+l.remaining,0),
  eligibleElsewhere:compatible.reduce((s,l)=>s+l.assignedElsewhere,0),
  elsewhere:[...elsewhere.values()],
  blocked:gap.sources.filter(s=>s.remaining>0&&s.blocks.length).map(s=>({name:s.name,cases:s.remaining,
   reasons:s.blocks.map(b=>plain[b]||b)})),siteFull:gap.siteFull,siteCapacity:gap.siteCapacity};
}
