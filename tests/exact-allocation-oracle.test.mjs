import test from 'node:test';
import assert from 'node:assert/strict';
import {exactFixture,exactReport,systematicReport,enumerateOptimum,checkAllocation} from '../benchmarks/exact-allocation-oracle.mjs';
import {maxFeasibleCases} from '../benchmarks/flow-stress.mjs';
import {plan} from '../planner.js';

const fixture=()=>({day:'2027-01-08',ranks:[0,1],matrix:[[true,true],[true,false]],
 lots:[{id:'L0',cases:2,expires:'2027-02-01',evidence:'verified',allergens:[]},
  {id:'L1',cases:2,expires:'2027-02-02',evidence:'verified',allergens:[]}],
 needs:[{id:'R0',cases:2,priority:3,category:'Any',avoid:[],minDays:0,transit:0},
  {id:'R1',cases:2,priority:1,category:'Any',avoid:[],minDays:0,transit:0}]});

test('enumeration finds a rerouting optimum and rejects invalid or inferior proposals',()=>{
 const f=fixture(),optimal=[{lot:'L1',need:'R0',cases:2},{lot:'L0',need:'R1',cases:2}];
 assert.equal(enumerateOptimum(f,'priority').best,79980);
 assert.equal(checkAllocation(f,'priority',optimal),79980);
 assert.ok(checkAllocation(f,'priority',[{lot:'L0',need:'R0',cases:2}])<79980);
 assert.throws(()=>checkAllocation(f,'priority',[{lot:'L1',need:'R1',cases:1}]));
 assert.throws(()=>checkAllocation(f,'priority',[...optimal,optimal[0]]));
});

test('independent maximum honors shared sites and rejects inconsistent limits',()=>{
 const f=fixture();for(const n of f.needs){n.siteId='S';n.siteCapacity=1;}
 assert.equal(maxFeasibleCases(f.lots,f.needs,f.day),1);
 assert.equal(enumerateOptimum(f,'coverage').maxCases,1);
 assert.throws(()=>checkAllocation(f,'priority',[{lot:'L1',need:'R0',cases:2}]));
 f.needs[1].siteCapacity=2;assert.throws(()=>maxFeasibleCases(f.lots,f.needs,f.day),/Conflicting/);
});

test('systematic and seeded exact comparisons match both policy objectives',()=>{
 for(const r of [systematicReport(),exactReport(300)]){
  assert.deepEqual(r.failures,[]);assert.equal(r.belowMaximum,0);
 }
});

test('priority does not stop early when a larger feasible proposal requires rerouting',()=>{
 const f=exactFixture(Math.imul(3355,0x9e3779b1)),r=plan(f.lots,f.needs,f.day,'priority');
 const expected=enumerateOptimum(f,'priority');
 assert.equal(expected.maxCases,5);assert.equal(r.allocated,5);
 assert.equal(checkAllocation(f,'priority',r.allocations),expected.best);
});
