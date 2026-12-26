import test from 'node:test';
import assert from 'node:assert/strict';
import {makeAudit,digestAudit} from '../audit.js';
import {getBoard,resetBoard} from '../state.js';
import {openReceiptAudit,reconcileReceipts} from '../receipts.js';
import {reviewDispositions,restoreDispositions,dispositionCsv} from '../dispositions.js';

async function fixture(){
 resetBoard();const audit=makeAudit(getBoard()),opened=await openReceiptAudit({audit,sha256:await digestAudit(audit)});
 const a=audit.allocations[0],report=reconcileReceipts(opened,[{lot:a.lot,need:a.need,received:a.cases,reason:'as-planned'}]);
 return {report,a};
}
test('reported dispositions conserve quantities and retain unknowns without altering receipts',async()=>{
 const {report,a}=await fixture(),before=structuredClone(report);
 const r=await reviewDispositions(report,[{lot:a.lot,need:a.need,retained:2,returned:1,discarded:1,reason:'damage'}]);
 assert.equal(r.summary.received,a.cases);assert.equal(r.summary.unknown,a.cases-4);
 assert.equal(r.summary.retained+r.summary.returned+r.summary.discarded+r.summary.unknown,r.summary.received);
 assert.equal(r.receiptSha256,await digestAudit(report));assert.deepEqual(report,before);
 assert.ok(dispositionCsv(r).includes(r.receiptSha256));
 const blank=await reviewDispositions(report,[]);assert.equal(blank.summary.unknown,a.cases);
 assert.equal(blank.summary.retained,0);
});
test('invalid, duplicate, unreported and excessive dispositions fail closed',async()=>{
 const {report,a}=await fixture(),e={lot:a.lot,need:a.need,retained:0,returned:0,discarded:1,reason:'unknown'};
 for(const entries of [[e,e],[{...e,lot:'missing'}],[{...e,retained:a.cases}],[{...e,discarded:-1}],
  [{...e,reason:null}],[{...e,discarded:0}],[{...e,returned:0.5}]])await assert.rejects(reviewDispositions(report,entries));
 const changed=structuredClone(report);changed.summary.discrepancyPairs++;
 assert.notEqual((await reviewDispositions(changed,[])).receiptSha256,(await reviewDispositions(report,[])).receiptSha256);
});
test('saved dispositions require the same receipt and independently recomputed totals',async()=>{
 const {report,a}=await fixture(),saved=await reviewDispositions(report,[{lot:a.lot,need:a.need,retained:2,returned:0,discarded:1,reason:'damage'}]);
 assert.deepEqual(await restoreDispositions(report,saved),saved);
 const bad=structuredClone(saved);bad.summary.retained++;await assert.rejects(restoreDispositions(report,bad));
 const changed=structuredClone(report);changed.summary.discrepancyPairs++;await assert.rejects(restoreDispositions(changed,saved));
 const altered=structuredClone(saved);altered.rows[0].unknown++;await assert.rejects(restoreDispositions(report,altered));
});
