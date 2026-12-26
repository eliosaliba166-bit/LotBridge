import test from 'node:test';
import assert from 'node:assert/strict';
import {explainShortage} from '../shortage.js';
import {verifyPair} from '../assessment.js';
import {stressScenarios,maxFeasibleCases} from '../benchmarks/flow-stress.mjs';
import {getBoard,resetBoard} from '../state.js';

test('shortage identifies a shared stock bottleneck even with surplus elsewhere',()=>{
 const lots=[{id:'G',name:'Grain',category:'Grains',cases:5,expires:'2027-03-01',evidence:'verified',allergens:[]},
  {id:'P',name:'Pulses',category:'Pulses',cases:20,expires:'2027-03-01',evidence:'verified',allergens:[]}];
 const needs=['A','B'].map(id=>({id,name:id,category:'Grains',cases:4,transit:0,minDays:1,avoid:[],priority:1}));
 const result=explainShortage(lots,needs,'2027-01-08');
 assert.equal(result.maximum,5);assert.equal(result.shortfall,3);
 assert.deepEqual(result.witness.receivers.map(r=>r.id),['A','B']);
 assert.deepEqual(result.witness.lots.map(l=>l.id),['G']);
 assert.equal(result.witness.demand-result.witness.available,3);
});

test('cut certificate agrees with exhaustive receiver subsets and independent oracle',()=>{
 for(const {lots,needs,day,trial} of stressScenarios(60)){
  const r=explainShortage(lots,needs,day);
  let worst=0;
  for(let mask=1;mask<2**needs.length;mask++){
   const group=needs.filter((n,i)=>mask&(1<<i));
   const neighbors=lots.filter(l=>group.some(n=>!verifyPair(l,n,day).length));
   const deficit=group.reduce((s,n)=>s+n.cases,0)-neighbors.reduce((s,l)=>s+l.cases,0);
   worst=Math.max(worst,deficit);
  }
  assert.equal(r.shortfall,worst,'subset '+trial);
  assert.equal(r.maximum,maxFeasibleCases(lots,needs,day),'oracle '+trial);
  if(r.witness)assert.equal(r.witness.demand-r.witness.available,r.shortfall);
 }
});

test('empty, fully covered and invalid quantities are handled',()=>{
 assert.equal(explainShortage([],[],'2027-01-08').witness,null);
 assert.throws(()=>explainShortage([{cases:-1}],[],'2027-01-08'));
 resetBoard();const b=getBoard(),before=JSON.stringify(b);
 const r=explainShortage(b.lots,b.needs,b.day);
 assert.ok(r.maximum>=b.result.allocated);
 assert.equal(JSON.stringify(b),before);
});
