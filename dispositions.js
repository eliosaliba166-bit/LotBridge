import {digestAudit} from './audit.js';

export const DISPOSITION_REASONS=Object.freeze({damage:'Damage',date:'Date concern',handling:'Handling concern',other:'Other',unknown:'Unknown'});
const key=r=>JSON.stringify([r.lot,r.need]);
const count=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000;

// A separate, self-reported observation. It never changes receipt or stock balances.
export async function reviewDispositions(receipt,entries){
 if(receipt?.schema!=='lotbridge-receipt/1'||!Array.isArray(receipt.entries)||!Array.isArray(entries))throw Error('Calculate a receipt report first.');
 const received=new Map(receipt.entries.filter(r=>r.received!==null&&r.received>0).map(r=>[key(r),r]));
 const supplied=new Map();
 for(const e of entries){
  const k=key(e),r=received.get(k);
  if(!r||supplied.has(k)||![e.retained,e.returned,e.discarded].every(count))throw Error('Use unique reported pairs and whole nonnegative quantities.');
  if(e.retained+e.returned+e.discarded>r.received)throw Error('Disposition exceeds reported receipt for '+r.lot+' → '+r.need+'.');
  if(e.discarded>0?!Object.hasOwn(DISPOSITION_REASONS,e.reason):e.reason!==null)throw Error('Choose a discard reason only when discarded cases are reported.');
  supplied.set(k,e);
 }
 const rows=[...received.values()].map(r=>{
  const e=supplied.get(key(r)),retained=e?.retained??0,returned=e?.returned??0,discarded=e?.discarded??0;
  return {lot:r.lot,need:r.need,received:r.received,retained,returned,discarded,
   unknown:r.received-retained-returned-discarded,reason:e?.reason??null};
 });
 const sum=field=>rows.reduce((s,r)=>s+r[field],0);
 return {schema:'lotbridge-dispositions/1',inputKind:receipt.inputKind,proposalSha256:receipt.auditSha256,
  receiptSha256:await digestAudit(receipt),rows,summary:Object.fromEntries(['received','retained','returned','discarded','unknown'].map(k=>[k,sum(k)])),
  receiptWarnings:receipt.summary.warnings.length,limitations:['All quantities are operator reports. Retained cases are not certified safe.',
   'Unknown cases have no reported disposition. No avoided waste or causal impact is inferred.',
   'This report does not change inventory, reservations or supplemental proposals.']};
}

// Recompute every quantity from the current receipt and reject stale exports.
export async function restoreDispositions(receipt,saved){
 if(saved?.schema!=='lotbridge-dispositions/1'||!Array.isArray(saved.rows))throw Error('Invalid disposition report.');
 const result=await reviewDispositions(receipt,saved.rows.map(r=>({lot:r.lot,need:r.need,
  retained:r.retained,returned:r.returned,discarded:r.discarded,reason:r.reason})));
 if(saved.receiptSha256!==result.receiptSha256||saved.proposalSha256!==result.proposalSha256||saved.inputKind!==result.inputKind||
  saved.receiptWarnings!==result.receiptWarnings||saved.rows.length!==result.rows.length||
  result.rows.some((r,i)=>Object.keys(r).some(k=>r[k]!==saved.rows[i]?.[k]))||
  Object.keys(result.summary).some(k=>result.summary[k]!==saved.summary?.[k]))throw Error('Disposition report differs from the current receipt or its calculated totals.');
 return result;
}

export function dispositionCsv(report){
 const cell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s.trimStart()))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
 return [['Lot','Receiver','Reported received','Reported retained','Reported returned','Reported discarded','Unknown disposition','Discard reason','Input kind','Receipt SHA256'],
  ...report.rows.map(r=>[r.lot,r.need,r.received,r.retained,r.returned,r.discarded,r.unknown,r.reason,report.inputKind,report.receiptSha256])]
  .map(r=>r.map(cell).join(',')).join('\r\n');
}
