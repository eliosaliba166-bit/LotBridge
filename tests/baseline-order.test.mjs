import test from 'node:test';
import assert from 'node:assert/strict';
import {baselineOrderReview} from '../baseline-order.js';
import {initial} from '../data.js';
import {expiryFirstPlan} from '../planner.js';

test('small boards enumerate all receiver orders without changing input',()=>{
 const before=structuredClone(initial),r=baselineOrderReview(initial.lots,initial.needs,initial.day);
 assert.equal(r.exhaustive,true);assert.equal(r.orders,6);
 assert.equal(r.displayed.allocated,expiryFirstPlan(initial.lots,initial.needs,initial.day).allocated);
 assert.ok(r.allocated[0]<r.allocated[1]);assert.deepEqual(initial,before);
});

test('larger boards disclose bounded sampling and reject unsupported sizes',()=>{
 const needs=Array.from({length:5},(_,i)=>({...initial.needs[0],id:'R'+i}));
 const r=baselineOrderReview(initial.lots,needs,initial.day);
 assert.equal(r.exhaustive,false);assert.equal(r.orders,10);
 assert.equal(r.displayed.allocated,expiryFirstPlan(initial.lots,needs,initial.day).allocated);
 assert.throws(()=>baselineOrderReview([],[],initial.day));
 assert.throws(()=>baselineOrderReview([],Array(9).fill({}),initial.day));
});
