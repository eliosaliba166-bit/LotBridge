import {digestAudit} from './audit.js';

export const SUITABILITY_REASONS=Object.freeze({
 type:'Food type or variety',quantity:'Amount or pack size',preparation:'Preparation needs',
 quality:'Reported quality concern',other:'Other or unknown'
});
const key=r=>JSON.stringify([r.lot,r.need]);
const count=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000;

// Optional site reports describe suitability for intended use. They do not
// establish consumption, food safety, or a change in inventory.
export async function reviewSuitability(receipt,entries){
 if(receipt?.schema!=='lotbridge-receipt/1'||!Array.isArray(receipt.entries)||
    !['synthetic','unverified-local'].includes(receipt.inputKind)||!Array.isArray(entries))throw Error('Calculate a receipt report first.');
 const received=new Map(receipt.entries.filter(r=>r.received>0).map(r=>[key(r),r]));
 const supplied=new Map();
 for(const e of entries){
  if(!e||!count(e.assessed)||!count(e.suitable)||e.suitable>e.assessed)throw Error('Use whole counts with suitable no greater than assessed.');
  const k=key(e),r=received.get(k);
  if(!r||supplied.has(k)||e.assessed>r.received)throw Error('Use unique received pairs and assess no more than the reported receipt.');
  if(!Array.isArray(e.reasons)||new Set(e.reasons).size!==e.reasons.length||
     e.reasons.some(v=>!Object.hasOwn(SUITABILITY_REASONS,v))||
     (e.assessed===e.suitable&&e.reasons.length))throw Error('Select barriers only for cases reported unsuitable.');
  supplied.set(k,e);
 }
 const rows=[...received.values()].map(r=>{
  const e=supplied.get(key(r));
  return {lot:r.lot,need:r.need,received:r.received,assessed:e?.assessed??null,suitable:e?.suitable??null,
   reasons:e?[...e.reasons].sort():[],unassessed:r.received-(e?.assessed??0)};
 });
 const sum=field=>rows.reduce((s,r)=>s+(r[field]??0),0);
 return {schema:'lotbridge-suitability/1',inputKind:receipt.inputKind,proposalSha256:receipt.auditSha256,
  receiptSha256:await digestAudit(receipt),rows,
  summary:{received:sum('received'),assessed:sum('assessed'),suitable:sum('suitable'),
   unsuitable:sum('assessed')-sum('suitable'),unassessed:sum('unassessed')},
  limitations:['Optional site reports are unverified. Missing reports are not zero.',
   'Barriers may overlap. Suitability does not establish consumption, safety or avoided waste.']};
}
export async function restoreSuitability(receipt,saved){
 if(saved?.schema!=='lotbridge-suitability/1'||!Array.isArray(saved.rows))throw Error('Invalid suitability report.');
 const entries=saved.rows.filter(r=>r.assessed!==null).map(r=>({lot:r.lot,need:r.need,assessed:r.assessed,suitable:r.suitable,reasons:r.reasons}));
 const result=await reviewSuitability(receipt,entries);
 const fields=['lot','need','received','assessed','suitable','unassessed'];
 if(saved.inputKind!==result.inputKind||saved.proposalSha256!==result.proposalSha256||
    saved.receiptSha256!==result.receiptSha256||saved.rows.length!==result.rows.length||
    result.rows.some((r,i)=>fields.some(k=>r[k]!==saved.rows[i]?.[k])||
     JSON.stringify(r.reasons)!==JSON.stringify(saved.rows[i]?.reasons))||
    Object.keys(result.summary).some(k=>result.summary[k]!==saved.summary?.[k]))throw Error('Suitability report differs from the current receipt or calculated totals.');
 return result;
}
export function suitabilityCsv(report){
 const cell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s.trimStart()))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
 return [['Lot','Receiver','Reported received','Assessed','Suitable','Unassessed','Reported barriers','Input kind','Receipt SHA256'],
  ...report.rows.map(r=>[r.lot,r.need,r.received,r.assessed,r.suitable,r.unassessed,r.reasons.join('|'),report.inputKind,report.receiptSha256])]
  .map(r=>r.map(cell).join(',')).join('\r\n');
}
