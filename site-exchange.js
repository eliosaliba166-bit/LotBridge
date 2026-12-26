import {parseScenario,serializeScenario,SCENARIO_SCHEMA} from './scenario.js';
import {siteCaps} from './site-capacity.js';
import {plan} from './planner.js';
import {assessProposal} from './assessment.js';

export const SITE_PACKET_SCHEMA='lotbridge-site-request/1';
const keys=['id','name','category','cases','minDays','transit','avoid','closedWeekdays','priority','arrivalMinute','receivingWindows','acceptedItems','requestWindow'];
const fields=(o,allowed)=>{
 if(!o||typeof o!=='object'||Array.isArray(o)||Object.keys(o).some(k=>!allowed.includes(k)))throw Error('Unexpected request fields.');
};
const pick=n=>Object.fromEntries(keys.filter(k=>n[k]!==undefined).map(k=>[k,structuredClone(n[k])]));
// A dummy lot only invokes the same strict input validation as a scenario.
// It is never included in a packet or used for allocation.
const dummy={id:'CHECK',name:'Validation only',category:'Grains',cases:0,expires:'2027-01-01',source:'Validation',allergens:[],packaging:'unknown',recall:'unknown'};

export function parseSitePacket(input){
 if(typeof input!=='string'||input.length>30000)throw Error('Request must be JSON under 30,000 characters.');
 let packet;try{packet=JSON.parse(input);}catch{throw Error('Request is not valid JSON.');}
 fields(packet,['schema','siteId','siteCapacity','lines']);
 if(packet.schema!==SITE_PACKET_SCHEMA||!Array.isArray(packet.lines)||!packet.lines.length||packet.lines.length>8)throw Error('Unsupported site request.');
 for(const line of packet.lines)fields(line,keys);
 const needs=packet.lines.map(n=>({...n,siteId:packet.siteId,siteCapacity:packet.siteCapacity}));
 // Explicitly require a site even when both fields were omitted.
 if(siteCaps(needs).size!==1)throw Error('A site ID and shared capacity are required.');
 const validated=parseScenario(JSON.stringify({schema:SCENARIO_SCHEMA,day:'2027-01-01',lots:[dummy],needs}));
 return {schema:SITE_PACKET_SCHEMA,siteId:packet.siteId,siteCapacity:packet.siteCapacity,lines:validated.needs.map(pick)};
}

export function sitePacket(board,siteId){
 const caps=siteCaps(board.needs);
 if(!caps.has(siteId))throw Error('Unknown shared site.');
 return parseSitePacket(JSON.stringify({schema:SITE_PACKET_SCHEMA,siteId,siteCapacity:caps.get(siteId),
  lines:board.needs.filter(n=>n.siteId===siteId).map(pick)}));
}

export function exampleSitePacket(){
 return {schema:SITE_PACKET_SCHEMA,siteId:'SITE-A',siteCapacity:12,lines:[
  {id:'A-RICE',name:'Site A · rice',category:'Grains',acceptedItems:['rice'],cases:10,minDays:14,transit:1,avoid:[],closedWeekdays:[],priority:3,requestWindow:{confirmedOn:'2027-01-01',reviewBy:'2027-01-31'}},
  {id:'A-BEANS',name:'Site A · beans',category:'Pulses',acceptedItems:['beans'],cases:10,minDays:14,transit:1,avoid:[],closedWeekdays:[],priority:2,requestWindow:{confirmedOn:'2027-01-01',reviewBy:'2027-01-31'}}
 ]};
}

// Build a preview without changing the board. Replacing a site's lines is explicit.
export function previewSitePacket(board,input){
 const packet=parseSitePacket(input),prior=board.needs.filter(n=>n.siteId===packet.siteId);
 const others=board.needs.filter(n=>n.siteId!==packet.siteId);
 if(packet.lines.some(n=>others.some(o=>o.id===n.id)))throw Error('A request ID belongs to another site or an independent line.');
 const incoming=packet.lines.map(n=>({...n,siteId:packet.siteId,siteCapacity:packet.siteCapacity}));
 const needs=[...others,...incoming];
 // Validate the whole scenario, including limits and duplicate IDs.
 parseScenario(serializeScenario({...board,needs}));
 const lots=board.localOnly?board.lots:board.lots.map(l=>({...l,evidence:'pending'}));
 const result=plan(lots,needs,board.day,board.policy||'priority');
 const check=assessProposal({...board,lots,needs,result});
 if(!check.passed)throw Error('Proposed site request failed validation.');
 const before=new Map(prior.map(n=>[n.id,n]));
 const changes=incoming.map(n=>({id:n.id,status:!before.has(n.id)?'New':
  JSON.stringify({...pick(before.get(n.id)),siteId:packet.siteId,siteCapacity:before.get(n.id).siteCapacity})===JSON.stringify({...pick(n),siteId:packet.siteId,siteCapacity:n.siteCapacity})?'Unchanged':'Changed'}));
 for(const n of prior)if(!incoming.some(x=>x.id===n.id))changes.push({id:n.id,status:'Removed'});
 const display=value=>value===undefined?'Not recorded':typeof value==='object'?JSON.stringify(value):String(value);
 const details=changes.map(c=>{
  const old=before.get(c.id),next=incoming.find(n=>n.id===c.id);
  const names=[...keys.filter(k=>k!=='id'),'siteCapacity'];
  return {id:c.id,fields:names.filter(k=>display(old?.[k])!==display(next?.[k])).map(k=>({field:k,before:display(old?.[k]),after:display(next?.[k])}))};
 });
 // Isolate the request's effect from the demo-to-local intake reset.
 const comparison=board.localOnly?result:plan(board.lots,needs,board.day,board.policy||'priority');
 const count=(rows,id)=>rows.filter(a=>a.need===id).reduce((sum,a)=>sum+a.cases,0);
 const oldNeeds=new Map(board.needs.map(n=>[n.id,n])),newNeeds=new Map(needs.map(n=>[n.id,n]));
 const allocationChanges=[...new Set([...oldNeeds.keys(),...newNeeds.keys()])].map(id=>{
  const old=oldNeeds.get(id),next=newNeeds.get(id),before=count(board.result.allocations,id),after=count(comparison.allocations,id);
  return {id,name:(next||old).name,incomingSite:(next||old).siteId===packet.siteId,
   requestedBefore:old?.cases??0,requestedAfter:next?.cases??0,before,after,delta:after-before};
 }).filter(r=>r.delta!==0||r.requestedBefore!==r.requestedAfter);
 const otherCasesLost=allocationChanges.filter(r=>!r.incomingSite&&r.delta<0).reduce((sum,r)=>sum-r.delta,0);
 return {packet,needs,changes,details,beforeAllocated:board.result.allocated,afterAllocated:result.allocated,
  comparisonAllocated:comparison.allocated,allocationChanges,otherCasesLost,replacing:prior.length>0};
}
