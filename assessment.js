import {isAllergen} from "./allergens.js";
import {validSchedule} from "./schedule.js";
import {validItemCode,validAcceptedItems} from "./items.js";
import {reviewDateIssue} from './intake-review.js';
// Independent checks for the displayed proposal. Keep this separate from the
// planner's compatibility implementation so a planner defect can be detected.
export function verifyPair(lot,need,day){
 const issues=[];
 // Independent matching logic, including conservative wheat/gluten overlap.
 const excluded=a=>need.avoid.includes(a)||(a==="wheat"&&need.avoid.includes("gluten"))||(a==="gluten"&&need.avoid.includes("wheat"));
 if(lot.evidence!=="verified")issues.push("Intake evidence pending");
 if(lot.evidence==='verified'&&lot.intakeReview!==undefined){const issue=reviewDateIssue(lot.intakeReview,day);if(issue)issues.push(issue);}
 if(lot.packaging!==undefined&&lot.packaging!=="intact")issues.push("Packaging damaged or unknown");
 if(lot.recall!==undefined&&lot.recall!=="clear")issues.push("Recall status held or unknown");
 if(need.category!=="Any"&&need.category!==lot.category)issues.push("Category mismatch");
 if(need.acceptedItems!==undefined){
  if(!validAcceptedItems(need.acceptedItems))issues.push("Item requirements invalid");
  else if(!validItemCode(lot.itemCode))issues.push("Item identity not recorded");
  else if(!need.acceptedItems.includes(lot.itemCode))issues.push("Item not requested");
 }
 if(Array.isArray(need.avoid)&&need.avoid.length){
  if(lot.crossContact!=="documented"||!Array.isArray(lot.crossContactAllergens))issues.push("Cross-contact information unknown");
  else if(lot.crossContactAllergens.some(a=>!isAllergen(a)))issues.push("Cross-contact information unknown");
  else if(lot.crossContactAllergens.some(excluded))issues.push("Excluded cross-contact allergen");
 }
 if(!Array.isArray(lot.allergens)||!Array.isArray(need.avoid)||lot.allergens.some(a=>!isAllergen(a))||need.avoid.some(a=>!isAllergen(a)))issues.push("Allergen declarations invalid");
 else if(lot.allergens.some(excluded))issues.push("Excluded allergen");
 const parseDate=value=>{
  if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return NaN;
  const ms=Date.parse(value+"T00:00:00.000Z");
  return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===value?ms:NaN;
 };
 const start=parseDate(day),expiry=parseDate(lot.expires);
 if(need.requestWindow===null)issues.push('Receiver request not confirmed');
 else if(need.requestWindow!==undefined){
  const w=need.requestWindow,confirmed=parseDate(w?.confirmedOn),until=parseDate(w?.reviewBy);
  if(!w||typeof w!=='object'||Array.isArray(w)||Object.keys(w).some(k=>!['confirmedOn','reviewBy'].includes(k))||
     !Number.isFinite(confirmed)||!Number.isFinite(until)||confirmed>until||!Number.isFinite(start)||!Number.isSafeInteger(need.transit)||need.transit<0)issues.push('Receiver request review invalid');
  else if(start<confirmed)issues.push('Receiver request not yet confirmed');
  else if(start+need.transit*86400000>until)issues.push('Receiver request review expired');
 }
 if(!Number.isSafeInteger(need.transit)||need.transit<0||!Number.isSafeInteger(need.minDays)||need.minDays<0||!Number.isFinite(start)||!Number.isFinite(expiry)){
  issues.push("Arrival dates or minimum life invalid");
 }else{
  const arrival=start+need.transit*86400000;
  if(expiry-arrival<need.minDays*86400000)issues.push("Insufficient days on arrival");
  if(!Number.isFinite(arrival)||Math.abs(arrival)>8640000000000000)issues.push("Arrival date invalid");
  else {
   const weekday=new Date(arrival).getUTCDay();
   if((need.closedWeekdays||[]).includes(weekday))issues.push("Receiver closed on arrival");
   if(!validSchedule(need))issues.push("Receiving schedule invalid");
   else if(need.receivingWindows!==undefined){
    if(need.arrivalMinute==null)issues.push("Arrival time not recorded");
    else {
     let inside=false;
     for(const window of need.receivingWindows)if(window.day===weekday&&window.start<=need.arrivalMinute&&window.end>need.arrivalMinute)inside=true;
     if(!inside)issues.push("Outside receiving hours");
    }
   }
  }
 }
 return issues;
}

