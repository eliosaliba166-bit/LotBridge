import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewHistory,historyExample,historyCsv} from '../history-review.js';

const draft={schema:'lotbridge-supplement/1',originalProposalSha256:'a'.repeat(64),inputKind:'synthetic',
 originalPlanningDate:'2027-01-08',planningDate:'2027-01-09',
 balances:{needs:[{id:'A',recorded:40,reported:20,reserved:10},{id:'B',recorded:20,reported:0,reserved:5}]},
 allocations:[{lot:'L',need:'A',cases:5}]};
const header='receiver_id,requested_cases,received_cases,days_received';
const options={start:'2027-01-01',end:'2027-01-07',kind:'synthetic',table:header+'\nA,60,30,3\nB,0,0,0'};

test('historical reports, reservations and additional proposals remain distinct',()=>{
 const r=reviewHistory(draft,options),a=r.receivers[0];
 assert.equal(r.inputKind,'synthetic');
 assert.equal(a.reportedCoverage,0.5);
 assert.equal(a.projectedCoverage,0.65);
 assert.equal(a.historicalDaysReceived,3);assert.equal(a.stillReserved,10);assert.equal(a.additionalProposed,5);
 assert.equal(r.receivers[1].projectedCoverage,0.25);
 assert.ok(historyCsv(r).includes(draft.originalProposalSha256));
 assert.ok(historyExample(draft).includes('receiver_id'));
});

test('overlapping, missing, duplicate and inconsistent histories fail closed',()=>{
 for(const change of [
  {end:'2027-01-08'},{start:'2027-01-08'},{table:header+'\nA,1,1,1'},
  {table:header+'\nA,1,1,1\nA,1,1,1'},{table:header+'\nA,1,1,8\nB,0,0,0'},
  {table:header+'\nA,1,0,1\nB,0,0,0'},{table:header+'\nA,1,1,0\nB,0,0,0'},
  {table:header+'\nA,1,-1,1\nB,0,0,0'}
 ])assert.throws(()=>reviewHistory(draft,{...options,...change}));
});

test('zero denominators and over-receipts remain explicit',()=>{
 const zero=structuredClone(draft);zero.balances.needs[1].recorded=0;zero.balances.needs[1].reserved=0;
 const r=reviewHistory(zero,{...options,kind:'unverified-local',table:header+'\nA,0,50,3\nB,0,0,0'});
 assert.equal(r.inputKind,'unverified-local');
 assert.equal(r.receivers[0].reportedCoverage,1.75);
 assert.equal(r.receivers[1].reportedCoverage,null);
});
