import {parseScenario,SCENARIO_SCHEMA} from "./scenario.js";
import {assessProposal,verifyPair,intakeBlockers} from "./assessment.js";
import {validReview,reviewDateIssue,REVIEW_PROTOCOL} from "./intake-review.js";
import {checkAllocationReview} from './allocation-review-contract.js';

// Check the exported claims using the independent compatibility checker.
// A valid digest alone cannot prove a proposal is valid or authentic.
export function checkAudit(audit,{requireLocal=false}={}){
 const issues=[];
 const fail=message=>{issues.push(message);};
 const qty=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000;
 const id=s=>typeof s==="string"&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/.test(s);
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 if(!audit||!["lotbridge-draft/1","lotbridge-draft/2"].includes(audit.schema)||!["lotbridge-compatibility/5","lotbridge-compatibility/6"].includes(audit.compatibilityRules)){
  return {passed:false,issues:["Unsupported audit or compatibility version."]};
 }
 const legacy=audit.schema==='lotbridge-draft/1',local=audit.scenario==='Local user-provided scenario';
 if(requireLocal&&(!local||legacy))return {passed:false,issues:['A current local proposal is required. Synthetic and legacy drafts are rejected.']};
 if(legacy&&audit.allocationReview!==undefined)return {passed:false,issues:['Legacy drafts cannot contain coordinator reviews.']};
 if(!local&&audit.scenario!=='Synthetic shelf-stable inventory')return {passed:false,issues:['Unknown scenario kind.']};
 if(legacy&&(local||audit.reviewProtocol!==undefined))return {passed:false,issues:['Legacy local drafts lack required review evidence. Re-import and review the scenario.']};
 if(!legacy&&audit.compatibilityRules!=='lotbridge-compatibility/6')return {passed:false,issues:['Current drafts require compatibility version 6.']};
 const {inventory:lots,receiverProfiles:needs,allocations,planningDate:day,checks,unfilled}=audit;
 if(!Array.isArray(lots)||lots.length>100||!Array.isArray(needs)||needs.length>100||
    !Array.isArray(allocations)||allocations.length>10000||!Array.isArray(checks)||!Array.isArray(unfilled)){
  return {passed:false,issues:["Invalid audit collections."]};
 }
 if(lots.some(l=>!l||!id(l.id)||!qty(l.cases)||!Array.isArray(l.allergens))||
    needs.some(n=>!n||!id(n.id)||!qty(n.cases)||!Array.isArray(n.avoid))||
    new Set(lots.map(l=>l.id)).size!==lots.length||new Set(needs.map(n=>n.id)).size!==needs.length){
  return {passed:false,issues:["Invalid or duplicate inventory or receiver records."]};
 }
 if(audit.compatibilityRules==='lotbridge-compatibility/5'&&needs.some(n=>n.requestWindow!==undefined)){
  return {passed:false,issues:['Request review windows require compatibility version 6.']};
 }
 if(!legacy&&local){
  if(audit.reviewProtocol!==REVIEW_PROTOCOL)fail('Missing or unknown local intake review protocol.');
  for(const n of needs)if(!Object.hasOwn(n,'requestWindow'))fail('Missing receiver review window state for '+n.id+'.');
 }
 if(!legacy&&!local&&audit.reviewProtocol!==undefined)fail('Synthetic drafts cannot claim a local intake review protocol.');
 if(audit.reviewProtocol!==undefined){
  if(audit.reviewProtocol!==REVIEW_PROTOCOL)fail("Unknown intake review protocol.");
  if(audit.scenario!=="Local user-provided scenario")fail("Intake protocol requires a local scenario.");
  for(const l of lots){
   if(l.evidence==="verified"&&!validReview(l.intakeReview))fail("Missing or invalid local review for "+l.id+".");
   if(l.evidence==='verified'&&validReview(l.intakeReview)){const issue=reviewDateIssue(l.intakeReview,day);if(issue)fail(issue+' for '+l.id+'.');}
   if(l.evidence==="verified"&&intakeBlockers(l).length)fail("Unresolved local intake blocker for "+l.id+".");
   if(l.evidence==="pending"&&l.intakeReview!==undefined)fail("Pending lot has a review record: "+l.id+".");
  }
 }
 if(allocations.some(a=>!a||!id(a.lot)||!id(a.need)||!qty(a.cases)||a.cases===0)){
  return {passed:false,issues:["Invalid allocation row."]};
 }
 try{
  if(!["lotbridge-policy/1","lotbridge-policy/2-coverage"].includes(audit.policy))throw Error("Unknown policy.");
  if(lots.some(l=>!["pending","verified"].includes(l.evidence)))throw Error("Invalid intake status.");
  const inputs={schema:SCENARIO_SCHEMA,day,lots:lots.map(({id,name,category,cases,expires,source,allergens,packaging,recall,crossContact,crossContactAllergens,itemCode})=>({id,name,category,cases,expires,source,allergens,packaging,recall,crossContact,crossContactAllergens,itemCode})),needs};
  parseScenario(JSON.stringify(inputs));
 }catch(e){return {passed:false,issues:["Invalid recorded inputs: "+e.message]};}
 if(!Array.isArray(audit.sources)||audit.sources.length!==lots.length||
    lots.some(l=>audit.sources.filter(s=>s&&s.id===l.id&&s.record===l.source&&s.evidence===l.evidence).length!==1)){
  fail("Source summaries differ from inventory records.");
 }
 if(!Array.isArray(audit.capacityOverrides)||audit.capacityOverrides.some(o=>!o||!id(o.id)||!qty(o.sourceCases)||!qty(o.scenarioCases)||!needs.some(n=>n.id===o.id&&n.cases===o.scenarioCases))){
  fail("Invalid capacity override summary.");
 }
 const pairs=allocations.map(a=>JSON.stringify([a.lot,a.need]));
 if(new Set(pairs).size!==pairs.length)fail("Duplicate allocation pair.");
 const allocated=allocations.reduce((s,a)=>s+a.cases,0),requested=needs.reduce((s,n)=>s+n.cases,0);
 try{
  issues.push(...checkAllocationReview(audit));
  const assessment=assessProposal({day,lots,needs,result:{allocations,allocated,requested}});
  issues.push(...assessment.issues);
  const expected=lots.flatMap(l=>needs.map(n=>({lot:l.id,receiver:n.id,blocks:verifyPair(l,n,day).sort()})));
  const actual=new Map();
  for(const c of checks){
   if(!c||!id(c.lot)||!id(c.receiver)||!Array.isArray(c.blocks)||c.blocks.some(b=>typeof b!=="string")){fail("Invalid compatibility row.");continue;}
   const k=JSON.stringify([c.lot,c.receiver]);if(actual.has(k))fail("Duplicate compatibility row.");
   actual.set(k,[...c.blocks].sort());
  }
  if(actual.size!==expected.length)fail("Compatibility row count differs.");
  for(const c of expected)if(!same(actual.get(JSON.stringify([c.lot,c.receiver])),c.blocks))fail("Compatibility mismatch for "+c.lot+" / "+c.receiver+".");
  const remaining=new Map();
  for(const n of unfilled){
   if(!n||!id(n.id)||!qty(n.cases)||remaining.has(n.id)){fail("Invalid unfilled row.");continue;}
   remaining.set(n.id,n.cases);
  }
  if(remaining.size!==needs.length)fail("Unfilled row count differs.");
  for(const n of needs){
   const count=allocations.filter(a=>a.need===n.id).reduce((s,a)=>s+a.cases,0);
   if(remaining.get(n.id)!==n.cases-count)fail("Unfilled count mismatch for "+n.id+".");
  }
 }catch(e){fail("Invalid audit data: "+e.message);}
 return {passed:issues.length===0,issues,allocated,requested,...(legacy?{legacy:true}:{})};
}
