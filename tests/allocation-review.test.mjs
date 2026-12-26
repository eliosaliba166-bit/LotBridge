import test from 'node:test';
import assert from 'node:assert/strict';
import {getBoard,resetBoard,setPolicy} from '../state.js';
import {makeAudit,digestAudit} from '../audit.js';
import {checkAudit} from '../audit-check.js';
import {reviewAllocation} from '../allocation-review.js';
import {openReceiptAudit} from '../receipts.js';
import {readFileSync} from 'node:fs';
import {coordinatorPerturbations} from '../benchmarks/coordinator-perturbations.mjs';

const detail={reason:'site-preference',reference:'REVIEW-01'};
test('coordinator can redistribute compatible cases and export a verifiable separate draft',async()=>{
 resetBoard();const original=makeAudit(getBoard()),saved=structuredClone(original),rows=structuredClone(original.allocations);
 rows.find(a=>a.lot==='L-105'&&a.need==='R-02').cases-=3;
 rows.find(a=>a.lot==='L-105'&&a.need==='R-03').cases+=3;
 const result=reviewAllocation(original,rows,detail);
 assert.deepEqual(original,saved);
 assert.equal(result.baseAllocated,104);assert.equal(result.reviewedAllocated,104);
 assert.deepEqual(result.changes.map(c=>[c.need,c.before,c.after]),[['R-02',30,27],['R-03',6,9]]);
 assert.equal(checkAudit(result.audit).passed,true);
 const opened=await openReceiptAudit({audit:result.audit,sha256:await digestAudit(result.audit)});
 assert.equal(opened.audit.allocationReview.reason,'site-preference');
 for(const mutate of [a=>delete a.allocationReview,a=>a.allocationReview.baseAllocated++,
  a=>a.allocationReview.reviewedAllocated++,a=>a.allocationReview.reason='invented',a=>a.allocationReview.reference='name with spaces']){
  const bad=structuredClone(result.audit);mutate(bad);assert.equal(checkAudit(bad).passed,false);
 }
});

test('review refuses invalid counts, blocked matches, overbooking and missing reasons',()=>{
 resetBoard();const a=makeAudit(getBoard()),rows=a.allocations;
 assert.throws(()=>reviewAllocation(a,rows,detail),/Change at least/);
 assert.throws(()=>reviewAllocation(a,[...rows,{lot:'L-107',need:'R-02',cases:1}],detail),/Intake evidence pending/);
 const over=structuredClone(rows);over[0].cases=1000;
 assert.throws(()=>reviewAllocation(a,over,detail),/exceeds/);
 assert.throws(()=>reviewAllocation(a,[...rows,rows[0]],detail),/Duplicate/);
 assert.throws(()=>reviewAllocation(a,[{...rows[0],cases:1.5}],detail),/whole/);
 assert.throws(()=>reviewAllocation(a,[],{reason:'',reference:''}),/reason/);
 const held=reviewAllocation(a,[],{reason:'hold-back',reference:'HOLD-01'});
 assert.equal(held.reviewedAllocated,0);assert.equal(checkAudit(held.audit).passed,true);
 assert.throws(()=>reviewAllocation(held.audit,rows,detail),/automatic proposal/);
});

test('coverage policy can also be reviewed against its own automatic proposal',()=>{
 resetBoard();setPolicy('coverage');const a=makeAudit(getBoard());
 const rows=structuredClone(a.allocations);rows[0].cases--;
 const reviewed=reviewAllocation(a,rows,{reason:'hold-back',reference:'HOLD-02'});
 assert.equal(reviewed.reviewedAllocated,reviewed.baseAllocated-1);
 assert.equal(reviewed.unassignedAfter,reviewed.unassignedBefore+1);
 assert.equal(checkAudit(reviewed.audit).passed,true);resetBoard();
});

test('review identifies loss for the highest-priority receiver',()=>{
 const a=makeAudit(getBoard()),rows=structuredClone(a.allocations);
 rows.find(r=>r.need==='R-01').cases--;
 const reviewed=reviewAllocation(a,rows,{reason:'hold-back',reference:'HOLD-03'});
 assert.deepEqual(reviewed.highPriorityLosses,[{id:'R-01',name:'Harbor Pantry',cases:1}]);
});

test('constructed edits agree with an independent feasibility oracle',async()=>{
 const actual=await coordinatorPerturbations();
 const saved=JSON.parse(readFileSync(new URL('../benchmarks/coordinator-perturbations.json',import.meta.url),'utf8'));
 assert.deepEqual(actual,saved);
 assert.equal(actual.summaries.reduce((s,r)=>s+r.checked,0),498);
 assert.ok(actual.summaries.every(r=>r.disagreements.length===0));
});
