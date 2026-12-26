import {readTable} from './spreadsheet.js';
import {daysBetween} from './planner.js';

const columns=['receiver_id','requested_cases','received_cases','days_received'];
function count(value,label){
 if(!/^\d+$/.test(value)||!Number.isSafeInteger(Number(value))||Number(value)>100000000)
  throw Error(label+' must be a whole number from 0 to 100,000,000.');
 return Number(value);
}
const fraction=(n,d)=>d===0?null:n/d;

// Compare historical reports with a prospective supplement. Reserved and proposed
// cases remain separate from reported receipts.
export function reviewHistory(draft,{table,start,end,kind='unverified-local'}){
 if(draft?.schema!=='lotbridge-supplement/1'||!['unverified-local','synthetic'].includes(kind))throw Error('Open a supplemental draft first.');
 const span=daysBetween(start,end)+1;
 if(span<1||span>3660||daysBetween(end,draft.originalPlanningDate)<1)
  throw Error('Use a valid historical window ending before the original planning date, up to 3,660 days.');
 const rows=readTable(table,columns),balances=new Map(draft.balances.needs.map(n=>[n.id,n])),seen=new Set();
 if(rows.length!==balances.size)throw Error('Include exactly one history row for every receiver.');
 const results=rows.map(row=>{
  const id=row.receiver_id,b=balances.get(id);
  if(!b||seen.has(id))throw Error('History contains an unknown or duplicate receiver ID.');
  seen.add(id);
  const requested=count(row.requested_cases,'Requested cases'),received=count(row.received_cases,'Received cases'),
   daysReceived=count(row.days_received,'Days received');
  if(daysReceived>span||(received===0)!==(daysReceived===0))throw Error('Days received must match the reported quantities and date window.');
  const additional=draft.allocations.filter(a=>a.need===id).reduce((s,a)=>s+a.cases,0);
  const totalRequested=requested+b.recorded,reported=received+b.reported,otherReserved=b.otherReserved||0,
   projected=reported+b.reserved+otherReserved+additional;
  return {receiver:id,historicalRequested:requested,historicalReceived:received,historicalDaysReceived:daysReceived,
   currentRequested:b.recorded,currentReported:b.reported,stillReserved:b.reserved,otherReserved,additionalProposed:additional,
   reportedCoverage:fraction(reported,totalRequested),projectedCoverage:fraction(projected,totalRequested)};
 });
 return {schema:'lotbridge-history-review/1',originalProposalSha256:draft.originalProposalSha256,
  originalPlanningDate:draft.originalPlanningDate,supplementDate:draft.planningDate,
  inputKind:draft.inputKind==='synthetic'&&kind==='synthetic'?'synthetic':'unverified-local',
  proposalKind:draft.inputKind,historyKind:kind,start,end,receivers:results,
  limitations:['Historical entries are unverified. Days received are distinct dates with any receipt, not delivery counts.',
   'Projected coverage assumes outstanding reservations and the additional proposal are received. It is not an observed outcome.',
   'Coverage measures cases against recorded requests. It does not establish need, fairness or safety.']};
}

export function historyExample(draft){
 const rows=draft.balances.needs.map((n,i)=>[n.id,40,Math.min(40,i*15),i===0?0:Math.min(3,i)]);
 return [columns.join('\t'),...rows.map(r=>r.join('\t'))].join('\n');
}

export function historyCsv(review){
 const cell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s.trimStart()))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
 const header=['Receiver ID','History start','History end','Historical requested','Historical received','Historical days received',
  'Current requested','Current reported','Still reserved','Other reserved','Additional proposed','Reported coverage fraction','Projected coverage fraction','History kind','Proposal kind','Proposal SHA256'];
 const rows=review.receivers.map(r=>[r.receiver,review.start,review.end,r.historicalRequested,r.historicalReceived,r.historicalDaysReceived,
  r.currentRequested,r.currentReported,r.stillReserved,r.otherReserved,r.additionalProposed,r.reportedCoverage,r.projectedCoverage,review.historyKind,review.proposalKind,review.originalProposalSha256]);
 return [header,...rows].map(row=>row.map(cell).join(',')).join('\r\n');
}
