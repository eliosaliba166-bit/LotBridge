import {studyFixture} from "./study-data.js";
import {requestWindowIssue,validRequestWindow} from './request-window.js';
import {isAllergen} from "./allergens.js";
import {validSchedule} from "./schedule.js";
import {validAcceptedItems} from "./items.js";
import {isReceiverCategory} from "./categories.js";
import {parseScenario} from "./scenario.js";
import {initial,clone} from "./data.js";
import {plan,reasons} from "./planner.js";
import {previewSitePacket} from './site-exchange.js';
import {validReview,reviewDateIssue,REVIEW_PROTOCOL} from './intake-review.js';
import {intakeBlockers} from './assessment.js';
import {previewCapacityOnBoard} from './capacity-preview.js';
export {previewCapacityOnBoard} from './capacity-preview.js';
const studyVariant=typeof location!=="undefined"?new URLSearchParams(location.search).get("study"):null;
const baseBoard=["A","B"].includes(studyVariant)?studyFixture(studyVariant):initial;
let board=clone(baseBoard);
let peerImports={};
let localBase=null;
export function getBoard(){const capacityOverrides=board.needs.flatMap(n=>{const base=peerImports[n.id]?.profile||(localBase||baseBoard).needs.find(x=>x.id===n.id);return base&&base.cases!==n.cases?[{id:n.id,sourceCases:base.cases,scenarioCases:n.cases}]:[];});return {...clone(board),peerImports:clone(peerImports),capacityOverrides,result:plan(board.lots,board.needs,board.day,board.policy||"priority")};}
export function checkPair(lot,need){const l=board.lots.find(x=>x.id===lot),n=board.needs.find(x=>x.id===need);if(!l||!n)return {ok:false,reason:"Unknown lot or receiver"};const findings=reasons(l,n,board.day);return {ok:true,eligible:!findings.length,reasons:findings,lot,need};}
export function resetBoard(){board=clone(baseBoard);peerImports={};localBase=null;}
export function setEvidence(id,status,review){
 if(!["verified","pending"].includes(status))throw Error("Invalid evidence status");
 const lot=board.lots.find(x=>x.id===id);if(!lot)throw Error("Unknown lot");
 if(board.localOnly&&status==="verified"){
  if(intakeBlockers(lot).length)throw Error("Resolve recorded intake blockers first");
  if(!validReview(review))throw Error("Record the responsible lead's review first");
  const dateIssue=reviewDateIssue(review,board.day);if(dateIssue)throw Error(dateIssue);
  lot.intakeReview={protocol:REVIEW_PROTOCOL,role:review.role,reference:review.reference,date:review.date,
   checks:{labels:true,handling:true,recall:true,crossContact:true}};
 }else delete lot.intakeReview;
 lot.evidence=status;
 if(!board.localOnly)lot.source=status==="verified"?"Simulated review for "+id:"Awaiting intake review";
}
export function setDay(day){
 if(board.localOnly&&board.lots.some(l=>l.evidence==='verified'&&reviewDateIssue(l.intakeReview,day)))
  throw Error('Planning date cannot precede a recorded intake review. Revoke or update the review first.');
 plan(board.lots,board.needs,day);board.day=day;
}
export function addNeeds(needs){if(!Array.isArray(needs)||needs.some(n=>board.needs.some(x=>x.id===n.id)))throw Error("Duplicate receiver");plan(board.lots,[...board.needs,...needs],board.day);board.needs.push(...clone(needs));}
export function validatePeerProfile(n){
 const current=board.needs.find(x=>x.id===n?.id);
 // A peer may use a newer schema. Dropping unknown restrictions could make an
 // incompatible lot appear eligible, so require an explicit supported profile.
 const allowed=["id","name","category","cases","minDays","transit","avoid","closedWeekdays","priority","arrivalMinute","receivingWindows","acceptedItems"];
 if(!n||typeof n!=="object"||Array.isArray(n)||Object.keys(n).some(k=>!allowed.includes(k)))throw Error("Invalid receiver profile: unsupported fields");
 if(!current||typeof n.name!=="string"||!n.name.trim()||n.name.length>80||!isReceiverCategory(n.category)||
  !Number.isSafeInteger(n.cases)||n.cases<0||n.cases>1000||!Number.isSafeInteger(n.minDays)||n.minDays<0||n.minDays>365||
  !Number.isSafeInteger(n.transit)||n.transit<0||n.transit>365||!Array.isArray(n.avoid)||n.avoid.some(x=>!isAllergen(x))||
  (n.closedWeekdays!==undefined&&(!Array.isArray(n.closedWeekdays)||n.closedWeekdays.some(x=>!Number.isInteger(x)||x<0||x>6)))||
  !validSchedule(n)||(n.acceptedItems!==undefined&&!validAcceptedItems(n.acceptedItems))||![1,2,3].includes(n.priority))throw Error("Invalid receiver profile");
 return {id:n.id,name:n.name,category:n.category,cases:n.cases,minDays:n.minDays,transit:n.transit,avoid:[...new Set(n.avoid)],closedWeekdays:[...new Set(n.closedWeekdays||[])],priority:n.priority,
 ...(n.arrivalMinute!==undefined?{arrivalMinute:n.arrivalMinute}:{}),...(n.receivingWindows!==undefined?{receivingWindows:n.receivingWindows.map(w=>({...w}))}:{}),
 ...(n.acceptedItems!==undefined?{acceptedItems:[...n.acceptedItems]}:{})};
}
// Inspect a proposed replacement without modifying the current draft.
export function previewPeerProfile(n){
 const clean=validatePeerProfile(n),current=board.needs.find(x=>x.id===clean.id);
 const fields=["name","category","cases","minDays","transit","avoid","closedWeekdays","priority","arrivalMinute","receivingWindows","acceptedItems"];
 const value=(record,key)=>record[key]===undefined?"Not recorded":typeof record[key]==="object"?JSON.stringify(record[key]):String(record[key]);
 const changes=fields.filter(key=>value(current,key)!==value(clean,key)).map(key=>({field:key,before:value(current,key),after:value(clean,key)}));
 const newlyEligible=[],noLongerEligible=[];
 for(const lot of board.lots){
  const before=reasons(lot,current,board.day).length===0,after=reasons(lot,clean,board.day).length===0;
  if(!before&&after)newlyEligible.push(lot.id);
  if(before&&!after)noLongerEligible.push(lot.id);
 }
 return {profile:clean,changes,newlyEligible,noLongerEligible};
}
export function applyPeerProfile(n,source){
 if(board.localOnly)throw Error("Network actions are disabled for local scenarios");
 const preview=previewPeerProfile(n),clean=preview.profile;
 plan(board.lots,board.needs.map(x=>x.id===n.id?clean:x),board.day);
 board.needs=board.needs.map(x=>x.id===n.id?clean:x);
 peerImports[n.id]={source:String(source),profile:clone(clean),review:clone({
  planningDate:board.day,changes:preview.changes,newlyEligible:preview.newlyEligible,noLongerEligible:preview.noLongerEligible
 })};
}
export function previewReview(id){
 const snapshot=getBoard(),lot=snapshot.lots.find(x=>x.id===id);
 if(!lot)throw Error("Unknown lot");
 lot.evidence="verified";
 return plan(snapshot.lots,snapshot.needs,snapshot.day,snapshot.policy||"priority");
}


