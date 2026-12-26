import test from 'node:test';
import assert from 'node:assert/strict';
import {getBoard} from '../state.js';
import {makeAudit,digestAudit} from '../audit.js';
import {reconcileReceipts} from '../receipts.js';
import {reviewSuitability,restoreSuitability,suitabilityCsv} from '../suitability.js';

async function fixture(){
 const audit=makeAudit(getBoard()),sha256=await digestAudit(audit),a=audit.allocations[0];
 const receipt=reconcileReceipts({audit,sha256},[{lot:a.lot,need:a.need,received:a.cases,reason:'as-planned'}]);
 return {receipt,a};
}
test('suitability preserves missing reports and separates assessed from suitable',async()=>{
 const {receipt,a}=await fixture(),before=structuredClone(receipt);
 const result=await reviewSuitability(receipt,[{lot:a.lot,need:a.need,assessed:3,suitable:2,reasons:['quantity','preparation']}]);
 assert.deepEqual(result.summary,{received:a.cases,assessed:3,suitable:2,unsuitable:1,unassessed:a.cases-3});
 assert.equal(result.inputKind,'synthetic');assert.deepEqual(receipt,before);
 assert.deepEqual(await restoreSuitability(receipt,JSON.parse(JSON.stringify(result))),result);
 assert.match(suitabilityCsv(result),/preparation\|quantity/);
 const blank=await reviewSuitability(receipt,[]);
 assert.equal(blank.rows[0].assessed,null);assert.equal(blank.summary.unassessed,a.cases);
 const zero=await reviewSuitability(receipt,[{lot:a.lot,need:a.need,assessed:0,suitable:0,reasons:[]}]);
 assert.equal(zero.rows[0].assessed,0);
});
test('suitability rejects overcounts, unknown pairs, duplicate rows and incompatible reasons',async()=>{
 const {receipt,a}=await fixture(),row={lot:a.lot,need:a.need,assessed:2,suitable:1,reasons:['type']};
 for(const entries of [[{...row,assessed:a.cases+1}],[{...row,suitable:3}],[{...row,lot:'UNKNOWN'}],
  [row,row],[{...row,reasons:['type','type']}],[{...row,assessed:1,suitable:1}],[{...row,assessed:-1}]]){
  await assert.rejects(()=>reviewSuitability(receipt,entries));
 }
});
test('restore rejects changed receipts, rows and totals',async()=>{
 const {receipt,a}=await fixture(),result=await reviewSuitability(receipt,[{lot:a.lot,need:a.need,assessed:2,suitable:1,reasons:['type']}]);
 for(const mutate of [r=>r.receiptSha256='0'.repeat(64),r=>r.rows[0].suitable=2,r=>r.summary.assessed=99,r=>r.inputKind='unverified-local']){
  const saved=structuredClone(result);mutate(saved);await assert.rejects(()=>restoreSuitability(receipt,saved));
 }
 const changed=structuredClone(receipt);changed.entries[0].reason='other';
 await assert.rejects(()=>restoreSuitability(changed,result));
});
