import {reasons,plan} from "./planner.js";
import {explainRemainders,remainderExplanation} from "./remainders.js";
import {scheduleText} from "./schedule.js";

// Match whole names and IDs. A longer name takes precedence over a name
// contained inside it. Overlapping records remain ambiguous.
function identifyRecords(board,q){
 const records=[...board.lots.map(record=>({kind:'lot',record})),...board.needs.map(record=>({kind:'receiver',record}))];
 const hits=[],word=c=>!!c&&/[\p{L}\p{N}_-]/u.test(c);
 const boundary=(start,end)=>!word(Array.from(q.slice(0,start)).at(-1))&&!word(Array.from(q.slice(end))[0]);
 const tokens=[...q.matchAll(/[a-z0-9_-]+/g)].filter(m=>boundary(m.index,m.index+m[0].length));
 for(const entry of records){
  const {record}=entry,id=record.id.toLowerCase(),name=typeof record.name==='string'?record.name.trim().toLowerCase():'';
  for(const m of tokens)if(m[0]===id){
   // Plain words and very short IDs need a record label to avoid matching
   // articles or ordinary words in a sentence.
   const label=entry.kind==='lot'?/(?:\blot|\bsource|\bid)\s+$/:/(?:\breceiver|\bsite|\bid)\s+$/;
   if((/^[a-z]+$/.test(id)||id.length<=2)&&!label.test(q.slice(0,m.index)))continue;
   hits.push({...entry,start:m.index,end:m.index+m[0].length});
  }
  if(name.length<3)continue;
  for(let start=q.indexOf(name);start!==-1;start=q.indexOf(name,start+1)){
   const end=start+name.length;if(boundary(start,end))hits.push({...entry,start,end});
  }
 }
 const visible=hits.filter(h=>!hits.some(other=>other.start<=h.start&&other.end>=h.end&&
  (other.start<h.start||other.end>h.end)));
 const ambiguous=visible.some(a=>visible.some(b=>a.record!==b.record&&a.start<b.end&&b.start<a.end));
 return {ambiguous,lots:board.lots.filter(r=>visible.some(h=>h.kind==='lot'&&h.record===r)),
  needs:board.needs.filter(r=>visible.some(h=>h.kind==='receiver'&&h.record===r))};
}

