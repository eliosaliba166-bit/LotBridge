import test from 'node:test';
import assert from 'node:assert/strict';
import {makeAudit,digestAudit} from '../audit.js';
import {getBoard,resetBoard} from '../state.js';
import {openReceiptAudit,reconcileReceipts,restoreReceipts,receiptCsv} from '../receipts.js';

async function fixture(){resetBoard();const audit=makeAudit(getBoard());return openReceiptAudit({audit,sha256:await digestAudit(audit)});}
test('proposal must pass both digest and independent checks',async()=>{
 const opened=await fixture(),bad=structuredClone(opened);bad.audit.allocations[0].cases++;
 await assert.rejects(openReceiptAudit(bad),/digest/);
 bad.sha256=await digestAudit(bad.audit);await assert.rejects(openReceiptAudit(bad),/checks failed/);
});
test('receipt handoff can require a declared current local proposal',async()=>{
 const opened=await fixture();
 await assert.rejects(openReceiptAudit(opened,{requireLocal:true}),/current local proposal/);
 assert.equal((await openReceiptAudit(opened)).audit.scenario,'Synthetic shelf-stable inventory');
});
test('unknown, zero and unexpected receipts remain distinct',async()=>{
 const opened=await fixture(),a=opened.audit.allocations[0];
 const extra={lot:'L-107',need:'R-01',received:3,reason:'rerouted'};
 const report=reconcileReceipts(opened,[{lot:a.lot,need:a.need,received:0,reason:'rejected'},extra]);
 assert.equal(report.inputKind,'synthetic');assert.equal(report.summary.reportedCases,3);
 assert.equal(report.summary.unplannedReportedCases,3);assert.equal(report.summary.reportedPairs,2);
 assert.ok(report.summary.warnings.some(w=>w.kind==='compatibility'&&w.lot==='L-107'));
 assert.ok(report.summary.unreportedPlannedCases>0);assert.ok(report.entries.some(r=>r.received===null&&r.reason===null));
 assert.ok(report.entries.some(r=>r.received===0&&r.reason==='rejected'));
 assert.equal(report.summary.discrepancyPairs,2);assert.equal(report.summary.byReceiver.length,opened.audit.receiverProfiles.length);
 const csv=receiptCsv(report);assert.ok(csv.includes('Proposal SHA256')&&csv.includes(opened.sha256));
 assert.ok(!csv.includes(opened.audit.inventory[0].name));
 assert.deepEqual(restoreReceipts(opened,report),report);
});
test('inconsistent, duplicate, unknown and unsafe values fail closed',async()=>{
 const opened=await fixture(),a=opened.audit.allocations[0],base={lot:a.lot,need:a.need,received:a.cases,reason:'as-planned'};
 for(const entries of [[base,base],[{...base,lot:'missing'}],[{...base,received:-1}],[{...base,received:1.5}],
  [{...base,received:null}],[{...base,received:a.cases+1}],[{...base,reason:'other'}]])assert.throws(()=>reconcileReceipts(opened,entries));
 assert.throws(()=>restoreReceipts(opened,{schema:'lotbridge-receipt/1',auditSha256:'wrong',entries:[]}));
});
test('excess observations are flagged and imported summaries are recomputed',async()=>{
 const opened=await fixture(),a=opened.audit.allocations[0];
 const report=reconcileReceipts(opened,[{lot:a.lot,need:a.need,received:1000,reason:'count-change'}]);
 assert.ok(report.summary.warnings.some(w=>w.kind==='lot'&&w.id===a.lot));
 assert.ok(report.summary.warnings.some(w=>w.kind==='receiver'&&w.id===a.need));
 const altered=structuredClone(report);altered.summary.reportedCases=999999;
 assert.equal(restoreReceipts(opened,altered).summary.reportedCases,1000);
});