// Validate the proposal independently of the allocation algorithm.
export function assessProposal(board){
 const {lots,needs,day,result}=board;
 const lotUse=new Map(),needUse=new Map(),issues=[];
 let total=0;
 const pairChecks=new Map();
 for(const l of lots)for(const n of needs)pairChecks.set(JSON.stringify([l.id,n.id]),verifyPair(l,n,day));
 for(const a of result.allocations){
  const l=lots.find(x=>x.id===a.lot),n=needs.find(x=>x.id===a.need);
  if(!l||!n){issues.push("Unknown source or receiver");continue;}
  if(!Number.isSafeInteger(a.cases)||a.cases<=0){issues.push("Invalid case quantity");continue;}
  const blocks=pairChecks.get(JSON.stringify([l.id,n.id]));
  if(blocks.length)issues.push(a.lot+" / "+a.need+": "+blocks.join(", "));
  lotUse.set(l.id,(lotUse.get(l.id)||0)+a.cases);
  needUse.set(n.id,(needUse.get(n.id)||0)+a.cases);total+=a.cases;
 }
 for(const l of lots)if((lotUse.get(l.id)||0)>l.cases)issues.push(l.id+" exceeds source cases");
 for(const n of needs)if((needUse.get(n.id)||0)>n.cases)issues.push(n.id+" exceeds receiver capacity");
 // Check shared physical capacity separately from each request line's quantity.
 const sites=new Map();
 for(const n of needs){
  if(n.siteId===undefined&&n.siteCapacity===undefined)continue;
  if(typeof n.siteId!=="string"||!/^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/.test(n.siteId)||!Number.isSafeInteger(n.siteCapacity)||n.siteCapacity<0||n.siteCapacity>1000){issues.push(n.id+" has invalid shared site capacity");continue;}
  const site=sites.get(n.siteId)||{capacity:n.siteCapacity,used:0};
  if(site.capacity!==n.siteCapacity)issues.push("Conflicting capacity for site "+n.siteId);
  site.used+=needUse.get(n.id)||0;sites.set(n.siteId,site);
 }
 for(const [id,site] of sites)if(site.used>site.capacity)issues.push(id+" exceeds shared site capacity");
 if(total!==result.allocated)issues.push("Allocated total differs from match rows");
 if(needs.reduce((s,n)=>s+n.cases,0)!==result.requested)issues.push("Requested total differs from receiver capacity");
 return {passed:issues.length===0,issues,matchCount:result.allocations.length,checkedPairs:pairChecks.size,blockedPairs:[...pairChecks.values()].filter(b=>b.length).length,allocated:total};
}

/** Recorded blockers that a change of review status cannot resolve. */
export function intakeBlockers(lot){
 const blockers=[];
 if(lot.packaging!==undefined&&lot.packaging!=="intact")blockers.push("Packaging damaged or unknown");
 if(lot.recall!==undefined&&lot.recall!=="clear")blockers.push("Recall status held or unknown");
 return blockers;
}

/** Identify the most consequential simulated review for the current draft. */
export function decisionBrief(board,previewReview){
 const held=board.result.held;
 const candidates=held.filter(id=>{
  const lot=board.lots?.find(l=>l.id===id);
  return !lot||!intakeBlockers(lot).length;
 }).map(id=>{
  const result=previewReview(id);
  return {id,gain:result.allocated-board.result.allocated};
 }).sort((a,b)=>b.gain-a.gain||a.id.localeCompare(b.id));
 if(candidates.length)return {kind:"review",...candidates[0]};
 if(held.length){
  const id=[...held].sort()[0],lot=board.lots.find(l=>l.id===id);
  return {kind:"hold",id,blockers:intakeBlockers(lot)};
 }
 const unfilled=board.result.requested-board.result.allocated;
 return unfilled>0?{kind:"unfilled",unfilled}:{kind:"complete"};
}