/** A bounded read-only question interface. Unsupported requests fail closed. */
export function answerQuestion(board,question){
 const result=(status,answer,sources=[])=>({status,answer,sources});
 const clarify=()=>result("clarify","Specify one lot and one receiver, one record ID, or ask for allocation totals or a policy comparison.");
 if(typeof question!=="string"||!question.trim()||question.length>500)return clarify();
 if(/\b(delete|ship|approve|send|execute|transfer|commit|update)\b/i.test(question))return result("unsupported","This interface only reads the current proposal. No changes were made.");
 if(!/\b(why|what|which|how|can|could|is|are|does|check|explain|show|status|details|compare)\b/i.test(question))return clarify();
 const q=question.toLowerCase(),{lots,needs,ambiguous}=identifyRecords(board,q);
 if(ambiguous||lots.length>1||needs.length>1)return clarify();
 const lot=lots[0],need=needs[0];
 const source=(kind,id)=>({kind,id});
 if(lot&&need){
  if(!/\b(can|could|check|compatible|eligible|match|go|block|blocked|allocate|allocated|allocation|status)\b/.test(q))return clarify();
  const blocks=reasons(lot,need,board.day);
  const cases=board.result.allocations.filter(a=>a.lot===lot.id&&a.need===need.id).reduce((s,a)=>s+a.cases,0);
  return result("answered",blocks.length
   ?lot.id+" cannot be allocated to "+need.id+" under the recorded checks. "+blocks.join(". ")+"."
   :lot.id+" passes the recorded checks for "+need.id+". The current proposal assigns "+cases+" cases to this pair.",
   [source("lot",lot.id),source("receiver",need.id),source("planning date",board.day)]);
 }
 if(lot){
  if(/\bwhy\b/.test(q)&&/\b(held|hold|pending)\b/.test(q)){
   const blockers=[];
   if(lot.evidence!=='verified')blockers.push('intake evidence is pending');
   if(lot.packaging!==undefined&&lot.packaging!=='intact')blockers.push('packaging is '+lot.packaging);
   if(lot.recall!==undefined&&lot.recall!=='clear')blockers.push('recall status is '+lot.recall);
   return result('answered',lot.id+(blockers.length?' has recorded intake blockers: '+blockers.join('. ')+'.':
    ' has no recorded intake blocker. A receiver-specific check may still block a match.'),
    [source('lot',lot.id),source('planning date',board.day)]);
  }
  if(!/\b(status|hold|held|pending|review|record|expiry|expires|cases|allocated|allocation|packaging|recall|lot|source|item)\b/.test(q))return clarify();
  const cases=board.result.allocations.filter(a=>a.lot===lot.id).reduce((s,a)=>s+a.cases,0);
  return result("answered",lot.id+" has "+lot.cases+" cases, with "+cases+" proposed for allocation. Intake status: "+lot.evidence+". Record: "+lot.source+". Best before: "+lot.expires+"."
   +(lot.packaging?" Packaging: "+lot.packaging+".":"" )+(lot.recall?" Recall: "+lot.recall+".":"")+(lot.itemCode?" Item code: "+lot.itemCode+".":""),
   [source("lot",lot.id),source("planning date",board.day)]);
 }
 if(need){
  if(/\b(closed|closure|open|hours|schedule)\b/.test(q)){
   if(/\b(today|tomorrow|yesterday|now|tonight|week|month|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b|\d{4}-\d{2}-\d{2}/.test(q))
    return result('clarify','I can check the recorded schedule for the planned arrival only. Ask whether this receiver is open on arrival.');
   const arrival=new Date(Date.parse(board.day+'T00:00:00Z')+need.transit*86400000);
   const weekday=arrival.getUTCDay(),dayName=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][weekday];
   const weekdayClosed=(need.closedWeekdays||[]).includes(weekday);
   const windows=need.receivingWindows?.filter(w=>w.day===weekday);
   let status;
   if(weekdayClosed)status='the receiver is recorded as closed that day';
   else if(windows===undefined)status='no weekday closure is recorded, and receiving hours are not recorded';
   else if(!windows.length)status='no receiving window is recorded for that day';
   else if(need.arrivalMinute==null)status='receiving windows exist, but the arrival time is not recorded';
   else if(windows.some(w=>need.arrivalMinute>=w.start&&need.arrivalMinute<w.end))status='the planned time is within a recorded receiving window';
   else status='the planned time is outside the recorded receiving windows';
   return result('answered',need.name+' arrives on '+dayName+' under this plan; '+status+'. Actual opening is unverified.',
    [source('receiver',need.id),source('planning date',board.day)]);
  }
  if(!/\b(why|unfilled|closed|closure|demand|capacity|cases|requested|receiver|need|status|allocated|allocation|transit|item)\b/.test(q))return clarify();
  const cases=board.result.allocations.filter(a=>a.need===need.id).reduce((s,a)=>s+a.cases,0);
  if(/\b(why|unfilled|closed|closure)\b/.test(q)){
   const gap=explainRemainders(board).unfilled.find(n=>n.id===need.id);
   if(!gap)return result("answered",need.name+" has no unfilled cases in this proposal.",[source("receiver",need.id)]);
   const explanation=remainderExplanation(gap);
   const detail=gap.sources.filter(s=>s.remaining>0).map(s=>s.name+": "+s.remaining+" unassigned. "+(s.blocks.join(", ")||"Passes recorded checks")+".").join(" ");
   const competing=explanation.elsewhere.map(r=>r.name+': '+r.cases+' compatible cases proposed elsewhere').join('. ');
   return result("answered",need.name+" has "+gap.cases+" unfilled cases. Planned arrival is "+gap.arrivalDay+". "+(gap.closedOnArrival?"The receiver is recorded as closed then.":"No weekday closure is recorded for that day.")+" "+(detail||"No unassigned inventory remains.")+(competing?" Compatible stock is also proposed elsewhere. "+competing+".":"")+(explanation.siteFull?" The shared site capacity is fully used.":""),
    [source("receiver",need.id),source("planning date",board.day),...gap.sources.filter(s=>s.remaining>0||(!s.blocks.length&&s.assignedElsewhere>0)).map(s=>source("lot",s.id))]);
  }
  return result("answered",need.id+" has "+cases+" of "+need.cases+" requested cases proposed. Minimum arrival life: "+need.minDays+" days; transit: "+need.transit+" days."+(scheduleText(need)?" "+scheduleText(need)+".":"")+(need.acceptedItems!==undefined?" Requested item codes: "+(need.acceptedItems.join(", ")||"None")+".":""),
   [source("receiver",need.id),source("planning date",board.day)]);
 }
 if(/\b(receiver|receivers)\b/.test(q)&&/\bcoverage\b/.test(q)&&/\b(highest|lowest)\b/.test(q)){
  const ranked=board.needs.filter(n=>n.cases>0).map(n=>({n,filled:board.result.allocations.filter(a=>a.need===n.id).reduce((s,a)=>s+a.cases,0)}));
  if(!ranked.length)return result('answered','No receiver has positive recorded demand, so coverage is undefined.',[source('proposal','current')]);
  const highest=/\bhighest\b/.test(q),cmp=(a,b)=>a.filled*b.n.cases-b.filled*a.n.cases;
  const best=ranked.reduce((a,b)=>(highest?cmp(b,a)>0:cmp(b,a)<0)?b:a);
  const tied=ranked.filter(r=>cmp(r,best)===0);
  return result('answered',(highest?'Highest':'Lowest')+' coverage: '+tied.map(r=>r.n.name+' ('+r.n.id+') · '+r.filled+' of '+r.n.cases+' cases').join('; ')+'. Receivers with zero demand are excluded.',
   [source('proposal','current'),...tied.map(r=>source('receiver',r.n.id))]);
 }
 if(/\b(compare|comparison|trade.?off)\b/.test(q)&&/\b(coverage|priority|policies|policy)\b/.test(q)){
  const p=plan(board.lots,board.needs,board.day,"priority"),c=plan(board.lots,board.needs,board.day,"coverage");
  const min=r=>Math.min(...board.needs.filter(n=>n.cases>0).map(n=>(n.cases-(r.unfilled.find(u=>u.id===n.id)?.cases||0))/n.cases));
  const percent=r=>Number.isFinite(min(r))?Math.round(100*min(r))+"%":"not applicable";
  return result("answered","Priority proposes "+p.allocated+" cases. Coverage bands propose "+c.allocated+
   ". Minimum receiver coverage is "+percent(p)+" and "+percent(c)+" respectively. Coverage bands do not guarantee equal shares.",
   [source("policy","priority"),source("policy","coverage")]);
 }
 if(/\b(unallocated|unassigned|leftover)\b/.test(q)){
  const remaining=explainRemainders(board).remaining;
  return result("answered",remaining.length?remaining.map(l=>l.name+": "+l.cases+" unassigned cases"+(l.evidence!=="verified"?" awaiting intake review":"")).join(". ")+". No shipment or disposal is confirmed.":"No cases remain unassigned in this proposal.",remaining.map(l=>source("lot",l.id)));
 }
 if(/\b(cases|demand|allocated|allocation|unfilled|remaining|covered)\b/.test(q)&&/\b(how many|total|remaining|unfilled|covered|summary)\b/.test(q)){
  const r=board.result;
  return result("answered","The proposal allocates "+r.allocated+" of "+r.requested+" requested cases. "+(r.requested-r.allocated)+" remain unfilled. "+r.held.length+" lots await intake review.",
   [source("proposal","current"),source("planning date",board.day)]);
 }
 return clarify();
}
