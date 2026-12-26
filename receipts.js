import {digestAudit} from './audit.js';
import {checkAudit} from './audit-check.js';

export const RECEIPT_SCHEMA='lotbridge-receipt/1';
export const RECEIPT_REASONS=Object.freeze({
 'as-planned':'Matches proposal',partial:'Partial receipt',rejected:'Rejected at receipt',
 rerouted:'Rerouted', 'count-change':'Count changed',other:'Other or unknown'
});
const pair=(lot,need)=>JSON.stringify([lot,need]);
const quantity=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000;

export async function openReceiptAudit(envelope,options={}){
 if(!envelope||!envelope.audit||typeof envelope.sha256!=='string'||
    !/^[a-f0-9]{64}$/.test(envelope.sha256)||await digestAudit(envelope.audit)!==envelope.sha256)throw Error('Proposal digest mismatch.');
 const checked=checkAudit(envelope.audit,options);
 if(!checked.passed)throw Error('Proposal checks failed: '+checked.issues.join(' '));
 return {audit:envelope.audit,sha256:envelope.sha256};
}

// Quantities are reported observations. A blank is unknown and remains distinct
// from an explicitly reported zero. Unexpected known-ID pairs can be recorded.
export function reconcileReceipts(opened,entries){
 const {audit,sha256}=opened||{};
 if(!audit||typeof sha256!=='string'||!Array.isArray(entries)||entries.length>10000)throw Error('Invalid receipt inputs.');
 const lots=new Map(audit.inventory.map(l=>[l.id,l])),needs=new Map(audit.receiverProfiles.map(n=>[n.id,n]));
 const planned=new Map(audit.allocations.map(a=>[pair(a.lot,a.need),a.cases]));
 const entered=new Map();
 for(const e of entries){
  if(!e||!lots.has(e.lot)||!needs.has(e.need)||!(e.received===null||quantity(e.received)))throw Error('Invalid receipt pair or quantity.');
  const key=pair(e.lot,e.need);if(entered.has(key))throw Error('Duplicate receipt pair.');
  const expected=planned.get(key)||0;
  if(e.received===null){if(e.reason!==null)throw Error('Unknown receipt must have no reason.');}
  else if(!Object.hasOwn(RECEIPT_REASONS,e.reason)||
    (e.reason==='as-planned'&&(expected===0||e.received!==expected))||
    (e.reason!=='as-planned'&&expected>0&&e.received===expected))throw Error('Choose a reason consistent with the reported quantity.');
  entered.set(key,{lot:e.lot,need:e.need,planned:expected,received:e.received,reason:e.reason});
 }
 const rows=[];
 for(const a of audit.allocations){const key=pair(a.lot,a.need);rows.push(entered.get(key)||{lot:a.lot,need:a.need,planned:a.cases,received:null,reason:null});entered.delete(key);}
 for(const r of entered.values()){if(r.received!==null)rows.push(r);}
 const observed=rows.filter(r=>r.received!==null),sum=(rs,key)=>rs.reduce((s,r)=>s+r[key],0);
 const warnings=[];
 const checks=new Map(audit.checks.map(c=>[pair(c.lot,c.receiver),c.blocks]));
 for(const r of observed){const blocks=checks.get(pair(r.lot,r.need))||[];
  if(r.received>0&&blocks.length)warnings.push({kind:'compatibility',lot:r.lot,need:r.need,reported:r.received,blocks});
 }
 for(const l of lots.values()){
  const count=sum(observed.filter(r=>r.lot===l.id),'received');
  if(count>l.cases)warnings.push({kind:'lot',id:l.id,reported:count,recorded:l.cases});
 }
 for(const n of needs.values()){
  const count=sum(observed.filter(r=>r.need===n.id),'received');
  if(count>n.cases)warnings.push({kind:'receiver',id:n.id,reported:count,recorded:n.cases});
 }
 const sites=new Map();
 for(const n of needs.values())if(n.siteId!==undefined)sites.set(n.siteId,n.siteCapacity);
 for(const [id,recorded] of sites){
  const count=sum(observed.filter(r=>needs.get(r.need)?.siteId===id),'received');
  if(count>recorded)warnings.push({kind:'site',id,reported:count,recorded});
 }
 const summary={plannedCases:sum(rows,'planned'),reportedCases:sum(observed,'received'),
  plannedOnReportedPairs:sum(observed,'planned'),unreportedPlannedCases:sum(rows.filter(r=>r.received===null),'planned'),
  unplannedReportedCases:sum(observed.filter(r=>r.planned===0),'received'),
  reportedPairs:observed.length,unknownPairs:rows.length-observed.length,
  discrepancyPairs:observed.filter(r=>r.received!==r.planned).length,
  byReceiver:[...needs.values()].map(n=>{
   const rs=rows.filter(r=>r.need===n.id),known=rs.filter(r=>r.received!==null);
   return {id:n.id,planned:sum(rs,'planned'),reported:sum(known,'received'),
    reportedPairs:known.length,plannedOnReportedPairs:sum(known,'planned'),unreportedPlanned:sum(rs.filter(r=>r.received===null),'planned')};
  }),warnings};
 return {schema:RECEIPT_SCHEMA,auditSha256:sha256,inputKind:audit.scenario==='Synthetic shelf-stable inventory'?'synthetic':'unverified-local',entries:rows,summary};
}

export function restoreReceipts(opened,report){
 if(report?.schema!==RECEIPT_SCHEMA||report.auditSha256!==opened.sha256||!Array.isArray(report.entries))throw Error('Receipt report does not match this proposal.');
 const recomputed=reconcileReceipts(opened,report.entries);
 if(report.inputKind!==recomputed.inputKind)throw Error('Receipt provenance differs from proposal.');
 return recomputed; // Ignore any supplied summary and recompute from entries.
}

// IDs are validated in the proposal. Export no source names or free text.
export function receiptCsv(report){
 const cell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s.trimStart()))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
 const rows=[['Lot ID','Receiver ID','Proposed cases','Reported cases','Reason','Input kind','Proposal SHA256'],
  ...report.entries.map(r=>[r.lot,r.need,r.planned,r.received,r.reason,report.inputKind,report.auditSha256])];
 return rows.map(r=>r.map(cell).join(',')).join('\r\n');
}