// Capacity disruption preview

// Counterfactual planning uses the same constraints as the active proposal.
export function previewCapacity(id,cases){
 return previewCapacityOnBoard(getBoard(),id,cases);
}
export function setCapacity(id,cases){
 const preview=previewCapacity(id,cases);
 board.needs=board.needs.map(n=>n.id===id?{...n,cases}:n);
 return preview;
}

export function previewPolicy(mode){
 const b=getBoard(),result=plan(b.lots,b.needs,b.day,mode);
 const receivers=b.needs.map(n=>{
  const count=rows=>rows.filter(a=>a.need===n.id).reduce((s,a)=>s+a.cases,0);
  return {id:n.id,name:n.name,requested:n.cases,before:count(b.result.allocations),after:count(result.allocations)};
 });
 return {mode,current:b.policy||"priority",before:b.result.allocated,after:result.allocated,receivers,result};
}
export function setPolicy(mode){
 const preview=previewPolicy(mode);
 board.policy=mode;
 return preview;
}

export function loadLocalScenario(input){
 const next=parseScenario(input);
 next.needs=next.needs.map(n=>({...n,requestWindow:n.requestWindow??null}));
 plan(next.lots,next.needs,next.day);
 board=next;localBase=clone(next);peerImports={};
 return getBoard();
}
// A site exchange is an explicit local edit. Moving from the network demo
// resets intake reviews, so simulated reviews cannot become local assertions.
export function applySitePacket(input){
 const preview=previewSitePacket(getBoard(),input);
 for(const line of preview.packet.lines){
  if(!line.requestWindow)throw Error('Confirm a review window for every incoming request line.');
  const issue=requestWindowIssue(line.requestWindow,board.day,line.transit);if(issue)throw Error(issue+' for '+line.id+'.');
 }
 if(!board.localOnly){
  board={day:board.day,lots:board.lots.map(l=>({...l,evidence:'pending'})),needs:clone(preview.needs).map(n=>({...n,requestWindow:n.requestWindow??null})),localOnly:true,policy:board.policy||'priority'};
  peerImports={};localBase=clone(board);
 }else{
  board.needs=clone(preview.needs);
  if(localBase)localBase.needs=[...localBase.needs.filter(n=>n.siteId!==preview.packet.siteId),...clone(preview.needs.filter(n=>n.siteId===preview.packet.siteId))];
 }
 return preview;
}

// Local request dates are recorded explicitly before they can support a match.
export function previewRequestWindow(id,window){
 if(!board.localOnly)throw Error('Request review is available for local records only');
 const target=board.needs.find(n=>n.id===id);if(!target)throw Error('Unknown receiver');
 if(!validRequestWindow(window))throw Error('Enter two valid dates, with review due on or after confirmation');
 const current=getBoard(),needs=current.needs.map(n=>n.id===id?{...n,requestWindow:{...window}}:n);
 const result=plan(current.lots,needs,current.day,current.policy||'priority');
 const count=(rows,key)=>rows.filter(a=>a.need===key).reduce((s,a)=>s+a.cases,0);
 return {id,window:{...window},issue:requestWindowIssue(window,current.day,target.transit),
  before:current.result.allocated,after:result.allocated,
  receivers:needs.map(n=>({id:n.id,name:n.name,before:count(current.result.allocations,n.id),after:count(result.allocations,n.id)}))};
}
export function setRequestWindow(id,window){
 const preview=previewRequestWindow(id,window);
 board.needs=board.needs.map(n=>n.id===id?{...n,requestWindow:{...preview.window}}:n);
 return preview;
}
// Public actions never expose imported records.
export function getPublicBoard(){
 if(board.localOnly)throw Error("Local scenarios are unavailable to network actions");
 return getBoard();
}
