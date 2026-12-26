import {restoreReceipts} from './receipts.js';
import {daysBetween,plan,reasons} from './planner.js';
import {readTable} from './spreadsheet.js';
import {siteCaps} from './site-capacity.js';

const key=(lot,need)=>JSON.stringify([lot,need]);
const whole=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000;

// Reserve every unreported or unfinished portion of the original proposal.
// A reported shortfall releases its reservation only after explicit closure.
export function readOtherReservations(text){
 if(typeof text!=='string')throw Error('Invalid other reservations.');
 if(!text.trim())return [];
 return readTable(text,['lot_id','receiver_id','cases']).map(r=>{
  if(!/^\d+$/.test(r.cases))throw Error('Other reserved cases must be whole numbers.');
  return {lot:r.lot_id,need:r.receiver_id,cases:Number(r.cases)};
 });
}

export function supplementBalances(opened,report,closedPairs=[],otherReservations=[]){
 const checked=restoreReceipts(opened,report);
 if(checked.summary.warnings.length)throw Error('Resolve receipt count or compatibility warnings before preparing a supplement.');
 if(!Array.isArray(closedPairs))throw Error('Invalid closed pairs.');
 const entries=new Map(checked.entries.map(r=>[key(r.lot,r.need),r])),closed=new Set();
 for(const p of closedPairs){
  const k=key(p?.lot,p?.need),row=entries.get(k);
  if(!row||row.received===null||closed.has(k))throw Error('Only reported pairs can be closed once.');
  closed.add(k);
 }
 const lots=new Map(opened.audit.inventory.map(l=>[l.id,{id:l.id,recorded:l.cases,reported:0,reserved:0,otherReserved:0,heldForReview:false}]));
 const needs=new Map(opened.audit.receiverProfiles.map(n=>[n.id,{id:n.id,recorded:n.cases,reported:0,reserved:0,otherReserved:0}]));
 for(const [k,r] of entries){
  const lot=lots.get(r.lot),need=needs.get(r.need);
  const reported=r.received??0,reserved=closed.has(k)?0:Math.max(0,r.planned-reported);
  lot.reported+=reported;need.reported+=reported;lot.reserved+=reserved;need.reserved+=reserved;
  if(r.reason==='rejected')lot.heldForReview=true;
 }
 if(!Array.isArray(otherReservations))throw Error('Invalid other reservations.');
 const otherKeys=new Set();
 for(const r of otherReservations){
  const lot=lots.get(r?.lot),need=needs.get(r?.need),k=key(r?.lot,r?.need);
  if(!lot||!need||!whole(r.cases)||!r.cases||otherKeys.has(k))throw Error('Invalid or duplicate other reservation.');
  otherKeys.add(k);lot.otherReserved+=r.cases;need.otherReserved+=r.cases;
 }
 for(const row of [...lots.values(),...needs.values()]){
  row.remaining=row.recorded-row.reported-row.reserved-row.otherReserved;
  if(row.remaining<0)throw Error('Reported and outstanding quantities exceed a recorded limit. Review the original receipts and reservations.');
 }
 const sites=[...siteCaps(opened.audit.receiverProfiles)].map(([id,recorded])=>{
  const lines=opened.audit.receiverProfiles.filter(n=>n.siteId===id).map(n=>needs.get(n.id));
  const reported=lines.reduce((s,n)=>s+n.reported,0),reserved=lines.reduce((s,n)=>s+n.reserved,0),otherReserved=lines.reduce((s,n)=>s+n.otherReserved,0);
  const remaining=recorded-reported-reserved-otherReserved;
  if(remaining<0)throw Error('Reported and outstanding quantities exceed shared site capacity.');
  return {id,recorded,reported,reserved,otherReserved,remaining};
 });
 return {lots:[...lots.values()],needs:[...needs.values()],...(sites.length?{sites}:{})};
}

export function buildSupplement(opened,report,{closedPairs=[],otherReservations=[],confirmedStock=[],day,mode='priority'}={}){
 const balances=supplementBalances(opened,report,closedPairs,otherReservations);
 if(daysBetween(opened.audit.planningDate,day)<0)throw Error('Supplement date cannot precede the original planning date.');
 if(!Array.isArray(confirmedStock))throw Error('Invalid confirmed stock.');
 const confirmed=new Map();
 for(const row of confirmedStock){
  const balance=balances.lots.find(l=>l.id===row?.lot);
  if(!balance||confirmed.has(row.lot)||!whole(row.cases)||row.cases>balance.remaining||
     (balance.heldForReview&&row.cases>0))throw Error('Confirmed stock exceeds available records or belongs to a rejected lot.');
  confirmed.set(row.lot,row.cases);
 }
 const lots=opened.audit.inventory.map(l=>({...l,cases:confirmed.get(l.id)||0}));
 const needs=opened.audit.receiverProfiles.map(n=>({...n,cases:balances.needs.find(b=>b.id===n.id).remaining,
  ...(n.siteId!==undefined?{siteCapacity:balances.sites.find(s=>s.id===n.siteId).remaining}:{})}));
 const result=plan(lots,needs,day,mode);
 // Check the resulting proposal against the independently accounted limits.
 for(const a of result.allocations){
  const lot=lots.find(l=>l.id===a.lot),need=needs.find(n=>n.id===a.need);
  if(!lot||!need||!whole(a.cases)||!a.cases||reasons(lot,need,day).length)throw Error('Supplement failed compatibility checks.');
 }
 for(const l of lots)if(result.allocations.filter(a=>a.lot===l.id).reduce((s,a)=>s+a.cases,0)>l.cases)throw Error('Supplement exceeds confirmed stock.');
 for(const n of needs)if(result.allocations.filter(a=>a.need===n.id).reduce((s,a)=>s+a.cases,0)>n.cases)throw Error('Supplement exceeds remaining demand.');
 for(const site of balances.sites||[]){
  const used=result.allocations.filter(a=>needs.some(n=>n.id===a.need&&n.siteId===site.id)).reduce((s,a)=>s+a.cases,0);
  if(used>site.remaining)throw Error('Supplement exceeds remaining shared site capacity.');
 }
 const checked=restoreReceipts(opened,report);
 return {schema:'lotbridge-supplement/1',originalProposalSha256:opened.sha256,originalPlanningDate:opened.audit.planningDate,
  inputKind:checked.inputKind,planningDate:day,policy:mode,
  receiptEntries:checked.entries.map(({lot,need,planned,received,reason})=>({lot,need,planned,received,reason})),
  closedPairs:closedPairs.map(({lot,need})=>({lot,need})),
  otherReservations:otherReservations.map(({lot,need,cases})=>({lot,need,cases})),
  confirmedStock:[...confirmed].map(([lot,cases])=>({lot,cases})),balances,
  allocations:result.allocations,allocated:result.allocated,unfilled:result.unfilled,
  limitations:['Proposal only. Confirm current stock, demand, dates and safety through local procedures.',
   'Reported receipts and closures are unverified. Outstanding original quantities remain reserved.',
   'Rejected lots require a fresh review in a new scenario. No shipment is authorized.']};
}

export function supplementCsv(draft){
 const cell=value=>{let s=String(value??'');if(/^[=+\-@\t\r]/.test(s.trimStart()))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
 const rows=[['Lot ID','Receiver ID','Additional proposed cases','Planning date','Original proposal SHA256','Input kind'],
  ...draft.allocations.map(a=>[a.lot,a.need,a.cases,draft.planningDate,draft.originalProposalSha256,draft.inputKind])];
 return rows.map(row=>row.map(cell).join(',')).join('\r\n');
}
